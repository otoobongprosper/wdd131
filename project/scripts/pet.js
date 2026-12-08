
// =============================================
// PERSONAL EXPENSE TRACKER (PET)
// Main Application JavaScript
// =============================================


// =============================================
// 1. PET DATA MANAGEMENT
// =============================================

const PET = {

    expenseKey: "PET_expenses",
    budgetKey: "PET_budgets",

    // Retrieve expenses
    getExpenses() {
        try {
            return JSON.parse(
                localStorage.getItem(this.expenseKey) || "[]"
            );
        } catch {
            return [];
        }
    },

    // Save expenses
    saveExpenses(expenses) {
        localStorage.setItem(
            this.expenseKey,
            JSON.stringify(expenses)
        );
    },

    // Retrieve budgets
    getBudgets() {
        try {
            return JSON.parse(
                localStorage.getItem(this.budgetKey) || "{}"
            );
        } catch {
            return {};
        }
    },

    // Save budgets
    saveBudgets(budgets) {
        localStorage.setItem(
            this.budgetKey,
            JSON.stringify(budgets)
        );
    },

    // Format Nigerian Naira
    formatCurrency(amount) {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 2
        }).format(amount);
    },

    // Get current month
    getCurrentMonth() {
        const today = new Date();

        return `${today.getFullYear()}-${String(
            today.getMonth() + 1
        ).padStart(2, "0")}`;
    },

    // Get expenses for a particular month
    getMonthlyExpenses(month) {
        return this.getExpenses().filter(expense =>
            expense.date.startsWith(month)
        );
    },

    // Calculate total expenses
    getTotalExpenses(expenses) {
        return expenses.reduce(
            (total, expense) =>
                total + Number(expense.amount),
            0
        );
    },

    // Get monthly budget
    getMonthlyBudget(month) {
        const budgets = this.getBudgets();

        return Number(budgets[month] || 0);
    }

};


// =============================================
// 2. GENERAL WEBSITE FUNCTIONS
// =============================================

