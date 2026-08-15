const search = document.querySelector("#search");
const searchBtn = document.querySelector("#searchBtn");

const message = document.querySelector("#message");

const cityName = document.querySelector(".cityName");
const dayTime = document.querySelector(".dayTime");
const currentTemp = document.querySelector(".currentTemp");
const currentTempLogo = document.querySelector(".currentTempLogo");
const currentClimate = document.querySelector(".currentClimate");

const humidity = document.querySelector("#humidity");
const windSpeed = document.querySelector("#windSpeed");
const visibility = document.querySelector("#visibility");
const uvIndex = document.querySelector("#uvIndex");

const forecastDays = document.querySelectorAll(".forecastDay");
const forecastLogos = document.querySelectorAll(".forecastLogo");
const forecastTemps = document.querySelectorAll(".forecastTemp");
const forecastRanges = document.querySelectorAll(".forecastRange");

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

function showMessage(text) {
  message.textContent = text;
  message.classList.add("show");

  setTimeout(() => {
    message.classList.remove("show");
  }, 2500);
}

function showLoading() {
  message.textContent = "Loading weather...";
  message.classList.add("show");
}

function hideMessage() {
  message.classList.remove("show");
}

async function getCoordinates(city) {
  try {
    showLoading();

    const response = await fetch(
      `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
    );

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      showMessage("City not found. Please check the city name.");
      return;
    }

    const { latitude, longitude, name } = data.results[0];

    hideMessage();
    cityName.textContent = name;

    await getWeather(latitude, longitude);
  } catch (err) {
    console.log("Error:", err);
  }
}

function getWeatherInfo(code) {
  if (code === 0) {
    return {
      text: "Clear Sky",
      icon: "☀️",
    };
  } else if (code >= 1 && code <= 3) {
    return {
      text: "Cloudy",
      icon: "🌤️",
    };
  } else if (code >= 45 && code <= 48) {
    return {
      text: "Fog",
      icon: "🌫️",
    };
  } else if (code >= 51 && code <= 57) {
    return {
      text: "Drizzle",
      icon: "🌦️",
    };
  } else if (code >= 61 && code <= 67) {
    return {
      text: "Rain",
      icon: "🌧️",
    };
  } else if (code >= 71 && code <= 77) {
    return {
      text: "Snow",
      icon: "❄️",
    };
  } else if (code >= 80 && code <= 82) {
    return {
      text: "Rain Showers",
      icon: "🌦️",
    };
  } else if (code >= 85 && code <= 86) {
    return {
      text: "Snow Showers",
      icon: "🌨️",
    };
  } else if (code >= 95 && code <= 99) {
    return {
      text: "Thunderstorm",
      icon: "⛈️",
    };
  } else {
    return {
      text: "Unknown",
      icon: "🌡️",
    };
  }
}

async function getWeather(latitude, longitude) {
  try {
    const response = await fetch(
      `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=5&timezone=auto`,
    );

    const data = await response.json();

    const current = data.current;
    const currentUnits = data.current_units;
    const daily = data.daily;

    updateCurrentWeather(current, currentUnits, daily);
    updateInfoCards(current, currentUnits, daily);
    updateForecast(daily);

    hideMessage();
  } catch (err) {
    showMessage("Unable to load weather. Please try again.");
  }
}

function updateCurrentWeather(current, currentUnits, daily) {
  const dateTime = new Date(current.time);

  const date = dateTime.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const time = dateTime.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  dayTime.textContent = `${date} • ${time}`;

  currentTemp.textContent = `${current.temperature_2m}${currentUnits.temperature_2m}`;

  const weatherInfo = getWeatherInfo(daily.weather_code[0]);

  currentTempLogo.textContent = weatherInfo.icon;
  currentClimate.textContent = weatherInfo.text;
}

function updateInfoCards(current, currentUnits, daily) {
  humidity.textContent = `${current.relative_humidity_2m}${currentUnits.relative_humidity_2m}`;

  windSpeed.textContent = `${current.wind_speed_10m} ${currentUnits.wind_speed_10m}`;

  visibility.textContent = `${(current.visibility / 1000).toFixed(2)} km`;

  uvIndex.textContent = daily.uv_index_max[0];
}

function updateForecast(daily) {
  forecastDays.forEach((day, index) => {
    day.textContent = new Date(daily.time[index]).toLocaleDateString("en-US", {
      weekday: "short",
    });

    const weatherInfo = getWeatherInfo(daily.weather_code[index]);

    forecastLogos[index].textContent = weatherInfo.icon;

    forecastTemps[index].textContent = `${daily.temperature_2m_max[index]}°C`;

    forecastRanges[index].textContent =
      `${daily.temperature_2m_min[index]}°C - ${daily.temperature_2m_max[index]}°C`;
  });
}

function searchCity() {
  const city = search.value.trim();

  if (city === "") {
    showMessage("Please enter a city name.");
    return;
  }

  getCoordinates(city);
}

searchBtn.addEventListener("click", searchCity);

search.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchCity();
  }
});

getCoordinates("Delhi");
