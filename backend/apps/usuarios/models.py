from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator


class Usuario(AbstractUser):
    """
    Model customizado de usuário com hierarquia:
    - ADMIN: Cadastra gestores e funcionários
    - GESTOR: Gerencia sua equipe
    - FUNCIONARIO: Registra pontos
    """
    TIPO_CHOICES = [
        ('ADMIN', 'Administrador'),
        ('GESTOR', 'Gestor'),
        ('FUNCIONARIO', 'Funcionário'),
    ]

    tipo = models.CharField(max_length=20, choices=TIPO_CHOICES, default='FUNCIONARIO')
    cpf = models.CharField(
        max_length=11,
        unique=True,
        validators=[RegexValidator(r'^\d{11}$', 'CPF deve conter 11 dígitos')]
    )
    matricula = models.CharField(max_length=20, unique=True, blank=True)
    equipe = models.ForeignKey(
        'equipes.Equipe',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='membros'
    )
    jornada_semanal = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=40.00,
        help_text='Horas semanais de trabalho'
    )
    cargo = models.ForeignKey(
        'cargos.Cargo',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='usuarios',
        help_text='Cargo do funcionário'
    )
    trabalha_sabado = models.BooleanField(
        default=False,
        help_text='Define se o funcionário trabalha aos sábados'
    )
    data_admissao = models.DateField(
        blank=True,
        null=True,
        help_text='Data de admissão do funcionário (início do cálculo de banco de horas)'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Usuário'
        verbose_name_plural = 'Usuários'
        ordering = ['first_name', 'last_name']

    def __str__(self):
        return f'{self.get_full_name()} ({self.matricula})'

    def get_full_name(self):
        if self.first_name and self.last_name:
            return f'{self.first_name} {self.last_name}'
        return self.username

    def is_admin(self):
        return self.tipo == 'ADMIN'

    def is_gestor(self):
        return self.tipo == 'GESTOR'

    def is_funcionario(self):
        return self.tipo == 'FUNCIONARIO'

    def clean(self):
        """Validação customizada"""
        from django.core.exceptions import ValidationError

        # Força username para minúsculas
        if self.username:
            if self.username != self.username.lower():
                raise ValidationError({'username': 'O nome de usuário deve conter apenas letras minúsculas.'})
            self.username = self.username.lower()

    def save(self, *args, **kwargs):
        """Override do save para gerar matrícula automática"""
        # Força username para minúsculas
        if self.username:
            self.username = self.username.lower()

        # Gera matrícula automática se não existir
        if not self.matricula:
            self.matricula = self._gerar_matricula()

        super().save(*args, **kwargs)

    def _gerar_matricula(self):
        """Gera matrícula automática baseada no tipo e ordem"""
        # Prefixo baseado no tipo
        prefixos = {
            'ADMIN': 'ADM',
            'GESTOR': 'GES',
            'FUNCIONARIO': 'FUNC'
        }
        prefixo = prefixos.get(self.tipo, 'USR')

        # Conta quantos usuários deste tipo já existem
        count = Usuario.objects.filter(tipo=self.tipo).count() + 1

        # Formata: TIPO + número com 4 dígitos (ex: FUNC0001, GES0001)
        return f'{prefixo}{count:04d}'
