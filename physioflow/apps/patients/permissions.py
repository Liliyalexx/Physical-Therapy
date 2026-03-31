from rest_framework.permissions import BasePermission


class IsTherapist(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_therapist


class IsPatient(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_patient


class IsTherapistOrReadOnlyPatient(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        if request.user.is_therapist:
            return obj.therapist.user == request.user
        if request.user.is_patient:
            return obj.user == request.user
        return False
