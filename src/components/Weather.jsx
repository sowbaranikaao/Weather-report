import React, { useState } from 'react'
import axios from 'axios'
import iconClear from '../assets/weather-icons/clear.svg'
import iconClouds from '../assets/weather-icons/clouds.svg'
import iconRain from '../assets/weather-icons/rain.svg'
import iconSnow from '../assets/weather-icons/snow.svg'
import iconThunder from '../assets/weather-icons/thunder.svg'
import iconMist from '../assets/weather-icons/mist.svg'
import iconDrizzle from '../assets/weather-icons/drizzle.svg'
import iconDefault from '../assets/weather-icons/default.svg'

export default function Weather() {
  const [query, setQuery] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [matches, setMatches] = useState([])
  const [showEmojiFallback, setShowEmojiFallback] = useState(false)
  const [lastQuery, setLastQuery] = useState('')
  const [lastCoords, setLastCoords] = useState(null)

  const apiKey = import.meta.env.VITE_WEATHER_API_KEY || ''

  const fetchWeather = async (city) => {
    if (!city) return
    setLastQuery(city)
    setLastCoords(null)
    setError('')
    setLoading(true)
    setData(null)
    setMatches([])
    try {
      // Use OpenWeatherMap Geocoding API to resolve ambiguous names (e.g., "india")
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
        city
      )}&limit=5&appid=${apiKey}`
      const geoRes = await axios.get(geoUrl)
      const places = geoRes.data || []
      if (!places.length) {
        setError('No matching locations found. Try a city name (e.g., "Mumbai,IN").')
        return
      }

      // If multiple places found, show choices to the user
      if (places.length > 1) {
        // Map to simplified match objects
        const mapped = places.map((p) => ({
          name: p.name,
          state: p.state,
          country: p.country,
          lat: p.lat,
          lon: p.lon,
        }))
        setMatches(mapped)
        return
      }

      // Single match -> fetch weather using coordinates
      const p = places[0]
      await fetchWeatherByCoords(p.lat, p.lon, `${p.name}${p.state ? ', ' + p.state : ''}, ${p.country}`)
    } catch (err) {
      console.error('Geocoding error:', err)
      if (err.response) {
        if (err.response.status === 401) {
          setError('Invalid API key. Please check `VITE_WEATHER_API_KEY` in your `.env`.')
        } else if (err.response.status === 404) {
          setError('No matching locations found. Try a city name (e.g., "Mumbai,IN").')
        } else {
          setError(`Geocoding error ${err.response.status}: ${err.response.data?.message || err.response.statusText}`)
        }
      } else if (err.request) {
        setError('No response received from the geocoding service. Check your network connection.')
      } else {
        setError(`Error: ${err.message}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const fetchWeatherByCoords = async (lat, lon, label) => {
    setLastCoords({ lat, lon, label })
    setError('')
    setLoading(true)
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
      const res = await axios.get(url)
      // attach a label so UI shows the resolved place (useful when searching ambiguous names)
    setData({ ...res.data, resolvedName: label })
    setShowEmojiFallback(false)
      setMatches([])
    } catch (err) {
      console.error('Weather fetch error by coords:', err)
      if (err.response) {
        if (err.response.status === 401) {
          setError('Invalid API key. Please check `VITE_WEATHER_API_KEY` in your `.env`.')
        } else if (err.response.status === 404) {
          setError('Weather data not found for the selected location.')
        } else {
          setError(`Weather API error ${err.response.status}: ${err.response.data?.message || err.response.statusText}`)
        }
      } else if (err.request) {
        setError('No response received from the weather service. Check your network connection.')
      } else {
        setError(`Error: ${err.message}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e?.preventDefault()
    if (!query.trim()) {
      setError('Please enter a city name.')
      return
    }
    fetchWeather(query.trim())
  }

  const clearSearch = () => {
    setQuery('')
    setData(null)
    setMatches([])
    setError('')
    setLastQuery('')
    setLastCoords(null)
    setShowEmojiFallback(false)
  }

  function getEmojiForCondition(main) {
    if (!main) return '❓'
    const key = main.toLowerCase()
    if (key.includes('cloud')) return '☁️'
    if (key.includes('clear')) return '☀️'
    if (key.includes('rain')) return '🌧️'
    if (key.includes('drizzle')) return '🌦️'
    if (key.includes('thunder')) return '⛈️'
    if (key.includes('snow')) return '❄️'
    if (key.includes('mist') || key.includes('fog') || key.includes('haze')) return '🌫️'
    return '🌈'
  }

  function getIconForCondition(main) {
    if (!main) return iconDefault
    const key = main.toLowerCase()
    if (key.includes('cloud')) return iconClouds
    if (key.includes('clear')) return iconClear
    if (key.includes('rain')) return iconRain
    if (key.includes('drizzle')) return iconDrizzle
    if (key.includes('thunder')) return iconThunder
    if (key.includes('snow')) return iconSnow
    if (key.includes('mist') || key.includes('fog') || key.includes('haze')) return iconMist
    // Prefer clouds as a friendly default icon
    return iconClouds
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-3xl font-semibold mb-4">Weather Report</h2>

      {!apiKey && (
        <div className="text-yellow-700 mb-4">API key not found. Add `VITE_WEATHER_API_KEY` to your `.env` and restart the dev server.</div>
      )}

      <form className="flex gap-2 mb-4" onSubmit={handleSearch}>
        <input
          className="flex-1 px-4 py-2 border rounded shadow-sm"
          placeholder="Enter city name (e.g., London)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
          <button
            type="button"
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            onClick={clearSearch}
            disabled={loading}
          >
            Clear
          </button>
        </div>
      </form>

      {error && <div className="text-red-600 mb-4">{error}</div>}

      {error && (
        <div className="mb-4">
          <button
            type="button"
            className="mr-2 px-3 py-1 bg-gray-200 rounded"
            onClick={() => {
              // Retry last action: prefer coords if available
              if (lastCoords) fetchWeatherByCoords(lastCoords.lat, lastCoords.lon, lastCoords.label)
              else if (lastQuery) fetchWeather(lastQuery)
            }}
          >
            Retry
          </button>
        </div>
      )}

      {matches && matches.length > 0 && (
        <div className="mb-4">
          <p className="mb-2 font-medium">Multiple locations found — please choose one:</p>
          <ul className="grid sm:grid-cols-2 gap-2">
            {matches.map((m, idx) => (
              <li key={idx}>
                <button
                  type="button"
                  className="w-full text-left p-3 border rounded hover:bg-gray-50"
                  onClick={() => fetchWeatherByCoords(m.lat, m.lon, `${m.name}${m.state ? ', ' + m.state : ''}, ${m.country}`)}
                >
                  <div className="font-semibold">{m.name}{m.state ? `, ${m.state}` : ''}</div>
                  <div className="text-sm text-gray-600">{m.country} — {m.lat.toFixed(2)}, {m.lon.toFixed(2)}</div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data && (
        <div className="bg-white/80 p-6 rounded shadow-md grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-2xl font-bold">{data.resolvedName ?? `${data.name}, ${data.sys?.country}`}</h3>
            <p className="text-xl mt-2">Temperature: {typeof data.main?.temp === 'number' ? `${data.main.temp.toFixed(1)}°C` : 'N/A'}</p>
            <p className="capitalize text-gray-600">Condition: {data.weather?.[0]?.main ?? 'N/A'} — {data.weather?.[0]?.description ?? 'N/A'}</p>
            <ul className="mt-4 text-sm text-gray-700">
              <li>Humidity: {data.main.humidity}%</li>
              <li>Feels like: {Math.round(data.main.feels_like)}°C</li>
              <li>Wind: {data.wind.speed} m/s</li>
            </ul>
          </div>
          <div className="flex items-center justify-center">
            {data.weather?.[0] && (
              <div className="flex items-center justify-center">
                {!showEmojiFallback ? (
                  <img
                    src={getIconForCondition(data.weather[0].main)}
                    alt={data.weather[0].description}
                    className="w-32 h-32"
                    onError={() => setShowEmojiFallback(true)}
                  />
                ) : (
                  <div className="text-6xl" aria-hidden>
                    {getEmojiForCondition(data.weather[0].main)}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {!data && !error && !loading && (
        <p className="text-gray-600">Search for any city to see the current weather.</p>
      )}
    </div>
  )
}
