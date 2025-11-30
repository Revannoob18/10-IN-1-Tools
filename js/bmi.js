// BMI Calculator Premium JavaScript
class BMICalculator {
    constructor() {
        this.history = this.loadHistory();
        this.currentBMI = null;
        this.currentCategory = null;
        this.initializeElements();
        this.setupEventListeners();
        this.updateStatusBar();
        this.renderHistory();
        this.updateHistoryStats();
    }

    initializeElements() {
        // Tab elements
        this.tabs = document.querySelectorAll('.bmi-tabs .tab-btn');
        this.tabContents = document.querySelectorAll('.bmi-content');

        // Input elements
        this.weightInput = document.getElementById('weight');
        this.heightInput = document.getElementById('height');
        this.ageInput = document.getElementById('age');
        this.genderSelect = document.getElementById('gender');
        this.weightUnit = document.getElementById('weight-unit');
        this.heightUnit = document.getElementById('height-unit');

        // Options
        this.detailedAnalysis = document.getElementById('detailed-analysis');
        this.autoSave = document.getElementById('save-automatically');

        // Buttons
        this.calculateBtn = document.getElementById('calculate-bmi-btn');
        this.clearBtn = document.getElementById('clear-calculator');
        this.saveBtn = document.getElementById('save-calculation');

        // Results elements
        this.resultsSection = document.getElementById('results-section');
        this.bmiValue = document.getElementById('bmi-value');
        this.bmiCategory = document.getElementById('bmi-category');
        this.bmiMarker = document.getElementById('bmi-marker');
        this.healthyRange = document.getElementById('healthy-range');
        this.weightStatus = document.getElementById('weight-status');
        this.weightChange = document.getElementById('weight-change');
        this.healthRisk = document.getElementById('health-risk');
        this.recommendationsList = document.getElementById('recommendations-list');

        // Status bar
        this.totalCalculations = document.getElementById('total-calculations');
        this.averageBMI = document.getElementById('average-bmi');
        this.lastCalculation = document.getElementById('last-calculation');

        // History elements
        this.historyList = document.getElementById('history-list');
        this.historyFilter = document.getElementById('history-filter');
        this.clearHistoryBtn = document.querySelector('.clear-history-btn');
        this.historyStats = {
            total: document.getElementById('stat-total'),
            average: document.getElementById('stat-average'),
            normal: document.getElementById('stat-normal')
        };

        // Share buttons
        this.copyResultsBtn = document.getElementById('copy-results-btn');
        this.exportResultsBtn = document.getElementById('export-results-btn');
        this.shareResultsBtn = document.getElementById('share-results-btn');

        // Formula display
        this.bmiFormula = document.getElementById('bmi-formula');
    }

