// TTS Tool JavaScript - Premium Features
class TTSTool {
    constructor() {
        console.log('TTSTool constructor called');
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

        // Google TTS properties
        this.googleApiKey = '';
        this.googleVoices = [];
        this.currentGoogleVoice = null;
        this.googleAudio = null;
        this.isGoogleSpeaking = false;
        this.googleRate = 1.0;
        this.googlePitch = 0.0;
        this.googleVolume = 1.0;

        this.init();
    }

    init() {
        this.bindElements();
        this.setupEventListeners();
        this.setupWaveform();
        this.loadHistory();
        this.updateStats();

        // Initialize voice grid with loading message
        this.renderVoiceGrid();

        // Load voices and set up voice-related functionality
        this.loadVoices();

        // Load saved settings
        this.loadSettings();

        // Initialize Google TTS
        this.initGoogleTTS();

        // Text input auto-save
        const textInput = document.getElementById('text-input');
        console.log('Text input element:', textInput);
        if (textInput) {
            console.log('Adding event listeners to text input');
            textInput.addEventListener('input', debounce(() => {
                saveToLocalStorage('tts-text', textInput.value);
                this.updateCharacterCount();
                this.updateWordCount();
            }, 1000));

            // Debug event listeners
            textInput.addEventListener('keydown', (e) => {
                console.log('Keydown event fired:', e.key, 'KeyCode:', e.keyCode);
            });

            textInput.addEventListener('focus', () => {
                console.log('Textarea focused');
            });

            textInput.addEventListener('blur', () => {
                console.log('Textarea blurred');
            });

            textInput.addEventListener('click', () => {
                console.log('Textarea clicked');
                textInput.focus();
            });

            // Force focus on load for testing
            setTimeout(() => {
                textInput.focus();
                console.log('Forced focus on textarea');
                // Hide text-overlay permanently since it's interfering with input visibility
                const textOverlay = document.getElementById('text-overlay');
                if (textOverlay) {
                    textOverlay.style.display = 'none';
                    console.log('Permanently hid text-overlay to fix input visibility');
                }
            }, 1000);

            // Load saved text
            const savedText = getFromLocalStorage('tts-text', '');
            if (savedText) {
                textInput.value = savedText;
                this.updateCharacterCount();
                this.updateWordCount();
            }
        } else {
            console.error('Text input element not found!');
        }

        // Google TTS text input
        const googleTextInput = document.getElementById('text-input-google');
        if (googleTextInput) {
            googleTextInput.addEventListener('input', () => {
                this.updateGoogleCharacterCount();
                this.updateGoogleWordCount();
            });
        }

        // Google TTS action buttons
        const clearTextGoogleBtn = document.getElementById('clear-text-google');
        if (clearTextGoogleBtn) {
            clearTextGoogleBtn.addEventListener('click', () => {
                const googleTextInput = document.getElementById('text-input-google');
                if (googleTextInput) {
                    googleTextInput.value = '';
                    this.updateGoogleCharacterCount();
                    this.updateGoogleWordCount();
                }
            });
        }

        const pasteTextGoogleBtn = document.getElementById('paste-text-google');
        if (pasteTextGoogleBtn) {
            pasteTextGoogleBtn.addEventListener('click', async () => {
                try {
                    const text = await navigator.clipboard.readText();
                    const googleTextInput = document.getElementById('text-input-google');
                    if (googleTextInput) {
                        googleTextInput.value = text;
                        this.updateGoogleCharacterCount();
                        this.updateGoogleWordCount();
                        this.showNotification('Text pasted from clipboard', 'success');
                    }
                } catch (error) {
                    this.showNotification('Failed to paste from clipboard', 'error');
                }
            });
        }

        // Initialize tabs
        this.switchTab('basic');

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

    bindElements() {
        // Bind common elements that might be used throughout
        this.textInput = document.getElementById('text-input');
        this.speakBtn = document.getElementById('speak-btn');
        this.testBtn = document.getElementById('test-tts-btn');
        this.loadVoicesBtn = document.getElementById('load-voices-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resumeBtn = document.getElementById('resume-btn');
        this.stopBtn = document.getElementById('stop-btn');
        this.previewBtn = document.getElementById('preview-btn');

        // Make sure buttons exist and add click handlers
        if (this.speakBtn) {
            this.speakBtn.addEventListener('click', () => this.speak());
        }
        if (this.testBtn) {
            this.testBtn.addEventListener('click', () => this.testTTS());
        }
        if (this.loadVoicesBtn) {
            this.loadVoicesBtn.addEventListener('click', () => this.loadVoices());
        }
        if (this.pauseBtn) {
            this.pauseBtn.addEventListener('click', () => this.pause());
        }
        if (this.resumeBtn) {
            this.resumeBtn.addEventListener('click', () => this.resume());
        }
        if (this.stopBtn) {
            this.stopBtn.addEventListener('click', () => this.stop());
        }
        if (this.previewBtn) {
            this.previewBtn.addEventListener('click', () => this.previewVoice());
        }
    }

    loadVoices() {
        const loadVoices = () => {
            this.voices = this.speechSynthesis.getVoices();
            console.log('Available voices:', this.voices);
            console.log('Number of voices:', this.voices.length);

            // Log detailed voice information
            this.voices.forEach((voice, index) => {
                console.log(`Voice ${index}: ${voice.name} (${voice.lang}) - ${voice.default ? 'Default' : 'Not default'}`);
            });

            if (this.voices.length > 0) {
                this.renderVoiceGrid();
                this.renderVoiceSelector();
                this.loadSettings(); // Load settings after voices are available
                this.showNotification(`Loaded ${this.voices.length} voice options`, 'success');

                // Check for Google voices
                const googleVoices = this.voices.filter(voice =>
                    voice.name.toLowerCase().includes('google') ||
                    voice.name.toLowerCase().includes('chrome')
                );
                if (googleVoices.length > 0) {
                    console.log('Google voices found:', googleVoices);
                    this.showNotification(`Found ${googleVoices.length} Google voices!`, 'success');
                } else {
                    console.log('No Google voices found');
                    this.showNotification('No Google voices found. Using system voices.', 'info');
                }
            } else {
                // If no voices loaded yet, try again in a moment
                setTimeout(() => {
                    this.voices = this.speechSynthesis.getVoices();
                    console.log('Retry - Available voices:', this.voices.length);
                    if (this.voices.length > 0) {
                        this.renderVoiceGrid();
                        this.renderVoiceSelector();
                        this.loadSettings();
                        this.showNotification(`Loaded ${this.voices.length} voice options`, 'success');

                        // Check for Google voices again
                        const googleVoices = this.voices.filter(voice =>
                            voice.name.toLowerCase().includes('google') ||
                            voice.name.toLowerCase().includes('chrome')
                        );
                        if (googleVoices.length > 0) {
                            this.showNotification(`Found ${googleVoices.length} Google voices!`, 'success');
                        }
                    } else {
                        // Fallback: create a default voice option
                        console.warn('No voices available, creating fallback');
                        this.voices = [{
                            name: 'Default System Voice',
                            lang: 'en-US',
                            default: true
                        }];
                        this.renderVoiceGrid();
                        this.renderVoiceSelector();
                        this.showNotification('Using default system voice. For Google voices, try Chrome browser.', 'info');
                    }
                }, 1000); // Increased delay for voice loading
            }
        };

        // Load voices immediately
        loadVoices();

        // Also load when voices change (some browsers load voices asynchronously)
        if (this.speechSynthesis.onvoiceschanged !== undefined) {
            this.speechSynthesis.onvoiceschanged = loadVoices;
        }

        // Multiple fallback attempts
        setTimeout(loadVoices, 100);
        setTimeout(loadVoices, 500);
        setTimeout(loadVoices, 1000);
        setTimeout(loadVoices, 2000);
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Text input
        // Note: Input event listener is already added in init() method
        // textInput.addEventListener('input', () => {
        //     this.updateCharacterCount();
        //     this.updateWordCount();
        // });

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

        // Playback controls - already handled in bindElements
        // document.getElementById('speak-btn').addEventListener('click', () => this.speak());
        // document.getElementById('pause-btn').addEventListener('click', () => this.pause());
        // document.getElementById('resume-btn').addEventListener('click', () => this.resume());
        // document.getElementById('stop-btn').addEventListener('click', () => this.stop());

        // Preview button - already handled in bindElements
        // document.getElementById('preview-btn').addEventListener('click', () => this.previewVoice());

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

        // Google TTS event listeners
        const googleApiKeyInput = document.getElementById('google-api-key');
        if (googleApiKeyInput) {
            googleApiKeyInput.addEventListener('input', debounce((e) => {
                this.googleApiKey = e.target.value.trim();
                saveToLocalStorage('google-api-key', this.googleApiKey);
                if (this.googleApiKey) {
                    this.loadGoogleVoices();
                }
            }, 1000));
        }

        const loadGoogleVoicesBtn = document.getElementById('load-google-voices-btn');
        if (loadGoogleVoicesBtn) {
            loadGoogleVoicesBtn.addEventListener('click', () => this.loadGoogleVoices());
        }

        const googleLanguageFilter = document.getElementById('google-language-filter');
        if (googleLanguageFilter) {
            googleLanguageFilter.addEventListener('change', () => this.loadGoogleVoices());
        }

        const speakGoogleBtn = document.getElementById('speak-google-btn');
        if (speakGoogleBtn) {
            speakGoogleBtn.addEventListener('click', () => this.speakGoogle());
        }

        const saveApiKeyBtn = document.getElementById('save-api-key');
        if (saveApiKeyBtn) {
            saveApiKeyBtn.addEventListener('click', () => {
                const apiKeyInput = document.getElementById('google-api-key');
                if (apiKeyInput && apiKeyInput.value.trim()) {
                    this.googleApiKey = apiKeyInput.value.trim();
                    saveToLocalStorage('google-api-key', this.googleApiKey);
                    this.showNotification('API key saved successfully', 'success');
                    this.loadGoogleVoices();
                } else {
                    this.showNotification('Please enter a valid API key', 'warning');
                }
            });
        }

        // Google TTS control sliders
        const googleRateSlider = document.getElementById('google-rate-slider');
        const googlePitchSlider = document.getElementById('google-pitch-slider');
        const googleVolumeSlider = document.getElementById('google-volume-slider');

        if (googleRateSlider) {
            googleRateSlider.addEventListener('input', (e) => {
                this.googleRate = parseFloat(e.target.value);
                saveToLocalStorage('google-rate', this.googleRate.toString());
                this.updateGoogleControls();
            });
        }

        if (googlePitchSlider) {
            googlePitchSlider.addEventListener('input', (e) => {
                this.googlePitch = parseFloat(e.target.value);
                saveToLocalStorage('google-pitch', this.googlePitch.toString());
                this.updateGoogleControls();
            });
        }

        if (googleVolumeSlider) {
            googleVolumeSlider.addEventListener('input', (e) => {
                this.googleVolume = parseFloat(e.target.value);
                saveToLocalStorage('google-volume', this.googleVolume.toString());
                this.updateGoogleControls();
            });
        }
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
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update status
        this.updateStatus(tabName);
    }

    updateStatus(tabName) {
        // Update status bar based on current tab
        const voiceStatus = document.getElementById('voice-status');
        const textStats = document.getElementById('text-stats');
        const duration = document.getElementById('duration');

        switch(tabName) {
            case 'basic':
                if (voiceStatus) voiceStatus.textContent = this.currentVoice ? `Voice: ${this.currentVoice.name}` : 'Voice: Default';
                if (textStats) textStats.textContent = `${document.getElementById('text-input').value.length} characters`;
                if (duration) duration.textContent = 'Duration: --';
                break;
            default:
                if (voiceStatus) voiceStatus.textContent = 'Voice: Ready';
                if (textStats) textStats.textContent = '0 characters';
                if (duration) duration.textContent = 'Duration: --';
                break;
        }
    }

    renderVoiceGrid() {
        const voiceGrid = document.getElementById('voice-grid');
        if (!voiceGrid) {
            console.error('Voice grid element not found');
            return;
        }

        voiceGrid.innerHTML = '';

        if (this.voices.length === 0) {
            voiceGrid.innerHTML = '<div class="no-voices">Loading voices...</div>';
            return;
        }

        this.voices.forEach((voice, index) => {
            const voiceOption = document.createElement('div');
            voiceOption.className = 'voice-option';
            voiceOption.dataset.voiceIndex = index;

            voiceOption.innerHTML = `
                <div class="voice-name">${voice.name || 'Unnamed Voice'}</div>
                <div class="voice-lang">${voice.lang || 'Unknown'}</div>
            `;

            if (this.currentVoice && this.currentVoice.name === voice.name) {
                voiceOption.classList.add('selected');
            }

            voiceGrid.appendChild(voiceOption);
        });

        console.log('Rendered', this.voices.length, 'voice options');
    }

    renderVoiceSelector() {
        const selector = document.getElementById('language-selector');
        if (!selector) return;

        const languages = [...new Set(this.voices.map(voice => voice.lang))].filter(lang => lang);
        selector.innerHTML = '<option value="">All Languages</option>';

        languages.forEach(lang => {
            const option = document.createElement('option');
            option.value = lang;
            option.textContent = lang;
            selector.appendChild(option);
        });

        // Add event listener for language filtering
        selector.addEventListener('change', (e) => {
            this.filterVoicesByLanguage(e.target.value);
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
        const charCountEl = document.getElementById('char-count');
        if (charCountEl) charCountEl.textContent = count;
        this.updateStatus('basic');
    }

    updateWordCount() {
        const text = document.getElementById('text-input').value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const wordCountEl = document.getElementById('word-count');
        if (wordCountEl) wordCountEl.textContent = `${words} words`;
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
            // Special handling for volume slider
            if (slider.id === 'volume') {
                valueDisplay.textContent = `${Math.round(percent)}%`;
            } else {
                valueDisplay.textContent = value;
            }
        }
    }

    speak(text = null) {
        if (this.isSpeaking) return;

        const textToSpeak = text || document.getElementById('text-input').value;
        if (!textToSpeak.trim()) {
            this.showNotification('Please enter text to speak', 'error');
            return;
        }

        // Check if speech synthesis is supported
        if (!('speechSynthesis' in window)) {
            this.showNotification('Speech synthesis is not supported in this browser', 'error');
            return;
        }

        // Cancel any ongoing speech
        this.speechSynthesis.cancel();

        this.currentUtterance = new SpeechSynthesisUtterance(textToSpeak);

        // Set voice if available
        if (this.currentVoice) {
            this.currentUtterance.voice = this.currentVoice;
        }

        // Apply basic settings that browsers support
        this.currentUtterance.rate = parseFloat(document.getElementById('rate').value) || 1;
        this.currentUtterance.pitch = parseFloat(document.getElementById('pitch').value) || 1;
        this.currentUtterance.volume = parseFloat(document.getElementById('volume').value) || 1;

        // Set language if voice is selected
        if (this.currentVoice && this.currentVoice.lang) {
            this.currentUtterance.lang = this.currentVoice.lang;
        }

        this.currentUtterance.onstart = () => {
            this.isSpeaking = true;
            this.isPaused = false;
            this.updatePlaybackButtons();
            this.startWaveform();
            this.showNotification('Speaking...', 'info');
        };

        this.currentUtterance.onend = () => {
            this.isSpeaking = false;
            this.isPaused = false;
            this.updatePlaybackButtons();
            this.stopWaveform();
            this.showNotification('Speech completed', 'success');
        };

        this.currentUtterance.onerror = (event) => {
            console.error('Speech synthesis error:', event);
            this.isSpeaking = false;
            this.isPaused = false;
            this.updatePlaybackButtons();
            this.stopWaveform();
            this.showNotification('Speech synthesis error: ' + (event.error || 'Unknown error'), 'error');
        };

        try {
            this.speechSynthesis.speak(this.currentUtterance);
        } catch (error) {
            console.error('Error speaking:', error);
            this.showNotification('Error starting speech synthesis: ' + error.message, 'error');
        }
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
        // Browser's Speech Synthesis API only supports basic rate, pitch, and volume
        // Advanced effects like reverb, echo, chorus are not supported
        // We'll keep this simple and just use the basic controls
        return;
    }

    highlightWord(startIndex, endIndex) {
        // Simple text highlighting - not fully implemented for browser TTS
        // This would require more complex text synchronization
        return;
    }

    stopWaveform() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }

        // Clear canvas
        if (this.waveformCtx && this.waveformCanvas) {
            this.waveformCtx.clearRect(0, 0, this.waveformCanvas.width, this.waveformCanvas.height);
        }
    }

    applyPreset(preset) {
        const rateSlider = document.getElementById('rate');
        const pitchSlider = document.getElementById('pitch');
        const volumeSlider = document.getElementById('volume');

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

    addToHistory(text, type = 'browser', voiceName = null) {
        const historyItem = {
            id: Date.now(),
            text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
            fullText: text,
            voice: voiceName || (this.currentVoice ? this.currentVoice.name : 'Default'),
            type: type, // 'browser' or 'google'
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
                <div class="history-icon">${item.type === 'google' ? '🎵' : '📝'}</div>
                <div class="history-content">
                    <div class="history-text">${item.text}</div>
                    <div class="history-meta">
                        <span>${item.voice} (${item.type})</span>
                        <span>${new Date(item.timestamp).toLocaleDateString()}</span>
                        <span>${item.duration}s</span>
                    </div>
                </div>
                <div class="history-actions">
                    <button class="history-play" data-text="${item.fullText}" data-type="${item.type}">▶️</button>
                    <button class="history-delete" data-id="${item.id}">🗑️</button>
                </div>
            `;

            historyList.appendChild(historyItem);
        });

        // Add event listeners for history actions
        document.querySelectorAll('.history-play').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const text = e.target.dataset.text;
                const type = e.target.dataset.type;
                if (type === 'google') {
                    // Switch to Google TTS tab and set text
                    this.switchTab('google');
                    const googleTextInput = document.getElementById('text-input-google');
                    if (googleTextInput) {
                        googleTextInput.value = text;
                        this.updateGoogleCharacterCount();
                        this.updateGoogleWordCount();
                    }
                    this.showNotification('Switched to Google TTS tab with loaded text', 'info');
                } else {
                    this.speak(text);
                }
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
            const voiceSpan = item.querySelector('.history-meta span:first-child');
            const voiceText = voiceSpan ? voiceSpan.textContent : '';
            const type = voiceText.includes('(google)') ? 'google' : 'browser';
            const timestamp = item.querySelector('.history-meta span:nth-child(2)').textContent;
            const itemDate = new Date(timestamp);
            const now = new Date();

            let showItem = true;

            if (filter === 'browser') {
                showItem = type === 'browser';
            } else if (filter === 'google') {
                showItem = type === 'google';
            } else if (filter === 'today') {
                showItem = itemDate.toDateString() === now.toDateString();
            } else if (filter === 'week') {
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                showItem = itemDate >= weekAgo;
            } else if (filter === 'month') {
                const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                showItem = itemDate >= monthAgo;
            }
            // filter === 'all' shows all items

            item.style.display = showItem ? 'flex' : 'none';
        });
    }

    updateStats() {
        const totalItems = this.history.length;
        const totalChars = this.history.reduce((sum, item) => sum + item.fullText.length, 0);
        const totalDuration = this.history.reduce((sum, item) => sum + item.duration, 0);

        const totalSpeechesEl = document.getElementById('total-speeches');
        const totalDurationEl = document.getElementById('total-duration');
        const avgLengthEl = document.getElementById('avg-length');

        if (totalSpeechesEl) totalSpeechesEl.textContent = totalItems;
        if (totalDurationEl) totalDurationEl.textContent = Math.floor(totalDuration / 60) + 'm';
        if (avgLengthEl) avgLengthEl.textContent = totalItems > 0 ? Math.round(totalChars / totalItems) : 0;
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
        const batchCountEl = document.querySelector('.batch-count');
        if (batchCountEl) batchCountEl.textContent = `${queueCount} files selected`;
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
            rate: document.getElementById('rate').value,
            pitch: document.getElementById('pitch').value,
            volume: document.getElementById('volume').value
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

        if (settings.rate) document.getElementById('rate').value = settings.rate;
        if (settings.pitch) document.getElementById('pitch').value = settings.pitch;
        if (settings.volume) document.getElementById('volume').value = settings.volume;

        // Update slider displays
        document.querySelectorAll('input[type="range"]').forEach(slider => {
            this.updateSliderValue(slider);
        });
    }

    testTTS() {
        // Simple test to check if TTS is working
        if (!('speechSynthesis' in window)) {
            console.error('Speech Synthesis not supported');
            this.showNotification('Speech Synthesis not supported in this browser', 'error');
            return;
        }

        const testUtterance = new SpeechSynthesisUtterance('Hello, this is a test of text to speech.');
        testUtterance.rate = 1;
        testUtterance.pitch = 1;
        testUtterance.volume = 1;

        testUtterance.onstart = () => console.log('Test speech started');
        testUtterance.onend = () => console.log('Test speech ended');
        testUtterance.onerror = (e) => console.error('Test speech error:', e);

        this.speechSynthesis.speak(testUtterance);
        this.showNotification('Testing TTS...', 'info');
    }

    showNotification(message, type = 'info') {
        // Remove any existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span class="notification-icon">
                ${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'info' ? 'ℹ️' : '⚠️'}
            </span>
            <span class="notification-message">${message}</span>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);

        // Hide after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Google TTS Methods
    initGoogleTTS() {
        // Load saved API key
        this.googleApiKey = getFromLocalStorage('google-api-key', '');
        const apiKeyInput = document.getElementById('google-api-key');
        if (apiKeyInput && this.googleApiKey) {
            apiKeyInput.value = this.googleApiKey;
        }

        // Load saved settings
        this.googleRate = parseFloat(getFromLocalStorage('google-rate', '1.0'));
        this.googlePitch = parseFloat(getFromLocalStorage('google-pitch', '0.0'));
        this.googleVolume = parseFloat(getFromLocalStorage('google-volume', '1.0'));

        // Update UI
        this.updateGoogleControls();

        // Load Google voices if API key is available
        if (this.googleApiKey) {
            this.loadGoogleVoices();
        }

        // Add event listeners for basic TTS sliders
        this.initBasicSliders();
    }

    async loadGoogleVoices() {
        if (!this.googleApiKey) {
            this.showNotification('Please enter your Google Cloud API key first', 'warning');
            return;
        }

        const loadingElement = document.getElementById('google-voices-loading');
        if (loadingElement) {
            loadingElement.style.display = 'block';
        }

        try {
            const response = await fetch(`https://texttospeech.googleapis.com/v1/voices?key=${this.googleApiKey}`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            this.googleVoices = data.voices || [];

            // Filter voices by language if selected
            const languageFilter = document.getElementById('google-language-filter');
            if (languageFilter && languageFilter.value) {
                this.googleVoices = this.googleVoices.filter(voice =>
                    voice.languageCodes.includes(languageFilter.value)
                );
            }

            this.renderGoogleVoiceGrid();
            this.showNotification(`Loaded ${this.googleVoices.length} Google voices`, 'success');

        } catch (error) {
            console.error('Error loading Google voices:', error);
            this.showNotification(`Failed to load Google voices: ${error.message}`, 'error');
            this.googleVoices = [];
            this.renderGoogleVoiceGrid();
        } finally {
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }
        }
    }

    renderGoogleVoiceGrid() {
        const container = document.getElementById('google-voice-grid');
        if (!container) return;

        if (!this.googleVoices || this.googleVoices.length === 0) {
            container.innerHTML = '<div class="no-voices">No Google voices available. Please check your API key and try again.</div>';
            return;
        }

        container.innerHTML = '';

        this.googleVoices.forEach(voice => {
            const voiceCard = document.createElement('div');
            voiceCard.className = 'voice-card';
            voiceCard.dataset.voiceName = voice.name;

            if (this.currentGoogleVoice && this.currentGoogleVoice.name === voice.name) {
                voiceCard.classList.add('selected');
            }

            voiceCard.innerHTML = `
                <div class="voice-name">${voice.name}</div>
                <div class="voice-language">${voice.languageCodes.join(', ')}</div>
                <div class="voice-gender">${voice.ssmlGender || 'Unknown'}</div>
                <div class="voice-sample">Click to test</div>
            `;

            voiceCard.addEventListener('click', () => {
                this.selectGoogleVoice(voice);
            });

            container.appendChild(voiceCard);
        });
    }

    selectGoogleVoice(voice) {
        this.currentGoogleVoice = voice;

        // Update UI
        document.querySelectorAll('#google-voice-grid .voice-card').forEach(card => {
            card.classList.remove('selected');
        });

        const selectedCard = document.querySelector(`#google-voice-grid .voice-card[data-voice-name="${voice.name}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
        }

        // Save selection
        saveToLocalStorage('google-selected-voice', voice.name);

        this.showNotification(`Selected voice: ${voice.name}`, 'info');
    }

    async speakGoogle() {
        const textInput = document.getElementById('text-input-google');
        if (!textInput || !textInput.value.trim()) {
            this.showNotification('Please enter text to speak', 'warning');
            return;
        }

        if (!this.googleApiKey) {
            this.showNotification('Please enter your Google Cloud API key', 'warning');
            return;
        }

        if (!this.currentGoogleVoice) {
            this.showNotification('Please select a voice first', 'warning');
            return;
        }

        const text = textInput.value.trim();
        if (text.length > 5000) {
            this.showNotification('Text is too long (max 5000 characters)', 'warning');
            return;
        }

        // Stop any current speech
        this.stopGoogle();

        const speakButton = document.getElementById('speak-google-btn');
        const stopButton = document.getElementById('stop-google-btn');

        if (speakButton) speakButton.disabled = true;
        if (stopButton) stopButton.disabled = false;

        this.isGoogleSpeaking = true;

        try {
            const requestBody = {
                input: { text: text },
                voice: {
                    languageCode: this.currentGoogleVoice.languageCodes[0],
                    name: this.currentGoogleVoice.name,
                    ssmlGender: this.currentGoogleVoice.ssmlGender
                },
                audioConfig: {
                    audioEncoding: 'MP3',
                    speakingRate: this.googleRate,
                    pitch: this.googlePitch,
                    volumeGainDb: Math.log10(this.googleVolume) * 20
                }
            };

            const response = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${this.googleApiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            const audioContent = data.audioContent;

            // Convert base64 to audio
            const audioData = atob(audioContent);
            const arrayBuffer = new ArrayBuffer(audioData.length);
            const uint8Array = new Uint8Array(arrayBuffer);
            for (let i = 0; i < audioData.length; i++) {
                uint8Array[i] = audioData.charCodeAt(i);
            }

            const blob = new Blob([uint8Array], { type: 'audio/mp3' });
            const audioUrl = URL.createObjectURL(blob);

            this.googleAudio = new Audio(audioUrl);
            this.googleAudio.volume = this.googleVolume;

            this.googleAudio.addEventListener('ended', () => {
                this.onGoogleSpeechEnd();
            });

            this.googleAudio.addEventListener('error', (e) => {
                console.error('Audio playback error:', e);
                this.showNotification('Error playing audio', 'error');
                this.onGoogleSpeechEnd();
            });

            await this.googleAudio.play();

            // Add to history
            this.addToHistory(text, 'google', this.currentGoogleVoice.name);

            this.showNotification('Playing Google TTS audio...', 'success');

        } catch (error) {
            console.error('Error synthesizing speech:', error);
            this.showNotification(`Failed to synthesize speech: ${error.message}`, 'error');
            this.onGoogleSpeechEnd();
        }
    }

    stopGoogle() {
        if (this.googleAudio) {
            this.googleAudio.pause();
            this.googleAudio.currentTime = 0;
            URL.revokeObjectURL(this.googleAudio.src);
            this.googleAudio = null;
        }

        this.isGoogleSpeaking = false;
        this.updateGoogleButtons();
    }

    onGoogleSpeechEnd() {
        this.isGoogleSpeaking = false;
        this.updateGoogleButtons();
        this.showNotification('Google TTS playback finished', 'info');
    }

    updateGoogleButtons() {
        const speakButton = document.getElementById('speak-google-btn');
        const stopButton = document.getElementById('stop-google-btn');

        if (speakButton) {
            speakButton.disabled = this.isGoogleSpeaking;
            speakButton.textContent = this.isGoogleSpeaking ? 'Speaking...' : 'Speak';
        }

        if (stopButton) {
            stopButton.disabled = !this.isGoogleSpeaking;
        }
    }

    updateGoogleControls() {
        const rateSlider = document.getElementById('google-rate-slider');
        const pitchSlider = document.getElementById('google-pitch-slider');
        const volumeSlider = document.getElementById('google-volume-slider');
        const rateValue = document.getElementById('google-rate-value');
        const pitchValue = document.getElementById('google-pitch-value');
        const volumeValue = document.getElementById('google-volume-value');

        if (rateSlider) rateSlider.value = this.googleRate;
        if (pitchSlider) pitchSlider.value = this.googlePitch;
        if (volumeSlider) volumeSlider.value = this.googleVolume;

        if (rateValue) rateValue.textContent = this.googleRate.toFixed(1);
        if (pitchValue) pitchValue.textContent = this.googlePitch.toFixed(1);
        if (volumeValue) volumeValue.textContent = `${Math.round(this.googleVolume * 100)}%`;
    }

    updateGoogleCharacterCount() {
        const textInput = document.getElementById('text-input-google');
        const charCount = document.getElementById('google-char-count');

        if (textInput && charCount) {
            const count = textInput.value.length;
            charCount.textContent = count;
            charCount.classList.toggle('limit', count > 5000);
        }
    }

    updateGoogleWordCount() {
        const textInput = document.getElementById('text-input-google');
        const wordCount = document.getElementById('google-word-count');

        if (textInput && wordCount) {
            const words = textInput.value.trim().split(/\s+/).filter(word => word.length > 0);
            wordCount.textContent = words.length;
        }
    }

    initBasicSliders() {
        // Add event listeners for basic TTS sliders
        const rateSlider = document.getElementById('rate');
        const pitchSlider = document.getElementById('pitch');
        const volumeSlider = document.getElementById('volume');

        if (rateSlider) {
            rateSlider.addEventListener('input', (e) => {
                this.updateSliderValue(e.target);
                saveToLocalStorage('tts-rate', e.target.value);
            });
        }

        if (pitchSlider) {
            pitchSlider.addEventListener('input', (e) => {
                this.updateSliderValue(e.target);
                saveToLocalStorage('tts-pitch', e.target.value);
            });
        }

        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                this.updateSliderValue(e.target);
                saveToLocalStorage('tts-volume', e.target.value);
            });
        }

        // Load saved values
        const savedRate = getFromLocalStorage('tts-rate', '1');
        const savedPitch = getFromLocalStorage('tts-pitch', '1');
        const savedVolume = getFromLocalStorage('tts-volume', '1');

        if (rateSlider) rateSlider.value = savedRate;
        if (pitchSlider) pitchSlider.value = savedPitch;
        if (volumeSlider) volumeSlider.value = savedVolume;

        // Update displays
        if (rateSlider) this.updateSliderValue(rateSlider);
        if (pitchSlider) this.updateSliderValue(pitchSlider);
        if (volumeSlider) this.updateSliderValue(volumeSlider);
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

// Initialize TTS Tool when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, checking for TTS tool...');
    // Only initialize on TTS page
    const ttsToolElement = document.querySelector('.tts-tool');
    console.log('TTS tool element found:', ttsToolElement);
    if (ttsToolElement) {
        console.log('Initializing TTS tool...');
        window.ttsTool = new TTSTool();
        console.log('TTS tool initialized successfully');
    } else {
        console.log('TTS tool element not found, not initializing');
    }
});