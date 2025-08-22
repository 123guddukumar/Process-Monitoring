from rest_framework import serializers
from .models import Machine, Process, SystemInfo

class ProcessSerializer(serializers.ModelSerializer):
    class Meta:
        model = Process
        fields = ['name', 'pid', 'parent_pid', 'cpu_usage', 'memory_usage', 'timestamp']

class SystemInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemInfo
        fields = ['os_name', 'cpu_count', 'total_memory', 'uptime', 'timestamp']

class MachineSerializer(serializers.ModelSerializer):
    processes = ProcessSerializer(many=True, read_only=True)
    system_info = SystemInfoSerializer(read_only=True)

    class Meta:
        model = Machine
        fields = ['hostname', 'last_updated', 'processes', 'system_info']