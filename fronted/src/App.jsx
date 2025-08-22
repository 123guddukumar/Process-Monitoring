import { useState } from 'react'
import Dashboard from './components/Dashboard'

function App() {
  const [darkMode, setDarkMode] = useState(false)

  const toggleDarkMode = () => setDarkMode(!darkMode)

  return (
    <div className={`${darkMode ? 'dark' : ''} min-h-screen bg-background dark:bg-gray-900 text-gray-900 dark:text-white`}>
      <header className="fixed top-0 left-0 right-0 bg-primary dark:bg-gray-800 text-white p-4 shadow-md flex justify-between items-center z-20">
        <h1 className="text-2xl font-bold">Process Monitoring Dashboard</h1>
        <button onClick={toggleDarkMode} className="bg-secondary dark:bg-gray-700 text-white px-3 py-1 rounded">
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
      </header>
      <Dashboard />
    </div>
  )
}

export default App