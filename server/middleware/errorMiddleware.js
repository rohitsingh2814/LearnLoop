export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    const status = err.statusCode || err.status || 500;
    const message =
        status >= 500 && !err.statusCode
            ? "An unexpected server error occurred."
            : err.message || "Invalid request.";

    res.status(status).json({
        success: false,
        message
    });
}
