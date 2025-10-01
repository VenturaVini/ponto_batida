from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PontoViewSet, SolicitacaoAbonoViewSet

router = DefaultRouter()
router.register(r'', PontoViewSet, basename='ponto')
router.register(r'abonos', SolicitacaoAbonoViewSet, basename='abono')

urlpatterns = [
    path('', include(router.urls)),
]
