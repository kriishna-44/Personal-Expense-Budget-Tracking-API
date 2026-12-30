
const router = require("express").Router(),
    { read, write, id } = require("../modules/storage"),
    { summary } = require("../modules/budget"),
    { toNumber, isMonth, isYear } = require("../modules/validate"),
    events = require("../modules/events");

// Create a budget
router.post("/", (req, res) => {
    const { userId, categoryId, month, year, limitAmount } = req.body;

    // Validate required fields
    if (
        !userId ||
        !categoryId ||
        month === undefined ||
        year === undefined ||
        limitAmount === undefined
    ) {
        return res.status(400).json({
            error: "userId, categoryId, month, year and limitAmount are required"
        });
    }

    // Validate ID formats
    if (
        typeof userId !== "string" ||
        !userId.trim() ||
        typeof categoryId !== "string" ||
        !categoryId.trim()
    ) {
        return res.status(400).json({
            error: "userId and categoryId must be valid strings"
        });
    }

    // Validate month
    if (!isMonth(month)) {
        return res.status(400).json({
            error: "month must be 1 to 12"
        });
    }

    // Validate year
    if (!isYear(year)) {
        return res.status(400).json({
            error: "Invalid year"
        });
    }

    // Validate budget amount
    const amount = toNumber(limitAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({
            error: "Budget limit must be a valid number greater than zero"
        });
    }

    // Check whether the user exists
    const users = read("users");

    if (!users.some(u => u.userId === userId)) {
        return res.status(404).json({
            error: "User not found"
        });
    }

    // Check whether the category belongs to the user
    // and is an Expense category
    const category = read("categories").find(
        c =>
            c.categoryId === categoryId &&
            c.userId === userId &&
            c.type === "Expense"
    );

    if (!category) {
        return res.status(400).json({
            error: "A valid Expense category is required"
        });
    }

    // Check for an existing budget
    const budgets = read("budgets");

    const existingBudget = budgets.some(
        b =>
            b.userId === userId &&
            b.categoryId === categoryId &&
            Number(b.month) === Number(month) &&
            Number(b.year) === Number(year)
    );

    if (existingBudget) {
        return res.status(409).json({
            error: "Budget already exists for this month"
        });
    }

    // Create the budget
    const budget = {
        budgetId: id("B"),
        userId,
        categoryId,
        month: Number(month),
        year: Number(year),
        limitAmount: amount
    };

    budgets.push(budget);
    write("budgets", budgets);

    // Calculate budget summary
    const budgetSummary = summary(budget);

    // Emit event if the budget is exceeded
    if (budgetSummary.exceeded) {
        events.emit("budgetExceeded", budgetSummary);
    }

    return res.status(201).json({
        message: "Budget created",
        budget,
        summary: budgetSummary
    });
});

// Get all budgets belonging to a user
router.get("/user/:userId", (req, res) => {
    const { userId } = req.params;

    if (!userId || !userId.trim()) {
        return res.status(400).json({
            error: "A valid userId is required"
        });
    }

    const users = read("users");

    if (!users.some(u => u.userId === userId)) {
        return res.status(404).json({
            error: "User not found"
        });
    }

    const budgets = read("budgets")
        .filter(b => b.userId === userId)
        .map(summary);

    return res.json(budgets);
});

// Get summary of a specific budget
router.get("/:id/summary", (req, res) => {
    const budget = read("budgets").find(
        b => b.budgetId === req.params.id
    );

    if (!budget) {
        return res.status(404).json({
            error: "Budget not found"
        });
    }

    return res.json(summary(budget));
});

module.exports = router;
