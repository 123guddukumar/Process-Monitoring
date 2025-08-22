import { useState, useEffect } from 'react'
import axios from 'axios'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function SystemInfo() {
    const [machine, setMachine] = useState(null)
    const [historicalData, setHistoricalData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [period, setPeriod] = useState('1h')

    const fetchData = async () => {
        try {
            setLoading(true)
            const response = await axios.get('/api/machines/')
            if (response.data.length > 0) {
                setMachine(response.data[0])
            }
            const histResponse = await axios.get('/api/historical_processes/', { params: { hostname: response.data[0]?.hostname, period } })
            const aggregatedData = aggregateHistoricalData(histResponse.data)
            setHistoricalData(aggregatedData)
            setError(null)
        } catch (err) {
            setError('Failed to fetch system info')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const aggregateHistoricalData = (processes) => {
        // Aggregate CPU and memory over time for charting
        const dataMap = {}
        processes.forEach(proc => {
            const timeKey = proc.timestamp.slice(0, 19)  // Group by second
            if (!dataMap[timeKey]) dataMap[timeKey] = { time: timeKey, cpu: 0, memory: 0 }
            dataMap[timeKey].cpu += proc.cpu_usage
            dataMap[timeKey].memory += proc.memory_usage
        })
        return Object.values(dataMap)
    }

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 10000)  // Refresh every 10 seconds for near real-time
        return () => clearInterval(interval)
    }, [period])

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">System Information</h2>
                <div className="flex space-x-2">
                    <select value={period} onChange={e => setPeriod(e.target.value)} className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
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
            {error && <div className="text-red-500 mb-4">{error}</div>}
            {loading ? (
                <div className="text-center">Loading...</div>
            ) : machine && machine.system_info ? (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded shadow">
                        <h3 className="text-lg font-medium mb-4">Hostname: {machine.hostname}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded">
                                <p className="font-semibold">Operating System</p>
                                <p>{machine.system_info.os_name}</p>
                            </div>
                            <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded">
                                <p className="font-semibold">CPU Count</p>
                                <p>{machine.system_info.cpu_count}</p>
                            </div>
                            <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded">
                                <p className="font-semibold">Total Memory</p>
                                <p>{machine.system_info.total_memory.toFixed(2)} MB</p>
                            </div>
                            <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded">
                                <p className="font-semibold">System Uptime</p>
                                <p>{(machine.system_info.uptime / 3600).toFixed(2)} hours</p>
                            </div>
                            <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded">
                                <p className="font-semibold">Last Updated</p>
                                <p>{new Date(machine.system_info.timestamp).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded shadow">
                        <h3 className="text-lg font-medium mb-4">Historical Resource Usage</h3>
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
            ) : (
                <div>No system information available</div>
            )}
        </div>
    )
}

export default SystemInfo