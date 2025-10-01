from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Equipe
from .serializers import EquipeSerializer, EquipeListSerializer
from apps.pontos.serializers import PontoSerializer
from apps.pontos.models import Ponto
from django.utils import timezone


class EquipeViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de equipes.
    """
    queryset = Equipe.objects.all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'list':
            return EquipeListSerializer
        return EquipeSerializer

    def get_queryset(self):
        """Filtra equipes baseado no tipo de usuário"""
        user = self.request.user

        if user.is_admin():
            return Equipe.objects.all()
        elif user.is_gestor():
            # Gestor vê apenas suas equipes
            return Equipe.objects.filter(gestor=user)
        else:
            # Funcionário vê apenas sua equipe
            return Equipe.objects.filter(membros=user)

    @action(detail=False, methods=['get'], url_path='minha-equipe')
    def minha_equipe(self, request):
        """Retorna a equipe do gestor logado com detalhes dos membros"""
        if not request.user.is_gestor():
            return Response(
                {'detail': 'Apenas gestores têm acesso a esta funcionalidade.'},
                status=status.HTTP_403_FORBIDDEN
            )

        equipe = Equipe.objects.filter(gestor=request.user).first()

        if not equipe:
            return Response(
                {'detail': 'Você não gerencia nenhuma equipe.'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = self.get_serializer(equipe)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def pontos(self, request, pk=None):
        """
        Retorna pontos de todos os membros da equipe.
        Query params: data (formato YYYY-MM-DD)
        """
        if not request.user.is_gestor() and not request.user.is_admin():
            return Response(
                {'detail': 'Apenas gestores têm acesso a esta funcionalidade.'},
                status=status.HTTP_403_FORBIDDEN
            )

        equipe = self.get_object()

        # Verifica se o gestor tem permissão
        if request.user.is_gestor() and equipe.gestor != request.user:
            return Response(
                {'detail': 'Você só pode ver pontos da sua equipe.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Filtra por data se fornecida, senão usa hoje
        data = request.query_params.get('data')
        if data:
            from datetime import datetime
            try:
                data_filtro = datetime.strptime(data, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {'data': 'Formato de data inválido. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            data_filtro = timezone.now().date()

        # Busca pontos dos membros da equipe
        pontos = Ponto.objects.filter(
            usuario__equipe=equipe,
            data=data_filtro
        ).order_by('usuario__first_name', 'hora')

        serializer = PontoSerializer(pontos, many=True)
        return Response(serializer.data)
