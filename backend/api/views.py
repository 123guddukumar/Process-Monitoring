from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Machine, Process, SystemInfo
from .serializers import MachineSerializer, ProcessSerializer, SystemInfoSerializer
from django.db.models import Max
from django.utils import timezone
from dateutil.relativedelta import relativedelta

class ProcessDataView(APIView):
    def post(self, request):
        hostname = request.data.get('hostname')
        processes = request.data.get('processes', [])
        
        # Get or create machine
        machine, _ = Machine.objects.get_or_create(hostname=hostname)
        
        # Create process entries with current timestamp
        current_time = timezone.now()
        for proc_data in processes:
            Process.objects.create(
                machine=machine,
                name=proc_data.get('name'),
                pid=proc_data.get('pid'),
                parent_pid=proc_data.get('parent_pid'),
                cpu_usage=proc_data.get('cpu_usage'),
                memory_usage=proc_data.get('memory_usage'),
                timestamp=current_time
            )
        
        return Response({'status': 'success'}, status=status.HTTP_201_CREATED)

class MachineListView(APIView):
    def get(self, request):
        machines = Machine.objects.all().prefetch_related('processes').select_related('system_info')
        serializer = MachineSerializer(machines, many=True)
        return Response(serializer.data)

class SystemInfoView(APIView):
    def post(self, request):
        hostname = request.data.get('hostname')
        machine, _ = Machine.objects.get_or_create(hostname=hostname)
        
        # Update or create system info
        SystemInfo.objects.update_or_create(
            machine=machine,
            defaults={
                'os_name': request.data.get('os_name'),
                'cpu_count': request.data.get('cpu_count'),
                'total_memory': request.data.get('total_memory'),
                'uptime': request.data.get('uptime'),
            }
        )
        return Response({'status': 'success'}, status=status.HTTP_201_CREATED)

class HistoricalProcessesView(APIView):
    def get(self, request):
        hostname = request.query_params.get('hostname')
        period = request.query_params.get('period', '1h')  # Default to 1 hour

        if hostname:
            machine = Machine.objects.get(hostname=hostname)
            now = timezone.now()
            if period == '1h':
                start_time = now - relativedelta(hours=1)
            elif period == '24h':
                start_time = now - relativedelta(days=1)
            elif period == '7d':
                start_time = now - relativedelta(days=7)
            else:
                start_time = now - relativedelta(hours=1)

            processes = Process.objects.filter(machine=machine, timestamp__gte=start_time)
            serializer = ProcessSerializer(processes, many=True)
            return Response(serializer.data)
        return Response({'error': 'Hostname required'}, status=status.HTTP_400_BAD_REQUEST)