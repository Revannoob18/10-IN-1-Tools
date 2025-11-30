// Ultra-Advanced Scientific Calculator JavaScript
// Features: Scientific functions, Memory operations, Themes, Sound effects, History, Keyboard support

class AdvancedCalculator {
    constructor() {
        this.display = document.getElementById('display');
        this.expressionDisplay = document.getElementById('expression-display');
        this.currentInput = '0';
        this.expression = '';
        this.previousResult = '';
        this.operation = null;
        this.memory = 0;
        this.history = [];
        this.isScientific = false;
        this.theme = 'dark';
        this.soundEnabled = true;
        this.angleMode = 'deg'; // 'deg' or 'rad'

        this.init();
    }

    init() {
        this.loadSettings();
        this.setupEventListeners();
        this.setupKeyboardSupport();
        this.updateDisplay();
        this.updateMemoryDisplay();
        this.updateHistoryDisplay();
        console.log('Ultra-Advanced Calculator initialized');
    }

    setupEventListeners() {
        // Mode switching
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchMode(btn.dataset.mode));
        });

        // Control buttons
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleControl(btn.dataset.action));
        });

        // Calculator buttons
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleButton(btn.dataset.value || btn.textContent));
        });

        // Copy button
        document.getElementById('copy-btn')?.addEventListener('click', () => this.copyToClipboard());

        // Clear history
        document.querySelector('.clear-history')?.addEventListener('click', () => this.clearHistory());
    }

    setupKeyboardSupport() {
        document.addEventListener('keydown', (event) => {
            const key = event.key.toLowerCase();

            // Numbers
            if (key >= '0' && key <= '9') {
                event.preventDefault();
                this.appendToDisplay(key);
            }
            // Basic operators
            else if (['+', '-', '*', '/', '='].includes(key) || key === 'enter') {
                event.preventDefault();
                if (key === 'enter') {
                    this.calculate();
                } else {
                    this.setOperation(key);
                }
            }
            // Decimal point
            else if (key === '.') {
                event.preventDefault();
                this.appendToDisplay('.');
            }
            // Backspace
            else if (key === 'backspace') {
                event.preventDefault();
                this.backspace();
            }
            // Clear (Escape)
            else if (key === 'escape') {
                event.preventDefault();
                this.clearDisplay();
            }
            // Scientific functions
            else if (key === 's') {
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.calculateSin();
                }
            }
            else if (key === 'c') {
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.calculateCos();
                }
            }
            else if (key === 't') {
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.calculateTan();
                }
            }
            else if (key === 'l') {
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.calculateLog();
                }
            }
            else if (key === 'n') {
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.calculateLn();
                }
            }
            else if (key === 'q') {
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.calculateSquare();
                }
            }
            else if (key === 'r') {
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.calculateSqrt();
                }
            }
            // Memory operations
            else if (key === 'm') {
                if (event.ctrlKey && event.shiftKey) {
                    event.preventDefault();
                    this.memoryStore();
                } else if (event.ctrlKey) {
                    event.preventDefault();
                    this.memoryRecall();
                }
            }
            // Copy (Ctrl+C when not selecting text)
            else if (key === 'c' && event.ctrlKey && !window.getSelection().toString()) {
                event.preventDefault();
                this.copyToClipboard();
            }
            // Theme toggle (Ctrl+T)
            else if (key === 't' && event.ctrlKey) {
                event.preventDefault();
                this.toggleTheme();
            }
            // Sound toggle (Ctrl+S)
            else if (key === 's' && event.ctrlKey && event.shiftKey) {
                event.preventDefault();
                this.toggleSound();
            }
        });
    }

    switchMode(mode) {
        this.isScientific = mode === 'scientific';
        document.getElementById('standard-buttons').style.display = this.isScientific ? 'none' : 'grid';
        document.getElementById('scientific-buttons').style.display = this.isScientific ? 'grid' : 'none';

        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        this.playSound('click');
    }

    handleControl(action) {
        switch (action) {
            case 'theme':
                this.toggleTheme();
                break;
            case 'sound':
                this.toggleSound();
                break;
            case 'history':
                this.toggleHistory();
                break;
        }
    }

    handleButton(value) {
        this.playSound('click');

        switch (value) {
            case 'C':
                this.clearDisplay();
                break;
            case 'CE':
                this.clearEntry();
                break;
            case '⌫':
                this.backspace();
                break;
            case '=':
                this.calculate();
                break;
            case 'MC':
                this.memoryClear();
                break;
            case 'MR':
                this.memoryRecall();
                break;
            case 'MS':
                this.memoryStore();
                break;
            case 'M+':
                this.memoryAdd();
                break;
            case 'sin':
                this.calculateSin();
                break;
            case 'cos':
                this.calculateCos();
                break;
            case 'tan':
                this.calculateTan();
                break;
            case 'asin':
                this.calculateAsin();
                break;
            case 'acos':
                this.calculateAcos();
                break;
            case 'atan':
                this.calculateAtan();
                break;
            case 'log':
                this.calculateLog();
                break;
            case 'ln':
                this.calculateLn();
                break;
            case 'exp':
                this.calculateExp();
                break;
            case 'x²':
                this.calculateSquare();
                break;
            case '√':
                this.calculateSqrt();
                break;
            case 'xʸ':
            case 'x^y':
                this.setOperation('^');
                break;
            case 'π':
                this.appendConstant(Math.PI);
                break;
            case 'e':
                this.appendConstant(Math.E);
                break;
            case 'n!':
                this.calculateFactorial();
                break;
            case '±':
                this.toggleSign();
                break;
            case '1/x':
                this.calculateReciprocal();
                break;
            case '%':
                this.calculatePercentage();
                break;
            case '÷':
                this.setOperation('/');
                break;
            case '×':
                this.setOperation('*');
                break;
            case '−':
                this.setOperation('-');
                break;
            case '+':
                this.setOperation('+');
                break;
            default:
                if (['+', '-', '*', '/', '^'].includes(value)) {
                    this.setOperation(value);
                } else {
                    this.appendToDisplay(value);
                }
                break;
        }
    }

    appendToDisplay(value) {
        if (this.currentInput === '0' && value !== '.') {
            this.currentInput = value;
        } else {
            // Prevent multiple decimals
            if (value === '.' && this.currentInput.includes('.')) {
                return;
            }
            this.currentInput += value;
        }
        this.updateDisplay();
    }

    clearDisplay() {
        this.currentInput = '0';
        this.expression = '';
        this.operation = null;
        this.updateDisplay();
    }

    clearEntry() {
        this.currentInput = '0';
        this.updateDisplay();
    }

    backspace() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        this.updateDisplay();
    }

    setOperation(op) {
        if (this.currentInput !== '0' && this.currentInput !== '') {
            if (this.operation && this.expression) {
                this.calculate();
            }
            this.operation = op;
            this.expression = this.currentInput + ' ' + op + ' ';
            this.previousResult = this.currentInput;
            this.currentInput = '0';
            this.updateDisplay();
        }
    }

    calculate() {
        if (!this.operation || !this.expression) {
            return;
        }

        try {
            let result;
            const prev = parseFloat(this.previousResult);
            const current = parseFloat(this.currentInput);

            switch (this.operation) {
                case '+':
                    result = prev + current;
                    break;
                case '-':
                    result = prev - current;
                    break;
                case '*':
                    result = prev * current;
                    break;
                case '/':
                    if (current === 0) throw new Error('Division by zero');
                    result = prev / current;
                    break;
                case '^':
                    result = Math.pow(prev, current);
                    break;
                default:
                    return;
            }

            this.addToHistory(this.expression + this.currentInput, result);
            this.displayResult(result);
            this.expression = '';
            this.operation = null;

        } catch (error) {
            this.displayError(error.message);
        }
    }

    // Scientific Functions
    calculateSin() {
        const value = parseFloat(this.currentInput);
        const radians = this.angleMode === 'deg' ? (value * Math.PI) / 180 : value;
        const result = Math.sin(radians);
        this.displayResult(result);
        this.addToHistory(`sin(${value}${this.angleMode === 'deg' ? '°' : ''})`, result);
    }

    calculateCos() {
        const value = parseFloat(this.currentInput);
        const radians = this.angleMode === 'deg' ? (value * Math.PI) / 180 : value;
        const result = Math.cos(radians);
        this.displayResult(result);
        this.addToHistory(`cos(${value}${this.angleMode === 'deg' ? '°' : ''})`, result);
    }

    calculateTan() {
        const value = parseFloat(this.currentInput);
        const radians = this.angleMode === 'deg' ? (value * Math.PI) / 180 : value;
        const result = Math.tan(radians);
        this.displayResult(result);
        this.addToHistory(`tan(${value}${this.angleMode === 'deg' ? '°' : ''})`, result);
    }

    calculateAsin() {
        const value = parseFloat(this.currentInput);
        if (value < -1 || value > 1) {
            this.displayError('Domain error');
            return;
        }
        const result = Math.asin(value);
        const degrees = this.angleMode === 'deg' ? (result * 180) / Math.PI : result;
        this.displayResult(degrees);
        this.addToHistory(`asin(${value})`, degrees);
    }

    calculateAcos() {
        const value = parseFloat(this.currentInput);
        if (value < -1 || value > 1) {
            this.displayError('Domain error');
            return;
        }
        const result = Math.acos(value);
        const degrees = this.angleMode === 'deg' ? (result * 180) / Math.PI : result;
        this.displayResult(degrees);
        this.addToHistory(`acos(${value})`, degrees);
    }

    calculateAtan() {
        const value = parseFloat(this.currentInput);
        const result = Math.atan(value);
        const degrees = this.angleMode === 'deg' ? (result * 180) / Math.PI : result;
        this.displayResult(degrees);
        this.addToHistory(`atan(${value})`, degrees);
    }

    calculateLog() {
        const value = parseFloat(this.currentInput);
        if (value <= 0) {
            this.displayError('Domain error');
            return;
        }
        const result = Math.log10(value);
        this.displayResult(result);
        this.addToHistory(`log(${value})`, result);
    }

    calculateLn() {
        const value = parseFloat(this.currentInput);
        if (value <= 0) {
            this.displayError('Domain error');
            return;
        }
        const result = Math.log(value);
        this.displayResult(result);
        this.addToHistory(`ln(${value})`, result);
    }

    calculateExp() {
        const value = parseFloat(this.currentInput);
        const result = Math.exp(value);
        this.displayResult(result);
        this.addToHistory(`exp(${value})`, result);
    }

    calculateSquare() {
        const value = parseFloat(this.currentInput);
        const result = value * value;
        this.displayResult(result);
        this.addToHistory(`${value}²`, result);
    }

    calculateSqrt() {
        const value = parseFloat(this.currentInput);
        if (value < 0) {
            this.displayError('Domain error');
            return;
        }
        const result = Math.sqrt(value);
        this.displayResult(result);
        this.addToHistory(`√${value}`, result);
    }

    calculateFactorial() {
        const value = parseFloat(this.currentInput);
        if (value < 0 || !Number.isInteger(value)) {
            this.displayError('Invalid input');
            return;
        }
        const result = this.factorial(value);
        this.displayResult(result);
        this.addToHistory(`${value}!`, result);
    }

    factorial(n) {
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    toggleSign() {
        const value = parseFloat(this.currentInput);
        this.currentInput = (-value).toString();
        this.updateDisplay();
    }

    calculateReciprocal() {
        const value = parseFloat(this.currentInput);
        if (value === 0) {
            this.displayError('Division by zero');
            return;
        }
        const result = 1 / value;
        this.displayResult(result);
        this.addToHistory(`1/${value}`, result);
    }

    calculatePercentage() {
        const value = parseFloat(this.currentInput);
        const result = value / 100;
        this.displayResult(result);
        this.addToHistory(`${value}%`, result);
    }

    appendConstant(constant) {
        this.currentInput = constant.toString();
        this.updateDisplay();
    }

    // Memory Operations
    memoryClear() {
        this.memory = 0;
        this.updateMemoryDisplay();
        this.playSound('memory');
    }

    memoryRecall() {
        this.currentInput = this.memory.toString();
        this.updateDisplay();
        this.playSound('memory');
    }

    memoryStore() {
        this.memory = parseFloat(this.currentInput);
        this.updateMemoryDisplay();
        this.playSound('memory');
    }

    memoryAdd() {
        this.memory += parseFloat(this.currentInput);
        this.updateMemoryDisplay();
        this.playSound('memory');
    }

    updateMemoryDisplay() {
        const memoryDisplay = document.getElementById('memory-display');
        if (memoryDisplay) {
            memoryDisplay.textContent = this.memory === 0 ? '' : `M: ${this.memory}`;
            memoryDisplay.style.display = this.memory === 0 ? 'none' : 'block';
        }
    }

    // Theme and Sound
    toggleTheme() {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', this.theme);
        this.saveSettings();
        this.playSound('click');
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        this.saveSettings();
        this.playSound('click');
    }

    playSound(type) {
        if (!this.soundEnabled) return;

        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            switch (type) {
                case 'click':
                    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.1);
                    break;
                case 'memory':
                    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
                    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.2);
                    break;
            }
        } catch (e) {
            // Fallback to simple beep if Web Audio API is not available
            console.warn('Web Audio API not supported');
        }
    }

    // Display and UI Updates
    updateDisplay() {
        this.display.value = this.currentInput;
        this.expressionDisplay.textContent = this.expression;
        this.animateDisplay();
    }

    displayResult(result) {
        if (typeof result === 'number' && !isNaN(result)) {
            // Format result with appropriate precision
            if (Math.abs(result) < 0.000001 && result !== 0) {
                result = result.toExponential(6);
            } else {
                result = parseFloat(result.toFixed(10));
                result = result.toString().replace(/\.?0+$/, '');
            }
        }

        this.currentInput = result.toString();
        this.previousResult = this.currentInput;
        this.updateDisplay();
        this.animateResult();
    }

    displayError(message) {
        this.display.value = message;
        this.display.style.color = '#ff6b6b';
        this.currentInput = '0';
        this.expression = '';
        this.operation = null;

        setTimeout(() => {
            this.display.style.color = '';
            this.display.value = '0';
        }, 2000);

        this.playSound('error');
    }

    animateDisplay() {
        this.display.style.transform = 'scale(1.01)';
        setTimeout(() => {
            this.display.style.transform = 'scale(1)';
        }, 100);
    }

    animateResult() {
        this.display.style.color = '#51cf66';
        this.display.style.transform = 'scale(1.02)';
        setTimeout(() => {
            this.display.style.color = '';
            this.display.style.transform = 'scale(1)';
        }, 300);
    }

    // History Management
    addToHistory(expression, result) {
        const historyItem = {
            expression: expression,
            result: result.toString(),
            timestamp: new Date().toLocaleTimeString()
        };

        this.history.unshift(historyItem);
        if (this.history.length > 100) {
            this.history = this.history.slice(0, 100);
        }

        this.saveSettings();
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        const historyList = document.getElementById('history-list');
        if (!historyList) return;

        historyList.innerHTML = '';
        this.history.slice(0, 10).forEach((item) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <span class="history-expression">${item.expression} =</span>
                <span class="history-result">${item.result}</span>
            `;
            historyItem.onclick = () => {
                this.currentInput = item.result;
                this.expression = '';
                this.operation = null;
                this.updateDisplay();
                this.playSound('click');
            };
            historyList.appendChild(historyItem);
        });
    }

    clearHistory() {
        this.history = [];
        this.saveSettings();
        this.updateHistoryDisplay();
        this.playSound('click');
    }

    toggleHistory() {
        const historyPanel = document.querySelector('.calculator-history');
        if (historyPanel) {
            historyPanel.style.display = historyPanel.style.display === 'none' ? 'block' : 'none';
        }
    }

    // Clipboard
    async copyToClipboard() {
        try {
            await navigator.clipboard.writeText(this.display.value);
            this.showCopyFeedback();
            this.playSound('click');
        } catch (err) {
            console.warn('Failed to copy to clipboard:', err);
        }
    }

    showCopyFeedback() {
        const copyBtn = document.getElementById('copy-btn');
        if (copyBtn) {
            const originalIcon = copyBtn.innerHTML;
            copyBtn.innerHTML = '✓';
            copyBtn.style.background = 'rgba(100, 255, 100, 0.3)';
            setTimeout(() => {
                copyBtn.innerHTML = originalIcon;
                copyBtn.style.background = '';
            }, 1000);
        }
    }

    // Settings Persistence
    saveSettings() {
        const settings = {
            theme: this.theme,
            soundEnabled: this.soundEnabled,
            history: this.history,
            memory: this.memory,
            angleMode: this.angleMode
        };

        try {
            localStorage.setItem('advancedCalculatorSettings', JSON.stringify(settings));
        } catch (e) {
            console.warn('Could not save settings:', e);
        }
    }

    loadSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('advancedCalculatorSettings'));
            if (settings) {
                this.theme = settings.theme || 'dark';
                this.soundEnabled = settings.soundEnabled !== false;
                this.history = settings.history || [];
                this.memory = settings.memory || 0;
                this.angleMode = settings.angleMode || 'deg';

                document.documentElement.setAttribute('data-theme', this.theme);
            }
        } catch (e) {
            console.warn('Could not load settings:', e);
        }
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.calculator = new AdvancedCalculator();
});

// Prevent context menu on calculator
document.addEventListener('contextmenu', (event) => {
    if (event.target.closest('.calculator')) {
        event.preventDefault();
    }
});