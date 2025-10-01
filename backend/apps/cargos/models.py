from django.db import models


class Cargo(models.Model):
    """
    Model para gerenciar cargos/funções.
    Admin pode cadastrar, editar e remover cargos.
    """
    nome = models.CharField(
        max_length=100,
        unique=True,
        help_text='Nome do cargo (ex: Desenvolvedor Pleno I)'
    )
    codigo = models.CharField(
        max_length=50,
        unique=True,
        help_text='Código único do cargo (ex: DEV_PLENO_I)'
    )
    descricao = models.TextField(
        blank=True,
        help_text='Descrição detalhada do cargo'
    )
    ativo = models.BooleanField(
        default=True,
        help_text='Define se o cargo está ativo para seleção'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Cargo'
        verbose_name_plural = 'Cargos'
        ordering = ['nome']

    def __str__(self):
        return self.nome
