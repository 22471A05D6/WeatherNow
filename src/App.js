import { useState } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);

  // Weather code to emoji/icon mapping
  const weatherIcons = {
    0: "☀️", // Clear sky
    1: "🌤️", // Mainly clear
    2: "⛅", // Partly cloudy
    3: "☁️", // Overcast
    45: "🌫️", // Fog
    48: "🌫️", // Depositing rime fog
    51: "🌦️", // Light drizzle
    53: "🌦️", // Moderate drizzle
    55: "🌧️", // Dense drizzle
    56: "🌦️", // Light freezing drizzle
    57: "🌧️", // Dense freezing drizzle
    61: "🌦️", // Slight rain
    63: "🌧️", // Moderate rain
    65: "🌧️", // Heavy rain
    66: "🌧️❄️", // Light freezing rain
    67: "🌧️❄️", // Heavy freezing rain
    71: "🌨️", // Slight snow fall
    73: "🌨️", // Moderate snow fall
    75: "❄️", // Heavy snow fall
    77: "🌨️", // Snow grains
    80: "🌦️", // Rain showers slight
    81: "🌧️", // Rain showers moderate
    82: "⛈️", // Rain showers violent
    85: "🌨️", // Snow showers slight
    86: "❄️", // Snow showers heavy
    95: "⛈️", // Thunderstorm
    96: "⛈️🌧️", // Thunderstorm with slight hail
    99: "⛈️❄️", // Thunderstorm with heavy hail
  };

  // Fetch weather by city name
  const fetchWeather = async () => {
    if (!city) return;
    setLoading(true);
    setWeather(null);
    setForecast([]);

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
      );

      if (!response.ok) {
        setWeather("❌ City not found");
        setLoading(false);
        return;
      }

      const geoData = await response.json();
      if (!geoData.results || geoData.results.length === 0) {
        setWeather("❌ City not found");
        setLoading(false);
        return;
      }

      const { latitude, longitude } = geoData.results[0];
      await fetchWeatherData(latitude, longitude);
    } catch (error) {
      setWeather("⚠️ Error fetching weather data");
    } finally {
      setLoading(false);
    }
  };

  // Fetch weather using lat/lon
  const fetchWeatherData = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
      );

      const data = await response.json();

      if (!data || !data.current_weather) {
        setWeather("⚠️ Unable to fetch weather info");
        return;
      }

      setWeather(data.current_weather);
      setForecast(
        data.daily.time.map((date, i) => ({
          date,
          max: data.daily.temperature_2m_max[i],
          min: data.daily.temperature_2m_min[i],
          code: data.daily.weathercode[i],
        }))
      );
    } catch (error) {
      setWeather("⚠️ Error fetching weather forecast");
    }
  };

  // Fetch weather by live location
  const fetchByLocation = () => {
    if (!navigator.geolocation) {
      setWeather("❌ Geolocation not supported in your browser");
      return;
    }

    setLoading(true);
    setWeather(null);
    setForecast([]);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        fetchWeatherData(latitude, longitude).finally(() =>
          setLoading(false)
        );
      },
      () => {
        setWeather("❌ Location access denied. Please search manually.");
        setLoading(false);
      }
    );
  };

  return (
    <div className="app">
      <h1>Weather Now 🌤️</h1>

      <input
        type="text"
        placeholder="Enter city..."
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />
      <br />
      <button onClick={fetchWeather}>Get Weather</button>
      <button onClick={fetchByLocation} style={{ marginLeft: "10px" }}>
        📍 Use My Location
      </button>

      {loading && <div className="spinner"></div>}

      {weather && typeof weather === "string" && (
        <div className="weather-result">{weather}</div>
      )}

      {weather && typeof weather !== "string" && (
        <div className="weather-result">
          <h2>
            {weather.temperature}°C, {weather.windspeed} km/h wind
          </h2>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="forecast">
          {forecast.map((day, idx) => (
            <div key={idx} className="forecast-card">
              <p>{day.date}</p>
              <div className="icon">{weatherIcons[day.code] || "❓"}</div>
              <p>
                🌡️ {day.min}°C / {day.max}°C
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
