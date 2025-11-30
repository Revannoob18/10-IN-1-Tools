// QR Code Generator Premium JavaScript

class QRCodeGenerator {
    constructor() {
        this.history = [];
        this.currentQR = null;
        this.scanResults = [];
        this.batchQRs = [];

        this.init();
    }

    init() {
        this.bindElements();
        this.loadSettings();
        this.loadHistory();
        this.setupEventListeners();
        this.initializeTabs();
        this.updateStatusBar();
    }

    bindElements() {
        // Tabs
        this.tabs = document.querySelectorAll('.qr-tabs .tab-btn');
        this.tabContents = document.querySelectorAll('.qr-content');

        // Generator elements
        this.qrText = document.getElementById('qr-text');
        this.qrSize = document.getElementById('qr-size');
        this.qrFormat = document.getElementById('qr-format');
        this.qrCorrection = document.getElementById('qr-correction');
        this.qrMargin = document.getElementById('qr-margin');
        this.qrDark = document.getElementById('qr-dark');
        this.qrAutoColor = document.getElementById('qr-auto-color');
        this.generateBtn = document.getElementById('generate-qr-btn');
        this.clearBtn = document.getElementById('clear-generator');
        this.copyUrlBtn = document.getElementById('copy-url');
        this.qrCanvas = document.getElementById('qr-canvas');
        this.qrSvg = document.getElementById('qr-svg');
        this.qrPlaceholder = document.getElementById('qr-placeholder');
        this.downloadBtn = document.getElementById('download-qr-btn');
        this.copyQrBtn = document.getElementById('copy-qr-btn');
        this.shareBtn = document.getElementById('share-qr-btn');
        this.saveBtn = document.getElementById('save-qr-btn');
        this.qrActions = document.getElementById('qr-actions');
        this.contentAnalysis = document.getElementById('content-analysis');
        this.entropyDisplay = document.getElementById('qr-entropy');
        this.capacityDisplay = document.getElementById('qr-capacity');

        // Scanner elements
        this.methodBtns = document.querySelectorAll('.method-btn');
        this.methodContents = document.querySelectorAll('.method-content');
        this.qrFile = document.getElementById('qr-file');
        this.uploadArea = document.getElementById('upload-area');
        this.cameraVideo = document.getElementById('camera-video');
        this.cameraCanvas = document.getElementById('camera-canvas');
        this.startCameraBtn = document.getElementById('start-camera-btn');
        this.captureBtn = document.getElementById('capture-btn');
        this.stopCameraBtn = document.getElementById('stop-camera-btn');
        this.scanResultsContainer = document.getElementById('scan-results');
        this.batchScan = document.getElementById('batch-scan');
        this.batchResultsList = document.getElementById('batch-results-list');
        this.exportBatchScanBtn = document.getElementById('export-batch-scan-btn');
        this.clearBatchScanBtn = document.getElementById('clear-batch-scan-btn');

        // Batch elements
        this.batchContent = document.getElementById('batch-content');
        this.batchSize = document.getElementById('batch-size');
        this.batchFormat = document.getElementById('batch-format');
        this.generateBatchBtn = document.getElementById('generate-batch-qr-btn');
        this.previewBatchBtn = document.getElementById('preview-batch-btn');
        this.batchGrid = document.getElementById('batch-grid');
        this.selectAllBatchBtn = document.getElementById('select-all-batch-btn');
        this.downloadBatchBtn = document.getElementById('download-batch-btn');
        this.zipBatchBtn = document.getElementById('zip-batch-btn');

        // History elements
        this.historyList = document.querySelector('.history-list');
        this.historyFilter = document.getElementById('history-filter');
        this.clearHistoryBtn = document.querySelector('.clear-history-btn');
        this.historyStats = document.querySelector('.history-stats');

        // Status bar
        this.totalGenerated = document.getElementById('total-generated');
        this.totalScanned = document.getElementById('total-scanned');
        this.lastActivity = document.getElementById('last-activity');
    }

