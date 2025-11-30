// TTS Tool JavaScript - Premium Features
class TTSTool {
    constructor() {
        this.voices = [];
        this.currentVoice = null;
        this.speechSynthesis = window.speechSynthesis;
        this.isSpeaking = false;
        this.isPaused = false;
        this.currentUtterance = null;
        this.history = JSON.parse(localStorage.getItem('tts_history') || '[]');
        this.batchFiles = [];
        this.batchProgress = 0;
        this.waveformCanvas = null;
        this.waveformCtx = null;
        this.audioContext = null;
        this.analyser = null;
        this.animationId = null;

        this.init();
    }

    init() {
        this.loadVoices();
        this.setupEventListeners();
        this.setupWaveform();
        this.loadHistory();
        this.updateStats();

        // Text input auto-save
        const textInput = document.getElementById('text-input');
        textInput.addEventListener('input', debounce(() => {
            saveToLocalStorage('tts-text', textInput.value);
        }, 1000));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'Enter':
                        e.preventDefault();
                        this.speak();
                        break;
                    case ' ':
                        e.preventDefault();
                        if (this.isPaused) {
                            this.resume();
                        } else if (this.isSpeaking) {
                            this.pause();
                        }
                        break;
                    case 'Escape':
                        e.preventDefault();
                        this.stop();
                        break;
                }
            }
        });
    }

    loadVoices() {
        const loadVoices = () => {
            this.voices = this.speechSynthesis.getVoices();
            this.renderVoiceGrid();
            this.renderVoiceSelector();
        };

        loadVoices();
        if (this.speechSynthesis.onvoiceschanged !== undefined) {
            this.speechSynthesis.onvoiceschanged = loadVoices;
        }
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Text input
        const textInput = document.getElementById('text-input');
        textInput.addEventListener('input', () => {
            this.updateCharacterCount();
            this.updateWordCount();
        });

        // Voice selection
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('voice-option')) {
                this.selectVoice(e.target.dataset.voiceIndex);
            }
        });

        // Control sliders
        document.querySelectorAll('input[type="range"]').forEach(slider => {
            slider.addEventListener('input', (e) => {
                this.updateSliderValue(e.target);
            });
        });

        // Playback controls
        document.getElementById('speak-btn').addEventListener('click', () => this.speak());
        document.getElementById('pause-btn').addEventListener('click', () => this.pause());
        document.getElementById('resume-btn').addEventListener('click', () => this.resume());
        document.getElementById('stop-btn').addEventListener('click', () => this.stop());

        // Preview button
        document.getElementById('preview-btn').addEventListener('click', () => this.previewVoice());

        // Modal controls
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modalType = e.target.dataset.modal;
                this.openModal(modalType);
            });
        });

        // Modal close
        document.querySelectorAll('.modal-close, .modal-overlay').forEach(el => {
            el.addEventListener('click', () => this.closeModal());
        });

        // Batch upload
        this.setupBatchUpload();

        // History controls
        document.getElementById('clear-history-btn').addEventListener('click', () => this.clearHistory());
        document.getElementById('history-filter').addEventListener('change', () => this.filterHistory());

        // Batch process button
        document.getElementById('batch-process-btn').addEventListener('click', () => this.processBatch());
    }

    setupWaveform() {
        this.waveformCanvas = document.getElementById('waveform-canvas');
        if (this.waveformCanvas) {
            this.waveformCtx = this.waveformCanvas.getContext('2d');
            this.resizeCanvas();
            window.addEventListener('resize', () => this.resizeCanvas());
        }
    }

    resizeCanvas() {
        if (this.waveformCanvas) {
            const rect = this.waveformCanvas.getBoundingClientRect();
            this.waveformCanvas.width = rect.width * window.devicePixelRatio;
            this.waveformCanvas.height = rect.height * window.devicePixelRatio;
            this.waveformCtx.scale(window.devicePixelRatio, window.devicePixelRatio);
        }
    }

    setupBatchUpload() {
        const uploadZone = document.getElementById('upload-zone');
        const fileInput = document.getElementById('file-input');

        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            const files = Array.from(e.dataTransfer.files);
            this.addBatchFiles(files);
        });

        fileInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            this.addBatchFiles(files);
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.tts-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // Update status
        this.updateStatus(tabName);
    }

    updateStatus(tabName) {
        const statusItems = document.querySelectorAll('.status-item');
        statusItems.forEach(item => item.style.display = 'none');

        switch(tabName) {
            case 'basic':
                document.getElementById('status-voice').style.display = 'flex';
                document.getElementById('status-chars').style.display = 'flex';
                break;
            case 'advanced':
                document.getElementById('status-voice').style.display = 'flex';
                document.getElementById('status-effects').style.display = 'flex';
                break;
            case 'batch':
                document.getElementById('status-queue').style.display = 'flex';
                document.getElementById('status-progress').style.display = 'flex';
                break;
            case 'history':
                document.getElementById('status-total').style.display = 'flex';
                document.getElementById('status-recent').style.display = 'flex';
                break;
        }
    }

    renderVoiceGrid() {
        const voiceGrid = document.getElementById('voice-grid');
        if (!voiceGrid) return;

        voiceGrid.innerHTML = '';

        this.voices.forEach((voice, index) => {
            const voiceOption = document.createElement('div');
            voiceOption.className = 'voice-option';
            voiceOption.dataset.voiceIndex = index;

            voiceOption.innerHTML = `
                <div class="voice-name">${voice.name}</div>
                <div class="voice-lang">${voice.lang}</div>
            `;

            if (this.currentVoice && this.currentVoice.name === voice.name) {
                voiceOption.classList.add('selected');
            }

            voiceGrid.appendChild(voiceOption);
        });
    }

    renderVoiceSelector() {
        const selector = document.getElementById('language-selector');
        if (!selector) return;

        const languages = [...new Set(this.voices.map(voice => voice.lang))];
        selector.innerHTML = '<option value="">All Languages</option>';

        languages.forEach(lang => {
            const option = document.createElement('option');
            option.value = lang;
            option.textContent = lang;
            selector.appendChild(option);
        });
    }

    selectVoice(index) {
        this.currentVoice = this.voices[index];
        this.renderVoiceGrid();
        this.updateStatus('basic');
        this.saveSettings();
    }

    updateCharacterCount() {
        const text = document.getElementById('text-input').value;
        const count = text.length;
        document.getElementById('character-count').textContent = `${count} characters`;
    }

    updateWordCount() {
        const text = document.getElementById('text-input').value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        document.getElementById('word-count').textContent = `${words} words`;
    }

    updateSliderValue(slider) {
        const value = slider.value;
        const max = slider.max;
        const percent = (value / max) * 100;
        const fill = slider.parentElement.querySelector('.slider-fill');
        if (fill) {
            fill.style.width = `${percent}%`;
        }
        const valueDisplay = slider.parentElement.querySelector('.slider-value');
        if (valueDisplay) {
            valueDisplay.textContent = value;
        }
    }

    speak(text = null) {
        if (this.isSpeaking) return;

        const textToSpeak = text || document.getElementById('text-input').value;
        if (!textToSpeak.trim()) return;

        this.currentUtterance = new SpeechSynthesisUtterance(textToSpeak);

        if (this.currentVoice) {
            this.currentUtterance.voice = this.currentVoice;
        }

        // Apply settings
        this.currentUtterance.rate = document.getElementById('rate-slider').value;
        this.currentUtterance.pitch = document.getElementById('pitch-slider').value;
        this.currentUtterance.volume = document.getElementById('volume-slider').value;

        // Apply effects
        this.applyEffects();

        this.currentUtterance.onboundary = (event) => {
            if (event.name === 'word') {
                this.highlightWord(event.charIndex, event.charIndex + event.charLength);
            }
        };

        this.currentUtterance.onend = () => {
            this.isSpeaking = false;
            this.isPaused = false;
            this.updatePlaybackButtons();
            this.stopWaveform();
            this.clearHighlight();
        };

        this.currentUtterance.onerror = () => {
            this.isSpeaking = false;
            this.isPaused = false;
            this.updatePlaybackButtons();
            this.stopWaveform();
            this.clearHighlight();
        };

        this.speechSynthesis.speak(this.currentUtterance);
    }

    pause() {
        if (this.isSpeaking && !this.isPaused) {
            this.speechSynthesis.pause();
            this.isPaused = true;
            this.updatePlaybackButtons();
        }
    }

    resume() {
        if (this.isSpeaking && this.isPaused) {
            this.speechSynthesis.resume();
            this.isPaused = false;
            this.updatePlaybackButtons();
        }
    }

    stop() {
        this.speechSynthesis.cancel();
        this.isSpeaking = false;
        this.isPaused = false;
        this.updatePlaybackButtons();
        this.stopWaveform();
    }

    updatePlaybackButtons() {
        const speakBtn = document.getElementById('speak-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const resumeBtn = document.getElementById('resume-btn');
        const stopBtn = document.getElementById('stop-btn');

        speakBtn.disabled = this.isSpeaking;
        pauseBtn.disabled = !this.isSpeaking || this.isPaused;
        resumeBtn.disabled = !this.isPaused;
        stopBtn.disabled = !this.isSpeaking;
    }

    previewVoice() {
        const previewText = document.getElementById('preview-text').textContent;
        this.speak(previewText);
    }

    startWaveform() {
        if (!this.waveformCanvas) return;

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;

            // Connect to speech synthesis (this is a simplified approach)
            // In a real implementation, you'd need to capture the audio output
            this.animateWaveform();
        } catch (e) {
            console.warn('Web Audio API not supported for waveform visualization');
        }
    }

    animateWaveform() {
        if (!this.waveformCtx || !this.isSpeaking) return;

        const bufferLength = this.analyser ? this.analyser.frequencyBinCount : 128;
        const dataArray = new Uint8Array(bufferLength);

        if (this.analyser) {
            this.analyser.getByteFrequencyData(dataArray);
        } else {
            // Fallback: generate fake waveform data
            for (let i = 0; i < bufferLength; i++) {
                dataArray[i] = Math.random() * 255;
            }
        }

        this.waveformCtx.clearRect(0, 0, this.waveformCanvas.width, this.waveformCanvas.height);

        const width = this.waveformCanvas.width / window.devicePixelRatio;
        const height = this.waveformCanvas.height / window.devicePixelRatio;
        const barWidth = width / bufferLength;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            barHeight = (dataArray[i] / 255) * height;

            const gradient = this.waveformCtx.createLinearGradient(0, height - barHeight, 0, height);
            gradient.addColorStop(0, 'rgba(0, 212, 255, 0.8)');
            gradient.addColorStop(1, 'rgba(0, 212, 255, 0.3)');

            this.waveformCtx.fillStyle = gradient;
            this.waveformCtx.fillRect(x, height - barHeight, barWidth, barHeight);

            x += barWidth + 1;
        }

        this.animationId = requestAnimationFrame(() => this.animateWaveform());
    }

    clearHighlight() {
        document.getElementById('text-overlay').innerHTML = '';
        document.getElementById('text-overlay').classList.remove('highlighting');
    }

    applyEffects() {
        // Apply voice effects based on checkboxes
        const effects = document.querySelectorAll('.effect-item input[type="checkbox"]:checked');
        effects.forEach(effect => {
            const effectType = effect.value;
            switch(effectType) {
                case 'emphasis':
                    this.currentUtterance.rate *= 0.8;
                    this.currentUtterance.pitch *= 1.2;
                    break;
                case 'soft':
                    this.currentUtterance.volume *= 0.7;
                    break;
                case 'fast':
                    this.currentUtterance.rate *= 1.5;
                    break;
                case 'slow':
                    this.currentUtterance.rate *= 0.7;
                    break;
            }
        });
    }

    applyPreset(preset) {
        const rateSlider = document.getElementById('rate-slider');
        const pitchSlider = document.getElementById('pitch-slider');
        const volumeSlider = document.getElementById('volume-slider');

        switch(preset) {
            case 'normal':
                rateSlider.value = 1;
                pitchSlider.value = 1;
                volumeSlider.value = 1;
                break;
            case 'slow':
                rateSlider.value = 0.5;
                pitchSlider.value = 0.8;
                volumeSlider.value = 1;
                break;
            case 'fast':
                rateSlider.value = 1.5;
                pitchSlider.value = 1.2;
                volumeSlider.value = 1;
                break;
            case 'deep':
                rateSlider.value = 0.8;
                pitchSlider.value = 0.5;
                volumeSlider.value = 1;
                break;
            case 'high':
                rateSlider.value = 1;
                pitchSlider.value = 1.5;
                volumeSlider.value = 1;
                break;
        }

        // Update slider displays
        [rateSlider, pitchSlider, volumeSlider].forEach(slider => {
            this.updateSliderValue(slider);
        });
    }

    filterVoicesByLanguage(language) {
        const voiceOptions = document.querySelectorAll('.voice-option');
        voiceOptions.forEach((option, index) => {
            const voice = this.voices[index];
            if (!language || voice.lang === language) {
                option.style.display = 'block';
            } else {
                option.style.display = 'none';
            }
        });
    }

    addToHistory(text) {
        const historyItem = {
            id: Date.now(),
            text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
            fullText: text,
            voice: this.currentVoice ? this.currentVoice.name : 'Default',
            timestamp: new Date().toISOString(),
            duration: Math.ceil(text.length / 10) // Rough estimate
        };

        this.history.unshift(historyItem);
        if (this.history.length > 100) {
            this.history = this.history.slice(0, 100);
        }

        localStorage.setItem('tts_history', JSON.stringify(this.history));
        this.loadHistory();
        this.updateStats();
    }

    loadHistory() {
        const historyList = document.getElementById('history-list');
        if (!historyList) return;

        historyList.innerHTML = '';

        this.history.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <div class="history-icon">📝</div>
                <div class="history-content">
                    <div class="history-text">${item.text}</div>
                    <div class="history-meta">
                        <span>${item.voice}</span>
                        <span>${new Date(item.timestamp).toLocaleDateString()}</span>
                        <span>${item.duration}s</span>
                    </div>
                </div>
                <div class="history-actions">
                    <button class="history-play" data-text="${item.fullText}">▶️</button>
                    <button class="history-delete" data-id="${item.id}">🗑️</button>
                </div>
            `;

            historyList.appendChild(historyItem);
        });

        // Add event listeners for history actions
        document.querySelectorAll('.history-play').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const text = e.target.dataset.text;
                this.speak(text);
            });
        });

        document.querySelectorAll('.history-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                this.deleteHistoryItem(id);
            });
        });
    }

    deleteHistoryItem(id) {
        this.history = this.history.filter(item => item.id !== id);
        localStorage.setItem('tts_history', JSON.stringify(this.history));
        this.loadHistory();
        this.updateStats();
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all history?')) {
            this.history = [];
            localStorage.removeItem('tts_history');
            this.loadHistory();
            this.updateStats();
        }
    }

    filterHistory() {
        const filter = document.getElementById('history-filter').value;
        const historyItems = document.querySelectorAll('.history-item');

        historyItems.forEach(item => {
            const voice = item.querySelector('.history-meta span:first-child').textContent;
            if (!filter || voice === filter) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    }

    updateStats() {
        const totalItems = this.history.length;
        const totalChars = this.history.reduce((sum, item) => sum + item.fullText.length, 0);
        const totalDuration = this.history.reduce((sum, item) => sum + item.duration, 0);
        const recentItems = this.history.filter(item => {
            const itemDate = new Date(item.timestamp);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return itemDate > weekAgo;
        }).length;

        document.getElementById('stat-total').textContent = totalItems;
        document.getElementById('stat-chars').textContent = totalChars.toLocaleString();
        document.getElementById('stat-duration').textContent = Math.floor(totalDuration / 60) + 'm';
        document.getElementById('stat-recent').textContent = recentItems;
    }

    addBatchFiles(files) {
        const textFiles = files.filter(file => file.type.startsWith('text/') || file.name.endsWith('.txt'));

        textFiles.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target.result;
                const batchFile = {
                    id: Date.now() + Math.random(),
                    name: file.name,
                    content: content,
                    size: file.size,
                    type: file.type
                };

                this.batchFiles.push(batchFile);
                this.renderBatchQueue();
            };
            reader.readAsText(file);
        });
    }

    renderBatchQueue() {
        const batchQueue = document.getElementById('batch-queue');
        if (!batchQueue) return;

        batchQueue.innerHTML = '';

        this.batchFiles.forEach(file => {
            const fileItem = document.createElement('div');
            fileItem.className = 'batch-file-item';
            fileItem.innerHTML = `
                <div class="batch-file-icon">📄</div>
                <div class="batch-file-info">
                    <div class="batch-file-name">${file.name}</div>
                    <div class="batch-file-size">${this.formatFileSize(file.size)}</div>
                </div>
                <button class="batch-file-remove" data-id="${file.id}">✕</button>
            `;

            batchQueue.appendChild(fileItem);
        });

        // Add remove event listeners
        document.querySelectorAll('.batch-file-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.removeBatchFile(id);
            });
        });

        this.updateBatchStatus();
    }

    removeBatchFile(id) {
        this.batchFiles = this.batchFiles.filter(file => file.id !== id);
        this.renderBatchQueue();
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    updateBatchStatus() {
        const queueCount = this.batchFiles.length;
        document.getElementById('status-queue').querySelector('.status-text').textContent = `${queueCount} files`;
        document.getElementById('status-progress').querySelector('.status-text').textContent = 'Ready';
    }

    async processBatch() {
        if (this.batchFiles.length === 0) return;

        const progressBar = document.querySelector('.batch-progress .progress-fill');
        const progressText = document.querySelector('.progress-text');
        const progressPercent = document.querySelector('.progress-percent');

        for (let i = 0; i < this.batchFiles.length; i++) {
            const file = this.batchFiles[i];
            progressText.textContent = `Processing: ${file.name}`;
            progressPercent.textContent = `${Math.round((i / this.batchFiles.length) * 100)}%`;
            progressBar.style.width = `${(i / this.batchFiles.length) * 100}%`;

            await this.speak(file.content);

            // Wait for speech to complete
            await new Promise(resolve => {
                const checkSpeaking = () => {
                    if (!this.isSpeaking) {
                        resolve();
                    } else {
                        setTimeout(checkSpeaking, 100);
                    }
                };
                checkSpeaking();
            });
        }

        progressText.textContent = 'Batch processing complete';
        progressPercent.textContent = '100%';
        progressBar.style.width = '100%';
    }

    openModal(modalType) {
        const modal = document.getElementById(`${modalType}-modal`);
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
        document.body.style.overflow = 'auto';
    }

    saveSettings() {
        const settings = {
            voice: this.currentVoice ? this.currentVoice.name : null,
            rate: document.getElementById('rate-slider').value,
            pitch: document.getElementById('pitch-slider').value,
            volume: document.getElementById('volume-slider').value
        };
        localStorage.setItem('tts_settings', JSON.stringify(settings));
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('tts_settings') || '{}');

        if (settings.voice) {
            const voice = this.voices.find(v => v.name === settings.voice);
            if (voice) {
                this.currentVoice = voice;
            }
        }

        if (settings.rate) document.getElementById('rate-slider').value = settings.rate;
        if (settings.pitch) document.getElementById('pitch-slider').value = settings.pitch;
        if (settings.volume) document.getElementById('volume-slider').value = settings.volume;

        // Update slider displays
        document.querySelectorAll('input[type="range"]').forEach(slider => {
            this.updateSliderValue(slider);
        });
    }
}

// Utility functions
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

function saveToLocalStorage(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (e) {
        console.warn('Failed to save to localStorage:', e);
    }
}

function getFromLocalStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item !== null ? item : defaultValue;
    } catch (e) {
        console.warn('Failed to read from localStorage:', e);
        return defaultValue;
    }
}