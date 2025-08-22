import { useState, useEffect } from 'react'
import axios from 'axios'
import io from 'socket.io-client'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import ProcessTree from './ProcessTree'

const socket = io('http://localhost:8000')

function Dashboard() {
    const [machine, setMachine] = useState(null)
    const [historicalData, setHistoricalData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [view, setView] = useState('welcome') // welcome, system-info, task-manager
    const [period, setPeriod] = useState('1h')
    const [search, setSearch] = useState('')
    const [sortBy, setSortBy] = useState('cpu_usage')
    const [sortOrder, setSortOrder] = useState('desc')

    const fetchData = async () => {
        try {
            setLoading(true)
            const response = await axios.get('/api/machines/')
            if (response.data.length > 0) {
                setMachine(response.data[0])
                const histResponse = await axios.get('/api/historical_processes/', {
                    params: { hostname: response.data[0]?.hostname, period }
                })
                const aggregatedData = aggregateHistoricalData(histResponse.data)
                setHistoricalData(aggregatedData)
            }
            setError(null)
        } catch (err) {
            setError('Failed to fetch data')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const aggregateHistoricalData = (processes) => {
        const dataMap = {}
        processes.forEach(proc => {
            const timeKey = proc.timestamp.slice(0, 19)
            if (!dataMap[timeKey]) dataMap[timeKey] = { time: timeKey, cpu: 0, memory: 0 }
            dataMap[timeKey].cpu += proc.cpu_usage
            dataMap[timeKey].memory += proc.memory_usage
        })
        return Object.values(dataMap)
    }

    useEffect(() => {
        fetchData()
        socket.on('new_processes', (data) => {
            if (data.hostname === machine?.hostname) {
                setMachine(prev => ({ ...prev, processes: data.processes }))
            }
        })
        const interval = setInterval(fetchData, 10000) // Refresh every 10 seconds
        return () => {
            socket.off('new_processes')
            clearInterval(interval)
        }
    }, [period, machine?.hostname])

    const filteredProcesses = machine?.processes
        ?.filter(proc => proc.name.toLowerCase().includes(search.toLowerCase()))
        ?.sort((a, b) => {
            if (sortOrder === 'asc') {
                return a[sortBy] - b[sortBy]
            }
            return b[sortBy] - a[sortBy]
        }) || []

    const toggleSort = (column) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
        } else {
            setSortBy(column)
            setSortOrder('desc')
        }
    }

    return (
        <div className="flex min-h-screen pt-16"> {/* pt-16 for navbar height */}
            {/* Fixed Sidebar */}
            <div className="fixed top-16 bottom-0 w-64 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white p-4 shadow-md z-10">
                <div
                    className="text-lg font-semibold mb-4 cursor-pointer hover:text-secondary"
                    onClick={() => setView('welcome')}
                >
                    {machine?.hostname || 'Loading...'}
                </div>
                <nav className="space-y-2">
                    <button
                        className={`w-full text-left px-4 py-2 rounded ${view === 'system-info' ? 'bg-secondary text-white' : 'hover:bg-gray-200 dark:hover:bg-gray-700 dark:text-white'}`}
                        onClick={() => setView('system-info')}
                    >
                        Our System Info
                    </button>
                    <button
                        className={`w-full text-left px-4 py-2 rounded ${view === 'task-manager' ? 'bg-secondary text-white' : 'hover:bg-gray-200 dark:hover:bg-gray-700 dark:text-white'}`}
                        onClick={() => setView('task-manager')}
                    >
                        Task Manager
                    </button>
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 ml-64 p-4 overflow-y-auto"> {/* ml-64 for sidebar width */}
                {loading ? (
                    <div className="text-center">Loading...</div>
                ) : error ? (
                    <div className="text-red-500">{error}</div>
                ) : (
                    <>
                        {view === 'welcome' && (
                            <div className="flex items-center justify-center h-full">
                                <h2 className="text-3xl font-semibold dark:text-white">Welcome {machine?.hostname || 'to the Dashboard'}</h2>
                            </div>
                        )}

                        {view === 'system-info' && machine?.system_info && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-xl font-semibold dark:text-white">System Information</h2>
                                    <div className="flex space-x-2">
                                        <select
                                            value={period}
                                            onChange={e => setPeriod(e.target.value)}
                                            className="bg-gray-200 dark:bg-gray-700 dark:text-white px-2 py-1 rounded"
                                        >
                                            <option value="1h">Last 1 Hour</option>
                                            <option value="24h">Last 24 Hours</option>
                                            <option value="7d">Last 7 Days</option>
                                        </select>
                                        <button
                                            onClick={fetchData}
                                            className="bg-secondary text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                                            disabled={loading}
                                        >
                                            {loading ? 'Refreshing...' : 'Refresh Data'}
                                        </button>
                                    </div>
                                </div>
                                <div className="bg-white dark:bg-gray-800 dark:text-white p-6 rounded shadow">
                                    <h3 className="text-lg font-medium mb-4 dark:text-white">Hostname: {machine.hostname}</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-gray-100 dark:bg-gray-700 dark:text-white rounded">
                                            <p className="font-semibold dark:text-white">Operating System</p>
                                            <p>{machine.system_info.os_name}</p>
                                        </div>
                                        <div className="p-4 bg-gray-100 dark:bg-gray-700 dark:text-white rounded">
                                            <p className="font-semibold dark:text-white">CPU Count</p>
                                            <p>{machine.system_info.cpu_count}</p>
                                        </div>
                                        <div className="p-4 bg-gray-100 dark:bg-gray-700 dark:text-white rounded">
                                            <p className="font-semibold dark:text-white">Total Memory</p>
                                            <p>{machine.system_info.total_memory.toFixed(2)} MB</p>
                                        </div>
                                        <div className="p-4 bg-gray-100 dark:bg-gray-700 dark:text-white rounded">
                                            <p className="font-semibold dark:text-white">System Uptime</p>
                                            <p>{(machine.system_info.uptime / 3600).toFixed(2)} hours</p>
                                        </div>
                                        <div className="p-4 bg-gray-100 dark:bg-gray-700 dark:text-white rounded">
                                            <p className="font-semibold dark:text-white">Last Updated</p>
                                            <p>{new Date(machine.system_info.timestamp).toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white dark:bg-gray-800 dark:text-white p-6 rounded shadow">
                                    <h3 className="text-lg font-medium mb-4 dark:text-white">Historical Resource Usage</h3>
                                    <ResponsiveContainer width="100%" height={400}>
                                        <LineChart data={historicalData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="time" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Line type="monotone" dataKey="cpu" stroke="#8884d8" name="Total CPU (%)" />
                                            <Line type="monotone" dataKey="memory" stroke="#82ca9d" name="Total Memory (MB)" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                        {view === 'task-manager' && machine && (
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-xl font-semibold dark:text-white">Task Manager</h2>
                                    <div className="flex space-x-2">
                                        <input
                                            type="text"
                                            placeholder="Search processes..."
                                            value={search}
                                            onChange={e => setSearch(e.target.value)}
                                            className="bg-gray-200 dark:bg-gray-700 dark:text-white px-3 py-1 rounded"
                                        />
                                        <button
                                            onClick={fetchData}
                                            className="bg-secondary text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                                            disabled={loading}
                                        >
                                            {loading ? 'Refreshing...' : 'Refresh Data'}
                                        </button>
                                    </div>
                                </div>
                                <div className="bg-white dark:bg-gray-800 dark:text-white p-4 rounded shadow">
                                    <h3 className="text-lg font-medium dark:text-white">
                                        Hostname: {machine.hostname}
                                        <span className="text-sm text-gray-500 dark:text-gray-300 ml-2">
                                            (Last Updated: {new Date(machine.last_updated).toLocaleString()})
                                        </span>
                                    </h3>
                                    <div className="mt-4">
                                        <div className="grid grid-cols-6 font-semibold text-gray-700 dark:text-white border-b pb-2 cursor-pointer">
                                            <div onClick={() => toggleSort('name')}>Name {sortBy === 'name' && (sortOrder === 'asc' ? '▲' : '▼')}</div>
                                            <div onClick={() => toggleSort('pid')}>PID {sortBy === 'pid' && (sortOrder === 'asc' ? '▲' : '▼')}</div>
                                            <div onClick={() => toggleSort('cpu_usage')}>CPU Usage (%) {sortBy === 'cpu_usage' && (sortOrder === 'asc' ? '▲' : '▼')}</div>
                                            <div onClick={() => toggleSort('memory_usage')}>Memory Usage (MB) {sortBy === 'memory_usage' && (sortOrder === 'asc' ? '▲' : '▼')}</div>
                                            <div onClick={() => toggleSort('threads')}>Threads {sortBy === 'threads' && (sortOrder === 'asc' ? '▲' : '▼')}</div>
                                            <div>Timestamp</div>
                                        </div>
                                        <ProcessTree processes={filteredProcesses} />
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}

export default Dashboard