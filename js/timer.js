// Timer Premium JavaScript
class TimerManager {
    constructor() {
        this.activeTimers = [];
        this.history = this.loadHistory();
        this.customPresets = this.loadCustomPresets();
        this.settings = this.loadSettings();
        this.currentTab = 'timers';
        this.currentTimerType = 'countdown';
        this.initializeElements();
        this.setupEventListeners();
        this.updateStatusBar();
        this.renderPresets();
        this.renderHistory();
        this.updateHistoryStats();
        this.applySettings();
        this.requestNotificationPermission();
    }

    initializeElements() {
        // Tab elements
        this.tabs = document.querySelectorAll('.timer-tabs .tab-btn');
        this.tabContents = document.querySelectorAll('.tab-content');

        // Status bar
        this.activeTimersCount = document.getElementById('active-timers');
        this.totalSessions = document.getElementById('total-sessions');
        this.timeSaved = document.getElementById('time-saved');

        // Timer type selector
        this.typeBtns = document.querySelectorAll('.type-btn');

        // Countdown elements
        this.hoursInput = document.getElementById('hours');
        this.minutesInput = document.getElementById('minutes');
        this.secondsInput = document.getElementById('seconds');
        this.countdownDisplay = document.getElementById('countdown-display');
        this.startCountdownBtn = document.getElementById('start-countdown');
        this.pauseCountdownBtn = document.getElementById('pause-countdown');
        this.resetCountdownBtn = document.getElementById('reset-countdown');
        this.addCountdownBtn = document.getElementById('add-countdown');
        this.clearAllCountdownBtn = document.getElementById('clear-all-countdown');

        // Countdown options
        this.repeatCountdown = document.getElementById('repeat-countdown');
        this.soundCountdown = document.getElementById('sound-countdown');
        this.notificationCountdown = document.getElementById('notification-countdown');
        this.saveCountdown = document.getElementById('save-countdown');

        // Stopwatch elements
        this.stopwatchDisplay = document.getElementById('stopwatch-display');
        this.startStopwatchBtn = document.getElementById('start-stopwatch');
        this.pauseStopwatchBtn = document.getElementById('pause-stopwatch');
        this.resetStopwatchBtn = document.getElementById('reset-stopwatch');
        this.lapStopwatchBtn = document.getElementById('lap-stopwatch');
        this.fullscreenStopwatchBtn = document.getElementById('fullscreen-stopwatch');
        this.exportLapsBtn = document.getElementById('export-laps');
        this.lapsContainer = document.getElementById('laps-container');
        this.lapsCount = document.getElementById('laps-count');

        // Interval elements
        this.workMinutes = document.getElementById('work-minutes');
        this.workSeconds = document.getElementById('work-seconds');
        this.breakMinutes = document.getElementById('break-minutes');
        this.breakSeconds = document.getElementById('break-seconds');
        this.roundsInput = document.getElementById('rounds');
        this.intervalDisplay = document.getElementById('interval-display');
        this.startIntervalBtn = document.getElementById('start-interval');
        this.pauseIntervalBtn = document.getElementById('pause-interval');
        this.resetIntervalBtn = document.getElementById('reset-interval');
        this.addIntervalBtn = document.getElementById('add-interval');
        this.clearIntervalsBtn = document.getElementById('clear-intervals');

        // Active timers
        this.activeTimersList = document.getElementById('active-timers-list');
        this.timersCount = document.getElementById('timers-count');

        // Presets
        this.addPresetBtn = document.getElementById('add-preset');
        this.customPresetsList = document.getElementById('custom-presets-list');

        // History
        this.historyFilter = document.getElementById('history-filter');
        this.exportHistoryBtn = document.getElementById('export-history');
        this.clearHistoryBtn = document.getElementById('clear-history');
        this.historyList = document.querySelector('.history-list');
        this.historyStats = {
            total: document.getElementById('total-sessions-stat'),
            time: document.getElementById('total-time-stat'),
            longest: document.getElementById('longest-session-stat'),
            average: document.getElementById('avg-session-stat')
        };

        // Settings
        this.settingsElements = {
            autoSave: document.getElementById('auto-save'),
            showNotifications: document.getElementById('show-notifications'),
            playSounds: document.getElementById('play-sounds'),
            confirmReset: document.getElementById('confirm-reset'),
            keepScreenOn: document.getElementById('keep-screen-on'),
            theme: document.getElementById('theme-select'),
            fontSize: document.getElementById('font-size-select'),
            exportData: document.getElementById('export-data'),
            clearAllData: document.getElementById('clear-all-data'),
            resetSettings: document.getElementById('reset-settings')
        };

        // Timer state
        this.countdownState = {
            time: 0,
            isRunning: false,
            isPaused: false,
            interval: null,
            repeat: false
        };

        this.stopwatchState = {
            time: 0,
            isRunning: false,
            isPaused: false,
            interval: null,
            laps: []
        };

        this.intervalState = {
            workTime: 0,
            breakTime: 0,
            rounds: 4,
            currentRound: 0,
            isWorkPhase: true,
            time: 0,
            isRunning: false,
            isPaused: false,
            interval: null
        };
    }

