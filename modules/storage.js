const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "..", "data");

const paths = {
    users: "users.json",
    categories: "categories.json",
    transactions: "transactions.json",
    budgets: "budgets.json",
    goals: "savingsGoals.json"
};

// Create data folder and JSON files if they do not exist
function ensureDataFiles() {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }

    Object.values(paths).forEach(file => {
        const filePath = path.join(dir, file);

        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, "[]");
        }
    });
}

// Existing synchronous read function
function read(name) {
    ensureDataFiles();

    return JSON.parse(fs.readFileSync(path.join(dir, paths[name]), "utf8"));
}

// Existing synchronous write function
function write(name, data) {
    ensureDataFiles();

    fs.writeFileSync(path.join(dir, paths[name]), JSON.stringify(data, null, 2));
}

// Generate unique IDs
function id(prefix) {
    return prefix + Date.now() + Math.floor(Math.random() * 1000);
}

// CALLBACK: Read JSON file using callback
function readWithCallback(name, callback) {
    ensureDataFiles();

    fs.readFile(path.join(dir, paths[name]), "utf8", (err, data) => {
        if (err) {
            return callback(err);
        }

        try {
            callback(null, JSON.parse(data));
        } catch (error) {
            callback(error);
        }
    });
}

// PROMISE: Read JSON file using Promise
function readWithPromise(name) {
    ensureDataFiles();

    return fs.promises.readFile(path.join(dir, paths[name]), "utf8").then(data => JSON.parse(data));
}

// ASYNC/AWAIT: Read JSON file using async and await
async function readWithAsyncAwait(name) {
    ensureDataFiles();

    const data = await fs.promises.readFile(path.join(dir, paths[name]), "utf8");

    return JSON.parse(data);
}

module.exports = {
    ensureDataFiles,
    read,
    write,
    id,
    readWithCallback,
    readWithPromise,
    readWithAsyncAwait
};
