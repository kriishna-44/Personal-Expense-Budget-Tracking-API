const router = require("express").Router();

const { readWithCallback, readWithPromise, readWithAsyncAwait } = require("../modules/storage");

// 1. CALLBACK
router.get("/callback", (req, res) => {
    readWithCallback("users", (err, data) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json({
            method: "Callback",
            message: "Users retrieved using callback",
            users: data
        });
    });
});

// 2. PROMISE
router.get("/promise", (req, res) => {
    readWithPromise("users")
        .then(data => {
            res.json({
                method: "Promise",
                message: "Users retrieved using Promise",
                users: data
            });
        })
        .catch(err => {
            res.status(500).json({ error: err.message });
        });
});

// 3. ASYNC/AWAIT
router.get("/async-await", async (req, res) => {
    try {
        const data = await readWithAsyncAwait("users");

        res.json({
            method: "Async/Await",
            message: "Users retrieved using async/await",
            users: data
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
