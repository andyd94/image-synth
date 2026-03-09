from django.urls import path
from . import views

urlpatterns = [
    path('analyze/', views.upload_and_analyze, name='upload-analyze'),
    path('analyze/<uuid:analysis_id>/', views.get_analysis, name='get-analysis'),
]
