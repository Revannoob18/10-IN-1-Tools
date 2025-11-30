// STT Tool - Speech to Text with Advanced Features
class STTTool {
    constructor() {
        this.recognition = null;
        this.isRecording = false;
        this.isPaused = false;
        this.transcript = '';
        this.confidence = 0;
        this.startTime = null;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.canvas = null;
        this.canvasContext = null;
        this.audioContext = null;
        this.analyser = null;
        this.dataArray = null;
        this.animationId = null;
        this.history = JSON.parse(localStorage.getItem('stt-history') || '[]');
        this.currentTab = 'basic';

        this.initializeElements();
        this.setupEventListeners();
        this.initializeSpeechRecognition();
        this.initializeCanvas();
        this.loadHistory();
        this.updateStats();
    }

    initializeElements() {
        // Tabs
        this.tabs = document.querySelectorAll('.stt-tabs .tab-btn');
        this.tabContents = document.querySelectorAll('.stt-content');

        // Basic tab elements
        this.recordBtn = document.getElementById('record-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resumeBtn = document.getElementById('resume-btn');
        this.stopBtn = document.getElementById('stop-btn');
        this.timeDisplay = document.getElementById('time-display');
        this.outputTextarea = document.getElementById('output-textarea');
        this.wordCount = document.getElementById('word-count');
        this.confidenceDisplay = document.getElementById('confidence-display');
        this.copyBtn = document.getElementById('copy-btn');
        this.clearBtn = document.getElementById('clear-btn');
        this.downloadBtn = document.getElementById('download-btn');

        // Advanced tab elements
        this.languageSelect = document.getElementById('language-select');
        this.continuousMode = document.getElementById('continuous-mode');
        this.interimResults = document.getElementById('interim-results');
        this.maxAlternatives = document.getElementById('max-alternatives');
        this.vadEnabled = document.getElementById('vad-enabled');
        this.vadSensitivity = document.getElementById('vad-sensitivity');
        this.vadThreshold = document.getElementById('vad-threshold');
        this.vadIndicator = document.getElementById('vad-indicator');

        // Batch tab elements
        this.uploadZone = document.getElementById('upload-zone');
        this.fileInput = document.getElementById('file-input');
        this.batchQueue = document.getElementById('batch-queue');
        this.batchStartBtn = document.getElementById('batch-start-btn');
        this.batchStopBtn = document.getElementById('batch-stop-btn');
        this.batchProgress = document.getElementById('batch-progress');
        this.progressFill = document.querySelector('.progress-fill');
        this.progressText = document.querySelector('.progress-text');
        this.progressPercent = document.querySelector('.progress-percent');

        // History tab elements
        this.historyList = document.getElementById('history-list');
        this.historyFilter = document.getElementById('history-filter');
        this.clearHistoryBtn = document.getElementById('clear-history-btn');

        // Status bar elements
        this.statusItems = document.querySelectorAll('.status-item');
    }

    setupEventListeners() {
        // Tab switching
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });

        // Basic controls
        this.recordBtn.addEventListener('click', () => this.startRecording());
        this.pauseBtn.addEventListener('click', () => this.pauseRecording());
        this.resumeBtn.addEventListener('click', () => this.resumeRecording());
        this.stopBtn.addEventListener('click', () => this.stopRecording());
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.clearBtn.addEventListener('click', () => this.clearOutput());
        this.downloadBtn.addEventListener('click', () => this.downloadTranscript());

        // Advanced controls
        this.languageSelect.addEventListener('change', () => this.updateLanguage());
        this.continuousMode.addEventListener('change', () => this.updateContinuousMode());
        this.interimResults.addEventListener('change', () => this.updateInterimResults());
        this.maxAlternatives.addEventListener('change', () => this.updateMaxAlternatives());
        this.vadEnabled.addEventListener('change', () => this.updateVADEnabled());
        this.vadSensitivity.addEventListener('input', () => this.updateVADSensitivity());
        this.vadThreshold.addEventListener('input', () => this.updateVADThreshold());

        // Batch controls
        this.uploadZone.addEventListener('click', () => this.fileInput.click());
        this.uploadZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadZone.addEventListener('drop', (e) => this.handleDrop(e));
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        this.batchStartBtn.addEventListener('click', () => this.startBatchProcessing());
        this.batchStopBtn.addEventListener('click', () => this.stopBatchProcessing());

