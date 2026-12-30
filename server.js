
const express = require("express");
const http = require("http");
const os = require("os");
const url = require("url");

const { ensureDataFiles } = require("./modules/storage");
const errorHandler = require("./modules/errorHandler");

const users = require("./routes/users");
const categories = require("./routes/categories");
const transactions = require("./routes/transactions");
const budgets = require("./routes/budgets");
const reports = require("./routes/reports");
const goals = require("./routes/goals");
const asyncDemo = require("./routes/async-demo");

const app = express();

ensureDataFiles();

// Built-in middleware
app.use(express.json());

// Custom logging middleware
app.use((req, res, next) => {
    console.log(new Date().toISOString(), req.method, req.url);
    next();
});

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Personal Expense and Budget Tracking API is running"
    });
});

// API routes
app.use("/api/users", users);
app.use("/api/categories", categories);
app.use("/api/transactions", transactions);
app.use("/api/budgets", budgets);
app.use("/api/reports", reports);
app.use("/api/savings-goals", goals);

// Asynchronous programming demonstration
app.use("/api/async-demo", asyncDemo);

// Node.js core modules demonstration
app.get("/api/system-info", (req, res) => {
    const parsedUrl = new url.URL(
        req.originalUrl,
        `http://${req.headers.host}`
    );

    res.json({
        method: "Node.js core modules",
        requestPath: parsedUrl.pathname,
        queryParameters: Object.fromEntries(parsedUrl.searchParams),
        operatingSystem: os.platform(),
        architecture: os.arch(),
        totalMemory: os.totalmem(),
        freeMemory: os.freemem(),
        cpuCount: os.cpus().length
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: "API endpoint not found"
    });
});

// Centralized error handler
app.use(errorHandler);

// Start server only when executed directly
if (require.main === module) {
    const PORT = process.env.PORT || 3000;

    http.createServer(app).listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

// Export app for automated testing
module.exports = app;
