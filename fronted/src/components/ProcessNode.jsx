import { useState } from 'react'

function ProcessNode({ process, level }) {
    const [isExpanded, setIsExpanded] = useState(false)

    const toggleExpand = () => setIsExpanded(!isExpanded)

    return (
        <div className="border-b">
            <div
                className={`grid grid-cols-6 py-2 pl-${level * 4} hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer`}
                onClick={toggleExpand}
            >
                <div className="flex items-center">
                    {process.children.length > 0 && (
                        <span className="mr-2">
                            {isExpanded ? '▼' : '▶'}
                        </span>
                    )}
                    {process.name}
                </div>
                <div>{process.pid}</div>
                <div>{process.cpu_usage.toFixed(2)}</div>
                <div>{process.memory_usage.toFixed(2)}</div>
                <div>{process.threads}</div>
                <div>{new Date(process.timestamp).toLocaleString()}</div>
            </div>
            {isExpanded && process.children.length > 0 && (
                <div>
                    {process.children.map(child => (
                        <ProcessNode key={child.pid} process={child} level={level + 1} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default ProcessNode