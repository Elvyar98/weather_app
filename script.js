class WeatherModel {
  async getWeatherData(city, unit) {
    const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(city)}?unitGroup=${encodeURIComponent(unit)}&include=current&elements=datetime,temp,humidity,windspeed,conditions`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather request failed (${response.status})`);
    }

    const data = await response.json();
    const current = data.currentConditions;
    if (!current) throw new Error("No current weather data returned");

    return {
      address: data.address,
      conditions: current.conditions,
      time: current.datetime,
      humidity: current.humidity,
      temp: current.temp,
      windspeed: current.windspeed,
    };
  }
}

class WeatherView {
  constructor() {
    this.form = document.getElementById("search");
    this.cityInput = document.getElementById("search-city");
    this.unitSelect = document.getElementById("metric");
    this.infoBox = document.getElementById("information-box");
    this.onSearch = null;

    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.onSearch?.(this.cityInput.value.trim(), this.unitSelect.value);
    });
  }

  showLoading() {
    this.infoBox.textContent = "Loading...";
  }

  showWeather(data, unit) {
    const tempUnit = unit === "metric" ? "°C" : "°F";
    const speedUnit = unit === "metric" ? "m/s" : "mph";
    const rows = [
      data.address,
      `Conditions: ${data.conditions}`,
      `Time: ${data.time}`,
      `Humidity: ${data.humidity}%`,
      `Temperature: ${data.temp} ${tempUnit}`,
      `Wind speed: ${data.windspeed} ${speedUnit}`,
    ];

    const paragraphs = rows.map((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      return p;
    });

    this.infoBox.replaceChildren(...paragraphs);
  }

  showError(message) {
    const p = document.createElement("p");
    p.textContent = message;
    this.infoBox.replaceChildren(p);
  }
}

class WeatherPresenter {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    view.onSearch = (city, unit) => this.search(city, unit);
  }

  async search(city, unit) {
    if (!city) {
      this.view.showError("Please enter a city.");
      return;
    }

    this.view.showLoading();
    try {
      const data = await this.model.getWeatherData(city, unit);
      this.view.showWeather(data, unit);
    } catch (error) {
      console.error(error);
      this.view.showError("Could not load weather for that city.");
    }
  }
}

new WeatherPresenter(new WeatherModel(), new WeatherView());
