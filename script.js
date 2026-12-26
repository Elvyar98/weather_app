async function callWeatherApi(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Request failed");
    }
    return response.json();
  } catch (error) {
    console.error(error);
  }
}

async function getWeatherData() {
  const city = "Sydney,Australia";
  const unit = "metric";

  const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(city)}?unitGroup=${encodeURIComponent(unit)}&include=current&elements=datetime,temp,humidity,windspeed,conditions`;

  try {
    const data = await callWeatherApi(url);

    const address = data.address;
    const currentConditions = data.currentConditions;

    return { address, currentConditions };
  } catch (error) {
    console.error(error);
  }
}

function showWeatherDataACB({ address, currentConditions }) {
  const city = address;
  const conditions = currentConditions.conditions;
  const time = currentConditions.datetime;
  const humidity = currentConditions.humidity;
  const temp = currentConditions.temp;
  const windspeed = currentConditions.windspeed;
  console.log(city, conditions, time, humidity, temp, windspeed);
}

getWeatherData().then(showWeatherDataACB);
