from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TestResultViewSet

router = DefaultRouter()
router.register(r'patients/(?P<patient_id>[^/.]+)/results', TestResultViewSet, basename='test-results')

urlpatterns = [
    path('', include(router.urls)),
]
