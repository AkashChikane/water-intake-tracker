const DAILY_GOAL = 2000; // ml
const STORAGE_KEY = 'waterIntakeData';

// Get today's date in YYYY-MM-DD format
function getTodayDate() {
    return new Date().toISOString().split('T')[0];
}

// Load data from localStorage
function loadData() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
}

// Save data to localStorage
function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Get today's entries
function getTodayEntries() {
    const data = loadData();
    const today = getTodayDate();
    return data[today] || [];
}

// Calculate total for today
function calculateTodayTotal() {
    const entries = getTodayEntries();
    return entries.reduce((total, entry) => total + entry.amount, 0);
}

// Update progress bar and stats
function updateDisplay() {
    const total = calculateTodayTotal();
    const percentage = Math.min((total / DAILY_GOAL) * 100, 100);
    
    document.getElementById('todayTotal').textContent = `${total} ml`;
    document.getElementById('progressFill').style.width = `${percentage}%`;
    document.getElementById('progressText').textContent = `${Math.round(percentage)}%`;
    
    renderEntries();
    renderHistory();
}

// Add water intake
function addWaterIntake() {
    const input = document.getElementById('waterAmount');
    const amount = parseInt(input.value);
    
    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    const data = loadData();
    const today = getTodayDate();
    
    if (!data[today]) {
        data[today] = [];
    }
    
    const entry = {
        id: Date.now(),
        amount: amount,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    
    data[today].push(entry);
    saveData(data);
    
    input.value = '';
    updateDisplay();
}

// Quick add function
function quickAdd(amount) {
    const data = loadData();
    const today = getTodayDate();
    
    if (!data[today]) {
        data[today] = [];
    }
    
    const entry = {
        id: Date.now(),
        amount: amount,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    
    data[today].push(entry);
    saveData(data);
    updateDisplay();
}

// Delete entry
function deleteEntry(id) {
    if (!confirm('Are you sure you want to delete this entry?')) {
        return;
    }
    
    const data = loadData();
    const today = getTodayDate();
    
    if (data[today]) {
        data[today] = data[today].filter(entry => entry.id !== id);
        if (data[today].length === 0) {
            delete data[today];
        }
        saveData(data);
        updateDisplay();
    }
}

// Edit entry
function editEntry(id) {
    const data = loadData();
    const today = getTodayDate();
    const entry = data[today].find(e => e.id === id);
    
    if (!entry) return;
    
    const newAmount = prompt('Enter new amount (ml):', entry.amount);
    
    if (newAmount && !isNaN(newAmount) && parseInt(newAmount) > 0) {
        entry.amount = parseInt(newAmount);
        saveData(data);
        updateDisplay();
    }
}

// Clear today's entries
function clearToday() {
    if (!confirm('Are you sure you want to clear all entries for today?')) {
        return;
    }
    
    const data = loadData();
    const today = getTodayDate();
    delete data[today];
    saveData(data);
    updateDisplay();
}

// Render today's entries
function renderEntries() {
    const entries = getTodayEntries();
    const container = document.getElementById('entriesList');
    
    if (entries.length === 0) {
        container.innerHTML = '<p class="empty-state">No entries yet. Start tracking your water intake!</p>';
        return;
    }
    
    container.innerHTML = entries.map(entry => `
        <div class="entry-item">
            <div class="entry-info">
                <span class="entry-amount">${entry.amount} ml</span>
                <span class="entry-time">${entry.time}</span>
            </div>
            <div class="entry-actions">
                <button class="btn-edit" onclick="editEntry(${entry.id})">Edit</button>
                <button class="btn-delete" onclick="deleteEntry(${entry.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Render history
function renderHistory() {
    const data = loadData();
    const container = document.getElementById('historyList');
    const today = getTodayDate();
    
    // Get all dates except today, sorted in descending order
    const dates = Object.keys(data)
        .filter(date => date !== today)
        .sort((a, b) => new Date(b) - new Date(a))
        .slice(0, 7); // Show last 7 days
    
    if (dates.length === 0) {
        container.innerHTML = '<p class="empty-state">No history yet</p>';
        return;
    }
    
    container.innerHTML = dates.map(date => {
        const entries = data[date];
        const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
        const percentage = Math.round((total / DAILY_GOAL) * 100);
        const dateObj = new Date(date + 'T00:00:00');
        const formattedDate = dateObj.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
        });
        
        return `
            <div class="history-item">
                <div class="history-date">${formattedDate}</div>
                <div class="history-amount">${total} ml</div>
                <div class="history-percentage">${percentage}% of daily goal</div>
            </div>
        `;
    }).join('');
}

// Allow Enter key to submit
document.getElementById('waterAmount').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addWaterIntake();
    }
});

// Initialize on page load
updateDisplay();
