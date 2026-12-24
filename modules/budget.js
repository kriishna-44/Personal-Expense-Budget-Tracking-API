// Budget calculations
const { read } = require("./storage");

// Round to 2 decimals so that 0.1 + 0.2 shows as 0.3
const round = value => Math.round(value * 100) / 100;

const total = list => round(list.reduce((sum, t) => sum + Number(t.amount), 0));

// Dates are stored in UTC, so compare in UTC
function inMonth(transaction, month, year) {
    const date = new Date(transaction.transactionDate);
    return date.getUTCMonth() + 1 === Number(month) && date.getUTCFullYear() === Number(year);
}

function spent(userId, categoryId, month, year) {
    return total(
        read("transactions").filter(
            t =>
                t.userId === userId &&
                t.categoryId === categoryId &&
                t.type === "Expense" &&
                inMonth(t, month, year)
        )
    );
}

function summary(budget) {
    const spentAmount = spent(budget.userId, budget.categoryId, budget.month, budget.year);
    const limit = Number(budget.limitAmount);

    return {
        ...budget,
        spentAmount,
        remainingAmount: round(limit - spentAmount),
        exceeded: spentAmount > limit
    };
}

module.exports = { round, total, inMonth, spent, summary };
