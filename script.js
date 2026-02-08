/* ============================================
   WEATHER DASHBOARD - JAVASCRIPT
   Educational Project: API Integration with Async/Await
   ============================================ */

/* ============================================
   EDUCATIONAL NOTE: PROMISES vs ASYNC/AWAIT
   ============================================
   
   WHAT IS A PROMISE?
   ------------------
   A Promise is an object representing the eventual completion (or failure) 
   of an asynchronous operation. It's like a placeholder for a value that 
   will be available in the future.
   
   Promise States:
   - Pending: Initial state, neither fulfilled nor rejected
   - Fulfilled: Operation completed successfully
   - Rejected: Operation failed
   
   PROMISE-BASED APPROACH (Traditional):
   --------------------------------------
   fetch(url)
       .then(response => response.json())  // First .then() handles Response
       .then(data => console.log(data))    // Second .then() handles parsed data
       .catch(error => console.error(error)) // .catch() handles any errors
   
   Challenges with Promises:
   - Can lead to "callback hell" with nested .then() chains
   - Error handling requires .catch() at the end
   - Less readable for complex async flows
   
   ASYNC/AWAIT APPROACH (Modern - Used in this project):
   ------------------------------------------------------
   async function getData() {
       try {
           const response = await fetch(url);  // Wait for fetch to complete
           const data = await response.json(); // Wait for JSON parsing
           console.log(data);
       } catch (error) {
           console.error(error);  // Catch any errors in try block
       }
   }
   
   Benefits of Async/Await:
   - More readable, looks like synchronous code
   - Better error handling with try/catch
   - Easier to debug
   - Can use regular control flow (if, for, while)
   - 'async' keyword makes function return a Promise automatically
   - 'await' pauses execution until Promise resolves
   
   KEY POINT: Async/await is syntactic sugar over Promises.
   Under the hood, it still uses Promises, but with cleaner syntax.
   
   ============================================ */

/* ============================================
   API CONFIGURATION
   ============================================ */

// IMPORTANT: Replace 'YOUR_API_KEY_HERE' with your actual OpenWeatherMap API key
// Get your free API key at: https://openweathermap.org/api
const API_KEY = '5abe0879d24e1841ee3b0d99df22fe98';
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

/* ============================================
   WEATHER CONDITION MAPPINGS
   ============================================ */

// Map OpenWeatherMap condition codes to icons and background classes
const weatherConditions = {
    // Clear sky
    '01d': { icon: '☀️', class: 'weather-clear', name: 'Clear' },
    '01n': { icon: '🌙', class: 'weather-clear', name: 'Clear' },

    // Few clouds
    '02d': { icon: '🌤️', class: 'weather-clouds', name: 'Clouds' },
    '02n': { icon: '🌤️', class: 'weather-clouds', name: 'Clouds' },

    // Scattered/broken clouds
    '03d': { icon: '☁️', class: 'weather-clouds', name: 'Clouds' },
    '03n': { icon: '☁️', class: 'weather-clouds', name: 'Clouds' },
    '04d': { icon: '☁️', class: 'weather-clouds', name: 'Clouds' },
    '04n': { icon: '☁️', class: 'weather-clouds', name: 'Clouds' },

    // Rain
    '09d': { icon: '🌧️', class: 'weather-rain', name: 'Rain' },
    '09n': { icon: '🌧️', class: 'weather-rain', name: 'Rain' },
    '10d': { icon: '🌦️', class: 'weather-rain', name: 'Rain' },
    '10n': { icon: '🌦️', class: 'weather-rain', name: 'Rain' },

    // Thunderstorm
    '11d': { icon: '⛈️', class: 'weather-thunderstorm', name: 'Thunderstorm' },
    '11n': { icon: '⛈️', class: 'weather-thunderstorm', name: 'Thunderstorm' },

    // Snow
    '13d': { icon: '❄️', class: 'weather-snow', name: 'Snow' },
    '13n': { icon: '❄️', class: 'weather-snow', name: 'Snow' },

    // Mist/Fog
    '50d': { icon: '🌫️', class: 'weather-mist', name: 'Mist' },
    '50n': { icon: '🌫️', class: 'weather-mist', name: 'Mist' }
};

/* ============================================
   DOM ELEMENT REFERENCES
   ============================================ */

// Cache DOM elements for better performance
// Instead of querying the DOM multiple times, we store references
let elements = {};

/* ============================================
   INITIALIZATION
   ============================================ */

