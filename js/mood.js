class MoodTracker {
    constructor() {
        this.moodData = this.loadMoodData();
        this.selectedMood = null;
        this.selectedTags = [];
        this.currentTab = 'log';
        this.charts = {};

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateStatusBar();
        this.renderMoodHistory();
        this.initializeCharts();
        this.generateInsights();
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.mood-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Mood selection
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectMood(e.target.closest('.mood-btn'));
            });
        });

        // Intensity slider
        const intensitySlider = document.getElementById('mood-intensity');
        const intensityValue = document.getElementById('intensity-value');
        const intensityFill = document.getElementById('intensity-fill');

        intensitySlider.addEventListener('input', (e) => {
            const value = e.target.value;
            intensityValue.textContent = `${value}/10`;
            intensityFill.style.width = `${(value / 10) * 100}%`;
        });

        // Tag selection
        document.querySelectorAll('.tag-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.toggleTag(e.target);
            });
        });

        // Save mood button
        document.getElementById('save-mood-btn').addEventListener('click', () => {
            this.saveMoodEntry();
        });

        // Clear mood button
        document.getElementById('clear-mood-btn').addEventListener('click', () => {
            this.clearMoodForm();
        });

        // Analytics period change
        document.getElementById('analytics-period').addEventListener('change', (e) => {
            this.updateAnalytics(e.target.value);
        });

        // History filter
        document.getElementById('history-filter').addEventListener('change', (e) => {
            this.filterHistory(e.target.value);
        });

        // Export history
        document.getElementById('export-history-btn').addEventListener('click', () => {
            this.exportHistory();
        });

        // Refresh insights
        document.getElementById('refresh-insights-btn').addEventListener('click', () => {
            this.generateInsights();
        });

        // Pagination
        document.getElementById('prev-page').addEventListener('click', () => {
            this.changePage(-1);
        });

        document.getElementById('next-page').addEventListener('click', () => {
            this.changePage(1);
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.mood-tabs .tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.mood-content').forEach(content => {
            content.classList.remove('active');
        });
        document.querySelector(`.mood-content[data-tab="${tabName}"]`).classList.add('active');

        this.currentTab = tabName;

        // Refresh tab-specific content
        if (tabName === 'analytics') {
            this.updateAnalytics();
        } else if (tabName === 'history') {
            this.renderMoodHistory();
        } else if (tabName === 'insights') {
            this.generateInsights();
        }
    }

    selectMood(moodBtn) {
        // Remove previous selection
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.classList.remove('selected');
        });

        // Select new mood
        moodBtn.classList.add('selected');
        this.selectedMood = {
            mood: moodBtn.dataset.mood,
            emoji: moodBtn.dataset.emoji,
            label: moodBtn.querySelector('.mood-label').textContent
        };
    }

    toggleTag(tagBtn) {
        const tag = tagBtn.dataset.tag;

        if (this.selectedTags.includes(tag)) {
            this.selectedTags = this.selectedTags.filter(t => t !== tag);
            tagBtn.classList.remove('selected');
        } else {
            this.selectedTags.push(tag);
            tagBtn.classList.add('selected');
        }
    }

    saveMoodEntry() {
        if (!this.selectedMood) {
            this.showNotification('Please select a mood first!', 'error');
            return;
        }

        const intensity = document.getElementById('mood-intensity').value;
        const notes = document.getElementById('mood-notes-input').value.trim();

        const entry = {
            id: Date.now(),
            date: new Date().toISOString(),
            mood: this.selectedMood.mood,
            emoji: this.selectedMood.emoji,
            label: this.selectedMood.label,
            intensity: parseInt(intensity),
            notes: notes,
            tags: [...this.selectedTags]
        };

        this.moodData.push(entry);
        this.saveMoodData();

        this.showNotification('Mood entry saved successfully!', 'success');
        this.clearMoodForm();
        this.updateStatusBar();
        this.renderMoodHistory();
        this.updateAnalytics();
        this.generateInsights();
    }

    clearMoodForm() {
        // Clear mood selection
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        this.selectedMood = null;

        // Reset intensity
        document.getElementById('mood-intensity').value = 5;
        document.getElementById('intensity-value').textContent = '5/10';
        document.getElementById('intensity-fill').style.width = '50%';

        // Clear notes
        document.getElementById('mood-notes-input').value = '';

        // Clear tags
        document.querySelectorAll('.tag-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        this.selectedTags = [];
    }

    updateStatusBar() {
        const today = new Date().toDateString();
        const todayEntries = this.moodData.filter(entry =>
            new Date(entry.date).toDateString() === today
        );

        // Current mood
        const currentMoodElement = document.getElementById('current-mood');
        if (todayEntries.length > 0) {
            const latestEntry = todayEntries[todayEntries.length - 1];
            currentMoodElement.textContent = `${latestEntry.emoji} ${latestEntry.label}`;
        } else {
            currentMoodElement.textContent = 'No mood logged today';
        }

        // Streak calculation
        const streak = this.calculateStreak();
        document.getElementById('streak-count').textContent = `Streak: ${streak} days`;

        // Total entries
        document.getElementById('total-entries').textContent = `Total entries: ${this.moodData.length}`;
    }

    calculateStreak() {
        if (this.moodData.length === 0) return 0;

        const sortedEntries = this.moodData.sort((a, b) => new Date(b.date) - new Date(a.date));
        let streak = 0;
        let currentDate = new Date();

        for (const entry of sortedEntries) {
            const entryDate = new Date(entry.date);
            const entryDateString = entryDate.toDateString();
            const currentDateString = currentDate.toDateString();

            if (entryDateString === currentDateString) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else if (entryDateString === new Date(currentDate.getTime() - 24 * 60 * 60 * 1000).toDateString()) {
                // Entry from yesterday, continue streak
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else {
                break;
            }
        }

        return streak;
    }

    renderMoodHistory(filter = 'all') {
        const historyList = document.getElementById('history-list');
        let filteredData = [...this.moodData];

        // Apply filter
        const now = new Date();
        switch (filter) {
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                filteredData = filteredData.filter(entry => new Date(entry.date) >= weekAgo);
                break;
            case 'month':
                const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                filteredData = filteredData.filter(entry => new Date(entry.date) >= monthAgo);
                break;
            case 'year':
                const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                filteredData = filteredData.filter(entry => new Date(entry.date) >= yearAgo);
                break;
        }

        // Sort by date (newest first)
        filteredData.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Pagination
        const itemsPerPage = 10;
        const totalPages = Math.ceil(filteredData.length / itemsPerPage);
        const currentPage = Math.min(this.currentPage || 1, totalPages) || 1;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const pageData = filteredData.slice(startIndex, endIndex);

        // Update pagination controls
        document.getElementById('prev-page').disabled = currentPage <= 1;
        document.getElementById('next-page').disabled = currentPage >= totalPages;
        document.getElementById('page-info').textContent = `Page ${currentPage} of ${totalPages || 1}`;

        // Render entries
        historyList.innerHTML = '';

        if (pageData.length === 0) {
            historyList.innerHTML = '<div class="no-entries">No mood entries found</div>';
            return;
        }

        pageData.forEach(entry => {
            const entryElement = this.createHistoryEntry(entry);
            historyList.appendChild(entryElement);
        });

        this.currentPage = currentPage;
    }

    createHistoryEntry(entry) {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'history-entry';

        const date = new Date(entry.date);
        const formattedDate = date.toLocaleDateString();
        const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        entryDiv.innerHTML = `
            <div class="entry-header">
                <div class="entry-mood">
                    <span class="entry-emoji">${entry.emoji}</span>
                    <span class="entry-label">${entry.label}</span>
                    <span class="entry-intensity">(${entry.intensity}/10)</span>
                </div>
                <div class="entry-date">${formattedDate} ${formattedTime}</div>
            </div>
            ${entry.notes ? `<div class="entry-notes">${entry.notes}</div>` : ''}
            ${entry.tags.length > 0 ? `<div class="entry-tags">${entry.tags.map(tag => `<span class="entry-tag">${tag}</span>`).join('')}</div>` : ''}
            <div class="entry-actions">
                <button class="entry-delete-btn" data-id="${entry.id}">Delete</button>
            </div>
        `;

        // Add delete functionality
        entryDiv.querySelector('.entry-delete-btn').addEventListener('click', () => {
            this.deleteEntry(entry.id);
        });

        return entryDiv;
    }

    deleteEntry(entryId) {
        if (confirm('Are you sure you want to delete this mood entry?')) {
            this.moodData = this.moodData.filter(entry => entry.id !== entryId);
            this.saveMoodData();
            this.updateStatusBar();
            this.renderMoodHistory();
            this.updateAnalytics();
            this.generateInsights();
            this.showNotification('Entry deleted successfully!', 'success');
        }
    }

    filterHistory(filter) {
        this.currentPage = 1;
        this.renderMoodHistory(filter);
    }

    changePage(direction) {
        const filter = document.getElementById('history-filter').value;
        this.currentPage = (this.currentPage || 1) + direction;
        this.renderMoodHistory(filter);
    }

    initializeCharts() {
        // Initialize Chart.js if available
        if (typeof Chart !== 'undefined') {
            this.initMoodChart();
            this.initTrendChart();
            this.initWeeklyChart();
        }
    }

    initMoodChart() {
        const ctx = document.getElementById('mood-chart');
        if (!ctx) return;

        const moodCounts = {};
        this.moodData.forEach(entry => {
            moodCounts[entry.label] = (moodCounts[entry.label] || 0) + 1;
        });

        this.charts.mood = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(moodCounts),
                datasets: [{
                    data: Object.values(moodCounts),
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
                        '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    initTrendChart() {
        const ctx = document.getElementById('trend-chart');
        if (!ctx) return;

        // Get last 30 days of data
        const last30Days = Array.from({ length: 30 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (29 - i));
            return date.toDateString();
        });

        const trendData = last30Days.map(dateStr => {
            const dayEntries = this.moodData.filter(entry =>
                new Date(entry.date).toDateString() === dateStr
            );
            return dayEntries.length > 0 ? dayEntries.reduce((sum, entry) => sum + entry.intensity, 0) / dayEntries.length : null;
        });

        this.charts.trend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: last30Days.map(date => new Date(date).toLocaleDateString()),
                datasets: [{
                    label: 'Average Mood Intensity',
                    data: trendData,
                    borderColor: '#36A2EB',
                    backgroundColor: 'rgba(54, 162, 235, 0.1)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 10
                    }
                }
            }
        });
    }

    initWeeklyChart() {
        const ctx = document.getElementById('weekly-chart');
        if (!ctx) return;

        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const weeklyData = daysOfWeek.map((_, index) => {
            const dayEntries = this.moodData.filter(entry =>
                new Date(entry.date).getDay() === index
            );
            return dayEntries.length > 0 ? dayEntries.reduce((sum, entry) => sum + entry.intensity, 0) / dayEntries.length : 0;
        });

        this.charts.weekly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: daysOfWeek,
                datasets: [{
                    label: 'Average Mood by Day',
                    data: weeklyData,
                    backgroundColor: '#FFCE56'
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 10
                    }
                }
            }
        });
    }

    updateAnalytics(period = '30') {
        const days = parseInt(period);
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const periodData = this.moodData.filter(entry =>
            new Date(entry.date) >= cutoffDate
        );

        // Update intensity stats
        if (periodData.length > 0) {
            const avgIntensity = periodData.reduce((sum, entry) => sum + entry.intensity, 0) / periodData.length;
            const highestMood = periodData.reduce((max, entry) => entry.intensity > max.intensity ? entry : max);
            const lowestMood = periodData.reduce((min, entry) => entry.intensity < min.intensity ? entry : min);

            document.getElementById('avg-intensity').textContent = `${avgIntensity.toFixed(1)}/10`;
            document.getElementById('highest-mood').textContent = `${highestMood.emoji} ${highestMood.label}`;
            document.getElementById('lowest-mood').textContent = `${lowestMood.emoji} ${lowestMood.label}`;
        } else {
            document.getElementById('avg-intensity').textContent = '0/10';
            document.getElementById('highest-mood').textContent = '--';
            document.getElementById('lowest-mood').textContent = '--';
        }

        // Update charts if they exist
        if (this.charts.mood) {
            this.charts.mood.destroy();
            this.initMoodChart();
        }
        if (this.charts.trend) {
            this.charts.trend.destroy();
            this.initTrendChart();
        }
        if (this.charts.weekly) {
            this.charts.weekly.destroy();
            this.initWeeklyChart();
        }
    }

    generateInsights() {
        const insights = this.analyzeMoodData();

        document.getElementById('trend-insight').textContent = insights.trend;
        document.getElementById('pattern-insight').textContent = insights.pattern;
        document.getElementById('recommendation-insight').textContent = insights.recommendation;
        document.getElementById('achievement-insight').textContent = insights.achievement;
    }

    analyzeMoodData() {
        if (this.moodData.length < 3) {
            return {
                trend: "Not enough data to analyze trends. Keep logging your mood!",
                pattern: "More entries needed to detect patterns.",
                recommendation: "Try to log your mood daily for better insights.",
                achievement: "Great start! You've logged your first mood entries."
            };
        }

        // Trend analysis
        const recentEntries = this.moodData.slice(-7);
        const avgRecent = recentEntries.reduce((sum, entry) => sum + entry.intensity, 0) / recentEntries.length;
        const avgOverall = this.moodData.reduce((sum, entry) => sum + entry.intensity, 0) / this.moodData.length;

        let trend = "Your mood has been stable recently.";
        if (avgRecent > avgOverall + 1) {
            trend = "Your mood has been trending upward! Keep up the positive momentum.";
        } else if (avgRecent < avgOverall - 1) {
            trend = "Your mood has been trending downward. Consider what might be affecting this.";
        }

        // Pattern analysis
        const dayPatterns = {};
        this.moodData.forEach(entry => {
            const day = new Date(entry.date).getDay();
            if (!dayPatterns[day]) dayPatterns[day] = [];
            dayPatterns[day].push(entry.intensity);
        });

        const bestDay = Object.entries(dayPatterns).reduce((best, [day, intensities]) => {
            const avg = intensities.reduce((sum, i) => sum + i, 0) / intensities.length;
            return avg > best.avg ? { day: parseInt(day), avg } : best;
        }, { day: 0, avg: 0 });

        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const pattern = `${daysOfWeek[bestDay.day]} tends to be your best day with an average mood of ${bestDay.avg.toFixed(1)}/10.`;

        // Recommendations
        const commonTags = {};
        this.moodData.forEach(entry => {
            entry.tags.forEach(tag => {
                commonTags[tag] = (commonTags[tag] || 0) + 1;
            });
        });

        const topTag = Object.entries(commonTags).sort(([,a], [,b]) => b - a)[0];
        const recommendation = topTag ?
            `Your mood is often influenced by "${topTag[0]}". Consider focusing on this area.` :
            "Try adding tags to your mood entries to better understand what affects your mood.";

        // Achievements
        const streak = this.calculateStreak();
        let achievement = `Current streak: ${streak} days! `;

        if (streak >= 7) {
            achievement += "🏆 Week warrior! You've maintained your streak for a week.";
        } else if (streak >= 30) {
            achievement += "👑 Mood master! A full month of consistent tracking.";
        } else if (this.moodData.length >= 50) {
            achievement += "📊 Data enthusiast! You've logged 50+ mood entries.";
        } else {
            achievement += "Keep going! Every entry helps you understand yourself better.";
        }

        return { trend, pattern, recommendation, achievement };
    }

    exportHistory() {
        const csvContent = [
            ['Date', 'Time', 'Mood', 'Intensity', 'Notes', 'Tags'].join(','),
            ...this.moodData.map(entry => [
                new Date(entry.date).toLocaleDateString(),
                new Date(entry.date).toLocaleTimeString(),
                entry.label,
                entry.intensity,
                `"${entry.notes.replace(/"/g, '""')}"`,
                entry.tags.join('; ')
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mood_history_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Mood history exported successfully!', 'success');
    }

    loadMoodData() {
        const data = localStorage.getItem('moodTrackerData');
        return data ? JSON.parse(data) : [];
    }

    saveMoodData() {
        localStorage.setItem('moodTrackerData', JSON.stringify(this.moodData));
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
            <span>${message}</span>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);

        // Hide and remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize mood tracker when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MoodTracker();
});