from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Cargo
from .serializers import CargoSerializer, CargoListSerializer


class CargoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de cargos.
    Apenas admins podem criar, editar e deletar.
    """
    queryset = Cargo.objects.all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'list':
            return CargoListSerializer
        return CargoSerializer

    def get_queryset(self):
        """Filtra cargos ativos ou todos baseado no parâmetro"""
        queryset = Cargo.objects.all()

        # Se não for admin, mostra apenas cargos ativos
        if not self.request.user.is_admin():
            queryset = queryset.filter(ativo=True)

        # Parâmetro para filtrar apenas ativos
        apenas_ativos = self.request.query_params.get('apenas_ativos', None)
        if apenas_ativos == 'true':
            queryset = queryset.filter(ativo=True)

        return queryset.order_by('nome')

    def create(self, request, *args, **kwargs):
        """Apenas admins podem criar cargos"""
        if not request.user.is_admin():
            return Response(
                {'detail': 'Apenas administradores podem criar cargos.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().create(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        """Apenas admins podem atualizar cargos"""
        if not request.user.is_admin():
            return Response(
                {'detail': 'Apenas administradores podem editar cargos.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        """Apenas admins podem deletar cargos"""
        if not request.user.is_admin():
            return Response(
                {'detail': 'Apenas administradores podem deletar cargos.'},
                status=status.HTTP_403_FORBIDDEN
            )

        cargo = self.get_object()

        # Verifica se há usuários vinculados
        if cargo.usuarios.exists():
            return Response(
                {'detail': f'Não é possível deletar. Há {cargo.usuarios.count()} usuário(s) vinculado(s) a este cargo.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        return super().destroy(request, *args, **kwargs)

    @action(detail=True, methods=['post'], url_path='toggle-ativo')
    def toggle_ativo(self, request, pk=None):
        """Toggle do status ativo do cargo"""
        if not request.user.is_admin():
            return Response(
                {'detail': 'Apenas administradores podem alterar o status de cargos.'},
                status=status.HTTP_403_FORBIDDEN
            )

        cargo = self.get_object()
        cargo.ativo = not cargo.ativo
        cargo.save()

        serializer = self.get_serializer(cargo)
        return Response(serializer.data)