// Wait for DOM to be fully loaded before executing
document.addEventListener('DOMContentLoaded', () => {
    // Cache all DOM element references
    elements = {
        cityInput: document.getElementById('cityInput'),
        searchBtn: document.getElementById('searchBtn'),
        errorContainer: document.getElementById('errorContainer'),
        errorMessage: document.getElementById('errorMessage'),
        loadingSpinner: document.getElementById('loadingSpinner'),
        weatherDisplay: document.getElementById('weatherDisplay'),
        cityName: document.getElementById('cityName'),
        currentDate: document.getElementById('currentDate'),
        temperature: document.getElementById('temperature'),
        weatherIcon: document.getElementById('weatherIcon'),
        weatherDescription: document.getElementById('weatherDescription'),
        feelsLike: document.getElementById('feelsLike'),
        humidity: document.getElementById('humidity'),
        windSpeed: document.getElementById('windSpeed'),
        pressure: document.getElementById('pressure'),
        visibility: document.getElementById('visibility')
    };

    // Set up event listeners
    elements.searchBtn.addEventListener('click', handleSearch);

    // Allow Enter key to trigger search
    elements.cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    // Check if API key is configured
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        console.warn('⚠️ Please configure your OpenWeatherMap API key in script.js');
    }
});

/* ============================================
   CORE FUNCTIONS
   ============================================ */

/**
 * Handle search button click
 * Validates input and initiates weather data fetch
 */
async function handleSearch() {
    const city = elements.cityInput.value.trim();

    // Validate input
    if (!city) {
        showError('Please enter a city name');
        return;
    }

    // Check if API key is configured
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        showError('API key not configured. Please add your OpenWeatherMap API key.');
        return;
    }

    // Clear previous error messages
    hideError();

    // Show loading state
    showLoading();

    // Fetch weather data
    await fetchWeatherData(city);
}

/**
 * Fetch weather data from OpenWeatherMap API
 * EDUCATIONAL: This function demonstrates async/await with error handling
 * 
 * @param {string} city - City name to search for
 */
