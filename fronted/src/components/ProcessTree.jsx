import { useState } from 'react'
import ProcessNode from './ProcessNode'

function ProcessTree({ processes }) {
    const processMap = new Map(processes.map(proc => [proc.pid, { ...proc, children: [] }]))
    const rootProcesses = []

    processes.forEach(proc => {
        if (proc.parent_pid && processMap.has(proc.parent_pid)) {
            processMap.get(proc.parent_pid).children.push(processMap.get(proc.pid))
        } else {
            rootProcesses.push(processMap.get(proc.pid))
        }
    })

    return (
        <div className="mt-4">
            {rootProcesses.map(process => (
                <ProcessNode key={process.pid} process={process} level={0} />
            ))}
        </div>
    )
}

export default ProcessTree