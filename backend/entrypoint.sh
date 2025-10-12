#!/bin/sh

# Script de inicialização automática do backend
# Garante que o banco esteja pronto e popula dados iniciais

echo "🔄 Aguardando PostgreSQL ficar pronto..."
while ! nc -z db 5432; do
  sleep 0.1
done
echo "✅ PostgreSQL está pronto!"

echo "🔄 Aplicando migrações..."
python manage.py migrate --noinput

echo "🔄 Coletando arquivos estáticos..."
python manage.py collectstatic --noinput --clear

echo "🔄 Verificando se dados iniciais existem..."
# Verifica se já existem usuários no banco
USERS_COUNT=$(python manage.py shell -c "from apps.usuarios.models import Usuario; print(Usuario.objects.count())" 2>/dev/null || echo "0")

if [ "$USERS_COUNT" = "0" ]; then
    echo "📦 Populando cargos..."
    python manage.py seed_cargos

    echo "📦 Populando dados de teste (admin, gestor, funcionários)..."
    python manage.py seed_data

    echo "✅ Dados iniciais criados!"
    echo ""
    echo "👥 Credenciais de acesso:"
    echo "   Admin: admin / admin123"
    echo "   Gestor: gestor1 / admin123"
    echo "   Funcionários: func1, func2, func3, func4 / admin123"
    echo ""
else
    echo "✅ Dados já existem no banco (${USERS_COUNT} usuários)"
fi

echo "🚀 Iniciando servidor Django..."
exec "$@"
