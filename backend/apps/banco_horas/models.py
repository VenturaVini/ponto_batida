from django.db import models
from django.conf import settings
from decimal import Decimal


class BancoHoras(models.Model):
    """
    Model para controle de banco de horas.
    Registra diariamente as horas trabalhadas vs esperadas.
    """
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='banco_horas'
    )
    data = models.DateField()
    horas_trabalhadas = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal('0.00')
    )
    horas_esperadas = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal('8.00')
    )
    saldo_dia = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal('0.00'),
        help_text='Diferença entre trabalhadas e esperadas'
    )
    saldo_acumulado = models.DecimalField(
        max_digits=7,
        decimal_places=2,
        default=Decimal('0.00'),
        help_text='Saldo total até esta data'
    )

    # Campos para justificativas
    abonado = models.BooleanField(default=False)
    observacoes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Banco de Horas'
        verbose_name_plural = 'Banco de Horas'
        ordering = ['-data']
        unique_together = ['usuario', 'data']

    def __str__(self):
        return f'{self.usuario.get_full_name()} - {self.data} (Saldo: {self.saldo_dia}h)'

    def calcular_saldo_dia(self):
        """Calcula o saldo do dia (trabalhadas - esperadas)"""
        self.saldo_dia = self.horas_trabalhadas - self.horas_esperadas
        return self.saldo_dia

    @staticmethod
    def calcular_saldo_acumulado(usuario, ate_data=None):
        """Calcula o saldo acumulado de um usuário até determinada data"""
        from django.db.models import Sum
        queryset = BancoHoras.objects.filter(usuario=usuario)

        # Filtra apenas registros a partir da data de admissão
        if usuario.data_admissao:
            queryset = queryset.filter(data__gte=usuario.data_admissao)

        if ate_data:
            queryset = queryset.filter(data__lte=ate_data)

        total = queryset.aggregate(Sum('saldo_dia'))['saldo_dia__sum']
        return total or Decimal('0.00')
