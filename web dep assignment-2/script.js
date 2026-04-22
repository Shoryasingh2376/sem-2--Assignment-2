const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherDisplay = document.getElementById('weatherDisplay');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

document.addEventListener('DOMContentLoaded', loadHistory);

searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});
clearHistoryBtn.addEventListener('click', clearHistory);

function handleSearch() {
    const city = cityInput.value.trim();
    if (!city) return;
    getWeather(city);
    cityInput.value = "";
}

async function getWeather(city) {
    weatherDisplay.innerHTML = `<p class="loading">⏳ Fetching weather...</p>`;

    try {
        const geoRes = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`
        );
        const geoData = await geoRes.json();

        if (!geoData.results?.length) {
            throw new Error("❌ City not found");
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m,apparent_temperature,weather_code`
        );

        const weatherData = await weatherRes.json();
        const current = weatherData.current;

        const formattedData = {
            location: `${name}, ${country}`,
            temperature: current.temperature_2m,
            feelsLike: current.apparent_temperature,
            humidity: current.relative_humidity_2m,
            windSpeed: current.wind_speed_10m,
            weatherCode: current.weather_code,
            time: new Date().toLocaleString()
        };

        displayWeather(formattedData);
        saveToHistory(city);

    } catch (error) {
        weatherDisplay.innerHTML = `<p class="error">${error.message}</p>`;
    }
}

function displayWeather(data) {
    weatherDisplay.innerHTML = `
        <div class="weather-info">
            <h2>${data.location}</h2>
            <p class="temp">${Math.round(data.temperature)}°C</p>
            <div class="details">
                <p>🌡️ Feels Like: <strong>${data.feelsLike}°C</strong></p>
                <p>💧 Humidity: <strong>${data.humidity}%</strong></p>
                <p>💨 Wind: <strong>${data.windSpeed} km/h</strong></p>
                <p>🕒 Updated: <strong>${data.time}</strong></p>
            </div>
        </div>
    `;
}

function saveToHistory(city) {
    let history = JSON.parse(localStorage.getItem('weatherHistory')) || [];

    if (!history.includes(city)) {
        history.unshift(city);
        history = history.slice(0, 5);
        localStorage.setItem('weatherHistory', JSON.stringify(history));
    }

    loadHistory();
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('weatherHistory')) || [];

    historyList.innerHTML = history.map(city => `
        <li onclick="getWeather('${city}')">📍 ${city}</li>
    `).join('');
}

function clearHistory() {
    localStorage.removeItem('weatherHistory');
    loadHistory();
}