async function fetchWeatherData(city) {
    /* 
       ASYNC/AWAIT EXPLANATION:
       ------------------------
       1. 'async' keyword before function makes it return a Promise
       2. 'await' pauses execution until the Promise resolves
       3. We can use try/catch for error handling (cleaner than .catch())
       4. Code reads top-to-bottom, like synchronous code
    */

    try {
        // Construct API URL with city name and API key
        // encodeURIComponent() handles special characters in city names
        const url = `${API_BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        /* 
           FETCH API:
           ----------
           fetch() returns a Promise that resolves to a Response object
           'await' pauses here until the HTTP request completes
        */
        const response = await fetch(url);

        /* 
           ERROR HANDLING:
           ---------------
           fetch() only rejects on network errors, not HTTP errors (404, 500, etc.)
           We need to manually check response.ok (status 200-299)
        */
        if (!response.ok) {
            // Handle different HTTP error codes
            if (response.status === 404) {
                throw new Error('City not found. Please check the spelling and try again.');
            } else if (response.status === 401) {
                throw new Error('Invalid API key. Please check your configuration.');
            } else {
                throw new Error(`HTTP Error: ${response.status}`);
            }
        }

        /* 
           JSON PARSING:
           -------------
           response.json() also returns a Promise
           It parses the JSON response body into a JavaScript object
           'await' pauses here until parsing is complete
        */
        const data = await response.json();

        /* 
           EDUCATIONAL NOTE: API RESPONSE STRUCTURE
           ----------------------------------------
           The OpenWeatherMap API returns JSON data like this:
           {
               "name": "London",
               "main": {
                   "temp": 15.5,
                   "feels_like": 14.2,
                   "humidity": 72,
                   "pressure": 1013
               },
               "weather": [
                   {
                       "description": "clear sky",
                       "icon": "01d"
                   }
               ],
               "wind": {
                   "speed": 3.5
               },
               "visibility": 10000
           }
           
           We extract this data and display it in the UI
        */

        // Hide loading, display the weather data
        hideLoading();
        displayWeatherData(data);

    } catch (error) {
        /* 
           TRY/CATCH ERROR HANDLING:
           -------------------------
           Any error in the try block (network error, JSON parse error, 
           or our thrown errors) will be caught here
           This is much cleaner than chaining .catch() with Promises
        */
        hideLoading();
        showError(error.message);
        console.error('Weather fetch error:', error);
    }
}

/**
 * Display weather data in the UI
 * EDUCATIONAL: This function shows how to parse JSON data into UI elements
 * 
 * @param {Object} data - Weather data from API
 */
function displayWeatherData(data) {
    /* 
       PARSING JSON INTO UI ELEMENTS:
       -------------------------------
       The API returns nested JSON objects. We use dot notation
       to access nested properties and display them in the UI.
       
       Example: data.main.temp accesses the temperature value
       from the nested 'main' object in the API response
    */

    // Extract data from API response
    const cityName = data.name;
    const country = data.sys.country;
    const temperature = Math.round(data.main.temp); // Round to nearest integer
    const feelsLike = Math.round(data.main.feels_like);
    const description = data.weather[0].description;
    const humidity = data.main.humidity;
    const windSpeed = (data.wind.speed * 3.6).toFixed(1); // Convert m/s to km/h
    const pressure = data.main.pressure;
    const visibility = (data.visibility / 1000).toFixed(1); // Convert m to km
    const iconCode = data.weather[0].icon;

    // Get current date
    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    // Update UI elements with extracted data
    elements.cityName.textContent = `${cityName}, ${country}`;
    elements.currentDate.textContent = currentDate;
    elements.temperature.textContent = temperature;
    elements.weatherDescription.textContent = description;
    elements.feelsLike.textContent = `Feels like ${feelsLike}°C`;
    elements.humidity.textContent = `${humidity}%`;
    elements.windSpeed.textContent = `${windSpeed} km/h`;
    elements.pressure.textContent = `${pressure} hPa`;
    elements.visibility.textContent = `${visibility} km`;

    // Update visual feedback (icon and background)
    updateVisualFeedback(iconCode);

    // Show weather display, hide any previous errors
    elements.weatherDisplay.classList.remove('hidden');
    hideError();
}

/**
 * Update visual feedback based on weather condition
 * Changes background gradient and weather icon
 * 
 * @param {string} iconCode - Weather icon code from API
 */
function updateVisualFeedback(iconCode) {
    // Get weather condition data from mapping
    const condition = weatherConditions[iconCode] || {
        icon: '🌤️',
        class: 'weather-default',
        name: 'Unknown'
    };

    // Update weather icon
    elements.weatherIcon.textContent = condition.icon;

    // Remove all weather background classes
    document.body.classList.remove(
        'weather-default',
        'weather-clear',
        'weather-clouds',
        'weather-rain',
        'weather-drizzle',
        'weather-thunderstorm',
        'weather-snow',
        'weather-mist',
        'weather-fog',
        'weather-haze'
    );

    // Add new weather background class
    document.body.classList.add(condition.class);
}

/* ============================================
   UI STATE MANAGEMENT FUNCTIONS
   ============================================ */

/**
 * Show loading spinner and disable search
 */
function showLoading() {
    elements.loadingSpinner.classList.remove('hidden');
    elements.weatherDisplay.classList.add('hidden');
    elements.searchBtn.disabled = true;
    hideError();
}

/**
 * Hide loading spinner and enable search
 */
function hideLoading() {
    elements.loadingSpinner.classList.add('hidden');
    elements.searchBtn.disabled = false;
}

/**
 * Display error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorContainer.classList.remove('hidden');
    elements.weatherDisplay.classList.add('hidden');
}

/**
 * Hide error message
 */
function hideError() {
    elements.errorContainer.classList.add('hidden');
}

/* ============================================
   SUMMARY: KEY CONCEPTS DEMONSTRATED
   ============================================
   
   1. ASYNC/AWAIT:
      - Cleaner syntax for handling asynchronous operations
      - Makes async code look synchronous
      - Better error handling with try/catch
   
   2. FETCH API:
      - Modern way to make HTTP requests
      - Returns Promises
      - Requires manual error checking for HTTP errors
   
   3. JSON PARSING:
      - response.json() converts JSON string to JavaScript object
      - Use dot notation to access nested properties
      - Extract and transform data for UI display
   
   4. ERROR HANDLING:
      - try/catch blocks catch all errors in async functions
      - Provide user-friendly error messages
      - Handle different error scenarios (404, network, etc.)
   
   5. DOM MANIPULATION:
      - Cache DOM references for performance
      - Update UI elements dynamically
      - Manage UI state (loading, error, success)
   
   6. EVENT HANDLING:
      - Listen for user interactions (click, keypress)
      - Validate input before processing
      - Provide immediate feedback
   
   ============================================ */