    setupEventListeners() {
        // Tab switching
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });

        // Generator events
        this.qrText.addEventListener('input', this.debounce(() => this.analyzeContent(), 300));
        this.generateBtn.addEventListener('click', () => this.generateQR());
        this.clearBtn.addEventListener('click', () => this.clearGenerator());
        this.copyUrlBtn.addEventListener('click', () => this.copyUrl());
        this.downloadBtn.addEventListener('click', () => this.downloadQR());
        this.copyQrBtn.addEventListener('click', () => this.copyQR());
        this.shareBtn.addEventListener('click', () => this.shareQR());
        this.saveBtn.addEventListener('click', () => this.saveQR());

        // Scanner events
        this.methodBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchMethod(btn.dataset.method));
        });
        this.qrFile.addEventListener('change', () => this.handleFileSelect());
        this.setupDragDrop();
        this.startCameraBtn.addEventListener('click', () => this.startCamera());
        this.captureBtn.addEventListener('click', () => this.captureFromCamera());
        this.stopCameraBtn.addEventListener('click', () => this.stopCamera());
        this.exportBatchScanBtn.addEventListener('click', () => this.exportBatchScan());
        this.clearBatchScanBtn.addEventListener('click', () => this.clearBatchScan());

        // Batch events
        this.generateBatchBtn.addEventListener('click', () => this.generateBatch());
        this.previewBatchBtn.addEventListener('click', () => this.previewBatch());
        this.selectAllBatchBtn.addEventListener('click', () => this.selectAllBatch());
        this.downloadBatchBtn.addEventListener('click', () => this.downloadSelectedBatch());
        this.zipBatchBtn.addEventListener('click', () => this.downloadBatchZIP());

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

    switchMethod(method) {
        this.methodBtns.forEach(btn => btn.classList.remove('active'));
        this.methodContents.forEach(content => content.classList.remove('active'));

        const activeBtn = document.querySelector(`[data-method="${method}"]`);
        const activeContent = document.getElementById(`${method}-method`);

        if (activeBtn && activeContent) {
            activeBtn.classList.add('active');
            activeContent.classList.add('active');
        }
    }

    analyzeContent() {
        const text = this.qrText.value;
        if (!text) {
            this.contentAnalysis.style.display = 'none';
            return;
        }

        this.contentAnalysis.style.display = 'block';

        // Detect content type
        const contentType = this.detectContentType(text);
        const length = text.length;
        const entropy = this.calculateEntropy(text);
        const capacity = this.getQRCapacity(text);

        // Update displays
        document.getElementById('content-type').textContent = contentType;
        document.getElementById('content-length').textContent = length;
        document.getElementById('content-security').textContent = this.assessSecurity(text);
        this.entropyDisplay.textContent = `Entropy: ${entropy.toFixed(1)} bits`;
        this.capacityDisplay.textContent = `Capacity: ${capacity} chars`;
    }

    detectContentType(text) {
        if (/^https?:\/\//.test(text)) return 'URL';
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return 'Email';
        if (/^\+?[\d\s\-\(\)]+$/.test(text)) return 'Phone';
        if (/^WIFI:/.test(text.toUpperCase())) return 'WiFi';
        if (/^BEGIN:VCARD/.test(text.toUpperCase())) return 'Contact';
        if (/^[01]+$/.test(text)) return 'Binary';
        return 'Text';
    }

    calculateEntropy(text) {
        const charCount = {};
        for (const char of text) {
            charCount[char] = (charCount[char] || 0) + 1;
        }

        let entropy = 0;
        const len = text.length;
        for (const count of Object.values(charCount)) {
            const p = count / len;
            entropy -= p * Math.log2(p);
        }

        return entropy * len;
    }

    getQRCapacity(text) {
        // Simplified capacity calculation based on QR version and correction level
        const correctionLevel = this.qrCorrection.value;
        const capacities = { L: 2953, M: 2331, Q: 1663, H: 1273 };
        return Math.min(text.length, capacities[correctionLevel] || 2331);
    }

    assessSecurity(text) {
        if (text.includes('password') || text.includes('secret') || text.includes('key')) {
            return '⚠️ Sensitive';
        }
        if (/^https:\/\//.test(text)) return '🔒 Secure';
        if (/^http:\/\//.test(text)) return '⚠️ Insecure';
        return '✅ Safe';
    }

    generateQR() {
        const text = this.qrText.value.trim();
        if (!text) {
            this.showNotification('Please enter content to generate QR code', 'error');
            return;
        }

        const options = {
            text: text,
            size: parseInt(this.qrSize.value),
            format: this.qrFormat.value,
            correction: this.qrCorrection.value,
            margin: this.qrMargin.checked,
            dark: this.qrDark.checked,
            autoColor: this.qrAutoColor.checked
        };

        this.generateQRCode(options);
        this.addToHistory(text, 'generated');
        this.updateStatusBar();
    }

    generateQRCode(options) {
        // Clear previous
        this.qrCanvas.style.display = 'none';
        this.qrSvg.style.display = 'none';
        this.qrPlaceholder.style.display = 'flex';
        this.qrActions.style.display = 'none';

        try {
            const qrOptions = {
                text: options.text,
                width: options.size,
                height: options.size,
                colorDark: options.dark ? '#000000' : '#ffffff',
                colorLight: options.dark ? '#ffffff' : '#000000',
                correctLevel: QRCode.CorrectLevel[options.correction]
            };

            // Clear previous QR
            if (this.currentQR) {
                this.currentQR.clear();
            }

            // Generate QR
            this.currentQR = new QRCode(this.qrCanvas, qrOptions);

            // Show canvas and actions
            setTimeout(() => {
                this.qrPlaceholder.style.display = 'none';
                this.qrCanvas.style.display = 'block';
                this.qrActions.style.display = 'flex';

                // Add animation
                this.qrCanvas.style.animation = 'fadeIn 0.5s ease';
            }, 100);

            this.showNotification('QR code generated successfully!', 'success');

        } catch (error) {
            console.error('QR generation error:', error);
            this.showNotification('Failed to generate QR code', 'error');
        }
    }

    clearGenerator() {
        this.qrText.value = '';
        this.qrCanvas.style.display = 'none';
        this.qrSvg.style.display = 'none';
        this.qrPlaceholder.style.display = 'flex';
        this.qrActions.style.display = 'none';
        this.contentAnalysis.style.display = 'none';
        this.entropyDisplay.textContent = 'Entropy: 0 bits';
        this.capacityDisplay.textContent = 'Capacity: 0 chars';
    }

    copyUrl() {
        const text = this.qrText.value;
        if (!text) {
            this.showNotification('No content to copy', 'error');
            return;
        }

        this.copyToClipboard(text).then(() => {
            this.showNotification('Content copied to clipboard!', 'success');
        });
    }

    downloadQR() {
        if (!this.qrCanvas) return;

        const format = this.qrFormat.value;
        const canvas = this.qrCanvas;
        const link = document.createElement('a');

        link.download = `qrcode_${Date.now()}.${format}`;
        link.href = canvas.toDataURL(`image/${format}`);
        link.click();

        this.showNotification('QR code downloaded!', 'success');
    }

    copyQR() {
        if (!this.qrCanvas) return;

        this.qrCanvas.toBlob((blob) => {
            navigator.clipboard.write([
                new ClipboardItem({ 'image/png': blob })
            ]).then(() => {
                this.showNotification('QR code copied to clipboard!', 'success');
            });
        });
    }

    shareQR() {
        if (!this.qrCanvas) return;

        this.qrCanvas.toBlob((blob) => {
            const file = new File([blob], 'qrcode.png', { type: 'image/png' });
            const shareData = {
                title: 'QR Code',
                text: 'Check out this QR code',
                files: [file]
            };

            if (navigator.share && navigator.canShare(shareData)) {
                navigator.share(shareData);
            } else {
                this.showNotification('Sharing not supported on this device', 'error');
            }
        });
    }

    saveQR() {
        const text = this.qrText.value;
        if (!text) return;

        this.addToHistory(text, 'saved');
        this.showNotification('QR code saved to history!', 'success');
    }

    setupDragDrop() {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.uploadArea.addEventListener(eventName, this.preventDefaults.bind(this), false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            this.uploadArea.addEventListener(eventName, this.highlight.bind(this), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            this.uploadArea.addEventListener(eventName, this.unhighlight.bind(this), false);
        });

        this.uploadArea.addEventListener('drop', this.handleDrop.bind(this), false);
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    highlight() {
        this.uploadArea.classList.add('dragover');
    }

    unhighlight() {
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;

        if (files.length > 0) {
            this.qrFile.files = files;
            this.handleFileSelect();
        }
    }

    handleFileSelect() {
        const files = this.qrFile.files;
        if (files.length === 0) return;

        if (files.length === 1) {
            this.scanQRFromFile(files[0]);
        } else {
            this.scanBatch(files);
        }
    }

    scanQRFromFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const result = this.scanQRFromImage(img);
                if (result) {
                    this.displayScanResult(result, file.name);
                    this.addToHistory(result, 'scanned');
                    this.updateStatusBar();
                } else {
                    this.showNotification('No QR code found in image', 'error');
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    scanBatch(files) {
        this.batchScan.style.display = 'block';
        this.batchResultsList.innerHTML = '';

        let completed = 0;
        const total = files.length;

        Array.from(files).forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const result = this.scanQRFromImage(img);
                    this.displayBatchScanResult(result, file.name, index);
                    completed++;

                    if (completed === total) {
                        this.showNotification(`Scanned ${total} images`, 'success');
                    }
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    scanQRFromImage(img) {
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);

            return code ? code.data : null;
        } catch (error) {
            console.error('QR scanning error:', error);
            return null;
        }
    }

    displayScanResult(result, filename) {
        const item = document.createElement('div');
        item.className = 'scan-result-item';
        item.innerHTML = `
            <div class="scan-result-icon">📱</div>
            <div class="scan-result-content">
                <div class="scan-result-type">QR Code</div>
                <div class="scan-result-text">${this.escapeHtml(result)}</div>
                <div class="scan-result-meta">From: ${filename}</div>
                <div class="scan-result-actions">
                    <button class="action-btn copy-scan" title="Copy">
                        <span>📋</span>
                    </button>
                    <button class="action-btn generate-from-scan" title="Generate QR">
                        <span>🎨</span>
                    </button>
                    <button class="action-btn open-link" title="Open Link" style="display: ${result.startsWith('http') ? 'inline-flex' : 'none'}">
                        <span>🔗</span>
                    </button>
                </div>
            </div>
        `;

        // Add event listeners
        const copyBtn = item.querySelector('.copy-scan');
        const generateBtn = item.querySelector('.generate-from-scan');
        const openBtn = item.querySelector('.open-link');

        copyBtn.addEventListener('click', () => {
            this.copyToClipboard(result).then(() => {
                this.showNotification('Scanned content copied!', 'success');
            });
        });

        generateBtn.addEventListener('click', () => {
            this.qrText.value = result;
            this.switchTab('generator');
            this.generateQR();
        });

        if (openBtn) {
            openBtn.addEventListener('click', () => {
                window.open(result, '_blank');
            });
        }

        this.scanResultsContainer.innerHTML = '';
        this.scanResultsContainer.appendChild(item);
    }

    displayBatchScanResult(result, filename, index) {
        const item = document.createElement('div');
        item.className = 'batch-scan-item';
        item.innerHTML = `
            <div class="batch-scan-result">
                <div class="batch-scan-filename">${filename}</div>
                <div class="batch-scan-content">${result ? this.escapeHtml(result.substring(0, 50)) + (result.length > 50 ? '...' : '') : 'No QR code found'}</div>
                <div class="batch-scan-status">${result ? '✅ Found' : '❌ Not found'}</div>
            </div>
        `;

        this.batchResultsList.appendChild(item);
    }

    startCamera() {
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
            .then((stream) => {
                this.cameraVideo.srcObject = stream;
                this.cameraVideo.style.display = 'block';
                this.startCameraBtn.style.display = 'none';
                this.captureBtn.style.display = 'inline-flex';
                this.stopCameraBtn.style.display = 'inline-flex';
            })
            .catch((error) => {
                console.error('Camera error:', error);
                this.showNotification('Camera access denied or not available', 'error');
            });
    }

    captureFromCamera() {
        const canvas = this.cameraCanvas;
        const ctx = canvas.getContext('2d');
        canvas.width = this.cameraVideo.videoWidth;
        canvas.height = this.cameraVideo.videoHeight;
        ctx.drawImage(this.cameraVideo, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
            this.displayScanResult(code.data, 'Camera capture');
            this.addToHistory(code.data, 'scanned');
            this.updateStatusBar();
            this.stopCamera();
        } else {
            this.showNotification('No QR code detected', 'error');
        }
    }

    stopCamera() {
        if (this.cameraVideo.srcObject) {
            this.cameraVideo.srcObject.getTracks().forEach(track => track.stop());
        }
        this.cameraVideo.style.display = 'none';
        this.startCameraBtn.style.display = 'inline-flex';
        this.captureBtn.style.display = 'none';
        this.stopCameraBtn.style.display = 'none';
    }

    generateBatch() {
        const content = this.batchContent.value.trim();
        if (!content) {
            this.showNotification('Please enter content for batch generation', 'error');
            return;
        }

        const lines = content.split('\n').filter(line => line.trim());
        if (lines.length === 0) {
            this.showNotification('No valid content found', 'error');
            return;
        }

        if (lines.length > 50) {
            this.showNotification('Maximum 50 QR codes per batch', 'error');
            return;
        }

        this.batchGrid.innerHTML = '';
        this.batchQRs = [];

        const size = parseInt(this.batchSize.value);
        const format = this.batchFormat.value;

        lines.forEach((line, index) => {
            const item = document.createElement('div');
            item.className = 'batch-item';
            item.innerHTML = `
                <input type="checkbox" class="batch-item-checkbox" data-index="${index}">
                <div class="batch-qr-container">
                    <canvas class="batch-qr-canvas" width="${size}" height="${size}"></canvas>
                </div>
                <div class="batch-content-preview">${this.escapeHtml(line)}</div>
            `;

            this.batchGrid.appendChild(item);

            // Generate QR for this item
            const canvas = item.querySelector('.batch-qr-canvas');
            try {
                new QRCode(canvas, {
                    text: line,
                    width: size,
                    height: size,
                    colorDark: '#000000',
                    colorLight: '#ffffff',
                    correctLevel: QRCode.CorrectLevel.M
                });

                this.batchQRs.push({
                    content: line,
                    canvas: canvas,
                    format: format
                });
            } catch (error) {
                console.error('Batch QR generation error:', error);
                canvas.style.display = 'none';
                item.querySelector('.batch-content-preview').textContent = 'Error generating QR';
            }
        });

        this.showNotification(`Generated ${lines.length} QR codes`, 'success');
    }

    previewBatch() {
        // Same as generate for now
        this.generateBatch();
    }

    selectAllBatch() {
        const checkboxes = document.querySelectorAll('.batch-item-checkbox');
        const allChecked = Array.from(checkboxes).every(cb => cb.checked);

        checkboxes.forEach(cb => cb.checked = !allChecked);
    }

    downloadSelectedBatch() {
        const selectedItems = Array.from(document.querySelectorAll('.batch-item-checkbox:checked'));
        if (selectedItems.length === 0) {
            this.showNotification('Select QR codes to download', 'error');
            return;
        }

        selectedItems.forEach((checkbox, index) => {
            const itemIndex = parseInt(checkbox.dataset.index);
            const qrData = this.batchQRs[itemIndex];
            if (qrData) {
                setTimeout(() => {
                    const link = document.createElement('a');
                    link.download = `qrcode_${itemIndex + 1}.${qrData.format}`;
                    link.href = qrData.canvas.toDataURL(`image/${qrData.format}`);
                    link.click();
                }, index * 100); // Stagger downloads
            }
        });

        this.showNotification(`Downloading ${selectedItems.length} QR codes`, 'success');
    }

    downloadBatchZIP() {
        // This would require a ZIP library like JSZip
        this.showNotification('ZIP download requires additional library', 'error');
    }

    exportBatchScan() {
        const items = Array.from(document.querySelectorAll('.batch-scan-item'));
        const results = items.map(item => {
            const filename = item.querySelector('.batch-scan-filename').textContent;
            const content = item.querySelector('.batch-scan-content').textContent;
            const status = item.querySelector('.batch-scan-status').textContent;
            return `${filename}\t${content}\t${status}`;
        });

        const content = 'Filename\tContent\tStatus\n' + results.join('\n');
        const blob = new Blob([content], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `qr_scan_results_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showNotification('Scan results exported!', 'success');
    }

    clearBatchScan() {
        this.batchScan.style.display = 'none';
        this.batchResultsList.innerHTML = '';
    }

    addToHistory(content, action) {
        const entry = {
            id: Date.now(),
            content: content,
            action: action,
            timestamp: new Date().toISOString(),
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
                    <div class="empty-icon">📚</div>
                    <div class="empty-text">No QR code history yet</div>
                    <div class="empty-subtext">Your activities will appear here</div>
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
                    <div class="history-text">${this.maskContent(entry.content)}</div>
                    <div class="history-meta">
                        <span>${this.formatDate(entry.timestamp)}</span>
                        <span>${entry.action}</span>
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

            // Click to use content
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.history-actions')) {
                    this.qrText.value = entry.content;
                    this.switchTab('generator');
                    this.analyzeContent();
                }
            });

            this.historyList.appendChild(item);
        });

        this.updateHistoryStats();
    }

    getActionIcon(action) {
        const icons = {
            'generated': '🎨',
            'scanned': '📱',
            'saved': '⭐'
        };
        return icons[action] || '📝';
    }

    maskContent(content) {
        if (content.length <= 20) return content;
        return content.substring(0, 10) + '...' + content.substring(content.length - 10);
    }

    getFilteredHistory() {
        const filter = this.historyFilter.value;
        if (filter === 'all') return this.history;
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
        if (confirm('Are you sure you want to clear all QR code history?')) {
            this.history = [];
            this.saveHistory();
            this.updateHistoryUI();
            this.showNotification('History cleared', 'success');
        }
    }

    updateHistoryStats() {
        if (!this.historyStats) return;

        const total = this.history.length;
        const generated = this.history.filter(item => item.action === 'generated').length;
        const scanned = this.history.filter(item => item.action === 'scanned').length;
        const saved = this.history.filter(item => item.action === 'saved').length;

        const stats = [
            { selector: '.stat-generated', value: generated },
            { selector: '.stat-scanned', value: scanned },
            { selector: '.stat-saved', value: saved }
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

        const generated = this.history.filter(item => item.action === 'generated').length;
        const scanned = this.history.filter(item => item.action === 'scanned').length;
        const lastEntry = this.history[0];

        this.totalGenerated.textContent = generated;
        this.totalScanned.textContent = scanned;
        this.lastActivity.textContent = lastEntry ? this.formatDate(lastEntry.timestamp) : 'Never';
    }

    handleKeyboard(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'Enter':
                    e.preventDefault();
                    if (document.activeElement === this.qrText) {
                        this.generateQR();
                    }
                    break;
                case 'c':
                case 'C':
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.copyUrl();
                    }
                    break;
                case 's':
                case 'S':
                    if (e.shiftKey) {
                        e.preventDefault();
                        this.saveQR();
                    }
                    break;
            }
        }

        // Tab switching
        if (e.altKey) {
            const tabs = ['generator', 'scanner', 'batch', 'history'];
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

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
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
        const settings = {
            size: this.qrSize.value,
            format: this.qrFormat.value,
            correction: this.qrCorrection.value,
            margin: this.qrMargin.checked,
            dark: this.qrDark.checked,
            autoColor: this.qrAutoColor.checked,
            theme: 'black-white'
        };
        localStorage.setItem('qr-generator-settings', JSON.stringify(settings));
    }

    loadSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('qr-generator-settings') || '{}');

            if (settings.size) this.qrSize.value = settings.size;
            if (settings.format) this.qrFormat.value = settings.format;
            if (settings.correction) this.qrCorrection.value = settings.correction;
            if (settings.margin !== undefined) this.qrMargin.checked = settings.margin;
            if (settings.dark !== undefined) this.qrDark.checked = settings.dark;
            if (settings.autoColor !== undefined) this.qrAutoColor.checked = settings.autoColor;
        } catch (e) {
            console.warn('Failed to load settings:', e);
        }
    }

    saveHistory() {
        try {
            localStorage.setItem('qr-generator-history', JSON.stringify(this.history));
        } catch (e) {
            console.warn('Failed to save history:', e);
        }
    }

    loadHistory() {
        try {
            this.history = JSON.parse(localStorage.getItem('qr-generator-history') || '[]');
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
    new QRCodeGenerator();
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