// Unit Converter Premium JavaScript
class UnitConverter {
    constructor() {
        this.history = this.loadHistory();
        this.favorites = this.loadFavorites();
        this.currentCategory = 'length';
        this.precision = 6;
        this.initializeElements();
        this.setupEventListeners();
        this.initializeUnits();
        this.updateStatusBar();
        this.renderFavorites();
        this.renderHistory();
        this.updateHistoryStats();
    }

    initializeElements() {
        // Tab elements
        this.tabs = document.querySelectorAll('.unit-tabs .tab-btn');
        this.tabContents = document.querySelectorAll('.unit-content');

        // Category elements
        this.categoryBtns = document.querySelectorAll('.category-btn');

        // Converter elements
        this.fromValue = document.getElementById('from-value');
        this.fromUnit = document.getElementById('from-unit');
        this.toValue = document.getElementById('to-value');
        this.toUnit = document.getElementById('to-unit');
        this.convertBtn = document.getElementById('convert-btn');
        this.swapBtn = document.getElementById('swap-units');
        this.addFavoriteBtn = document.getElementById('add-favorite');
        this.clearBtn = document.getElementById('clear-converter');
        this.copyBtn = document.getElementById('copy-result-btn');
        this.precisionBtn = document.getElementById('precision-btn');
        this.formulaBtn = document.getElementById('formula-btn');

        // Formula display
        this.formulaDisplay = document.getElementById('formula-display');
        this.formulaContent = document.getElementById('formula-content');

        // Unit info
        this.fromUnitName = document.getElementById('from-unit-name');
        this.fromUnitDesc = document.getElementById('from-unit-desc');
        this.toUnitName = document.getElementById('to-unit-name');
        this.toUnitDesc = document.getElementById('to-unit-desc');

        // Status bar
        this.totalConversions = document.getElementById('total-conversions');
        this.popularUnit = document.getElementById('popular-unit');
        this.lastConversion = document.getElementById('last-conversion');

        // Favorites elements
        this.favoritesList = document.getElementById('favorites-list');
        this.templateBtns = document.querySelectorAll('.template-btn');

        // Batch elements
        this.batchCategory = document.getElementById('batch-category');
        this.batchFromUnit = document.getElementById('batch-from-unit');
        this.batchToUnit = document.getElementById('batch-to-unit');
        this.batchInput = document.getElementById('batch-input');
        this.processBatchBtn = document.getElementById('process-batch-btn');
        this.clearBatchBtn = document.getElementById('clear-batch-btn');
        this.batchResults = document.getElementById('batch-results');
        this.batchTableBody = document.getElementById('batch-table-body');
        this.copyBatchBtn = document.getElementById('copy-batch-btn');
        this.exportBatchBtn = document.getElementById('export-batch-btn');
        this.batchCount = document.getElementById('batch-count');
        this.batchAverage = document.getElementById('batch-average');
        this.batchMin = document.getElementById('batch-min');
        this.batchMax = document.getElementById('batch-max');

        // History elements
        this.historyList = document.querySelector('#history-content .history-list');
        this.historyFilter = document.getElementById('history-filter');
        this.clearHistoryBtn = document.querySelector('.clear-history-btn');
        this.historyStats = {
            total: document.getElementById('history-total'),
            favorites: document.getElementById('history-favorites'),
            length: document.getElementById('history-length')
        };
    }

