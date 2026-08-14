const search = document.querySelector("#search");
const searchBtn = document.querySelector("#searchBtn");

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

async function getCoordinates(city) {
  try {
    const response = await fetch(
      `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
    );

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      console.log("City not found");
      return;
    }

    const { latitude, longitude, name, country } = data.results[0];

    cityName.textContent = name;

    getWeather(latitude, longitude);
  } catch (err) {
    console.log("Error:", err);
  }
}

async function getWeather(latitude, longitude) {
  try {
    const response = await fetch(
      `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=5&timezone=auto`,
    );

    const data = await response.json();

    console.log(data);

    const dateTime = new Date(data.current.time);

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

    const current = data.current;
    const currentUnits = data.current_units;

    currentTemp.textContent = `${current.temperature_2m}${currentUnits.temperature_2m}`;
    humidity.textContent = `${current.relative_humidity_2m}${currentUnits.relative_humidity_2m}`;
    windSpeed.textContent = `${current.wind_speed_10m} ${currentUnits.wind_speed_10m}`;
    visibility.textContent = `${current.visibility / 1000} km`;
    uvIndex.textContent = data.daily.uv_index_max[0];

    const daily = data.daily;

    forecastDays.forEach((day, index) => {
      day.textContent = new Date(daily.time[index]).toLocaleDateString(
        "en-US",
        {
          weekday: "short",
        },
      );

      forecastTemps[index].textContent = `${daily.temperature_2m_max[index]}°C`;

      forecastRanges[index].textContent =
        `${daily.temperature_2m_min[index]}°C - ${daily.temperature_2m_max[index]}°C`;
    });
  } catch (err) {
    console.log("Weather data not found");
  }
}

searchBtn.addEventListener("click", () => {
  const city = search.value.trim();

  if (city === "") {
    return;
  }

  getCoordinates(city);
});
