from django.contrib import admin
from .models import Equipe


@admin.register(Equipe)
class EquipeAdmin(admin.ModelAdmin):
    list_display = ['nome', 'gestor', 'total_membros', 'ativa', 'created_at']
    list_filter = ['ativa', 'gestor']
    search_fields = ['nome', 'descricao']
    readonly_fields = ['created_at', 'updated_at']

    fieldsets = (
        ('Informações Básicas', {
            'fields': ('nome', 'descricao', 'gestor', 'ativa')
        }),
        ('Auditoria', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
