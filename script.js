/* ============================================
   EXPENSE TRACKER - COMPLETE JAVASCRIPT
   ============================================ */

// ===== STATE MANAGEMENT =====
// This object holds all our application data
const appState = {
    expenses: [],
    filteredExpenses: [],
    editingId: null,
    darkMode: false,
    searchQuery: '',
    filterCategory: ''
};

// ===== CATEGORY EMOJI MAPPING =====
// Maps category names to emojis for display
const categoryEmojis = {
    'Food': '🍔',
    'Travel': '🚗',
    'Shopping': '🛍️',
    'Bills': '📄',
    'Entertainment': '🎬',
    'Health': '⚕️',
    'Other': '📌'
};

// ===== DOM ELEMENTS (Cache for performance) =====
// Select all elements we'll interact with
const elements = {
    expenseForm: document.getElementById('expenseForm'),
    descriptionInput: document.getElementById('description'),
    amountInput: document.getElementById('amount'),
    categoryInput: document.getElementById('category'),
    dateInput: document.getElementById('date'),
    expenseList: document.getElementById('expenseList'),
    searchInput: document.getElementById('searchInput'),
    filterCategory: document.getElementById('filterCategory'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    totalExpenses: document.getElementById('totalExpenses'),
    totalItems: document.getElementById('totalItems'),
    averageExpense: document.getElementById('averageExpense'),
    categoryBreakdown: document.getElementById('categoryBreakdown'),
    darkModeBtn: document.getElementById('darkModeBtn'),
    body: document.body
};

/* ============================================
   1. INITIALIZATION - Runs when page loads
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ App initialized');
    
    // Load data from Local Storage
    loadFromLocalStorage();
    
    // Set today's date as default in date input
    elements.dateInput.valueAsDate = new Date();
    
    // Load dark mode preference
    loadDarkModePreference();
    
    // Display all expenses
    displayExpenses(appState.expenses);
    updateSummary();
    updateCategoryBreakdown();
    
    // Attach event listeners
    attachEventListeners();
});

/* ============================================
   2. EVENT LISTENERS - Handle user interactions
   ============================================ */

function attachEventListeners() {
    // Form submission - Add new expense
    elements.expenseForm.addEventListener('submit', handleAddExpense);
    
    // Search input - Real-time search
    elements.searchInput.addEventListener('input', handleSearch);
    
    // Filter by category
    elements.filterCategory.addEventListener('change', handleFilterChange);
    
    // Clear filters button
    elements.clearFiltersBtn.addEventListener('click', handleClearFilters);
    
    // Dark mode toggle
    elements.darkModeBtn.addEventListener('click', toggleDarkMode);
}

/* ============================================
   3. ADD EXPENSE - Core functionality
   ============================================ */

function handleAddExpense(event) {
    // Prevent form from refreshing page
    event.preventDefault();
    
    // Check if we're editing or adding new
    if (appState.editingId) {
        updateExpense();
        return;
    }
    
    // Get values from form
    const description = elements.descriptionInput.value.trim();
    const amount = parseFloat(elements.amountInput.value);
    const category = elements.categoryInput.value;
    const date = elements.dateInput.value;
    
    // Validate inputs (basic check)
    if (!description || !amount || !category || !date) {
        alert('❌ Please fill in all fields');
        return;
    }
    
    if (amount <= 0) {
        alert('❌ Amount must be greater than 0');
        return;
    }
    
    // Create expense object with unique ID
    const expense = {
        id: Date.now(),  // Use timestamp as unique ID
        description: description,
        amount: amount,
        category: category,
        date: date,
        createdAt: new Date().toLocaleString()
    };
    
    // Add to expenses array
    appState.expenses.push(expense);
    
    // Save to Local Storage
    saveToLocalStorage();
    
    // Clear form
    elements.expenseForm.reset();
    elements.dateInput.valueAsDate = new Date();
    
    // Refresh display
    displayExpenses(appState.expenses);
    updateSummary();
    updateCategoryBreakdown();
    
    console.log('✅ Expense added:', expense);
    
    // Show success message
    showNotification('✅ Expense added successfully!', 'success');
}

/* ============================================
   4. DELETE EXPENSE
   ============================================ */

function deleteExpense(id) {
    // Confirm deletion
    if (confirm('Are you sure you want to delete this expense? ⚠️')) {
        // Find and remove the expense
        appState.expenses = appState.expenses.filter(exp => exp.id !== id);
        
        // Save to Local Storage
        saveToLocalStorage();
        
        // Refresh display
        displayExpenses(appState.expenses);
        updateSummary();
        updateCategoryBreakdown();
        
        console.log('✅ Expense deleted');
        showNotification('✅ Expense deleted!', 'success');
    }
}

/* ============================================
   5. EDIT EXPENSE
   ============================================ */

function startEditExpense(id) {
    // Find the expense to edit
    const expense = appState.expenses.find(exp => exp.id === id);
    
    if (!expense) return;
    
    // Fill form with current values
    elements.descriptionInput.value = expense.description;
    elements.amountInput.value = expense.amount;
    elements.categoryInput.value = expense.category;
    elements.dateInput.value = expense.date;
    
    // Set editing mode
    appState.editingId = id;
    
    // Change button text
    elements.expenseForm.querySelector('button[type="submit"]').textContent = '✏️ Update Expense';
    
    // Scroll to form
    elements.expenseForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Focus on first input
    elements.descriptionInput.focus();
    
    console.log('✅ Editing expense:', id);
}

function updateExpense() {
    // Get updated values from form
    const description = elements.descriptionInput.value.trim();
    const amount = parseFloat(elements.amountInput.value);
    const category = elements.categoryInput.value;
    const date = elements.dateInput.value;
    
    // Validate inputs
    if (!description || !amount || !category || !date) {
        alert('❌ Please fill in all fields');
        return;
    }
    
    if (amount <= 0) {
        alert('❌ Amount must be greater than 0');
        return;
    }
    
    // Find and update the expense
    const expense = appState.expenses.find(exp => exp.id === appState.editingId);
    if (expense) {
        expense.description = description;
        expense.amount = amount;
        expense.category = category;
        expense.date = date;
    }
    
    // Clear editing mode
    appState.editingId = null;
    
    // Reset button text
    elements.expenseForm.querySelector('button[type="submit"]').textContent = 'Add Expense';
    
    // Save and refresh
    saveToLocalStorage();
    displayExpenses(appState.expenses);
    updateSummary();
    updateCategoryBreakdown();
    elements.expenseForm.reset();
    elements.dateInput.valueAsDate = new Date();
    
    console.log('✅ Expense updated');
    showNotification('✅ Expense updated!', 'success');
}

/* ============================================
   6. DISPLAY EXPENSES - Render to HTML
   ============================================ */

function displayExpenses(expenses) {
    const listContainer = elements.expenseList;
    
    // If no expenses, show empty state
    if (expenses.length === 0) {
        listContainer.innerHTML = '<p class="empty-state">No expenses found. Try adding one! 💡</p>';
        return;
    }
    
    // Create HTML for each expense
    listContainer.innerHTML = expenses
        .sort((a, b) => new Date(b.date) - new Date(a.date))  // Sort by date (newest first)
        .map(expense => `
            <div class="expense-item">
                <div class="expense-details">
                    <div class="expense-category">${categoryEmojis[expense.category] || '📌'}</div>
                    <div class="expense-info">
                        <div class="expense-description">${expense.description}</div>
                        <div class="expense-meta">
                            <span>${expense.category}</span>
                            <span>${formatDate(expense.date)}</span>
                        </div>
                    </div>
                </div>
                <div class="expense-amount">₹${expense.amount.toFixed(2)}</div>
                <div class="expense-actions">
                    <button class="btn-edit" onclick="startEditExpense(${expense.id})">✏️ Edit</button>
                    <button class="btn-danger" onclick="deleteExpense(${expense.id})">🗑️ Delete</button>
                </div>
            </div>
        `)
        .join('');
    
    console.log('✅ Displayed', expenses.length, 'expenses');
}

/* ============================================
   7. SEARCH FUNCTIONALITY
   ============================================ */

function handleSearch(event) {
    const query = event.target.value.toLowerCase().trim();
    appState.searchQuery = query;
    
    // Filter expenses based on search query and selected category
    applyFilters();
    
    console.log('🔍 Searching for:', query);
}

/* ============================================
   8. FILTER BY CATEGORY
   ============================================ */

function handleFilterChange(event) {
    const category = event.target.value;
    appState.filterCategory = category;
    
    // Apply both search and filter
    applyFilters();
    
    console.log('📂 Filtering by:', category);
}

function applyFilters() {
    let filtered = appState.expenses;
    
    // Filter by search query (search in description)
    if (appState.searchQuery) {
        filtered = filtered.filter(expense =>
            expense.description.toLowerCase().includes(appState.searchQuery) ||
            expense.category.toLowerCase().includes(appState.searchQuery)
        );
    }
    
    // Filter by category
    if (appState.filterCategory) {
        filtered = filtered.filter(expense =>
            expense.category === appState.filterCategory
        );
    }
    
    appState.filteredExpenses = filtered;
    displayExpenses(filtered);
}

function handleClearFilters() {
    // Reset all filters
    appState.searchQuery = '';
    appState.filterCategory = '';
    
    elements.searchInput.value = '';
    elements.filterCategory.value = '';
    
    displayExpenses(appState.expenses);
    
    console.log('🧹 Filters cleared');
    showNotification('✅ Filters cleared!', 'success');
}

/* ============================================
   9. SUMMARY CALCULATIONS
   ============================================ */

function updateSummary() {
    const expenses = appState.expenses;
    
    if (expenses.length === 0) {
        elements.totalExpenses.textContent = '₹0.00';
        elements.totalItems.textContent = '0';
        elements.averageExpense.textContent = '₹0.00';
        return;
    }
    
    // Calculate total
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // Calculate count
    const count = expenses.length;
    
    // Calculate average
    const average = total / count;
    
    // Update DOM
    elements.totalExpenses.textContent = '₹' + total.toFixed(2);
    elements.totalItems.textContent = count;
    elements.averageExpense.textContent = '₹' + average.toFixed(2);
    
    console.log('📊 Summary updated - Total: ₹' + total.toFixed(2));
}

/* ============================================
   10. CATEGORY-WISE BREAKDOWN
   ============================================ */

function updateCategoryBreakdown() {
    const expenses = appState.expenses;
    
    // Group expenses by category and sum amounts
    const breakdown = {};
    
    expenses.forEach(expense => {
        if (!breakdown[expense.category]) {
            breakdown[expense.category] = 0;
        }
        breakdown[expense.category] += expense.amount;
    });
    
    // Create HTML for each category
    const html = Object.entries(breakdown)
        .sort((a, b) => b[1] - a[1])  // Sort by amount (highest first)
        .map(([category, amount]) => `
            <div class="category-item" style="background: linear-gradient(135deg, ${getCategoryColor(category)}, ${getCategoryColor(category)}dd);">
                <div class="emoji">${categoryEmojis[category] || '📌'}</div>
                <div class="name">${category}</div>
                <div class="amount">₹${amount.toFixed(2)}</div>
            </div>
        `)
        .join('');
    
    elements.categoryBreakdown.innerHTML = html || '<p class="empty-state">No expenses yet</p>';
    
    console.log('📂 Category breakdown updated');
}

/* ============================================
   11. DARK MODE TOGGLE
   ============================================ */

function toggleDarkMode() {
    // Toggle class on body
    elements.body.classList.toggle('dark-mode');
    
    // Toggle app state
    appState.darkMode = !appState.darkMode;
    
    // Update button text
    const isDark = elements.body.classList.contains('dark-mode');
    elements.darkModeBtn.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    
    // Save preference to Local Storage
    localStorage.setItem('darkMode', isDark);
    
    console.log('🌙 Dark mode:', isDark ? 'ON' : 'OFF');
}

function loadDarkModePreference() {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    
    if (darkMode) {
        elements.body.classList.add('dark-mode');
        appState.darkMode = true;
        elements.darkModeBtn.textContent = '☀️ Light Mode';
    }
}

/* ============================================
   12. LOCAL STORAGE - Save & Load data
   ============================================ */

function saveToLocalStorage() {
    // Convert expenses array to JSON and save
    localStorage.setItem('expenses', JSON.stringify(appState.expenses));
    console.log('💾 Data saved to Local Storage');
}

function loadFromLocalStorage() {
    // Load expenses from Local Storage
    const saved = localStorage.getItem('expenses');
    
    if (saved) {
        try {
            appState.expenses = JSON.parse(saved);
            console.log('📂 Loaded', appState.expenses.length, 'expenses from Local Storage');
        } catch (error) {
            console.error('❌ Error loading from Local Storage:', error);
            appState.expenses = [];
        }
    }
}

/* ============================================
   13. UTILITY FUNCTIONS
   ============================================ */

// Format date from YYYY-MM-DD to DD/MM/YYYY
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Get color for each category (for breakdown display)
function getCategoryColor(category) {
    const colors = {
        'Food': '#FF6B6B',
        'Travel': '#4ECDC4',
        'Shopping': '#FFE66D',
        'Bills': '#95E1D3',
        'Entertainment': '#C7CEEA',
        'Health': '#FFB7B2',
        'Other': '#A8E6CF'
    };
    return colors[category] || '#6366f1';
}

// Show notification message
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        font-weight: 600;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(400px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(400px);
        }
    }
