// Shared input checks used by the routes

// Accepts numbers and numeric strings only (rejects null, "", true, arrays)
function toNumber(value) {
    if (typeof value === "number") return value;
    if (typeof value === "string" && value.trim() !== "") return Number(value);
    return NaN;
}

const isText = value => typeof value === "string" && value.trim() !== "";

const isMonth = value =>
    Number.isInteger(toNumber(value)) && toNumber(value) >= 1 && toNumber(value) <= 12;

const isYear = value =>
    Number.isInteger(toNumber(value)) && toNumber(value) >= 1900 && toNumber(value) <= 9999;

// Expects YYYY-MM-DD (time optional). Returns null for impossible dates such as 2026-02-30
function parseDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(value)) return null;

    const day = value.slice(0, 10);
    const check = new Date(day);
    if (isNaN(check.getTime()) || check.toISOString().slice(0, 10) !== day) return null;

    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
}

module.exports = { toNumber, isText, isMonth, isYear, parseDate };
