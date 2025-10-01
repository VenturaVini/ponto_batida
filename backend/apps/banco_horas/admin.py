from django.contrib import admin
from .models import BancoHoras


@admin.register(BancoHoras)
class BancoHorasAdmin(admin.ModelAdmin):
    list_display = ['usuario', 'data', 'horas_trabalhadas', 'horas_esperadas', 'saldo_dia', 'saldo_acumulado', 'abonado']
    list_filter = ['data', 'abonado', 'usuario__equipe']
    search_fields = ['usuario__first_name', 'usuario__last_name', 'usuario__matricula']
    readonly_fields = ['created_at', 'updated_at']
    date_hierarchy = 'data'

    fieldsets = (
        ('Informações', {
            'fields': ('usuario', 'data')
        }),
        ('Horas', {
            'fields': ('horas_trabalhadas', 'horas_esperadas', 'saldo_dia', 'saldo_acumulado')
        }),
        ('Observações', {
            'fields': ('abonado', 'observacoes')
        }),
        ('Auditoria', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