    setupEventListeners() {
        // Tab switching
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });

        // Timer type switching
        this.typeBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchTimerType(btn.dataset.type));
        });

        // Countdown events
        this.startCountdownBtn.addEventListener('click', () => this.startCountdown());
        this.pauseCountdownBtn.addEventListener('click', () => this.pauseCountdown());
        this.resetCountdownBtn.addEventListener('click', () => this.resetCountdown());
        this.addCountdownBtn.addEventListener('click', () => this.addCountdownTimer());
        this.clearAllCountdownBtn.addEventListener('click', () => this.clearAllCountdownTimers());

        // Input validation
        [this.hoursInput, this.minutesInput, this.secondsInput].forEach(input => {
            input.addEventListener('input', () => this.validateTimeInput(input));
            input.addEventListener('blur', () => this.formatTimeInput(input));
        });

        // Stopwatch events
        this.startStopwatchBtn.addEventListener('click', () => this.startStopwatch());
        this.pauseStopwatchBtn.addEventListener('click', () => this.pauseStopwatch());
        this.resetStopwatchBtn.addEventListener('click', () => this.resetStopwatch());
        this.lapStopwatchBtn.addEventListener('click', () => this.addLap());
        this.fullscreenStopwatchBtn.addEventListener('click', () => this.toggleFullscreen());
        this.exportLapsBtn.addEventListener('click', () => this.exportLaps());

        // Interval events
        this.startIntervalBtn.addEventListener('click', () => this.startInterval());
        this.pauseIntervalBtn.addEventListener('click', () => this.pauseInterval());
        this.resetIntervalBtn.addEventListener('click', () => this.resetInterval());
        this.addIntervalBtn.addEventListener('click', () => this.addIntervalTimer());
        this.clearIntervalsBtn.addEventListener('click', () => this.clearAllIntervalTimers());

        // Interval inputs
        [this.workMinutes, this.workSeconds, this.breakMinutes, this.breakSeconds].forEach(input => {
            input.addEventListener('input', () => this.validateTimeInput(input, 59));
        });

        this.roundsInput.addEventListener('input', () => this.validateRoundsInput());

        // Preset events
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('preset-btn')) {
                this.startPresetTimer(e.target.dataset.time);
            }
        });
        this.addPresetBtn.addEventListener('click', () => this.addCustomPreset());

        // History events
        this.historyFilter.addEventListener('change', () => this.filterHistory());
        this.exportHistoryBtn.addEventListener('click', () => this.exportHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Settings events
        Object.keys(this.settingsElements).forEach(key => {
            const element = this.settingsElements[key];
            if (element.type === 'checkbox') {
                element.addEventListener('change', () => this.updateSetting(key, element.checked));
            } else if (element.tagName === 'SELECT') {
                element.addEventListener('change', () => this.updateSetting(key, element.value));
            } else if (element.tagName === 'BUTTON') {
                element.addEventListener('click', () => this.handleSettingAction(key));
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Prevent screen sleep if enabled
        if ('wakeLock' in navigator && this.settings.keepScreenOn) {
            this.requestWakeLock();
        }
    }

    switchTab(tabName) {
        this.currentTab = tabName;

        // Update tab buttons
        this.tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        // Update tab content
        this.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-content`);
        });
    }

    switchTimerType(type) {
        this.currentTimerType = type;

        // Update type buttons
        this.typeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === type);
        });

        // Update timer sections
        document.querySelectorAll('.timer-section').forEach(section => {
            section.classList.toggle('active', section.classList.contains(`${type}-timer`));
        });

        // Stop any running timers
        this.stopAllTimers();
    }

    // Countdown Timer Methods
    validateTimeInput(input, max = 59) {
        let value = parseInt(input.value) || 0;
        if (input.id === 'hours' && value > 99) value = 99;
        else if (value > max) value = max;
        else if (value < 0) value = 0;
        input.value = value;
    }

    formatTimeInput(input) {
        const value = parseInt(input.value) || 0;
        input.value = value.toString().padStart(2, '0');
    }

    startCountdown() {
        const hours = parseInt(this.hoursInput.value) || 0;
        const minutes = parseInt(this.minutesInput.value) || 0;
        const seconds = parseInt(this.secondsInput.value) || 0;

        const totalSeconds = hours * 3600 + minutes * 60 + seconds;

        if (totalSeconds <= 0) {
            this.showNotification('Please set a valid time', 'error');
            return;
        }

        this.countdownState.time = totalSeconds;
        this.countdownState.isRunning = true;
        this.countdownState.isPaused = false;
        this.countdownState.repeat = this.repeatCountdown.checked;

        this.updateCountdownDisplay();
        this.updateCountdownControls();

        this.countdownState.interval = setInterval(() => {
            this.countdownState.time--;
            this.updateCountdownDisplay();

            if (this.countdownState.time <= 0) {
                this.onCountdownComplete();
            }
        }, 1000);

        this.showNotification('Countdown started', 'success');
    }

    pauseCountdown() {
        clearInterval(this.countdownState.interval);
        this.countdownState.isRunning = false;
        this.countdownState.isPaused = true;
        this.updateCountdownControls();
        this.showNotification('Countdown paused', 'info');
    }

    resetCountdown() {
        if (this.settings.confirmReset && !confirm('Reset countdown timer?')) return;

        clearInterval(this.countdownState.interval);
        this.countdownState.time = 0;
        this.countdownState.isRunning = false;
        this.countdownState.isPaused = false;
        this.updateCountdownDisplay();
        this.updateCountdownControls();

        // Reset inputs
        this.hoursInput.value = '';
        this.minutesInput.value = '';
        this.secondsInput.value = '';

        this.showNotification('Countdown reset', 'info');
    }

    updateCountdownDisplay() {
        const hours = Math.floor(this.countdownState.time / 3600);
        const minutes = Math.floor((this.countdownState.time % 3600) / 60);
        const seconds = this.countdownState.time % 60;

        const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        if (this.countdownDisplay) {
            const timeElement = this.countdownDisplay.querySelector('.display-time');
            const labelElement = this.countdownDisplay.querySelector('.display-label');

            if (timeElement) timeElement.textContent = timeString;
            if (labelElement) {
                if (this.countdownState.isRunning) {
                    labelElement.textContent = this.countdownState.isPaused ? 'Paused' : 'Running';
                } else {
                    labelElement.textContent = this.countdownState.time > 0 ? 'Ready to start' : 'Set your time';
                }
            }
        }
    }

    updateCountdownControls() {
        const isRunning = this.countdownState.isRunning;
        const isPaused = this.countdownState.isPaused;

        this.startCountdownBtn.disabled = isRunning && !isPaused;
        this.pauseCountdownBtn.disabled = !isRunning || isPaused;
        this.resetCountdownBtn.disabled = false;
    }

    onCountdownComplete() {
        clearInterval(this.countdownState.interval);
        this.countdownState.isRunning = false;

        // Play sound if enabled
        if (this.settings.playSounds && this.soundCountdown.checked) {
            this.playAlarm();
        }

        // Show notification if enabled
        if (this.settings.showNotifications && this.notificationCountdown.checked) {
            this.showBrowserNotification('Timer Complete!', 'Your countdown timer has finished.');
        }

        // Save to history if enabled
        if (this.saveCountdown.checked) {
            this.saveToHistory('countdown', this.countdownState.time, new Date());
        }

        // Handle repeat
        if (this.countdownState.repeat) {
            // Reset to original time
            const hours = parseInt(this.hoursInput.value) || 0;
            const minutes = parseInt(this.minutesInput.value) || 0;
            const seconds = parseInt(this.secondsInput.value) || 0;
            this.countdownState.time = hours * 3600 + minutes * 60 + seconds;
            this.startCountdown();
        } else {
            this.updateCountdownControls();
            this.showNotification('Countdown complete!', 'success');
        }
    }

    addCountdownTimer() {
        const hours = parseInt(this.hoursInput.value) || 0;
        const minutes = parseInt(this.minutesInput.value) || 0;
        const seconds = parseInt(this.secondsInput.value) || 0;

        const totalSeconds = hours * 3600 + minutes * 60 + seconds;

        if (totalSeconds <= 0) {
            this.showNotification('Please set a valid time', 'error');
            return;
        }

        const timer = {
            id: Date.now(),
            type: 'countdown',
            name: `Countdown ${this.activeTimers.length + 1}`,
            totalTime: totalSeconds,
            remainingTime: totalSeconds,
            isRunning: false,
            isPaused: false,
            repeat: this.repeatCountdown.checked,
            sound: this.soundCountdown.checked,
            notification: this.notificationCountdown.checked,
            save: this.saveCountdown.checked,
            created: new Date()
        };

        this.activeTimers.push(timer);
        this.renderActiveTimers();
        this.updateStatusBar();
        this.showNotification('Timer added to active list', 'success');
    }

    clearAllCountdownTimers() {
        if (this.activeTimers.length === 0) return;

        if (!confirm(`Clear all ${this.activeTimers.length} active timers?`)) return;

        this.activeTimers.forEach(timer => {
            if (timer.interval) clearInterval(timer.interval);
        });

        this.activeTimers = [];
        this.renderActiveTimers();
        this.updateStatusBar();
        this.showNotification('All timers cleared', 'info');
    }

    // Stopwatch Methods
    startStopwatch() {
        this.stopwatchState.isRunning = true;
        this.stopwatchState.isPaused = false;

        this.stopwatchState.interval = setInterval(() => {
            this.stopwatchState.time += 10; // Increment by 10ms
            this.updateStopwatchDisplay();
        }, 10);

        this.updateStopwatchControls();
        this.showNotification('Stopwatch started', 'success');
    }

    pauseStopwatch() {
        clearInterval(this.stopwatchState.interval);
        this.stopwatchState.isRunning = false;
        this.stopwatchState.isPaused = true;
        this.updateStopwatchControls();
        this.showNotification('Stopwatch paused', 'info');
    }

    resetStopwatch() {
        if (this.settings.confirmReset && this.stopwatchState.laps.length > 0 && !confirm('Reset stopwatch and clear all laps?')) return;

        clearInterval(this.stopwatchState.interval);
        this.stopwatchState.time = 0;
        this.stopwatchState.isRunning = false;
        this.stopwatchState.isPaused = false;
        this.stopwatchState.laps = [];

        this.updateStopwatchDisplay();
        this.updateStopwatchControls();
        this.renderLaps();

        this.showNotification('Stopwatch reset', 'info');
    }

    updateStopwatchDisplay() {
        const minutes = Math.floor(this.stopwatchState.time / 60000);
        const seconds = Math.floor((this.stopwatchState.time % 60000) / 1000);
        const milliseconds = Math.floor((this.stopwatchState.time % 1000) / 10);

        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;

        if (this.stopwatchDisplay) {
            const timeElement = this.stopwatchDisplay.querySelector('.display-time');
            const labelElement = this.stopwatchDisplay.querySelector('.display-label');

            if (timeElement) timeElement.textContent = timeString;
            if (labelElement) {
                if (this.stopwatchState.isRunning) {
                    labelElement.textContent = this.stopwatchState.isPaused ? 'Paused' : 'Running';
                } else {
                    labelElement.textContent = 'Ready to start';
                }
            }
        }
    }

    updateStopwatchControls() {
        const isRunning = this.stopwatchState.isRunning;
        const isPaused = this.stopwatchState.isPaused;

        this.startStopwatchBtn.disabled = isRunning && !isPaused;
        this.pauseStopwatchBtn.disabled = !isRunning || isPaused;
        this.resetStopwatchBtn.disabled = false;
        this.lapStopwatchBtn.disabled = !isRunning || isPaused;
    }

    addLap() {
        if (!this.stopwatchState.isRunning || this.stopwatchState.isPaused) return;

        const lapTime = this.stopwatchState.time;
        const lapNumber = this.stopwatchState.laps.length + 1;

        const lap = {
            number: lapNumber,
            time: lapTime,
            split: lapNumber > 1 ? lapTime - this.stopwatchState.laps[lapNumber - 2].time : lapTime,
            timestamp: new Date()
        };

        this.stopwatchState.laps.push(lap);
        this.renderLaps();
        this.showNotification(`Lap ${lapNumber} recorded`, 'info');
    }

    renderLaps() {
        if (!this.lapsContainer) return;

        if (this.stopwatchState.laps.length === 0) {
            this.lapsContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🏷️</div>
                    <div class="empty-text">No laps recorded</div>
                    <div class="empty-subtext">Start the stopwatch and click Lap to record times</div>
                </div>
            `;
        } else {
            this.lapsContainer.innerHTML = '';

            this.stopwatchState.laps.forEach(lap => {
                const lapElement = document.createElement('div');
                lapElement.className = 'lap-item';
                lapElement.innerHTML = `
                    <div class="lap-info">
                        <span class="lap-number">Lap ${lap.number}</span>
                        <span class="lap-time">${this.formatTime(lap.time)}</span>
                        <span class="lap-split">+${this.formatTime(lap.split)}</span>
                    </div>
                    <button class="action-btn" onclick="timerManager.deleteLap(${lap.number - 1})" title="Delete Lap">🗑️</button>
                `;
                this.lapsContainer.appendChild(lapElement);
            });
        }

        this.lapsCount.textContent = `${this.stopwatchState.laps.length} laps`;
    }

    deleteLap(index) {
        if (confirm('Delete this lap?')) {
            this.stopwatchState.laps.splice(index, 1);
            // Renumber remaining laps
            this.stopwatchState.laps.forEach((lap, i) => lap.number = i + 1);
            this.renderLaps();
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.stopwatchDisplay.requestFullscreen().catch(err => {
                console.log('Error attempting to enable full-screen mode:', err.message);
            });
        } else {
            document.exitFullscreen();
        }
    }

    exportLaps() {
        if (this.stopwatchState.laps.length === 0) {
            this.showNotification('No laps to export', 'error');
            return;
        }

        const csv = 'Lap,Time,Split\n' +
            this.stopwatchState.laps.map(lap =>
                `${lap.number},${this.formatTime(lap.time)},${this.formatTime(lap.split)}`
            ).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stopwatch-laps-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Laps exported', 'success');
    }

    // Interval Timer Methods
    validateRoundsInput() {
        let value = parseInt(this.roundsInput.value) || 4;
        if (value > 50) value = 50;
        else if (value < 1) value = 1;
        this.roundsInput.value = value;
    }

    startInterval() {
        const workMin = parseInt(this.workMinutes.value) || 25;
        const workSec = parseInt(this.workSeconds.value) || 0;
        const breakMin = parseInt(this.breakMinutes.value) || 5;
        const breakSec = parseInt(this.breakSeconds.value) || 0;
        const rounds = parseInt(this.roundsInput.value) || 4;

        this.intervalState.workTime = workMin * 60 + workSec;
        this.intervalState.breakTime = breakMin * 60 + breakSec;
        this.intervalState.rounds = rounds;
        this.intervalState.currentRound = 1;
        this.intervalState.isWorkPhase = true;
        this.intervalState.time = this.intervalState.workTime;
        this.intervalState.isRunning = true;
        this.intervalState.isPaused = false;

        this.updateIntervalDisplay();
        this.updateIntervalControls();

        this.intervalState.interval = setInterval(() => {
            this.intervalState.time--;
            this.updateIntervalDisplay();

            if (this.intervalState.time <= 0) {
                this.onIntervalPhaseComplete();
            }
        }, 1000);

        this.showNotification('Interval timer started', 'success');
    }

    pauseInterval() {
        clearInterval(this.intervalState.interval);
        this.intervalState.isRunning = false;
        this.intervalState.isPaused = true;
        this.updateIntervalControls();
        this.showNotification('Interval timer paused', 'info');
    }

    resetInterval() {
        if (this.settings.confirmReset && !confirm('Reset interval timer?')) return;

        clearInterval(this.intervalState.interval);
        this.intervalState.isRunning = false;
        this.intervalState.isPaused = false;
        this.intervalState.currentRound = 0;
        this.intervalState.time = 0;

        this.updateIntervalDisplay();
        this.updateIntervalControls();
        this.showNotification('Interval timer reset', 'info');
    }

    updateIntervalDisplay() {
        const minutes = Math.floor(this.intervalState.time / 60);
        const seconds = this.intervalState.time % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        if (this.intervalDisplay) {
            const statusElement = this.intervalDisplay.querySelector('.interval-status');
            const timeElement = this.intervalDisplay.querySelector('.interval-time');
            const roundElement = this.intervalDisplay.querySelector('.interval-round');

            if (statusElement) {
                if (!this.intervalState.isRunning) {
                    statusElement.textContent = 'Ready to start';
                } else if (this.intervalState.isPaused) {
                    statusElement.textContent = 'Paused';
                } else {
                    statusElement.textContent = this.intervalState.isWorkPhase ? 'Work Time' : 'Break Time';
                }
            }

            if (timeElement) timeElement.textContent = timeString;
            if (roundElement) {
                roundElement.textContent = this.intervalState.currentRound > 0
                    ? `Round ${this.intervalState.currentRound} of ${this.intervalState.rounds}`
                    : 'Round 0 of 0';
            }
        }
    }

    updateIntervalControls() {
        const isRunning = this.intervalState.isRunning;
        const isPaused = this.intervalState.isPaused;

        this.startIntervalBtn.disabled = isRunning && !isPaused;
        this.pauseIntervalBtn.disabled = !isRunning || isPaused;
        this.resetIntervalBtn.disabled = false;
    }

    onIntervalPhaseComplete() {
        if (this.intervalState.isWorkPhase) {
            // Work phase complete, start break
            this.intervalState.isWorkPhase = false;
            this.intervalState.time = this.intervalState.breakTime;

            if (this.settings.playSounds) this.playAlarm();
            if (this.settings.showNotifications) {
                this.showBrowserNotification('Work Complete!', 'Time for a break.');
            }
        } else {
            // Break complete, check if more rounds
            if (this.intervalState.currentRound < this.intervalState.rounds) {
                this.intervalState.currentRound++;
                this.intervalState.isWorkPhase = true;
                this.intervalState.time = this.intervalState.workTime;

                if (this.settings.playSounds) this.playNotification();
                if (this.settings.showNotifications) {
                    this.showBrowserNotification('Break Complete!', `Round ${this.intervalState.currentRound} starting.`);
                }
            } else {
                // All rounds complete
                clearInterval(this.intervalState.interval);
                this.intervalState.isRunning = false;

                if (this.settings.playSounds) this.playCompletion();
                if (this.settings.showNotifications) {
                    this.showBrowserNotification('All Rounds Complete!', 'Great job finishing your intervals!');
                }

                this.saveToHistory('interval', this.intervalState.rounds * (this.intervalState.workTime + this.intervalState.breakTime), new Date());
                this.showNotification('All intervals complete!', 'success');
                return;
            }
        }

        this.updateIntervalDisplay();
    }

    addIntervalTimer() {
        const workMin = parseInt(this.workMinutes.value) || 25;
        const workSec = parseInt(this.workSeconds.value) || 0;
        const breakMin = parseInt(this.breakMinutes.value) || 5;
        const breakSec = parseInt(this.breakSeconds.value) || 0;
        const rounds = parseInt(this.roundsInput.value) || 4;

        const timer = {
            id: Date.now(),
            type: 'interval',
            name: `Interval ${this.activeTimers.length + 1}`,
            workTime: workMin * 60 + workSec,
            breakTime: breakMin * 60 + breakSec,
            rounds: rounds,
            currentRound: 0,
            isWorkPhase: true,
            time: 0,
            isRunning: false,
            isPaused: false,
            created: new Date()
        };

        this.activeTimers.push(timer);
        this.renderActiveTimers();
        this.updateStatusBar();
        this.showNotification('Interval timer added', 'success');
    }

    clearAllIntervalTimers() {
        this.clearAllCountdownTimers(); // Same logic
    }

    // Active Timers Management
    renderActiveTimers() {
        if (!this.activeTimersList) return;

        if (this.activeTimers.length === 0) {
            this.activeTimersList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">⏰</div>
                    <div class="empty-text">No active timers</div>
                    <div class="empty-subtext">Add timers to see them here</div>
                </div>
            `;
        } else {
            this.activeTimersList.innerHTML = '';

            this.activeTimers.forEach(timer => {
                const timerElement = document.createElement('div');
                timerElement.className = 'active-timer-item';
                timerElement.innerHTML = `
                    <div class="timer-info">
                        <div class="timer-name">${timer.name}</div>
                        <div class="timer-details">${this.getTimerDetails(timer)}</div>
                    </div>
                    <div class="timer-controls">
                        <button class="action-btn" onclick="timerManager.startActiveTimer(${timer.id})" title="Start">▶️</button>
                        <button class="action-btn" onclick="timerManager.pauseActiveTimer(${timer.id})" title="Pause">⏸️</button>
                        <button class="action-btn" onclick="timerManager.deleteActiveTimer(${timer.id})" title="Delete">🗑️</button>
                    </div>
                `;
                this.activeTimersList.appendChild(timerElement);
            });
        }

        this.timersCount.textContent = `${this.activeTimers.length} active`;
    }

    getTimerDetails(timer) {
        switch (timer.type) {
            case 'countdown':
                return `${this.formatTime(timer.remainingTime)} • ${timer.repeat ? 'Repeats' : 'Once'}`;
            case 'interval':
                return `${timer.rounds} rounds • Work: ${this.formatTime(timer.workTime)} • Break: ${this.formatTime(timer.breakTime)}`;
            default:
                return 'Unknown timer type';
        }
    }

    startActiveTimer(id) {
        const timer = this.activeTimers.find(t => t.id === id);
        if (!timer) return;

        // Implementation for starting active timers
        this.showNotification(`${timer.name} started`, 'success');
    }

    pauseActiveTimer(id) {
        const timer = this.activeTimers.find(t => t.id === id);
        if (!timer) return;

        this.showNotification(`${timer.name} paused`, 'info');
    }

    deleteActiveTimer(id) {
        const index = this.activeTimers.findIndex(t => t.id === id);
        if (index === -1) return;

        const timer = this.activeTimers[index];
        if (timer.interval) clearInterval(timer.interval);

        this.activeTimers.splice(index, 1);
        this.renderActiveTimers();
        this.updateStatusBar();
        this.showNotification(`${timer.name} deleted`, 'info');
    }

    // Preset Management
    startPresetTimer(seconds) {
        // Switch to timers tab and set the time
        this.switchTab('timers');
        this.switchTimerType('countdown');

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;

        this.hoursInput.value = hours.toString().padStart(2, '0');
        this.minutesInput.value = minutes.toString().padStart(2, '0');
        this.secondsInput.value = remainingSeconds.toString().padStart(2, '0');

        this.startCountdown();
    }

    addCustomPreset() {
        const name = prompt('Enter preset name:');
        if (!name) return;

        const hours = parseInt(prompt('Enter hours (0-99):')) || 0;
        const minutes = parseInt(prompt('Enter minutes (0-59):')) || 0;
        const seconds = parseInt(prompt('Enter seconds (0-59):')) || 0;

        const totalSeconds = hours * 3600 + minutes * 60 + seconds;
        if (totalSeconds <= 0) {
            this.showNotification('Invalid time for preset', 'error');
            return;
        }

        const preset = {
            id: Date.now(),
            name: name,
            time: totalSeconds,
            created: new Date()
        };

        this.customPresets.push(preset);
        this.saveCustomPresets();
        this.renderPresets();
        this.showNotification('Custom preset added', 'success');
    }

    renderPresets() {
        if (!this.customPresetsList) return;

        if (this.customPresets.length === 0) {
            this.customPresetsList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">⭐</div>
                    <div class="empty-text">No custom presets</div>
                    <div class="empty-subtext">Create your own timer presets</div>
                </div>
            `;
        } else {
            this.customPresetsList.innerHTML = '';

            this.customPresets.forEach(preset => {
                const presetElement = document.createElement('div');
                presetElement.className = 'custom-preset-item';
                presetElement.innerHTML = `
                    <div class="preset-info">
                        <div class="preset-name">${preset.name}</div>
                        <div class="preset-time">${this.formatTime(preset.time)}</div>
                    </div>
                    <div class="preset-actions">
                        <button class="action-btn" onclick="timerManager.startCustomPreset(${preset.id})" title="Start">▶️</button>
                        <button class="action-btn" onclick="timerManager.deleteCustomPreset(${preset.id})" title="Delete">🗑️</button>
                    </div>
                `;
                this.customPresetsList.appendChild(presetElement);
            });
        }
    }

    startCustomPreset(id) {
        const preset = this.customPresets.find(p => p.id === id);
        if (!preset) return;

        this.startPresetTimer(preset.time);
    }

    deleteCustomPreset(id) {
        const index = this.customPresets.findIndex(p => p.id === id);
        if (index === -1) return;

        if (confirm('Delete this custom preset?')) {
            this.customPresets.splice(index, 1);
            this.saveCustomPresets();
            this.renderPresets();
            this.showNotification('Preset deleted', 'info');
        }
    }

    // History Management
    saveToHistory(type, duration, date) {
        const entry = {
            id: Date.now(),
            type: type,
            duration: duration,
            date: date.toISOString(),
            completed: true
        };

        this.history.push(entry);
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
        this.updateStatusBar();
    }

    renderHistory() {
        if (!this.historyList) return;

        const filteredHistory = this.getFilteredHistory();

        if (filteredHistory.length === 0) {
            this.historyList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📊</div>
                    <div class="empty-text">No timer history</div>
                    <div class="empty-subtext">Your completed timers will appear here</div>
                </div>
            `;
        } else {
            this.historyList.innerHTML = '';

            filteredHistory.forEach(entry => {
                const historyElement = document.createElement('div');
                historyElement.className = 'history-item';
                historyElement.innerHTML = `
                    <div class="history-info">
                        <div class="history-type">${this.capitalizeFirst(entry.type)}</div>
                        <div class="history-duration">${this.formatTime(entry.duration)}</div>
                        <div class="history-date">${this.formatDate(entry.date)}</div>
                    </div>
                    <div class="history-actions">
                        <button class="action-btn" onclick="timerManager.repeatHistory(${entry.id})" title="Repeat">🔄</button>
                        <button class="action-btn" onclick="timerManager.deleteHistory(${entry.id})" title="Delete">🗑️</button>
                    </div>
                `;
                this.historyList.appendChild(historyElement);
            });
        }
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

    repeatHistory(id) {
        const entry = this.history.find(h => h.id === id);
        if (!entry) return;

        this.switchTab('timers');

        if (entry.type === 'countdown') {
            this.switchTimerType('countdown');
            const hours = Math.floor(entry.duration / 3600);
            const minutes = Math.floor((entry.duration % 3600) / 60);
            const seconds = entry.duration % 60;

            this.hoursInput.value = hours.toString().padStart(2, '0');
            this.minutesInput.value = minutes.toString().padStart(2, '0');
            this.secondsInput.value = seconds.toString().padStart(2, '0');
        }

        this.showNotification('Timer loaded from history', 'success');
    }

    deleteHistory(id) {
        const index = this.history.findIndex(h => h.id === id);
        if (index === -1) return;

        if (confirm('Delete this history entry?')) {
            this.history.splice(index, 1);
            this.saveHistory();
            this.renderHistory();
            this.updateHistoryStats();
            this.updateStatusBar();
            this.showNotification('History entry deleted', 'info');
        }
    }

    clearHistory() {
        if (this.history.length === 0) return;

        if (!confirm(`Clear all ${this.history.length} history entries? This cannot be undone.`)) return;

        this.history = [];
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
        this.updateStatusBar();
        this.showNotification('History cleared', 'info');
    }

    exportHistory() {
        if (this.history.length === 0) {
            this.showNotification('No history to export', 'error');
            return;
        }

        const csv = 'Type,Duration,Date\n' +
            this.history.map(entry =>
                `${entry.type},${this.formatTime(entry.duration)},${new Date(entry.date).toLocaleString()}`
            ).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `timer-history-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('History exported', 'success');
    }

    updateHistoryStats() {
        const totalSessions = this.history.length;
        const totalTime = this.history.reduce((sum, entry) => sum + entry.duration, 0);
        const longestSession = this.history.length > 0 ? Math.max(...this.history.map(entry => entry.duration)) : 0;
        const avgSession = totalSessions > 0 ? Math.round(totalTime / totalSessions) : 0;

        this.historyStats.total.textContent = totalSessions;
        this.historyStats.time.textContent = this.formatDuration(totalTime);
        this.historyStats.longest.textContent = this.formatTime(longestSession);
        this.historyStats.average.textContent = this.formatTime(avgSession);
    }

    // Settings Management
    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        this.applySettings();
        this.showNotification('Setting updated', 'success');
    }

    handleSettingAction(key) {
        switch (key) {
            case 'exportData':
                this.exportAllData();
                break;
            case 'clearAllData':
                this.clearAllData();
                break;
            case 'resetSettings':
                this.resetSettings();
                break;
        }
    }

    applySettings() {
        // Apply theme
        document.documentElement.setAttribute('data-theme', this.settings.theme);

        // Apply font size
        document.documentElement.setAttribute('data-font-size', this.settings.fontSize);

        // Update checkboxes
        Object.keys(this.settingsElements).forEach(key => {
            const element = this.settingsElements[key];
            if (element.type === 'checkbox') {
                element.checked = this.settings[key];
            } else if (element.tagName === 'SELECT') {
                element.value = this.settings[key];
            }
        });
    }

    exportAllData() {
        const data = {
            history: this.history,
            customPresets: this.customPresets,
            settings: this.settings,
            exportDate: new Date().toISOString()
        };

        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `timer-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('All data exported', 'success');
    }

    clearAllData() {
        if (!confirm('Clear ALL data? This includes history, presets, and settings. This cannot be undone!')) return;

        this.history = [];
        this.customPresets = [];
        this.settings = this.getDefaultSettings();

        this.saveHistory();
        this.saveCustomPresets();
        this.saveSettings();

        this.renderHistory();
        this.renderPresets();
        this.updateHistoryStats();
        this.updateStatusBar();
        this.applySettings();

        this.showNotification('All data cleared', 'warning');
    }

    resetSettings() {
        if (!confirm('Reset all settings to defaults?')) return;

        this.settings = this.getDefaultSettings();
        this.saveSettings();
        this.applySettings();
        this.showNotification('Settings reset to defaults', 'info');
    }

    getDefaultSettings() {
        return {
            autoSave: true,
            showNotifications: true,
            playSounds: true,
            confirmReset: false,
            keepScreenOn: false,
            theme: 'dark',
            fontSize: 'medium'
        };
    }

    // Utility Methods
    formatTime(milliseconds) {
        if (milliseconds >= 1000) {
            const totalSeconds = Math.floor(milliseconds / 1000);
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            if (hours > 0) {
                return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            } else {
                return `${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
        } else {
            const seconds = Math.floor(milliseconds / 1000);
            const ms = Math.floor((milliseconds % 1000) / 10);
            return `${seconds}.${ms.toString().padStart(2, '0')}`;
        }
    }

    formatDuration(totalSeconds) {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        return `${hours}h ${minutes}m`;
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

    capitalizeFirst(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    stopAllTimers() {
        // Stop countdown
        clearInterval(this.countdownState.interval);
        this.countdownState.isRunning = false;

        // Stop stopwatch
        clearInterval(this.stopwatchState.interval);
        this.stopwatchState.isRunning = false;

        // Stop interval
        clearInterval(this.intervalState.interval);
        this.intervalState.isRunning = false;

        // Stop active timers
        this.activeTimers.forEach(timer => {
            if (timer.interval) clearInterval(timer.interval);
            timer.isRunning = false;
        });
    }

    handleKeyboard(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'Enter':
                    e.preventDefault();
                    if (this.currentTimerType === 'countdown' && !this.countdownState.isRunning) {
                        this.startCountdown();
                    } else if (this.currentTimerType === 'stopwatch' && !this.stopwatchState.isRunning) {
                        this.startStopwatch();
                    } else if (this.currentTimerType === 'interval' && !this.intervalState.isRunning) {
                        this.startInterval();
                    }
                    break;
                case ' ':
                    e.preventDefault();
                    if (this.currentTimerType === 'countdown' && this.countdownState.isRunning) {
                        this.pauseCountdown();
                    } else if (this.currentTimerType === 'stopwatch' && this.stopwatchState.isRunning) {
                        this.pauseStopwatch();
                    } else if (this.currentTimerType === 'interval' && this.intervalState.isRunning) {
                        this.pauseInterval();
                    }
                    break;
                case 'r':
                    e.preventDefault();
                    if (this.currentTimerType === 'countdown') {
                        this.resetCountdown();
                    } else if (this.currentTimerType === 'stopwatch') {
                        this.resetStopwatch();
                    } else if (this.currentTimerType === 'interval') {
                        this.resetInterval();
                    }
                    break;
                case 'l':
                    e.preventDefault();
                    if (this.currentTimerType === 'stopwatch' && this.stopwatchState.isRunning) {
                        this.addLap();
                    }
                    break;
            }
        }
    }

    updateStatusBar() {
        this.activeTimersCount.textContent = this.activeTimers.length;
        this.totalSessions.textContent = this.history.length;

        const totalTime = this.history.reduce((sum, entry) => sum + entry.duration, 0);
        this.timeSaved.textContent = this.formatDuration(totalTime);
    }

    // Audio and Notifications
    playAlarm() {
        this.playTone(800, 0.5, 'sine');
    }

    playNotification() {
        this.playTone(600, 0.3, 'sine');
    }

    playCompletion() {
        this.playTone(800, 0.2, 'sine');
        setTimeout(() => this.playTone(1000, 0.2, 'sine'), 200);
        setTimeout(() => this.playTone(1200, 0.3, 'sine'), 400);
    }

    playTone(frequency, duration, type = 'sine') {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
            oscillator.type = type;

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration);
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }

    showBrowserNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: body,
                icon: '../assets/logo.svg'
            });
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

    // Wake Lock
    async requestWakeLock() {
        try {
            this.wakeLock = await navigator.wakeLock.request('screen');
        } catch (e) {
            console.log('Wake lock not supported');
        }
    }

    // Data Persistence
    loadHistory() {
        const saved = localStorage.getItem('timer-history');
        return saved ? JSON.parse(saved) : [];
    }

    saveHistory() {
        localStorage.setItem('timer-history', JSON.stringify(this.history.slice(-1000))); // Keep last 1000 entries
    }

    loadCustomPresets() {
        const saved = localStorage.getItem('timer-custom-presets');
        return saved ? JSON.parse(saved) : [];
    }

    saveCustomPresets() {
        localStorage.setItem('timer-custom-presets', JSON.stringify(this.customPresets));
    }

    loadSettings() {
        const saved = localStorage.getItem('timer-settings');
        return saved ? JSON.parse(saved) : this.getDefaultSettings();
    }

    saveSettings() {
        localStorage.setItem('timer-settings', JSON.stringify(this.settings));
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

// Initialize Timer Manager when DOM is loaded
let timerManager;
document.addEventListener('DOMContentLoaded', () => {
    timerManager = new TimerManager();
});