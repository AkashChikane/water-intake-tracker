const DAILY_GOAL = 2000; // ml
const STORAGE_KEY = 'waterIntakeData';
const ACHIEVEMENTS_KEY = 'waterAchievements';
const STREAK_KEY = 'waterStreak';

// Achievement definitions
const ACHIEVEMENTS = [
    { id: 'first_drop', name: 'First Drop', icon: '💧', desc: 'Log your first water intake', requirement: 1 },
    { id: 'hydration_hero', name: 'Hydration Hero', icon: '🦸', desc: 'Reach 100% of daily goal', requirement: 100 },
    { id: 'week_warrior', name: 'Week Warrior', icon: '⚔️', desc: 'Maintain 7-day streak', requirement: 7 },
    { id: 'glass_collector', name: 'Glass Collector', icon: '🥤', desc: 'Log 25 water entries', requirement: 25 },
    { id: 'bottle_master', name: 'Bottle Master', icon: '🍼', desc: 'Log 50 water entries', requirement: 50 },
    { id: 'hydration_champion', name: 'Hydration Champion', icon: '🏆', desc: 'Reach goal 10 times', requirement: 10 },
    { id: 'overachiever', name: 'Overachiever', icon: '🌟', desc: 'Exceed 150% of daily goal', requirement: 150 },
    { id: 'month_marathon', name: 'Month Marathon', icon: '🎯', desc: 'Maintain 30-day streak', requirement: 30 },
    { id: 'legendary', name: 'Legendary', icon: '👑', desc: 'Log 100 water entries', requirement: 100 },
    { id: 'streak_master', name: 'Streak Master', icon: '🔥', desc: 'Maintain 14-day streak', requirement: 14 }
];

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

// Load achievements
function loadAchievements() {
    const data = localStorage.getItem(ACHIEVEMENTS_KEY);
    return data ? JSON.parse(data) : [];
}

// Save achievements
function saveAchievements(achievements) {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
}

// Load streak data
function loadStreak() {
    const data = localStorage.getItem(STREAK_KEY);
    return data ? JSON.parse(data) : { current: 0, lastDate: null };
}

