from django.core.management.base import BaseCommand
from apps.cargos.models import Cargo


class Command(BaseCommand):
    help = 'Popula a tabela de cargos com os cargos padrão'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Populando tabela de cargos...'))

        cargos_padrao = [
            {'codigo': 'GESTOR', 'nome': 'Gestor'},
            {'codigo': 'PO_JUNIOR', 'nome': 'PO Júnior'},
            {'codigo': 'PO_PLENO', 'nome': 'PO Pleno'},
            {'codigo': 'PO_SENIOR', 'nome': 'PO Sênior'},
            {'codigo': 'TECH_LEADER', 'nome': 'Tech Leader'},
            {'codigo': 'DEV_JUNIOR_I', 'nome': 'Desenvolvedor Júnior I'},
            {'codigo': 'DEV_JUNIOR_II', 'nome': 'Desenvolvedor Júnior II'},
            {'codigo': 'DEV_JUNIOR_III', 'nome': 'Desenvolvedor Júnior III'},
            {'codigo': 'DEV_PLENO_I', 'nome': 'Desenvolvedor Pleno I'},
            {'codigo': 'DEV_PLENO_II', 'nome': 'Desenvolvedor Pleno II'},
            {'codigo': 'DEV_PLENO_III', 'nome': 'Desenvolvedor Pleno III'},
            {'codigo': 'DEV_SENIOR_I', 'nome': 'Desenvolvedor Sênior I'},
            {'codigo': 'DEV_SENIOR_II', 'nome': 'Desenvolvedor Sênior II'},
            {'codigo': 'DEV_SENIOR_III', 'nome': 'Desenvolvedor Sênior III'},
            {'codigo': 'ASSISTENTE_DEV', 'nome': 'Assistente de Desenvolvimento de Sistemas'},
        ]

        for cargo_data in cargos_padrao:
            cargo, created = Cargo.objects.get_or_create(
                codigo=cargo_data['codigo'],
                defaults={'nome': cargo_data['nome'], 'ativo': True}
            )
            if created:
                self.stdout.write(f'  ✓ Cargo criado: {cargo.nome}')
            else:
                self.stdout.write(f'  - Cargo já existe: {cargo.nome}')

        self.stdout.write(self.style.SUCCESS(f'\nTotal de cargos: {Cargo.objects.count()}'))
