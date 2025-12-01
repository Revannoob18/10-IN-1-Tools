// Fitness Tracker Premium JavaScript

class FitnessTracker {
    constructor() {
        this.workouts = [];
        this.calories = [];
        this.goals = {};
        this.currentStreak = 0;

        this.init();
    }

    init() {
        this.bindElements();
        this.loadData();
        this.setupEventListeners();
        this.initializeTabs();
        this.updateUI();
        this.initializeCharts();
    }

    bindElements() {
        // Tabs
        this.tabs = document.querySelectorAll('.fitness-tabs .tab-btn');
        this.tabContents = document.querySelectorAll('.fitness-tabs .tab-content');

        // Log workout elements
        this.workoutDate = document.getElementById('workout-date');
        this.workoutType = document.getElementById('workout-type');
        this.exerciseName = document.getElementById('exercise-name');
        this.duration = document.getElementById('duration');
        this.caloriesBurned = document.getElementById('calories-burned');
        this.notes = document.getElementById('notes');
        this.logWorkoutBtn = document.getElementById('log-workout-btn');
        this.quickButtons = document.querySelectorAll('.quick-btn');

        // Calories elements
        this.foodName = document.getElementById('food-name');
        this.caloriesIntake = document.getElementById('calories-intake');
        this.mealType = document.getElementById('meal-type');
        this.logCaloriesBtn = document.getElementById('log-calories-btn');
        this.burnedToday = document.getElementById('burned-today');
        this.consumedToday = document.getElementById('consumed-today');
        this.netCalories = document.getElementById('net-calories');

        // Goals elements
        this.weeklyWorkouts = document.getElementById('weekly-workouts');
        this.dailyCalories = document.getElementById('daily-calories');
        this.targetWeight = document.getElementById('target-weight');
        this.goalDeadline = document.getElementById('goal-deadline');
        this.saveGoalsBtn = document.getElementById('save-goals-btn');
        this.goalsDisplay = document.getElementById('goals-display');

        // Progress elements
        this.workoutChart = document.getElementById('workout-chart');
        this.caloriesChart = document.getElementById('calories-chart');
        this.weekWorkouts = document.getElementById('week-workouts');
        this.weekCalories = document.getElementById('week-calories');
        this.weekAvg = document.getElementById('week-avg');
        this.weekStreak = document.getElementById('week-streak');

        // History elements
        this.historyFilter = document.getElementById('history-filter');
        this.historyDate = document.getElementById('history-date');
        this.filterHistoryBtn = document.getElementById('filter-history-btn');
        this.historyList = document.getElementById('history-list');
        this.exportHistoryBtn = document.getElementById('export-history-btn');
        this.clearHistoryBtn = document.getElementById('clear-history-btn');
    }