`;
document.head.appendChild(style);

console.log('✅ Expense Tracker App Loaded Successfully!');/* ============================================
   EXPENSE TRACKER - COMPLETE JAVASCRIPT
   ============================================ */

// ===== STATE MANAGEMENT =====
// This object holds all our application data
const appState = {
    expenses: [],
    filteredExpenses: [],
    editingId: null,
    darkMode: false,
    searchQuery: '',
    filterCategory: ''
};

// ===== CATEGORY EMOJI MAPPING =====
// Maps category names to emojis for display
const categoryEmojis = {
    'Food': '🍔',
    'Travel': '🚗',
    'Shopping': '🛍️',
    'Bills': '📄',
    'Entertainment': '🎬',
    'Health': '⚕️',
    'Other': '📌'
};

// ===== DOM ELEMENTS (Cache for performance) =====
// Select all elements we'll interact with
const elements = {
    expenseForm: document.getElementById('expenseForm'),
    descriptionInput: document.getElementById('description'),
    amountInput: document.getElementById('amount'),
    categoryInput: document.getElementById('category'),
    dateInput: document.getElementById('date'),
    expenseList: document.getElementById('expenseList'),
    searchInput: document.getElementById('searchInput'),
    filterCategory: document.getElementById('filterCategory'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    totalExpenses: document.getElementById('totalExpenses'),
    totalItems: document.getElementById('totalItems'),
    averageExpense: document.getElementById('averageExpense'),
    categoryBreakdown: document.getElementById('categoryBreakdown'),
    darkModeBtn: document.getElementById('darkModeBtn'),
    body: document.body
};

/* ============================================
   1. INITIALIZATION - Runs when page loads
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ App initialized');
    
    // Load data from Local Storage
    loadFromLocalStorage();
    
    // Set today's date as default in date input
    elements.dateInput.valueAsDate = new Date();
    
    // Load dark mode preference
    loadDarkModePreference();
    
    // Display all expenses
    displayExpenses(appState.expenses);
    updateSummary();
    updateCategoryBreakdown();
    
    // Attach event listeners
    attachEventListeners();
});

/* ============================================
   2. EVENT LISTENERS - Handle user interactions
   ============================================ */

function attachEventListeners() {
    // Form submission - Add new expense
    elements.expenseForm.addEventListener('submit', handleAddExpense);
    
    // Search input - Real-time search
    elements.searchInput.addEventListener('input', handleSearch);
    
    // Filter by category
    elements.filterCategory.addEventListener('change', handleFilterChange);
    
    // Clear filters button
    elements.clearFiltersBtn.addEventListener('click', handleClearFilters);
    
    // Dark mode toggle
    elements.darkModeBtn.addEventListener('click', toggleDarkMode);
}

/* ============================================
   3. ADD EXPENSE - Core functionality
   ============================================ */

function handleAddExpense(event) {
    // Prevent form from refreshing page
    event.preventDefault();
    
    // Check if we're editing or adding new
    if (appState.editingId) {
        updateExpense();
        return;
    }
    
    // Get values from form
    const description = elements.descriptionInput.value.trim();
    const amount = parseFloat(elements.amountInput.value);
    const category = elements.categoryInput.value;
    const date = elements.dateInput.value;
    
    // Validate inputs (basic check)
    if (!description || !amount || !category || !date) {
        alert('❌ Please fill in all fields');
        return;
    }
    
    if (amount <= 0) {
        alert('❌ Amount must be greater than 0');
        return;
    }
    
    // Create expense object with unique ID
    const expense = {
        id: Date.now(),  // Use timestamp as unique ID
        description: description,
        amount: amount,
        category: category,
        date: date,
        createdAt: new Date().toLocaleString()
    };
    
    // Add to expenses array
    appState.expenses.push(expense);
    
    // Save to Local Storage
    saveToLocalStorage();
    
    // Clear form
    elements.expenseForm.reset();
    elements.dateInput.valueAsDate = new Date();
    
    // Refresh display
    displayExpenses(appState.expenses);
    updateSummary();
    updateCategoryBreakdown();
    
    console.log('✅ Expense added:', expense);
    
    // Show success message
    showNotification('✅ Expense added successfully!', 'success');
}

/* ============================================
   4. DELETE EXPENSE
   ============================================ */

function deleteExpense(id) {
    // Confirm deletion
    if (confirm('Are you sure you want to delete this expense? ⚠️')) {
        // Find and remove the expense
        appState.expenses = appState.expenses.filter(exp => exp.id !== id);
        
        // Save to Local Storage
        saveToLocalStorage();
        
        // Refresh display
        displayExpenses(appState.expenses);
        updateSummary();
        updateCategoryBreakdown();
        
        console.log('✅ Expense deleted');
        showNotification('✅ Expense deleted!', 'success');
    }
}

/* ============================================
   5. EDIT EXPENSE
   ============================================ */

function startEditExpense(id) {
    // Find the expense to edit
    const expense = appState.expenses.find(exp => exp.id === id);
    
    if (!expense) return;
    
    // Fill form with current values
    elements.descriptionInput.value = expense.description;
    elements.amountInput.value = expense.amount;
    elements.categoryInput.value = expense.category;
    elements.dateInput.value = expense.date;
    
    // Set editing mode
    appState.editingId = id;
    
    // Change button text
    elements.expenseForm.querySelector('button[type="submit"]').textContent = '✏️ Update Expense';
    
    // Scroll to form
    elements.expenseForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Focus on first input
    elements.descriptionInput.focus();
    
    console.log('✅ Editing expense:', id);
}

function updateExpense() {
    // Get updated values from form
    const description = elements.descriptionInput.value.trim();
    const amount = parseFloat(elements.amountInput.value);
    const category = elements.categoryInput.value;
    const date = elements.dateInput.value;
    
    // Validate inputs
    if (!description || !amount || !category || !date) {
        alert('❌ Please fill in all fields');
        return;
    }
    
    if (amount <= 0) {
        alert('❌ Amount must be greater than 0');
        return;
    }
    
    // Find and update the expense
    const expense = appState.expenses.find(exp => exp.id === appState.editingId);
    if (expense) {
        expense.description = description;
        expense.amount = amount;
        expense.category = category;
        expense.date = date;
    }
    
    // Clear editing mode
    appState.editingId = null;
    
    // Reset button text
    elements.expenseForm.querySelector('button[type="submit"]').textContent = 'Add Expense';
    
    // Save and refresh
    saveToLocalStorage();
    displayExpenses(appState.expenses);
    updateSummary();
    updateCategoryBreakdown();
    elements.expenseForm.reset();
    elements.dateInput.valueAsDate = new Date();
    
    console.log('✅ Expense updated');
    showNotification('✅ Expense updated!', 'success');
}

/* ============================================
   6. DISPLAY EXPENSES - Render to HTML
   ============================================ */

function displayExpenses(expenses) {
    const listContainer = elements.expenseList;
    
    // If no expenses, show empty state
    if (expenses.length === 0) {
        listContainer.innerHTML = '<p class="empty-state">No expenses found. Try adding one! 💡</p>';
        return;
    }
    
    // Create HTML for each expense
    listContainer.innerHTML = expenses
        .sort((a, b) => new Date(b.date) - new Date(a.date))  // Sort by date (newest first)
        .map(expense => `
            <div class="expense-item">
                <div class="expense-details">
                    <div class="expense-category">${categoryEmojis[expense.category] || '📌'}</div>
                    <div class="expense-info">
                        <div class="expense-description">${expense.description}</div>
                        <div class="expense-meta">
                            <span>${expense.category}</span>
                            <span>${formatDate(expense.date)}</span>
                        </div>
                    </div>
                </div>
                <div class="expense-amount">₹${expense.amount.toFixed(2)}</div>
                <div class="expense-actions">
                    <button class="btn-edit" onclick="startEditExpense(${expense.id})">✏️ Edit</button>
                    <button class="btn-danger" onclick="deleteExpense(${expense.id})">🗑️ Delete</button>
                </div>
            </div>
        `)
        .join('');
    
    console.log('✅ Displayed', expenses.length, 'expenses');
}

/* ============================================
   7. SEARCH FUNCTIONALITY
   ============================================ */

function handleSearch(event) {
    const query = event.target.value.toLowerCase().trim();
    appState.searchQuery = query;
    
    // Filter expenses based on search query and selected category
    applyFilters();
    
    console.log('🔍 Searching for:', query);
}

/* ============================================
   8. FILTER BY CATEGORY
   ============================================ */

function handleFilterChange(event) {
    const category = event.target.value;
    appState.filterCategory = category;
    
    // Apply both search and filter
    applyFilters();
    
    console.log('📂 Filtering by:', category);
}

function applyFilters() {
    let filtered = appState.expenses;
    
    // Filter by search query (search in description)
    if (appState.searchQuery) {
        filtered = filtered.filter(expense =>
            expense.description.toLowerCase().includes(appState.searchQuery) ||
            expense.category.toLowerCase().includes(appState.searchQuery)
        );
    }
    
    // Filter by category
    if (appState.filterCategory) {
        filtered = filtered.filter(expense =>
            expense.category === appState.filterCategory
        );
    }
    
    appState.filteredExpenses = filtered;
    displayExpenses(filtered);
}

function handleClearFilters() {
    // Reset all filters
    appState.searchQuery = '';
    appState.filterCategory = '';
    
    elements.searchInput.value = '';
    elements.filterCategory.value = '';
    
    displayExpenses(appState.expenses);
    
    console.log('🧹 Filters cleared');
    showNotification('✅ Filters cleared!', 'success');
}

/* ============================================
   9. SUMMARY CALCULATIONS
   ============================================ */

function updateSummary() {
    const expenses = appState.expenses;
    
    if (expenses.length === 0) {
        elements.totalExpenses.textContent = '₹0.00';
        elements.totalItems.textContent = '0';
        elements.averageExpense.textContent = '₹0.00';
        return;
    }
    
    // Calculate total
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // Calculate count
    const count = expenses.length;
    
    // Calculate average
    const average = total / count;
    
    // Update DOM
    elements.totalExpenses.textContent = '₹' + total.toFixed(2);
    elements.totalItems.textContent = count;
    elements.averageExpense.textContent = '₹' + average.toFixed(2);
    
    console.log('📊 Summary updated - Total: ₹' + total.toFixed(2));
}

/* ============================================
   10. CATEGORY-WISE BREAKDOWN
   ============================================ */

function updateCategoryBreakdown() {
    const expenses = appState.expenses;
    
    // Group expenses by category and sum amounts
    const breakdown = {};
    
    expenses.forEach(expense => {
        if (!breakdown[expense.category]) {
            breakdown[expense.category] = 0;
        }
        breakdown[expense.category] += expense.amount;
    });
    
    // Create HTML for each category
    const html = Object.entries(breakdown)
        .sort((a, b) => b[1] - a[1])  // Sort by amount (highest first)
        .map(([category, amount]) => `
            <div class="category-item" style="background: linear-gradient(135deg, ${getCategoryColor(category)}, ${getCategoryColor(category)}dd);">
                <div class="emoji">${categoryEmojis[category] || '📌'}</div>
                <div class="name">${category}</div>
                <div class="amount">₹${amount.toFixed(2)}</div>
            </div>
        `)
        .join('');
    
    elements.categoryBreakdown.innerHTML = html || '<p class="empty-state">No expenses yet</p>';
    
    console.log('📂 Category breakdown updated');
}

/* ============================================
   11. DARK MODE TOGGLE
   ============================================ */

function toggleDarkMode() {
    // Toggle class on body
    elements.body.classList.toggle('dark-mode');
    
    // Toggle app state
    appState.darkMode = !appState.darkMode;
    
    // Update button text
    const isDark = elements.body.classList.contains('dark-mode');
    elements.darkModeBtn.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
    
    // Save preference to Local Storage
    localStorage.setItem('darkMode', isDark);
    
    console.log('🌙 Dark mode:', isDark ? 'ON' : 'OFF');
}

function loadDarkModePreference() {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    
    if (darkMode) {
        elements.body.classList.add('dark-mode');
        appState.darkMode = true;
        elements.darkModeBtn.textContent = '☀️ Light Mode';
    }
}

/* ============================================
   12. LOCAL STORAGE - Save & Load data
   ============================================ */

function saveToLocalStorage() {
    // Convert expenses array to JSON and save
    localStorage.setItem('expenses', JSON.stringify(appState.expenses));
    console.log('💾 Data saved to Local Storage');
}

function loadFromLocalStorage() {
    // Load expenses from Local Storage
    const saved = localStorage.getItem('expenses');
    
    if (saved) {
        try {
            appState.expenses = JSON.parse(saved);
            console.log('📂 Loaded', appState.expenses.length, 'expenses from Local Storage');
        } catch (error) {
            console.error('❌ Error loading from Local Storage:', error);
            appState.expenses = [];
        }
    }
}

/* ============================================
   13. UTILITY FUNCTIONS
   ============================================ */

// Format date from YYYY-MM-DD to DD/MM/YYYY
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Get color for each category (for breakdown display)
function getCategoryColor(category) {
    const colors = {
        'Food': '#FF6B6B',
        'Travel': '#4ECDC4',
        'Shopping': '#FFE66D',
        'Bills': '#95E1D3',
        'Entertainment': '#C7CEEA',
        'Health': '#FFB7B2',
        'Other': '#A8E6CF'
    };
    return colors[category] || '#6366f1';
}

// Show notification message
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        font-weight: 600;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(400px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(400px);
        }
    }
`;
document.head.appendChild(style);

console.log('✅ Expense Tracker App Loaded Successfully!');