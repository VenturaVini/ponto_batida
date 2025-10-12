# Sistema de Controle de Ponto Eletrônico 🕐# Sistema de Controle de Ponto Eletrônico 🕐



Sistema completo de gestão de ponto eletrônico com hierarquia de usuários, banco de horas, interface mobile-first e visualização em mapas.Sistema completo de gestão de ponto eletrônico com hierarquia de usuários, banco de horas e interface mobile-first.



## 🚀 Stack Tecnológica## 🚀 Stack Tecnológica



- **Backend**: Django 5.0 + Django REST Framework- **Backend**: Django 5.0 + Django REST Framework

- **Frontend**: React + Vite + Tailwind CSS + React Leaflet- **Frontend**: React + Vite + Tailwind CSS

- **Banco de Dados**: PostgreSQL 15- **Banco de Dados**: PostgreSQL 15

- **Autenticação**: JWT (Simple JWT)- **Autenticação**: JWT (Simple JWT)

- **Mapas**: OpenStreetMap + Leaflet- **Containerização**: Docker + Docker Compose

- **Containerização**: Docker + Docker Compose

## 📋 Funcionalidades

## 📋 Funcionalidades Principais

### Hierarquia de Usuários

### 👥 Sistema de Gestão Completo- **Admin**: Cadastra gestores e funcionários, define equipes

- **Cadastros Unificados**: Interface centralizada para gerenciar usuários, cargos e equipes- **Gestor**: Gerencia sua equipe, aprova abonos, edita pontos

- **Estatísticas em Tempo Real**: Dashboard com métricas atualizadas automaticamente- **Funcionário**: Registra pontos, visualiza histórico, solicita abonos

- **CRUD Completo**: Criar, editar, visualizar e excluir registros com interface intuitiva

### Regras de Negócio

### 🗺️ Geolocalização e Mapas- Jornada seg-sex: 8h trabalho + 1h almoço

- **Localização Precisa**: Captura de coordenadas com alta precisão (15 casas decimais)- Jornada sábado: 4h trabalho + 15min almoço

- **Visualização em Mapa**: Interface interativa mostrando localização em tempo real- Intervalo mínimo entre batidas: 10 minutos

- **Endereços Automáticos**: Geocodificação reversa para mostrar endereços legíveis- Cálculo automático de banco de horas

- **Toggle de Localização**: Ativar/desativar geolocalização conforme necessário- Tratamento inteligente de 1 a 5+ batidas



### 🏢 Hierarquia de Usuários## 🐳 Como Rodar com Docker

- **Admin**: Cadastra gestores e funcionários, define equipes, acesso total ao sistema

- **Gestor**: Gerencia sua equipe, aprova abonos, edita pontos, visualiza relatórios### Pré-requisitos

- **Funcionário**: Registra pontos, visualiza histórico, solicita abonos- Docker Desktop instalado

- Git

### ⏰ Regras de Negócio

- **Jornada Flexível**: Seg-sex (8h + 1h almoço) / Sábado (4h + 15min almoço)### Instalação Rápida (Zero Configuração!)

- **Controle Inteligente**: Intervalo mínimo entre batidas (10 minutos)

- **Banco de Horas**: Cálculo automático de saldo de horas1. **Clone o repositório**

- **Batidas Flexíveis**: Tratamento inteligente de 1 a 5+ batidas por dia```bash

git clone <seu-repo>

## 🐳 Início Rápidocd sistema_batida

```

### Pré-requisitos

- Docker Desktop instalado2. **Inicie os containers**

- Git```bash

docker-compose up --build

### Instalação (Zero Configuração!)```



```bash**Pronto!** 🎉 O sistema está funcionando com:

# 1. Clone o repositório- ✅ Banco de dados criado automaticamente

git clone <seu-repo>- ✅ Migrações aplicadas

cd ponto_batida- ✅ Usuários de teste criados

- ✅ Dados de exemplo populados

# 2. Inicie os containers

docker-compose up --build3. **Acesse as aplicações**

```- Frontend: http://localhost:3007

- Backend API: http://localhost:8007

**Pronto!** 🎉 O sistema estará disponível em:- Admin Django: http://localhost:8007/admin

- **Frontend**: http://localhost:3007

- **Backend API**: http://localhost:8007> **Nota:** Na primeira execução, o backend aguarda o PostgreSQL ficar pronto, aplica as migrações e popula os dados automaticamente. Isso pode levar ~30 segundos.

- **Banco de Dados**: localhost:5433

### Comandos Úteis

## 👤 Usuários de Teste

**Parar os containers:**

| Usuário | Senha | Perfil | Descrição |```bash

|---------|--------|--------|-----------|docker-compose down

| `admin` | `admin123` | Admin | Acesso completo ao sistema |```

