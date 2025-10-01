from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import authenticate
from .models import Usuario
from .serializers import (
    UsuarioSerializer,
    UsuarioListSerializer,
    AlterarSenhaSerializer
)


class UsuarioViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciamento de usuários.

    Permissões:
    - ADMIN: pode criar, editar e listar todos
    - GESTOR: pode listar sua equipe
    - FUNCIONARIO: pode ver seus próprios dados
    """
    queryset = Usuario.objects.all()
    permission_classes = [IsAuthenticated]
    filterset_fields = ['username', 'cpf', 'email', 'tipo', 'equipe']

    def get_serializer_class(self):
        if self.action == 'list':
            return UsuarioListSerializer
        return UsuarioSerializer

    def get_queryset(self):
        """Filtra usuários baseado no tipo e query params"""
        user = self.request.user

        if user.is_admin():
            # Admin vê todos
            queryset = Usuario.objects.all()
        elif user.is_gestor():
            # Gestor vê apenas sua equipe
            queryset = Usuario.objects.filter(equipe__gestor=user)
        else:
            # Funcionário vê apenas a si mesmo
            queryset = Usuario.objects.filter(id=user.id)

        # Aplica filtros de query params
        username = self.request.query_params.get('username', None)
        cpf = self.request.query_params.get('cpf', None)
        email = self.request.query_params.get('email', None)

        if username:
            queryset = queryset.filter(username__iexact=username)
        if cpf:
            queryset = queryset.filter(cpf=cpf)
        if email:
            queryset = queryset.filter(email__iexact=email)

        return queryset

    @action(detail=True, methods=['post'])
    def alterar_senha(self, request, pk=None):
        """Endpoint para alteração de senha"""
        usuario = self.get_object()

        # Apenas o próprio usuário ou admin pode alterar senha
        if request.user.id != usuario.id and not request.user.is_admin():
            return Response(
                {'detail': 'Você não tem permissão para alterar esta senha.'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = AlterarSenhaSerializer(data=request.data)
        if serializer.is_valid():
            # Verifica senha atual
            if not usuario.check_password(serializer.validated_data['senha_atual']):
                return Response(
                    {'senha_atual': 'Senha atual incorreta.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Altera senha
            usuario.set_password(serializer.validated_data['nova_senha'])
            usuario.save()

            return Response({'detail': 'Senha alterada com sucesso.'})

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def me(self, request):
        """Retorna dados do usuário logado"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)
