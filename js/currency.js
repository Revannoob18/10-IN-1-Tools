// Enhanced Currency Converter JavaScript with Advanced Features

document.addEventListener('DOMContentLoaded', function() {
    // Core Elements
    const amountInput = document.getElementById('amount');
    const fromCurrency = document.getElementById('from-currency');
    const toCurrency = document.getElementById('to-currency');
    const convertBtn = document.getElementById('convert-btn');
    const swapBtn = document.getElementById('swap-btn');
    const mainResult = document.getElementById('main-result');
    const popularResults = document.getElementById('popular-results');

    // Tab Elements
    const tabBtns = document.querySelectorAll('.tab-btn');
    const converterContents = document.querySelectorAll('.converter-content');

    // Control Elements
    const refreshRatesBtn = document.getElementById('refresh-rates');
    const settingsBtn = document.getElementById('settings-btn');
    const calculatorBtn = document.getElementById('calculator-btn');

    // Status Elements
    const connectionStatus = document.getElementById('connection-status');
    const lastUpdate = document.getElementById('last-update');
    const rateTrend = document.getElementById('rate-trend');

    // Modal Elements
    const calculatorModal = document.getElementById('calculator-modal');
    const settingsModal = document.getElementById('settings-modal');
    const closeCalculator = document.getElementById('close-calculator');
    const closeSettings = document.getElementById('close-settings');

    // Calculator Elements
    const calcAmount = document.getElementById('calc-amount');
    const calcFrom = document.getElementById('calc-from');
    const calcTo = document.getElementById('calc-to');
    const calcResult = document.getElementById('calc-result');
    const calcBtns = document.querySelectorAll('.calc-btn');

    // Settings Elements
    const saveSettings = document.getElementById('save-settings');
    const resetSettings = document.getElementById('reset-settings');

    // History Elements
    const historyList = document.getElementById('history-list');
    const clearHistory = document.getElementById('clear-history');

    // Favorite Elements
    const favoriteBtns = document.querySelectorAll('.favorite-btn');
    const addFavoriteBtn = document.getElementById('add-favorite-btn');
    const favoritesList = document.getElementById('favorites-list');

    // Live Rates Elements
    const baseCurrency = document.getElementById('base-currency');
    const sortRates = document.getElementById('sort-rates');
    const ratesList = document.getElementById('rates-list');

    // Quick Amount Elements
    const quickBtns = document.querySelectorAll('.quick-btn');
    const clearAmount = document.getElementById('clear-amount');

    // State Variables
    let exchangeRates = {};
    let historicalRates = {};
    let favorites = JSON.parse(localStorage.getItem('currencyFavorites') || '[]');
    let conversionHistory = JSON.parse(localStorage.getItem('conversionHistory') || '[]');
    let settings = JSON.parse(localStorage.getItem('currencySettings') || '{}');
    let currentCalculation = '';
    let lastUpdateTime = null;
    let rateChart = null;

    // Default Settings
    const defaultSettings = {
        autoRefresh: true,
        soundEffects: true,
        offlineMode: false,
        showFlags: true,
        showSymbols: true,
        decimalPlaces: true,
        rateAlerts: false,
        alertThreshold: 1
    };

    // Initialize Settings
    settings = { ...defaultSettings, ...settings };

    // Popular Currencies for Quick Display
    const popularCurrencies = ['EUR', 'GBP', 'JPY', 'IDR', 'SGD', 'MYR', 'THB', 'KRW', 'CNY'];

    // Currency Symbols and Flags
    const currencyData = {
        USD: { symbol: '$', flag: '🇺🇸', name: 'US Dollar' },
        EUR: { symbol: '€', flag: '🇪🇺', name: 'Euro' },
        GBP: { symbol: '£', flag: '🇬🇧', name: 'British Pound' },
        JPY: { symbol: '¥', flag: '🇯🇵', name: 'Japanese Yen' },
        IDR: { symbol: 'Rp', flag: '🇮🇩', name: 'Indonesian Rupiah' },
        SGD: { symbol: 'S$', flag: '🇸🇬', name: 'Singapore Dollar' },
        MYR: { symbol: 'RM', flag: '🇲🇾', name: 'Malaysian Ringgit' },
        THB: { symbol: '฿', flag: '🇹🇭', name: 'Thai Baht' },
        KRW: { symbol: '₩', flag: '🇰🇷', name: 'South Korean Won' },
        CNY: { symbol: '¥', flag: '🇨🇳', name: 'Chinese Yuan' }
    };

    // Initialize Application
    initializeApp();

    function initializeApp() {
        loadSettings();
        setupEventListeners();
        loadExchangeRates();
        loadFavorites();
        loadHistory();
        initializeChart();

        // Auto refresh if enabled
        if (settings.autoRefresh) {
            setInterval(loadExchangeRates, 5 * 60 * 1000);
        }
    }

    function setupEventListeners() {
        // Tab switching
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        // Core conversion
        convertBtn.addEventListener('click', convertCurrency);
        swapBtn.addEventListener('click', swapCurrencies);

        // Input events
        amountInput.addEventListener('input', debounce(handleAmountInput, 300));
        fromCurrency.addEventListener('change', handleCurrencyChange);
        toCurrency.addEventListener('change', handleCurrencyChange);

        // Quick amounts
        quickBtns.forEach(btn => {
            btn.addEventListener('click', () => setQuickAmount(btn.dataset.amount));
        });
        clearAmount.addEventListener('click', () => {
            amountInput.value = '';
            updateMainResult();
        });

        // Controls
        refreshRatesBtn.addEventListener('click', loadExchangeRates);
        settingsBtn.addEventListener('click', () => showModal(settingsModal));
        calculatorBtn.addEventListener('click', () => showModal(calculatorModal));

        // Modal close
        closeCalculator.addEventListener('click', () => hideModal(calculatorModal));
        closeSettings.addEventListener('click', () => hideModal(settingsModal));

        // Calculator
        calcBtns.forEach(btn => {
            btn.addEventListener('click', handleCalculatorInput);
        });

        // Settings
        saveSettings.addEventListener('click', saveSettingsHandler);
        resetSettings.addEventListener('click', resetSettingsHandler);

        // Favorites
        favoriteBtns.forEach(btn => {
            btn.addEventListener('click', () => toggleFavorite(btn));
        });
        addFavoriteBtn.addEventListener('click', addFavorite);

        // History
        clearHistory.addEventListener('click', clearConversionHistory);

        // Live rates
        baseCurrency.addEventListener('change', loadLiveRates);
        sortRates.addEventListener('click', sortRatesHandler);

        // Keyboard shortcuts
        document.addEventListener('keydown', handleKeyboardShortcuts);

        // Click outside modal to close
        [calculatorModal, settingsModal].forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) hideModal(modal);
            });
        });
    }

    // Tab Switching
    function switchTab(tabName) {
        tabBtns.forEach(btn => btn.classList.remove('active'));
        converterContents.forEach(content => content.classList.remove('active'));

        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.querySelector(`.converter-content[data-tab="${tabName}"]`).classList.add('active');

        if (tabName === 'rates') loadLiveRates();
        if (tabName === 'favorites') loadFavorites();
    }

    // Currency Conversion
    async function convertCurrency() {
        const amount = parseFloat(amountInput.value);
        const from = fromCurrency.value;
        const to = toCurrency.value;

        if (isNaN(amount) || amount <= 0) {
            showError('Please enter a valid amount');
            return;
        }

        if (Object.keys(exchangeRates).length === 0) {
            showError('Exchange rates not loaded yet');
            return;
        }

        try {
            setLoadingState(convertBtn, true);

            // Convert currency
            const convertedAmount = convertAmount(amount, from, to);
            const rate = getExchangeRate(from, to);

            // Update main result
            updateMainResult(convertedAmount, to, rate);

            // Update popular results
            updatePopularResults(amount, from);

            // Add to history
            addToHistory(amount, from, convertedAmount, to, rate);

            // Play sound if enabled
            if (settings.soundEffects) playSound('convert');

            setLoadingState(convertBtn, false);
        } catch (error) {
            showError('Conversion failed. Please try again.');
            setLoadingState(convertBtn, false);
        }
    }

    function convertAmount(amount, from, to) {
        if (from === to) return amount;

        // Convert to USD first, then to target currency
        const amountInUSD = from === 'USD' ? amount : amount / exchangeRates[from];
        return to === 'USD' ? amountInUSD : amountInUSD * exchangeRates[to];
    }

    function getExchangeRate(from, to) {
        if (from === to) return 1;
        if (from === 'USD') return exchangeRates[to];
        if (to === 'USD') return 1 / exchangeRates[from];
        return exchangeRates[to] / exchangeRates[from];
    }

    function updateMainResult(amount, currency, rate) {
        const resultCard = mainResult.querySelector('.result-card');
        if (!resultCard) return;

        const amountValue = resultCard.querySelector('.amount-value');
        const amountCurrency = resultCard.querySelector('.amount-currency');
        const resultRate = resultCard.querySelector('.result-rate');
        const resultInverse = resultCard.querySelector('.result-inverse');

        if (amount !== undefined) {
            amountValue.textContent = formatNumber(amount);
            amountCurrency.textContent = currency;
            resultRate.textContent = `Rate: ${formatNumber(rate)}`;
            resultInverse.textContent = `Inverse: ${formatNumber(1/rate)}`;
        } else {
            amountValue.textContent = '--';
            amountCurrency.textContent = '--';
            resultRate.textContent = 'Rate: --';
            resultInverse.textContent = 'Inverse: --';
        }
    }

    function updatePopularResults(amount, from) {
        popularResults.innerHTML = '';

        popularCurrencies.forEach(currency => {
            if (currency === from) return;

            const converted = convertAmount(amount, from, currency);
            const item = document.createElement('div');
            item.className = 'popular-result-item';
            item.innerHTML = `
                <div class="currency">${currencyData[currency]?.flag || ''} ${currency}</div>
                <div class="amount">${formatNumber(converted)}</div>
            `;
            item.addEventListener('click', () => {
                toCurrency.value = currency;
                convertCurrency();
            });
            popularResults.appendChild(item);
        });
    }

    // Swap Currencies
    function swapCurrencies() {
        const temp = fromCurrency.value;
        fromCurrency.value = toCurrency.value;
        toCurrency.value = temp;

        // Swap favorite buttons
        const fromFav = document.getElementById('from-favorite');
        const toFav = document.getElementById('to-favorite');
        const tempFav = fromFav.classList.contains('favorited');
        fromFav.classList.toggle('favorited', toFav.classList.contains('favorited'));
        toFav.classList.toggle('favorited', tempFav);

        updateSwapInfo();
        convertCurrency();
    }

    function updateSwapInfo() {
        const rateInfo = document.getElementById('swap-rate');
        const rateChange = document.getElementById('rate-change');

        const from = fromCurrency.value;
        const to = toCurrency.value;
        const rate = getExchangeRate(from, to);

        rateInfo.textContent = `1 ${from} = ${formatNumber(rate)} ${to}`;

        // Calculate rate change (mock data for demo)
        const change = (Math.random() - 0.5) * 2;
        rateChange.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
        rateChange.className = `rate-change ${change >= 0 ? 'positive' : 'negative'}`;
    }

    // Load Exchange Rates
    async function loadExchangeRates() {
        try {
            connectionStatus.textContent = 'Connecting...';
            connectionStatus.style.color = '#ffa500';

            setLoadingState(refreshRatesBtn, true);

            const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
            const data = await response.json();

            exchangeRates = data.rates;
            lastUpdateTime = new Date();

            updateLastUpdate();
            updateSwapInfo();
            updateRateTrend();

            connectionStatus.textContent = 'Connected';
            connectionStatus.style.color = '#2ecc71';

            // Auto convert if amount is entered
            if (amountInput.value) {
                convertCurrency();
            }

            setLoadingState(refreshRatesBtn, false);

            if (settings.soundEffects) playSound('refresh');

        } catch (error) {
            console.error('Failed to load exchange rates:', error);
            connectionStatus.textContent = 'Connection Failed';
            connectionStatus.style.color = '#e74c3c';
            setLoadingState(refreshRatesBtn, false);

            // Try offline mode if enabled
            if (settings.offlineMode) {
                loadOfflineRates();
            }
        }
    }

    function loadOfflineRates() {
        // Load cached rates from localStorage
        const cachedRates = localStorage.getItem('cachedExchangeRates');
        if (cachedRates) {
            exchangeRates = JSON.parse(cachedRates);
            connectionStatus.textContent = 'Offline Mode';
            connectionStatus.style.color = '#f39c12';
        }
    }

    function updateLastUpdate() {
        if (lastUpdateTime) {
            lastUpdate.textContent = `Last update: ${lastUpdateTime.toLocaleTimeString()}`;
        }
    }

    function updateRateTrend() {
        // Mock trend calculation
        const trend = (Math.random() - 0.5) * 4;
        rateTrend.textContent = trend >= 0 ? `↗ +${trend.toFixed(2)}%` : `↘ ${trend.toFixed(2)}%`;
        rateTrend.style.color = trend >= 0 ? '#2ecc71' : '#e74c3c';
    }

    // Live Rates Tab
    function loadLiveRates() {
        const base = baseCurrency.value;
        ratesList.innerHTML = '';

        Object.keys(exchangeRates).forEach(currency => {
            if (currency === base) return;

            const rate = getExchangeRate(base, currency);
            const change = (Math.random() - 0.5) * 2; // Mock change

            const item = document.createElement('div');
            item.className = 'rate-item';
            item.innerHTML = `
                <div class="rate-currency">
                    <span class="rate-flag">${currencyData[currency]?.flag || ''}</span>
                    <div>
                        <div>${currency}</div>
                        <div class="rate-name">${currencyData[currency]?.name || currency}</div>
                    </div>
                </div>
                <div class="rate-value">
                    ${formatNumber(rate)}
                    <span class="rate-change ${change >= 0 ? 'positive' : 'negative'}">
                        ${change >= 0 ? '+' : ''}${change.toFixed(2)}%
                    </span>
                </div>
            `;

            item.addEventListener('click', () => {
                fromCurrency.value = base;
                toCurrency.value = currency;
                switchTab('converter');
                convertCurrency();
            });

            ratesList.appendChild(item);
        });

        updateChart();
    }

    function sortRatesHandler() {
        const currentSort = sortRates.dataset.sort;
        const newSort = currentSort === 'name' ? 'rate' : 'name';
        sortRates.dataset.sort = newSort;
        sortRates.querySelector('.sort-text').textContent = newSort === 'name' ? 'Sort by Name' : 'Sort by Rate';

        // Re-sort rates list
        loadLiveRates();
    }

    // Chart Functionality
    function initializeChart() {
        const ctx = document.getElementById('trend-chart');
        if (!ctx) return;

        rateChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Exchange Rate',
                    data: [],
                    borderColor: 'rgba(0, 212, 255, 1)',
                    backgroundColor: 'rgba(0, 212, 255, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    }
                }
            }
        });
    }

    function updateChart() {
        if (!rateChart) return;

        // Generate mock historical data
        const labels = [];
        const data = [];
        const now = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString());

            // Mock data with some variation
            const baseRate = getExchangeRate(baseCurrency.value, 'EUR') || 0.85;
            const variation = (Math.random() - 0.5) * 0.1;
            data.push(baseRate + variation);
        }

        rateChart.data.labels = labels;
        rateChart.data.datasets[0].data = data;
        rateChart.update();
    }

    // Favorites Management
    function toggleFavorite(btn) {
        const currency = btn.id === 'from-favorite' ? fromCurrency.value : toCurrency.value;
        const isFavorited = btn.classList.contains('favorited');

        if (isFavorited) {
            favorites = favorites.filter(fav => fav.currency !== currency);
            btn.classList.remove('favorited');
        } else {
            favorites.push({
                currency,
                name: currencyData[currency]?.name || currency,
                flag: currencyData[currency]?.flag || '',
                addedAt: new Date().toISOString()
            });
            btn.classList.add('favorited');
        }

        saveFavorites();
        loadFavorites();
    }

    function addFavorite() {
        const from = fromCurrency.value;
        const to = toCurrency.value;

        const favorite = {
            from,
            to,
            rate: getExchangeRate(from, to),
            addedAt: new Date().toISOString()
        };

        favorites.push(favorite);
        saveFavorites();
        loadFavorites();
    }

    function loadFavorites() {
        favoritesList.innerHTML = '';

        favorites.forEach((fav, index) => {
            const item = document.createElement('div');
            item.className = 'favorite-item';

            if (fav.from && fav.to) {
                // Conversion favorite
                item.innerHTML = `
                    <div class="favorite-conversion">
                        <div class="favorite-from">
                            ${currencyData[fav.from]?.flag || ''} ${fav.from}
                        </div>
                        <span>→</span>
                        <div class="favorite-to">
                            ${currencyData[fav.to]?.flag || ''} ${fav.to}
                        </div>
                    </div>
                    <div class="favorite-rate">${formatNumber(fav.rate)}</div>
                    <div class="favorite-actions">
                        <button class="favorite-convert" data-index="${index}">Convert</button>
                        <button class="favorite-remove" data-index="${index}">Remove</button>
                    </div>
                `;
            } else {
                // Single currency favorite
                item.innerHTML = `
                    <div class="favorite-conversion">
                        <div class="favorite-from">
                            ${fav.flag} ${fav.currency}
                        </div>
                        <div class="favorite-to">${fav.name}</div>
                    </div>
                    <div class="favorite-actions">
                        <button class="favorite-convert" data-currency="${fav.currency}">Select</button>
                        <button class="favorite-remove" data-index="${index}">Remove</button>
                    </div>
                `;
            }

            favoritesList.appendChild(item);
        });

        // Add event listeners to favorite buttons
        document.querySelectorAll('.favorite-convert').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.dataset.index;
                const currency = e.target.dataset.currency;

                if (index !== undefined) {
                    const fav = favorites[index];
                    fromCurrency.value = fav.from;
                    toCurrency.value = fav.to;
                    switchTab('converter');
                    convertCurrency();
                } else if (currency) {
                    toCurrency.value = currency;
                    switchTab('converter');
                    convertCurrency();
                }
            });
        });

        document.querySelectorAll('.favorite-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                favorites.splice(index, 1);
                saveFavorites();
                loadFavorites();
            });
        });
    }

    function saveFavorites() {
        localStorage.setItem('currencyFavorites', JSON.stringify(favorites));
    }

    // Calculator Modal
    function handleCalculatorInput(e) {
        const value = e.target.dataset.value;
        const action = e.target.dataset.action;

        if (value) {
            currentCalculation += value;
            calcAmount.value = currentCalculation;
        } else if (action === 'clear') {
            currentCalculation = '';
            calcAmount.value = '';
            calcResult.value = '';
        } else if (action === 'calculate') {
            try {
                const result = eval(currentCalculation);
                calcResult.value = result;
                amountInput.value = result;
                hideModal(calculatorModal);
                convertCurrency();
            } catch (error) {
                calcResult.value = 'Error';
            }
        }
    }

    // Settings Management
    function loadSettings() {
        Object.keys(settings).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = settings[key];
                } else {
                    element.value = settings[key];
                }
            }
        });
    }

    function saveSettingsHandler() {
        const newSettings = {};

        document.querySelectorAll('#settings-modal input').forEach(input => {
            if (input.type === 'checkbox') {
                newSettings[input.id] = input.checked;
            } else if (input.type === 'number') {
                newSettings[input.id] = parseFloat(input.value);
            }
        });

        settings = { ...settings, ...newSettings };
        localStorage.setItem('currencySettings', JSON.stringify(settings));

        hideModal(settingsModal);

        if (settings.soundEffects) playSound('save');

        // Apply settings
        if (settings.autoRefresh) {
            setInterval(loadExchangeRates, 5 * 60 * 1000);
        }
    }

    function resetSettingsHandler() {
        settings = { ...defaultSettings };
        localStorage.removeItem('currencySettings');
        loadSettings();
        saveSettingsHandler();
    }

    // History Management
    function addToHistory(amount, from, result, to, rate) {
        const historyItem = {
            amount,
            from,
            result,
            to,
            rate,
            timestamp: new Date().toISOString()
        };

        conversionHistory.unshift(historyItem);

        // Keep only last 50 conversions
        if (conversionHistory.length > 50) {
            conversionHistory = conversionHistory.slice(0, 50);
        }

        saveHistory();
        loadHistory();
    }

    function loadHistory() {
        historyList.innerHTML = '';

        conversionHistory.slice(0, 10).forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';

            const date = new Date(item.timestamp);
            const timeString = date.toLocaleTimeString();

            historyItem.innerHTML = `
                <div class="history-expression">
                    ${formatNumber(item.amount)} ${item.from} → ${item.to}
                </div>
                <div class="history-result">
                    ${formatNumber(item.result)} ${item.to}
                </div>
            `;

            historyItem.addEventListener('click', () => {
                amountInput.value = item.amount;
                fromCurrency.value = item.from;
                toCurrency.value = item.to;
                switchTab('converter');
                convertCurrency();
            });

            historyList.appendChild(historyItem);
        });
    }

    function clearConversionHistory() {
        conversionHistory = [];
        localStorage.removeItem('conversionHistory');
        loadHistory();
    }

    function saveHistory() {
        localStorage.setItem('conversionHistory', JSON.stringify(conversionHistory));
    }

    // Utility Functions
    function setQuickAmount(amount) {
        amountInput.value = amount;
        convertCurrency();
    }

    function handleAmountInput() {
        if (amountInput.value) {
            convertCurrency();
        } else {
            updateMainResult();
        }
    }

    function handleCurrencyChange() {
        updateSwapInfo();
        convertCurrency();
    }

    function showModal(modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    function hideModal(modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }

    function setLoadingState(button, loading) {
        if (loading) {
            button.disabled = true;
            button.innerHTML = '<span class="loading-spinner"></span> Loading...';
        } else {
            button.disabled = false;
            const originalHTML = button.innerHTML.replace('<span class="loading-spinner"></span> Loading...', '');
            button.innerHTML = button.id === 'convert-btn' ? '<span class="convert-icon">🔄</span><span class="convert-text">Convert</span>' :
                              button.id === 'refresh-rates' ? '<span class="refresh-icon">🔄</span>' : originalHTML;
        }
    }

    function formatNumber(num) {
        if (settings.decimalPlaces) {
            return new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 4
            }).format(num);
        }
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(num);
    }

    function showError(message) {
        const resultCard = mainResult.querySelector('.result-card');
        if (resultCard) {
            resultCard.innerHTML = `<div style="color: #e74c3c; text-align: center;">${message}</div>`;
        }
    }

    function debounce(func, wait) {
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

    function playSound(type) {
        // Simple sound effects using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            switch(type) {
                case 'convert':
                    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
                    break;
                case 'refresh':
                    oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
                    break;
                case 'save':
                    oscillator.frequency.setValueAtTime(1200, audioContext.currentTime);
                    break;
            }

            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            // Silently fail if Web Audio API is not supported
        }
    }

    function handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'Enter':
                    e.preventDefault();
                    convertCurrency();
                    break;
                case 'r':
                    e.preventDefault();
                    loadExchangeRates();
                    break;
                case 's':
                    e.preventDefault();
                    swapCurrencies();
                    break;
            }
        }
    }

    // Initialize with default values
    updateMainResult();
    updateSwapInfo();
});