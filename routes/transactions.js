const router = require("express").Router(),
    { read, write, id } = require("../modules/storage"),
    events = require("../modules/events"),
    { summary, inMonth } = require("../modules/budget"),
    { toNumber, isMonth, isYear, parseDate } = require("../modules/validate");
router.post("/", (req, res) => {
    const { userId, categoryId, type, amount, transactionDate, description = "" } = req.body;
    if (!userId || !categoryId || !type || amount === undefined || !transactionDate)
        return res
            .status(400)
            .json({ error: "userId, categoryId, type, amount and transactionDate are required" });
    if (!["Income", "Expense"].includes(type))
        return res.status(400).json({ error: "type must be Income or Expense" });
    if (!Number.isFinite(toNumber(amount)) || toNumber(amount) <= 0)
        return res.status(400).json({ error: "Transaction amount must be positive" });
    const date = parseDate(transactionDate);
    if (!date)
        return res.status(400).json({ error: "transactionDate must be a valid date (YYYY-MM-DD)" });
    if (!read("users").some(u => u.userId === userId))
        return res.status(404).json({ error: "User not found" });
    const c = read("categories").find(x => x.categoryId === categoryId && x.userId === userId);
    if (!c) return res.status(404).json({ error: "Category not found for user" });
    if (c.type !== type)
        return res.status(400).json({ error: "Category type must match transaction type" });
    const a = read("transactions"),
        t = {
            transactionId: id("T"),
            userId,
            categoryId,
            type,
            amount: Number(amount),
            transactionDate: date.toISOString(),
            description: String(description)
        };
    a.push(t);
    write("transactions", a);
    events.emit("transactionRecorded", t);
    if (type === "Expense") {
        read("budgets")
            .filter(
                b =>
                    b.userId === userId &&
                    b.categoryId === categoryId &&
                    inMonth(t, b.month, b.year)
            )
            .forEach(b => {
                const s = summary(b);
                if (s.exceeded) events.emit("budgetExceeded", s);
            });
    }
    res.status(201).json({ message: "Transaction recorded", transaction: t });
});
router.get("/", (req, res) => {
    let a = read("transactions");
    const { userId, month, year, categoryId, type } = req.query;
    if (type && !["Income", "Expense"].includes(type))
        return res.status(400).json({ error: "Invalid type" });
    if (month !== undefined && !isMonth(month))
        return res.status(400).json({ error: "month must be 1 to 12" });
    if (year !== undefined && !isYear(year)) return res.status(400).json({ error: "Invalid year" });
    a = a.filter(t => {
        const d = new Date(t.transactionDate);
        return (
            (!userId || t.userId === userId) &&
            (!categoryId || t.categoryId === categoryId) &&
            (!type || t.type === type) &&
            (month === undefined || d.getUTCMonth() + 1 === +month) &&
            (year === undefined || d.getUTCFullYear() === +year)
        );
    });
    res.json(a);
});
module.exports = router;