        // History controls
        this.historyFilter.addEventListener('change', () => this.filterHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Output textarea
        this.outputTextarea.addEventListener('input', () => this.updateWordCount());
    }

    initializeSpeechRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.showError('Speech recognition is not supported in this browser.');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();

        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = this.languageSelect.value;
        this.recognition.maxAlternatives = parseInt(this.maxAlternatives.value);

        this.recognition.onstart = () => this.onRecognitionStart();
        this.recognition.onresult = (event) => this.onRecognitionResult(event);
        this.recognition.onend = () => this.onRecognitionEnd();
        this.recognition.onerror = (event) => this.onRecognitionError(event);
    }

    initializeCanvas() {
        this.canvas = document.getElementById('waveform-canvas');
        if (this.canvas) {
            this.canvasContext = this.canvas.getContext('2d');
            this.canvas.width = this.canvas.offsetWidth;
            this.canvas.height = this.canvas.offsetHeight;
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
            content.classList.toggle('active', content.id === `${tabName}-tab`);
        });

        // Update status
        this.updateStatus('Tab switched to ' + tabName);
    }

    startRecording() {
        if (!this.recognition) {
            this.showError('Speech recognition is not available.');
            return;
        }

        try {
            this.recognition.start();
            this.isRecording = true;
            this.isPaused = false;
            this.startTime = Date.now();
            this.updateUI();
            this.startTimer();
            this.startWaveform();
            this.updateStatus('Recording started');
        } catch (error) {
            this.showError('Failed to start recording: ' + error.message);
        }
    }

    pauseRecording() {
        if (this.recognition && this.isRecording) {
            this.recognition.stop();
            this.isPaused = true;
            this.updateUI();
            this.stopTimer();
            this.stopWaveform();
            this.updateStatus('Recording paused');
        }
    }

    resumeRecording() {
        if (this.isPaused) {
            this.startRecording();
        }
    }

    stopRecording() {
        if (this.recognition && this.isRecording) {
            this.recognition.stop();
            this.isRecording = false;
            this.isPaused = false;
            this.updateUI();
            this.stopTimer();
            this.stopWaveform();
            this.saveToHistory();
            this.updateStatus('Recording stopped');
        }
    }

    onRecognitionStart() {
        this.updateStatus('Listening...');
    }

    onRecognitionResult(event) {
        let finalTranscript = '';
        let interimTranscript = '';
        let maxConfidence = 0;

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            const confidence = event.results[i][0].confidence;

            if (event.results[i].isFinal) {
                finalTranscript += transcript;
                maxConfidence = Math.max(maxConfidence, confidence);
            } else {
                interimTranscript += transcript;
            }
        }

        if (finalTranscript) {
            this.transcript += finalTranscript;
            this.confidence = maxConfidence;
        }

        this.updateOutput(finalTranscript, interimTranscript);
        this.updateConfidence();
        this.updateWordCount();
    }

    onRecognitionEnd() {
        this.isRecording = false;
        this.isPaused = false;
        this.updateUI();
        this.stopTimer();
        this.stopWaveform();

        if (!this.isPaused) {
            this.updateStatus('Recording completed');
        }
    }

    onRecognitionError(event) {
        this.showError('Speech recognition error: ' + event.error);
        this.stopRecording();
    }

    updateOutput(finalTranscript, interimTranscript) {
        const displayText = this.transcript + interimTranscript;
        this.outputTextarea.value = displayText;

        // Highlight interim results
        const textOverlay = document.querySelector('.text-overlay');
        if (textOverlay) {
            textOverlay.textContent = displayText;
            textOverlay.classList.toggle('highlighting', interimTranscript.length > 0);
        }
    }

    updateConfidence() {
        if (this.confidenceDisplay) {
            const confidencePercent = Math.round(this.confidence * 100);
            this.confidenceDisplay.textContent = `Confidence: ${confidencePercent}%`;
        }
    }

    updateWordCount() {
        if (this.wordCount) {
            const words = this.outputTextarea.value.trim().split(/\s+/).filter(word => word.length > 0);
            this.wordCount.textContent = `Words: ${words.length}`;
        }
    }

    updateUI() {
        const recording = this.isRecording && !this.isPaused;

        this.recordBtn.disabled = recording;
        this.pauseBtn.disabled = !recording;
        this.resumeBtn.disabled = !this.isPaused;
        this.stopBtn.disabled = !recording && !this.isPaused;

        // Update recording indicator
        const indicator = document.querySelector('.recording-indicator');
        if (indicator) {
            indicator.style.display = recording ? 'flex' : 'none';
        }
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.elapsedTime = Date.now() - this.startTime;
            this.updateTimeDisplay();
        }, 100);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    updateTimeDisplay() {
        const seconds = Math.floor(this.elapsedTime / 1000);
        const minutes = Math.floor(seconds / 60);
        const displaySeconds = seconds % 60;
        this.timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${displaySeconds.toString().padStart(2, '0')}`;
    }

    startWaveform() {
        if (!this.canvas || !this.canvasContext) return;

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;
            this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

            navigator.mediaDevices.getUserMedia({ audio: true })
                .then(stream => {
                    const source = this.audioContext.createMediaStreamSource(stream);
                    source.connect(this.analyser);
                    this.drawWaveform();
                })
                .catch(error => {
                    console.warn('Could not access microphone for waveform:', error);
                });
        } catch (error) {
            console.warn('Web Audio API not supported for waveform visualization');
        }
    }

    drawWaveform() {
        if (!this.analyser || !this.dataArray || !this.canvasContext) return;

        this.animationId = requestAnimationFrame(() => this.drawWaveform());

        this.analyser.getByteFrequencyData(this.dataArray);

        this.canvasContext.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.canvasContext.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.canvasContext.fillStyle = '#ffffff';
        this.canvasContext.strokeStyle = '#ffffff';

        const barWidth = (this.canvas.width / this.dataArray.length) * 2.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < this.dataArray.length; i++) {
            barHeight = (this.dataArray[i] / 255) * this.canvas.height;

            this.canvasContext.fillRect(x, this.canvas.height - barHeight, barWidth, barHeight);
            x += barWidth + 1;
        }
    }

    stopWaveform() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }

        if (this.audioContext && this.audioContext.state !== 'closed') {
            this.audioContext.close();
            this.audioContext = null;
        }

        // Clear canvas
        if (this.canvasContext) {
            this.canvasContext.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.canvasContext.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    updateLanguage() {
        if (this.recognition) {
            this.recognition.lang = this.languageSelect.value;
            this.updateStatus('Language changed to ' + this.getLanguageName(this.languageSelect.value));
        }
    }

    updateContinuousMode() {
        if (this.recognition) {
            this.recognition.continuous = this.continuousMode.checked;
        }
    }

    updateInterimResults() {
        if (this.recognition) {
            this.recognition.interimResults = this.interimResults.checked;
        }
    }

    updateMaxAlternatives() {
        if (this.recognition) {
            this.recognition.maxAlternatives = parseInt(this.maxAlternatives.value);
        }
    }

    updateVADEnabled() {
        // Voice Activity Detection implementation would go here
        const enabled = this.vadEnabled.checked;
        this.vadIndicator.textContent = enabled ? 'VAD: Active' : 'VAD: Disabled';
        this.updateStatus('Voice Activity Detection ' + (enabled ? 'enabled' : 'disabled'));
    }

    updateVADSensitivity() {
        // Update VAD sensitivity slider value display
        const value = this.vadSensitivity.value;
        const valueDisplay = this.vadSensitivity.parentElement.querySelector('.slider-value');
        if (valueDisplay) {
            valueDisplay.textContent = value;
        }
    }

    updateVADThreshold() {
        // Update VAD threshold slider value display
        const value = this.vadThreshold.value;
        const valueDisplay = this.vadThreshold.parentElement.querySelector('.slider-value');
        if (valueDisplay) {
            valueDisplay.textContent = value;
        }
    }

    copyToClipboard() {
        const text = this.outputTextarea.value;
        if (text) {
            navigator.clipboard.writeText(text).then(() => {
                this.showSuccess('Text copied to clipboard');
            }).catch(() => {
                // Fallback for older browsers
                this.outputTextarea.select();
                document.execCommand('copy');
                this.showSuccess('Text copied to clipboard');
            });
        }
    }

    clearOutput() {
        this.transcript = '';
        this.outputTextarea.value = '';
        this.confidence = 0;
        this.updateConfidence();
        this.updateWordCount();
        this.updateStatus('Output cleared');
    }

    downloadTranscript() {
        const text = this.outputTextarea.value;
        if (!text) {
            this.showError('No text to download');
            return;
        }

        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transcript_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.updateStatus('Transcript downloaded');
    }

    saveToHistory() {
        if (!this.transcript.trim()) return;

        const historyItem = {
            id: Date.now(),
            text: this.transcript,
            confidence: this.confidence,
            timestamp: new Date().toISOString(),
            duration: this.elapsedTime,
            language: this.languageSelect.value,
            wordCount: this.transcript.trim().split(/\s+/).length
        };

        this.history.unshift(historyItem);

        // Keep only last 100 items
        if (this.history.length > 100) {
            this.history = this.history.slice(0, 100);
        }

        localStorage.setItem('stt-history', JSON.stringify(this.history));
        this.loadHistory();
        this.updateStats();
    }

    loadHistory() {
        this.historyList.innerHTML = '';

        if (this.history.length === 0) {
            this.historyList.innerHTML = '<div class="no-history">No transcription history yet</div>';
            return;
        }

        this.history.forEach(item => {
            const historyItem = this.createHistoryItem(item);
            this.historyList.appendChild(historyItem);
        });
    }

    createHistoryItem(item) {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <div class="history-icon">📝</div>
            <div class="history-content">
                <div class="history-text">${item.text.substring(0, 100)}${item.text.length > 100 ? '...' : ''}</div>
                <div class="history-meta">
                    <span>${new Date(item.timestamp).toLocaleString()}</span>
                    <span>${item.wordCount} words</span>
                    <span>${Math.round(item.confidence * 100)}% confidence</span>
                </div>
            </div>
            <div class="history-actions">
                <button class="history-play" onclick="sttTool.playHistoryItem(${item.id})">▶️</button>
                <button class="history-delete" onclick="sttTool.deleteHistoryItem(${item.id})">🗑️</button>
            </div>
        `;

        div.addEventListener('click', (e) => {
            if (!e.target.closest('.history-actions')) {
                this.loadHistoryItem(item);
            }
        });

        return div;
    }

    loadHistoryItem(item) {
        this.transcript = item.text;
        this.outputTextarea.value = item.text;
        this.confidence = item.confidence;
        this.updateConfidence();
        this.updateWordCount();
        this.switchTab('basic');
        this.updateStatus('History item loaded');
    }

    playHistoryItem(id) {
        const item = this.history.find(h => h.id === id);
        if (item) {
            // In a real implementation, this would play back the audio
            this.showSuccess('Playback feature coming soon!');
        }
    }

    deleteHistoryItem(id) {
        this.history = this.history.filter(h => h.id !== id);
        localStorage.setItem('stt-history', JSON.stringify(this.history));
        this.loadHistory();
        this.updateStats();
        this.updateStatus('History item deleted');
    }

    filterHistory() {
        const filter = this.historyFilter.value;
        let filteredHistory = this.history;

        switch (filter) {
            case 'today':
                const today = new Date().toDateString();
                filteredHistory = this.history.filter(item =>
                    new Date(item.timestamp).toDateString() === today
                );
                break;
            case 'week':
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                filteredHistory = this.history.filter(item =>
                    new Date(item.timestamp) > weekAgo
                );
                break;
            case 'month':
                const monthAgo = new Date();
                monthAgo.setMonth(monthAgo.getMonth() - 1);
                filteredHistory = this.history.filter(item =>
                    new Date(item.timestamp) > monthAgo
                );
                break;
            default:
                filteredHistory = this.history;
        }

        this.historyList.innerHTML = '';
        if (filteredHistory.length === 0) {
            this.historyList.innerHTML = '<div class="no-history">No items match the selected filter</div>';
        } else {
            filteredHistory.forEach(item => {
                const historyItem = this.createHistoryItem(item);
                this.historyList.appendChild(historyItem);
            });
        }
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all history?')) {
            this.history = [];
            localStorage.removeItem('stt-history');
            this.loadHistory();
            this.updateStats();
            this.updateStatus('History cleared');
        }
    }

    updateStats() {
        const totalTranscripts = this.history.length;
        const totalWords = this.history.reduce((sum, item) => sum + item.wordCount, 0);
        const avgConfidence = this.history.length > 0
            ? Math.round((this.history.reduce((sum, item) => sum + item.confidence, 0) / this.history.length) * 100)
            : 0;

        // Update stat displays
        const statElements = document.querySelectorAll('.stat-number');
        if (statElements.length >= 3) {
            statElements[0].textContent = totalTranscripts;
            statElements[1].textContent = totalWords;
            statElements[2].textContent = avgConfidence + '%';
        }
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadZone.classList.add('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadZone.classList.remove('dragover');

        const files = e.dataTransfer.files;
        this.processBatchFiles(files);
    }

    handleFileSelect(e) {
        const files = e.target.files;
        this.processBatchFiles(files);
    }

    processBatchFiles(files) {
        Array.from(files).forEach(file => {
            if (this.isValidAudioFile(file)) {
                this.addToBatchQueue(file);
            } else {
                this.showError(`Invalid file type: ${file.name}`);
            }
        });
    }

    isValidAudioFile(file) {
        const validTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/webm'];
        return validTypes.includes(file.type) || file.name.match(/\.(wav|mp3|ogg|webm|m4a)$/i);
    }

    addToBatchQueue(file) {
        const fileItem = document.createElement('div');
        fileItem.className = 'batch-file-item';
        fileItem.dataset.fileId = Date.now();

        fileItem.innerHTML = `
            <div class="batch-file-icon">🎵</div>
            <div class="batch-file-info">
                <div class="batch-file-name">${file.name}</div>
                <div class="batch-file-size">${this.formatFileSize(file.size)}</div>
                <div class="batch-file-status">Queued</div>
            </div>
            <button class="batch-file-remove" onclick="sttTool.removeFromBatch(${fileItem.dataset.fileId})">×</button>
        `;

        // Store file reference
        fileItem._file = file;

        this.batchQueue.appendChild(fileItem);
        this.updateStatus(`Added ${file.name} to batch queue`);
    }

    removeFromBatch(fileId) {
        const fileItem = this.batchQueue.querySelector(`[data-file-id="${fileId}"]`);
        if (fileItem) {
            fileItem.remove();
            this.updateStatus('File removed from batch queue');
        }
    }

    startBatchProcessing() {
        const fileItems = this.batchQueue.querySelectorAll('.batch-file-item');
        if (fileItems.length === 0) {
            this.showError('No files in batch queue');
            return;
        }

        this.batchStartBtn.disabled = true;
        this.batchStopBtn.disabled = false;
        this.batchProgress.style.display = 'block';

        let processed = 0;
        const total = fileItems.length;

        const processNext = () => {
            if (processed >= total) {
                this.finishBatchProcessing();
                return;
            }

            const fileItem = fileItems[processed];
            fileItem.querySelector('.batch-file-status').textContent = 'Processing...';

            // Simulate processing (in real implementation, this would process the audio file)
            setTimeout(() => {
                fileItem.querySelector('.batch-file-status').textContent = 'Completed';
                processed++;
                this.updateBatchProgress(processed, total);
                processNext();
            }, 2000 + Math.random() * 3000); // Random processing time
        };

        processNext();
    }

    updateBatchProgress(processed, total) {
        const percent = Math.round((processed / total) * 100);
        this.progressFill.style.width = percent + '%';
        this.progressPercent.textContent = percent + '%';
        this.progressText.textContent = `Processing ${processed}/${total} files`;
    }

    finishBatchProcessing() {
        this.batchStartBtn.disabled = false;
        this.batchStopBtn.disabled = true;
        this.updateStatus('Batch processing completed');
        setTimeout(() => {
            this.batchProgress.style.display = 'none';
        }, 3000);
    }

    stopBatchProcessing() {
        this.batchStartBtn.disabled = false;
        this.batchStopBtn.disabled = true;
        this.batchProgress.style.display = 'none';
        this.updateStatus('Batch processing stopped');
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    getLanguageName(code) {
        const languages = {
            'en-US': 'English (US)',
            'en-GB': 'English (UK)',
            'es-ES': 'Spanish',
            'fr-FR': 'French',
            'de-DE': 'German',
            'it-IT': 'Italian',
            'pt-BR': 'Portuguese (Brazil)',
            'ja-JP': 'Japanese',
            'ko-KR': 'Korean',
            'zh-CN': 'Chinese (Mandarin)'
        };
        return languages[code] || code;
    }

    updateStatus(message) {
        this.statusItems.forEach(item => {
            if (item.querySelector('.status-text')) {
                item.querySelector('.status-text').textContent = message;
            }
        });
    }

    showError(message) {
        this.updateStatus('Error: ' + message);
        console.error(message);
        // In a real implementation, you might show a toast notification
    }

    showSuccess(message) {
        this.updateStatus(message);
        // In a real implementation, you might show a success toast
    }
}

// Initialize STT Tool when DOM is loaded
let sttTool;
document.addEventListener('DOMContentLoaded', () => {
    sttTool = new STTTool();
});