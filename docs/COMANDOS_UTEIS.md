# 🛠️ Comandos Úteis - Sistema de Ponto Eletrônico

## 🚀 Início Rápido (TL;DR)

```bash
# 1. Suba os containers
docker-compose up --build

# 2. Em outro terminal, execute as migrações
docker exec -it batida_backend python manage.py migrate

# 3. Popule com dados de teste
docker exec -it batida_backend python manage.py seed_data

# 4. Acesse http://localhost:3007
# Login: func1 / admin123
```

## 🗺️ Dependências de Mapa (V2.1)

### Instalação Manual (se necessário)

```bash
# Entrar no container do frontend
docker exec -it batida_frontend sh

# Instalar dependências do mapa
npm install react-leaflet@4.2.1 leaflet

# Sair do container
exit

# Reconstruir container para aplicar mudanças
docker-compose build --no-cache frontend
docker-compose up -d
```

### Bibliotecas Incluídas
- **react-leaflet@4.2.1**: Componentes React para Leaflet
- **leaflet**: Biblioteca de mapas interativos
- **OpenStreetMap**: Tiles de mapa gratuitos
- **Nominatim**: Geocodificação reversa

## 🐳 Docker

### Gerenciamento de Containers

```bash
# Iniciar containers (build + run)
docker-compose up --build

# Iniciar em background (detached)
docker-compose up -d

# Parar containers
docker-compose down

# Parar e remover volumes (CUIDADO: apaga o banco!)
docker-compose down -v

# Ver status dos containers
docker-compose ps

# Reiniciar apenas um serviço
docker-compose restart backend
docker-compose restart frontend
docker-compose restart db
```

### Logs

```bash
# Ver logs de todos os serviços
docker-compose logs

# Seguir logs em tempo real
docker-compose logs -f

# Logs de um serviço específico
docker-compose logs backend
docker-compose logs frontend
docker-compose logs db

# Últimas 100 linhas
docker-compose logs --tail=100
```

### Acessar Containers

```bash
# Entrar no container do backend (shell)
docker exec -it batida_backend sh

# Entrar no container do frontend
docker exec -it batida_frontend sh

# Entrar no PostgreSQL
docker exec -it batida_db psql -U postgres -d batida_db
```

## 🗄️ Banco de Dados

### Migrações

```bash
# Criar migrações (após alterar models)
docker exec -it batida_backend python manage.py makemigrations

# Aplicar migrações
docker exec -it batida_backend python manage.py migrate

# Ver status das migrações
docker exec -it batida_backend python manage.py showmigrations

# Reverter migração específica
docker exec -it batida_backend python manage.py migrate usuarios 0001
```

### Backup e Restore

```bash
# Backup do banco
docker exec batida_db pg_dump -U postgres batida_db > backup.sql

# Restore do banco
cat backup.sql | docker exec -i batida_db psql -U postgres batida_db

# Dump de dados em JSON
docker exec -it batida_backend python manage.py dumpdata > data.json

# Load de dados em JSON
docker exec -it batida_backend python manage.py loaddata data.json
```

### Resetar Banco de Dados

```bash
# CUIDADO: Apaga tudo!
docker-compose down -v
docker-compose up -d db
sleep 5
docker exec -it batida_backend python manage.py migrate
docker exec -it batida_backend python manage.py seed_data
```

## 👥 Usuários

### Criar Superusuário

```bash
# Interativo
docker exec -it batida_backend python manage.py createsuperuser

# Não-interativo
docker exec -it batida_backend python manage.py shell -c "
from apps.usuarios.models import Usuario
Usuario.objects.create_superuser('admin', 'admin@example.com', 'admin123')
"
```

### Popular com Dados de Teste

```bash
# Usar comando seed_data
docker exec -it batida_backend python manage.py seed_data

# Criar apenas um funcionário de teste
docker exec -it batida_backend python manage.py shell -c "
from apps.usuarios.models import Usuario
Usuario.objects.create_user(
    username='teste',
    password='teste123',
    first_name='Teste',
    last_name='Usuario',
    cpf='12312312312',
    matricula='TEST001',
    tipo='FUNCIONARIO'
)
"
```

## 🔧 Django Management

### Shell Interativo

```bash
# Django shell
docker exec -it batida_backend python manage.py shell

# Dentro do shell:
from apps.usuarios.models import Usuario
from apps.pontos.models import Ponto
from apps.banco_horas.models import BancoHoras

# Ver total de usuários
Usuario.objects.count()

# Listar todos os pontos de hoje
Ponto.objects.filter(data='2025-09-30')

# Ver saldo de um usuário
user = Usuario.objects.get(username='func1')
BancoHoras.objects.filter(usuario=user).latest('data')
```

### Comandos Customizados

```bash
# Popular dados de teste
docker exec -it batida_backend python manage.py seed_data

# Listar todos os comandos disponíveis
docker exec -it batida_backend python manage.py help
```

### Coleta de Arquivos Estáticos

```bash
# Coletar arquivos estáticos (para produção)
docker exec -it batida_backend python manage.py collectstatic --noinput
```

## 📦 Frontend (Node/React)

### NPM

```bash
# Instalar dependências
docker exec -it batida_frontend npm install

# Adicionar nova dependência
docker exec -it batida_frontend npm install nome-do-pacote

# Remover dependência
docker exec -it batida_frontend npm uninstall nome-do-pacote

# Atualizar dependências
docker exec -it batida_frontend npm update
```