function initializeWebsite() {

    // Automatically update copyright year
    const year = document.getElementById("current-year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // Initialize all page features
    updateDashboard();
    initializeExpensePage();
    initializeBudgetPage();
    initializeTipsPage();

}


// =============================================
// 3. HOMEPAGE DASHBOARD
// =============================================

function updateDashboard() {

    const month = PET.getCurrentMonth();

    const expenses = PET.getMonthlyExpenses(month);

    const total = PET.getTotalExpenses(expenses);

    const budget = PET.getMonthlyBudget(month);

    const balance = budget - total;

    // Get dashboard elements
    const totalElement =
        document.getElementById("total-expenses");

    const budgetElement =
        document.getElementById("monthly-budget");

    const balanceElement =
        document.getElementById("remaining-balance");


    // Display total expenses
    if (totalElement) {
        totalElement.textContent =
            PET.formatCurrency(total);
    }

    // Display monthly budget
    if (budgetElement) {
        budgetElement.textContent =
            PET.formatCurrency(budget);
    }

    // Display remaining balance
    if (balanceElement) {
        balanceElement.textContent =
            PET.formatCurrency(balance);
    }


    // Display recent expenses
    const recentList =
        document.getElementById("recent-expenses-list");

    if (recentList) {

        recentList.innerHTML = "";

        const recentExpenses = [...expenses]
            .sort((a, b) =>
                b.date.localeCompare(a.date) ||
                b.id - a.id
            )
            .slice(0, 5);

        if (recentExpenses.length === 0) {

            recentList.innerHTML = `
                <tr>
                    <td colspan="4">
                        No expenses recorded yet.
                    </td>
                </tr>
            `;

        } else {

            recentExpenses.forEach(expense => {

                const row = document.createElement("tr");

                const values = [
                    expense.date,
                    expense.name,
                    expense.category,
                    PET.formatCurrency(expense.amount)
                ];

                values.forEach(value => {

                    const cell = document.createElement("td");

                    cell.textContent = value;

                    row.appendChild(cell);

                });

                recentList.appendChild(row);

            });

        }

    }

}


// =============================================
// 4. EXPENSE MANAGEMENT
// =============================================

function initializeExpensePage() {

    const expenseForm =
        document.getElementById("expense-form");

    const expenseList =
        document.getElementById("expense-list");

    const expenseMessage =
        document.getElementById("expense-message");

    const expenseDate =
        document.getElementById("expense-date");


    // Stop if this is not the expenses page
    if (!expenseForm && !expenseList) return;


    // Set today's date
    if (expenseDate && !expenseDate.value) {

        const today = new Date();

        expenseDate.value = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");

    }


    // -----------------------------------------
    // ADD EXPENSE
    // -----------------------------------------

    if (expenseForm) {

        expenseForm.addEventListener("submit", function(event) {

            event.preventDefault();

            const name = document
                .getElementById("expense-name")
                .value.trim();

            const amount = Number(
                document.getElementById("expense-amount").value
            );

            const category = document
                .getElementById("expense-category")
                .value;

            const date = expenseDate.value;


            if (
                !name ||
                !category ||
                !isValidDate(date) ||
                !Number.isFinite(amount) ||
                amount <= 0
            ) {

                expenseMessage.textContent =
                    "Please enter valid expense information.";

                return;

            }


            // Create expense object
            const expense = {

                id: Date.now() + Math.random(),

                name: name,

                amount: amount,

                category: category,

                date: date

            };


            // Save expense
            const expenses = PET.getExpenses();

            expenses.push(expense);

            PET.saveExpenses(expenses);


            // Reset form
            expenseForm.reset();

            expenseDate.value = getTodayDate();


            // Display success message
            expenseMessage.textContent =
                "Expense successfully added!";


            // Refresh expense table
            displayExpenses();

            updateDashboard();

        });

    }


    // Display existing expenses
    displayExpenses();


    // -----------------------------------------
    // DISPLAY EXPENSES
    // -----------------------------------------

    function displayExpenses() {

        if (!expenseList) return;

        const expenses = PET.getExpenses();

        expenseList.innerHTML = "";


        // Sort expenses by date
        expenses.sort((a, b) =>
            b.date.localeCompare(a.date) ||
            b.id - a.id
        );


        if (expenses.length === 0) {

            expenseList.innerHTML = `
                <tr>
                    <td colspan="5">
                        No expenses recorded yet.
                    </td>
                </tr>
            `;

            return;

        }


        expenses.forEach(expense => {

            const row = document.createElement("tr");

            const dateCell = document.createElement("td");
            const nameCell = document.createElement("td");
            const categoryCell = document.createElement("td");
            const amountCell = document.createElement("td");
            const actionCell = document.createElement("td");


            dateCell.textContent = expense.date;
            nameCell.textContent = expense.name;
            categoryCell.textContent = expense.category;

            amountCell.textContent =
                PET.formatCurrency(expense.amount);


            // Edit button
            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";

            editButton.addEventListener("click", () => {

                editExpense(expense.id);

            });


            // Delete button
            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", () => {

                deleteExpense(expense.id);

            });


            actionCell.append(editButton, deleteButton);

            row.append(
                dateCell,
                nameCell,
                categoryCell,
                amountCell,
                actionCell
            );

            expenseList.appendChild(row);

        });

    }


    // -----------------------------------------
    // EDIT EXPENSE
    // -----------------------------------------

    function editExpense(id) {

        const expenses = PET.getExpenses();

        const expense = expenses.find(
            item => item.id === id
        );

        if (!expense) return;


        const newName = prompt(
            "Enter expense description:",
            expense.name
        );

        if (newName === null) return;


        const newAmount = prompt(
            "Enter expense amount:",
            expense.amount
        );

        if (newAmount === null) return;


        const newCategory = prompt(
            "Enter expense category:",
            expense.category
        );

        if (newCategory === null) return;


        const newDate = prompt(
            "Enter date (YYYY-MM-DD):",
            expense.date
        );

        if (newDate === null) return;


        const amount = Number(newAmount);

        const categories = [
            "Food",
            "Transportation",
            "Bills",
            "Shopping",
            "Health",
            "Education",
            "Entertainment",
            "Other"
        ];


        if (
            !newName.trim() ||
            !Number.isFinite(amount) ||
            amount <= 0 ||
            !categories.includes(newCategory) ||
            !isValidDate(newDate)
        ) {

            alert("Invalid information. Please try again.");

            return;

        }


        // Update expense information
        expense.name = newName.trim();

        expense.amount = amount;

        expense.category = newCategory;

        expense.date = newDate;


        // Save updated expenses
        PET.saveExpenses(expenses);


        // Refresh information
        displayExpenses();

        updateDashboard();


        alert("Expense successfully updated!");

    }


    // -----------------------------------------
    // DELETE EXPENSE
    // -----------------------------------------

    function deleteExpense(id) {

        const confirmation = confirm(
            "Are you sure you want to delete this expense?"
        );

        if (!confirmation) return;


        const expenses = PET.getExpenses();

        const updatedExpenses = expenses.filter(
            expense => expense.id !== id
        );


        PET.saveExpenses(updatedExpenses);


        displayExpenses();

        updateDashboard();


        expenseMessage.textContent =
            "Expense successfully deleted!";

    }

}


