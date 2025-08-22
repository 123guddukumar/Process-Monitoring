from django.urls import path
from . import views

urlpatterns = [
    path('processes/', views.ProcessDataView.as_view(), name='process-data'),
    path('machines/', views.MachineListView.as_view(), name='machine-list'),
    path('system_info/', views.SystemInfoView.as_view(), name='system-info'),
    path('historical_processes/', views.HistoricalProcessesView.as_view(), name='historical-processes'),
]