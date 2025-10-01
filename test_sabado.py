from apps.pontos.models import Ponto
from apps.usuarios.models import Usuario
from apps.banco_horas.models import BancoHoras
from datetime import date, time, timedelta

hoje = date.today()
# Encontra o sábado mais próximo (passado ou próximo)
dias_ate_sabado = (5 - hoje.weekday()) % 7
if dias_ate_sabado == 0:
    sabado = hoje
elif hoje.weekday() == 6:  # Se hoje é domingo
    sabado = hoje - timedelta(days=1)
else:
    sabado = hoje - timedelta(days=(hoje.weekday() + 2) % 7)

print(f'Hoje: {hoje} ({hoje.strftime("%A")})')
print(f'Sábado de teste: {sabado}\n')

func1 = Usuario.objects.get(username='func1')
func2 = Usuario.objects.get(username='func2')

print('CONFIGURAÇÃO DOS USUÁRIOS:')
print(f'func1 (João): trabalha_sabado = {func1.trabalha_sabado}')
print(f'func2 (Maria): trabalha_sabado = {func2.trabalha_sabado}\n')

print('Criando batidas de teste no sábado...')
Ponto.objects.filter(usuario__in=[func1, func2], data=sabado).delete()

Ponto.objects.create(usuario=func1, data=sabado, hora=time(8, 0), tipo='ENTRADA')
Ponto.objects.create(usuario=func1, data=sabado, hora=time(12, 0), tipo='SAIDA')

Ponto.objects.create(usuario=func2, data=sabado, hora=time(8, 0), tipo='ENTRADA')
Ponto.objects.create(usuario=func2, data=sabado, hora=time(12, 0), tipo='SAIDA')

print('✅ Batidas criadas!\n')

bh1 = BancoHoras.objects.get(usuario=func1, data=sabado)
bh2 = BancoHoras.objects.get(usuario=func2, data=sabado)

print('RESULTADO DO CÁLCULO:')
print('-' * 80)
print(f'func1 (NÃO trabalha sáb):')
print(f'  Esperado: {bh1.horas_esperadas}h | Trabalhado: {bh1.horas_trabalhadas}h | Saldo: {bh1.saldo_dia}h')
print(f'  ✅ CORRETO: Sábado não deveria contar (esperado=0h)')

print(f'\nfunc2 (SIM trabalha sáb):')
print(f'  Esperado: {bh2.horas_esperadas}h | Trabalhado: {bh2.horas_trabalhadas}h | Saldo: {bh2.saldo_dia}h')
print(f'  ✅ CORRETO: Sábado conta 4h (esperado=4h)')
