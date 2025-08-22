from django.test import TestCase
from rest_framework.test import APIClient
from .models import Machine, Process
import os

class APITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.client.default_headers = {'X-API-Key': os.environ.get('API_KEY', 'my-secret-key')}
        self.machine = Machine.objects.create(hostname='test-machine')
        self.process = Process.objects.create(
            machine=self.machine,
            name='test.exe',
            pid=1234,
            parent_pid=None,
            cpu_usage=10.5,
            memory_usage=100.0
        )

    def test_post_process_data(self):
        data = {
            'hostname': 'test-machine',
            'processes': [
                {'name': 'test2.exe', 'pid': 5678, 'parent_pid': None, 'cpu_usage': 20.0, 'memory_usage': 200.0}
            ]
        }
        response = self.client.post('/api/processes/', data, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Process.objects.count(), 2)

    def test_get_machines(self):
        response = self.client.get('/api/machines/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['hostname'], 'test-machine')