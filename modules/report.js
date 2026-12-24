// Monthly summary calculations
const { read } = require("./storage");
const { round, total, inMonth, summary } = require("./budget");

function monthlyReport(userId, month, year) {
    const list = read("transactions").filter(t => t.userId === userId && inMonth(t, month, year));
    const expenseList = list.filter(t => t.type === "Expense");

    const totalIncome = total(list.filter(t => t.type === "Income"));
    const totalExpenses = total(expenseList);

    const names = {};
    read("categories").forEach(c => (names[c.categoryId] = c.name));

    // Spending pattern: total expense per category, highest first
    const spentByCategory = {};
    expenseList.forEach(t => {
        spentByCategory[t.categoryId] = round((spentByCategory[t.categoryId] || 0) + t.amount);
    });
    const expensesByCategory = Object.entries(spentByCategory)
        .map(([categoryId, amount]) => ({ categoryId, categoryName: names[categoryId], amount }))
        .sort((a, b) => b.amount - a.amount);

    const budgetComparison = read("budgets")
        .filter(b => b.userId === userId && Number(b.month) === month && Number(b.year) === year)
        .map(b => ({ ...summary(b), categoryName: names[b.categoryId] }));

    return {
        userId,
        month,
        year,
        totalIncome,
        totalExpenses,
        netBalance: round(totalIncome - totalExpenses),
        transactionCount: list.length,
        expensesByCategory,
        budgetComparison,
        exceededCategories: budgetComparison.filter(b => b.exceeded)
    };
}

module.exports = { monthlyReport };
