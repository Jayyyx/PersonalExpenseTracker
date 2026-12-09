
// ======================================
// 1. GET HTML ELEMENTS
// ======================================

const transactionForm = document.getElementById("transaction-form");
const addTransactionBtn = document.getElementById("add-transaction-btn");

const dateInput = document.getElementById("date");
const searchInput = document.getElementById("search-input");
const filterCategory = document.getElementById("filter-category");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");

const balanceDisplay = document.getElementById("total-balance");
const incomeDisplay = document.getElementById("total-income");
const expensesDisplay = document.getElementById("total-expenses");

const transactionList = document.getElementById("transaction-list");



// ======================================
// 2. TRANSACTION DATA
// ======================================

// 2. TRANSACTION DATA
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];


// ======================================
// 3. FORMAT CURRENCY
// ======================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS"
    }).format(amount);
}
// SAVE TRANSACTIONS
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}


// ======================================
// 4. SHOW / HIDE TRANSACTION FORM
// ======================================

addTransactionBtn.addEventListener("click", function () {
    transactionForm.classList.toggle("show");
});


// ======================================
// 5. ADD A NEW TRANSACTION
// ======================================

transactionForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid description and amount.");
        return;
    }

    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);
    saveTransactions();
    updateDashboard();

    transactionForm.reset();

    transactionForm.classList.remove("show");

});

searchInput.addEventListener("input", displayTransactions);

filterCategory.addEventListener("change", displayTransactions);searchInput.addEventListener("input", displayTransactions);

filterCategory.addEventListener("change", displayTransactions);


// ======================================
// 6. CALCULATE FINANCIAL TOTALS
// ======================================

function calculateTotals() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function (transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpenses += transaction.amount;
        }

    });

    const balance = totalIncome - totalExpenses;

    return {
        totalIncome,
        totalExpenses,
        balance
    };

}


// ======================================
// 7. UPDATE DASHBOARD
// ======================================

function updateDashboard() {

    const totals = calculateTotals();

    balanceDisplay.textContent = formatCurrency(totals.balance);

    incomeDisplay.textContent = formatCurrency(totals.totalIncome);

    expensesDisplay.textContent = formatCurrency(totals.totalExpenses);

    displayTransactions();

}


// ======================================
// 8. DISPLAY TRANSACTIONS
// ======================================


function displayTransactions() {
    transactionList.innerHTML = "";

    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = filterCategory.value;

    const filteredTransactions = transactions.filter(function (transaction) {
        const matchesSearch = transaction.description
            .toLowerCase()
            .includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" ||
            transaction.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (filteredTransactions.length === 0) {
        transactionList.textContent = "No matching transactions found.";
        return;
    }

    filteredTransactions.forEach(function (transaction) {
        const transactionItem = document.createElement("div");
        transactionItem.classList.add("transaction-item");

        const details = document.createElement("div");
        details.classList.add("transaction-details");

        const title = document.createElement("h4");
        title.textContent = transaction.description;

        const category = document.createElement("small");
        category.textContent = transaction.category;

        const date = document.createElement("small");
        date.classList.add("transaction-date");
        date.textContent = transaction.date
            ? new Date(transaction.date + "T00:00:00").toLocaleDateString("en-GH")
            : "Date unavailable";

        details.appendChild(title);
        details.appendChild(category);
        details.appendChild(date);

        const amount = document.createElement("span");
        amount.classList.add("transaction-amount");

        if (transaction.type === "income") {
            amount.classList.add("income-amount");
            amount.textContent = "+ " + formatCurrency(transaction.amount);
        } else {
            amount.classList.add("expense-amount");
            amount.textContent = "- " + formatCurrency(transaction.amount);
        }

        const deleteButton = document.createElement("button");
        deleteButton.classList.add("delete-btn");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteTransaction(transaction.id);
        });

        transactionItem.appendChild(details);
        transactionItem.appendChild(amount);
        transactionItem.appendChild(deleteButton);

        transactionList.appendChild(transactionItem);
    });
}




// ======================================
// 9. DELETE TRANSACTION
// ======================================

function deleteTransaction(id) {
    transactions = transactions.filter(function (transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    updateDashboard();
}


// ======================================
// 10. INITIAL DASHBOARD
// ======================================

updateDashboard();

// ======================================
// 11. DATE INPUT DEFAULT VALUE
// ======================================

dateInput.value = new Date().toISOString().split("T")[0];
