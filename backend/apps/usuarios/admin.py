from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Usuario


@admin.register(Usuario)
class UsuarioAdmin(BaseUserAdmin):
    list_display = ['username', 'get_full_name', 'tipo', 'cargo', 'matricula', 'equipe', 'trabalha_sabado', 'is_active']
    list_filter = ['tipo', 'cargo', 'trabalha_sabado', 'is_active', 'is_staff', 'equipe']
    search_fields = ['username', 'first_name', 'last_name', 'matricula', 'cpf', 'email', 'cargo']

    fieldsets = BaseUserAdmin.fieldsets + (
        ('Informações Profissionais', {
            'fields': ('tipo', 'cargo', 'matricula', 'equipe', 'data_admissao')
        }),
        ('Jornada de Trabalho', {
            'fields': ('jornada_semanal', 'trabalha_sabado')
        }),
        ('Documentos', {
            'fields': ('cpf',)
        }),
    )

    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Informações Adicionais', {
            'fields': ('tipo', 'cargo', 'cpf', 'matricula', 'first_name', 'last_name', 'email', 'equipe', 'data_admissao', 'trabalha_sabado')
        }),
    )
