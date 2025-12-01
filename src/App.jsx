
import React from 'react'
import Weather from './components/Weather'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 to-white text-gray-900">
      <header className="py-8">
        <h1 className="text-center text-4xl font-extrabold">Weather Report</h1>
      </header>
      <main>
        <Weather />
      </main>
    </div>
  )
}

export default App
