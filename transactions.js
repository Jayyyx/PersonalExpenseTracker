
// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const cancelEditBtn = document.getElementById("cancel-edit-btn");
const saveTransactionBtn = document.getElementById("save-transaction-btn");
const transactionForm = document.getElementById("transaction-form");
const addTransactionBtn = document.getElementById("add-transaction-btn");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const searchInput = document.getElementById("search-input");
const filterCategory = document.getElementById("filter-category");
const sortInput = document.getElementById("sort-transactions");

const transactionList = document.getElementById("transaction-list");


// ==========================================
// 2. LOAD SAVED TRANSACTIONS
// ==========================================

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

let editingTransactionId = null;


// ==========================================
// 3. FORMAT CURRENCY
// ==========================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS"
    }).format(amount);
}


// ==========================================
// 4. SAVE TRANSACTIONS
// ==========================================

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// ==========================================
// 5. SHOW / HIDE TRANSACTION FORM
// ==========================================

addTransactionBtn.addEventListener("click", function () {
    transactionForm.classList.toggle("show");
});


// ==========================================
// 6. ADD OR UPDATE TRANSACTION
// ==========================================

transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid description and amount.");
        return;
    }

    if (editingTransactionId !== null) {

        // UPDATE EXISTING TRANSACTION

        transactions = transactions.map(function (transaction) {
            if (transaction.id === editingTransactionId) {
                return {
                    ...transaction,
                    description: description,
                    amount: amount,
                    type: typeInput.value,
                    category: categoryInput.value,
                    date: dateInput.value
                };
            }

            return transaction;
        });

        editingTransactionId = null;

    } else {

        // CREATE NEW TRANSACTION

        const transaction = {
            id: Date.now(),
            description: description,
            amount: amount,
            type: typeInput.value,
            category: categoryInput.value,
            date: dateInput.value
        };

        transactions.push(transaction);
    }

    saveTransactions();
    displayTransactions();

    transactionForm.reset();

    dateInput.value = new Date().toISOString().split("T")[0];

    transactionForm.classList.remove("show");

    saveTransactionBtn.textContent = "Save Transaction";
});


// ==========================================
// 7. DISPLAY TRANSACTIONS
// ==========================================

function displayTransactions() {

    transactionList.innerHTML = "";

    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = filterCategory.value;

    // FILTER TRANSACTIONS

    const filteredTransactions = transactions.filter(function (transaction) {

        const matchesSearch = transaction.description
            .toLowerCase()
            .includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" ||
            transaction.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });


    // SORT TRANSACTIONS

    const sortedTransactions = [...filteredTransactions].sort(function (a, b) {

        switch (sortInput.value) {

            case "oldest":
                return new Date(a.date) - new Date(b.date);

            case "highest":
                return Number(b.amount) - Number(a.amount);

            case "lowest":
                return Number(a.amount) - Number(b.amount);

            case "newest":
            default:
                return new Date(b.date) - new Date(a.date);
        }

    });


    // CHECK IF TRANSACTIONS EXIST

    if (sortedTransactions.length === 0) {

        transactionList.textContent = "No matching transactions found.";

        return;
    }


    // DISPLAY EACH TRANSACTION

    sortedTransactions.forEach(function (transaction) {

        const item = document.createElement("div");
        item.classList.add("transaction-item");


        // TRANSACTION DETAILS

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

        details.append(title, category, date);


        // TRANSACTION AMOUNT

        const amount = document.createElement("span");
        amount.classList.add("transaction-amount");

        if (transaction.type === "income") {

            amount.classList.add("income-amount");

            amount.textContent = "+ " + formatCurrency(transaction.amount);

        } else {

            amount.classList.add("expense-amount");

            amount.textContent = "- " + formatCurrency(transaction.amount);
        }


        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.classList.add("edit-btn");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {

            editTransaction(transaction.id);

        });


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.classList.add("delete-btn");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {

            deleteTransaction(transaction.id);

        });


        // ADD EVERYTHING TO THE PAGE

        item.append(details, amount, editButton, deleteButton);

        transactionList.appendChild(item);

    });

}


// ==========================================
// 8. EDIT TRANSACTION
// ==========================================

function editTransaction(id) {

    const transaction = transactions.find(function (item) {

        return item.id === id;

    });

    if (!transaction) {

        alert("Transaction not found.");

        return;
    }

    editingTransactionId = id;

    descriptionInput.value = transaction.description;

    amountInput.value = transaction.amount;

    typeInput.value = transaction.type;

    categoryInput.value = transaction.category;

    dateInput.value = transaction.date || "";

    transactionForm.classList.add("show");

    saveTransactionBtn.textContent = "Update Transaction";

}


// ==========================================
// 9. CANCEL EDITING
// ==========================================

function cancelEditing() {

    editingTransactionId = null;

    transactionForm.reset();

    dateInput.value = new Date().toISOString().split("T")[0];

    transactionForm.classList.remove("show");

    saveTransactionBtn.textContent = "Save Transaction";

}


// ==========================================
// 10. DELETE TRANSACTION
// ==========================================

function deleteTransaction(id) {

    transactions = transactions.filter(function (transaction) {

        return transaction.id !== id;

    });

    saveTransactions();

    displayTransactions();

}


// ==========================================
// 11. EVENT LISTENERS
// ==========================================

searchInput.addEventListener("input", displayTransactions);

filterCategory.addEventListener("change", displayTransactions);

sortInput.addEventListener("change", displayTransactions);

cancelEditBtn.addEventListener("click", cancelEditing);


// ==========================================
// 12. INITIALIZE PAGE
// ==========================================

dateInput.value = new Date().toISOString().split("T")[0];

displayTransactions();
