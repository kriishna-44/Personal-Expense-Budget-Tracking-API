
// Monthly summary calculations
const { read } = require("./storage");
const { round, total, inMonth, summary } = require("./budget");

function monthlyReport(userId, month, year) {
    const transactions = read("transactions");
    const budgets = read("budgets");
    const categories = read("categories");

    // Get all transactions for the requested user and month
    const list = transactions.filter(
        t => t.userId === userId && inMonth(t, month, year)
    );

    // Separate income and expenses
    const incomeList = list.filter(t => t.type === "Income");
    const expenseList = list.filter(t => t.type === "Expense");

    const totalIncome = total(incomeList);
    const totalExpenses = total(expenseList);

    // Calculate net balance
    const netBalance = round(totalIncome - totalExpenses);

    // Create category lookup
    const names = {};
    categories.forEach(category => {
        names[category.categoryId] = category.name;
    });

    // Calculate expenses by category
    const spentByCategory = {};

    expenseList.forEach(transaction => {
        const categoryId = transaction.categoryId;

        spentByCategory[categoryId] = round(
            (spentByCategory[categoryId] || 0) + transaction.amount
        );
    });

    const expensesByCategory = Object.entries(spentByCategory)
        .map(([categoryId, amount]) => ({
            categoryId,
            categoryName: names[categoryId] || "Unknown Category",
            amount
        }))
        .sort((a, b) => b.amount - a.amount);

    // Compare monthly budgets with actual spending
    const budgetComparison = budgets
        .filter(
            budget =>
                budget.userId === userId &&
                Number(budget.month) === month &&
                Number(budget.year) === year
        )
        .map(budget => ({
            ...summary(budget),
            categoryName: names[budget.categoryId] || "Unknown Category"
        }));

    // Identify exceeded budgets
    const exceededCategories = budgetComparison.filter(
        budget => budget.exceeded
    );

    return {
        userId,
        month,
        year,
        totalIncome,
        totalExpenses,
        netBalance,
        transactionCount: list.length,
        expensesByCategory,
        budgetComparison,
        exceededCategories
    };
}

module.exports = { monthlyReport };
