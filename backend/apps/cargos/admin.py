from django.contrib import admin
from .models import Cargo


@admin.register(Cargo)
class CargoAdmin(admin.ModelAdmin):
    list_display = ('nome', 'codigo', 'ativo', 'created_at')
    list_filter = ('ativo', 'created_at')
    search_fields = ('nome', 'codigo', 'descricao')
    ordering = ('nome',)
    readonly_fields = ('created_at', 'updated_at')
