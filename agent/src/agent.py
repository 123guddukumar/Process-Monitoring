import requests
from config import BACKEND_URL, SYSTEM_INFO_ENDPOINT, PROCESSES_ENDPOINT
from utils import get_system_info, get_processes

def send_data(endpoint, data):
    url = BACKEND_URL + endpoint
    try:
        response = requests.post(url, json=data)
        response.raise_for_status()
        print(f"Data sent successfully to {endpoint}: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"Error sending data to {endpoint}: {e}")

if __name__ == "__main__":
    system_info = get_system_info()
    processes = get_processes()

    # Send system info
    send_data(SYSTEM_INFO_ENDPOINT, system_info)

    # Send processes
    process_data = {
        "hostname": system_info["hostname"],
        "processes": processes
    }
    send_data(PROCESSES_ENDPOINT, process_data)