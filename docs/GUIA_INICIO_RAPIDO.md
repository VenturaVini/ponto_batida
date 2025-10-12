# 🚀 Guia de Início Rápido - Sistema de Ponto Eletrônico

## 📋 Pré-requisitos

- Docker Desktop instalado e rodando
- Git (opcional, se clonar repositório)

## 🐳 Iniciando o Sistema (100% Automático!)

### 1. Navegue até a pasta do projeto

```bash
cd sistema_batida
```

### 2. Inicie os containers

```bash
docker-compose up --build
```

**Pronto! 🎉** O sistema faz TUDO automaticamente:
- ✅ Cria o banco de dados PostgreSQL na porta **5433**
- ✅ Aguarda o PostgreSQL ficar pronto
- ✅ Aplica todas as migrações automaticamente
- ✅ Popula os cargos (15 cargos hierárquicos)
- ✅ Cria usuários de teste (admin, gestor, 4 funcionários)
- ✅ Insere pontos de exemplo
- ✅ Inicia o backend Django na porta **8007**
- ✅ Inicia o frontend React na porta **3007**

**Aguarde ~30 segundos até ver:**
```
batida_backend | ✅ Dados iniciais criados!
batida_backend | 👥 Credenciais de acesso:
batida_backend |    Admin: admin / admin123
batida_backend |    Gestor: gestor1 / admin123
batida_backend | 🚀 Iniciando servidor Django...
batida_backend | Starting development server at http://0.0.0.0:8007/
batida_frontend | VITE ready in XXX ms
```

### 3. Pronto para usar!

Não precisa rodar **NENHUM** comando adicional. Tudo já está funcionando! 🚀

## 🌐 Acessando o Sistema

### Frontend (Interface do Usuário)
📍 **http://localhost:3007**

### Backend API (Django REST Framework)
📍 **http://localhost:8007/api/**

### Admin Django
📍 **http://localhost:8007/admin**

## 👥 Credenciais de Teste (Criadas Automaticamente)

| Tipo | Username | Senha | Descrição |
|------|----------|-------|-----------|
| Admin | `admin` | `admin123` | Acesso total ao sistema |
| Gestor | `gestor1` | `admin123` | Carlos Silva - Gerencia equipe |
| Funcionário | `func1` | `admin123` | João Silva - Batidas de teste |
| Funcionário | `func2` | `admin123` | Maria Santos - Batidas de teste |
| Funcionário | `func3` | `admin123` | Pedro Oliveira - Batidas de teste |
| Funcionário | `func4` | `admin123` | Ana Costa - Sem batidas |

> **🔒 Importante:** Altere as senhas em produção!

## 📱 Fluxo de Uso

### Como Funcionário:

1. **Login** em http://localhost:3007
   - Use: `func1` / `admin123`

2. **Dashboard**
   - Veja seu saldo de horas
   - Acesse atalhos rápidos

3. **Bater Ponto**
   - Clique em "Bater ponto"
   - **🗺️ Geolocalização e Mapa**: 
     - Use o toggle para ativar/desativar localização
     - Quando ativado, veja sua localização em tempo real no mapa interativo
     - Endereço convertido automaticamente via GPS
     - Precisão de até 1 metro nas coordenadas
   - Veja suas batidas do dia em tempo real
   - Intervalo mínimo: 10 minutos entre batidas

4. **Espelho de Ponto**
   - Visualize histórico mensal
   - Filtre por mês/ano

### Como Gestor:

1. **Login** em http://localhost:3007
   - Use: `gestor1` / `admin123`

2. **Dashboard da Equipe**
   - Veja todos os membros da equipe
   - Acompanhe batidas em tempo real
   - Filtre por data

3. **Aprovar Abonos**
   - Gerencie solicitações pendentes

### Como Admin:

1. **Login** em http://localhost:3007
   - Use: `admin` / `admin123`

2. **Dashboard Administrativo**
   - Visualize saldo de horas
   - Acesse todas as funcionalidades

