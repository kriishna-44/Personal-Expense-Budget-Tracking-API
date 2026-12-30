// Centralized API error handling middleware

function errorHandler(err, req, res, next) {
    console.error("API Error:", err.message);

    // Handle invalid JSON
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            error: "Invalid JSON body"
        });
    }

    // Handle request body exceeding the size limit
    if (err.type === "entity.too.large") {
        return res.status(413).json({
            error: "Request body is too large"
        });
    }

    // Determine a valid HTTP error status
    const statusCode =
        Number.isInteger(err.status) &&
        err.status >= 400 &&
        err.status <= 599
            ? err.status
            : 500;

    // Send a consistent error response
    res.status(statusCode).json({
        error: statusCode >= 500
            ? "Internal server error"
            : err.message || "Request failed"
    });
}

module.exports = errorHandler;