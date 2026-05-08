document.getElementById('get-weather-btn').addEventListener('click', function() {
    const city = document.getElementById('city-input').value;
    if (city) {
        const normalizedCity = normalizeString(city);
        getWeather(normalizedCity);
    } else {
        alert('Your city may not be in the database or there could be a type error.');
    }
});
 
window.addEventListener('keyup', function(e) {
    if (e.code === "Enter") {
        document.getElementById('get-weather-btn').click();
    }
});

document.getElementById('auto-weather-btn').addEventListener('click', function() {
    detectCityAndGetWeather();
});

document.getElementById('home-btn').addEventListener('click', function() {
    location.reload();
});

async function detectCityAndGetWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            try {
                const city = await getCityFromCoordinates(lat, lon);
                console.log(`Detected city: ${city}`);
                if (city) {
                    const normalizedCity = normalizeString(city);
                    await getWeather(normalizedCity);
                } else {
                    alert('Could not determine the city based on your location.');
                }
            } catch (error) {
                console.error('Error getting city from coordinates:', error);
                alert('Error determining city from your location.');
            }
        }, (error) => {
            console.error('Geolocation error:', error);
            alert('Could not get your location.');
        });
    } else {
        alert('Geolocation is not supported by this browser.');
    }
}

async function getCityFromCoordinates(lat, lon) {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log('Data from Nominatim:', data);

        if (data && data.address) {
            return data.address.city || data.address.town || data.address.village || null;
        } else {
            return null;
        }
    } catch (error) {
        console.error('Error fetching city from coordinates:', error);
        return null;
    }
}

async function getWeather(city) {
    const apiKey = 'ENTER_YOUR_API_KEY_HERE'; 
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=2`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log('Weather data:', data);

        if (data && data.location && data.forecast && data.forecast.forecastday) {
            document.querySelector('.title_main').classList.add('hidden');

            document.getElementById('main-ui').classList.add('hidden');

            document.getElementById('weather-info').classList.remove('hidden');
            document.getElementById('home-btn').classList.remove('hidden');

            document.getElementById('city-name').textContent = data.location.name;

            populateHourlyTable(data.forecast.forecastday[0].hour, 'today');

            document.getElementById('weather-description-today-table').textContent = `${data.forecast.forecastday[0].day.condition.text}`;
            document.getElementById('weather-description-today-table').className = `weather-description ${getWeatherClass(data.forecast.forecastday[0].day.condition.text.toLowerCase())}`;

            populateHourlyTable(data.forecast.forecastday[1].hour, 'tomorrow');

            document.getElementById('weather-description-tomorrow-table').textContent = `${data.forecast.forecastday[1].day.condition.text}`;
            document.getElementById('weather-description-tomorrow-table').className = `weather-description ${getWeatherClass(data.forecast.forecastday[1].day.condition.text.toLowerCase())}`;
        } else {
            alert('City not found or data is unavailable');
        }
    } catch (error) {
        console.error('Error fetching weather data:', error);
        alert('Error fetching weather data');
    }
}

function populateHourlyTable(hours, day) {
    const tableBodyId = day === 'today' ? 'hourly-table-body-today' : 'hourly-table-body-tomorrow';
    const tableBody = document.getElementById(tableBodyId);
    tableBody.innerHTML = ''; 

    function formatTime(hour) {
        const date = new Date(hour.time);
        let hours = date.getHours();
        const minutes = date.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; 
        const strTime = hours + ':' + (minutes < 10 ? '0' : '') + minutes + ' ' + ampm;
        return strTime;
    }

    hours.filter((_, index) => index % 3 === 0).forEach(hour => {
        const row = document.createElement('tr');
        const timeCell = document.createElement('td');
        timeCell.textContent = formatTime(hour);
        const tempCell = document.createElement('td');
        tempCell.textContent = `${hour.temp_c}°C`;
        row.appendChild(timeCell);
        row.appendChild(tempCell);
        tableBody.appendChild(row);
    });
}

function getWeatherClass(condition) {
    if (condition.includes('sunny') || condition.includes('clear')) {
        return 'sunny';
    } else if (condition.includes('cloudy') || condition.includes('overcast')) {
        return 'cloudy';
    } else if (condition.includes('rainy') || condition.includes('rain')) {
        return 'rainy';
    } else {
        return '';
    }
}

function normalizeString(str) {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}