| `gestor1` | `admin123` | Gestor | Gerencia Equipe de Desenvolvimento |

| `func1` | `admin123` | Funcionário | Desenvolvedor Frontend |**Ver logs:**

| `func2` | `admin123` | Funcionário | Desenvolvedor Backend |```bash

docker-compose logs -f backend

## 🎯 Principais Diferenciaisdocker-compose logs -f frontend

```

### 📱 Interface Mobile-First

- Design responsivo otimizado para celulares**Acessar o container do backend:**

- Touch-friendly com botões grandes```bash

- Layout adaptativo para diferentes telasdocker exec -it batida_backend sh

```

### 🗺️ Geolocalização Avançada

- Mapa interativo na interface de ponto**Recriar banco de dados do zero:**

- Precisão de até 1 metro```bash

- Integração com OpenStreetMapdocker-compose down -v  # Remove volumes e containers

- Endereços automáticos via Nominatimdocker-compose up --build  # Recria tudo automaticamente

```

### 📊 Dashboard Inteligente

- Estatísticas em tempo real**Rodar comandos manualmente (se necessário):**

- Métricas de usuários, cargos e equipes```bash

- Interface unificada de cadastrosdocker exec batida_backend python manage.py migrate

- Busca e filtros avançadosdocker exec batida_backend python manage.py seed_cargos

docker exec batida_backend python manage.py seed_data

### 🔧 Sistema Robusto```

- Tratamento de erros abrangente

- Logs detalhados para debugging## 🎨 Design

- Validações de backend e frontend

- API RESTful bem documentada**Paleta de Cores:**

- Verde escuro: `#064E3B`

## 📚 Documentação Completa- Verde médio: `#047857`

- Verde claro: `#10B981`

Toda a documentação técnica está organizada na pasta `docs/`:- Cinza: `#6B7280`

- Branco/Fundo: `#FFFFFF` / `#F9FAFB`

- 📖 [**Guia de Início Rápido**](docs/GUIA_INICIO_RAPIDO.md) - Como usar o sistema passo a passo

- 🏗️ [**Arquitetura**](docs/ARQUITETURA.md) - Documentação técnica detalhada## 📱 Telas Principais

- 🛠️ [**Comandos Úteis**](docs/COMANDOS_UTEIS.md) - Docker, Django, debugging e mais

- 📊 [**Relatório de Testes**](docs/RELATORIO_TESTES.md) - Status de todos os endpoints da API1. **Login** - Autenticação com opção "Lembrar usuário"

2. **Dashboard** - Saldo de horas e atalhos rápidos

## 🚀 Atualizações Recentes3. **Bater Ponto** - Interface grande com histórico do dia

4. **Espelho de Ponto** - Visualização mensal de batidas

### ✨ V2.0 - Sistema de Gestão Completo5. **Gestão de Equipe** - Dashboard para gestores

- ✅ Interface unificada de cadastros (usuários, cargos, equipes)

- ✅ Dashboard com estatísticas em tempo real## 🔌 API Endpoints

- ✅ Sistema CRUD completo com modais

- ✅ Busca e filtros avançados### Autenticação

- `POST /api/auth/login/` - Login

### 🗺️ V2.1 - Geolocalização e Mapas- `POST /api/auth/refresh/` - Refresh token

- ✅ Precisão de coordenadas aumentada (18 dígitos, 15 decimais)- `POST /api/auth/logout/` - Logout

- ✅ Mapa interativo na interface de ponto

- ✅ Visualização em tempo real da localização### Usuários

- ✅ Toggle para ativar/desativar geolocalização- `GET /api/usuarios/` - Listar usuários

- `POST /api/usuarios/` - Criar usuário

## 🤝 Contribuindo- `GET /api/usuarios/{id}/` - Detalhes do usuário

- `POST /api/usuarios/{id}/alterar-senha/` - Alterar senha

1. Fork o projeto

2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)### Pontos

3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)- `POST /api/pontos/bater/` - Registrar ponto

4. Push para a branch (`git push origin feature/AmazingFeature`)- `GET /api/pontos/hoje/` - Batidas de hoje

5. Abra um Pull Request- `GET /api/pontos/historico/` - Histórico (filtro mês/ano)

- `PUT /api/pontos/{id}/editar/` - Editar ponto (gestor)

## 📝 Licença

### Banco de Horas

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.- `GET /api/banco-horas/saldo/` - Saldo atual

- `GET /api/banco-horas/historico/` - Detalhamento mensal

---

### Equipes

⭐ **Deixe uma estrela se este projeto foi útil para você!**- `GET /api/equipes/minha-equipe/` - Equipe do gestor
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
