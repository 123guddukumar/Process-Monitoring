from django.db import models

class Machine(models.Model):
    hostname = models.CharField(max_length=255, unique=True)
    last_updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.hostname

class Process(models.Model):
    machine = models.ForeignKey(Machine, on_delete=models.CASCADE, related_name='processes')
    name = models.CharField(max_length=255)
    pid = models.IntegerField()
    parent_pid = models.IntegerField(null=True, blank=True)
    cpu_usage = models.FloatField()
    memory_usage = models.FloatField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['machine', 'timestamp']),
            models.Index(fields=['pid']),
        ]

    def __str__(self):
        return f"{self.name} ({self.pid}) - {self.machine.hostname}"

class SystemInfo(models.Model):
    machine = models.OneToOneField(Machine, on_delete=models.CASCADE, related_name='system_info')
    os_name = models.CharField(max_length=255)
    cpu_count = models.IntegerField()
    total_memory = models.FloatField()  # In MB
    uptime = models.FloatField()  # In seconds
    timestamp = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"System Info for {self.machine.hostname}"