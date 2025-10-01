from rest_framework import serializers
from .models import Cargo


class CargoSerializer(serializers.ModelSerializer):
    """Serializer principal para cargos"""
    total_usuarios = serializers.SerializerMethodField()

    class Meta:
        model = Cargo
        fields = ['id', 'nome', 'codigo', 'descricao', 'ativo', 'total_usuarios', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']

    def get_total_usuarios(self, obj):
        return obj.usuarios.count()


class CargoListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listagem"""
    total_usuarios = serializers.SerializerMethodField()

    class Meta:
        model = Cargo
        fields = ['id', 'nome', 'codigo', 'ativo', 'total_usuarios']

    def get_total_usuarios(self, obj):
        return obj.usuarios.count()
