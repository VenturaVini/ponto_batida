from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import timedelta


class Ponto(models.Model):
    """
    Model para registro de batidas de ponto.
    Cada batida representa uma marcação (entrada, saída, etc.)
    """
    TIPO_CHOICES = [
        ('ENTRADA', 'Entrada'),
        ('SAIDA_ALMOCO', 'Saída para Almoço'),
        ('RETORNO_ALMOCO', 'Retorno do Almoço'),
        ('SAIDA', 'Saída'),
    ]

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='pontos'
    )
    data = models.DateField()
    hora = models.TimeField()
    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES)
    latitude = models.DecimalField(max_digits=18, decimal_places=15, null=True, blank=True)
    longitude = models.DecimalField(max_digits=18, decimal_places=15, null=True, blank=True)
    endereco = models.TextField(blank=True, null=True, help_text='Endereço formatado da localização')

    # Campos de auditoria
    editado = models.BooleanField(default=False)
    editado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='pontos_editados'
    )
    justificativa = models.TextField(blank=True)
    editado_em = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Ponto'
        verbose_name_plural = 'Pontos'
        ordering = ['data', 'hora']
        unique_together = ['usuario', 'data', 'hora']

    def __str__(self):
        return f'{self.usuario.get_full_name()} - {self.data} {self.hora}'

    def clean(self):
        """Validações de negócio"""
        if self.pk is None:  # Novo registro
            # Verifica intervalo mínimo de 10 minutos
            ultimo_ponto = Ponto.objects.filter(
                usuario=self.usuario,
                data=self.data
            ).order_by('-hora').first()

            if ultimo_ponto:
                from datetime import datetime, timedelta
                hora_ultimo = datetime.combine(self.data, ultimo_ponto.hora)
                hora_atual = datetime.combine(self.data, self.hora)
                diferenca = (hora_atual - hora_ultimo).total_seconds() / 60

                if diferenca < 10:
                    raise ValidationError('Intervalo mínimo entre batidas é de 10 minutos.')

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)


class SolicitacaoAbono(models.Model):
    """
    Model para solicitações de abono de horas.
    Funcionário solicita, gestor aprova/rejeita.
    """
    STATUS_CHOICES = [
        ('PENDENTE', 'Pendente'),
        ('APROVADO', 'Aprovado'),
        ('REJEITADO', 'Rejeitado'),
    ]

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='solicitacoes_abono'
    )
    data = models.DateField()
    motivo = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDENTE')

    # Campos de aprovação
    aprovado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='abonos_aprovados'
    )
    data_aprovacao = models.DateTimeField(null=True, blank=True)
    observacao_gestor = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Solicitação de Abono'
        verbose_name_plural = 'Solicitações de Abono'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.usuario.get_full_name()} - {self.data} ({self.status})'
