from django.contrib import admin
from .models import Machine, Process, SystemInfo

@admin.register(Machine)
class MachineAdmin(admin.ModelAdmin):
    list_display = ('hostname', 'last_updated')
    search_fields = ('hostname',)

@admin.register(Process)
class ProcessAdmin(admin.ModelAdmin):
    list_display = ('name', 'pid', 'machine', 'parent_pid', 'cpu_usage', 'memory_usage', 'timestamp')
    list_filter = ('machine', 'timestamp')
    search_fields = ('name', 'pid')

@admin.register(SystemInfo)
class SystemInfoAdmin(admin.ModelAdmin):
    list_display = ('machine', 'os_name', 'cpu_count', 'total_memory', 'uptime', 'timestamp')
    search_fields = ('machine__hostname', 'os_name')