from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BancoHorasViewSet

router = DefaultRouter()
router.register(r'', BancoHorasViewSet, basename='banco-horas')

urlpatterns = [
    path('', include(router.urls)),
]
