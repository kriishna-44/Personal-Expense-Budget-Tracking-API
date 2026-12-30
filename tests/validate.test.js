const test = require("node:test");
const assert = require("node:assert");
const { toNumber, isText, isMonth, isYear, parseDate } = require("../modules/validate");test("parseDate accepts a real date", () => {
    assert.ok(parseDate("2026-12-30"));
});

test("parseDate rejects impossible or badly formatted dates", () => {
    assert.strictEqual(parseDate("2026-02-30"), null);
    assert.strictEqual(parseDate("30-12-2026"), null);
});
test("toNumber accepts only numbers and numeric strings", () => {
    assert.strictEqual(toNumber("5"), 5);
    assert.ok(Number.isNaN(toNumber("")));
    assert.ok(Number.isNaN(toNumber(true)));
});