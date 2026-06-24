const API_KEY = "YOUR_API_KEY_HERE";
const BASE_URL = "https://api.openweathermap.org/data/2.5";

const USE_MOCK_DATA = true;

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const errorMessage = document.getElementById("errorMessage");
const loading = document.getElementById("loading");
const weatherCard = document.getElementById("weatherCard");
const forecastSection = document.getElementById("forecastSection");
const forecastRow = document.getElementById("forecastRow");
const recentList = document.getElementById("recentList");
const recentSection = document.getElementById("recentSection");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");

const mockWeatherData = {
    "london": {
        name: "London", main: { temp: 15, feels_like: 13, humidity: 72, pressure: 1015 },
        weather: [{ description: "overcast clouds", icon: "04d" }],
        wind: { speed: 5.1 }
    },
    "gaza": {
        name: "Gaza", main: { temp: 28, feels_like: 30, humidity: 65, pressure: 1010 },
        weather: [{ description: "clear sky", icon: "01d" }],
        wind: { speed: 3.2 }
    },
    "tokyo": {
        name: "Tokyo", main: { temp: 22, feels_like: 21, humidity: 55, pressure: 1018 },
        weather: [{ description: "few clouds", icon: "02d" }],
        wind: { speed: 4.0 }
    },
    "paris": {
        name: "Paris", main: { temp: 18, feels_like: 17, humidity: 60, pressure: 1020 },
        weather: [{ description: "light rain", icon: "10d" }],
        wind: { speed: 6.5 }
    },
    "new york": {
        name: "New York", main: { temp: 20, feels_like: 19, humidity: 58, pressure: 1012 },
        weather: [{ description: "partly cloudy", icon: "03d" }],
        wind: { speed: 7.2 }
    }
};

const mockForecastData = [
    { day: "Mon", temp: 22, low: 15, icon: "01d" },
    { day: "Tue", temp: 20, low: 14, icon: "02d" },
    { day: "Wed", temp: 18, low: 12, icon: "10d" },
    { day: "Thu", temp: 24, low: 16, icon: "01d" },
    { day: "Fri", temp: 21, low: 13, icon: "03d" }
];

async function getWeather(city) {
    if (USE_MOCK_DATA) {
        const key = city.toLowerCase();
        const data = mockWeatherData[key];

        await new Promise(r => setTimeout(r, 800));

        if (!data) {
            throw new Error("City not found");
        }
        return data;
    } else {
        const url = `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);

        if (response.status === 404) {
            throw new Error("City not found");
        }
        if (!response.ok) {
            throw new Error("Failed to fetch weather data");
        }

        const data = await response.json();
        return data;
    }
}

function displayWeather(data) {
    const city = data.name;
    const temp = Math.round(data.main.temp);
    const feels = Math.round(data.main.feels_like);
    const hum = data.main.humidity;
    const press = data.main.pressure;
    const desc = data.weather[0].description;
    const icon = data.weather[0].icon;
    const wind = data.wind.speed;

    cityName.textContent = city;
    temperature.textContent = temp;
    description.textContent = desc;
    weatherIcon.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
    weatherIcon.alt = desc;
    feelsLike.textContent = feels;
    humidity.textContent = hum;
    windSpeed.textContent = wind;
    pressure.textContent = press;

    weatherCard.style.display = "block";
}

async function displayForecast(city) {
    let forecastData = mockForecastData;

    if (!USE_MOCK_DATA) {
        const url = `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch forecast data");
        }

        const data = await response.json();

        const dailyEntries = data.list.filter(entry => entry.dt_txt.includes("12:00:00"));

        forecastData = dailyEntries.slice(0, 5).map(entry => {
            const date = new Date(entry.dt_txt);
            const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
            return {
                day: dayName,
                temp: Math.round(entry.main.temp_max),
                low: Math.round(entry.main.temp_min),
                icon: entry.weather[0].icon
            };
        });
    }

    const html = forecastData.map(day => `
        <div class="forecast-item">
            <div class="day">${day.day}</div>
            <img class="forecast-icon" src="https://openweathermap.org/img/wn/${day.icon}@2x.png" alt="">
            <div class="forecast-temp">${day.temp}&deg;</div>
            <div class="forecast-low">${day.low}&deg;</div>
        </div>
    `).join("");

    forecastRow.innerHTML = html;
    forecastSection.style.display = "block";
}

async function searchWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name");
        return;
    }

    showLoading();

    try {
        const data = await getWeather(city);
        displayWeather(data);
        await displayForecast(city);
        saveSearch(city);
        loadRecentSearches();
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

searchBtn.addEventListener("click", searchWeather);
cityInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") searchWeather();
});

function saveSearch(city) {
    let searches = JSON.parse(localStorage.getItem("recentSearches")) || [];

    searches = searches.filter(
        s => s.toLowerCase() !== city.toLowerCase()
    );

    searches.unshift(city);

    searches = searches.slice(0, 8);

    localStorage.setItem("recentSearches", JSON.stringify(searches));
}

function loadRecentSearches() {
    const searches = JSON.parse(localStorage.getItem("recentSearches")) || [];

    if (searches.length === 0) {
        recentSection.style.display = "none";
        return;
    }

    recentSection.style.display = "block";

    const html = searches.map(city => `
        <button class="recent-item" data-city="${city}">${city}</button>
    `).join("");

    recentList.innerHTML = html;

    const items = recentList.querySelectorAll(".recent-item");
    items.forEach(item => {
        item.addEventListener("click", () => {
            cityInput.value = item.dataset.city;
            searchWeather();
        });
    });
}

function showLoading() {
    loading.style.display = "block";
    weatherCard.style.display = "none";
    forecastSection.style.display = "none";
    errorMessage.style.display = "none";
}

function hideLoading() {
    loading.style.display = "none";
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
}

loadRecentSearches();