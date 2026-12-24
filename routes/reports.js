const router = require("express").Router();
const { read } = require("../modules/storage");
const { monthlyReport } = require("../modules/report");
const { isMonth, isYear } = require("../modules/validate");

router.get("/monthly", (req, res) => {
    const { userId, month, year } = req.query;

    if (!userId || month === undefined || year === undefined) {
        return res.status(400).json({ error: "userId, month and year are required" });
    }
    if (!isMonth(month) || !isYear(year)) {
        return res.status(400).json({ error: "Invalid month or year" });
    }
    if (!read("users").some(u => u.userId === userId)) {
        return res.status(404).json({ error: "User not found" });
    }

    res.json(monthlyReport(userId, Number(month), Number(year)));
});

module.exports = router;
