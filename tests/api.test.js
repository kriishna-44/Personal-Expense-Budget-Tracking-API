
const request = require("supertest");
const test = require("node:test");
const assert = require("node:assert");

const app = require("../server");

// Test 1: Home route
test("GET / should return API running message", async () => {
    const response = await request(app).get("/");

    assert.strictEqual(response.status, 200);
    assert.strictEqual(
        response.body.message,
        "Personal Expense and Budget Tracking API is running"
    );
});

// Test 2: System information
test("GET /api/system-info should return system information", async () => {
    const response = await request(app).get("/api/system-info");

    assert.strictEqual(response.status, 200);
    assert.strictEqual(
        response.body.method,
        "Node.js core modules"
    );

    assert.ok(response.body.operatingSystem);
    assert.ok(response.body.architecture);
    assert.ok(response.body.cpuCount > 0);
});

// Test 3: Invalid endpoint
test("GET /invalid should return 404", async () => {
    const response = await request(app).get("/invalid");

    assert.strictEqual(response.status, 404);
    assert.strictEqual(
        response.body.error,
        "API endpoint not found"
    );
});

// Test 4: Invalid JSON
test("POST /api/users should reject invalid JSON", async () => {
    const response = await request(app)
        .post("/api/users")
        .set("Content-Type", "application/json")
        .send('{"name":');

    assert.strictEqual(response.status, 400);
    assert.strictEqual(
        response.body.error,
        "Invalid JSON body"
    );
});
