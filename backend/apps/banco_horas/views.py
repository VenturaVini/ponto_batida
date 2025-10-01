from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from .models import BancoHoras
from .serializers import BancoHorasSerializer, SaldoSerializer


class BancoHorasViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para consulta de banco de horas (read-only).
    Os registros são criados automaticamente via signals.
    """
    queryset = BancoHoras.objects.all()
    serializer_class = BancoHorasSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Filtra banco de horas baseado no tipo de usuário"""
        user = self.request.user

        if user.is_admin():
            return BancoHoras.objects.all()
        elif user.is_gestor():
            # Gestor vê banco de horas da sua equipe
            return BancoHoras.objects.filter(usuario__equipe__gestor=user)
        else:
            # Funcionário vê apenas seu banco de horas
            return BancoHoras.objects.filter(usuario=user)

    @action(detail=False, methods=['get'])
    def saldo(self, request):
        """
        Retorna o saldo atual de horas do usuário.
        Query params: usuario_id (apenas para gestor/admin)
        """
        usuario_id = request.query_params.get('usuario_id')

        # Determina o usuário
        if usuario_id and (request.user.is_gestor() or request.user.is_admin()):
            from apps.usuarios.models import Usuario
            try:
                usuario = Usuario.objects.get(id=usuario_id)
                # Gestor só pode ver saldo da sua equipe
                if request.user.is_gestor() and usuario.equipe.gestor != request.user:
                    return Response(
                        {'detail': 'Você só pode ver saldo da sua equipe.'},
                        status=status.HTTP_403_FORBIDDEN
                    )
            except Usuario.DoesNotExist:
                return Response(
                    {'detail': 'Usuário não encontrado.'},
                    status=status.HTTP_404_NOT_FOUND
                )
        else:
            usuario = request.user

        # Busca último registro de banco de horas
        ultimo_registro = BancoHoras.objects.filter(
            usuario=usuario
        ).order_by('-data').first()

        if not ultimo_registro:
            return Response({
                'saldo_acumulado': '0.00',
                'saldo_formatado': '+0.00h',
                'ultima_atualizacao': None
            })

        data = {
            'saldo_acumulado': ultimo_registro.saldo_acumulado,
            'saldo_formatado': f'+{ultimo_registro.saldo_acumulado}h' if ultimo_registro.saldo_acumulado >= 0 else f'{ultimo_registro.saldo_acumulado}h',
            'ultima_atualizacao': ultimo_registro.updated_at
        }

        serializer = SaldoSerializer(data)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def historico(self, request):
        """
        Retorna histórico detalhado de banco de horas.
        Query params: mes, ano, usuario_id (apenas para gestor/admin)
        """
        queryset = self.get_queryset()

        # Filtros
        mes = request.query_params.get('mes')
        ano = request.query_params.get('ano')
        usuario_id = request.query_params.get('usuario_id')

        if mes:
            queryset = queryset.filter(data__month=mes)
        if ano:
            queryset = queryset.filter(data__year=ano)

        # Gestor/Admin pode filtrar por usuário
        if usuario_id and (request.user.is_gestor() or request.user.is_admin()):
            queryset = queryset.filter(usuario_id=usuario_id)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
