from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Clinic, TherapistProfile
from .serializers import ClinicSerializer, TherapistProfileSerializer, TherapistRegisterSerializer
from apps.accounts.models import CustomUser
from apps.accounts.serializers import UserSerializer


class TherapistRegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = TherapistRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if CustomUser.objects.filter(email=data['email']).exists():
            return Response({'error': 'Email already registered.'}, status=400)

        clinic = Clinic.objects.create(name=data['clinic_name'])
        user = CustomUser.objects.create_user(
            email=data['email'],
            password=data['password'],
            first_name=data['first_name'],
            last_name=data['last_name'],
            role=CustomUser.THERAPIST,
        )
        TherapistProfile.objects.create(
            user=user,
            clinic=clinic,
            license_number=data.get('license_number', ''),
            specialization=data.get('specialization', ''),
        )

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)


class MyClinicView(generics.RetrieveUpdateAPIView):
    serializer_class = ClinicSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user.therapist_profile.clinic


class MyTherapistProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = TherapistProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user.therapist_profile
