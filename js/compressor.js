// Image Compressor Premium JavaScript
class ImageCompressor {
    constructor() {
        this.selectedFiles = [];
        this.compressedFiles = [];
        this.history = this.loadHistory();
        this.settings = this.loadSettings();
        this.currentTab = 'compressor';
        this.selectedImages = new Set();
        this.compressionQueue = [];
        this.isCompressing = false;

        this.initializeElements();
        this.setupEventListeners();
        this.updateStatusBar();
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
        this.imagesProcessed = document.getElementById('images-processed');
        this.spaceSaved = document.getElementById('space-saved');
        this.compressionRatio = document.getElementById('compression-ratio');

        // Upload elements
        this.imageInput = document.getElementById('image-input');
        this.uploadSection = document.querySelector('.upload-section');
        this.fileCount = document.getElementById('file-count');
        this.totalSize = document.getElementById('total-size');

        // Compression options
        this.qualityInput = document.getElementById('quality');
        this.qualityValue = document.getElementById('quality-value');
        this.compressionLevel = document.getElementById('compression-level');
        this.maxWidthInput = document.getElementById('max-width');
        this.maxHeightInput = document.getElementById('max-height');
        this.maintainAspect = document.getElementById('maintain-aspect');
        this.outputFormat = document.getElementById('output-format');
        this.maxFileSize = document.getElementById('max-file-size');
        this.addWatermark = document.getElementById('add-watermark');

        // Batch actions
        this.selectAllBtn = document.getElementById('select-all-btn');
        this.clearSelectionBtn = document.getElementById('clear-selection-btn');
        this.removeSelectedBtn = document.getElementById('remove-selected-btn');
        this.previewBatchBtn = document.getElementById('preview-batch-btn');

        // Image list
        this.imageList = document.getElementById('image-list');

        // Compression controls
        this.compressBtn = document.getElementById('compress-btn');
        this.compressSelectedBtn = document.getElementById('compress-selected-btn');
        this.downloadAllBtn = document.getElementById('download-all-btn');
        this.downloadSelectedBtn = document.getElementById('download-selected-btn');

        // Progress
        this.progressContainer = document.getElementById('progress-container');
        this.progressText = document.getElementById('progress-text');
        this.progressPercent = document.getElementById('progress-percent');
        this.progressFill = document.getElementById('progress-fill');

        // History
        this.historyFilter = document.getElementById('history-filter');
        this.exportHistoryBtn = document.getElementById('export-history-btn');
        this.clearHistoryBtn = document.getElementById('clear-history-btn');
        this.historyList = document.querySelector('.history-list');
        this.historyStats = {
            total: document.getElementById('total-sessions-stat'),
            images: document.getElementById('total-images-stat'),
            space: document.getElementById('total-space-stat'),
            avg: document.getElementById('avg-compression-stat')
        };

        // Settings
        this.settingsElements = {
            autoCompress: document.getElementById('auto-compress'),
            showPreviews: document.getElementById('show-previews'),
            confirmOverwrite: document.getElementById('confirm-overwrite'),
            keepOriginals: document.getElementById('keep-originals'),
            maxConcurrent: document.getElementById('max-concurrent'),
            useWebWorker: document.getElementById('use-web-worker'),
            enableProgress: document.getElementById('enable-progress'),
            notifyCompletion: document.getElementById('notify-completion'),
            playSounds: document.getElementById('play-sounds'),
            showBrowserNotifications: document.getElementById('show-browser-notifications'),
            exportSettings: document.getElementById('export-settings-btn'),
            importSettings: document.getElementById('import-settings-btn'),
            resetSettings: document.getElementById('reset-settings-btn'),
            theme: document.getElementById('theme-select'),
            fontSize: document.getElementById('font-size-select')
        };
    }

