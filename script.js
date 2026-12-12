// REST Countries API (Free, Public, No API Key Required)
const API_BASE_URL = "https://restcountries.com/v3.1/name/";

// DOM Elements
const searchForm = document.getElementById("search-form");
const countryInput = document.getElementById("country-input");
const resultsContainer = document.getElementById("results-container");
const statusMessage = document.getElementById("status-message");
const loader = document.getElementById("loader");
const quickPickButtons = document.querySelectorAll(".chip");

/**
 * Show or hide loading spinner
 */
const toggleLoader = (show) => {
  loader.classList.toggle("hidden", !show);
};

/**
 * Display error or status message
 */
const showError = (message) => {
  statusMessage.textContent = message;
  statusMessage.className = "status-message error";
};

/**
 * Clear previous status messages
 */
const clearStatus = () => {
  statusMessage.textContent = "";
  statusMessage.className = "status-message hidden";
};

/**
 * FETCH -> PROCESS -> RENDER
 * Fetch country data asynchronously and handle errors
 */
const fetchCountryData = async (countryName) => {
  const trimmedName = countryName.trim();

  if (!trimmedName) {
    resultsContainer.innerHTML = "";
    showError("Please enter a country name before searching.");
    return;
  }

  clearStatus();
  resultsContainer.innerHTML = "";
  toggleLoader(true);

  try {
    const response = await fetch(
      `${API_BASE_URL}${encodeURIComponent(trimmedName)}`
    );

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`No country found matching "${trimmedName}". Try another name.`);
      }
      throw new Error(`API Error (Status ${response.status}). Please try again later.`);
    }

    const countries = await response.json();
    renderCountries(countries);
  } catch (error) {
    if (error.name === "TypeError") {
      showError("Network error: Please check your internet connection.");
    } else {
      showError(error.message);
    }
  } finally {
    toggleLoader(false);
  }
};

/**
 * Process raw API data and render cards dynamically into the DOM
 */
const renderCountries = (countries) => {
  const cardsHTML = countries
    .map((country) => {
      const name = country.name?.common || "Unknown";
      const officialName = country.name?.official || "";
      const flagUrl = country.flags?.svg || country.flags?.png || "";
      const flagAlt = country.flags?.alt || `Flag of ${name}`;
      const capital = country.capital ? country.capital.join(", ") : "N/A";
      const region = country.subregion
        ? `${country.region} (${country.subregion})`
        : country.region || "N/A";
      const population = country.population
        ? country.population.toLocaleString()
        : "N/A";
      const area = country.area
        ? `${country.area.toLocaleString()} km²`
        : "N/A";

      const currencies = country.currencies
        ? Object.values(country.currencies)
            .map((c) => `${c.name} (${c.symbol || ""})`.trim())
            .join(", ")
        : "N/A";

      const languages = country.languages
        ? Object.values(country.languages).join(", ")
        : "N/A";

      const mapUrl = country.maps?.googleMaps || "#";

      return `
        <article class="country-card">
          <div class="flag-wrapper">
            <img src="${flagUrl}" alt="${flagAlt}" loading="lazy" />
          </div>
          <div class="card-body">
            <h2 class="card-title">${name}</h2>
            <p class="card-subtitle">${officialName}</p>
            <ul class="details-list">
              <li><strong>Capital:</strong> ${capital}</li>
              <li><strong>Region:</strong> ${region}</li>
              <li><strong>Population:</strong> ${population}</li>
              <li><strong>Area:</strong> ${area}</li>
              <li><strong>Currencies:</strong> ${currencies}</li>
              <li><strong>Languages:</strong> ${languages}</li>
            </ul>
            <a class="map-link" href="${mapUrl}" target="_blank" rel="noopener noreferrer">
              View on Google Maps →
            </a>
          </div>
        </article>
      `;
    })
    .join("");

  resultsContainer.innerHTML = cardsHTML;
};

// Event Listeners
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  fetchCountryData(countryInput.value);
});

quickPickButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedCountry = button.dataset.country;
    countryInput.value = selectedCountry;
    fetchCountryData(selectedCountry);
  });
});
