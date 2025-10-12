from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from datetime import datetime, time
from .models import Ponto, SolicitacaoAbono
from .serializers import (
    PontoSerializer,
    BaterPontoSerializer,
    SolicitacaoAbonoSerializer,
    AprovarAbonoSerializer
)


class PontoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de pontos.
    """
    queryset = Ponto.objects.all()
    serializer_class = PontoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Filtra pontos baseado no tipo de usuário"""
        user = self.request.user

        if user.is_admin():
            return Ponto.objects.all()
        elif user.is_gestor():
            # Gestor vê pontos da sua equipe
            return Ponto.objects.filter(usuario__equipe__gestor=user)
        else:
            # Funcionário vê apenas seus pontos
            return Ponto.objects.filter(usuario=user)

    @action(detail=False, methods=['post'])
    def bater(self, request):
        """
        Endpoint para registrar batida de ponto.
        Determina automaticamente o tipo de batida baseado na sequência do dia.
        """
        import logging
        logger = logging.getLogger(__name__)

        # Log dos dados recebidos
        logger.info(f'Dados recebidos: {request.data}')

        serializer = BaterPontoSerializer(data=request.data)
        if not serializer.is_valid():
            logger.error(f'Erro de validação do serializer: {serializer.errors}')
            logger.error(f'Dados que falharam: {request.data}')
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # Usa timezone local (Brasília)
        agora_brasilia = timezone.localtime(timezone.now())
        hoje = agora_brasilia.date()
        hora_atual = agora_brasilia.time()

        logger.info(f'Usuário: {request.user.username}, Data: {hoje}, Hora: {hora_atual}')

        # Busca batidas do dia
        batidas_hoje = Ponto.objects.filter(
            usuario=request.user,
            data=hoje
        ).order_by('hora')

        logger.info(f'Batidas hoje: {batidas_hoje.count()}')

        # Determina tipo da batida
        tipos_sequencia = ['ENTRADA', 'SAIDA_ALMOCO', 'RETORNO_ALMOCO', 'SAIDA']
        total_batidas = batidas_hoje.count()

        if total_batidas >= 4:
            logger.warning(f'Limite de batidas atingido para {request.user.username}')
            return Response(
                {'detail': 'Já foram registradas 4 batidas hoje. Limite atingido.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        tipo_batida = tipos_sequencia[total_batidas]
        logger.info(f'Tipo de batida: {tipo_batida}')

        # Cria o ponto com tratamento de erro de validação
        try:
            ponto = Ponto.objects.create(
                usuario=request.user,
                data=hoje,
                hora=hora_atual,
                tipo=tipo_batida,
                latitude=serializer.validated_data.get('latitude'),
                longitude=serializer.validated_data.get('longitude'),
                endereco=serializer.validated_data.get('endereco', '')
            )
            logger.info(f'Ponto criado com sucesso: ID={ponto.id}')
        except Exception as e:
            # Log detalhado do erro
            logger.error(f'Erro ao criar ponto - Tipo: {type(e).__name__}, Mensagem: {str(e)}')
            logger.error(f'Dados do ponto - Usuario: {request.user.id}, Data: {hoje}, Hora: {hora_atual}')

            # Captura erro de validação (intervalo mínimo)
            error_message = str(e)
            if 'Intervalo mínimo' in error_message:
                return Response(
                    {'detail': 'Aguarde 10 minutos desde a última batida para registrar um novo ponto.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            # Outros erros
            return Response(
                {'detail': f'Erro ao registrar ponto: {error_message}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        response_serializer = PontoSerializer(ponto)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def hoje(self, request):
        """Retorna todas as batidas de hoje do usuário"""
        # Usa timezone local (Brasília)
        agora_brasilia = timezone.localtime(timezone.now())
        hoje = agora_brasilia.date()

        batidas = Ponto.objects.filter(
            usuario=request.user,
            data=hoje
        ).order_by('hora')

        serializer = self.get_serializer(batidas, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def historico(self, request):
        """
        Retorna histórico de pontos com filtros.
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

    @action(detail=True, methods=['put'])
    def editar(self, request, pk=None):
        """Permite gestor editar ponto com justificativa"""
        if not request.user.is_gestor() and not request.user.is_admin():
            return Response(
                {'detail': 'Apenas gestores podem editar pontos.'},
                status=status.HTTP_403_FORBIDDEN
            )

        ponto = self.get_object()

        # Gestor só pode editar pontos da sua equipe
        if request.user.is_gestor() and ponto.usuario.equipe.gestor != request.user:
            return Response(
                {'detail': 'Você só pode editar pontos da sua equipe.'},
                status=status.HTTP_403_FORBIDDEN
            )

        justificativa = request.data.get('justificativa')
        if not justificativa:
            return Response(
                {'justificativa': 'Justificativa é obrigatória para edição.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Atualiza ponto
        ponto.editado = True
        ponto.editado_por = request.user
        ponto.justificativa = justificativa
        ponto.editado_em = timezone.now()

        # Atualiza outros campos se fornecidos
        if 'hora' in request.data:
            ponto.hora = request.data['hora']
        if 'tipo' in request.data:
            ponto.tipo = request.data['tipo']

        ponto.save()

        serializer = self.get_serializer(ponto)
        return Response(serializer.data)


class SolicitacaoAbonoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de solicitações de abono.
    """
    queryset = SolicitacaoAbono.objects.all()
    serializer_class = SolicitacaoAbonoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Filtra solicitações baseado no tipo de usuário"""
        user = self.request.user

        if user.is_admin():
            return SolicitacaoAbono.objects.all()
        elif user.is_gestor():
            # Gestor vê solicitações da sua equipe
            return SolicitacaoAbono.objects.filter(usuario__equipe__gestor=user)
        else:
            # Funcionário vê apenas suas solicitações
            return SolicitacaoAbono.objects.filter(usuario=user)

    def perform_create(self, serializer):
        """Define o usuário como o usuário logado"""
        serializer.save(usuario=self.request.user)

    @action(detail=True, methods=['post'])
    def aprovar(self, request, pk=None):
        """Aprovar ou rejeitar solicitação de abono"""
        if not request.user.is_gestor() and not request.user.is_admin():
            return Response(
                {'detail': 'Apenas gestores podem aprovar abonos.'},
                status=status.HTTP_403_FORBIDDEN
            )

        solicitacao = self.get_object()

        serializer = AprovarAbonoSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # Atualiza solicitação
        solicitacao.status = 'APROVADO' if serializer.validated_data['aprovar'] else 'REJEITADO'
        solicitacao.aprovado_por = request.user
        solicitacao.data_aprovacao = timezone.now()
        solicitacao.observacao_gestor = serializer.validated_data.get('observacao', '')
        solicitacao.save()

        response_serializer = self.get_serializer(solicitacao)
        return Response(response_serializer.data)
