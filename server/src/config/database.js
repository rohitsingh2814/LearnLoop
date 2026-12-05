import dns from "node:dns";
import mongoose from "mongoose";

const RETRY_DELAY_MS = 1000;
const MONGO_OPTIONS = {
    family: 4,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableDnsError = (error) => {
    const code = error?.code || "";
    const message = error?.message || "";
    return (
        code === "ETIMEOUT" ||
        code === "ESERVFAIL" ||
        code === "ENOTFOUND" ||
        /queryTxt|querySrv|ETIMEOUT|ESERVFAIL/i.test(message)
    );
};

const buildDnsStrategies = () => {
    const systemServers = dns.getServers();
    const candidates = [
        systemServers.length > 0 ? systemServers : null,
        ["8.8.8.8", "8.8.4.4", "1.1.1.1"],
        ["1.1.1.1", "8.8.8.8"]
    ].filter(Boolean);

    const seen = new Set();
    return candidates.filter((servers) => {
        const key = servers.join(",");
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
};

const connectDB = async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error("MONGODB_URI is not defined. Check server/.env.");
    }

    const isSrvUri = uri.startsWith("mongodb+srv://");
    const strategies = isSrvUri ? buildDnsStrategies() : [null];
    let lastError;

    for (let i = 0; i < strategies.length; i += 1) {
        const servers = strategies[i];
        if (servers) {
            dns.setServers(servers);
        }

        try {
            await mongoose.connect(uri, MONGO_OPTIONS);
            if (i > 0 && servers) {
                console.log(`MongoDB connected using fallback DNS (${servers.join(", ")})`);
            } else {
                console.log("MongoDB connected successfully");
            }
            return;
        } catch (error) {
            lastError = error;
            const hasMoreAttempts = i < strategies.length - 1;
            if (!hasMoreAttempts || !isRetryableDnsError(error)) {
                break;
            }
            console.warn(
                `MongoDB DNS/connection attempt ${i + 1} failed (${error.message}). Retrying with fallback DNS...`
            );
            await sleep(RETRY_DELAY_MS);
        }
    }

    console.error("MongoDB connection failed:", lastError?.message || "Unknown error");
    process.exit(1);
};

export default connectDB;
