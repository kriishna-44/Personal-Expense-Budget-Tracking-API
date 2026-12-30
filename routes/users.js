
const router = require("express").Router(),
    { read, write, id } = require("../modules/storage"),
    { isText } = require("../modules/validate");

// Register a new user
router.post("/", (req, res) => {
    const { name, email } = req.body;

    // Validate required fields
    if (!isText(name) || !isText(email)) {
        return res.status(400).json({
            error: "name and email are required"
        });
    }

    // Normalize input
    const normalizedName = String(name).trim();
    const normalizedEmail = String(email).trim().toLowerCase();

    // Validate name
    if (normalizedName.length < 2) {
        return res.status(400).json({
            error: "Name must contain at least 2 characters"
        });
    }

    if (normalizedName.length > 100) {
        return res.status(400).json({
            error: "Name cannot exceed 100 characters"
        });
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
        return res.status(400).json({
            error: "Invalid email"
        });
    }

    if (normalizedEmail.length > 254) {
        return res.status(400).json({
            error: "Email address is too long"
        });
    }

    const users = read("users");

    // Prevent duplicate email registration
    if (
        users.some(
            user =>
                typeof user.email === "string" &&
                user.email.toLowerCase() === normalizedEmail
        )
    ) {
        return res.status(409).json({
            error: "Email already registered"
        });
    }

    // Create user
    const user = {
        userId: id("U"),
        name: normalizedName,
        email: normalizedEmail,
        status: "Active"
    };

    users.push(user);
    write("users", users);

    return res.status(201).json({
        message: "User registered successfully",
        user
    });
});

// Retrieve user details
router.get("/:id", (req, res) => {
    const userId = req.params.id;

    if (!userId || !userId.trim()) {
        return res.status(400).json({
            error: "A valid user ID is required"
        });
    }

    const user = read("users").find(
        u => u.userId === userId
    );

    if (!user) {
        return res.status(404).json({
            error: "User not found"
        });
    }

    return res.json(user);
});

module.exports = router;
