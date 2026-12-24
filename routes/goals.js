const router = require("express").Router(),
    { read, write, id } = require("../modules/storage"),
    events = require("../modules/events"),
    { toNumber, isText, parseDate } = require("../modules/validate");
router.post("/", (req, res) => {
    const { userId, title, targetAmount, currentAmount = 0, targetDate } = req.body;
    if (!userId || !isText(title) || targetAmount === undefined || !targetDate)
        return res
            .status(400)
            .json({ error: "userId, title, targetAmount and targetDate are required" });
    if (!Number.isFinite(toNumber(targetAmount)) || toNumber(targetAmount) <= 0)
        return res.status(400).json({ error: "targetAmount must be positive" });
    if (!Number.isFinite(toNumber(currentAmount)) || toNumber(currentAmount) < 0)
        return res.status(400).json({ error: "Savings progress cannot be negative" });
    const date = parseDate(targetDate);
    if (!date) return res.status(400).json({ error: "Invalid targetDate" });
    if (!read("users").some(u => u.userId === userId))
        return res.status(404).json({ error: "User not found" });
    const g = {
        goalId: id("G"),
        userId,
        title: String(title).trim(),
        targetAmount: +targetAmount,
        currentAmount: +currentAmount,
        targetDate: date.toISOString(),
        status: +currentAmount >= +targetAmount ? "Completed" : "In Progress"
    };
    const a = read("goals");
    a.push(g);
    write("goals", a);
    events.emit("savingsGoalUpdated", g);
    res.status(201).json({ message: "Savings goal created", goal: g });
});
router.get("/user/:userId", (req, res) =>
    res.json(
        read("goals")
            .filter(g => g.userId === req.params.userId)
            .map(g => ({
                ...g,
                remainingAmount: Math.max(0, g.targetAmount - g.currentAmount),
                progressPercentage: Math.min(100, (g.currentAmount / g.targetAmount) * 100)
            }))
    )
);
router.patch("/:id/progress", (req, res) => {
    if (req.body.currentAmount === undefined)
        return res.status(400).json({ error: "currentAmount is required" });
    const n = toNumber(req.body.currentAmount);
    if (!Number.isFinite(n) || n < 0)
        return res.status(400).json({ error: "Savings progress cannot be negative" });
    const a = read("goals"),
        i = a.findIndex(g => g.goalId === req.params.id);
    if (i < 0) return res.status(404).json({ error: "Savings goal not found" });
    a[i].currentAmount = n;
    a[i].status = n >= a[i].targetAmount ? "Completed" : "In Progress";
    write("goals", a);
    events.emit("savingsGoalUpdated", a[i]);
    res.json({
        message: "Savings goal updated",
        goal: a[i],
        remainingAmount: Math.max(0, a[i].targetAmount - n),
        progressPercentage: Math.min(100, (n / a[i].targetAmount) * 100)
    });
});
module.exports = router;
