import "./config/env.js";

import app from "./app.js";
import connectDB from "./config/database.js";
import { seedDatabase } from "./seed/seedData.js";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
    try {
        await connectDB();
        await seedDatabase();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
