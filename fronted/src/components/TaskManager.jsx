import { useState, useEffect } from 'react'
import axios from 'axios'
import io from 'socket.io-client'
import ProcessTree from './ProcessTree'

const socket = io('http://localhost:8000')

function TaskManager() {
    const [machine, setMachine] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [search, setSearch] = useState('')
    const [sortBy, setSortBy] = useState('cpu_usage')
    const [sortOrder, setSortOrder] = useState('desc')

    const fetchData = async () => {
        try {
            setLoading(true)
            const response = await axios.get('/api/machines/')
            if (response.data.length > 0) {
                setMachine(response.data[0])
            }
            setError(null)
        } catch (err) {
            setError('Failed to fetch process data')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
        socket.on('new_processes', (data) => {
            if (data.hostname === machine?.hostname) {
                setMachine(prev => ({ ...prev, processes: data.processes }))
            }
        })
        return () => socket.off('new_processes')
    }, [machine?.hostname])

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
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Task Manager</h2>
                <div className="flex space-x-2">
                    <input
                        type="text"
                        placeholder="Search processes..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded"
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
            {error && <div className="text-red-500 mb-4">{error}</div>}
            {loading ? (
                <div className="text-center">Loading...</div>
            ) : machine ? (
                <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
                    <h3 className="text-lg font-medium">
                        Hostname: {machine.hostname}
                        <span className="text-sm text-gray-500 ml-2">
                            (Last Updated: {new Date(machine.last_updated).toLocaleString()})
                        </span>
                    </h3>
                    <div className="mt-4">
                        <div className="grid grid-cols-5 font-semibold text-gray-700 dark:text-gray-300 border-b pb-2 cursor-pointer">
                            <div onClick={() => toggleSort('name')}>Name {sortBy === 'name' && (sortOrder === 'asc' ? '▲' : '▼')}</div>
                            <div onClick={() => toggleSort('pid')}>PID {sortBy === 'pid' && (sortOrder === 'asc' ? '▲' : '▼')}</div>
                            <div onClick={() => toggleSort('cpu_usage')}>CPU Usage (%) {sortBy === 'cpu_usage' && (sortOrder === 'asc' ? '▲' : '▼')}</div>
                            <div onClick={() => toggleSort('memory_usage')}>Memory Usage (MB) {sortBy === 'memory_usage' && (sortOrder === 'asc' ? '▲' : '▼')}</div>
                            <div>Timestamp</div>
                        </div>
                        <ProcessTree processes={filteredProcesses} />
                    </div>
                </div>
            ) : (
                <div>No process data available</div>
            )}
        </div>
    )
}

export default TaskManager