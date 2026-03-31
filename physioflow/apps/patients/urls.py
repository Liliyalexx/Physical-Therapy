from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PatientViewSet, AcceptInviteView, MyPatientProfileView

router = DefaultRouter()
router.register('patients', PatientViewSet, basename='patients')

urlpatterns = [
    path('', include(router.urls)),
    path('patients/invite/<uuid:token>/accept/', AcceptInviteView.as_view(), name='invite-accept'),
    path('patients/me/', MyPatientProfileView.as_view(), name='patient-me'),
]
