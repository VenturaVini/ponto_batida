from rest_framework import serializers
from .models import BancoHoras


class BancoHorasSerializer(serializers.ModelSerializer):
    """Serializer para banco de horas"""
    usuario_nome = serializers.CharField(source='usuario.get_full_name', read_only=True)
    saldo_formatado = serializers.SerializerMethodField()

    class Meta:
        model = BancoHoras
        fields = [
            'id', 'usuario', 'usuario_nome', 'data', 'horas_trabalhadas',
            'horas_esperadas', 'saldo_dia', 'saldo_acumulado', 'saldo_formatado',
            'abonado', 'observacoes', 'created_at'
        ]
        read_only_fields = ['saldo_dia', 'saldo_acumulado', 'created_at']

    def get_saldo_formatado(self, obj):
        """Formata saldo com sinal + ou -"""
        saldo = float(obj.saldo_acumulado)
        if saldo >= 0:
            return f'+{saldo:.2f}h'
        return f'{saldo:.2f}h'


class SaldoSerializer(serializers.Serializer):
    """Serializer para retornar saldo atual"""
    saldo_acumulado = serializers.DecimalField(max_digits=7, decimal_places=2)
    saldo_formatado = serializers.CharField()
    ultima_atualizacao = serializers.DateTimeField()
