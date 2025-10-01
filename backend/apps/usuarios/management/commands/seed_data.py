from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import datetime, time, timedelta, date
from apps.usuarios.models import Usuario
from apps.equipes.models import Equipe
from apps.pontos.models import Ponto
from apps.banco_horas.models import BancoHoras
from apps.cargos.models import Cargo


class Command(BaseCommand):
    help = 'Popula o banco de dados com dados de teste'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Iniciando seed de dados...'))

        # Limpa dados existentes (cuidado em produção!)
        self.stdout.write('Limpando dados existentes...')
        Usuario.objects.all().delete()
        Equipe.objects.all().delete()
        Ponto.objects.all().delete()
        BancoHoras.objects.all().delete()

        # Data de admissão (30 dias atrás para ter histórico)
        hoje = timezone.now().date()
        data_admissao_antiga = hoje - timedelta(days=30)

        # Busca cargos
        cargo_gestor = Cargo.objects.get(codigo='GESTOR')
        cargo_tech_leader = Cargo.objects.get(codigo='TECH_LEADER')

        # Cria Admin
        self.stdout.write('Criando admin...')
        admin = Usuario.objects.create_user(
            username='admin',
            password='admin123',
            first_name='Admin',
            last_name='Sistema',
            email='admin@sistema.com',
            tipo='ADMIN',
            cpf='12345678901',
            matricula='ADM001',
            cargo=cargo_gestor,
            data_admissao=data_admissao_antiga,
            trabalha_sabado=False,
            is_staff=True,
            is_superuser=True
        )

        # Cria Gestor
        self.stdout.write('Criando gestor...')
        gestor = Usuario.objects.create_user(
            username='gestor1',
            password='admin123',
            first_name='Carlos',
            last_name='Silva',
            email='carlos.silva@empresa.com',
            tipo='GESTOR',
            cpf='98765432100',
            matricula='GES001',
            cargo=cargo_tech_leader,
            data_admissao=data_admissao_antiga,
            trabalha_sabado=False
        )

        # Cria Equipe
        self.stdout.write('Criando equipe...')
        equipe = Equipe.objects.create(
            nome='Equipe Desenvolvimento',
            descricao='Equipe de desenvolvimento de software',
            gestor=gestor,
            ativa=True
        )

        # Associa gestor à equipe
        gestor.equipe = equipe
        gestor.save()

        # Cria Funcionários com diferentes cargos e configurações
        self.stdout.write('Criando funcionários...')
        funcionarios = []
        funcionarios_config = [
            {
                'username': 'func1',
                'first_name': 'João',
                'last_name': 'Silva',
                'cargo_codigo': 'DEV_SENIOR_I',
                'trabalha_sabado': False,
                'data_admissao': data_admissao_antiga,
            },
            {
                'username': 'func2',
                'first_name': 'Maria',
                'last_name': 'Santos',
                'cargo_codigo': 'DEV_PLENO_II',
                'trabalha_sabado': True,  # Trabalha aos sábados
                'data_admissao': hoje - timedelta(days=15),
            },
            {
                'username': 'func3',
                'first_name': 'Pedro',
                'last_name': 'Oliveira',
                'cargo_codigo': 'DEV_JUNIOR_II',
                'trabalha_sabado': False,
                'data_admissao': hoje - timedelta(days=7),
            },
            {
                'username': 'func4',
                'first_name': 'Ana',
                'last_name': 'Costa',
                'cargo_codigo': 'PO_PLENO',
                'trabalha_sabado': False,
                'data_admissao': hoje,  # Admitida hoje
            },
        ]

        for i, config in enumerate(funcionarios_config, 1):
            cargo = Cargo.objects.get(codigo=config['cargo_codigo'])
            func = Usuario.objects.create_user(
                username=config['username'],
                password='admin123',
                first_name=config['first_name'],
                last_name=config['last_name'],
                email=f"{config['first_name'].lower()}.{config['last_name'].lower()}@empresa.com",
                tipo='FUNCIONARIO',
                cpf=f'1111111110{i}',
                matricula=f'FUNC00{i}',
                equipe=equipe,
                cargo=cargo,
                trabalha_sabado=config['trabalha_sabado'],
                data_admissao=config['data_admissao']
            )
            funcionarios.append(func)

        # Cria pontos de exemplo para hoje
        self.stdout.write('Criando pontos de exemplo...')

        # Funcionário 1 - dia completo
        func1 = funcionarios[0]
        Ponto.objects.create(
            usuario=func1,
            data=hoje,
            hora=time(8, 0),
            tipo='ENTRADA'
        )
        Ponto.objects.create(
            usuario=func1,
            data=hoje,
            hora=time(12, 0),
            tipo='SAIDA_ALMOCO'
        )
        Ponto.objects.create(
            usuario=func1,
            data=hoje,
            hora=time(13, 0),
            tipo='RETORNO_ALMOCO'
        )
        Ponto.objects.create(
            usuario=func1,
            data=hoje,
            hora=time(17, 30),
            tipo='SAIDA'
        )

        # Funcionário 2 - apenas entrada
        func2 = funcionarios[1]
        Ponto.objects.create(
            usuario=func2,
            data=hoje,
            hora=time(8, 15),
            tipo='ENTRADA'
        )

        # Funcionário 3 - entrada e saída almoço
        func3 = funcionarios[2]
        Ponto.objects.create(
            usuario=func3,
            data=hoje,
            hora=time(8, 10),
            tipo='ENTRADA'
        )
        Ponto.objects.create(
            usuario=func3,
            data=hoje,
            hora=time(12, 15),
            tipo='SAIDA_ALMOCO'
        )
        Ponto.objects.create(
            usuario=func3,
            data=hoje,
            hora=time(13, 26),
            tipo='RETORNO_ALMOCO'
        )

        # Cria pontos dos últimos 7 dias para funcionário 1
        for dias_atras in range(1, 8):
            data = hoje - timedelta(days=dias_atras)
            # Pula finais de semana (sábado e domingo)
            if data.weekday() in [5, 6]:  # 5=sábado, 6=domingo
                continue

            Ponto.objects.create(
                usuario=func1,
                data=data,
                hora=time(8, 0),
                tipo='ENTRADA'
            )
            Ponto.objects.create(
                usuario=func1,
                data=data,
                hora=time(12, 0),
                tipo='SAIDA_ALMOCO'
            )
            Ponto.objects.create(
                usuario=func1,
                data=data,
                hora=time(13, 0),
                tipo='RETORNO_ALMOCO'
            )
            Ponto.objects.create(
                usuario=func1,
                data=data,
                hora=time(17, 0),
                tipo='SAIDA'
            )

        self.stdout.write(self.style.SUCCESS('Dados de teste criados com sucesso!'))
        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS('Usuários criados:'))
        self.stdout.write(f'  Admin: admin / admin123')
        self.stdout.write(f'  Gestor: gestor1 / admin123')
        self.stdout.write(f'  Funcionário 1: func1 / admin123 ({funcionarios[0].first_name})')
        self.stdout.write(f'  Funcionário 2: func2 / admin123 ({funcionarios[1].first_name})')
        self.stdout.write(f'  Funcionário 3: func3 / admin123 ({funcionarios[2].first_name})')
        self.stdout.write(f'  Funcionário 4: func4 / admin123 ({funcionarios[3].first_name})')
