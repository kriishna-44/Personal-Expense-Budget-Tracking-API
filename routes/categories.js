const router = require("express").Router(),
    { read, write, id } = require("../modules/storage"),
    { isText } = require("../modules/validate");
router.post("/", (req, res) => {
    const { userId, name, type } = req.body;
    if (!userId || !isText(name) || !type)
        return res.status(400).json({ error: "userId, name and type are required" });
    if (!["Income", "Expense"].includes(type))
        return res.status(400).json({ error: "type must be Income or Expense" });
    if (!read("users").some(u => u.userId === userId))
        return res.status(404).json({ error: "User not found" });
    const a = read("categories");
    if (
        a.some(
            c =>
                c.userId === userId &&
                c.name.toLowerCase() === String(name).trim().toLowerCase() &&
                c.type === type
        )
    )
        return res.status(409).json({ error: "Category already exists" });
    const category = { categoryId: id("C"), userId, name: String(name).trim(), type };
    a.push(category);
    write("categories", a);
    res.status(201).json({ message: "Category created", category });
});
router.get("/", (req, res) => {
    let a = read("categories");
    const { type, userId } = req.query;
    if (type && !["Income", "Expense"].includes(type))
        return res.status(400).json({ error: "Invalid type" });
    if (type) a = a.filter(c => c.type === type);
    if (userId) a = a.filter(c => c.userId === userId);
    res.json(a);
});
module.exports = router;
