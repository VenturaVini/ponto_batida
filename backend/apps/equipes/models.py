from django.db import models
from django.conf import settings


class Equipe(models.Model):
    """
    Model para gerenciar equipes.
    Cada equipe tem um gestor responsável.
    """
    nome = models.CharField(max_length=100)
    descricao = models.TextField(blank=True)
    gestor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='equipes_gerenciadas',
        limit_choices_to={'tipo': 'GESTOR'}
    )
    ativa = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Equipe'
        verbose_name_plural = 'Equipes'
        ordering = ['nome']

    def __str__(self):
        return self.nome

    def total_membros(self):
        return self.membros.count()
