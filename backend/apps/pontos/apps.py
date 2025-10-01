from django.apps import AppConfig


class PontosConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.pontos'
    verbose_name = 'Pontos'

    def ready(self):
        import apps.pontos.signals
