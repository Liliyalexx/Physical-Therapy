from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone

from .models import CustomUser
from .serializers import UserSerializer, RegisterSerializer, ChangePasswordSerializer, DeviceTokenSerializer
from apps.patients.models import PatientInvite


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        invite_token = serializer.validated_data.get('invite_token')
        invite = None
        if invite_token:
            try:
                invite = PatientInvite.objects.get(token=invite_token, accepted=False)
                if invite.is_expired:
                    return Response({'error': 'Invite link has expired.'}, status=400)
            except PatientInvite.DoesNotExist:
                return Response({'error': 'Invalid invite token.'}, status=400)

        user = serializer.save()

        if invite:
            invite.accepted = True
            invite.save()
            # Link patient profile
            from apps.patients.models import PatientProfile
            PatientProfile.objects.filter(
                user__isnull=True
            ).filter(
                invite=invite
            ).update(user=user)
            # Create patient profile if not pre-created
            if not hasattr(user, 'patient_profile'):
                PatientProfile.objects.create(
                    user=user,
                    therapist=invite.therapist,
                    clinic=invite.clinic,
                )

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response({'error': 'Incorrect current password.'}, status=400)
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({'message': 'Password updated.'})


class DeviceTokenView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = DeviceTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        request.user.expo_push_token = serializer.validated_data['token']
        request.user.save(update_fields=['expo_push_token'])
        return Response({'message': 'Device token saved.'})


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            token = RefreshToken(request.data['refresh'])
            token.blacklist()
        except Exception:
            pass
        return Response({'message': 'Logged out.'})