// =============================================
// 5. BUDGET MANAGEMENT
// =============================================

function initializeBudgetPage() {

    const budgetForm =
        document.getElementById("budget-form");

    const budgetMonth =
        document.getElementById("budget-month");

    const budgetMessage =
        document.getElementById("budget-message");


    // Stop if this is not the budget page
    if (!budgetForm && !budgetMonth) return;


    // Set current month
    if (budgetMonth && !budgetMonth.value) {

        budgetMonth.value = PET.getCurrentMonth();

    }


    // -----------------------------------------
    // DISPLAY BUDGET
    // -----------------------------------------

    function displayBudget() {

        const month = budgetMonth.value;

        if (!month) return;


        const budget = PET.getMonthlyBudget(month);

        const expenses = PET.getMonthlyExpenses(month);

        const spent = PET.getTotalExpenses(expenses);

        const balance = budget - spent;


        const percentage = budget > 0
            ? (spent / budget) * 100
            : 0;


        const totalElement =
            document.getElementById("budget-total");

        const spentElement =
            document.getElementById("budget-spent");

        const balanceElement =
            document.getElementById("budget-balance");

        const progressBar =
            document.getElementById("budget-progress-bar");

        const progressFill =
            document.getElementById("budget-progress-fill");

        const progressText =
            document.getElementById("budget-progress-text");

        const budgetStatus =
            document.getElementById("budget-status");


        // Display financial figures
        if (totalElement) {
            totalElement.textContent =
                PET.formatCurrency(budget);
        }

        if (spentElement) {
            spentElement.textContent =
                PET.formatCurrency(spent);
        }

        if (balanceElement) {
            balanceElement.textContent =
                PET.formatCurrency(balance);
        }


        // Update progress bar
        if (progressFill) {

            const visibleProgress = Math.min(
                Math.max(percentage, 0),
                100
            );

            progressFill.style.width =
                `${visibleProgress}%`;

        }


        if (progressBar) {

            progressBar.setAttribute(
                "aria-valuenow",
                Math.round(Math.min(percentage, 100))
            );

        }


        // Display spending percentage
        if (progressText) {

            progressText.textContent =
                `${Math.round(percentage)}% of your budget used.`;

        }


        // Display budget status
        if (budgetStatus) {

            if (budget === 0) {

                budgetStatus.textContent =
                    "Set a budget to monitor your spending.";

            } else if (spent > budget) {

                budgetStatus.textContent =
                    `You have exceeded your budget by ${
                        PET.formatCurrency(spent - budget)
                    }.`;

            } else if (spent === budget) {

                budgetStatus.textContent =
                    "You have used your entire monthly budget.";

            } else {

                budgetStatus.textContent =
                    "You are within your monthly budget. Keep it up!";

            }

        }

    }


    // -----------------------------------------
    // SAVE BUDGET
    // -----------------------------------------

    if (budgetForm) {

        budgetForm.addEventListener("submit", function(event) {

            event.preventDefault();

            const month = budgetMonth.value;

            const amount = Number(
                document.getElementById("budget-amount").value
            );


            if (
                !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
                !Number.isFinite(amount) ||
                amount <= 0
            ) {

                budgetMessage.textContent =
                    "Please enter a valid month and budget amount.";

                return;

            }


            const budgets = PET.getBudgets();

            budgets[month] = amount;

            PET.saveBudgets(budgets);


            budgetMessage.textContent =
                "Monthly budget successfully saved!";


            displayBudget();

            updateDashboard();


            budgetForm.reset();

            budgetMonth.value = month;

        });

    }


    // Update when user selects another month
    if (budgetMonth) {

        budgetMonth.addEventListener(
            "change",
            displayBudget
        );

    }


    // Display saved budget
    displayBudget();

}