    setupEventListeners() {
        // Tab switching
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });

        // Category selection
        this.categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => this.selectCategory(btn.dataset.category));
        });

        // Converter events
        this.convertBtn.addEventListener('click', () => this.convert());
        this.swapBtn.addEventListener('click', () => this.swapUnits());
        this.addFavoriteBtn.addEventListener('click', () => this.addToFavorites());
        this.clearBtn.addEventListener('click', () => this.clearConverter());
        this.copyBtn.addEventListener('click', () => this.copyResult());
        this.precisionBtn.addEventListener('click', () => this.togglePrecision());
        this.formulaBtn.addEventListener('click', () => this.toggleFormula());

        // Input events
        this.fromValue.addEventListener('input', () => this.liveConvert());
        this.fromUnit.addEventListener('change', () => this.handleUnitChange());
        this.toUnit.addEventListener('change', () => this.handleUnitChange());

        // Favorites events
        this.templateBtns.forEach(btn => {
            btn.addEventListener('click', () => this.loadTemplate(btn.dataset.template));
        });

        // Batch events
        this.batchCategory.addEventListener('change', () => this.updateBatchUnits());
        this.processBatchBtn.addEventListener('click', () => this.processBatch());
        this.clearBatchBtn.addEventListener('click', () => this.clearBatch());
        this.copyBatchBtn.addEventListener('click', () => this.copyBatchResults());
        this.exportBatchBtn.addEventListener('click', () => this.exportBatchResults());

        // History events
        this.historyFilter.addEventListener('change', () => this.filterHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    initializeUnits() {
        this.units = {
            length: {
                'Nanometers': { factor: 0.000000001, symbol: 'nm', desc: 'One billionth of a meter' },
                'Micrometers': { factor: 0.000001, symbol: 'μm', desc: 'One millionth of a meter' },
                'Millimeters': { factor: 0.001, symbol: 'mm', desc: 'One thousandth of a meter' },
                'Centimeters': { factor: 0.01, symbol: 'cm', desc: 'One hundredth of a meter' },
                'Meters': { factor: 1, symbol: 'm', desc: 'Base unit of length' },
                'Kilometers': { factor: 1000, symbol: 'km', desc: 'One thousand meters' },
                'Inches': { factor: 0.0254, symbol: 'in', desc: '1/12 of a foot' },
                'Feet': { factor: 0.3048, symbol: 'ft', desc: '12 inches' },
                'Yards': { factor: 0.9144, symbol: 'yd', desc: '3 feet' },
                'Miles': { factor: 1609.344, symbol: 'mi', desc: '5280 feet' },
                'Nautical Miles': { factor: 1852, symbol: 'nmi', desc: 'One minute of latitude' }
            },
            weight: {
                'Micrograms': { factor: 0.000001, symbol: 'μg', desc: 'One millionth of a gram' },
                'Milligrams': { factor: 0.001, symbol: 'mg', desc: 'One thousandth of a gram' },
                'Grams': { factor: 1, symbol: 'g', desc: 'Base unit of mass' },
                'Kilograms': { factor: 1000, symbol: 'kg', desc: 'One thousand grams' },
                'Metric Tons': { factor: 1000000, symbol: 't', desc: 'One million grams' },
                'Ounces': { factor: 28.3495, symbol: 'oz', desc: '1/16 of a pound' },
                'Pounds': { factor: 453.592, symbol: 'lb', desc: '16 ounces' },
                'Stone': { factor: 6350.29, symbol: 'st', desc: '14 pounds' },
                'US Tons': { factor: 907184.74, symbol: 'ton', desc: '2000 pounds' },
                'UK Tons': { factor: 1016046.91, symbol: 'ton', desc: '2240 pounds' }
            },
            temperature: {
                'Celsius': { type: 'celsius', symbol: '°C', desc: 'Temperature scale with water freezing at 0°' },
                'Fahrenheit': { type: 'fahrenheit', symbol: '°F', desc: 'Temperature scale with water freezing at 32°' },
                'Kelvin': { type: 'kelvin', symbol: 'K', desc: 'Absolute temperature scale' },
                'Rankine': { type: 'rankine', symbol: '°R', desc: 'Absolute Fahrenheit scale' }
            },
            area: {
                'Square Millimeters': { factor: 0.000001, symbol: 'mm²', desc: 'Area of a square millimeter' },
                'Square Centimeters': { factor: 0.0001, symbol: 'cm²', desc: 'Area of a square centimeter' },
                'Square Meters': { factor: 1, symbol: 'm²', desc: 'Base unit of area' },
                'Square Kilometers': { factor: 1000000, symbol: 'km²', desc: 'Area of a square kilometer' },
                'Square Inches': { factor: 0.00064516, symbol: 'in²', desc: 'Area of a square inch' },
                'Square Feet': { factor: 0.092903, symbol: 'ft²', desc: 'Area of a square foot' },
                'Square Yards': { factor: 0.836127, symbol: 'yd²', desc: 'Area of a square yard' },
                'Acres': { factor: 4046.86, symbol: 'ac', desc: '4840 square yards' },
                'Square Miles': { factor: 2589988.11, symbol: 'mi²', desc: 'Area of a square mile' },
                'Hectares': { factor: 10000, symbol: 'ha', desc: '10,000 square meters' }
            },
            volume: {
                'Cubic Millimeters': { factor: 0.000000001, symbol: 'mm³', desc: 'Volume of a cubic millimeter' },
                'Cubic Centimeters': { factor: 0.000001, symbol: 'cm³', desc: 'Volume of a cubic centimeter' },
                'Milliliters': { factor: 0.000001, symbol: 'ml', desc: 'One thousandth of a liter' },
                'Cubic Meters': { factor: 1, symbol: 'm³', desc: 'Base unit of volume' },
                'Liters': { factor: 0.001, symbol: 'L', desc: 'One thousandth of a cubic meter' },
                'Cubic Inches': { factor: 0.000016387, symbol: 'in³', desc: 'Volume of a cubic inch' },
                'Cubic Feet': { factor: 0.0283168, symbol: 'ft³', desc: 'Volume of a cubic foot' },
                'Fluid Ounces (US)': { factor: 0.0000295735, symbol: 'fl oz', desc: 'US fluid ounce' },
                'Cups (US)': { factor: 0.000236588, symbol: 'cup', desc: 'US cup' },
                'Pints (US)': { factor: 0.000473176, symbol: 'pt', desc: 'US pint' },
                'Quarts (US)': { factor: 0.000946353, symbol: 'qt', desc: 'US quart' },
                'Gallons (US)': { factor: 0.00378541, symbol: 'gal', desc: 'US gallon' },
                'Gallons (UK)': { factor: 0.00454609, symbol: 'gal', desc: 'UK gallon' }
            },
            time: {
                'Nanoseconds': { factor: 0.000000001, symbol: 'ns', desc: 'One billionth of a second' },
                'Microseconds': { factor: 0.000001, symbol: 'μs', desc: 'One millionth of a second' },
                'Milliseconds': { factor: 0.001, symbol: 'ms', desc: 'One thousandth of a second' },
                'Seconds': { factor: 1, symbol: 's', desc: 'Base unit of time' },
                'Minutes': { factor: 60, symbol: 'min', desc: '60 seconds' },
                'Hours': { factor: 3600, symbol: 'h', desc: '60 minutes' },
                'Days': { factor: 86400, symbol: 'd', desc: '24 hours' },
                'Weeks': { factor: 604800, symbol: 'wk', desc: '7 days' },
                'Months (30 days)': { factor: 2592000, symbol: 'mo', desc: '30 days' },
                'Years (365 days)': { factor: 31536000, symbol: 'yr', desc: '365 days' },
                'Years (365.25 days)': { factor: 31557600, symbol: 'yr', desc: '365.25 days (leap year)' }
            },
            speed: {
                'Meters per Second': { factor: 1, symbol: 'm/s', desc: 'Base unit of speed' },
                'Kilometers per Hour': { factor: 0.277778, symbol: 'km/h', desc: 'Common speed unit' },
                'Miles per Hour': { factor: 0.44704, symbol: 'mph', desc: 'Miles per hour' },
                'Feet per Second': { factor: 0.3048, symbol: 'ft/s', desc: 'Feet per second' },
                'Knots': { factor: 0.514444, symbol: 'kn', desc: 'Nautical miles per hour' },
                'Mach': { factor: 343, symbol: 'M', desc: 'Speed of sound' },
                'Speed of Light': { factor: 299792458, symbol: 'c', desc: 'Speed of light in vacuum' }
            },
            data: {
                'Bits': { factor: 1, symbol: 'bit', desc: 'Smallest unit of data' },
                'Bytes': { factor: 8, symbol: 'B', desc: '8 bits' },
                'Kilobits': { factor: 1000, symbol: 'Kb', desc: '1000 bits' },
                'Kilobytes': { factor: 8000, symbol: 'KB', desc: '1000 bytes' },
                'Megabits': { factor: 1000000, symbol: 'Mb', desc: '1,000,000 bits' },
                'Megabytes': { factor: 8000000, symbol: 'MB', desc: '1,000,000 bytes' },
                'Gigabits': { factor: 1000000000, symbol: 'Gb', desc: '1,000,000,000 bits' },
                'Gigabytes': { factor: 8000000000, symbol: 'GB', desc: '1,000,000,000 bytes' },
                'Terabits': { factor: 1000000000000, symbol: 'Tb', desc: '1,000,000,000,000 bits' },
                'Terabytes': { factor: 8000000000000, symbol: 'TB', desc: '1,000,000,000,000 bytes' }
            },
            energy: {
                'Joules': { factor: 1, symbol: 'J', desc: 'Base unit of energy' },
                'Kilojoules': { factor: 1000, symbol: 'kJ', desc: '1000 joules' },
                'Calories': { factor: 4.184, symbol: 'cal', desc: 'Energy to heat 1g water by 1°C' },
                'Kilocalories': { factor: 4184, symbol: 'kcal', desc: '1000 calories' },
                'Watt Hours': { factor: 3600, symbol: 'Wh', desc: 'Energy used by 1W device for 1 hour' },
                'Kilowatt Hours': { factor: 3600000, symbol: 'kWh', desc: '1000 watt hours' },
                'Foot Pounds': { factor: 1.35582, symbol: 'ft·lb', desc: 'Work done by 1 pound force over 1 foot' },
                'British Thermal Units': { factor: 1055.06, symbol: 'BTU', desc: 'Heat to raise 1 pound water by 1°F' },
                'Electron Volts': { factor: 0.00000000000000016021766208, symbol: 'eV', desc: 'Energy of one electron accelerated by 1V' }
            },
            pressure: {
                'Pascals': { factor: 1, symbol: 'Pa', desc: 'Base unit of pressure' },
                'Kilopascals': { factor: 1000, symbol: 'kPa', desc: '1000 pascals' },
                'Megapascals': { factor: 1000000, symbol: 'MPa', desc: '1,000,000 pascals' },
                'Bars': { factor: 100000, symbol: 'bar', desc: '100,000 pascals' },
                'Atmospheres': { factor: 101325, symbol: 'atm', desc: 'Standard atmospheric pressure' },
                'Torr': { factor: 133.322, symbol: 'Torr', desc: '1/760 of an atmosphere' },
                'Millimeters of Mercury': { factor: 133.322, symbol: 'mmHg', desc: 'Pressure of 1mm mercury column' },
                'Pounds per Square Inch': { factor: 6894.76, symbol: 'psi', desc: 'Pounds per square inch' },
                'Inches of Mercury': { factor: 3386.39, symbol: 'inHg', desc: 'Pressure of 1 inch mercury column' }
            }
        };

        this.selectCategory('length');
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

    selectCategory(category) {
        this.currentCategory = category;

        // Update category buttons
        this.categoryBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });

        // Populate unit dropdowns
        this.populateUnitDropdowns(category);

        // Update unit info
        this.updateUnitInfo();

        // Convert if there's a value
        if (this.fromValue.value) {
            this.convert();
        }
    }

    populateUnitDropdowns(category) {
        const unitKeys = Object.keys(this.units[category]);

        // Clear existing options
        this.fromUnit.innerHTML = '';
        this.toUnit.innerHTML = '';

        // Add new options
        unitKeys.forEach(unit => {
            const option1 = document.createElement('option');
            option1.value = unit;
            option1.textContent = unit;
            this.fromUnit.appendChild(option1);

            const option2 = document.createElement('option');
            option2.value = unit;
            option2.textContent = unit;
            this.toUnit.appendChild(option2);
        });

        // Set default selections
        const defaults = {
            length: ['Meters', 'Feet'],
            weight: ['Kilograms', 'Pounds'],
            temperature: ['Celsius', 'Fahrenheit'],
            area: ['Square Meters', 'Square Feet'],
            volume: ['Liters', 'Gallons (US)'],
            time: ['Seconds', 'Minutes'],
            speed: ['Kilometers per Hour', 'Miles per Hour'],
            data: ['Megabytes', 'Gigabytes'],
            energy: ['Kilojoules', 'Kilocalories'],
            pressure: ['Kilopascals', 'Pounds per Square Inch']
        };

        if (defaults[category]) {
            this.fromUnit.value = defaults[category][0];
            this.toUnit.value = defaults[category][1];
        }
    }

    updateUnitInfo() {
        const fromUnit = this.fromUnit.value;
        const toUnit = this.toUnit.value;

        if (this.units[this.currentCategory][fromUnit]) {
            const fromInfo = this.units[this.currentCategory][fromUnit];
            this.fromUnitName.textContent = fromUnit;
            this.fromUnitDesc.textContent = fromInfo.desc || 'No description available';
        }

        if (this.units[this.currentCategory][toUnit]) {
            const toInfo = this.units[this.currentCategory][toUnit];
            this.toUnitName.textContent = toUnit;
            this.toUnitDesc.textContent = toInfo.desc || 'No description available';
        }
    }

    handleUnitChange() {
        this.updateUnitInfo();
        this.convert();
    }

    liveConvert() {
        // Debounced conversion for live updates
        clearTimeout(this.convertTimeout);
        this.convertTimeout = setTimeout(() => {
            this.convert();
        }, 300);
    }

    convert() {
        const value = parseFloat(this.fromValue.value);
        const fromUnit = this.fromUnit.value;
        const toUnit = this.toUnit.value;

        if (isNaN(value) || !fromUnit || !toUnit) {
            this.toValue.value = '';
            return;
        }

        let result;

        if (this.currentCategory === 'temperature') {
            result = this.convertTemperature(value, fromUnit, toUnit);
        } else {
            // Convert to base unit first, then to target unit
            const fromFactor = this.units[this.currentCategory][fromUnit].factor;
            const toFactor = this.units[this.currentCategory][toUnit].factor;
            const baseValue = value * fromFactor;
            result = baseValue / toFactor;
        }

        // Apply precision
        this.toValue.value = this.formatResult(result);

        // Update formula display
        this.updateFormula(value, fromUnit, toUnit, result);

        // Save to history
        this.saveToHistory(value, fromUnit, toUnit, result);

        // Update status
        this.updateStatusBar();

        this.showNotification('Conversion completed!', 'success');
    }

    convertTemperature(value, from, to) {
        let celsius;

        // Convert to Celsius first
        switch (from) {
            case 'Celsius':
                celsius = value;
                break;
            case 'Fahrenheit':
                celsius = (value - 32) * 5/9;
                break;
            case 'Kelvin':
                celsius = value - 273.15;
                break;
            case 'Rankine':
                celsius = (value - 491.67) * 5/9;
                break;
        }

        // Convert from Celsius to target unit
        switch (to) {
            case 'Celsius':
                return celsius;
            case 'Fahrenheit':
                return (celsius * 9/5) + 32;
            case 'Kelvin':
                return celsius + 273.15;
            case 'Rankine':
                return (celsius * 9/5) + 491.67;
        }
    }

    formatResult(value) {
        if (this.precision === 'auto') {
            // Auto precision based on magnitude
            if (Math.abs(value) >= 1000000) return value.toExponential(3);
            if (Math.abs(value) >= 1) return value.toFixed(2);
            if (Math.abs(value) >= 0.01) return value.toFixed(4);
            return value.toExponential(3);
        }

        return value.toFixed(this.precision).replace(/\.?0+$/, '');
    }

    updateFormula(inputValue, fromUnit, toUnit, result) {
        let formula = '';

        if (this.currentCategory === 'temperature') {
            formula = this.getTemperatureFormula(inputValue, fromUnit, toUnit);
        } else {
            const fromFactor = this.units[this.currentCategory][fromUnit].factor;
            const toFactor = this.units[this.currentCategory][toUnit].factor;
            formula = `${inputValue} × ${fromFactor} ÷ ${toFactor} = ${result.toFixed(6)}`;
        }

        this.formulaContent.textContent = formula;
    }

    getTemperatureFormula(value, from, to) {
        const formulas = {
            'Celsius_to_Fahrenheit': `(${value} × 9/5) + 32 = ${(value * 9/5 + 32).toFixed(2)}°F`,
            'Fahrenheit_to_Celsius': `(${value} - 32) × 5/9 = ${((value - 32) * 5/9).toFixed(2)}°C`,
            'Celsius_to_Kelvin': `${value} + 273.15 = ${(value + 273.15).toFixed(2)}K`,
            'Kelvin_to_Celsius': `${value} - 273.15 = ${(value - 273.15).toFixed(2)}°C`,
            'Fahrenheit_to_Kelvin': `(${value} - 32) × 5/9 + 273.15 = ${((value - 32) * 5/9 + 273.15).toFixed(2)}K`,
            'Kelvin_to_Fahrenheit': `(${value} - 273.15) × 9/5 + 32 = ${((value - 273.15) * 9/5 + 32).toFixed(2)}°F`
        };

        const key = `${from.replace(' ', '_')}_to_${to.replace(' ', '_')}`;
        return formulas[key] || `${value} ${from} → ${this.toValue.value} ${to}`;
    }

    swapUnits() {
        const tempValue = this.fromValue.value;
        const tempUnit = this.fromUnit.value;

        this.fromValue.value = this.toValue.value;
        this.fromUnit.value = this.toUnit.value;

        this.toValue.value = tempValue;
        this.toUnit.value = tempUnit;

        this.updateUnitInfo();
        this.convert();
    }

    togglePrecision() {
        this.precision = this.precision === 6 ? 'auto' : 6;
        this.precisionBtn.textContent = this.precision === 'auto' ? '🎯' : '🔢';
        this.convert();
    }

    toggleFormula() {
        const isVisible = this.formulaDisplay.style.display !== 'none';
        this.formulaDisplay.style.display = isVisible ? 'none' : 'block';
        this.formulaBtn.textContent = isVisible ? '📝' : '📊';
    }

    addToFavorites() {
        if (!this.fromValue.value || !this.toValue.value) {
            this.showNotification('Please perform a conversion first', 'error');
            return;
        }

        const favorite = {
            id: Date.now(),
            category: this.currentCategory,
            fromValue: parseFloat(this.fromValue.value),
            fromUnit: this.fromUnit.value,
            toValue: parseFloat(this.toValue.value),
            toUnit: this.toUnit.value,
            date: new Date().toISOString()
        };

        this.favorites.unshift(favorite);
        this.saveFavorites();
        this.renderFavorites();
        this.updateHistoryStats();

        this.showNotification('Added to favorites!', 'success');
    }

    loadTemplate(template) {
        const templates = {
            'length-common': { category: 'length', from: 'Meters', to: 'Feet' },
            'weight-common': { category: 'weight', from: 'Kilograms', to: 'Pounds' },
            'temp-common': { category: 'temperature', from: 'Celsius', to: 'Fahrenheit' },
            'volume-common': { category: 'volume', from: 'Liters', to: 'Gallons (US)' }
        };

        const config = templates[template];
        if (config) {
            this.selectCategory(config.category);
            this.fromUnit.value = config.from;
            this.toUnit.value = config.to;
            this.updateUnitInfo();
            this.switchTab('converter');
            this.showNotification('Template loaded!', 'info');
        }
    }

    clearConverter() {
        this.fromValue.value = '';
        this.toValue.value = '';
        this.formulaDisplay.style.display = 'none';
        this.showNotification('Converter cleared', 'info');
    }

    copyResult() {
        if (!this.toValue.value) {
            this.showNotification('No result to copy', 'error');
            return;
        }

        const text = `${this.fromValue.value} ${this.fromUnit.value} = ${this.toValue.value} ${this.toUnit.value}`;
        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('Result copied to clipboard', 'success');
        });
    }

    // Batch processing methods
    updateBatchUnits() {
        const category = this.batchCategory.value;
        const unitKeys = Object.keys(this.units[category]);

        this.batchFromUnit.innerHTML = '';
        this.batchToUnit.innerHTML = '';

        unitKeys.forEach(unit => {
            const option1 = document.createElement('option');
            option1.value = unit;
            option1.textContent = unit;
            this.batchFromUnit.appendChild(option1);

            const option2 = document.createElement('option');
            option2.value = unit;
            option2.textContent = unit;
            this.batchToUnit.appendChild(option2);
        });
    }

    processBatch() {
        const category = this.batchCategory.value;
        const fromUnit = this.batchFromUnit.value;
        const toUnit = this.batchToUnit.value;
        const inputText = this.batchInput.value.trim();

        if (!inputText) {
            this.showNotification('Please enter values to convert', 'error');
            return;
        }

        // Parse input values
        const values = inputText.split(/[\n,]/)
            .map(v => v.trim())
            .filter(v => v && !isNaN(parseFloat(v)))
            .map(v => parseFloat(v));

        if (values.length === 0) {
            this.showNotification('No valid numbers found', 'error');
            return;
        }

        // Perform conversions
        const results = values.map(value => {
            let result;
            if (category === 'temperature') {
                result = this.convertTemperature(value, fromUnit, toUnit);
            } else {
                const fromFactor = this.units[category][fromUnit].factor;
                const toFactor = this.units[category][toUnit].factor;
                const baseValue = value * fromFactor;
                result = baseValue / toFactor;
            }
            return {
                input: value,
                result: result,
                formula: this.getBatchFormula(value, fromUnit, toUnit, result)
            };
        });

        // Display results
        this.displayBatchResults(results, fromUnit, toUnit);

        // Update statistics
        this.updateBatchStats(results);

        this.batchResults.style.display = 'block';
        this.showNotification(`Processed ${results.length} conversions`, 'success');
    }

    displayBatchResults(results, fromUnit, toUnit) {
        this.batchTableBody.innerHTML = '';

        results.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.input} ${this.units[this.batchCategory.value][fromUnit].symbol}</td>
                <td>${this.formatResult(item.result)} ${this.units[this.batchCategory.value][toUnit].symbol}</td>
                <td>${item.formula}</td>
            `;
            this.batchTableBody.appendChild(row);
        });
    }

    getBatchFormula(value, fromUnit, toUnit, result) {
        if (this.batchCategory.value === 'temperature') {
            return this.getTemperatureFormula(value, fromUnit, toUnit);
        }
        return `${value} → ${this.formatResult(result)}`;
    }

    updateBatchStats(results) {
        const values = results.map(r => r.result);
        this.batchCount.textContent = results.length;
        this.batchAverage.textContent = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2);
        this.batchMin.textContent = Math.min(...values).toFixed(2);
        this.batchMax.textContent = Math.max(...values).toFixed(2);
    }

    clearBatch() {
        this.batchInput.value = '';
        this.batchResults.style.display = 'none';
        this.batchTableBody.innerHTML = '';
        this.showNotification('Batch cleared', 'info');
    }

    copyBatchResults() {
        const rows = Array.from(this.batchTableBody.children);
        if (rows.length === 0) {
            this.showNotification('No results to copy', 'error');
            return;
        }

        const text = rows.map(row => {
            const cells = row.children;
            return `${cells[0].textContent}\t${cells[1].textContent}`;
        }).join('\n');

        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('Batch results copied', 'success');
        });
    }

    exportBatchResults() {
        const rows = Array.from(this.batchTableBody.children);
        if (rows.length === 0) {
            this.showNotification('No results to export', 'error');
            return;
        }

        const csv = 'Input,Result,Formula\n' + rows.map(row => {
            const cells = row.children;
            return `"${cells[0].textContent}","${cells[1].textContent}","${cells[2].textContent}"`;
        }).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `batch-conversion-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Batch results exported', 'success');
    }

    // History management
    saveToHistory(fromValue, fromUnit, toUnit, toValue) {
        const entry = {
            id: Date.now(),
            category: this.currentCategory,
            fromValue: fromValue,
            fromUnit: fromUnit,
            toValue: toValue,
            toUnit: toUnit,
            date: new Date().toISOString()
        };

        this.history.unshift(entry);
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
    }

    loadHistory() {
        const saved = localStorage.getItem('unit-converter-history');
        return saved ? JSON.parse(saved) : [];
    }

    saveHistory() {
        localStorage.setItem('unit-converter-history', JSON.stringify(this.history.slice(0, 500)));
    }

    renderHistory() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📈</div>
                    <div class="empty-text">No conversions yet</div>
                    <div class="empty-subtext">Your conversions will appear here</div>
                </div>
            `;
            return;
        }

        this.historyList.innerHTML = '';
        const filteredHistory = this.getFilteredHistory();

        filteredHistory.forEach(entry => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div class="history-item-info">
                    <div class="history-conversion">${entry.fromValue} ${entry.fromUnit} → ${this.formatResult(entry.toValue)} ${entry.toUnit}</div>
                    <div class="history-details">${entry.category} • ${this.formatDate(entry.date)}</div>
                </div>
                <div class="history-actions">
                    <button class="action-btn" onclick="unitConverter.loadFromHistory(${entry.id})" title="Load">📥</button>
                    <button class="action-btn" onclick="unitConverter.deleteHistory(${entry.id})" title="Delete">🗑️</button>
                </div>
            `;
            this.historyList.appendChild(item);
        });
    }

    getFilteredHistory() {
        const filter = this.historyFilter.value;
        const now = new Date();

        switch (filter) {
            case 'today':
                const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                return this.history.filter(entry => new Date(entry.date) >= today);
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return this.history.filter(entry => new Date(entry.date) >= weekAgo);
            case 'month':
                const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
                return this.history.filter(entry => new Date(entry.date) >= monthAgo);
            default:
                return this.history;
        }
    }

    filterHistory() {
        this.renderHistory();
    }

    loadFromHistory(id) {
        const entry = this.history.find(h => h.id === id);
        if (!entry) return;

        this.selectCategory(entry.category);
        this.fromValue.value = entry.fromValue;
        this.fromUnit.value = entry.fromUnit;
        this.toUnit.value = entry.toUnit;
        this.switchTab('converter');
        this.convert();
        this.showNotification('Conversion loaded from history', 'success');
    }

    deleteHistory(id) {
        if (!confirm('Delete this conversion from history?')) return;

        this.history = this.history.filter(entry => entry.id !== id);
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
        this.showNotification('Deleted from history', 'info');
    }

    clearHistory() {
        if (!confirm('Clear all conversion history? This cannot be undone.')) return;

        this.history = [];
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
        this.updateStatusBar();
        this.showNotification('History cleared', 'info');
    }

    // Favorites management
    loadFavorites() {
        const saved = localStorage.getItem('unit-converter-favorites');
        return saved ? JSON.parse(saved) : [];
    }

    saveFavorites() {
        localStorage.setItem('unit-converter-favorites', JSON.stringify(this.favorites.slice(0, 50)));
    }

    renderFavorites() {
        if (this.favorites.length === 0) {
            this.favoritesList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">⭐</div>
                    <div class="empty-text">No favorites yet</div>
                    <div class="empty-subtext">Add conversions to favorites for quick access</div>
                </div>
            `;
            return;
        }

        this.favoritesList.innerHTML = '';

        this.favorites.forEach(fav => {
            const item = document.createElement('div');
            item.className = 'favorite-item';
            item.onclick = () => this.loadFavorite(fav.id);
            item.innerHTML = `
                <div class="favorite-info">
                    <div class="favorite-conversion">${fav.fromValue} ${fav.fromUnit} → ${this.formatResult(fav.toValue)} ${fav.toUnit}</div>
                    <div class="favorite-details">${fav.category} • ${this.formatDate(fav.date)}</div>
                </div>
                <div class="favorite-actions">
                    <button class="action-btn" onclick="event.stopPropagation(); unitConverter.deleteFavorite(${fav.id})" title="Remove">🗑️</button>
                </div>
            `;
            this.favoritesList.appendChild(item);
        });
    }

    loadFavorite(id) {
        const fav = this.favorites.find(f => f.id === id);
        if (!fav) return;

        this.selectCategory(fav.category);
        this.fromValue.value = fav.fromValue;
        this.fromUnit.value = fav.fromUnit;
        this.toUnit.value = fav.toUnit;
        this.switchTab('converter');
        this.convert();
        this.showNotification('Favorite loaded', 'success');
    }

    deleteFavorite(id) {
        if (!confirm('Remove this favorite?')) return;

        this.favorites = this.favorites.filter(fav => fav.id !== id);
        this.saveFavorites();
        this.renderFavorites();
        this.updateHistoryStats();
        this.showNotification('Removed from favorites', 'info');
    }

    // Statistics and status
    updateStatusBar() {
        this.totalConversions.textContent = this.history.length;

        // Find most popular category
        const categories = {};
        this.history.forEach(entry => {
            categories[entry.category] = (categories[entry.category] || 0) + 1;
        });

        const popularCategory = Object.keys(categories).reduce((a, b) =>
            categories[a] > categories[b] ? a : b, 'Length'
        );

        this.popularUnit.textContent = popularCategory.charAt(0).toUpperCase() + popularCategory.slice(1);

        // Last conversion
        const lastEntry = this.history[0];
        this.lastConversion.textContent = lastEntry
            ? this.formatDate(lastEntry.date)
            : 'Never';
    }

    updateHistoryStats() {
        const total = this.history.length;
        const favorites = this.favorites.length;
        const lengthConversions = this.history.filter(entry => entry.category === 'length').length;

        this.historyStats.total.textContent = total;
        this.historyStats.favorites.textContent = favorites;
        this.historyStats.length.textContent = lengthConversions;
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

    handleKeyboard(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'Enter':
                    e.preventDefault();
                    this.convert();
                    break;
                case 's':
                    e.preventDefault();
                    this.swapUnits();
                    break;
            }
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

// Notification styles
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

// Initialize Unit Converter when DOM is loaded
let unitConverter;
document.addEventListener('DOMContentLoaded', () => {
    unitConverter = new UnitConverter();
});