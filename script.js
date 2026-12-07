(function() {
    'use strict';

    const timeMain = document.getElementById('timeMain');
    const timeSuffix = document.getElementById('timeSuffix');
    const dateDisplay = document.getElementById('dateDisplay');
    const timezoneDisplay = document.getElementById('timezoneDisplay');
    const sunriseEl = document.getElementById('sunrise');
    const sunsetEl = document.getElementById('sunset');
    const moonPhaseEl = document.getElementById('moonPhase');
    const formatToggle = document.getElementById('formatToggle');
    const formatLabel = document.getElementById('formatLabel');
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const particlesContainer = document.getElementById('particles');

    let use24Hour = true;
    let currentTheme = 'dark';

    const moonPhases = [
        'New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous',
        'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'
    ];

    function init() {
        loadPreferences();
        applyTheme();
        createParticles();
        updateClock();
        setInterval(updateClock, 1000);

        formatToggle.addEventListener('click', toggleFormat);
        themeToggle.addEventListener('click', toggleTheme);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'h' || e.key === 'H') toggleFormat();
            if (e.key === 't' || e.key === 'T') toggleTheme();
        });
    }

    function loadPreferences() {
        try {
            use24Hour = localStorage.getItem('clockFormat') !== '12h';
            currentTheme = localStorage.getItem('clockTheme') || 'dark';
            formatLabel.textContent = use24Hour ? '24H' : '12H';
            themeIcon.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
        } catch (e) {
            console.warn('localStorage not available');
        }
    }

    function savePreferences() {
        try {
            localStorage.setItem('clockFormat', use24Hour ? '24h' : '12h');
            localStorage.setItem('clockTheme', currentTheme);
        } catch (e) {
            console.warn('localStorage not available');
        }
    }

    function applyTheme() {
        document.documentElement.setAttribute('data-theme', currentTheme);
    }

    function toggleFormat() {
        use24Hour = !use24Hour;
        formatLabel.textContent = use24Hour ? '24H' : '12H';
        savePreferences();
        updateClock();
    }

    function toggleTheme() {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        themeIcon.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
        applyTheme();
        savePreferences();
    }

    function updateClock() {
        const now = new Date();

        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');

        if (use24Hour) {
            timeMain.textContent = `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`;
            timeSuffix.textContent = '';
            timeSuffix.classList.remove('visible');
        } else {
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12 || 12;
            timeMain.textContent = `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`;
            timeSuffix.textContent = ampm;
            timeSuffix.classList.add('visible');
        }

        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.textContent = now.toLocaleDateString(undefined, options);

        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const offset = -now.getTimezoneOffset();
        const sign = offset >= 0 ? '+' : '';
        const tzHours = Math.floor(Math.abs(offset) / 60);
        const tzMinutes = Math.abs(offset) % 60;
        timezoneDisplay.textContent = `${tz} (UTC${sign}${String(tzHours).padStart(2, '0')}:${String(tzMinutes).padStart(2, '0')})`;

        updateAstronomy(now);
    }

    function updateAstronomy(date) {
        const lat = 40.7128;
        const lng = -74.0060;

        const sunTimes = calculateSunTimes(date, lat, lng);
        sunriseEl.textContent = formatTime(sunTimes.sunrise, use24Hour);
        sunsetEl.textContent = formatTime(sunTimes.sunset, use24Hour);

        const moonPhase = calculateMoonPhase(date);
        moonPhaseEl.textContent = moonPhases[moonPhase];
    }

    function calculateSunTimes(date, lat, lng) {
        const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);

        const declination = -23.44 * Math.cos(2 * Math.PI * (dayOfYear + 10) / 365) * Math.PI / 180;
        const latRad = lat * Math.PI / 180;
        const lngRad = lng * Math.PI / 180;

        const cosHourAngle = -Math.tan(latRad) * Math.tan(declination);
        const hourAngle = Math.acos(Math.max(-1, Math.min(1, cosHourAngle)));

        const solarNoon = 12 - lng / 15;
        const sunrise = solarNoon - hourAngle * 180 / Math.PI / 15;
        const sunset = solarNoon + hourAngle * 180 / Math.PI / 15;

        return {
            sunrise: decimalToTime(sunrise),
            sunset: decimalToTime(sunset)
        };
    }

    function decimalToTime(decimal) {
        const hours = Math.floor(decimal);
        const minutes = Math.round((decimal - hours) * 60);
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date;
    }

    function formatTime(date, use24) {
        let hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, '0');

        if (use24) {
            return `${String(hours).padStart(2, '0')}:${minutes}`;
        } else {
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12 || 12;
            return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
        }
    }

    function calculateMoonPhase(date) {
        const knownNewMoon = new Date('2000-01-06T18:14:00Z');
        const diff = date - knownNewMoon;
        const days = diff / 86400000;
        const lunarCycle = 29.53058867;
        const phase = (days % lunarCycle + lunarCycle) % lunarCycle;
        return Math.floor(phase / (lunarCycle / 8)) % 8;
    }

    function createParticles() {
        const count = window.innerWidth < 768 ? 15 : 30;

        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';

            const size = Math.random() * 3 + 2;
            const left = Math.random() * 100;
            const delay = Math.random() * 15;
            const duration = 10 + Math.random() * 10;
            const opacity = 0.2 + Math.random() * 0.4;

            particle.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                left: ${left}%;
                animation-delay: ${delay}s;
                animation-duration: ${duration}s;
                opacity: 0;
                background: var(--accent);
            `;

            particlesContainer.appendChild(particle);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();