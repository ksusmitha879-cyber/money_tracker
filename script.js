document.addEventListener('DOMContentLoaded', function() {
    //DOM Element
    const balanceElement = document.getElementById('balance');
    const incomeElement = document.getElementById('income');
    const expenseElement = document.getElementById('expense');
    const transactionList = document.getElementById('transaction-list');
    const textInput = document.getElementById('text');
    const amountInput = document.getElementById('amount');
    const addBtn = document.getElementById('add-btn');
    const chartElement = document.getElementById('chart');

    //Transactions array
    let transactions = [];

    //Initialize app
    init();

    //Initialize the application
    function init() {
        //Load transactions from local storage
        const savedTransactions = JSON.parse(localStorage.getItem('transactions'));

        if(savedTransactions) {
            transactions = savedTransactions;
            updateUI();
        } else {
            //Add some example transactions if none exist
            transactions = [
                { id : 1, text : 'Salary', amount : 3500},
                { id : 2, text : 'Rent', amount : -1200},
                { id : 3, text : 'Groceries', amount : -200}
            ];
            updateUI();
        }
    }

    //Add new transaction
    function addTransaction(e) {
        e.preventDefault();
        if(textInput.value.trim() === '' || amountInput.value.trim() === '') {
            alert('Please add a text and amount');
            return;
        }
        const transaction = {
            id : generateID(),
            text : textInput.value,
            amount : +amountInput.value
        };
        transactions.push(transaction);
        updateUI();
        updateLocalStorage();

        //Clear inputs
        textInput.value = '';
        amountInput.value = '';
    }

    //Generate random ID
    function generateID() {
        return Math.floor(Math.random() * 1000000);
    }

    //Remove transaction by ID
    function removeTransaction(id) {
        transactions = transactions.filter(transaction => transaction.id !== id);
        updateUI();
        updateLocalStorage();
    }

    //Update the UI
    function updateUI() {
        //Update transactions list
        updateTransactionList();

        //Update balance
        updateBalance();

        //Update chart
        updateChart();
    }

    //Update transactions list
    function updateTransactionList() {
        transactionList.innerHTML = '';

        if(transactions.length === 0) {
            transactionList.innerHTML = `<div class = "empty-state">
            <i class = "fas fa-receipt"></i>
            <p>No transactions yet</p>
            </div>`;
            return;
        }

        transactions.forEach(transaction => {
            const sign = transaction.amount < 0 ? '-' : "+";
            const item = document.createElement('li');
            item.classList.add('transaction-item');

            if(transaction.amount < 0) {
                item.classList.add('expense');

            } else {
                item.classList.add('income');
            }

            item.innerHTML = `
            <span class = "transaction-text">${transaction.text}</span>
            <div style = "display: flex; align-items : center; gap : 10px;">
            <span class = "transaction-amount ${transaction.amount < 0 ? 'expense-text' : 'income-text'}">
            ${sign}$${Math.abs(transaction.amount).toFixed(2)}</span>
            <button class = "delete-btn" onclick = "removeTransaction(${transaction.id})"><i class = "fas fa-times"></i></button>
            </div>`;
            transactionList.appendChild(item);
        });
    }

    //Update balance
    function updateBalance() {
        const amounts = transactions.map(transaction => transaction.amount);

        //Calculate total balance
        const total = amounts.reduce((acc, item) => (acc += item),0).toFixed(2);

        //Claculate total income
        const income = amounts.filter(item => item > 0).reduce((acc,item) => (acc += item), 0).toFixed(2);

        //Calculate total expenses
        const expense = (amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1).toFixed(2);

        //Update UI
        balanceElement.innerText = `$${total}`;
        incomeElement.innerText = `$${income}`;
        expenseElement.innerText = `$${expense}`;

        //Change color based on balance
        balanceElement.style.color = total >= 0 ? '#28a745' : '#dc3545';
    }

    //Update chart
    function updateChart() {
        const amounts = transactions.map(transaction => transaction.amount);

        //Calculate total income
        const income = amounts.filter(item => item > 0).reduce((acc, item) => (acc += item), 0);

        //Calculate total expenses
        const expense = (amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1);

        //Calculate max value for scaling
        const maxValue = Math.max(income, expense);

        //Clear chart
        chartElement.innerHTML = '';

        //Add income bar
        const incomeBar = document.createElement('div');
        incomeBar.classList.add('chart-bar', 'income');
        incomeBar.style.height = maxValue > 0 ? `${(income/maxValue)*150}px` : '0px';
        incomeBar.innerHTML = `<div class = "chart-label">Income</div>`;
        chartElement.appendChild(incomeBar);

        //Add expense bar
        const expenseBar = document.createElement('div');
        expenseBar.classList.add('chart-bar', 'expense');
        expenseBar.style.height = maxValue > 0 ? `${(expense/maxValue) * 150}px` : '0px';
        expenseBar.innerHTML = `<div class = "chart-label">Expenses</div>`;
        chartElement.appendChild(expenseBar);
    }

    //Update local storage
    function updateLocalStorage() {
        localStorage.setItem('transactions', JSON.stringify(transactions));
    }

    //Event Listners
    addBtn.addEventListener('click', addTransaction);

    //MAke removeTransaction available globally for onclick attribute
    window.removeTransaction = removeTransaction;
});