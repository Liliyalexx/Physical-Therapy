from django.urls import path, include, re_path
from rest_framework.routers import DefaultRouter
from .views import PatientProgramViewSet, MarkItemCompleteView

router = DefaultRouter()
router.register(r'patients/(?P<patient_id>[^/.]+)/programs', PatientProgramViewSet, basename='patient-programs')

urlpatterns = [
    path('', include(router.urls)),
    path(
        'patients/<int:patient_id>/programs/<uuid:prog_id>/items/<int:item_id>/',
        MarkItemCompleteView.as_view(),
        name='mark-item-complete',
    ),
]
