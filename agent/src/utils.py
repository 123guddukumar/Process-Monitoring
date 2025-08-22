import psutil
import time
import socket
import os
import platform

def get_system_info():
    hostname = socket.gethostname()
    os_name = platform.system() + " " + platform.release()
    cpu_count = psutil.cpu_count()
    total_memory = psutil.virtual_memory().total / (1024 ** 2)  # in MB
    uptime = time.time() - psutil.boot_time()  # in seconds
    return {
        "hostname": hostname,
        "os_name": os_name,
        "cpu_count": cpu_count,
        "total_memory": total_memory,
        "uptime": uptime
    }

def get_processes():
    processes = []
    for proc in psutil.process_iter(['pid', 'name', 'ppid', 'cpu_percent', 'memory_info', 'num_threads', 'open_files']):
        try:
            proc_info = proc.info
            processes.append({
                "name": proc_info['name'],
                "pid": proc_info['pid'],
                "parent_pid": proc_info['ppid'],
                "cpu_usage": proc.cpu_percent(interval=0.1),
                "memory_usage": proc_info['memory_info'].rss / (1024 ** 2),  # in MB
                "threads": proc.num_threads(),
                "open_files": len(proc.open_files())
            })
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            continue
    return processes