3. **📊 Sistema de Gestão Unificado (NOVO)**
   - **Central de Cadastros**: Dashboard com estatísticas em tempo real
     - Métricas de usuários, cargos e equipes
     - Acesso rápido às interfaces de gerenciamento
   - **Gerenciar Usuários**: CRUD completo com busca e filtros
   - **Gerenciar Cargos**: Administração de hierarquia e salários
   - **Gerenciar Equipes**: Criação e edição de equipes
   - **Modais Responsivos**: Interfaces unificadas para criar/editar

4. **Cadastrar Usuário (Método Antigo)**
   - Clique no botão "Cadastrar Usuário" no Dashboard
   - Preencha: username, senha, nome, CPF, matrícula, email
   - Selecione tipo (ADMIN/GESTOR/FUNCIONARIO)
   - Defina equipe e jornada semanal

5. **Admin Django**
   - Acesse http://localhost:8007/admin para gerenciamento completo

## 🔌 Testando a API

### Obter Token de Autenticação:

```bash
curl -X POST http://localhost:8007/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"func1","password":"admin123"}'
```

### Bater Ponto (sem localização):

```bash
curl -X POST http://localhost:8007/api/pontos/bater/ \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{}'
```

### Bater Ponto (com localização):

```bash
curl -X POST http://localhost:8007/api/pontos/bater/ \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{"latitude":-23.550520,"longitude":-46.633308,"endereco":"Av. Paulista, 1578 - São Paulo, SP"}'
```

### Ver Pontos de Hoje:

```bash
curl -X GET http://localhost:8007/api/pontos/hoje/ \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### Ver Saldo de Horas:

```bash
curl -X GET http://localhost:8007/api/banco-horas/saldo/ \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 🛠️ Comandos Úteis

### Ver logs do backend:
```bash
docker logs -f batida_backend
```

### Ver logs do frontend:
```bash
docker logs -f batida_frontend
```

### Acessar shell do backend:
```bash
docker exec -it batida_backend sh
```

### Parar containers:
```bash
docker-compose down
```

### Limpar tudo e recomeçar do zero:
```bash
docker-compose down -v  # Remove tudo (volumes + containers)
docker-compose up --build  # Recria automaticamente!
```

### Rodar comandos manualmente (raramente necessário):
```bash
# Migrações (já rodadas automaticamente no entrypoint)
docker exec batida_backend python manage.py migrate

# Popular dados (já feito automaticamente)
docker exec batida_backend python manage.py seed_cargos
docker exec batida_backend python manage.py seed_data

# Criar nova migração
docker exec batida_backend python manage.py makemigrations
```

### Acessar Django shell:
```bash
docker exec -it batida_backend python manage.py shell
```

## 🎨 Estrutura das Páginas

### 📱 Mobile-First Design
- Todas as páginas são responsivas
- Bottom navigation em mobile
- Layout adaptável para tablet/desktop

### 🎨 Paleta de Cores
- **Verde Escuro**: `#064E3B` - Primário
- **Verde Médio**: `#047857` - Secundário
- **Verde Claro**: `#10B981` - Destaques
- **Cinza**: `#6B7280` - Textos
- **Branco/Fundo**: `#F9FAFB` - Background

## ⚠️ Troubleshooting

### Porta já em uso:
Se alguma porta (3007, 8007, 5433) já estiver em uso, edite o arquivo `.env` ou `docker-compose.yml`.

### Erro de conexão com banco:
Aguarde alguns segundos até o PostgreSQL inicializar completamente.

### Frontend não carrega:
Verifique se o comando `npm install` foi executado dentro do container:
```bash
docker exec -it batida_frontend npm install
```

### Erro de CORS:
Verifique se `CORS_ALLOW_ALL_ORIGINS = True` está em `settings.py` para desenvolvimento.

## 📚 Próximos Passos

1. ✅ Explorar todas as funcionalidades
2. ✅ Testar diferentes perfis (Admin, Gestor, Funcionário)
3. ✅ Verificar cálculo automático de banco de horas
4. ✅ Testar edição de pontos (gestor)
5. ✅ Solicitar e aprovar abonos

## 🤝 Suporte

Para problemas ou dúvidas:
1. Verifique os logs dos containers
2. Confira as configurações em `.env`
3. Revise este guia
4. Consulte o README.md principal

---

**Sistema de Ponto Eletrônico v1.0**
Desenvolvido com Django + React + Docker
