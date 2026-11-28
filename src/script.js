const api_url = "https://countries.dev/countries";

const filterBar = document.querySelector("#filterBar");
const inpSearch = document.querySelector("#inpSearch");
const subBtn = document.querySelector("#subBtn");
const resetBtn = document.querySelector("#resetBtn");

const loading = document.querySelector("#loading");
const message = document.querySelector("#message");
const messageText = document.querySelector("#messageText");
const countryGrid = document.querySelector("#country-grid");

const status = document.querySelector("#status");
const countryCount = document.querySelector("#countryCount");

let countries = [];

// Detect Discover Page
const isDiscoverPage = Boolean(
    countryCount || resetBtn || status
);

// Fetch Countries
async function getCountries() {

    if (loading) {
        loading.classList.remove("hidden");
    }

    hideMessage();

    if (countryGrid) {
        countryGrid.innerHTML = "";
    }

    if (status) {
        status.textContent = "Loading countries...";
    }

    try {

        const response = await axios.get(api_url);

        countries = response.data;

        if (!Array.isArray(countries)) {
            throw new Error("Invalid API response");
        }

        countries.sort((a, b) => getCountryName(a).localeCompare(getCountryName(b)));

        populateRegions();

        filterCountries();

    }
    catch (error) {

        console.error("API Error:", error);

        showMessage("Unable to load countries. Please try again!");

        if (status) {
            status.textContent = "Failed to load countries";
        }

        if (countryCount) {
            countryCount.textContent = "0 Countries";
        }

    }
    finally {

        if (loading) {
            loading.classList.add("hidden");
        }
    }
}

// Get Country Name
function getCountryName(country) {

    if (typeof country.name === "string") {
        return country.name;
    }

    return country.name?.common ||
        country.name?.official ||
        "Unknown Country";
}

// Get Capital
function getCapital(country) {

    if (Array.isArray(country.capital)) {
        return country.capital.join(", ");
    }

    return country.capital || "Not Available";
}

// Get Languages
function getLanguages(country) {

    if (!country.languages) {
        return "Not Available";
    }

    if (Array.isArray(country.languages)) {

        return country.languages
            .map(language => typeof language === "string" ? language : language.name)
            .filter(Boolean)
            .join(", ") || "Not Available";
    }

    if (typeof country.languages === "object") {

        return Object.values(country.languages)
            .filter(Boolean)
            .join(", ") || "Not Available";
    }

    return "Not Available";
}

// Escape HTML
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];
    });
}

// Populate Regions
function populateRegions() {

    if (!filterBar) {
        return;
    }

    const regions = [...new Set(
        countries
            .map(country => country.region)
            .filter(Boolean)
    )].sort();

    filterBar.innerHTML = '<option value="all">All Regions</option>';

    regions.forEach(region => {

        const option = document.createElement("option");

        option.value = region;
        option.textContent = region;

        filterBar.appendChild(option);
    });
}

// Filter Countries
function filterCountries() {

    const searchValue = inpSearch
        ? inpSearch.value.trim().toLowerCase()
        : "";

    const selectedRegion = filterBar
        ? filterBar.value
        : "all";

    let filteredCountries = countries.filter(country => {

        const countryName = getCountryName(country).toLowerCase();

        const matchesSearch = countryName.includes(searchValue);

        const matchesRegion =
            selectedRegion === "all" ||
            country.region === selectedRegion;

        return matchesSearch && matchesRegion;
    });

    // Home Page Displays Only 10 Countries
    if (!isDiscoverPage) {

        filteredCountries = filteredCountries.slice(0, 10);
    }

    displayCountries(filteredCountries);

    updateStatus(filteredCountries.length);
}

// Update Status
function updateStatus(count) {

    if (countryCount) {
        countryCount.textContent = `${count} Countries`;
    }

    if (status) {

        if (count === 0) {
            status.textContent = "No countries found";
        }
        else {
            status.textContent = `Showing ${count} countries`;
        }
    }
}

// Display Countries
function displayCountries(countryData) {

    if (!countryGrid) {
        return;
    }

    countryGrid.innerHTML = "";

    if (countryData.length === 0) {

        showMessage("No countries match your search or selected region.");

        return;
    }

    hideMessage();

    countryData.forEach(country => {

        const countryName = getCountryName(country);
        const capital = getCapital(country);

        const population = country.population
            ? Number(country.population).toLocaleString("en-IN")
            : "Not Available";

        const region = country.region || "Not Available";
        const languages = getLanguages(country);

        const flag = country.flags?.svg ||
            country.flags?.png ||
            "";

        const card = document.createElement("article");

        card.className = `
            overflow-hidden rounded-2xl border border-slate-200
            bg-white shadow-sm transition duration-300
            hover:-translate-y-1 hover:shadow-lg
        `;

        card.innerHTML = `
            <div class="flex h-48 items-center justify-center overflow-hidden bg-slate-100">

                ${
                    flag
                        ? `<img
                            src="${escapeHTML(flag)}"
                            alt="Flag of ${escapeHTML(countryName)}"
                            class="h-full w-full object-contain p-5"
                            loading="lazy"
                        >`
                        : `<p class="text-slate-400">Flag unavailable</p>`
                }

            </div>

            <div class="p-5">

                <h3 class="mb-4 text-xl font-bold text-slate-800">
                    ${escapeHTML(countryName)}
                </h3>

                <div class="space-y-3 text-sm text-slate-600">

                    <p>
                        <strong class="text-slate-800">Capital:</strong>
                        ${escapeHTML(capital)}
                    </p>

                    <p>
                        <strong class="text-slate-800">Population:</strong>
                        ${escapeHTML(population)}
                    </p>

                    <p>
                        <strong class="text-slate-800">Region:</strong>
                        ${escapeHTML(region)}
                    </p>

                    <p class="break-words">
                        <strong class="text-slate-800">Languages:</strong>
                        ${escapeHTML(languages)}
                    </p>

                </div>

            </div>
        `;

        countryGrid.appendChild(card);

    });
}

// Show Message
function showMessage(text) {

    if (!message) {
        return;
    }

    message.classList.remove("hidden");

    if (messageText) {
        messageText.textContent = text;
    }
    else {
        message.textContent = text;
    }
}

// Hide Message
function hideMessage() {

    if (!message) {
        return;
    }

    message.classList.add("hidden");
}

// Search Button
if (subBtn) {

    subBtn.addEventListener("click", filterCountries);
}

// Search Input
if (inpSearch) {

    inpSearch.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            filterCountries();
        }
    });
}

// Region Filter
if (filterBar) {

    filterBar.addEventListener("change", filterCountries);
}

// Reset Filters
if (resetBtn) {

    resetBtn.addEventListener("click", () => {

        if (inpSearch) {
            inpSearch.value = "";
        }

        if (filterBar) {
            filterBar.value = "all";
        }

        filterCountries();
    });
}

// Initial diplaying country
getCountries();
