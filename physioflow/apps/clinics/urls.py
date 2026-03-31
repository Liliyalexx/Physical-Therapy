from django.urls import path
from .views import TherapistRegisterView, MyClinicView, MyTherapistProfileView

urlpatterns = [
    path('register/', TherapistRegisterView.as_view(), name='therapist-register'),
    path('me/', MyClinicView.as_view(), name='clinic-me'),
    path('profile/', MyTherapistProfileView.as_view(), name='therapist-profile'),
]
