from django.db.models.signals import post_save
from django.dispatch import receiver
from django.db.models import Sum
from datetime import datetime, timedelta
from decimal import Decimal
from .models import Ponto
from apps.banco_horas.models import BancoHoras


@receiver(post_save, sender=Ponto)
def atualizar_banco_horas(sender, instance, created, **kwargs):
    """
    Signal para atualizar banco de horas automaticamente
    quando um ponto é registrado ou editado.
    """
    # Verifica se o ponto é anterior à data de admissão
    if instance.usuario.data_admissao:
        if instance.data < instance.usuario.data_admissao:
            # Não processa pontos anteriores à admissão
            return

    # Busca todas as batidas do dia
    batidas = Ponto.objects.filter(
        usuario=instance.usuario,
        data=instance.data
    ).order_by('hora').values_list('hora', flat=True)

    # Calcula horas trabalhadas
    horas_trabalhadas = calcular_horas_trabalhadas(list(batidas))

    # Define horas esperadas baseado no dia da semana e configuração do usuário
    dia_semana = instance.data.weekday()  # 0=segunda, 6=domingo
    if dia_semana == 5:  # Sábado
        if instance.usuario.trabalha_sabado:
            horas_esperadas = Decimal('4.00')
        else:
            horas_esperadas = Decimal('0.00')  # Não trabalha sábado
    elif dia_semana == 6:  # Domingo
        horas_esperadas = Decimal('0.00')
    else:  # Segunda a sexta
        horas_esperadas = Decimal('8.00')

    # Cria ou atualiza registro de banco de horas
    banco, created = BancoHoras.objects.get_or_create(
        usuario=instance.usuario,
        data=instance.data,
        defaults={'horas_esperadas': horas_esperadas}
    )

    banco.horas_trabalhadas = horas_trabalhadas
    banco.horas_esperadas = horas_esperadas  # Atualiza caso dia da semana mudou
    banco.calcular_saldo_dia()

    # Salva primeiro o registro do dia atual
    banco.save()

    # Depois recalcula o saldo acumulado (agora incluindo o registro atual)
    banco.saldo_acumulado = BancoHoras.calcular_saldo_acumulado(
        instance.usuario,
        instance.data
    )

    # Salva novamente com o saldo acumulado correto
    banco.save(update_fields=['saldo_acumulado'])


def calcular_horas_trabalhadas(batidas):
    """
    Calcula horas trabalhadas baseado nas batidas do dia.

    Regras:
    - 1 batida: 0 horas (desconsiderar)
    - 2 batidas: diferença entre elas (sem almoço)
    - 3 batidas: (batida2 - batida1) + tempo desde batida3
    - 4 batidas: (batida2 - batida1) + (batida4 - batida3)
    - 5+ batidas: considera primeiras 4 + restantes como extra
    """
    if len(batidas) == 0:
        return Decimal('0.00')
    elif len(batidas) == 1:
        return Decimal('0.00')
    elif len(batidas) == 2:
        return calcular_diferenca_horas(batidas[0], batidas[1])
    elif len(batidas) == 3:
        manha = calcular_diferenca_horas(batidas[0], batidas[1])
        # Para 3 batidas, consideramos que ainda está trabalhando
        # Vamos calcular até agora ou considerar que está no almoço
        return manha
    else:  # 4 ou mais batidas
        manha = calcular_diferenca_horas(batidas[0], batidas[1])
        tarde = calcular_diferenca_horas(batidas[2], batidas[3])
        total = manha + tarde

        # Se houver mais de 4 batidas, considera as extras
        if len(batidas) > 4:
            for i in range(4, len(batidas), 2):
                if i + 1 < len(batidas):
                    total += calcular_diferenca_horas(batidas[i], batidas[i + 1])

        return total


def calcular_diferenca_horas(hora_inicio, hora_fim):
    """Calcula diferença em horas decimais entre dois horários"""
    from datetime import datetime, date

    dt_inicio = datetime.combine(date.today(), hora_inicio)
    dt_fim = datetime.combine(date.today(), hora_fim)

    diferenca = dt_fim - dt_inicio
    horas_decimais = Decimal(str(diferenca.total_seconds() / 3600))

    return round(horas_decimais, 2)
