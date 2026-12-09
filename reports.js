
// LOAD TRANSACTIONS
const transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// GET HTML ELEMENTS
const incomeDisplay = document.getElementById("report-income");
const expensesDisplay = document.getElementById("report-expenses");
const balanceDisplay = document.getElementById("report-balance");

// FORMAT CURRENCY
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS"
    }).format(amount);
}

// CALCULATE TOTALS
function calculateTotals() {
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function (transaction) {
        if (transaction.type === "income") {
            totalIncome += Number(transaction.amount);
        } else {
            totalExpenses += Number(transaction.amount);
        }
    });

    return {
        totalIncome,
        totalExpenses,
        balance: totalIncome - totalExpenses
    };
}

// UPDATE SUMMARY CARDS
function updateReportSummary() {
    const totals = calculateTotals();

    incomeDisplay.textContent = formatCurrency(totals.totalIncome);
    expensesDisplay.textContent = formatCurrency(totals.totalExpenses);
    balanceDisplay.textContent = formatCurrency(totals.balance);
}

// CREATE INCOME VS EXPENSE CHART
function createIncomeExpenseChart() {
    const ctx = document
        .getElementById("income-expense-chart")
        .getContext("2d");

    const totals = calculateTotals();

    new Chart(ctx, {
        type: "bar",

        data: {
            labels: ["Income", "Expenses"],

            datasets: [{
                label: "Amount (GH₵)",
                data: [
                    totals.totalIncome,
                    totals.totalExpenses
                ],
                backgroundColor: ["#16a34a", "#dc2626"],
                borderRadius: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// CREATE EXPENSE CATEGORY CHART
function createCategoryChart() {
    const ctx = document
        .getElementById("category-chart")
        .getContext("2d");

    const categoryTotals = {};

    transactions.forEach(function (transaction) {
        if (transaction.type === "expense") {
            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0) +
                Number(transaction.amount);
        }
    });

    new Chart(ctx, {
        type: "doughnut",

        data: {
            labels: Object.keys(categoryTotals),

            datasets: [{
                data: Object.values(categoryTotals),

                backgroundColor: [
                    "#16a34a",
                    "#3b82f6",
                    "#f59e0b",
                    "#dc2626",
                    "#8b5cf6",
                    "#64748b"
                ]
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// INITIALIZE REPORTS
updateReportSummary();
createIncomeExpenseChart();
createCategoryChart();
