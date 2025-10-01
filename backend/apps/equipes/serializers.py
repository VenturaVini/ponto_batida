from rest_framework import serializers
from .models import Equipe
from apps.usuarios.serializers import UsuarioListSerializer


class EquipeSerializer(serializers.ModelSerializer):
    """Serializer para equipes"""
    gestor_nome = serializers.CharField(source='gestor.get_full_name', read_only=True)
    total_membros = serializers.IntegerField(read_only=True)
    membros = UsuarioListSerializer(many=True, read_only=True)

    class Meta:
        model = Equipe
        fields = [
            'id', 'nome', 'descricao', 'gestor', 'gestor_nome',
            'total_membros', 'membros', 'ativa', 'created_at'
        ]
        read_only_fields = ['created_at']


class EquipeListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listagem de equipes"""
    gestor_nome = serializers.CharField(source='gestor.get_full_name', read_only=True)
    total_membros = serializers.SerializerMethodField()

    class Meta:
        model = Equipe
        fields = ['id', 'nome', 'gestor_nome', 'total_membros', 'ativa']

    def get_total_membros(self, obj):
        return obj.total_membros()