// Save streak data
function saveStreak(streak) {
    localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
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

// Calculate total entries count
function getTotalEntriesCount() {
    const data = loadData();
    let count = 0;
    for (const date in data) {
        count += data[date].length;
    }
    return count;
}

// Calculate days goal reached
function getDaysGoalReached() {
    const data = loadData();
    let count = 0;
    for (const date in data) {
        const total = data[date].reduce((sum, entry) => sum + entry.amount, 0);
        if (total >= DAILY_GOAL) count++;
    }
    return count;
}

// Update streak
function updateStreak() {
    const streak = loadStreak();
    const today = getTodayDate();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const todayTotal = calculateTodayTotal();
    
    if (todayTotal >= DAILY_GOAL) {
        if (streak.lastDate === yesterdayStr || streak.lastDate === today) {
            if (streak.lastDate === yesterdayStr) {
                streak.current += 1;
                streak.lastDate = today;
            }
        } else if (!streak.lastDate) {
            streak.current = 1;
            streak.lastDate = today;
        } else {
            streak.current = 1;
            streak.lastDate = today;
        }
    } else if (streak.lastDate && streak.lastDate !== today && streak.lastDate !== yesterdayStr) {
        streak.current = 0;
        streak.lastDate = null;
    }
    
    saveStreak(streak);
    return streak.current;
}

// Check and unlock achievements
function checkAchievements() {
    const unlockedAchievements = loadAchievements();
    const newlyUnlocked = [];
    
    const totalEntries = getTotalEntriesCount();
    const todayTotal = calculateTodayTotal();
    const todayPercentage = (todayTotal / DAILY_GOAL) * 100;
    const daysGoalReached = getDaysGoalReached();
    const streak = updateStreak();
    
    ACHIEVEMENTS.forEach(achievement => {
        if (unlockedAchievements.includes(achievement.id)) return;
        
        let unlocked = false;
        
        switch(achievement.id) {
            case 'first_drop':
                unlocked = totalEntries >= 1;
                break;
            case 'hydration_hero':
                unlocked = todayPercentage >= 100;
                break;
            case 'week_warrior':
                unlocked = streak >= 7;
                break;
            case 'glass_collector':
                unlocked = totalEntries >= 25;
                break;
            case 'bottle_master':
                unlocked = totalEntries >= 50;
                break;
            case 'hydration_champion':
                unlocked = daysGoalReached >= 10;
                break;
            case 'overachiever':
                unlocked = todayPercentage >= 150;
                break;
            case 'month_marathon':
                unlocked = streak >= 30;
                break;
            case 'legendary':
                unlocked = totalEntries >= 100;
                break;
            case 'streak_master':
                unlocked = streak >= 14;
                break;
        }
        
        if (unlocked) {
            unlockedAchievements.push(achievement.id);
            newlyUnlocked.push(achievement);
        }
    });
    
    saveAchievements(unlockedAchievements);
    
    // Show notifications for newly unlocked achievements
    newlyUnlocked.forEach((achievement, index) => {
        setTimeout(() => showAchievementNotification(achievement), index * 3000);
    });
}

// Show achievement notification
function showAchievementNotification(achievement) {
    const notification = document.getElementById('achievementNotification');
    document.getElementById('achievementBadge').textContent = achievement.icon;
    document.getElementById('achievementTitle').textContent = `🎉 ${achievement.name} Unlocked!`;
    document.getElementById('achievementDesc').textContent = achievement.desc;
    
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Update progress bar and stats
function updateDisplay() {
    const total = calculateTodayTotal();
    const percentage = Math.min((total / DAILY_GOAL) * 100, 100);
    const streak = updateStreak();
    const unlockedAchievements = loadAchievements();
    
    document.getElementById('todayTotal').textContent = `${total} ml`;
    document.getElementById('progressFill').style.width = `${percentage}%`;
    document.getElementById('progressText').textContent = `${Math.round(percentage)}%`;
    document.getElementById('streakCount').textContent = `${streak} days`;
    document.getElementById('badgeCount').textContent = unlockedAchievements.length;
    
    renderEntries();
    renderHistory();
    renderAchievements();
    renderBadgeScroll();
}

// Render badge scroll
function renderBadgeScroll() {
    const unlockedAchievements = loadAchievements();
    const container = document.getElementById('badgeScroll');
    
    if (unlockedAchievements.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 10px; color: var(--text-secondary); font-size: 0.9rem;">🎯 Complete challenges to earn badges!</div>';
        return;
    }
    
    container.innerHTML = ACHIEVEMENTS
        .filter(a => unlockedAchievements.includes(a.id))
        .map(achievement => `
            <div class="mini-badge unlocked" title="${achievement.desc}">
                <div class="mini-badge-icon">${achievement.icon}</div>
                <div class="mini-badge-name">${achievement.name}</div>
            </div>
        `).join('');
}

// Render achievements
function renderAchievements() {
    const unlockedAchievements = loadAchievements();
    const container = document.getElementById('achievementsList');
    
    container.innerHTML = ACHIEVEMENTS.map(achievement => {
        const isUnlocked = unlockedAchievements.includes(achievement.id);
        return `
            <div class="achievement-item ${isUnlocked ? 'unlocked' : 'locked'}">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-name">${achievement.name}</div>
                <div class="achievement-desc">${achievement.desc}</div>
            </div>
        `;
    }).join('');
}

// Add water intake
function addWaterIntake() {
    const input = document.getElementById('waterAmount');
    const amount = parseInt(input.value);
    
    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    addWater(amount, 'Custom');
    input.value = '';
}

// Quick add function with vessel type
function quickAdd(amount, vesselType = 'Quick Add') {
    addWater(amount, vesselType);
}

// Core add water function
function addWater(amount, vesselType) {
    const data = loadData();
    const today = getTodayDate();
    
    if (!data[today]) {
        data[today] = [];
    }
    
    const entry = {
        id: Date.now(),
        amount: amount,
        type: vesselType,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    
    data[today].push(entry);
    saveData(data);
    
    // Add celebration animation
    createWaterDropAnimation();
    
    updateDisplay();
    checkAchievements();
}

// Water drop animation
function createWaterDropAnimation() {
    const drop = document.createElement('div');
    drop.textContent = '💧';
    drop.style.position = 'fixed';
    drop.style.left = Math.random() * window.innerWidth + 'px';
    drop.style.top = '-50px';
    drop.style.fontSize = '2rem';
    drop.style.zIndex = '9999';
    drop.style.pointerEvents = 'none';
    drop.style.transition = 'all 1s ease-in';
    
    document.body.appendChild(drop);
    
    setTimeout(() => {
        drop.style.top = window.innerHeight + 'px';
        drop.style.opacity = '0';
    }, 10);
    
    setTimeout(() => {
        drop.remove();
    }, 1000);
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
        checkAchievements();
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
    
    // Reverse to show newest first
    container.innerHTML = [...entries].reverse().map(entry => `
        <div class="entry-item">
            <div class="entry-info">
                <span class="entry-amount">${entry.amount} ml</span>
                <span class="entry-time">${entry.time}</span>
                ${entry.type ? `<span class="entry-type">${entry.type}</span>` : ''}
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
        container.innerHTML = '<p class="empty-state">No history yet. Keep logging water to see your progress!</p>';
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
        
        let status = '';
        if (percentage >= 100) status = '✅';
        else if (percentage >= 75) status = '🟡';
        else status = '🔴';
        
        return `
            <div class="history-item">
                <div class="history-date">${status} ${formattedDate}</div>
                <div class="history-amount">${total} ml</div>
                <div class="history-percentage">${percentage}% of daily goal • ${entries.length} entries</div>
            </div>
        `;
    }).join('');
}

// Allow Enter key to submit
document.getElementById('waterAmount')?.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addWaterIntake();
    }
});

// Initialize on page load
updateDisplay();