    setupEventListeners() {
        // Tab switching
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });

        // Log workout events
        this.logWorkoutBtn.addEventListener('click', () => this.logWorkout());
        this.quickButtons.forEach(btn => {
            btn.addEventListener('click', () => this.quickLog(btn));
        });

        // Calories events
        this.logCaloriesBtn.addEventListener('click', () => this.logCalories());

        // Goals events
        this.saveGoalsBtn.addEventListener('click', () => this.saveGoals());

        // History events
        this.filterHistoryBtn.addEventListener('click', () => this.filterHistory());
        this.exportHistoryBtn.addEventListener('click', () => this.exportHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Set default date to today
        const today = new Date().toISOString().split('T')[0];
        this.workoutDate.value = today;
        this.historyDate.value = today;
    }

    initializeTabs() {
        this.switchTab('log');
    }

    switchTab(tabName) {
        this.tabs.forEach(tab => tab.classList.remove('active'));
        this.tabContents.forEach(content => content.classList.remove('active'));

        const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
        const activeContent = document.getElementById(`${tabName}-content`);

        if (activeTab && activeContent) {
            activeTab.classList.add('active');
            activeContent.classList.add('active');
        }
    }

    logWorkout() {
        const workout = {
            id: Date.now(),
            date: this.workoutDate.value,
            type: this.workoutType.value,
            exercise: this.exerciseName.value.trim(),
            duration: parseInt(this.duration.value) || 0,
            caloriesBurned: parseInt(this.caloriesBurned.value) || 0,
            notes: this.notes.value.trim(),
            timestamp: new Date().toISOString()
        };

        if (!workout.exercise || workout.duration <= 0) {
            this.showNotification('Please fill in exercise name and duration', 'error');
            return;
        }

        this.workouts.push(workout);
        this.saveData();
        this.updateUI();
        this.clearWorkoutForm();
        this.showNotification('Workout logged successfully!', 'success');
    }

    quickLog(button) {
        const exercise = button.dataset.exercise;
        const calories = parseInt(button.dataset.calories);
        const duration = parseInt(button.dataset.duration);

        // Fill form with quick data
        this.exerciseName.value = exercise;
        this.caloriesBurned.value = calories;
        this.duration.value = duration;

        // Auto-determine workout type
        if (exercise.toLowerCase().includes('run') || exercise.toLowerCase().includes('cycle')) {
            this.workoutType.value = 'cardio';
        } else if (exercise.toLowerCase().includes('yoga') || exercise.toLowerCase().includes('pilates')) {
            this.workoutType.value = exercise.toLowerCase();
        } else {
            this.workoutType.value = 'strength';
        }
    }

    logCalories() {
        const calorieEntry = {
            id: Date.now(),
            food: this.foodName.value.trim(),
            calories: parseInt(this.caloriesIntake.value) || 0,
            mealType: this.mealType.value,
            date: new Date().toISOString().split('T')[0],
            timestamp: new Date().toISOString()
        };

        if (!calorieEntry.food || calorieEntry.calories <= 0) {
            this.showNotification('Please fill in food name and calories', 'error');
            return;
        }

        this.calories.push(calorieEntry);
        this.saveData();
        this.updateUI();
        this.clearCaloriesForm();
        this.showNotification('Calories logged successfully!', 'success');
    }

    saveGoals() {
        this.goals = {
            weeklyWorkouts: parseInt(this.weeklyWorkouts.value) || 0,
            dailyCalories: parseInt(this.dailyCalories.value) || 0,
            targetWeight: parseFloat(this.targetWeight.value) || 0,
            deadline: this.goalDeadline.value
        };

        this.saveData();
        this.updateGoalsDisplay();
        this.showNotification('Goals saved successfully!', 'success');
    }

    updateGoalsDisplay() {
        if (!this.goals.weeklyWorkouts && !this.goals.dailyCalories && !this.goals.targetWeight) {
            this.goalsDisplay.innerHTML = '<p class="no-goals">No goals set yet. Set your first goal above!</p>';
            return;
        }

        let html = '<div class="goals-list">';

        if (this.goals.weeklyWorkouts) {
            html += `
                <div class="goal-item">
                    <div class="goal-icon">🎯</div>
                    <div class="goal-content">
                        <div class="goal-title">Weekly Workouts</div>
                        <div class="goal-value">${this.goals.weeklyWorkouts} sessions/week</div>
                    </div>
                </div>
            `;
        }

        if (this.goals.dailyCalories) {
            html += `
                <div class="goal-item">
                    <div class="goal-icon">🔥</div>
                    <div class="goal-content">
                        <div class="goal-title">Daily Calories</div>
                        <div class="goal-value">${this.goals.dailyCalories} calories/day</div>
                    </div>
                </div>
            `;
        }

        if (this.goals.targetWeight) {
            html += `
                <div class="goal-item">
                    <div class="goal-icon">⚖️</div>
                    <div class="goal-content">
                        <div class="goal-title">Target Weight</div>
                        <div class="goal-value">${this.goals.targetWeight} kg</div>
                        ${this.goals.deadline ? `<div class="goal-deadline">by ${this.formatDate(this.goals.deadline)}</div>` : ''}
                    </div>
                </div>
            `;
        }

        html += '</div>';
        this.goalsDisplay.innerHTML = html;
    }

    updateUI() {
        this.updateDailySummary();
        this.updateProgressStats();
        this.updateHistory();
        this.updateCharts();
    }

    updateDailySummary() {
        const today = new Date().toISOString().split('T')[0];

        const todayWorkouts = this.workouts.filter(w => w.date === today);
        const todayCalories = this.calories.filter(c => c.date === today);

        const burned = todayWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
        const consumed = todayCalories.reduce((sum, c) => sum + c.calories, 0);
        const net = burned - consumed;

        this.burnedToday.textContent = burned;
        this.consumedToday.textContent = consumed;
        this.netCalories.textContent = net;
        this.netCalories.style.color = net >= 0 ? '#4CAF50' : '#f44336';
    }

    updateProgressStats() {
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const weekWorkouts = this.workouts.filter(w => new Date(w.date) >= weekAgo);
        const weekCalories = this.calories.filter(c => new Date(c.date) >= weekAgo);

        const workoutCount = weekWorkouts.length;
        const caloriesBurned = weekWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
        const avgPerDay = Math.round(caloriesBurned / 7);

        this.weekWorkouts.textContent = workoutCount;
        this.weekCalories.textContent = caloriesBurned;
        this.weekAvg.textContent = avgPerDay;
        this.weekStreak.textContent = this.calculateStreak();
    }

    calculateStreak() {
        const today = new Date();
        let streak = 0;
        let checkDate = new Date(today);

        while (streak < 365) { // Max 1 year streak
            const dateStr = checkDate.toISOString().split('T')[0];
            const hasWorkout = this.workouts.some(w => w.date === dateStr);

            if (hasWorkout) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        return streak;
    }

    initializeCharts() {
        this.updateCharts();
    }

    updateCharts() {
        this.updateWorkoutChart();
        this.updateCaloriesChart();
    }

    updateWorkoutChart() {
        const ctx = this.workoutChart.getContext('2d');

        // Get last 7 days
        const dates = [];
        const workoutCounts = [];
        const calorieCounts = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            dates.push(date.toLocaleDateString('en-US', { weekday: 'short' }));

            const dayWorkouts = this.workouts.filter(w => w.date === dateStr);
            workoutCounts.push(dayWorkouts.length);
            calorieCounts.push(dayWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0));
        }

        if (this.workoutChartInstance) {
            this.workoutChartInstance.destroy();
        }

        this.workoutChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: dates,
                datasets: [{
                    label: 'Workouts',
                    data: workoutCounts,
                    backgroundColor: 'rgba(76, 175, 80, 0.6)',
                    borderColor: 'rgba(76, 175, 80, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    updateCaloriesChart() {
        const ctx = this.caloriesChart.getContext('2d');

        // Get last 30 days
        const dates = [];
        const burnedData = [];
        const consumedData = [];

        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            if (i % 5 === 0) { // Show every 5th date to avoid crowding
                dates.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            } else {
                dates.push('');
            }

            const dayWorkouts = this.workouts.filter(w => w.date === dateStr);
            const dayCalories = this.calories.filter(c => c.date === dateStr);

            burnedData.push(dayWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0));
            consumedData.push(dayCalories.reduce((sum, c) => sum + c.calories, 0));
        }

        if (this.caloriesChartInstance) {
            this.caloriesChartInstance.destroy();
        }

        this.caloriesChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: dates,
                datasets: [{
                    label: 'Calories Burned',
                    data: burnedData,
                    borderColor: 'rgba(76, 175, 80, 1)',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    tension: 0.4
                }, {
                    label: 'Calories Consumed',
                    data: consumedData,
                    borderColor: 'rgba(255, 152, 0, 1)',
                    backgroundColor: 'rgba(255, 152, 0, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    updateHistory() {
        const filter = this.historyFilter.value;
        const dateFilter = this.historyDate.value;

        let filteredItems = [];

        if (filter === 'all' || filter === 'workouts') {
            filteredItems.push(...this.workouts.map(w => ({ ...w, type: 'workout' })));
        }

        if (filter === 'all' || filter === 'calories') {
            filteredItems.push(...this.calories.map(c => ({ ...c, type: 'calorie' })));
        }

        // Sort by timestamp (newest first)
        filteredItems.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        // Filter by date if specified
        if (dateFilter) {
            filteredItems = filteredItems.filter(item => {
                const itemDate = item.type === 'workout' ? item.date : item.date;
                return itemDate === dateFilter;
            });
        }

        this.renderHistory(filteredItems);
    }

    renderHistory(items) {
        if (items.length === 0) {
            this.historyList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📊</div>
                    <div class="empty-text">No fitness data found</div>
                    <div class="empty-subtext">Try adjusting your filters or log some activities!</div>
                </div>
            `;
            return;
        }

        const html = items.map(item => {
            if (item.type === 'workout') {
                return `
                    <div class="history-item workout-item">
                        <div class="history-icon">💪</div>
                        <div class="history-content">
                            <div class="history-title">${item.exercise}</div>
                            <div class="history-details">
                                ${item.type} • ${item.duration}min • ${item.caloriesBurned} cal • ${this.formatDate(item.date)}
                            </div>
                            ${item.notes ? `<div class="history-notes">${item.notes}</div>` : ''}
                        </div>
                        <div class="history-actions">
                            <button class="delete-btn" onclick="fitnessTracker.deleteItem(${item.id}, 'workout')">🗑️</button>
                        </div>
                    </div>
                `;
            } else {
                return `
                    <div class="history-item calorie-item">
                        <div class="history-icon">🍎</div>
                        <div class="history-content">
                            <div class="history-title">${item.food}</div>
                            <div class="history-details">
                                ${item.mealType} • ${item.calories} cal • ${this.formatDate(item.date)}
                            </div>
                        </div>
                        <div class="history-actions">
                            <button class="delete-btn" onclick="fitnessTracker.deleteItem(${item.id}, 'calorie')">🗑️</button>
                        </div>
                    </div>
                `;
            }
        }).join('');

        this.historyList.innerHTML = html;
    }

    deleteItem(id, type) {
        if (!confirm('Are you sure you want to delete this item?')) return;

        if (type === 'workout') {
            this.workouts = this.workouts.filter(w => w.id !== id);
        } else {
            this.calories = this.calories.filter(c => c.id !== id);
        }

        this.saveData();
        this.updateUI();
        this.showNotification('Item deleted successfully', 'success');
    }

    filterHistory() {
        this.updateHistory();
    }

    exportHistory() {
        const data = {
            workouts: this.workouts,
            calories: this.calories,
            goals: this.goals,
            exportDate: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `fitness-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('Data exported successfully!', 'success');
    }

    clearHistory() {
        if (!confirm('Are you sure you want to clear all fitness data? This cannot be undone.')) return;

        this.workouts = [];
        this.calories = [];
        this.goals = {};
        this.saveData();
        this.updateUI();
        this.showNotification('All data cleared', 'success');
    }

    clearWorkoutForm() {
        this.exerciseName.value = '';
        this.duration.value = '';
        this.caloriesBurned.value = '';
        this.notes.value = '';
    }

    clearCaloriesForm() {
        this.foodName.value = '';
        this.caloriesIntake.value = '';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    saveData() {
        try {
            localStorage.setItem('fitness-workouts', JSON.stringify(this.workouts));
            localStorage.setItem('fitness-calories', JSON.stringify(this.calories));
            localStorage.setItem('fitness-goals', JSON.stringify(this.goals));
        } catch (e) {
            console.warn('Failed to save fitness data:', e);
        }
    }

    loadData() {
        try {
            this.workouts = JSON.parse(localStorage.getItem('fitness-workouts') || '[]');
            this.calories = JSON.parse(localStorage.getItem('fitness-calories') || '[]');
            this.goals = JSON.parse(localStorage.getItem('fitness-goals') || '{}');

            // Load goals into form
            if (this.goals.weeklyWorkouts) this.weeklyWorkouts.value = this.goals.weeklyWorkouts;
            if (this.goals.dailyCalories) this.dailyCalories.value = this.goals.dailyCalories;
            if (this.goals.targetWeight) this.targetWeight.value = this.goals.targetWeight;
            if (this.goals.deadline) this.goalDeadline.value = this.goals.deadline;
        } catch (e) {
            console.warn('Failed to load fitness data:', e);
            this.workouts = [];
            this.calories = [];
            this.goals = {};
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
            <span class="notification-text">${message}</span>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => notification.classList.add('show'), 10);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.fitnessTracker = new FitnessTracker();
});

// Add notification styles
const notificationStyles = `
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: rgba(0, 0, 0, 0.9);
    color: #ffffff;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    display: flex;
    align-items: center;
    gap: 0.75rem;
    z-index: 10000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    font-weight: 500;
}

.notification.show {
    transform: translateX(0);
}

.notification.success {
    border-color: rgba(76, 175, 80, 0.3);
}

.notification.error {
    border-color: rgba(244, 67, 54, 0.3);
}

.notification-icon {
    font-size: 1.2rem;
}
`;

// Inject notification styles
const style = document.createElement('style');
style.textContent = notificationStyles;
document.head.appendChild(style);