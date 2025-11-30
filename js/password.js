// Password Generator Premium JavaScript

class PasswordGenerator {
    constructor() {
        this.uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        this.lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
        this.numberChars = '0123456789';
        this.symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        this.ambiguousChars = 'Il1O0';
        this.similarChars = 'iIlL1oO0';

        this.history = [];
        this.favorites = [];
        this.settings = {};

        this.init();
    }

    init() {
        this.bindElements();
        this.loadSettings();
        this.loadHistory();
        this.setupEventListeners();
        this.initializeTabs();
        this.updateStatusBar();
        this.generatePassword();
    }

    bindElements() {
        // Tabs
        this.tabs = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.password-content');

        // Generator elements
        this.lengthInput = document.getElementById('length');
        this.lengthValue = document.getElementById('length-value');
        this.presetBtns = document.querySelectorAll('.preset-btn');
        this.charCheckboxes = document.querySelectorAll('.character-item input[type="checkbox"]');
        this.advancedCheckboxes = document.querySelectorAll('.advanced-item input[type="checkbox"]');
        this.passwordInput = document.getElementById('password');
        this.passwordOverlay = document.querySelector('.password-overlay');
        this.generateBtn = document.getElementById('generate-btn');
        this.copyBtn = document.getElementById('copy-btn');
        this.saveBtn = document.getElementById('save-btn');

        // Analyzer elements
        this.analyzeInput = document.getElementById('analyze-password');
        this.analyzeBtn = document.getElementById('analyze-btn');
        this.toggleVisibilityBtn = document.querySelector('.toggle-visibility');
        this.strengthFill = document.querySelector('.strength-fill');
        this.strengthScore = document.querySelector('.strength-score');
        this.strengthLabel = document.querySelector('.strength-label');
        this.analysisItems = document.querySelectorAll('.analysis-item');

        // Batch elements
        this.batchCount = document.getElementById('batch-count');
        this.batchLength = document.getElementById('batch-length');
        this.batchStrength = document.getElementById('batch-strength');
        this.generateBatchBtn = document.getElementById('generate-batch-btn');
        this.exportBatchBtn = document.getElementById('export-batch-btn');
        this.passwordsList = document.querySelector('.passwords-list');

        // History elements
        this.historyList = document.querySelector('.history-list');
        this.historyFilter = document.getElementById('history-filter');
        this.clearHistoryBtn = document.querySelector('.clear-history-btn');
        this.historyStats = document.querySelector('.history-stats');

        // Status bar
        this.totalGenerated = document.getElementById('total-generated');
        this.totalStrength = document.getElementById('total-strength');
        this.lastGenerated = document.getElementById('last-generated');
    }

