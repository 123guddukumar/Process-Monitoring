import { Link } from 'react-router-dom'

function Home() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <h2 className="text-3xl font-semibold mb-8">Welcome to Process Monitoring</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link
                    to="/system-info"
                    className="bg-secondary text-white px-6 py-3 rounded-lg text-lg font-medium hover:bg-blue-600 transition text-center"
                >
                    Our System Info
                </Link>
                <Link
                    to="/task-manager"
                    className="bg-accent text-white px-6 py-3 rounded-lg text-lg font-medium hover:bg-green-700 transition text-center"
                >
                    Task Manager
                </Link>
            </div>
        </div>
    )
}

export default Home