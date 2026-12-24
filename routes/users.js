const router = require("express").Router(),
    { read, write, id } = require("../modules/storage"),
    { isText } = require("../modules/validate");
router.post("/", (req, res) => {
    const { name, email } = req.body;
    if (!isText(name) || !isText(email))
        return res.status(400).json({ error: "name and email are required" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        return res.status(400).json({ error: "Invalid email" });
    const a = read("users");
    if (a.some(x => x.email.toLowerCase() === email.trim().toLowerCase()))
        return res.status(409).json({ error: "Email already registered" });
    const user = {
        userId: id("U"),
        name: String(name).trim(),
        email: String(email).trim(),
        status: "Active"
    };
    a.push(user);
    write("users", a);
    res.status(201).json({ message: "User registered successfully", user });
});
router.get("/:id", (req, res) => {
    const x = read("users").find(u => u.userId === req.params.id);
    if (!x) return res.status(404).json({ error: "User not found" });
    res.json(x);
});
module.exports = router;
