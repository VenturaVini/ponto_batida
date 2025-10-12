# Sistema de Controle de Ponto Eletrônico 🕐

Sistema completo de gestão de ponto eletrônico com hierarquia de usuários, banco de horas e interface mobile-first.

## 🚀 Stack Tecnológica

- **Backend**: Django 5.0 + Django REST Framework
- **Frontend**: React + Vite + Tailwind CSS
- **Banco de Dados**: PostgreSQL 15
- **Autenticação**: JWT (Simple JWT)
- **Containerização**: Docker + Docker Compose

## 📋 Funcionalidades

### Hierarquia de Usuários
- **Admin**: Cadastra gestores e funcionários, define equipes
- **Gestor**: Gerencia sua equipe, aprova abonos, edita pontos
- **Funcionário**: Registra pontos, visualiza histórico, solicita abonos

### Regras de Negócio
- Jornada seg-sex: 8h trabalho + 1h almoço
- Jornada sábado: 4h trabalho + 15min almoço
- Intervalo mínimo entre batidas: 10 minutos
- Cálculo automático de banco de horas
- Tratamento inteligente de 1 a 5+ batidas

## 🐳 Como Rodar com Docker

### Pré-requisitos
- Docker Desktop instalado
- Git

### Instalação Rápida (Zero Configuração!)

1. **Clone o repositório**
```bash
git clone <seu-repo>
cd sistema_batida
```

2. **Inicie os containers**
```bash
docker-compose up --build
```

**Pronto!** 🎉 O sistema está funcionando com:
- ✅ Banco de dados criado automaticamente
- ✅ Migrações aplicadas
- ✅ Usuários de teste criados
- ✅ Dados de exemplo populados

3. **Acesse as aplicações**
- Frontend: http://localhost:3007
- Backend API: http://localhost:8007
- Admin Django: http://localhost:8007/admin

> **Nota:** Na primeira execução, o backend aguarda o PostgreSQL ficar pronto, aplica as migrações e popula os dados automaticamente. Isso pode levar ~30 segundos.

### Comandos Úteis

**Parar os containers:**
```bash
docker-compose down
```

**Ver logs:**
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

**Acessar o container do backend:**
```bash
docker exec -it batida_backend sh
```

**Recriar banco de dados do zero:**
```bash
docker-compose down -v  # Remove volumes e containers
docker-compose up --build  # Recria tudo automaticamente
```

**Rodar comandos manualmente (se necessário):**
```bash
docker exec batida_backend python manage.py migrate
docker exec batida_backend python manage.py seed_cargos
docker exec batida_backend python manage.py seed_data
```

## 🎨 Design

**Paleta de Cores:**
- Verde escuro: `#064E3B`
- Verde médio: `#047857`
- Verde claro: `#10B981`
- Cinza: `#6B7280`
- Branco/Fundo: `#FFFFFF` / `#F9FAFB`

## 📱 Telas Principais

1. **Login** - Autenticação com opção "Lembrar usuário"
2. **Dashboard** - Saldo de horas e atalhos rápidos
3. **Bater Ponto** - Interface grande com histórico do dia
4. **Espelho de Ponto** - Visualização mensal de batidas
5. **Gestão de Equipe** - Dashboard para gestores

## 🔌 API Endpoints

### Autenticação
- `POST /api/auth/login/` - Login
- `POST /api/auth/refresh/` - Refresh token
- `POST /api/auth/logout/` - Logout

### Usuários
- `GET /api/usuarios/` - Listar usuários
- `POST /api/usuarios/` - Criar usuário
- `GET /api/usuarios/{id}/` - Detalhes do usuário
- `POST /api/usuarios/{id}/alterar-senha/` - Alterar senha

### Pontos
- `POST /api/pontos/bater/` - Registrar ponto
- `GET /api/pontos/hoje/` - Batidas de hoje
- `GET /api/pontos/historico/` - Histórico (filtro mês/ano)
- `PUT /api/pontos/{id}/editar/` - Editar ponto (gestor)

### Banco de Horas
- `GET /api/banco-horas/saldo/` - Saldo atual
- `GET /api/banco-horas/historico/` - Detalhamento mensal

### Equipes
- `GET /api/equipes/minha-equipe/` - Equipe do gestor
- `GET /api/equipes/{id}/pontos/` - Pontos da equipe

### Abonos
- `POST /api/abonos/solicitar/` - Solicitar abono
- `PUT /api/abonos/{id}/aprovar/` - Aprovar/rejeitar (gestor)

## 🔒 Segurança

- Autenticação JWT com refresh tokens
- Rate limiting nas batidas (1 por 10 minutos)
- Permissões por perfil de usuário
- Logs de todas as alterações
- Validação de geolocalização

## 📦 Estrutura do Projeto

```
sistema_batida/
├── backend/
│   ├── core/                 # Configurações Django
│   ├── apps/
│   │   ├── usuarios/        # Gestão de usuários
│   │   ├── pontos/          # Registro de batidas
│   │   ├── banco_horas/     # Controle de banco de horas
│   │   └── equipes/         # Gestão de equipes
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes reutilizáveis
│   │   ├── pages/           # Páginas principais
│   │   ├── services/        # Chamadas API
│   │   └── contexts/        # Context API
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── .env
```

## 👥 Credenciais Padrão (Criadas Automaticamente)

**Usuário Admin:**
- Username: `admin`
- Senha: `admin123`

**Usuários de Teste:**
- Gestor: `gestor1` / `admin123`
- Funcionários: `func1`, `func2`, `func3`, `func4` / `admin123`

> **🔒 Segurança:** Esses usuários são criados automaticamente apenas para facilitar o desenvolvimento. **ALTERE AS SENHAS EM PRODUÇÃO!**

## 📝 TODO

- [ ] Implementar geração de PDF para espelho de ponto
- [ ] Adicionar validação de geolocalização
- [ ] Configurar Celery para tarefas assíncronas
- [ ] Implementar notificações em tempo real
- [ ] Adicionar testes unitários e de integração

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.