// =============================================
// 6. BUDGET TIPS
// =============================================

function initializeTipsPage() {

    const tipsSection =
        document.querySelector(".tips-section");


    if (!tipsSection) return;


    const tips = [

        {
            title: "Plan Before Spending",
            message: "Create a spending plan before receiving or spending your income."
        },

        {
            title: "Save Before Spending",
            message: "Set aside a portion of your income for savings before making unnecessary purchases."
        },

        {
            title: "Monitor Small Expenses",
            message: "Small purchases may seem insignificant, but they can accumulate into substantial expenses."
        },

        {
            title: "Avoid Impulse Purchases",
            message: "Give yourself time to think before purchasing items that are not part of your budget."
        },

        {
            title: "Set Financial Goals",
            message: "Define clear financial goals to help you stay focused on your spending and saving habits."
        },

        {
            title: "Review Your Budget",
            message: "Review your monthly expenses regularly and identify areas where you can reduce spending."
        },

        {
            title: "Build an Emergency Fund",
            message: "Gradually save money for unexpected expenses so emergencies do not disrupt your finances."
        }

    ];


    // Select a tip based on the day of the year
    const today = new Date();

    const startOfYear = new Date(today.getFullYear(), 0, 0);

    const dayNumber = Math.floor(
        (today - startOfYear) / 86400000
    );

    const selectedTip = tips[dayNumber % tips.length];


    // Create featured tip
    const featuredTip = document.createElement("article");

    featuredTip.className = "tip-card featured-tip";


    const heading = document.createElement("h3");

    heading.textContent = "Tip of the Day";


    const title = document.createElement("h4");

    title.textContent = selectedTip.title;


    const message = document.createElement("p");

    message.textContent = selectedTip.message;


    featuredTip.append(
        heading,
        title,
        message
    );


    tipsSection.prepend(featuredTip);

}


// =============================================
// 7. DATE VALIDATION FUNCTIONS
// =============================================

// Get today's date in YYYY-MM-DD format
function getTodayDate() {

    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

}


// Validate date
function isValidDate(date) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const [year, month, day] = date.split("-").map(Number);

    const parsedDate = new Date(year, month - 1, day);

    return (
        parsedDate.getFullYear() === year &&
        parsedDate.getMonth() === month - 1 &&
        parsedDate.getDate() === day
    );

}


// =============================================
// 8. START PET APPLICATION
// =============================================

document.addEventListener(
    "DOMContentLoaded",
    initializeWebsite
);