    setupEventListeners() {
        // Tab switching
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.tab));
        });

        // File upload
        this.imageInput.addEventListener('change', (e) => this.handleFileSelection(e.target.files));

        // Quality slider
        this.qualityInput.addEventListener('input', () => {
            this.qualityValue.textContent = Math.round(this.qualityInput.value * 100) + '%';
        });

        // Batch actions
        this.selectAllBtn.addEventListener('click', () => this.selectAllImages());
        this.clearSelectionBtn.addEventListener('click', () => this.clearSelection());
        this.removeSelectedBtn.addEventListener('click', () => this.removeSelectedImages());
        this.previewBatchBtn.addEventListener('click', () => this.previewBatch());

        // Compression controls
        this.compressBtn.addEventListener('click', () => this.compressImages());
        this.compressSelectedBtn.addEventListener('click', () => this.compressSelectedImages());
        this.downloadAllBtn.addEventListener('click', () => this.downloadAll());
        this.downloadSelectedBtn.addEventListener('click', () => this.downloadSelected());

        // History
        this.historyFilter.addEventListener('change', () => this.filterHistory());
        this.exportHistoryBtn.addEventListener('click', () => this.exportHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Settings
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

        // Drag and drop
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.uploadSection.addEventListener(eventName, this.preventDefaults.bind(this), false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            this.uploadSection.addEventListener(eventName, this.highlight.bind(this), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            this.uploadSection.addEventListener(eventName, this.unhighlight.bind(this), false);
        });

        this.uploadSection.addEventListener('drop', this.handleDrop.bind(this), false);

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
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

    handleFileSelection(files) {
        const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));

        if (imageFiles.length === 0) {
            this.showNotification('No valid image files selected', 'error');
            return;
        }

        // Check file size limits
        const maxFileSize = 50 * 1024 * 1024; // 50MB per file
        const oversizedFiles = imageFiles.filter(file => file.size > maxFileSize);

        if (oversizedFiles.length > 0) {
            this.showNotification(`Some files are too large (max 50MB per file). ${oversizedFiles.length} files skipped.`, 'warning');
            imageFiles = imageFiles.filter(file => file.size <= maxFileSize);
        }

        this.selectedFiles.push(...imageFiles);
        this.updateFileInfo();
        this.renderImageList();

        if (this.settings.autoCompress && imageFiles.length > 0) {
            setTimeout(() => this.compressImages(), 500);
        }

        this.showNotification(`${imageFiles.length} image(s) added successfully`, 'success');
    }

    updateFileInfo() {
        const count = this.selectedFiles.length;
        const totalSize = this.selectedFiles.reduce((sum, file) => sum + file.size, 0);

        this.fileCount.textContent = count === 0 ? 'No files selected' : `${count} file${count !== 1 ? 's' : ''} selected`;
        this.totalSize.textContent = this.formatFileSize(totalSize);
    }

    renderImageList() {
        if (this.selectedFiles.length === 0) {
            this.imageList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🖼️</div>
                    <div class="empty-text">No images selected</div>
                    <div class="empty-subtext">Choose images above to start compressing</div>
                </div>
            `;
            return;
        }

        this.imageList.innerHTML = '';

        this.selectedFiles.forEach((file, index) => {
            const item = document.createElement('div');
            item.className = `image-item ${this.selectedImages.has(index) ? 'selected' : ''}`;
            item.dataset.index = index;

            item.innerHTML = `
                <div class="image-preview">
                    <img src="${URL.createObjectURL(file)}" alt="${file.name}" loading="lazy">
                    ${this.selectedImages.has(index) ? '<div class="selection-indicator">✓</div>' : ''}
                </div>
                <div class="image-info">
                    <p><strong>${this.truncateFileName(file.name)}</strong></p>
                    <p>Size: ${this.formatFileSize(file.size)}</p>
                    <div class="compression-status" id="status-${index}">
                        Ready to compress
                    </div>
                </div>
                <div class="image-actions">
                    <button class="action-btn" onclick="imageCompressor.previewImage(${index})" title="Preview">👁️</button>
                    <button class="action-btn" onclick="imageCompressor.removeImage(${index})" title="Remove">🗑️</button>
                    <button class="action-btn" onclick="imageCompressor.toggleSelection(${index})" title="Select">
                        ${this.selectedImages.has(index) ? '☑️' : '☐'}
                    </button>
                </div>
            `;

            // Add click handler for selection
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.action-btn')) {
                    this.toggleSelection(index);
                }
            });

            this.imageList.appendChild(item);
        });

        this.updateBatchControls();
    }

    truncateFileName(name, maxLength = 20) {
        if (name.length <= maxLength) return name;
        return name.substring(0, maxLength - 3) + '...';
    }

    selectAllImages() {
        this.selectedFiles.forEach((_, index) => this.selectedImages.add(index));
        this.renderImageList();
        this.showNotification('All images selected', 'info');
    }

    clearSelection() {
        this.selectedImages.clear();
        this.renderImageList();
        this.showNotification('Selection cleared', 'info');
    }

    removeSelectedImages() {
        if (this.selectedImages.size === 0) return;

        const indices = Array.from(this.selectedImages).sort((a, b) => b - a);
        indices.forEach(index => {
            this.selectedFiles.splice(index, 1);
        });

        this.selectedImages.clear();
        this.updateFileInfo();
        this.renderImageList();
        this.showNotification(`${indices.length} image(s) removed`, 'info');
    }

    toggleSelection(index) {
        if (this.selectedImages.has(index)) {
            this.selectedImages.delete(index);
        } else {
            this.selectedImages.add(index);
        }
        this.renderImageList();
    }

    updateBatchControls() {
        const hasSelection = this.selectedImages.size > 0;
        const hasFiles = this.selectedFiles.length > 0;

        this.compressSelectedBtn.style.display = hasSelection ? 'inline-flex' : 'none';
        this.downloadSelectedBtn.style.display = hasSelection ? 'inline-flex' : 'none';
        this.removeSelectedBtn.disabled = !hasSelection;
        this.clearSelectionBtn.disabled = !hasSelection;
        this.previewBatchBtn.disabled = !hasSelection;

        this.compressBtn.disabled = !hasFiles;
        this.selectAllBtn.disabled = !hasFiles;
    }

    async compressImages() {
        if (this.selectedFiles.length === 0) {
            this.showNotification('No images to compress', 'error');
            return;
        }

        if (this.isCompressing) {
            this.showNotification('Compression already in progress', 'warning');
            return;
        }

        await this.performCompression(this.selectedFiles);
    }

    async compressSelectedImages() {
        if (this.selectedImages.size === 0) {
            this.showNotification('No images selected', 'error');
            return;
        }

        const selectedFiles = Array.from(this.selectedImages).map(index => this.selectedFiles[index]);
        await this.performCompression(selectedFiles);
    }

    async performCompression(files) {
        this.isCompressing = true;
        this.compressedFiles = [];
        this.compressionQueue = [...files];

        this.setLoadingState(this.compressBtn, true);
        this.setLoadingState(this.compressSelectedBtn, true);
        this.progressContainer.style.display = 'block';
        this.updateProgress(0, 'Initializing compression...');

        const options = this.getCompressionOptions();
        let completed = 0;
        const total = files.length;
        const maxConcurrent = parseInt(this.settings.maxConcurrent) || 3;

        // Process files in batches
        for (let i = 0; i < files.length; i += maxConcurrent) {
            const batch = files.slice(i, i + maxConcurrent);
            const promises = batch.map(async (file, batchIndex) => {
                const globalIndex = i + batchIndex;
                return this.compressSingleImage(file, globalIndex, options);
            });

            await Promise.all(promises);
            completed += batch.length;
            this.updateProgress((completed / total) * 100, `Compressed ${completed} of ${total} images...`);
        }

        this.isCompressing = false;
        this.setLoadingState(this.compressBtn, false);
        this.setLoadingState(this.compressSelectedBtn, false);
        this.progressContainer.style.display = 'none';

        // Save to history
        this.saveToHistory(files, this.compressedFiles);

        // Update UI
        this.downloadAllBtn.style.display = 'inline-flex';
        this.updateStatusBar();

        // Notifications
        if (this.settings.notifyCompletion) {
            if (this.settings.showBrowserNotifications) {
                this.showBrowserNotification('Compression Complete!', `Successfully compressed ${files.length} image(s).`);
            }
            if (this.settings.playSounds) {
                this.playCompletionSound();
            }
        }

        this.showNotification(`Successfully compressed ${files.length} image(s)!`, 'success');
    }

    async compressSingleImage(file, index, options) {
        const statusElement = document.getElementById(`status-${index}`);
        if (!statusElement) return;

        try {
            statusElement.textContent = 'Compressing...';
            statusElement.className = 'compression-status compressing';

            const compressedFile = await imageCompression(file, {
                maxSizeMB: options.maxSizeMB,
                maxWidthOrHeight: options.maxDimension,
                useWebWorker: this.settings.useWebWorker,
                quality: options.quality,
                onProgress: (progress) => {
                    if (this.settings.enableProgress) {
                        statusElement.textContent = `Compressing... ${Math.round(progress)}%`;
                    }
                }
            });

            // Apply additional processing
            let processedFile = compressedFile;

            // Convert format if needed
            if (options.outputFormat !== 'auto' && options.outputFormat !== file.type.split('/')[1]) {
                processedFile = await this.convertImageFormat(compressedFile, options.outputFormat);
            }

            // Add watermark if enabled
            if (this.addWatermark.checked) {
                processedFile = await this.addImageWatermark(processedFile);
            }

            // Check max file size
            if (processedFile.size > options.maxFileSize * 1024) {
                // Re-compress with lower quality if too large
                processedFile = await imageCompression(processedFile, {
                    maxSizeMB: options.maxFileSize / 1024,
                    useWebWorker: this.settings.useWebWorker
                });
            }

            this.compressedFiles.push({
                originalFile: file,
                compressedFile: processedFile,
                originalSize: file.size,
                compressedSize: processedFile.size,
                compressionRatio: ((file.size - processedFile.size) / file.size * 100)
            });

            const compressionRatio = ((file.size - processedFile.size) / file.size * 100).toFixed(1);
            statusElement.textContent = `Compressed: ${this.formatFileSize(processedFile.size)} (${compressionRatio}% smaller)`;
            statusElement.className = 'compression-status completed';

        } catch (error) {
            console.error('Compression failed:', error);
            statusElement.textContent = 'Compression failed';
            statusElement.className = 'compression-status error';
        }
    }

    getCompressionOptions() {
        const level = this.compressionLevel.value;
        let quality = parseFloat(this.qualityInput.value);

        // Adjust quality based on compression level
        switch (level) {
            case 'low':
                quality = Math.max(quality, 0.7);
                break;
            case 'high':
                quality = Math.min(quality, 0.6);
                break;
            case 'max':
                quality = Math.min(quality, 0.4);
                break;
        }

        return {
            quality: quality,
            maxSizeMB: 10,
            maxDimension: Math.max(parseInt(this.maxWidthInput.value), parseInt(this.maxHeightInput.value)),
            outputFormat: this.outputFormat.value,
            maxFileSize: parseInt(this.maxFileSize.value),
            maintainAspectRatio: this.maintainAspect.checked
        };
    }

    async convertImageFormat(file, format) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();

            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                canvas.toBlob(resolve, `image/${format}`, 0.9);
            };

            img.src = URL.createObjectURL(file);
        });
    }

    async addImageWatermark(file) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();

            img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                // Add watermark
                ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.font = `${Math.max(12, canvas.width / 50)}px Arial`;
                ctx.fillText('COMPRESSED', 20, canvas.height - 20);

                canvas.toBlob(resolve, file.type, 0.9);
            };

            img.src = URL.createObjectURL(file);
        });
    }

    downloadAll() {
        if (this.compressedFiles.length === 0) {
            this.showNotification('No compressed images to download', 'error');
            return;
        }

        this.compressedFiles.forEach((item, index) => {
            setTimeout(() => {
                this.downloadSingleImage(item.compressedFile, item.originalFile.name);
            }, index * 200);
        });

        this.showNotification(`Downloading ${this.compressedFiles.length} image(s)...`, 'info');
    }

    downloadSelected() {
        if (this.selectedImages.size === 0) {
            this.showNotification('No images selected', 'error');
            return;
        }

        const selectedCompressed = Array.from(this.selectedImages)
            .map(index => this.compressedFiles[index])
            .filter(item => item);

        if (selectedCompressed.length === 0) {
            this.showNotification('Selected images not yet compressed', 'error');
            return;
        }

        selectedCompressed.forEach((item, index) => {
            setTimeout(() => {
                this.downloadSingleImage(item.compressedFile, item.originalFile.name);
            }, index * 200);
        });

        this.showNotification(`Downloading ${selectedCompressed.length} selected image(s)...`, 'info');
    }

    downloadSingleImage(file, originalName) {
        const extension = file.type.split('/')[1];
        const baseName = originalName.replace(/\.[^/.]+$/, '');
        const fileName = `compressed_${baseName}.${extension}`;

        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(link.href);
    }

    removeImage(index) {
        if (confirm('Remove this image?')) {
            this.selectedFiles.splice(index, 1);
            this.selectedImages.delete(index);

            // Adjust indices for remaining selections
            const newSelections = new Set();
            this.selectedImages.forEach(selectedIndex => {
                if (selectedIndex > index) {
                    newSelections.add(selectedIndex - 1);
                } else if (selectedIndex < index) {
                    newSelections.add(selectedIndex);
                }
            });
            this.selectedImages = newSelections;

            this.updateFileInfo();
            this.renderImageList();
        }
    }

    previewImage(index) {
        const file = this.selectedFiles[index];
        if (!file) return;

        const previewWindow = window.open('', '_blank', 'width=800,height=600');
        previewWindow.document.write(`
            <html>
                <head>
                    <title>Image Preview - ${file.name}</title>
                    <style>
                        body { margin: 0; padding: 20px; background: #000; color: white; font-family: Arial, sans-serif; }
                        img { max-width: 100%; max-height: 100vh; display: block; margin: 0 auto; }
                        .info { text-align: center; margin-top: 20px; }
                    </style>
                </head>
                <body>
                    <img src="${URL.createObjectURL(file)}" alt="${file.name}">
                    <div class="info">
                        <h3>${file.name}</h3>
                        <p>Size: ${this.formatFileSize(file.size)}</p>
                    </div>
                </body>
            </html>
        `);
    }

    previewBatch() {
        if (this.selectedImages.size === 0) return;

        const selectedFiles = Array.from(this.selectedImages).map(index => this.selectedFiles[index]);
        const previewWindow = window.open('', '_blank', 'width=1200,height=800');

        const imagesHtml = selectedFiles.map(file => `
            <div style="display: inline-block; margin: 10px; text-align: center;">
                <img src="${URL.createObjectURL(file)}" style="max-width: 200px; max-height: 200px; border: 1px solid #333;" alt="${file.name}">
                <p style="color: white; font-size: 12px; margin: 5px 0;">${file.name}<br>${this.formatFileSize(file.size)}</p>
            </div>
        `).join('');

        previewWindow.document.write(`
            <html>
                <head>
                    <title>Batch Preview - ${selectedFiles.length} images</title>
                    <style>
                        body { margin: 0; padding: 20px; background: #000; color: white; font-family: Arial, sans-serif; }
                        .container { text-align: center; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h2>Batch Preview (${selectedFiles.length} images)</h2>
                        ${imagesHtml}
                    </div>
                </body>
            </html>
        `);
    }

    saveToHistory(originalFiles, compressedFiles) {
        const session = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            originalFiles: originalFiles.length,
            totalOriginalSize: originalFiles.reduce((sum, file) => sum + file.size, 0),
            totalCompressedSize: compressedFiles.reduce((sum, item) => sum + item.compressedSize, 0),
            averageCompression: compressedFiles.reduce((sum, item) => sum + item.compressionRatio, 0) / compressedFiles.length,
            files: compressedFiles.map(item => ({
                name: item.originalFile.name,
                originalSize: item.originalSize,
                compressedSize: item.compressedSize,
                compressionRatio: item.compressionRatio
            }))
        };

        this.history.unshift(session);
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
    }

    renderHistory() {
        if (!this.historyList) return;

        const filteredHistory = this.getFilteredHistory();

        if (filteredHistory.length === 0) {
            this.historyList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📊</div>
                    <div class="empty-text">No compression history</div>
                    <div class="empty-subtext">Your compressed images will appear here</div>
                </div>
            `;
            return;
        }

        this.historyList.innerHTML = '';

        filteredHistory.forEach(session => {
            const item = document.createElement('div');
            item.className = 'history-item';

            item.innerHTML = `
                <div class="history-info">
                    <div class="history-type">Compression Session</div>
                    <div class="history-duration">${session.originalFiles} images • ${this.formatFileSize(session.totalOriginalSize)} → ${this.formatFileSize(session.totalCompressedSize)}</div>
                    <div class="history-date">${this.formatDate(session.timestamp)}</div>
                </div>
                <div class="history-actions">
                    <button class="action-btn" onclick="imageCompressor.viewSessionDetails(${session.id})" title="Details">📋</button>
                    <button class="action-btn" onclick="imageCompressor.repeatSession(${session.id})" title="Repeat">🔄</button>
                    <button class="action-btn" onclick="imageCompressor.deleteSession(${session.id})" title="Delete">🗑️</button>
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
                return this.history.filter(session => new Date(session.timestamp) >= today);
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return this.history.filter(session => new Date(session.timestamp) >= weekAgo);
            case 'month':
                const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
                return this.history.filter(session => new Date(session.timestamp) >= monthAgo);
            default:
                return this.history;
        }
    }

    filterHistory() {
        this.renderHistory();
    }

    viewSessionDetails(sessionId) {
        const session = this.history.find(s => s.id === sessionId);
        if (!session) return;

        const detailsWindow = window.open('', '_blank', 'width=800,height=600');

        const filesHtml = session.files.map(file => `
            <tr>
                <td>${file.name}</td>
                <td>${this.formatFileSize(file.originalSize)}</td>
                <td>${this.formatFileSize(file.compressedSize)}</td>
                <td>${file.compressionRatio.toFixed(1)}%</td>
            </tr>
        `).join('');

        detailsWindow.document.write(`
            <html>
                <head>
                    <title>Compression Session Details</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; background: #000; color: white; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #333; }
                        th { background: #333; }
                        .summary { background: #111; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
                    </style>
                </head>
                <body>
                    <h2>Compression Session Details</h2>
                    <div class="summary">
                        <p><strong>Date:</strong> ${new Date(session.timestamp).toLocaleString()}</p>
                        <p><strong>Images:</strong> ${session.originalFiles}</p>
                        <p><strong>Original Size:</strong> ${this.formatFileSize(session.totalOriginalSize)}</p>
                        <p><strong>Compressed Size:</strong> ${this.formatFileSize(session.totalCompressedSize)}</p>
                        <p><strong>Space Saved:</strong> ${this.formatFileSize(session.totalOriginalSize - session.totalCompressedSize)}</p>
                        <p><strong>Average Compression:</strong> ${session.averageCompression.toFixed(1)}%</p>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>File Name</th>
                                <th>Original Size</th>
                                <th>Compressed Size</th>
                                <th>Compression Ratio</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filesHtml}
                        </tbody>
                    </table>
                </body>
            </html>
        `);
    }

    repeatSession(sessionId) {
        const session = this.history.find(s => s.id === sessionId);
        if (!session) return;

        // This would require storing the original files or recreating the session
        this.showNotification('Session repeat not yet implemented', 'info');
    }

    deleteSession(sessionId) {
        const index = this.history.findIndex(s => s.id === sessionId);
        if (index === -1) return;

        if (confirm('Delete this compression session?')) {
            this.history.splice(index, 1);
            this.saveHistory();
            this.renderHistory();
            this.updateHistoryStats();
            this.showNotification('Session deleted', 'info');
        }
    }

    clearHistory() {
        if (this.history.length === 0) return;

        if (!confirm(`Clear all ${this.history.length} compression sessions? This cannot be undone.`)) return;

        this.history = [];
        this.saveHistory();
        this.renderHistory();
        this.updateHistoryStats();
        this.showNotification('History cleared', 'info');
    }

    exportHistory() {
        if (this.history.length === 0) {
            this.showNotification('No history to export', 'error');
            return;
        }

        const csv = 'Date,Images,Original Size,Compressed Size,Space Saved,Avg Compression\n' +
            this.history.map(session =>
                `${new Date(session.timestamp).toLocaleString()},${session.originalFiles},${session.totalOriginalSize},${session.totalCompressedSize},${session.totalOriginalSize - session.totalCompressedSize},${session.averageCompression.toFixed(1)}`
            ).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `compression-history-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('History exported', 'success');
    }

    updateHistoryStats() {
        const totalSessions = this.history.length;
        const totalImages = this.history.reduce((sum, session) => sum + session.originalFiles, 0);
        const totalSpaceSaved = this.history.reduce((sum, session) => sum + (session.totalOriginalSize - session.totalCompressedSize), 0);
        const avgCompression = this.history.length > 0
            ? this.history.reduce((sum, session) => sum + session.averageCompression, 0) / this.history.length
            : 0;

        this.historyStats.total.textContent = totalSessions;
        this.historyStats.images.textContent = totalImages;
        this.historyStats.space.textContent = this.formatFileSize(totalSpaceSaved);
        this.historyStats.avg.textContent = avgCompression.toFixed(1) + '%';
    }

    updateStatusBar() {
        const totalImages = this.history.reduce((sum, session) => sum + session.originalFiles, 0);
        const totalSpaceSaved = this.history.reduce((sum, session) => sum + (session.totalOriginalSize - session.totalCompressedSize), 0);
        const avgCompression = this.history.length > 0
            ? this.history.reduce((sum, session) => sum + session.averageCompression, 0) / this.history.length
            : 0;

        this.imagesProcessed.textContent = totalImages;
        this.spaceSaved.textContent = this.formatFileSize(totalSpaceSaved);
        this.compressionRatio.textContent = avgCompression.toFixed(1) + '%';
    }

    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        this.applySettings();
        this.showNotification('Setting updated', 'success');
    }

    handleSettingAction(key) {
        switch (key) {
            case 'exportSettings':
                this.exportSettings();
                break;
            case 'importSettings':
                this.importSettings();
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
            if (element && element.type === 'checkbox') {
                element.checked = this.settings[key];
            } else if (element && element.tagName === 'SELECT') {
                element.value = this.settings[key];
            }
        });
    }

    exportSettings() {
        const data = {
            settings: this.settings,
            exportDate: new Date().toISOString()
        };

        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `compressor-settings-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Settings exported', 'success');
    }

    importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';

        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    if (data.settings) {
                        this.settings = { ...this.getDefaultSettings(), ...data.settings };
                        this.saveSettings();
                        this.applySettings();
                        this.showNotification('Settings imported successfully', 'success');
                    } else {
                        throw new Error('Invalid settings file');
                    }
                } catch (error) {
                    this.showNotification('Failed to import settings: ' + error.message, 'error');
                }
            };
            reader.readAsText(file);
        };

        input.click();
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
            autoCompress: false,
            showPreviews: true,
            confirmOverwrite: false,
            keepOriginals: true,
            maxConcurrent: 3,
            useWebWorker: true,
            enableProgress: true,
            notifyCompletion: true,
            playSounds: false,
            showBrowserNotifications: false,
            theme: 'dark',
            fontSize: 'medium'
        };
    }

    // Utility Methods
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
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

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    highlight() {
        this.uploadSection.classList.add('dragover');
    }

    unhighlight() {
        this.uploadSection.classList.remove('dragover');
    }

    handleDrop(e) {
        const dt = e.dataTransfer;
        const files = Array.from(dt.files).filter(file => file.type.startsWith('image/'));

        if (files.length > 0) {
            this.handleFileSelection(files);
        }
    }

    handleKeyboard(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'o':
                    e.preventDefault();
                    this.imageInput.click();
                    break;
                case 's':
                    e.preventDefault();
                    if (this.compressedFiles.length > 0) {
                        this.downloadAll();
                    }
                    break;
                case 'a':
                    e.preventDefault();
                    this.selectAllImages();
                    break;
            }
        } else if (e.key === 'Delete' && this.selectedImages.size > 0) {
            this.removeSelectedImages();
        }
    }

    setLoadingState(button, loading) {
        if (loading) {
            button.disabled = true;
            button.innerHTML = '<span class="btn-icon">⏳</span> Processing...';
        } else {
            button.disabled = false;
            button.innerHTML = button.id === 'compress-btn'
                ? '<span class="btn-icon">⚡</span> Compress Images'
                : button.id === 'compress-selected-btn'
                ? '<span class="btn-icon">🎯</span> Compress Selected'
                : button.innerHTML;
        }
    }

    updateProgress(percent, text) {
        this.progressPercent.textContent = Math.round(percent) + '%';
        this.progressText.textContent = text;
        this.progressFill.style.width = percent + '%';
    }

    playCompletionSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.2);

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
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

    // Data Persistence
    loadHistory() {
        const saved = localStorage.getItem('image-compressor-history');
        return saved ? JSON.parse(saved) : [];
    }

    saveHistory() {
        localStorage.setItem('image-compressor-history', JSON.stringify(this.history.slice(-100))); // Keep last 100 sessions
    }

    loadSettings() {
        const saved = localStorage.getItem('image-compressor-settings');
        return saved ? JSON.parse(saved) : this.getDefaultSettings();
    }

    saveSettings() {
        localStorage.setItem('image-compressor-settings', JSON.stringify(this.settings));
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
    border-color: #28a745;
}

.notification.error {
    border-color: #dc3545;
}

.notification.warning {
    border-color: #ffc107;
}

.notification.info {
    border-color: #17a2b8;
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

// Initialize Image Compressor when DOM is loaded
let imageCompressor;
document.addEventListener('DOMContentLoaded', () => {
    imageCompressor = new ImageCompressor();
});