from rest_framework import serializers
from .models import Ponto, SolicitacaoAbono
from django.utils import timezone


class PontoSerializer(serializers.ModelSerializer):
    """Serializer para registro de pontos"""
    usuario_nome = serializers.CharField(source='usuario.get_full_name', read_only=True)
    tipo_display = serializers.CharField(source='get_tipo_display', read_only=True)
    tem_localizacao = serializers.SerializerMethodField()

    class Meta:
        model = Ponto
        fields = [
            'id', 'usuario', 'usuario_nome', 'data', 'hora', 'tipo', 'tipo_display',
            'latitude', 'longitude', 'endereco', 'tem_localizacao', 'editado', 'editado_por',
            'justificativa', 'editado_em', 'created_at'
        ]
        read_only_fields = ['editado', 'editado_por', 'editado_em', 'created_at']

    def get_tem_localizacao(self, obj):
        """Retorna True se tem latitude e longitude"""
        return obj.latitude is not None and obj.longitude is not None

    def validate(self, attrs):
        """Validações customizadas"""
        # Validação de data futura
        if attrs.get('data') and attrs['data'] > timezone.now().date():
            raise serializers.ValidationError({
                'data': 'Não é possível registrar ponto em data futura.'
            })

        return attrs


class BaterPontoSerializer(serializers.Serializer):
    """Serializer simplificado para batida de ponto"""
    latitude = serializers.DecimalField(max_digits=18, decimal_places=15, required=False)
    longitude = serializers.DecimalField(max_digits=18, decimal_places=15, required=False)
    endereco = serializers.CharField(required=False, allow_blank=True)


class SolicitacaoAbonoSerializer(serializers.ModelSerializer):
    """Serializer para solicitações de abono"""
    usuario_nome = serializers.CharField(source='usuario.get_full_name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    aprovado_por_nome = serializers.CharField(source='aprovado_por.get_full_name', read_only=True, allow_null=True)

    class Meta:
        model = SolicitacaoAbono
        fields = [
            'id', 'usuario', 'usuario_nome', 'data', 'motivo', 'status', 'status_display',
            'aprovado_por', 'aprovado_por_nome', 'data_aprovacao', 'observacao_gestor',
            'created_at'
        ]
        read_only_fields = ['aprovado_por', 'data_aprovacao', 'created_at']


class AprovarAbonoSerializer(serializers.Serializer):
    """Serializer para aprovação/rejeição de abono"""
    aprovar = serializers.BooleanField(required=True)
    observacao = serializers.CharField(required=False, allow_blank=True)
