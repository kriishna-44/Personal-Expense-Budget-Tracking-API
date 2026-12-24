const router = require("express").Router(),
    { read, write, id } = require("../modules/storage"),
    { summary } = require("../modules/budget"),
    { toNumber, isMonth, isYear } = require("../modules/validate"),
    events = require("../modules/events");
router.post("/", (req, res) => {
    const { userId, categoryId, month, year, limitAmount } = req.body;
    if (
        !userId ||
        !categoryId ||
        month === undefined ||
        year === undefined ||
        limitAmount === undefined
    )
        return res
            .status(400)
            .json({ error: "userId, categoryId, month, year and limitAmount are required" });
    if (!isMonth(month)) return res.status(400).json({ error: "month must be 1 to 12" });
    if (!isYear(year)) return res.status(400).json({ error: "Invalid year" });
    if (!Number.isFinite(toNumber(limitAmount)) || toNumber(limitAmount) < 0)
        return res.status(400).json({ error: "Budget limit cannot be negative" });
    if (!read("users").some(u => u.userId === userId))
        return res.status(404).json({ error: "User not found" });
    const c = read("categories").find(
        x => x.categoryId === categoryId && x.userId === userId && x.type === "Expense"
    );
    if (!c) return res.status(400).json({ error: "A valid Expense category is required" });
    const a = read("budgets");
    if (
        a.some(
            b =>
                b.userId === userId &&
                b.categoryId === categoryId &&
                +b.month === +month &&
                +b.year === +year
        )
    )
        return res.status(409).json({ error: "Budget already exists for this month" });
    const b = {
        budgetId: id("B"),
        userId,
        categoryId,
        month: +month,
        year: +year,
        limitAmount: +limitAmount
    };
    a.push(b);
    write("budgets", a);
    const s = summary(b);
    if (s.exceeded) events.emit("budgetExceeded", s);
    res.status(201).json({ message: "Budget created", budget: b, summary: s });
});
router.get("/user/:userId", (req, res) =>
    res.json(
        read("budgets")
            .filter(b => b.userId === req.params.userId)
            .map(summary)
    )
);
router.get("/:id/summary", (req, res) => {
    const b = read("budgets").find(x => x.budgetId === req.params.id);
    if (!b) return res.status(404).json({ error: "Budget not found" });
    res.json(summary(b));
});
module.exports = router;
