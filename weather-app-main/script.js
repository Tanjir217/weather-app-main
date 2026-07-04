const searchBtn = document.querySelector("#searchBtn");
const searchInput = document.querySelector(".inputBtn input");
const currentLocation = document.querySelector("#current-location");
const hourlyDate = document.querySelector("#hourly-date");
const currentTemp = document.querySelector("#current-Temp");
const weatherImg = document.querySelector("#weather-image");
const feelsLike = document.querySelector("#feels-like");
const humidity = document.querySelector("#humidity");
const wind = document.querySelector("#wind");
const precipitation = document.querySelector("#precipitation");
const hourlyBoxes = document.querySelectorAll(
  ".main-right .main-right-box:not(.main-right-box1)",
);
const dailyBoxes = document.querySelectorAll(".daily-forecast-container .box");
const apiKey = "b1c7294d067706f17d130c18e940a639";

searchBtn.addEventListener("click", function () {
  const city = searchInput.value;
  if (city !== "") {
    getWeatherData(city);
    getForecastData(city);
    searchInput.value = "";
  } else {
    console.log(`enter a valid location ${city} is not a valid location`);
  }
});

function convertKelvinTOCelcius(rawTemp) {
  const celcius = rawTemp - 273.15;
  const finalTemp = Math.round(celcius);
  return `${finalTemp}°`;
}

function formatedLocation(cityName, countryCode) {
  const translator = new Intl.DisplayNames(["en"], { type: "region" });
  const fullCoutntryName = translator.of(countryCode);
  return `${cityName}, ${fullCoutntryName}`;
}

function weatherImage(img) {
  if (img === "Rain") {
    weatherImg.style.backgroundImage = `url('assets/images/icon-rain.webp')`;
  } else if (img === "Clear") {
    weatherImg.style.backgroundImage = `url('assets/images/icon-sunny.webp')`;
  } else if (img === "Clouds") {
    weatherImg.style.backgroundImage = `url('assets/images/icon-overcast.webp')`;
  }
}

function feelsLikeNum(val) {
  const celcius = val - 273.15;
  const feels = Math.round(celcius);
  return `${feels}°`;
}
function formatedHumidity(val) {
  return `${val}%`;
}
function formatedWind(val) {
  return `${val} Km/h`;
}
function formatedPrecipitation(val) {
  const rainVolume = val.rain?.["1h"] || 0;
  const snowVolume = val.snow?.["1h"] || 0;
  return `${rainVolume + snowVolume} mm`;
}
function updateHourlyData(val) {
  hourlyBoxes.forEach((box, index) => {
    const weatherData = val[index];
    if (weatherData) {
      const dateObj = new Date(weatherData.dt * 1000);
    //   console.log(dateObj);
      const timeString = dateObj.toLocaleTimeString("en-US", {
        hour: "numeric",
        hour12: true,
      });
      const temp = Math.round(weatherData.main.temp - 273.15);
      const condition = weatherData.weather[0].main;
      let iconPath = `assets/images/icon-sunny.webp`;
      if (condition === "Rain") iconPath = `assets/images/icon-rain.webp`;
      if (condition === "Clouds") iconPath = `assets/images/icon-overcast.webp`;
      box.innerHTML = `<div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <img src="${iconPath}" alt="${condition}" style="width: 30px; height: 30px;" />
                        <span>${timeString}</span>
                    </div>
                    <span>${temp}°</span>
                </div>`;
    }
  });
}
function updateDaliyForecast(val) {
  const dailyData = val.filter((item, index) => index % 8 === 0);
  dailyBoxes.forEach((box, index) => {
    const weatherData = dailyData[index];
    if (weatherData) {
      const dataObj = new Date(weatherData.dt * 1000);
      const dayString = dataObj.toLocaleDateString("en-US", {
        weekday: "short",
      });
      const maxTemp = Math.round(weatherData.main.temp_max - 273.15);
      const minTemp = Math.round(weatherData.main.temp_min - 273.15);
      const condition = weatherData.weather[0].main;
      let iconPath = `assets/images/icon-sunny.webp`;
      if (condition === "Rain") iconPath = `assets/images/icon-rain.webp`;
      if (condition === "Clouds") iconPath = `assets/images/icon-overcast.webp`;
      box.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: space-around; height: 100%; padding: 10px 0;">
                   <span style="color: var(--Neutral-0); font-size: 16px;">${dayString}</span>
                    <img src="${iconPath}" alt="${condition}" style="width: 40px; height: 40px;" />
                    <div style="display: flex; gap: 10px;">
                        <span style="color: var(--Neutral-0); font-weight: 600;">${maxTemp}°</span>
                        <span style="color: var(--Neutral-300);">${minTemp}°</span>
                    </div>
                </div>
                `;
                box.style.display = 'block'

    }else{
        box.style.display = 'none'
    }
  });
}
async function getWeatherData(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`;
  try {
    const respons = await fetch(url);
    if (!respons.ok) {
      throw new Error("City Not Found");
    }
    const data = await respons.json();
    currentTemp.innerText = convertKelvinTOCelcius(data.main.temp);
    currentLocation.innerText = formatedLocation(data.name, data.sys.country);
    weatherImage(data.weather[0].main);
    feelsLike.innerText = feelsLikeNum(data.main.feels_like);
    humidity.innerText = formatedHumidity(data.main.humidity);
    wind.innerText = formatedWind(data.wind.speed);
    precipitation.innerText = formatedPrecipitation(data);
    getForecastData(city);
    console.log(`API CALLED SUCCESSFULLY`, data);
  } catch (error) {
    console.log(`Something is wrong`, error);
  }
}
async function getForecastData(city) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}`;
  try {
    const respons = await fetch(url);
    if (!respons.ok) {
      throw new Error(`something went wrong`);
    }
    const data = await respons.json();
    updateHourlyData(data.list);
    updateDaliyForecast(data.list)
  } catch (error) {
    console.log(`Something is wrong`, error);
  }
}
document.addEventListener("DOMContentLoaded", () => {
  getWeatherData("Dhaka");

  currentLocation.innerText = "Dhaka, Bangladesh";
  const date = new Date();
  const CurrentOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const hourlyOptions = { weekday: "long" };
  const formatedDate = date.toLocaleString("en-US", CurrentOptions);
  const currentTime = document.querySelector("#current-Time");
  currentTime.innerText = formatedDate;
  const formatedHourlyDate = date.toLocaleDateString("en-US", hourlyOptions);
  hourlyDate.innerText = formatedHourlyDate;
});
