
const router = require("express").Router(),
    { read, write, id } = require("../modules/storage"),
    events = require("../modules/events"),
    { toNumber, isText, parseDate } = require("../modules/validate");

// Create a savings goal
router.post("/", (req, res) => {
    const {
        userId,
        title,
        targetAmount,
        currentAmount = 0,
        targetDate
    } = req.body;

    // Validate required fields
    if (
        !userId ||
        !isText(title) ||
        targetAmount === undefined ||
        !targetDate
    ) {
        return res.status(400).json({
            error: "userId, title, targetAmount and targetDate are required"
        });
    }

    // Validate user ID
    if (typeof userId !== "string" || !userId.trim()) {
        return res.status(400).json({
            error: "userId must be a valid string"
        });
    }

    // Validate goal title
    if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
            error: "Goal title cannot be empty"
        });
    }

    if (title.trim().length > 100) {
        return res.status(400).json({
            error: "Goal title cannot exceed 100 characters"
        });
    }

    // Validate target amount
    const target = toNumber(targetAmount);

    if (!Number.isFinite(target) || target <= 0) {
        return res.status(400).json({
            error: "targetAmount must be a valid positive number"
        });
    }

    // Validate current savings amount
    const current = toNumber(currentAmount);

    if (!Number.isFinite(current) || current < 0) {
        return res.status(400).json({
            error: "currentAmount must be a valid non-negative number"
        });
    }

    if (current > target) {
        return res.status(400).json({
            error: "currentAmount cannot exceed targetAmount"
        });
    }

    // Validate target date
    const date = parseDate(targetDate);

    if (!date || Number.isNaN(date.getTime())) {
        return res.status(400).json({
            error: "Invalid targetDate"
        });
    }

    // Check whether the user exists
    if (!read("users").some(u => u.userId === userId)) {
        return res.status(404).json({
            error: "User not found"
        });
    }

    // Create savings goal
    const goal = {
        goalId: id("G"),
        userId,
        title: title.trim(),
        targetAmount: target,
        currentAmount: current,
        targetDate: date.toISOString(),
        status: current >= target ? "Completed" : "In Progress"
    };

    const goals = read("goals");

    goals.push(goal);
    write("goals", goals);

    events.emit("savingsGoalUpdated", goal);

    return res.status(201).json({
        message: "Savings goal created",
        goal
    });
});

// Get all savings goals belonging to a user
router.get("/user/:userId", (req, res) => {
    const { userId } = req.params;

    if (!userId || !userId.trim()) {
        return res.status(400).json({
            error: "A valid userId is required"
        });
    }

    if (!read("users").some(u => u.userId === userId)) {
        return res.status(404).json({
            error: "User not found"
        });
    }

    const goals = read("goals")
        .filter(g => g.userId === userId)
        .map(g => ({
            ...g,
            remainingAmount: Math.max(
                0,
                g.targetAmount - g.currentAmount
            ),
            progressPercentage: Math.min(
                100,
                (g.currentAmount / g.targetAmount) * 100
            )
        }));

    return res.json(goals);
});

// Update savings goal progress
router.patch("/:id/progress", (req, res) => {
    if (req.body.currentAmount === undefined) {
        return res.status(400).json({
            error: "currentAmount is required"
        });
    }

    const amount = toNumber(req.body.currentAmount);

    if (!Number.isFinite(amount) || amount < 0) {
        return res.status(400).json({
            error: "currentAmount must be a valid non-negative number"
        });
    }

    const goals = read("goals");

    const index = goals.findIndex(
        g => g.goalId === req.params.id
    );

    if (index < 0) {
        return res.status(404).json({
            error: "Savings goal not found"
        });
    }

    const goal = goals[index];

    // Update progress and completion status
    goal.currentAmount = amount;
    goal.status =
        amount >= goal.targetAmount ? "Completed" : "In Progress";

    write("goals", goals);

    events.emit("savingsGoalUpdated", goal);

    return res.json({
        message: "Savings goal updated",
        goal,
        remainingAmount: Math.max(
            0,
            goal.targetAmount - amount
        ),
        progressPercentage: Math.min(
            100,
            (amount / goal.targetAmount) * 100
        )
    });
});

module.exports = router;
