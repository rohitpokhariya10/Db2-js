// Helper Selector
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// DOM Elements
const balance = $('#total-balance');
const income = $('#total-income');
const expense = $('#total-expense');
const list = $('#transaction-list');
const form = $('#transaction-form');
const text = $('#description'); // FIXED
const amount = $('#amount');
const modal = $('#modalOverlay');
const openModalBtn = $('#openModal');
const closeModalBtn = $('#closeModal');
const searchInput = $('#search-input');
const filterBtns = $$('.filter-btn');

const categoryIcons = {
    salary: '💰',
    food: '🍔',
    entertainment: '🎬',
    shopping: '🛍️',
    utilities: '⚡',
    other: '📦'
};

// Initial State
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentFilter = 'all';

// Add Transaction
function addTransaction(e) {
    e.preventDefault(); // FIXED

    const description = text.value.trim();
    const amt = parseFloat(amount.value);
    const type = $('input[name="transaction-type"]:checked').value;
    const category = $('#category').value;

    if (!description || isNaN(amt)) return;

    const finalAmount =
        type === 'expense' ? -Math.abs(amt) : Math.abs(amt);

    const transaction = {
        id: Date.now(),
        text: description,
        amount: finalAmount,
        type: type,
        category: category,
        date: new Date().toLocaleDateString() // FIXED
    };

    transactions.push(transaction);
    updateLocalStorage();
    init();

    form.reset();
    modal.classList.remove('active');
}

// Remove Transaction
function removeTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    init();
}

// Save to localStorage
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions)); // FIXED
}

// Calculate Totals
function updateValues() {
    let total = 0;
    let inc = 0;
    let exp = 0;

    transactions.forEach(t => {
        total += t.amount;
        if (t.amount > 0) inc += t.amount;
        else exp += t.amount;
    });

    balance.innerText = `$${total.toFixed(2)}`;
    income.innerText = `$${inc.toFixed(2)}`;
    expense.innerText = `$${Math.abs(exp).toFixed(2)}`;
}

// Render Transactions
function renderTransactions() {
    list.innerHTML = '';

    let filtered = transactions;

    const query = searchInput.value?.toLowerCase() || '';

    if (query) {
        filtered = filtered.filter(t =>
            t.text.toLowerCase().includes(query)
        );
    }

    if (currentFilter !== 'all') {
        filtered = filtered.filter(t => t.type === currentFilter);
    }

    filtered.forEach(transaction => {
        const item = document.createElement('li');
        item.classList.add('transaction-item');

        const itemClass =
            transaction.amount < 0
                ? 'amount-expense'
                : 'amount-income';

        item.innerHTML = `
            <div class="item-icon">${categoryIcons[transaction.category] || '📦'}</div>
            <div class="item-details">
                <p>${transaction.text}</p>
                <span>${transaction.date}</span>
            </div>
            <div class="item-amount ${itemClass}">
                ${transaction.amount < 0 ? '-' : '+'}
                $${Math.abs(transaction.amount).toFixed(2)}
            </div>
            <button class="delete-btn">🗑️</button>
        `;

        item.querySelector('.delete-btn')
            .addEventListener('click', () => {
                removeTransaction(transaction.id);
            });

        list.appendChild(item);
    });
}

// Init
function init() {
    renderTransactions();
    updateValues();
}

// Event Listeners
form.addEventListener('submit', addTransaction);

openModalBtn.addEventListener('click', () => {
    modal.classList.add('active');
});

closeModalBtn.addEventListener('click', () => {
    modal.classList.remove('active');
});

window.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
});

searchInput.addEventListener('input', renderTransactions);

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTransactions();
    });
});

init();