    setupEventListeners() {
        // Tab switching
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });

        // Input events
        this.weightInput.addEventListener('input', () => this.updateFormula());
        this.heightInput.addEventListener('input', () => this.updateFormula());
        this.weightUnit.addEventListener('change', () => this.updateFormula());
        this.heightUnit.addEventListener('change', () => this.updateFormula());

        // Button events
        this.calculateBtn.addEventListener('click', () => this.calculateBMI());
        this.clearBtn.addEventListener('click', () => this.clearCalculator());
        this.saveBtn.addEventListener('click', () => this.saveCalculation());

        // History events
        this.historyFilter.addEventListener('change', () => this.filterHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Share events
        this.copyResultsBtn.addEventListener('click', () => this.copyResults());
        this.exportResultsBtn.addEventListener('click', () => this.exportResults());
        this.shareResultsBtn.addEventListener('click', () => this.shareResults());

        // Enter key support
        [this.weightInput, this.heightInput, this.ageInput].forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.calculateBMI();
            });
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        this.tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        // Update tab content
        this.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-content`);
        });
    }

    updateFormula() {
        const weight = parseFloat(this.weightInput.value);
        const height = parseFloat(this.heightInput.value);

        if (weight && height) {
            const weightKg = this.convertWeightToKg(weight);
            const heightM = this.convertHeightToM(height);

            if (heightM > 0) {
                this.bmiFormula.textContent = `Formula: ${weightKg.toFixed(1)} kg / [${heightM.toFixed(2)} m]²`;
            }
        } else {
            this.bmiFormula.textContent = 'Formula: weight (kg) / [height (m)]²';
        }
    }

    convertWeightToKg(weight) {
        return this.weightUnit.value === 'lbs' ? weight * 0.453592 : weight;
    }

    convertHeightToM(height) {
        switch (this.heightUnit.value) {
            case 'cm': return height / 100;
            case 'ft': return height * 0.3048;
            case 'm': return height;
            default: return height / 100;
        }
    }

    calculateBMI() {
        const weight = parseFloat(this.weightInput.value);
        const height = parseFloat(this.heightInput.value);

        if (!weight || !height) {
            this.showNotification('Please enter both weight and height', 'error');
            return;
        }

        if (weight <= 0 || height <= 0) {
            this.showNotification('Please enter valid positive values', 'error');
            return;
        }

        // Convert to metric
        const weightKg = this.convertWeightToKg(weight);
        const heightM = this.convertHeightToM(height);

        // Calculate BMI
        this.currentBMI = weightKg / (heightM * heightM);

        // Determine category
        this.currentCategory = this.getBMICategory(this.currentBMI);

        // Display results
        this.displayResults();

        // Auto-save if enabled
        if (this.autoSave.checked) {
            this.saveCalculation();
        }

        // Update status bar
        this.updateStatusBar();

        this.showNotification('BMI calculated successfully!', 'success');
    }

    getBMICategory(bmi) {
        if (bmi < 18.5) return 'underweight';
        if (bmi < 25) return 'normal';
        if (bmi < 30) return 'overweight';
        return 'obese';
    }

    displayResults() {
        // Show results section
        this.resultsSection.style.display = 'block';

        // Display BMI value
        this.bmiValue.textContent = this.currentBMI.toFixed(1);

        // Display category
        const categoryNames = {
            underweight: 'Underweight',
            normal: 'Normal Weight',
            overweight: 'Overweight',
            obese: 'Obese'
        };

        this.bmiCategory.className = `bmi-category ${this.currentCategory}`;
        this.bmiCategory.innerHTML = `
            <span class="category-text">${categoryNames[this.currentCategory]}</span>
            <span class="category-icon">${this.getCategoryIcon(this.currentCategory)}</span>
        `;

        // Update BMI scale marker
        this.updateBMIMarker();

        // Calculate and display insights
        if (this.detailedAnalysis.checked) {
            this.displayDetailedInsights();
        } else {
            this.displayBasicInsights();
        }

        // Generate recommendations
        this.generateRecommendations();

        // Scroll to results
        this.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    getCategoryIcon(category) {
        const icons = {
            underweight: '🏃',
            normal: '✅',
            overweight: '⚠️',
            obese: '🚨'
        };
        return icons[category] || '❓';
    }

    updateBMIMarker() {
        const bmi = this.currentBMI;
        let position = 0;

        if (bmi < 18.5) {
            position = (bmi / 18.5) * 25; // First 25%
        } else if (bmi < 25) {
            position = 25 + ((bmi - 18.5) / (25 - 18.5)) * 25; // Next 25%
        } else if (bmi < 30) {
            position = 50 + ((bmi - 25) / (30 - 25)) * 25; // Next 25%
        } else {
            position = 75 + Math.min(((bmi - 30) / 10) * 25, 25); // Last 25%
        }

        this.bmiMarker.style.left = `${Math.min(position, 100)}%`;
    }

    displayBasicInsights() {
        const height = this.convertHeightToM(parseFloat(this.heightInput.value));
        const weight = this.convertWeightToKg(parseFloat(this.weightInput.value));

        // Healthy weight range (BMI 18.5-24.9)
        const minWeight = 18.5 * height * height;
        const maxWeight = 24.9 * height * height;

        this.healthyRange.textContent = `${minWeight.toFixed(1)} - ${maxWeight.toFixed(1)} kg`;

        // Weight status
        const weightDiff = weight - ((minWeight + maxWeight) / 2);
        if (Math.abs(weightDiff) < 1) {
            this.weightStatus.textContent = 'At healthy weight';
        } else if (weightDiff > 0) {
            this.weightStatus.textContent = `${weightDiff.toFixed(1)} kg above healthy weight`;
        } else {
            this.weightStatus.textContent = `${Math.abs(weightDiff).toFixed(1)} kg below healthy weight`;
        }

        // Weight to change
        if (this.currentCategory === 'normal') {
            this.weightChange.textContent = 'Maintain current weight';
        } else if (this.currentCategory === 'underweight') {
            this.weightChange.textContent = `Gain ${(minWeight - weight).toFixed(1)} kg`;
        } else {
            this.weightChange.textContent = `Lose ${(weight - maxWeight).toFixed(1)} kg`;
        }

        // Health risk
        const riskLevels = {
            underweight: 'Low to moderate health risks',
            normal: 'Lowest health risks',
            overweight: 'Moderate health risks',
            obese: 'High health risks'
        };
        this.healthRisk.textContent = riskLevels[this.currentCategory];
    }

    displayDetailedInsights() {
        this.displayBasicInsights();

        // Add age and gender considerations if available
        const age = parseInt(this.ageInput.value);
        const gender = this.genderSelect.value;

        if (age && gender) {
            // Adjust recommendations based on age and gender
            this.adjustRecommendationsForDemographics(age, gender);
        }
    }

    generateRecommendations() {
        const recommendations = [];
        const bmi = this.currentBMI;
        const age = parseInt(this.ageInput.value);
        const gender = this.genderSelect.value;

        // BMI-based recommendations
        if (bmi < 18.5) {
            recommendations.push({
                text: 'Focus on nutrient-dense foods and strength training to gain healthy weight',
                type: 'important'
            });
            recommendations.push({
                text: 'Consult with a healthcare provider to rule out underlying health conditions',
                type: 'urgent'
            });
        } else if (bmi < 25) {
            recommendations.push({
                text: 'Maintain your healthy lifestyle with balanced diet and regular exercise',
                type: 'info'
            });
            recommendations.push({
                text: 'Continue with annual health check-ups',
                type: 'info'
            });
        } else if (bmi < 30) {
            recommendations.push({
                text: 'Consider gradual weight loss through sustainable lifestyle changes',
                type: 'important'
            });
            recommendations.push({
                text: 'Increase physical activity and focus on whole foods',
                type: 'important'
            });
        } else {
            recommendations.push({
                text: 'Consult healthcare professionals for comprehensive weight management plan',
                type: 'urgent'
            });
            recommendations.push({
                text: 'Consider medical evaluation for obesity-related health conditions',
                type: 'urgent'
            });
        }

        // Age-based recommendations
        if (age) {
            if (age < 18) {
                recommendations.push({
                    text: 'Growing adolescents should focus on overall health rather than BMI alone',
                    type: 'info'
                });
            } else if (age > 65) {
                recommendations.push({
                    text: 'Older adults should focus on maintaining muscle mass and bone health',
                    type: 'important'
                });
            }
        }

        this.displayRecommendations(recommendations);
    }

    adjustRecommendationsForDemographics(age, gender) {
        // Add demographic-specific recommendations
        const additionalRecs = [];

        if (gender === 'female' && age >= 50) {
            additionalRecs.push({
                text: 'Women over 50 should ensure adequate calcium and vitamin D intake',
                type: 'important'
            });
        }

        if (age >= 40) {
            additionalRecs.push({
                text: 'Regular cardiovascular health screenings recommended',
                type: 'important'
            });
        }

        if (additionalRecs.length > 0) {
            this.displayRecommendations(additionalRecs, true);
        }
    }

    displayRecommendations(recommendations, append = false) {
        if (!append) {
            this.recommendationsList.innerHTML = '';
        }

        recommendations.forEach(rec => {
            const item = document.createElement('div');
            item.className = `recommendation-item ${rec.type}`;
            item.innerHTML = `<div class="recommendation-text">${rec.text}</div>`;
            this.recommendationsList.appendChild(item);
        });
    }

    clearCalculator() {
        this.weightInput.value = '';
        this.heightInput.value = '';
        this.ageInput.value = '';
        this.genderSelect.value = '';
        this.resultsSection.style.display = 'none';
        this.bmiFormula.textContent = 'Formula: weight (kg) / [height (m)]²';
        this.showNotification('Calculator cleared', 'info');
    }

    saveCalculation() {
        if (!this.currentBMI) {
            this.showNotification('Please calculate BMI first', 'error');
            return;
        }

        const calculation = {
            id: Date.now(),
            bmi: this.currentBMI,
            category: this.currentCategory,
            weight: parseFloat(this.weightInput.value),
            height: parseFloat(this.heightInput.value),
            weightUnit: this.weightUnit.value,
            heightUnit: this.heightUnit.value,
            age: this.ageInput.value || null,
            gender: this.genderSelect.value || null,
            date: new Date().toISOString(),
            timestamp: Date.now()
        };

        this.history.unshift(calculation);
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
        this.updateStatusBar();
        this.showNotification('Calculation saved to history', 'success');
    }

    loadHistory() {
        const saved = localStorage.getItem('bmi-history');
        return saved ? JSON.parse(saved) : [];
    }

    saveHistory() {
        localStorage.setItem('bmi-history', JSON.stringify(this.history.slice(0, 100))); // Keep last 100
    }

    renderHistory() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📊</div>
                    <div class="empty-text">No BMI calculations yet</div>
                    <div class="empty-subtext">Your calculations will appear here</div>
                </div>
            `;
            return;
        }

        this.historyList.innerHTML = '';
        const filteredHistory = this.getFilteredHistory();

        filteredHistory.forEach(calc => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div class="history-item-info">
                    <div class="history-bmi">${calc.bmi.toFixed(1)}</div>
                    <div class="history-details">
                        ${calc.weight}${calc.weightUnit} • ${calc.height}${calc.heightUnit}
                        ${calc.age ? ` • Age ${calc.age}` : ''}
                        ${calc.gender ? ` • ${calc.gender}` : ''}
                    </div>
                    <div class="history-date">${this.formatDate(calc.date)}</div>
                </div>
                <div class="history-actions">
                    <button class="action-btn" onclick="bmiCalculator.loadCalculation(${calc.id})" title="Load">📥</button>
                    <button class="action-btn" onclick="bmiCalculator.deleteCalculation(${calc.id})" title="Delete">🗑️</button>
                </div>
            `;
            this.historyList.appendChild(item);
        });
    }

    getFilteredHistory() {
        const filter = this.historyFilter.value;
        const now = new Date();

        switch (filter) {
            case 'recent':
                const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                return this.history.filter(calc => new Date(calc.date) > thirtyDaysAgo);
            case 'month':
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                return this.history.filter(calc => new Date(calc.date) > startOfMonth);
            case 'year':
                const startOfYear = new Date(now.getFullYear(), 0, 1);
                return this.history.filter(calc => new Date(calc.date) > startOfYear);
            default:
                return this.history;
        }
    }

    filterHistory() {
        this.renderHistory();
    }

    loadCalculation(id) {
        const calc = this.history.find(c => c.id === id);
        if (!calc) return;

        this.weightInput.value = calc.weight;
        this.heightInput.value = calc.height;
        this.weightUnit.value = calc.weightUnit;
        this.heightUnit.value = calc.heightUnit;
        if (calc.age) this.ageInput.value = calc.age;
        if (calc.gender) this.genderSelect.value = calc.gender;

        this.switchTab('calculator');
        this.calculateBMI();
        this.showNotification('Calculation loaded', 'success');
    }

    deleteCalculation(id) {
        if (!confirm('Are you sure you want to delete this calculation?')) return;

        this.history = this.history.filter(calc => calc.id !== id);
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
        this.updateStatusBar();
        this.showNotification('Calculation deleted', 'info');
    }

    clearHistory() {
        if (!confirm('Are you sure you want to clear all history? This cannot be undone.')) return;

        this.history = [];
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
        this.updateStatusBar();
        this.showNotification('History cleared', 'info');
    }

    updateHistoryStats() {
        const total = this.history.length;
        const average = total > 0 ? this.history.reduce((sum, calc) => sum + calc.bmi, 0) / total : 0;
        const normal = this.history.filter(calc => calc.category === 'normal').length;

        this.historyStats.total.textContent = total;
        this.historyStats.average.textContent = average.toFixed(1);
        this.historyStats.normal.textContent = normal;
    }

    updateStatusBar() {
        this.totalCalculations.textContent = this.history.length;

        const average = this.history.length > 0
            ? this.history.reduce((sum, calc) => sum + calc.bmi, 0) / this.history.length
            : 0;
        this.averageBMI.textContent = average.toFixed(1);

        const lastCalc = this.history.length > 0 ? this.history[0] : null;
        this.lastCalculation.textContent = lastCalc
            ? this.formatDate(lastCalc.date)
            : 'Never';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = now - date;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;

        return date.toLocaleDateString();
    }

    copyResults() {
        if (!this.currentBMI) {
            this.showNotification('No results to copy', 'error');
            return;
        }

        const results = `BMI Calculator Results:
BMI: ${this.currentBMI.toFixed(1)}
Category: ${this.bmiCategory.textContent.trim()}
Weight: ${this.weightInput.value} ${this.weightUnit.value}
Height: ${this.heightInput.value} ${this.heightUnit.value}
Calculated on: ${new Date().toLocaleString()}`;

        navigator.clipboard.writeText(results).then(() => {
            this.showNotification('Results copied to clipboard', 'success');
        }).catch(() => {
            this.showNotification('Failed to copy results', 'error');
        });
    }

    exportResults() {
        if (!this.currentBMI) {
            this.showNotification('No results to export', 'error');
            return;
        }

        const data = {
            bmi: this.currentBMI,
            category: this.currentCategory,
            weight: this.weightInput.value,
            height: this.heightInput.value,
            weightUnit: this.weightUnit.value,
            heightUnit: this.heightUnit.value,
            age: this.ageInput.value,
            gender: this.genderSelect.value,
            date: new Date().toISOString(),
            healthyRange: this.healthyRange.textContent,
            recommendations: Array.from(this.recommendationsList.children).map(item =>
                item.textContent.trim()
            )
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bmi-results-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Results exported successfully', 'success');
    }

    shareResults() {
        if (!this.currentBMI) {
            this.showNotification('No results to share', 'error');
            return;
        }

        const shareData = {
            title: 'My BMI Results',
            text: `My BMI is ${this.currentBMI.toFixed(1)} (${this.bmiCategory.textContent.trim()})`,
            url: window.location.href
        };

        if (navigator.share) {
            navigator.share(shareData);
        } else {
            this.copyResults();
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${this.getNotificationIcon(type)}</span>
                <span class="notification-text">${message}</span>
            </div>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => notification.classList.add('show'), 10);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || 'ℹ️';
    }
}

// Notification styles (add to CSS if not present)
const notificationStyles = `
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: rgba(0, 0, 0, 0.9);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 8px;
    padding: 1rem;
    color: white;
    z-index: 10000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    max-width: 300px;
}

.notification.show {
    transform: translateX(0);
}

.notification.success {
    border-color: #4CAF50;
}

.notification.error {
    border-color: #f44336;
}

.notification.warning {
    border-color: #ff9800;
}

.notification.info {
    border-color: #2196F3;
}

.notification-content {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.notification-icon {
    font-size: 1.2rem;
}

.notification-text {
    font-size: 0.9rem;
}
`;

// Add notification styles to head
const style = document.createElement('style');
style.textContent = notificationStyles;
document.head.appendChild(style);

// Initialize BMI Calculator when DOM is loaded
let bmiCalculator;
document.addEventListener('DOMContentLoaded', () => {
    bmiCalculator = new BMICalculator();
});