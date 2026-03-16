const API_KEY = "fcd6136967a2f372c78a467b550360ab";
const API_BASE = "https://api.openweathermap.org/data/2.5/weather";

const citySelect  = document.getElementById("citySelect");
const coordBtn    = document.getElementById("coordBtn");
const latInput    = document.getElementById("latInput");
const lonInput    = document.getElementById("lonInput");
const weatherCard = document.getElementById("weatherCard");
const idleState   = document.getElementById("idleState");
const errorCard   = document.getElementById("errorCard");
const errorMsg    = document.getElementById("errorMsg");

async function fetchWeather(lat, lon, cityLabel) {
    const url = `${API_BASE}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    try {
        const res  = await fetch(url);
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "API error");

        // Use API city name if no label passed (manual coords)
        const name = cityLabel || `${data.name}, ${data.sys.country}`;

        document.getElementById("cityName").textContent   = name;
        document.getElementById("tempValue").textContent  = Math.round(data.main.temp);
        document.getElementById("humidity").textContent   = data.main.humidity + "%";
        document.getElementById("wind").textContent       = (data.wind.speed * 3.6).toFixed(1) + " km/h";
        document.getElementById("feelsLike").textContent  = Math.round(data.main.feels_like) + "°C";
        document.getElementById("visibility").textContent = data.visibility
            ? (data.visibility / 1000).toFixed(1) + " km"
            : "N/A";

        idleState.classList.add("hidden");
        errorCard.classList.add("hidden");
        weatherCard.classList.remove("hidden");

    } catch (err) {
        idleState.classList.add("hidden");
        weatherCard.classList.add("hidden");
        errorCard.classList.remove("hidden");
        errorMsg.textContent = "Error: " + err.message;
    }
}

// City dropdown
citySelect.addEventListener("change", () => {
    const [lat, lon] = citySelect.value.split(",").map(Number);
    const label = citySelect.options[citySelect.selectedIndex].text;
    fetchWeather(lat, lon, label);
});

// Manual coordinates — button click
coordBtn.addEventListener("click", () => {
    const lat = parseFloat(latInput.value);
    const lon = parseFloat(lonInput.value);

    if (isNaN(lat) || isNaN(lon)) {
        idleState.classList.add("hidden");
        weatherCard.classList.add("hidden");
        errorCard.classList.remove("hidden");
        errorMsg.textContent = "Please enter valid latitude and longitude.";
        return;
    }

    if (lat < -90 || lat > 90) {
        errorCard.classList.remove("hidden");
        errorMsg.textContent = "Latitude must be between -90 and 90.";
        return;
    }

    if (lon < -180 || lon > 180) {
        errorCard.classList.remove("hidden");
        errorMsg.textContent = "Longitude must be between -180 and 180.";
        return;
    }

    // Clear the city dropdown so it doesn't look selected
    citySelect.value = "";

    fetchWeather(lat, lon, null);
});

// Manual coordinates — press Enter in either input
latInput.addEventListener("keydown", e => { if (e.key === "Enter") coordBtn.click(); });
lonInput.addEventListener("keydown", e => { if (e.key === "Enter") coordBtn.click(); });