    setupEventListeners() {
        // Tab switching
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });

        // Generator events
        this.lengthInput.addEventListener('input', () => this.updateLengthValue());
        this.presetBtns.forEach(btn => {
            btn.addEventListener('click', () => this.setPreset(btn.dataset.length));
        });
        this.charCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => this.updateCharacterPreview());
        });
        this.generateBtn.addEventListener('click', () => this.generatePassword());
        this.copyBtn.addEventListener('click', () => this.copyPassword());
        this.saveBtn.addEventListener('click', () => this.savePassword());

        // Analyzer events
        this.analyzeBtn.addEventListener('click', () => this.analyzePassword());
        this.toggleVisibilityBtn.addEventListener('click', () => this.togglePasswordVisibility());
        this.analyzeInput.addEventListener('input', this.debounce(() => this.analyzePassword(), 300));

        // Batch events
        this.generateBatchBtn.addEventListener('click', () => this.generateBatch());
        this.exportBatchBtn.addEventListener('click', () => this.exportBatch());

        // History events
        this.historyFilter.addEventListener('change', () => this.filterHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    initializeTabs() {
        this.switchTab('generator');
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

        // Update URL hash
        window.location.hash = tabName;
    }

    updateLengthValue() {
        this.lengthValue.textContent = this.lengthInput.value;
        this.saveSettings();
    }

    setPreset(length) {
        this.lengthInput.value = length;
        this.updateLengthValue();
        this.presetBtns.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
    }

    updateCharacterPreview() {
        this.charCheckboxes.forEach(checkbox => {
            const preview = checkbox.closest('.character-item').querySelector('.character-preview');
            const chars = this.getCharacterSet(checkbox.id);
            preview.textContent = chars.slice(0, 6) + (chars.length > 6 ? '...' : '');
        });
    }

    getCharacterSet(type) {
        switch(type) {
            case 'uppercase': return this.uppercaseChars;
            case 'lowercase': return this.lowercaseChars;
            case 'numbers': return this.numberChars;
            case 'symbols': return this.symbolChars;
            default: return '';
        }
    }

    generatePassword() {
        let charset = '';
        const options = this.getGeneratorOptions();

        // Build charset
        if (options.uppercase) charset += this.uppercaseChars;
        if (options.lowercase) charset += this.lowercaseChars;
        if (options.numbers) charset += this.numberChars;
        if (options.symbols) charset += this.symbolChars;

        if (charset === '') {
            this.showNotification('Please select at least one character type', 'error');
            return;
        }

        // Apply advanced options
        if (options.excludeAmbiguous) {
            charset = charset.split('').filter(char => !this.ambiguousChars.includes(char)).join('');
        }
        if (options.excludeSimilar) {
            charset = charset.split('').filter(char => !this.similarChars.includes(char)).join('');
        }

        const password = this.generateFromCharset(charset, options.length);

        this.passwordInput.value = password;
        this.passwordOverlay.textContent = password;
        this.passwordOverlay.classList.add('highlighting');

        setTimeout(() => {
            this.passwordOverlay.classList.remove('highlighting');
        }, 2000);

        this.addToHistory(password, 'generated');
        this.updateStatusBar();
        this.saveSettings();

        // Auto-analyze
        this.analyzePassword(password);
    }

    getGeneratorOptions() {
        return {
            length: parseInt(this.lengthInput.value),
            uppercase: document.getElementById('uppercase').checked,
            lowercase: document.getElementById('lowercase').checked,
            numbers: document.getElementById('numbers').checked,
            symbols: document.getElementById('symbols').checked,
            excludeAmbiguous: document.getElementById('exclude-ambiguous').checked,
            excludeSimilar: document.getElementById('exclude-similar').checked,
            includePatterns: document.getElementById('include-patterns').checked
        };
    }

    generateFromCharset(charset, length) {
        let password = '';
        const options = this.getGeneratorOptions();

        // Ensure at least one of each required type
        if (options.includePatterns) {
            const requiredChars = [];
            if (options.uppercase) requiredChars.push(this.getRandomChar(this.uppercaseChars));
            if (options.lowercase) requiredChars.push(this.getRandomChar(this.lowercaseChars));
            if (options.numbers) requiredChars.push(this.getRandomChar(this.numberChars));
            if (options.symbols) requiredChars.push(this.getRandomChar(this.symbolChars));

            // Fill remaining length
            for (let i = requiredChars.length; i < length; i++) {
                requiredChars.push(this.getRandomChar(charset));
            }

            // Shuffle
            password = this.shuffleArray(requiredChars).join('');
        } else {
            for (let i = 0; i < length; i++) {
                password += this.getRandomChar(charset);
            }
        }

        return password;
    }

    getRandomChar(charset) {
        return charset[Math.floor(Math.random() * charset.length)];
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[j]];
        }
        return array;
    }

    copyPassword() {
        const password = this.passwordInput.value;
        if (!password) {
            this.showNotification('Generate a password first', 'error');
            return;
        }

        this.copyToClipboard(password).then(() => {
            this.showNotification('Password copied to clipboard!', 'success');
            this.addToHistory(password, 'copied');
        });
    }

    savePassword() {
        const password = this.passwordInput.value;
        if (!password) {
            this.showNotification('Generate a password first', 'error');
            return;
        }

        this.addToHistory(password, 'saved');
        this.showNotification('Password saved to history!', 'success');
    }

    analyzePassword(password = null) {
        const pwd = password || this.analyzeInput.value;
        if (!pwd) return;

        const analysis = this.performAnalysis(pwd);
        this.updateAnalysisUI(analysis);
    }

    performAnalysis(password) {
        const analysis = {
            length: password.length,
            uppercase: (password.match(/[A-Z]/g) || []).length,
            lowercase: (password.match(/[a-z]/g) || []).length,
            numbers: (password.match(/[0-9]/g) || []).length,
            symbols: (password.match(/[^a-zA-Z0-9]/g) || []).length,
            entropy: 0,
            crackTime: '',
            score: 0,
            strength: 'weak',
            suggestions: []
        };

        // Calculate entropy
        let charsetSize = 0;
        if (analysis.uppercase > 0) charsetSize += 26;
        if (analysis.lowercase > 0) charsetSize += 26;
        if (analysis.numbers > 0) charsetSize += 10;
        if (analysis.symbols > 0) charsetSize += 32;

        analysis.entropy = Math.log2(Math.pow(charsetSize, analysis.length));
        analysis.crackTime = this.calculateCrackTime(analysis.entropy);

        // Calculate score
        analysis.score = this.calculateStrengthScore(password, analysis);
        analysis.strength = this.getStrengthLabel(analysis.score);

        // Generate suggestions
        analysis.suggestions = this.generateSuggestions(password, analysis);

        return analysis;
    }

    calculateStrengthScore(password, analysis) {
        let score = 0;

        // Length bonus
        if (analysis.length >= 8) score += 20;
        if (analysis.length >= 12) score += 15;
        if (analysis.length >= 16) score += 10;

        // Character variety
        if (analysis.uppercase > 0) score += 15;
        if (analysis.lowercase > 0) score += 15;
        if (analysis.numbers > 0) score += 15;
        if (analysis.symbols > 0) score += 15;

        // Entropy bonus
        if (analysis.entropy > 50) score += 10;
        if (analysis.entropy > 70) score += 10;

        return Math.min(score, 100);
    }

    getStrengthLabel(score) {
        if (score < 40) return 'weak';
        if (score < 70) return 'medium';
        if (score < 90) return 'strong';
        return 'very-strong';
    }

    calculateCrackTime(entropy) {
        const guessesPerSecond = 1000000000; // 1 billion guesses/sec
        const seconds = Math.pow(2, entropy) / guessesPerSecond;

        if (seconds < 1) return 'Instant';
        if (seconds < 60) return `${Math.round(seconds)} seconds`;
        if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
        if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
        if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
        if (seconds < 31536000000) return `${Math.round(seconds / 31536000)} years`;
        return 'Centuries';
    }

    generateSuggestions(password, analysis) {
        const suggestions = [];

        if (analysis.length < 8) {
            suggestions.push({ icon: '📏', text: 'Use at least 8 characters for better security' });
        }

        if (analysis.uppercase === 0) {
            suggestions.push({ icon: '🔠', text: 'Include uppercase letters (A-Z)' });
        }

        if (analysis.lowercase === 0) {
            suggestions.push({ icon: '🔡', text: 'Include lowercase letters (a-z)' });
        }

        if (analysis.numbers === 0) {
            suggestions.push({ icon: '🔢', text: 'Include numbers (0-9)' });
        }

        if (analysis.symbols === 0) {
            suggestions.push({ icon: '⚡', text: 'Include special characters (!@#$%^&*)' });
        }

        if (analysis.score < 70) {
            suggestions.push({ icon: '🎯', text: 'Aim for a stronger password with more variety' });
        }

        return suggestions;
    }

    updateAnalysisUI(analysis) {
        // Update strength meter
        this.strengthFill.style.width = `${analysis.score}%`;
        this.strengthFill.className = `strength-fill ${analysis.strength}`;
        this.strengthScore.textContent = analysis.score;
        this.strengthLabel.textContent = this.getStrengthText(analysis.strength);

        // Update analysis items
        const items = [
            { selector: '.analysis-length', value: analysis.length },
            { selector: '.analysis-uppercase', value: analysis.uppercase },
            { selector: '.analysis-lowercase', value: analysis.lowercase },
            { selector: '.analysis-numbers', value: analysis.numbers },
            { selector: '.analysis-symbols', value: analysis.symbols },
            { selector: '.analysis-entropy', value: `${Math.round(analysis.entropy)} bits` },
            { selector: '.analysis-crack-time', value: analysis.crackTime }
        ];

        items.forEach(item => {
            const element = document.querySelector(item.selector);
            if (element) {
                element.textContent = item.value;
            }
        });

        // Update suggestions
        this.updateSuggestions(analysis.suggestions);
    }

    getStrengthText(strength) {
        const texts = {
            'weak': 'Weak',
            'medium': 'Medium',
            'strong': 'Strong',
            'very-strong': 'Very Strong'
        };
        return texts[strength] || 'Unknown';
    }

    updateSuggestions(suggestions) {
        const container = document.querySelector('.suggestions-list');
        if (!container) return;

        container.innerHTML = '';

        if (suggestions.length === 0) {
            container.innerHTML = '<div class="suggestion-item"><span class="suggestion-icon">✅</span><span class="suggestion-text">Your password looks good! No suggestions needed.</span></div>';
            return;
        }

        suggestions.forEach(suggestion => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            item.innerHTML = `
                <span class="suggestion-icon">${suggestion.icon}</span>
                <span class="suggestion-text">${suggestion.text}</span>
            `;
            container.appendChild(item);
        });
    }

    togglePasswordVisibility() {
        const input = this.analyzeInput;
        const type = input.type === 'password' ? 'text' : 'password';
        input.type = type;
        this.toggleVisibilityBtn.innerHTML = type === 'password' ? '👁️' : '🙈';
    }

    generateBatch() {
        const count = parseInt(this.batchCount.value) || 10;
        const length = parseInt(this.batchLength.value) || 12;
        const minStrength = this.batchStrength.value;

        if (count > 100) {
            this.showNotification('Maximum 100 passwords per batch', 'error');
            return;
        }

        this.passwordsList.innerHTML = '';

        for (let i = 0; i < count; i++) {
            let password;
            let attempts = 0;

            do {
                password = this.generateBatchPassword(length);
                attempts++;
            } while (this.getStrengthLabel(this.calculateStrengthScore(password, this.performAnalysis(password))) !== minStrength && attempts < 10);

            this.addBatchPassword(password);
        }

        this.showNotification(`Generated ${count} passwords`, 'success');
    }

    generateBatchPassword(length) {
        const options = this.getGeneratorOptions();
        let charset = '';

        if (options.uppercase) charset += this.uppercaseChars;
        if (options.lowercase) charset += this.lowercaseChars;
        if (options.numbers) charset += this.numberChars;
        if (options.symbols) charset += this.symbolChars;

        if (charset === '') charset = this.lowercaseChars + this.numberChars;

        return this.generateFromCharset(charset, length);
    }

    addBatchPassword(password) {
        const analysis = this.performAnalysis(password);
        const strengthClass = analysis.strength;

        const item = document.createElement('div');
        item.className = 'password-item';
        item.innerHTML = `
            <input type="checkbox" class="password-checkbox">
            <span class="password-text">${password}</span>
            <span class="password-strength ${strengthClass}">${this.getStrengthText(strengthClass)}</span>
            <button class="action-btn copy-batch-btn" title="Copy">📋</button>
        `;

        // Add copy functionality
        const copyBtn = item.querySelector('.copy-batch-btn');
        copyBtn.addEventListener('click', () => {
            this.copyToClipboard(password).then(() => {
                this.showNotification('Password copied!', 'success');
            });
        });

        this.passwordsList.appendChild(item);
    }

    exportBatch() {
        const selectedItems = document.querySelectorAll('.password-item input[type="checkbox"]:checked');
        const passwords = Array.from(selectedItems).map(checkbox => {
            return checkbox.closest('.password-item').querySelector('.password-text').textContent;
        });

        if (passwords.length === 0) {
            this.showNotification('Select passwords to export', 'error');
            return;
        }

        const content = passwords.join('\n');
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `passwords_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification(`Exported ${passwords.length} passwords`, 'success');
    }

    addToHistory(password, action) {
        const entry = {
            id: Date.now(),
            password: password,
            action: action,
            timestamp: new Date().toISOString(),
            strength: this.calculateStrengthScore(password, this.performAnalysis(password)),
            favorite: false
        };

        this.history.unshift(entry);
        this.history = this.history.slice(0, 1000); // Keep last 1000 entries
        this.saveHistory();
        this.updateHistoryUI();
    }

    updateHistoryUI() {
        if (!this.historyList) return;

        this.historyList.innerHTML = '';

        const filteredHistory = this.getFilteredHistory();

        if (filteredHistory.length === 0) {
            this.historyList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📝</div>
                    <div class="empty-text">No password history yet</div>
                    <div class="empty-subtext">Generated passwords will appear here</div>
                </div>
            `;
            return;
        }

        filteredHistory.forEach(entry => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div class="history-icon">${this.getActionIcon(entry.action)}</div>
                <div class="history-content">
                    <div class="history-text">${this.maskPassword(entry.password)}</div>
                    <div class="history-meta">
                        <span>${this.formatDate(entry.timestamp)}</span>
                        <span>Strength: ${entry.strength}%</span>
                    </div>
                </div>
                <div class="history-actions">
                    <button class="history-favorite ${entry.favorite ? 'favorited' : ''}" title="Favorite">
                        ${entry.favorite ? '⭐' : '☆'}
                    </button>
                    <button class="history-delete" title="Delete">🗑️</button>
                </div>
            `;

            // Add event listeners
            const favoriteBtn = item.querySelector('.history-favorite');
            const deleteBtn = item.querySelector('.history-delete');

            favoriteBtn.addEventListener('click', () => this.toggleFavorite(entry.id));
            deleteBtn.addEventListener('click', () => this.deleteHistoryItem(entry.id));

            // Click to copy
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.history-actions')) {
                    this.copyToClipboard(entry.password).then(() => {
                        this.showNotification('Password copied from history!', 'success');
                    });
                }
            });

            this.historyList.appendChild(item);
        });

        this.updateHistoryStats();
    }

    getActionIcon(action) {
        const icons = {
            'generated': '🎲',
            'copied': '📋',
            'saved': '💾',
            'analyzed': '🔍'
        };
        return icons[action] || '📝';
    }

    maskPassword(password) {
        if (password.length <= 8) return password;
        return password.substring(0, 4) + '•'.repeat(password.length - 8) + password.substring(password.length - 4);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;

        return date.toLocaleDateString();
    }

    getFilteredHistory() {
        const filter = this.historyFilter.value;
        if (filter === 'all') return this.history;
        if (filter === 'favorites') return this.history.filter(item => item.favorite);
        return this.history.filter(item => item.action === filter);
    }

    filterHistory() {
        this.updateHistoryUI();
    }

    toggleFavorite(id) {
        const entry = this.history.find(item => item.id === id);
        if (entry) {
            entry.favorite = !entry.favorite;
            this.saveHistory();
            this.updateHistoryUI();
        }
    }

    deleteHistoryItem(id) {
        this.history = this.history.filter(item => item.id !== id);
        this.saveHistory();
        this.updateHistoryUI();
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all password history?')) {
            this.history = [];
            this.saveHistory();
            this.updateHistoryUI();
            this.showNotification('History cleared', 'success');
        }
    }

    updateHistoryStats() {
        if (!this.historyStats) return;

        const total = this.history.length;
        const favorites = this.history.filter(item => item.favorite).length;
        const avgStrength = total > 0 ? Math.round(this.history.reduce((sum, item) => sum + item.strength, 0) / total) : 0;

        const stats = [
            { selector: '.stat-total', value: total },
            { selector: '.stat-favorites', value: favorites },
            { selector: '.stat-avg-strength', value: `${avgStrength}%` }
        ];

        stats.forEach(stat => {
            const element = document.querySelector(stat.selector);
            if (element) {
                element.textContent = stat.value;
            }
        });
    }

    updateStatusBar() {
        if (!this.totalGenerated) return;

        const total = this.history.length;
        const avgStrength = total > 0 ? Math.round(this.history.reduce((sum, item) => sum + item.strength, 0) / total) : 0;
        const lastEntry = this.history[0];

        this.totalGenerated.textContent = total;
        this.totalStrength.textContent = `${avgStrength}%`;
        this.lastGenerated.textContent = lastEntry ? this.formatDate(lastEntry.timestamp) : 'Never';
    }

    handleKeyboard(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'Enter':
                    e.preventDefault();
                    if (document.activeElement === this.analyzeInput) {
                        this.analyzePassword();
                    } else {
                        this.generatePassword();
                    }
                    break;
                case 'c':
                case 'C':
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.copyPassword();
                    }
                    break;
                case 's':
                case 'S':
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.savePassword();
                    }
                    break;
            }
        }

        // Tab switching
        if (e.altKey) {
            const tabs = ['generator', 'analyzer', 'batch', 'history'];
            const currentIndex = tabs.indexOf(window.location.hash.substring(1) || 'generator');
            let newIndex;

            switch(e.key) {
                case '1': newIndex = 0; break;
                case '2': newIndex = 1; break;
                case '3': newIndex = 2; break;
                case '4': newIndex = 3; break;
                default: return;
            }

            e.preventDefault();
            this.switchTab(tabs[newIndex]);
        }
    }

    copyToClipboard(text) {
        return navigator.clipboard.writeText(text).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        });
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

    saveSettings() {
        const settings = this.getGeneratorOptions();
        settings.theme = 'black-white';
        localStorage.setItem('password-generator-settings', JSON.stringify(settings));
    }

    loadSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('password-generator-settings') || '{}');

            this.lengthInput.value = settings.length || 12;
            this.updateLengthValue();

            // Set checkboxes
            ['uppercase', 'lowercase', 'numbers', 'symbols', 'exclude-ambiguous', 'exclude-similar', 'include-patterns'].forEach(id => {
                const checkbox = document.getElementById(id);
                if (checkbox) checkbox.checked = settings[id.replace('-', '')] !== false;
            });

            this.updateCharacterPreview();
        } catch (e) {
            console.warn('Failed to load settings:', e);
        }
    }

    saveHistory() {
        try {
            localStorage.setItem('password-generator-history', JSON.stringify(this.history));
        } catch (e) {
            console.warn('Failed to save history:', e);
        }
    }

    loadHistory() {
        try {
            this.history = JSON.parse(localStorage.getItem('password-generator-history') || '[]');
            this.updateHistoryUI();
        } catch (e) {
            console.warn('Failed to load history:', e);
            this.history = [];
        }
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PasswordGenerator();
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
    border-color: rgba(46, 204, 113, 0.3);
}

.notification.error {
    border-color: rgba(231, 76, 60, 0.3);
}

.notification-icon {
    font-size: 1.2rem;
}
`;

// Inject notification styles
const style = document.createElement('style');
style.textContent = notificationStyles;
document.head.appendChild(style);