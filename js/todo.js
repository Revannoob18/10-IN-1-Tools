// Enhanced Daily To-Do List JavaScript with Advanced Features

document.addEventListener('DOMContentLoaded', function() {
    // Core Elements
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const addTaskPrimary = document.getElementById('add-task-primary');
    const todayTasks = document.getElementById('today-tasks');
    const taskPriority = document.getElementById('task-priority');
    const taskCategory = document.getElementById('task-category');
    const sortTasks = document.getElementById('sort-tasks');

    // Tab Elements
    const tabBtns = document.querySelectorAll('.tab-btn');
    const todoContents = document.querySelectorAll('.todo-content');

    // Modal Elements
    const addTaskModal = document.getElementById('add-task-modal');
    const settingsModal = document.getElementById('settings-modal');
    const addCategoryModal = document.getElementById('add-category-modal');

    // Modal Buttons
    const closeAddTask = document.getElementById('close-add-task');
    const closeSettings = document.getElementById('close-settings');
    const closeAddCategory = document.getElementById('close-add-category');
    const saveTask = document.getElementById('save-task');
    const cancelAddTask = document.getElementById('cancel-add-task');
    const saveCategory = document.getElementById('save-category');
    const cancelAddCategory = document.getElementById('cancel-add-category');

    // Settings Elements
    const saveTodoSettings = document.getElementById('save-todo-settings');
    const resetTodoSettings = document.getElementById('reset-todo-settings');

    // Control Elements
    const settingsBtn = document.getElementById('settings-btn');
    const addUpcomingBtn = document.getElementById('add-upcoming-btn');
    const addCategoryBtn = document.getElementById('add-category-btn');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');

    // Stats Elements
    const totalTasksEl = document.getElementById('total-tasks');
    const pendingTasksEl = document.getElementById('pending-tasks');
    const completedTasksEl = document.getElementById('completed-tasks');
    const completionRateEl = document.getElementById('completion-rate');

    // State Variables
    let tasks = JSON.parse(localStorage.getItem('todoTasks') || '[]');
    let categories = JSON.parse(localStorage.getItem('todoCategories') || '[]');
    let settings = JSON.parse(localStorage.getItem('todoSettings') || '{}');
    let currentEditingTask = null;
    let selectedColor = '#4CAF50';

    // Default Settings
    const defaultSettings = {
        autoSort: true,
        showCompleted: true,
        soundEffects: true,
        taskReminders: false,
        reminderTime: 15
    };

    // Default Categories
    const defaultCategories = [
        { name: 'Personal', color: '#4CAF50', icon: '👤' },
        { name: 'Work', color: '#2196F3', icon: '💼' },
        { name: 'Health', color: '#FF9800', icon: '❤️' },
        { name: 'Learning', color: '#E91E63', icon: '📚' },
        { name: 'Shopping', color: '#9C27B0', icon: '🛒' },
        { name: 'Other', color: '#607D8B', icon: '📝' }
    ];

    // Priority Settings
    const prioritySettings = {
        low: { color: '#4CAF50', icon: '🟢', label: 'Low' },
        medium: { color: '#FF9800', icon: '🟡', label: 'Medium' },
        high: { color: '#FF5722', icon: '🟠', label: 'High' },
        urgent: { color: '#F44336', icon: '🔴', label: 'Urgent' }
    };

    // Initialize Application
    initializeApp();

    function initializeApp() {
        loadSettings();
        loadCategories();
        setupEventListeners();
        renderTasks();
        updateStats();
        setupReminders();

        // Auto-save every 30 seconds
        setInterval(autoSave, 30000);
    }

    function setupEventListeners() {
        // Tab switching
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        // Task input
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTask();
        });
        addTaskBtn.addEventListener('click', () => showModal(addTaskModal));
        addTaskPrimary.addEventListener('click', addTask);

        // Modal events
        closeAddTask.addEventListener('click', () => hideModal(addTaskModal));
        closeSettings.addEventListener('click', () => hideModal(settingsModal));
        closeAddCategory.addEventListener('click', () => hideModal(addCategoryModal));
        cancelAddTask.addEventListener('click', () => hideModal(addTaskModal));
        cancelAddCategory.addEventListener('click', () => hideModal(addCategoryModal));

        saveTask.addEventListener('click', saveTaskHandler);
        saveCategory.addEventListener('click', saveCategoryHandler);

        // Settings
        settingsBtn.addEventListener('click', () => showModal(settingsModal));
        saveTodoSettings.addEventListener('click', saveSettingsHandler);
        resetTodoSettings.addEventListener('click', resetSettingsHandler);

        // Controls
        addUpcomingBtn.addEventListener('click', () => showModal(addTaskModal));
        addCategoryBtn.addEventListener('click', () => showModal(addCategoryModal));
        clearCompletedBtn.addEventListener('click', clearCompletedTasks);

        // Sorting
        sortTasks.addEventListener('change', () => renderTasks());

        // Color selection
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                selectedColor = e.target.dataset.color;
            });
        });

        // Click outside modal to close
        [addTaskModal, settingsModal, addCategoryModal].forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) hideModal(modal);
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', handleKeyboardShortcuts);
    }

    // Tab Switching
    function switchTab(tabName) {
        tabBtns.forEach(btn => btn.classList.remove('active'));
        todoContents.forEach(content => content.classList.remove('active'));

        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.querySelector(`.todo-content[data-tab="${tabName}"]`).classList.add('active');

        // Load specific tab content
        switch(tabName) {
            case 'upcoming':
                renderUpcomingTasks();
                break;
            case 'completed':
                renderCompletedTasks();
                break;
            case 'categories':
                renderCategories();
                break;
        }
    }

    // Task Management
    function addTask() {
        const title = taskInput.value.trim();
        if (!title) {
            showNotification('Please enter a task title', 'error');
            return;
        }

        const task = {
            id: Date.now(),
            title,
            description: '',
            priority: taskPriority.value,
            category: taskCategory.value,
            completed: false,
            createdAt: new Date().toISOString(),
            dueDate: null,
            dueTime: null,
            reminder: false,
            completedAt: null
        };

        tasks.unshift(task);
        saveTasks();
        renderTasks();
        updateStats();

        taskInput.value = '';
        taskInput.focus();

        if (settings.soundEffects) playSound('add');

        showNotification('Task added successfully!', 'success');
    }

    function saveTaskHandler() {
        const title = document.getElementById('task-title').value.trim();
        const description = document.getElementById('task-description').value;
        const dueDate = document.getElementById('task-due-date').value;
        const dueTime = document.getElementById('task-due-time').value;
        const priority = document.getElementById('modal-task-priority').value;
        const category = document.getElementById('modal-task-category').value;
        const reminder = document.getElementById('task-reminder').checked;

        if (!title) {
            showNotification('Please enter a task title', 'error');
            return;
        }

        const task = {
            id: currentEditingTask ? currentEditingTask.id : Date.now(),
            title,
            description,
            priority,
            category,
            completed: currentEditingTask ? currentEditingTask.completed : false,
            createdAt: currentEditingTask ? currentEditingTask.createdAt : new Date().toISOString(),
            dueDate,
            dueTime,
            reminder,
            completedAt: currentEditingTask ? currentEditingTask.completedAt : null
        };

        if (currentEditingTask) {
            const index = tasks.findIndex(t => t.id === currentEditingTask.id);
            tasks[index] = task;
        } else {
            tasks.unshift(task);
        }

        saveTasks();
        renderTasks();
        updateStats();
        hideModal(addTaskModal);

        if (settings.soundEffects) playSound('save');

        showNotification(currentEditingTask ? 'Task updated!' : 'Task added!', 'success');
        currentEditingTask = null;
    }

    function toggleTask(taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;

        saveTasks();
        renderTasks();
        updateStats();

        if (settings.soundEffects) {
            playSound(task.completed ? 'complete' : 'uncomplete');
        }

        showNotification(task.completed ? 'Task completed! 🎉' : 'Task marked as pending', 'success');
    }

    function deleteTask(taskId) {
        const index = tasks.findIndex(t => t.id === taskId);
        if (index === -1) return;

        if (confirm('Are you sure you want to delete this task?')) {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
            updateStats();

            if (settings.soundEffects) playSound('delete');

            showNotification('Task deleted', 'info');
        }
    }

    function editTask(taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        currentEditingTask = task;

        document.getElementById('task-title').value = task.title;
        document.getElementById('task-description').value = task.description || '';
        document.getElementById('task-due-date').value = task.dueDate || '';
        document.getElementById('task-due-time').value = task.dueTime || '';
        document.getElementById('modal-task-priority').value = task.priority;
        document.getElementById('modal-task-category').value = task.category;
        document.getElementById('task-reminder').checked = task.reminder || false;

        document.getElementById('modal-title').textContent = 'Edit Task';
        showModal(addTaskModal);
    }

    // Rendering Functions
    function renderTasks() {
        const todayTasksList = getTodayTasks();
        const sortedTasks = sortTasksList(todayTasksList);

        todayTasks.innerHTML = '';

        if (sortedTasks.length === 0) {
            document.getElementById('empty-today').style.display = 'block';
            return;
        }

        document.getElementById('empty-today').style.display = 'none';

        sortedTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            todayTasks.appendChild(taskElement);
        });
    }

    function createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-item ${task.completed ? 'completed' : ''} priority-${task.priority}`;
        taskDiv.dataset.taskId = task.id;

        const category = categories.find(c => c.name.toLowerCase() === task.category) || categories[0];
        const priority = prioritySettings[task.priority];

        taskDiv.innerHTML = `
            <div class="task-content">
                <div class="task-header">
                    <div class="task-title-section">
                        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                        <span class="task-title">${task.title}</span>
                    </div>
                    <div class="task-actions">
                        <button class="task-action-btn edit-btn" title="Edit Task">
                            <span class="edit-icon">✏️</span>
                        </button>
                        <button class="task-action-btn delete-btn" title="Delete Task">
                            <span class="delete-icon">🗑️</span>
                        </button>
                    </div>
                </div>
                ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
                <div class="task-meta">
                    <span class="task-category">
                        <span class="category-icon">${category.icon}</span>
                        ${category.name}
                    </span>
                    <span class="task-priority">
                        <span class="priority-icon">${priority.icon}</span>
                        ${priority.label}
                    </span>
                    ${task.dueDate ? `<span class="task-due-date">📅 ${formatDate(task.dueDate)} ${task.dueTime || ''}</span>` : ''}
                </div>
            </div>
        `;

        // Add event listeners
        const checkbox = taskDiv.querySelector('.task-checkbox');
        const editBtn = taskDiv.querySelector('.edit-btn');
        const deleteBtn = taskDiv.querySelector('.delete-btn');

        checkbox.addEventListener('change', () => toggleTask(task.id));
        editBtn.addEventListener('click', () => editTask(task.id));
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        return taskDiv;
    }

    function renderUpcomingTasks() {
        const upcomingTasksList = getUpcomingTasks();
        const upcomingTasksEl = document.getElementById('upcoming-tasks');

        upcomingTasksEl.innerHTML = '';

        if (upcomingTasksList.length === 0) {
            document.getElementById('empty-upcoming').style.display = 'block';
            return;
        }

        document.getElementById('empty-upcoming').style.display = 'none';

        upcomingTasksList.forEach(task => {
            const taskElement = createTaskElement(task);
            upcomingTasksEl.appendChild(taskElement);
        });
    }

    function renderCompletedTasks() {
        const completedTasksList = getCompletedTasks();
        const completedTasksEl = document.getElementById('completed-tasks');

        completedTasksEl.innerHTML = '';

        if (completedTasksList.length === 0) {
            document.getElementById('empty-completed').style.display = 'block';
            return;
        }

        document.getElementById('empty-completed').style.display = 'none';

        completedTasksList.forEach(task => {
            const taskElement = createTaskElement(task);
            completedTasksEl.appendChild(taskElement);
        });
    }

    function renderCategories() {
        const categoriesGrid = document.getElementById('categories-grid');
        categoriesGrid.innerHTML = '';

        categories.forEach(category => {
            const categoryCard = document.createElement('div');
            categoryCard.className = 'category-card';
            categoryCard.style.borderLeftColor = category.color;

            const categoryTasks = tasks.filter(task => task.category === category.name.toLowerCase());
            const completedTasks = categoryTasks.filter(task => task.completed).length;

            categoryCard.innerHTML = `
                <div class="category-header">
                    <div class="category-icon" style="background: ${category.color}20; color: ${category.color};">
                        ${category.icon}
                    </div>
                    <div class="category-info">
                        <h4 class="category-name">${category.name}</h4>
                        <span class="category-count">${completedTasks}/${categoryTasks.length} tasks</span>
                    </div>
                </div>
                <div class="category-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${categoryTasks.length > 0 ? (completedTasks / categoryTasks.length) * 100 : 0}%; background: ${category.color};"></div>
                    </div>
                </div>
            `;

            categoriesGrid.appendChild(categoryCard);
        });
    }

    // Data Filtering and Sorting
    function getTodayTasks() {
        const today = new Date().toDateString();
        return tasks.filter(task => {
            if (!task.dueDate) return !task.completed; // Today's tasks without due date
            const taskDate = new Date(task.dueDate).toDateString();
            return taskDate === today;
        });
    }

    function getUpcomingTasks() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return tasks.filter(task => {
            if (!task.dueDate || task.completed) return false;
            const taskDate = new Date(task.dueDate);
            taskDate.setHours(0, 0, 0, 0);
            return taskDate > today;
        });
    }

    function getCompletedTasks() {
        return tasks.filter(task => task.completed);
    }

    function sortTasksList(tasksList) {
        const sortBy = sortTasks.value;

        return tasksList.sort((a, b) => {
            switch(sortBy) {
                case 'priority':
                    const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                case 'category':
                    return a.category.localeCompare(b.category);
                case 'time':
                    return new Date(b.createdAt) - new Date(a.createdAt);
                case 'alphabetical':
                    return a.title.localeCompare(b.title);
                default:
                    return 0;
            }
        });
    }

    // Category Management
    function saveCategoryHandler() {
        const name = document.getElementById('category-name').value.trim();
        const icon = document.getElementById('category-icon').value.trim();

        if (!name) {
            showNotification('Please enter a category name', 'error');
            return;
        }

        const category = {
            name,
            color: selectedColor,
            icon: icon || '📝'
        };

        categories.push(category);
        saveCategories();
        renderCategories();
        hideModal(addCategoryModal);

        // Reset form
        document.getElementById('category-name').value = '';
        document.getElementById('category-icon').value = '';

        if (settings.soundEffects) playSound('save');

        showNotification('Category added!', 'success');
    }

    // Settings Management
    function loadSettings() {
        settings = { ...defaultSettings, ...settings };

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
                newSettings[input.id] = parseInt(input.value);
            }
        });

        settings = { ...settings, ...newSettings };
        localStorage.setItem('todoSettings', JSON.stringify(settings));

        hideModal(settingsModal);

        if (settings.soundEffects) playSound('save');

        showNotification('Settings saved!', 'success');

        // Apply settings
        renderTasks();
        updateStats();
    }

    function resetSettingsHandler() {
        settings = { ...defaultSettings };
        localStorage.removeItem('todoSettings');
        loadSettings();
        saveSettingsHandler();
    }

    // Utility Functions
    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const pending = total - completed;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        totalTasksEl.textContent = total;
        pendingTasksEl.textContent = pending;
        completedTasksEl.textContent = completed;
        completionRateEl.textContent = `${completionRate}%`;
    }

    function clearCompletedTasks() {
        if (confirm('Are you sure you want to clear all completed tasks?')) {
            tasks = tasks.filter(task => !task.completed);
            saveTasks();
            renderTasks();
            updateStats();
            showNotification('Completed tasks cleared', 'info');
        }
    }

    function saveTasks() {
        localStorage.setItem('todoTasks', JSON.stringify(tasks));
    }

    function saveCategories() {
        localStorage.setItem('todoCategories', JSON.stringify(categories));
    }

    function loadCategories() {
        if (categories.length === 0) {
            categories = [...defaultCategories];
            saveCategories();
        }
    }

    function showModal(modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    function hideModal(modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';

        // Reset form when closing add task modal
        if (modal === addTaskModal) {
            document.getElementById('task-title').value = '';
            document.getElementById('task-description').value = '';
            document.getElementById('task-due-date').value = '';
            document.getElementById('task-due-time').value = '';
            document.getElementById('task-reminder').checked = false;
            document.getElementById('modal-title').textContent = 'Add New Task';
            currentEditingTask = null;
        }
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
                <span class="notification-message">${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);

        // Hide notification
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    function playSound(type) {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            switch(type) {
                case 'add':
                    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1);
                    break;
                case 'complete':
                    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
                    break;
                case 'delete':
                    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(300, audioContext.currentTime + 0.1);
                    break;
                case 'save':
                    oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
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

    function setupReminders() {
        if (!settings.taskReminders) return;

        // Check for due tasks every minute
        setInterval(() => {
            const now = new Date();
            const reminderTime = settings.reminderTime * 60 * 1000; // Convert to milliseconds

            tasks.forEach(task => {
                if (task.reminder && !task.completed && task.dueDate && task.dueTime) {
                    const dueDateTime = new Date(`${task.dueDate}T${task.dueTime}`);
                    const timeDiff = dueDateTime - now;

                    if (timeDiff > 0 && timeDiff <= reminderTime) {
                        showNotification(`Reminder: "${task.title}" is due soon!`, 'info');
                        task.reminder = false; // Don't remind again
                        saveTasks();
                    }
                }
            });
        }, 60000); // Check every minute
    }

    function autoSave() {
        saveTasks();
        saveCategories();
    }

    function handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'n':
                    e.preventDefault();
                    showModal(addTaskModal);
                    break;
                case 's':
                    e.preventDefault();
                    if (settingsModal.classList.contains('show')) {
                        saveSettingsHandler();
                    }
                    break;
            }
        }

        if (e.key === 'Escape') {
            [addTaskModal, settingsModal, addCategoryModal].forEach(modal => {
                if (modal.classList.contains('show')) {
                    hideModal(modal);
                }
            });
        }
    }

    // Initialize with default values
    renderTasks();
    updateStats();
});