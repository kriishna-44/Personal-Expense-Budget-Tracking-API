
const router = require("express").Router(),
    { read, write, id } = require("../modules/storage"),
    events = require("../modules/events"),
    { summary, inMonth } = require("../modules/budget"),
    { toNumber, isText, isMonth, isYear, parseDate } = require("../modules/validate");

// Record a new transaction
router.post("/", (req, res) => {
    const {
        userId,
        categoryId,
        type,
        amount,
        transactionDate,
        description = ""
    } = req.body || {};

    // Validate required fields
    if (!isText(userId) || !isText(categoryId) ||
        !isText(type) || amount === undefined || !transactionDate) {
        return res.status(400).json({
            error: "Valid userId, categoryId, type, amount and transactionDate are required"
        });
    }

    // Validate description
    if (typeof description !== "string") {
        return res.status(400).json({
            error: "Description must be a string"
        });
    }

    if (description.trim().length > 200) {
        return res.status(400).json({
            error: "Description cannot exceed 200 characters"
        });
    }

    // Validate transaction type
    if (!["Income", "Expense"].includes(type)) {
        return res.status(400).json({
            error: "type must be Income or Expense"
        });
    }

    // Validate transaction amount
    const numericAmount = toNumber(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({
            error: "Transaction amount must be a positive number"
        });
    }

    // Validate transaction date
    const date = parseDate(transactionDate);

    if (!date) {
        return res.status(400).json({
            error: "transactionDate must be a valid date (YYYY-MM-DD)"
        });
    }

    // Check whether user exists
    const users = read("users");

    if (!users.some(u => u.userId === userId.trim())) {
        return res.status(404).json({
            error: "User not found"
        });
    }

    // Check category ownership
    const c = read("categories").find(
        x => x.categoryId === categoryId.trim() &&
             x.userId === userId.trim()
    );

    if (!c) {
        return res.status(404).json({
            error: "Category not found for user"
        });
    }

    if (c.type !== type) {
        return res.status(400).json({
            error: "Category type must match transaction type"
        });
    }

    // Create transaction
    const a = read("transactions");

    const t = {
        transactionId: id("T"),
        userId: userId.trim(),
        categoryId: categoryId.trim(),
        type,
        amount: numericAmount,
        transactionDate: date.toISOString(),
        description: description.trim()
    };

    a.push(t);
    write("transactions", a);

    // Emit transaction event
    events.emit("transactionRecorded", t);

    // Check whether the transaction exceeds the budget
    if (type === "Expense") {
        read("budgets")
            .filter(
                b =>
                    b.userId === t.userId &&
                    b.categoryId === t.categoryId &&
                    inMonth(t, b.month, b.year)
            )
            .forEach(b => {
                const s = summary(b);

                if (s.exceeded) {
                    events.emit("budgetExceeded", s);
                }
            });
    }

    return res.status(201).json({
        message: "Transaction recorded",
        transaction: t
    });
});

// Retrieve transactions with filters, sorting and pagination
router.get("/", (req, res) => {
    let a = read("transactions");

    const {
        userId,
        month,
        year,
        categoryId,
        type,
        page,
        limit,
        sortBy,
        order
    } = req.query;

    // Validate optional filters
    if (userId !== undefined && !isText(userId)) {
        return res.status(400).json({
            error: "Invalid userId"
        });
    }

    if (categoryId !== undefined && !isText(categoryId)) {
        return res.status(400).json({
            error: "Invalid categoryId"
        });
    }

    if (type !== undefined && !["Income", "Expense"].includes(type)) {
        return res.status(400).json({
            error: "Invalid type"
        });
    }

    if (month !== undefined && !isMonth(month)) {
        return res.status(400).json({
            error: "month must be 1 to 12"
        });
    }

    if (year !== undefined && !isYear(year)) {
        return res.status(400).json({
            error: "Invalid year"
        });
    }

    // Validate sorting parameters
    if (sortBy !== undefined && !["date", "amount"].includes(sortBy)) {
        return res.status(400).json({
            error: "sortBy must be date or amount"
        });
    }

    if (order !== undefined && !["asc", "desc"].includes(order)) {
        return res.status(400).json({
            error: "order must be asc or desc"
        });
    }

    // Validate pagination parameters
    const pageNumber = page === undefined ? 1 : Number(page);
    const pageSize = limit === undefined ? 10 : Number(limit);

    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
        return res.status(400).json({
            error: "page must be a positive integer"
        });
    }

    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
        return res.status(400).json({
            error: "limit must be between 1 and 100"
        });
    }

    // Apply transaction filters
    a = a.filter(t => {
        const d = new Date(t.transactionDate);

        return (
            (userId === undefined || t.userId === userId.trim()) &&
            (categoryId === undefined || t.categoryId === categoryId.trim()) &&
            (type === undefined || t.type === type) &&
            (month === undefined || d.getUTCMonth() + 1 === Number(month)) &&
            (year === undefined || d.getUTCFullYear() === Number(year))
        );
    });

    // Sort transactions before pagination
    if (sortBy !== undefined) {
        const direction = order === "asc" ? 1 : -1;

        a.sort((first, second) => {
            let comparison;

            if (sortBy === "date") {
                comparison =
                    new Date(first.transactionDate).getTime() -
                    new Date(second.transactionDate).getTime();
            } else {
                comparison = first.amount - second.amount;
            }

            return comparison * direction;
        });
    }

    // Calculate pagination information
    const totalRecords = a.length;
    const totalPages = Math.ceil(totalRecords / pageSize);
    const startIndex = (pageNumber - 1) * pageSize;

    // Extract transactions for the requested page
    const paginatedTransactions = a.slice(
        startIndex,
        startIndex + pageSize
    );

    // Send pagination metadata through response headers
    res.set({
        "X-Total-Count": String(totalRecords),
        "X-Total-Pages": String(totalPages),
        "X-Current-Page": String(pageNumber),
        "X-Page-Size": String(pageSize)
    });

    return res.json(paginatedTransactions);
});

module.exports = router;
