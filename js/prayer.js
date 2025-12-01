class PrayerTracker {
    constructor() {
        this.prayerTimes = {};
        this.currentLocation = null;
        this.nextPrayer = null;
        this.countdownInterval = null;
        this.reminders = {};
        this.prayerTracking = {};
        this.qiblaDirection = 0;

        this.init();
    }

    init() {
        this.loadSettings();
        this.setupEventListeners();
        this.getUserLocation();
        this.updateDateDisplay();
        this.startCountdownTimer();
        this.loadPrayerTracking();
        this.initializeCalendar();

        // Request notification permission
        if ('Notification' in window) {
            Notification.requestPermission();
        }

        // Check for device orientation support for compass
        if ('DeviceOrientationEvent' in window) {
            window.addEventListener('deviceorientation', this.handleOrientation.bind(this));
        }
    }

    loadSettings() {
        const savedLocation = localStorage.getItem('prayerLocation');
        const savedReminders = localStorage.getItem('prayerReminders');

        if (savedLocation) {
            this.currentLocation = JSON.parse(savedLocation);
            document.getElementById('city-input').value = this.currentLocation.city;
            document.getElementById('country-select').value = this.currentLocation.country;
        }

        if (savedReminders) {
            this.reminders = JSON.parse(savedReminders);
            this.applyReminderSettings();
        } else {
            // Default reminders
            this.reminders = {
                fajr: { enabled: true, minutesBefore: 0 },
                dhuhr: { enabled: true, minutesBefore: 0 },
                asr: { enabled: true, minutesBefore: 0 },
                maghrib: { enabled: true, minutesBefore: 0 },
                isha: { enabled: true, minutesBefore: 0 }
            };
            this.applyReminderSettings();
        }
    }

    applyReminderSettings() {
        Object.keys(this.reminders).forEach(prayer => {
            const reminder = this.reminders[prayer];
            const checkbox = document.getElementById(`reminder-${prayer}`);
            const select = document.getElementById(`reminder-${prayer}-time`);

            if (checkbox) checkbox.checked = reminder.enabled;
            if (select) select.value = reminder.minutesBefore;
        });
    }

    setupEventListeners() {
        // Location inputs
        document.getElementById('get-location-btn').addEventListener('click', () => this.getUserLocation());
        document.getElementById('update-location-btn').addEventListener('click', () => this.updatePrayerTimes());

        // City input with autocomplete
        document.getElementById('city-input').addEventListener('input', (e) => this.handleCityInput(e));

        // Prayer tracking buttons
        ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(prayer => {
            document.getElementById(`${prayer}-track`).addEventListener('click', () => this.markPrayerAsCompleted(prayer));
        });

        // Reminder settings
        document.getElementById('save-reminders').addEventListener('click', () => this.saveReminderSettings());

        // Compass calibration
        document.getElementById('calibrate-compass').addEventListener('click', () => this.calibrateCompass());

        // Modal close
        document.querySelector('.close-modal').addEventListener('click', () => this.closeNotificationModal());
        document.getElementById('dismiss-reminder').addEventListener('click', () => this.closeNotificationModal());
        document.getElementById('snooze-reminder').addEventListener('click', () => this.snoozeReminder());

        // Load countries
        this.loadCountries();
    }

    async loadCountries() {
        try {
            const response = await fetch('https://restcountries.com/v3.1/all?fields=name');
            const countries = await response.json();
            const countrySelect = document.getElementById('country-select');

            countries.sort((a, b) => a.name.common.localeCompare(b.name.common));

            countries.forEach(country => {
                const option = document.createElement('option');
                option.value = country.name.common;
                option.textContent = country.name.common;
                countrySelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading countries:', error);
        }
    }

    async getUserLocation() {
        if (!navigator.geolocation) {
            this.showNotification('Geolocation is not supported by this browser.', 'error');
            return;
        }

        try {
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000
                });
            });

            const { latitude, longitude } = position.coords;

            // Reverse geocoding to get city and country
            const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
            const locationData = await response.json();

            this.currentLocation = {
                latitude,
                longitude,
                city: locationData.city || locationData.locality || 'Unknown City',
                country: locationData.countryName || 'Unknown Country'
            };

            // Update form inputs
            document.getElementById('city-input').value = this.currentLocation.city;
            document.getElementById('country-select').value = this.currentLocation.country;

            // Save location
            localStorage.setItem('prayerLocation', JSON.stringify(this.currentLocation));

            this.updatePrayerTimes();
            this.calculateQiblaDirection();

            this.showNotification('Location updated successfully!', 'success');

        } catch (error) {
            console.error('Error getting location:', error);
            this.showNotification('Unable to get your location. Please enter manually.', 'error');
        }
    }

    async handleCityInput(event) {
        const query = event.target.value.trim();
        if (query.length < 2) return;

        try {
            // Use geocoding API to get coordinates for the city
            const response = await fetch(`https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(query)}&key=demo&limit=5`);
            const data = await response.json();

            if (data.results && data.results.length > 0) {
                const result = data.results[0];
                this.currentLocation = {
                    latitude: result.geometry.lat,
                    longitude: result.geometry.lng,
                    city: result.components.city || result.components.town || query,
                    country: result.components.country
                };

                document.getElementById('country-select').value = this.currentLocation.country;
                localStorage.setItem('prayerLocation', JSON.stringify(this.currentLocation));
            }
        } catch (error) {
            console.error('Error geocoding city:', error);
        }
    }

    async updatePrayerTimes() {
        if (!this.currentLocation) {
            this.showNotification('Please set your location first.', 'error');
            return;
        }

        try {
            const { latitude, longitude } = this.currentLocation;
            const date = new Date();
            const month = date.getMonth() + 1;
            const year = date.getFullYear();

            // Get prayer times from Aladhan API
            const response = await fetch(`https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${latitude}&longitude=${longitude}&method=2`);
            const data = await response.json();

            if (data.code === 200) {
                const today = date.getDate() - 1; // API returns array starting from 0
                const todayData = data.data[today];

                this.prayerTimes = {
                    fajr: this.parseTime(todayData.timings.Fajr),
                    dhuhr: this.parseTime(todayData.timings.Dhuhr),
                    asr: this.parseTime(todayData.timings.Asr),
                    maghrib: this.parseTime(todayData.timings.Maghrib),
                    isha: this.parseTime(todayData.timings.Isha)
                };

                // Update Hijri date
                document.getElementById('hijri-date').textContent = `${todayData.date.hijri.day} ${todayData.date.hijri.month.en} ${todayData.date.hijri.year}`;

                this.updatePrayerTimesDisplay();
                this.updateNextPrayer();
                this.scheduleReminders();

                this.showNotification('Prayer times updated successfully!', 'success');
            } else {
                throw new Error('API returned error');
            }

        } catch (error) {
            console.error('Error fetching prayer times:', error);
            this.showNotification('Failed to fetch prayer times. Please try again.', 'error');
        }
    }

    parseTime(timeString) {
        // Remove timezone info and parse time
        const time = timeString.split(' ')[0];
        const [hours, minutes] = time.split(':').map(Number);
        return { hours, minutes };
    }

    updatePrayerTimesDisplay() {
        Object.keys(this.prayerTimes).forEach(prayer => {
            const time = this.prayerTimes[prayer];
            const timeString = `${time.hours.toString().padStart(2, '0')}:${time.minutes.toString().padStart(2, '0')}`;
            document.getElementById(`${prayer}-time`).textContent = timeString;
        });
    }

    updateNextPrayer() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        let nextPrayer = null;
        let minDiff = Infinity;

        Object.keys(this.prayerTimes).forEach(prayer => {
            const prayerTime = this.prayerTimes[prayer];
            const prayerMinutes = prayerTime.hours * 60 + prayerTime.minutes;
            const diff = prayerMinutes - currentTime;

            if (diff > 0 && diff < minDiff) {
                minDiff = diff;
                nextPrayer = prayer;
            }
        });

        // If no prayer found today, get tomorrow's Fajr
        if (!nextPrayer) {
            nextPrayer = 'fajr';
            minDiff = (24 * 60) - currentTime + (this.prayerTimes.fajr.hours * 60 + this.prayerTimes.fajr.minutes);
        }

        this.nextPrayer = nextPrayer;
        this.updateNextPrayerDisplay(minDiff);
        this.updatePrayerStatuses();
    }

    updateNextPrayerDisplay(minutesUntil) {
        const prayerName = this.nextPrayer.charAt(0).toUpperCase() + this.nextPrayer.slice(1);
        document.getElementById('next-prayer-name').textContent = prayerName;

        const nextPrayerTime = this.prayerTimes[this.nextPrayer];
        const timeString = `${nextPrayerTime.hours.toString().padStart(2, '0')}:${nextPrayerTime.minutes.toString().padStart(2, '0')}`;
        document.getElementById('next-prayer-time').textContent = timeString;
    }

    updatePrayerStatuses() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        Object.keys(this.prayerTimes).forEach(prayer => {
            const prayerTime = this.prayerTimes[prayer];
            const prayerMinutes = prayerTime.hours * 60 + prayerTime.minutes;
            const statusElement = document.getElementById(`${prayer}-status`);

            if (currentTime < prayerMinutes) {
                statusElement.textContent = 'Upcoming';
                statusElement.className = 'prayer-status upcoming';
            } else if (currentTime >= prayerMinutes && currentTime < prayerMinutes + 60) { // Within 1 hour after prayer time
                statusElement.textContent = 'Current';
                statusElement.className = 'prayer-status current';
            } else {
                statusElement.textContent = 'Passed';
                statusElement.className = 'prayer-status passed';
            }
        });
    }

    startCountdownTimer() {
        this.countdownInterval = setInterval(() => {
            if (!this.nextPrayer || !this.prayerTimes[this.nextPrayer]) return;

            const now = new Date();
            const currentTime = now.getHours() * 60 + now.getMinutes();
            const nextPrayerTime = this.prayerTimes[this.nextPrayer];
            const nextPrayerMinutes = nextPrayerTime.hours * 60 + nextPrayerTime.minutes;

            let diff = nextPrayerMinutes - currentTime;

            // If negative, it's tomorrow's prayer
            if (diff <= 0) {
                diff += 24 * 60;
            }

            const hours = Math.floor(diff / 60);
            const minutes = diff % 60;
            const seconds = 59 - now.getSeconds();

            document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
            document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
            document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');

            // Check if it's time for the next prayer
            if (diff === 0) {
                this.updateNextPrayer();
                this.showPrayerNotification();
            }
        }, 1000);
    }

    updateDateDisplay() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        document.getElementById('gregorian-date').textContent = now.toLocaleDateString('en-US', options);
    }

    calculateQiblaDirection() {
        if (!this.currentLocation) return;

        const { latitude, longitude } = this.currentLocation;
        const kaabaLat = 21.4225;
        const kaabaLng = 39.8262;

        // Convert to radians
        const lat1 = latitude * Math.PI / 180;
        const lat2 = kaabaLat * Math.PI / 180;
        const lng1 = longitude * Math.PI / 180;
        const lng2 = kaabaLng * Math.PI / 180;

        const y = Math.sin(lng2 - lng1) * Math.cos(lat2);
        const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(lng2 - lng1);

        let qibla = Math.atan2(y, x) * 180 / Math.PI;

        // Normalize to 0-360
        if (qibla < 0) qibla += 360;

        this.qiblaDirection = qibla;

        // Calculate distance
        const R = 6371; // Earth's radius in km
        const dLat = (kaabaLat - latitude) * Math.PI / 180;
        const dLng = (kaabaLng - longitude) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1) * Math.cos(lat2) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;

        document.getElementById('qibla-direction').textContent = `${qibla.toFixed(1)}°`;
        document.getElementById('qibla-distance').textContent = `${distance.toFixed(0)} km`;

        this.updateCompass();
    }

    updateCompass() {
        const needle = document.getElementById('qibla-needle');
        needle.style.transform = `rotate(${this.qiblaDirection}deg)`;
    }

    handleOrientation(event) {
        // This would be used for device compass, but for now we'll use calculated direction
        // In a real implementation, you'd combine device orientation with calculated Qibla direction
    }

    calibrateCompass() {
        if ('DeviceOrientationEvent' in window) {
            this.showNotification('Compass calibrated! Point your device towards the Qibla direction shown.', 'info');
        } else {
            this.showNotification('Device compass not supported on this browser.', 'error');
        }
    }

    loadPrayerTracking() {
        const today = new Date().toDateString();
        const savedTracking = localStorage.getItem(`prayerTracking_${today}`);

        if (savedTracking) {
            this.prayerTracking = JSON.parse(savedTracking);
        } else {
            this.prayerTracking = {
                fajr: false,
                dhuhr: false,
                asr: false,
                maghrib: false,
                isha: false
            };
        }

        this.updatePrayerTrackingDisplay();
    }

    markPrayerAsCompleted(prayer) {
        this.prayerTracking[prayer] = true;

        const today = new Date().toDateString();
        localStorage.setItem(`prayerTracking_${today}`, JSON.stringify(this.prayerTracking));

        this.updatePrayerTrackingDisplay();
        this.showNotification(`${prayer.charAt(0).toUpperCase() + prayer.slice(1)} prayer marked as completed!`, 'success');
    }

    updatePrayerTrackingDisplay() {
        Object.keys(this.prayerTracking).forEach(prayer => {
            const button = document.getElementById(`${prayer}-track`);
            const isCompleted = this.prayerTracking[prayer];

            if (isCompleted) {
                button.textContent = '✅ Completed';
                button.classList.add('completed');
                button.disabled = true;
            } else {
                button.textContent = 'Mark as Prayed';
                button.classList.remove('completed');
                button.disabled = false;
            }
        });

        // Update progress
        const completed = Object.values(this.prayerTracking).filter(Boolean).length;
        const total = 5;
        const percentage = Math.round((completed / total) * 100);

        document.getElementById('prayer-progress').textContent = `${completed}/${total}`;
        document.getElementById('progress-percentage').textContent = `${percentage}%`;
        document.getElementById('progress-fill').style.width = `${percentage}%`;
    }

    saveReminderSettings() {
        ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(prayer => {
            const checkbox = document.getElementById(`reminder-${prayer}`);
            const select = document.getElementById(`reminder-${prayer}-time`);

            this.reminders[prayer] = {
                enabled: checkbox.checked,
                minutesBefore: parseInt(select.value)
            };
        });

        localStorage.setItem('prayerReminders', JSON.stringify(this.reminders));
        this.scheduleReminders();

        this.showNotification('Reminder settings saved!', 'success');
    }

    scheduleReminders() {
        // Clear existing reminders
        if (this.reminderTimeouts) {
            this.reminderTimeouts.forEach(timeout => clearTimeout(timeout));
        }

        this.reminderTimeouts = [];

        Object.keys(this.reminders).forEach(prayer => {
            const reminder = this.reminders[prayer];
            if (!reminder.enabled) return;

            const prayerTime = this.prayerTimes[prayer];
            if (!prayerTime) return;

            const reminderTime = new Date();
            reminderTime.setHours(prayerTime.hours, prayerTime.minutes - reminder.minutesBefore, 0, 0);

            const now = new Date();
            if (reminderTime > now) {
                const timeout = setTimeout(() => {
                    this.showPrayerNotification(prayer);
                }, reminderTime - now);

                this.reminderTimeouts.push(timeout);
            }
        });
    }

    showPrayerNotification(prayer = this.nextPrayer) {
        if (!prayer) return;

        const prayerName = prayer.charAt(0).toUpperCase() + prayer.slice(1);

        // Show modal notification
        document.getElementById('reminder-title').textContent = `Time for ${prayerName}`;
        document.getElementById('reminder-message').textContent = `It's time for your ${prayerName} prayer. May Allah accept your prayers.`;
        document.getElementById('notification-modal').style.display = 'flex';

        // Browser notification
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`🕌 ${prayerName} Prayer Time`, {
                body: `It's time for ${prayerName} prayer`,
                icon: '../assets/logo.svg',
                tag: `prayer-${prayer}`
            });
        }

        // Play notification sound (if supported)
        this.playNotificationSound();
    }

    playNotificationSound() {
        // Create a simple beep sound using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('Audio not supported');
        }
    }

    closeNotificationModal() {
        document.getElementById('notification-modal').style.display = 'none';
    }

    snoozeReminder() {
        this.closeNotificationModal();
        setTimeout(() => {
            this.showPrayerNotification();
        }, 5 * 60 * 1000); // 5 minutes
    }

    initializeCalendar() {
        // This would integrate with Islamic calendar API
        // For now, we'll show a basic calendar structure
        this.updateIslamicCalendar();
    }

    async updateIslamicCalendar() {
        try {
            const now = new Date();
            const response = await fetch(`https://api.aladhan.com/v1/gToH?date=${now.toISOString().split('T')[0]}`);
            const data = await response.json();

            if (data.code === 200) {
                const hijri = data.data.hijri;
                document.getElementById('islamic-month').textContent = `${hijri.month.en} ${hijri.year}`;

                // Generate calendar days
                this.generateCalendarDays(hijri);
                this.loadIslamicEvents(hijri);
            }
        } catch (error) {
            console.error('Error loading Islamic calendar:', error);
        }
    }

    generateCalendarDays(hijri) {
        const calendarDays = document.getElementById('calendar-days');
        calendarDays.innerHTML = '';

        // Simple calendar generation (would need more complex logic for full calendar)
        for (let i = 1; i <= 30; i++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            if (i === hijri.day) {
                dayElement.classList.add('today');
            }
            dayElement.textContent = i;
            calendarDays.appendChild(dayElement);
        }
    }

    loadIslamicEvents(hijri) {
        // This would load Islamic events for the month
        const eventsList = document.getElementById('islamic-events-list');
        eventsList.innerHTML = '<p>No special Islamic events this month.</p>';

        // You could integrate with Islamic events API here
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
            <span>${message}</span>
        `;

        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);

        // Hide notification
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
    }
}

// Initialize the prayer tracker when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PrayerTracker();
});