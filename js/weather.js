class WeatherTracker {
    constructor() {
        this.currentLocation = null;
        this.weatherData = null;
        this.forecastData = null;
        this.weatherHistory = this.loadWeatherHistory();
        this.charts = {};
        this.currentTab = 'current';

        // Meteo API configuration
        this.meteoApiUrl = 'https://api.open-meteo.com/v1/forecast';

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.tryAutoLocation();
        this.initializeCharts();
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.weather-tabs .tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Location search
        document.getElementById('search-btn').addEventListener('click', () => {
            this.searchLocation();
        });

        document.getElementById('location-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchLocation();
            }
        });

        // Current location button
        document.getElementById('current-location-btn').addEventListener('click', () => {
            this.getCurrentLocation();
        });

        // Retry button
        document.getElementById('retry-btn').addEventListener('click', () => {
            this.loadWeatherData();
        });

        // Forecast period change
        document.getElementById('forecast-period').addEventListener('change', (e) => {
            this.loadForecast(e.target.value);
        });

        // History period change
        document.getElementById('history-period').addEventListener('change', (e) => {
            this.updateHistoryChart(e.target.value);
        });

        // Export weather history
        document.getElementById('export-weather-history-btn').addEventListener('click', () => {
            this.exportWeatherHistory();
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.weather-tabs .tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.weather-content').forEach(content => {
            content.classList.remove('active');
        });
        document.querySelector(`.weather-content[data-tab="${tabName}"]`).classList.add('active');

        this.currentTab = tabName;

        // Refresh tab-specific content
        if (tabName === 'forecast' && this.currentLocation) {
            this.loadForecast();
        } else if (tabName === 'history') {
            this.updateHistoryChart();
        } else if (tabName === 'alerts' && this.currentLocation) {
            this.loadWeatherAlerts();
        }
    }

    async searchLocation() {
        const query = document.getElementById('location-input').value.trim();
        if (!query) {
            this.showNotification('Please enter a location', 'error');
            return;
        }

        // Try to parse as coordinates first
        const coordMatch = query.match(/^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/);
        if (coordMatch) {
            const lat = parseFloat(coordMatch[1]);
            const lng = parseFloat(coordMatch[2]);
            if (this.isValidCoordinates(lat, lng)) {
                this.setLocation({ lat, lng, name: `${lat.toFixed(4)}, ${lng.toFixed(4)}` });
                return;
            }
        }

        // Geocode city name using a free geocoding service
        try {
            const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
            const data = await response.json();

            if (data.results && data.results.length > 0) {
                const result = data.results[0];
                this.setLocation({
                    lat: result.latitude,
                    lng: result.longitude,
                    name: result.name + (result.country ? ', ' + result.country : '')
                });
            } else {
                this.showNotification('Location not found. Try entering coordinates (lat,lng)', 'error');
            }
        } catch (error) {
            console.error('Geocoding error:', error);
            this.showNotification('Error searching for location', 'error');
        }
    }

    async getCurrentLocation() {
        if (!navigator.geolocation) {
            this.showNotification('Geolocation is not supported by this browser', 'error');
            return;
        }

        this.showNotification('Getting your location...', 'info');

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    // Reverse geocode to get location name
                    const response = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?lat=${latitude}&lng=${longitude}&language=en&format=json`);
                    const data = await response.json();

                    let locationName = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
                    if (data.results && data.results.length > 0) {
                        const result = data.results[0];
                        locationName = result.name + (result.country ? ', ' + result.country : '');
                    }

                    this.setLocation({
                        lat: latitude,
                        lng: longitude,
                        name: locationName
                    });
                } catch (error) {
                    this.setLocation({
                        lat: latitude,
                        lng: longitude,
                        name: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
                    });
                }
            },
            (error) => {
                console.error('Geolocation error:', error);
                let message = 'Unable to get your location';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        message = 'Location access denied. Please enable location permissions.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        message = 'Location information is unavailable.';
                        break;
                    case error.TIMEOUT:
                        message = 'Location request timed out.';
                        break;
                }
                this.showNotification(message, 'error');
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000 // 5 minutes
            }
        );
    }

    tryAutoLocation() {
        // Try to get location from localStorage first
        const savedLocation = localStorage.getItem('weatherTrackerLocation');
        if (savedLocation) {
            try {
                this.setLocation(JSON.parse(savedLocation));
                return;
            } catch (error) {
                console.error('Error parsing saved location:', error);
            }
        }

        // If no saved location, try to get current location
        this.getCurrentLocation();
    }

    setLocation(location) {
        this.currentLocation = location;
        localStorage.setItem('weatherTrackerLocation', JSON.stringify(location));

        // Update status bar
        document.getElementById('current-location').textContent = `Location: ${location.name}`;

        // Load weather data
        this.loadWeatherData();
    }

    isValidCoordinates(lat, lng) {
        return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
    }

    async loadWeatherData() {
        if (!this.currentLocation) return;

        this.showLoading(true);
        this.hideError();

        try {
            const { lat, lng } = this.currentLocation;
            const url = `${this.meteoApiUrl}?latitude=${lat}&longitude=${lng}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,visibility,uv_index,precipitation&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum&timezone=auto`;

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            this.weatherData = data;

            this.displayCurrentWeather();
            this.saveWeatherHistory();
            this.updateStatusBar();

            // Load forecast if on forecast tab
            if (this.currentTab === 'forecast') {
                this.loadForecast();
            }

            // Load alerts if on alerts tab
            if (this.currentTab === 'alerts') {
                this.loadWeatherAlerts();
            }

        } catch (error) {
            console.error('Error loading weather data:', error);
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }

    displayCurrentWeather() {
        if (!this.weatherData) return;

        const current = this.weatherData.current_weather;
        const hourly = this.weatherData.hourly;
        const daily = this.weatherData.daily;

        // Update main weather display
        document.getElementById('temperature').textContent = `${Math.round(current.temperature)}°C`;
        document.getElementById('weather-description').textContent = this.getWeatherDescription(current.weathercode);
        document.getElementById('location-name').textContent = this.currentLocation.name;
        document.getElementById('weather-icon-large').innerHTML = `<span class="weather-emoji">${this.getWeatherEmoji(current.weathercode)}</span>`;

        // Update current hour details
        const currentHourIndex = Math.floor(new Date().getHours());
        document.getElementById('feels-like').textContent = `${Math.round(hourly.temperature_2m[currentHourIndex])}°C`;
        document.getElementById('humidity').textContent = `${hourly.relative_humidity_2m[currentHourIndex]}%`;
        document.getElementById('wind-speed').textContent = `${hourly.wind_speed_10m[currentHourIndex]} km/h`;
        document.getElementById('wind-direction').textContent = this.getWindDirection(hourly.wind_direction_10m[currentHourIndex]);
        document.getElementById('visibility').textContent = `${(hourly.visibility[currentHourIndex] / 1000).toFixed(1)} km`;
        document.getElementById('uv-index').textContent = hourly.uv_index[currentHourIndex].toFixed(1);
        document.getElementById('precipitation').textContent = `${hourly.precipitation[currentHourIndex]} mm`;
        document.getElementById('pressure').textContent = '-- hPa'; // Not available in free API

        // Update sunrise/sunset
        const todayIndex = 0;
        const sunrise = new Date(daily.sunrise[todayIndex]);
        const sunset = new Date(daily.sunset[todayIndex]);
        document.getElementById('sunrise').textContent = sunrise.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        document.getElementById('sunset').textContent = sunset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        // Show weather display
        document.getElementById('current-weather-display').style.display = 'block';
    }

    async loadForecast(period = 'daily') {
        if (!this.currentLocation) return;

        const forecastContainer = document.getElementById('forecast-container');
        const loading = document.getElementById('forecast-loading');

        loading.style.display = 'flex';
        forecastContainer.innerHTML = '';

        try {
            const { lat, lng } = this.currentLocation;
            let url;

            if (period === 'hourly') {
                url = `${this.meteoApiUrl}?latitude=${lat}&longitude=${lng}&hourly=temperature_2m,relative_humidity_2m,precipitation,weathercode,wind_speed_10m&forecast_hours=24&timezone=auto`;
            } else {
                url = `${this.meteoApiUrl}?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&forecast_days=7&timezone=auto`;
            }

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            this.forecastData = data;

            this.displayForecast(period);

        } catch (error) {
            console.error('Error loading forecast:', error);
            forecastContainer.innerHTML = '<div class="forecast-error">Error loading forecast data</div>';
        } finally {
            loading.style.display = 'none';
        }
    }

    displayForecast(period) {
        const container = document.getElementById('forecast-container');
        container.innerHTML = '';

        if (period === 'hourly') {
            const hourly = this.forecastData.hourly;
            for (let i = 0; i < 24; i++) {
                const time = new Date(hourly.time[i]);
                const hourElement = document.createElement('div');
                hourElement.className = 'forecast-item hourly';
                hourElement.innerHTML = `
                    <div class="forecast-time">${time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    <div class="forecast-icon">${this.getWeatherEmoji(hourly.weathercode[i])}</div>
                    <div class="forecast-temp">${Math.round(hourly.temperature_2m[i])}°C</div>
                    <div class="forecast-details">
                        <div class="forecast-rain">${hourly.precipitation[i]}mm</div>
                        <div class="forecast-wind">${hourly.wind_speed_10m[i]}km/h</div>
                    </div>
                `;
                container.appendChild(hourElement);
            }
        } else {
            const daily = this.forecastData.daily;
            for (let i = 0; i < 7; i++) {
                const date = new Date(daily.time[i]);
                const dayElement = document.createElement('div');
                dayElement.className = 'forecast-item daily';
                dayElement.innerHTML = `
                    <div class="forecast-time">${i === 0 ? 'Today' : date.toLocaleDateString([], { weekday: 'short' })}</div>
                    <div class="forecast-icon">${this.getWeatherEmoji(daily.weathercode[i])}</div>
                    <div class="forecast-temp">
                        <span class="temp-max">${Math.round(daily.temperature_2m_max[i])}°</span>
                        <span class="temp-min">${Math.round(daily.temperature_2m_min[i])}°</span>
                    </div>
                    <div class="forecast-details">
                        <div class="forecast-rain">${daily.precipitation_sum[i]}mm</div>
                    </div>
                `;
                container.appendChild(dayElement);
            }
        }
    }

    async loadWeatherAlerts() {
        // Note: Open-Meteo doesn't provide weather alerts in the free tier
        // This would require a different API service for alerts
        const alertsContainer = document.getElementById('alerts-container');
        alertsContainer.innerHTML = `
            <div class="no-alerts">
                <div class="no-alerts-icon">✅</div>
                <div class="no-alerts-message">Weather alerts are not available with the current API. Consider upgrading to a premium weather service for alert functionality.</div>
            </div>
        `;
    }

    updateHistoryChart(period = '7') {
        const days = parseInt(period);
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const historyData = this.weatherHistory.filter(entry =>
            new Date(entry.timestamp) >= cutoffDate
        );

        if (historyData.length === 0) {
            document.getElementById('weather-history-chart').style.display = 'none';
            document.getElementById('weather-history-list').innerHTML = '<div class="no-history">No weather history available</div>';
            return;
        }

        document.getElementById('weather-history-chart').style.display = 'block';

        // Prepare data for chart
        const labels = historyData.map(entry => new Date(entry.timestamp).toLocaleDateString());
        const temperatures = historyData.map(entry => entry.temperature);

        if (this.charts.history) {
            this.charts.history.destroy();
        }

        const ctx = document.getElementById('weather-history-chart');
        this.charts.history = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Temperature (°C)',
                    data: temperatures,
                    borderColor: '#36A2EB',
                    backgroundColor: 'rgba(54, 162, 235, 0.1)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        });

        // Update history list
        this.displayHistoryList(historyData);
    }

    displayHistoryList(historyData) {
        const list = document.getElementById('weather-history-list');
        list.innerHTML = '';

        historyData.slice(-10).reverse().forEach(entry => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div class="history-date">${new Date(entry.timestamp).toLocaleString()}</div>
                <div class="history-weather">
                    <span class="weather-emoji">${this.getWeatherEmoji(entry.weathercode)}</span>
                    <span class="temperature">${entry.temperature}°C</span>
                    <span class="location">${entry.location}</span>
                </div>
            `;
            list.appendChild(item);
        });
    }

    saveWeatherHistory() {
        if (!this.weatherData || !this.currentLocation) return;

        const entry = {
            timestamp: new Date().toISOString(),
            location: this.currentLocation.name,
            temperature: this.weatherData.current_weather.temperature,
            weathercode: this.weatherData.current_weather.weathercode,
            windSpeed: this.weatherData.current_weather.windspeed,
            windDirection: this.weatherData.current_weather.winddirection
        };

        this.weatherHistory.push(entry);

        // Keep only last 90 days of history
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        this.weatherHistory = this.weatherHistory.filter(entry =>
            new Date(entry.timestamp) >= ninetyDaysAgo
        );

        this.saveWeatherHistoryToStorage();
    }

    exportWeatherHistory() {
        const csvContent = [
            ['Date', 'Time', 'Location', 'Temperature (°C)', 'Weather Code', 'Wind Speed (km/h)', 'Wind Direction'].join(','),
            ...this.weatherHistory.map(entry => [
                new Date(entry.timestamp).toLocaleDateString(),
                new Date(entry.timestamp).toLocaleTimeString(),
                `"${entry.location}"`,
                entry.temperature,
                entry.weathercode,
                entry.windSpeed || '',
                entry.windDirection || ''
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `weather_history_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Weather history exported successfully!', 'success');
    }

    updateStatusBar() {
        if (this.weatherData) {
            const temp = Math.round(this.weatherData.current_weather.temperature);
            document.getElementById('current-temp').textContent = `${temp}°C`;
            document.getElementById('last-updated').textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
        }
    }

    // Utility methods
    getWeatherDescription(code) {
        const descriptions = {
            0: 'Clear sky',
            1: 'Mainly clear',
            2: 'Partly cloudy',
            3: 'Overcast',
            45: 'Fog',
            48: 'Depositing rime fog',
            51: 'Light drizzle',
            53: 'Moderate drizzle',
            55: 'Dense drizzle',
            56: 'Light freezing drizzle',
            57: 'Dense freezing drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            66: 'Light freezing rain',
            67: 'Heavy freezing rain',
            71: 'Slight snow fall',
            73: 'Moderate snow fall',
            75: 'Heavy snow fall',
            77: 'Snow grains',
            80: 'Slight rain showers',
            81: 'Moderate rain showers',
            82: 'Heavy rain showers',
            85: 'Slight snow showers',
            86: 'Heavy snow showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with slight hail',
            99: 'Thunderstorm with heavy hail'
        };
        return descriptions[code] || 'Unknown';
    }

    getWeatherEmoji(code) {
        const emojis = {
            0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
            45: '🌫️', 48: '🌫️',
            51: '🌦️', 53: '🌦️', 55: '🌦️',
            56: '🌨️', 57: '🌨️',
            61: '🌧️', 63: '🌧️', 65: '🌧️',
            66: '🌨️', 67: '🌨️',
            71: '❄️', 73: '❄️', 75: '❄️', 77: '❄️',
            80: '🌦️', 81: '🌦️', 82: '🌦️',
            85: '🌨️', 86: '🌨️',
            95: '⛈️', 96: '⛈️', 99: '⛈️'
        };
        return emojis[code] || '🌤️';
    }

    getWindDirection(degrees) {
        const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
        const index = Math.round(degrees / 22.5) % 16;
        return directions[index];
    }

    initializeCharts() {
        // Charts will be initialized when data is available
    }

    loadWeatherHistory() {
        const data = localStorage.getItem('weatherTrackerHistory');
        return data ? JSON.parse(data) : [];
    }

    saveWeatherHistoryToStorage() {
        localStorage.setItem('weatherTrackerHistory', JSON.stringify(this.weatherHistory));
    }

    showLoading(show) {
        document.getElementById('weather-loading').style.display = show ? 'flex' : 'none';
        document.getElementById('current-weather-display').style.display = show ? 'none' : 'block';
    }

    showError(message) {
        document.getElementById('weather-error').style.display = 'flex';
        document.getElementById('error-message').textContent = message;
        document.getElementById('current-weather-display').style.display = 'none';
    }

    hideError() {
        document.getElementById('weather-error').style.display = 'none';
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span class="notification-icon">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
            <span>${message}</span>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);

        // Hide and remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize weather tracker when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WeatherTracker();
});