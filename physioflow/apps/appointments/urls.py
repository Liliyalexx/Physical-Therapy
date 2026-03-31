from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AppointmentViewSet, VisitBalanceView, AddTransactionView

router = DefaultRouter()
router.register('appointments', AppointmentViewSet, basename='appointments')

urlpatterns = [
    path('', include(router.urls)),
    path('patients/<int:patient_id>/balance/', VisitBalanceView.as_view(), name='visit-balance'),
    path('patients/<int:patient_id>/balance/transactions/', AddTransactionView.as_view(), name='add-transaction'),
]
