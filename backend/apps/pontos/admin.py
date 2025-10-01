from django.contrib import admin
from django.utils.html import format_html
from .models import Ponto, SolicitacaoAbono


@admin.register(Ponto)
class PontoAdmin(admin.ModelAdmin):
    list_display = ['usuario', 'data', 'hora', 'tipo', 'tem_localizacao', 'editado', 'created_at']
    list_filter = ['data', 'tipo', 'editado', 'usuario__equipe']
    search_fields = ['usuario__first_name', 'usuario__last_name', 'usuario__matricula', 'endereco']
    readonly_fields = ['created_at', 'updated_at', 'link_google_maps']
    date_hierarchy = 'data'

    fieldsets = (
        ('Informações do Ponto', {
            'fields': ('usuario', 'data', 'hora', 'tipo')
        }),
        ('Localização', {
            'fields': ('latitude', 'longitude', 'endereco', 'link_google_maps'),
        }),
        ('Auditoria', {
            'fields': ('editado', 'editado_por', 'justificativa', 'editado_em', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def tem_localizacao(self, obj):
        """Exibe ícone se tem localização"""
        if obj.latitude and obj.longitude:
            return '📍 Sim'
        return '❌ Não'
    tem_localizacao.short_description = 'Localização'

    def link_google_maps(self, obj):
        """Gera link para Google Maps"""
        if obj.latitude and obj.longitude:
            url = f'https://www.google.com/maps?q={obj.latitude},{obj.longitude}'
            return format_html('<a href="{}" target="_blank">🗺️ Ver no Google Maps</a>', url)
        return 'Sem localização'
    link_google_maps.short_description = 'Mapa'


@admin.register(SolicitacaoAbono)
class SolicitacaoAbonoAdmin(admin.ModelAdmin):
    list_display = ['usuario', 'data', 'status', 'aprovado_por', 'created_at']
    list_filter = ['status', 'data']
    search_fields = ['usuario__first_name', 'usuario__last_name', 'motivo']
    readonly_fields = ['created_at', 'updated_at']
    date_hierarchy = 'data'

    fieldsets = (
        ('Solicitação', {
            'fields': ('usuario', 'data', 'motivo', 'status')
        }),
        ('Aprovação', {
            'fields': ('aprovado_por', 'data_aprovacao', 'observacao_gestor')
        }),
        ('Auditoria', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