### Build de Produção

```bash
# Build para produção
docker exec -it batida_frontend npm run build

# Preview do build
docker exec -it batida_frontend npm run preview
```

## 🧪 Testes (Planejado)

```bash
# Rodar testes do backend
docker exec -it batida_backend python manage.py test

# Rodar testes com coverage
docker exec -it batida_backend coverage run --source='.' manage.py test
docker exec -it batida_backend coverage report

# Rodar testes do frontend
docker exec -it batida_frontend npm test
```

## 🔍 Debug e Troubleshooting

### Ver Variáveis de Ambiente

```bash
# Backend
docker exec -it batida_backend env

# Frontend
docker exec -it batida_frontend env
```

### Verificar Conexão com Banco

```bash
# Dentro do backend
docker exec -it batida_backend python manage.py dbshell

# Ou diretamente no PostgreSQL
docker exec -it batida_db psql -U postgres -d batida_db -c "\dt"
```

### Limpar Cache do Docker

```bash
# Remover containers parados
docker container prune

# Remover imagens não utilizadas
docker image prune

# Remover tudo (CUIDADO!)
docker system prune -a --volumes
```

### Rebuild Completo

```bash
# Força rebuild de todas as imagens
docker-compose build --no-cache
docker-compose up
```

## 📊 Monitoramento

### Uso de Recursos

```bash
# Ver uso de CPU/Memória
docker stats

# Ver apenas containers do projeto
docker stats batida_backend batida_frontend batida_db
```

### Espaço em Disco

```bash
# Ver espaço usado pelo Docker
docker system df

# Detalhes
docker system df -v
```

## 🔒 Segurança

### Alterar Senhas

```bash
# Alterar senha de usuário específico
docker exec -it batida_backend python manage.py shell -c "
from apps.usuarios.models import Usuario
user = Usuario.objects.get(username='func1')
user.set_password('nova_senha_123')
user.save()
"
```

### Gerar Nova SECRET_KEY

```python
# Dentro do Django shell
from django.core.management.utils import get_random_secret_key
print(get_random_secret_key())
```

## 📝 Consultas Úteis (PostgreSQL)

```sql
-- Conectar ao banco
docker exec -it batida_db psql -U postgres -d batida_db

-- Ver todas as tabelas
\dt

-- Ver estrutura de uma tabela
\d usuarios_usuario

-- Contar registros
SELECT COUNT(*) FROM pontos_ponto;

-- Ver pontos de hoje
SELECT * FROM pontos_ponto WHERE data = CURRENT_DATE;

-- Ver banco de horas negativo
SELECT u.first_name, u.last_name, bh.saldo_acumulado
FROM banco_horas_bancohoras bh
JOIN usuarios_usuario u ON bh.usuario_id = u.id
WHERE bh.saldo_acumulado < 0
ORDER BY bh.data DESC;

-- Sair
\q
```

## 🎯 Cenários Comuns

### Adicionar Novo Funcionário

```bash
docker exec -it batida_backend python manage.py shell -c "
from apps.usuarios.models import Usuario
from apps.equipes.models import Equipe

equipe = Equipe.objects.first()
Usuario.objects.create_user(
    username='novofunc',
    password='senha123',
    first_name='Novo',
    last_name='Funcionário',
    email='novo@empresa.com',
    cpf='99999999999',
    matricula='FUNC999',
    tipo='FUNCIONARIO',
    equipe=equipe
)
"
```

### Corrigir Ponto Errado

```bash
docker exec -it batida_backend python manage.py shell -c "
from apps.pontos.models import Ponto
from datetime import time

ponto = Ponto.objects.get(id=1)
ponto.hora = time(8, 0)  # Corrige para 08:00
ponto.save()
"
```

### Ver Saldo de Todos os Funcionários

```bash
docker exec -it batida_backend python manage.py shell -c "
from apps.banco_horas.models import BancoHoras
from django.db.models import Max

for bh in BancoHoras.objects.values('usuario__first_name', 'usuario__last_name').annotate(ultimo_saldo=Max('saldo_acumulado')):
    print(f\"{bh['usuario__first_name']} {bh['usuario__last_name']}: {bh['ultimo_saldo']}h\")
"
```

## 🚀 Deploy para Produção (Guia Rápido)

```bash
# 1. Mudar DEBUG para False no .env
DEBUG=False

# 2. Definir SECRET_KEY forte
SECRET_KEY=sua_chave_secreta_forte_aqui

# 3. Configurar ALLOWED_HOSTS
ALLOWED_HOSTS=seudominio.com,www.seudominio.com

# 4. Configurar CORS corretamente
# Remover CORS_ALLOW_ALL_ORIGINS = True de settings.py
# Manter apenas CORS_ALLOWED_ORIGINS com domínios específicos

# 5. Coletar arquivos estáticos
docker exec -it batida_backend python manage.py collectstatic

# 6. Usar servidor WSGI/ASGI adequado (gunicorn, uvicorn)
# 7. Configurar NGINX como reverse proxy
# 8. Usar HTTPS (Let's Encrypt)
```

---

**💡 Dica**: Salve este arquivo como referência rápida!

Para mais informações, consulte:
- [README.md](README.md)
- [GUIA_INICIO_RAPIDO.md](GUIA_INICIO_RAPIDO.md)
- [ARQUITETURA.md](ARQUITETURA.md)
