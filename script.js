const WEATHER_CODES = {
  0: ["晴朗", "☀️"],
  1: ["大致晴朗", "🌤️"],
  2: ["局部多雲", "⛅"],
  3: ["陰天", "☁️"],
  45: ["有霧", "🌫️"],
  48: ["霧凇", "🌫️"],
  51: ["毛毛雨", "🌦️"],
  61: ["小雨", "🌧️"],
  63: ["中雨", "🌧️"],
  65: ["大雨", "⛈️"],
  80: ["陣雨", "🌦️"],
  95: ["雷雨", "⛈️"]
};

const buttons = document.querySelectorAll(".city-switcher button");
const forecastGrid = document.getElementById("forecast-grid");

function mapWeather(code) {
  return WEATHER_CODES[code] || ["多雲時晴", "🌤️"];
}

async function loadWeather(city, lat, lon) {
  document.getElementById("city-name").textContent = city;
  document.getElementById("updated-at").textContent = "更新中...";

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("API 回應異常");
    const data = await res.json();

    const current = data.current;
    const [desc, icon] = mapWeather(current.weather_code);

    document.getElementById("weather-icon").textContent = icon;
    document.getElementById("temp-now").textContent = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById("weather-desc").textContent = desc;
    document.getElementById("feels-like").textContent = `${Math.round(current.apparent_temperature)}°C`;
    document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
    document.getElementById("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    document.getElementById("updated-at").textContent = `更新時間：${current.time.replace("T", " ")}`;

    forecastGrid.innerHTML = data.daily.time
      .map((date, i) => {
        const [, dayIcon] = mapWeather(data.daily.weather_code[i]);
        const max = Math.round(data.daily.temperature_2m_max[i]);
        const min = Math.round(data.daily.temperature_2m_min[i]);
        return `
          <div class="day-card">
            <div class="date">${date.slice(5)}</div>
            <div class="day-icon">${dayIcon}</div>
            <div class="range">${min}° / ${max}°</div>
          </div>
        `;
      })
      .join("");
  } catch (err) {
    document.getElementById("updated-at").textContent = `載入失敗：${err.message}`;
  }
}

buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    buttons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    loadWeather(btn.dataset.city, btn.dataset.lat, btn.dataset.lon);
  });
});

loadWeather("高雄", "22.6273", "120.3014");