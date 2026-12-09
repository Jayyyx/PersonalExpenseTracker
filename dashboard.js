
// LOAD TRANSACTIONS
const transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// GET HTML ELEMENTS
const balanceDisplay = document.getElementById("total-balance");
const incomeDisplay = document.getElementById("total-income");
const expensesDisplay = document.getElementById("total-expenses");

const recentTransactions = document.getElementById("recent-transactions");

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
function updateDashboard() {
    const totals = calculateTotals();

    balanceDisplay.textContent = formatCurrency(totals.balance);
    incomeDisplay.textContent = formatCurrency(totals.totalIncome);
    expensesDisplay.textContent = formatCurrency(totals.totalExpenses);

    displayRecentTransactions();
}

// DISPLAY RECENT TRANSACTIONS
function displayRecentTransactions() {
    recentTransactions.innerHTML = "";

    if (transactions.length === 0) {
        recentTransactions.textContent = "No transactions yet.";
        return;
    }

    const recent = [...transactions]
        .sort(function (a, b) {
            return b.id - a.id;
        })
        .slice(0, 5);

    recent.forEach(function (transaction) {
        const item = document.createElement("div");
        item.classList.add("transaction-item");

        const details = document.createElement("div");
        details.classList.add("transaction-details");

        const title = document.createElement("h4");
        title.textContent = transaction.description;

        const category = document.createElement("small");
        category.textContent = transaction.category;

        details.append(title, category);

        const amount = document.createElement("span");
        amount.classList.add("transaction-amount");

        if (transaction.type === "income") {
            amount.classList.add("income-amount");
            amount.textContent = "+ " + formatCurrency(transaction.amount);
        } else {
            amount.classList.add("expense-amount");
            amount.textContent = "- " + formatCurrency(transaction.amount);
        }

        item.append(details, amount);
        recentTransactions.appendChild(item);
    });
}

// INITIALIZE DASHBOARD
updateDashboard();
