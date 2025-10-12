# 🏗️ Arquitetura do Sistema de Ponto Eletrônico

## 📊 Visão Geral

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                            │
│              React + Vite + Tailwind CSS                    │
│                React Leaflet + OpenStreetMap                │
│                    Porta: 3007                              │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Login   │  │Dashboard │  │  Ponto   │  │ Espelho  │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │Cadastros │  │ Usuários │  │ Cargos   │  │ Equipes  │  │
│  │(Central) │  │(Gerenc.) │  │(Gerenc.) │  │(Gerenc.) │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────┐     │
│  │          Context API (AuthContext)               │     │
│  └──────────────────────────────────────────────────┘     │
│                                                             │
│  ┌──────────────────────────────────────────────────┐     │
│  │   Services (API calls com Axios) + Geolocation   │     │
│  │   - usuariosService  - cargosService             │     │
│  │   - equipesService   - pontosService             │     │
│  │   - getCurrentPosition + Nominatim Geocoding     │     │
│  └──────────────────────────────────────────────────┘     │
│                                                             │
│  ┌──────────────────────────────────────────────────┐     │
│  │         Components (Reutilizáveis)               │     │
│  │   - Layout        - MapComponent                 │     │
│  │   - Modals        - Forms                        │     │
│  └──────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP/REST API
                            │ JWT Authentication
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                         BACKEND                             │
│              Django 5.0 + Django REST Framework             │
│                    Porta: 8007                              │
│                                                             │
│  ┌─────────────────────────────────────────────────┐      │
│  │                 API Endpoints                    │      │
│  │  - /api/auth/login/                             │      │
│  │  - /api/auth/refresh/                           │      │
│  │  - /api/usuarios/                               │      │
│  │  - /api/pontos/                                 │      │
│  │  - /api/banco-horas/                            │      │
│  │  - /api/equipes/                                │      │
│  └─────────────────────────────────────────────────┘      │
│                                                             │
│  ┌─────────────────────────────────────────────────┐      │
│  │              ViewSets & Serializers              │      │
│  │  - UsuarioViewSet                               │      │
│  │  - PontoViewSet                                 │      │
│  │  - BancoHorasViewSet                            │      │
│  │  - EquipeViewSet                                │      │
│  │  - SolicitacaoAbonoViewSet                      │      │
│  └─────────────────────────────────────────────────┘      │
│                                                             │
│  ┌─────────────────────────────────────────────────┐      │
│  │                Business Logic                    │      │
│  │  - Signals (cálculo automático de horas)        │      │
│  │  - Validações customizadas                      │      │
│  │  - Permissões por perfil                        │      │
│  └─────────────────────────────────────────────────┘      │
│                                                             │
│  ┌─────────────────────────────────────────────────┐      │
│  │                 Models (ORM)                     │      │
│  │  - Usuario (AbstractUser customizado)           │      │
│  │  - Equipe                                       │      │
│  │  - Ponto                                        │      │
│  │  - BancoHoras                                   │      │
│  │  - SolicitacaoAbono                             │      │
│  └─────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ SQL
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      DATABASE                               │
│                   PostgreSQL 15                             │
│                    Porta: 5433                              │
│                                                             │
│  Tables:                                                    │
│  - usuarios_usuario                                         │
│  - equipes_equipe                                           │
│  - pontos_ponto                                             │
│  - pontos_solicitacaoabono                                  │
│  - banco_horas_bancohoras                                   │
└─────────────────────────────────────────────────────────────┘

## 🆕 Funcionalidades Implementadas (V2.0+)

### 📊 Sistema de Gestão Unificado

#### Central de Cadastros (`pages/Cadastros.jsx`)
- **Dashboard Principal**: Interface centralizada com estatísticas em tempo real
- **Cards de Métricas**: Total de usuários, cargos, equipes e últimas atualizações
- **Navegação Rápida**: Acesso direto às interfaces de gerenciamento
- **Carregamento Assíncrono**: Dados carregados independentemente com tratamento de erro

#### Interfaces de Gerenciamento
- **GerenciarUsuarios.jsx**: CRUD completo de usuários com filtros e busca
- **GerenciarCargos.jsx**: Gestão de cargos hierárquicos 
- **GerenciarEquipes.jsx**: Administração de equipes e membros
- **Modais Unificados**: Create/Edit em interfaces modais responsivas

### 🗺️ Sistema de Geolocalização

#### Precisão Aprimorada
- **Coordenadas**: Precisão de 18 dígitos (15 decimais) ~1 metro
- **Campos de Banco**: `DecimalField(max_digits=18, decimal_places=15)`
- **Validação**: Frontend e backend sincronizados

#### Interface de Mapa (`components/MapComponent.jsx`)
- **React Leaflet**: Integração com OpenStreetMap
- **Mapa Interativo**: Zoom, pan, markers customizados
- **Popup Informativo**: Endereço + coordenadas precisas
- **Responsivo**: Adapta-se a diferentes telas

#### Geocodificação Inteligente
- **Nominatim API**: Geocodificação reversa gratuita
- **Endereços Legíveis**: Rua, número, bairro, cidade
- **Fallback**: Coordenadas quando endereço indisponível
- **Cache**: Evita chamadas desnecessárias

### 🎯 Melhorias na Interface

#### Layout Responsivo (`pages/BaterPonto.jsx`)
- **Grid Adaptativo**: 1 coluna (mobile) / 2 colunas (desktop)
- **Painel de Mapa**: Exibido apenas quando localização ativada
- **Toggle Inteligente**: Ativa/desativa geolocalização + mapa
- **Estados Sincronizados**: Coordenadas, endereço e mapa em sincronia
```

## 🗂️ Estrutura de Diretórios

### Backend
```
backend/
├── core/                       # Configurações Django
│   ├── settings.py            # Configurações principais
│   ├── urls.py                # URLs raiz
│   ├── wsgi.py               # WSGI config
│   └── asgi.py               # ASGI config
│
├── apps/
│   ├── usuarios/              # App de usuários
│   │   ├── models.py          # Model Usuario (AbstractUser)
│   │   ├── serializers.py     # Serializers de usuário
│   │   ├── views.py           # ViewSets
│   │   ├── urls.py            # URLs do app
│   │   ├── admin.py           # Admin customizado
│   │   └── management/        # Comandos customizados
│   │       └── commands/
│   │           └── seed_data.py  # Popula dados de teste
│   │
│   ├── equipes/               # App de equipes
│   │   ├── models.py          # Model Equipe
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── admin.py
│   │
│   ├── pontos/                # App de pontos
│   │   ├── models.py          # Models Ponto e SolicitacaoAbono
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── admin.py
│   │   └── signals.py         # Signals para cálculo automático
│   │
│   └── banco_horas/           # App de banco de horas
│       ├── models.py          # Model BancoHoras
│       ├── serializers.py
│       ├── views.py
│       ├── urls.py
│       └── admin.py
│
├── entrypoint.sh              # Script de inicialização automática
├── manage.py
├── requirements.txt
└── Dockerfile
```

### Frontend
```
frontend/
├── src/
│   ├── components/            # Componentes reutilizáveis
│   │   └── Layout.jsx         # Layout principal com navegação
│   │
│   ├── contexts/              # Context API
│   │   └── AuthContext.jsx    # Contexto de autenticação
│   │
│   ├── pages/                 # Páginas principais
│   │   ├── Login.jsx          # Tela de login
│   │   ├── Dashboard.jsx      # Dashboard funcionário
│   │   ├── BaterPonto.jsx     # Tela de batida de ponto (c/ geolocalização)
│   │   ├── EspelhoPonto.jsx   # Espelho mensal
│   │   ├── GestorDashboard.jsx # Dashboard gestor
│   │   └── CadastroUsuario.jsx # Cadastro de usuários (admin)
│   │
│   ├── services/              # Serviços de API
│   │   └── api.js             # Axios config + services
│   │
│   ├── App.jsx                # Componente raiz + rotas
│   ├── main.jsx               # Entry point
│   └── index.css              # Tailwind imports
│
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── Dockerfile
```

## 🔄 Fluxo de Dados

### 1. Autenticação (Login)
```
[Frontend]
  └─> Login.jsx
      └─> authService.login(username, password)
          └─> POST /api/auth/login/
              │
[Backend]  │
  ┌────────┘
  └─> TokenObtainPairView (JWT)
      └─> Valida credenciais
          └─> Retorna { access, refresh }
              │
[Frontend]  │
  ┌────────┘
  └─> Salva tokens no localStorage
      └─> Carrega dados do usuário
          └─> Redireciona para Dashboard
```

### 2. Bater Ponto (com Geolocalização Opcional)
```
[Frontend]
  └─> BaterPonto.jsx
      ├─> Usuário ativa/desativa toggle de localização
      ├─> Se ATIVADO:
      │   ├─> navigator.geolocation.getCurrentPosition()
      │   ├─> Captura latitude e longitude
      │   ├─> Geocodificação reversa (OpenStreetMap Nominatim)
      │   │   └─> https://nominatim.openstreetmap.org/reverse
      │   └─> Converte coordenadas → endereço legível
      │
      └─> pontosService.baterPonto({ latitude, longitude, endereco })
          └─> POST /api/pontos/bater/
              │
[Backend]  │
  ┌────────┘
  └─> PontoViewSet.bater()
      ├─> Valida intervalo de 10min
      ├─> Determina tipo de batida (sequência)
      ├─> Cria registro Ponto (salva lat, lng, endereco)
      └─> Dispara Signal
          │
          └─> atualizar_banco_horas()
              ├─> Busca todas batidas do dia
              ├─> Calcula horas trabalhadas
              ├─> Atualiza/Cria BancoHoras
              └─> Recalcula saldo acumulado
                  │
[Frontend]  │
  ┌────────┘
  └─> Atualiza lista de batidas
      └─> Exibe mensagem de sucesso
```

### 3. Visualização de Equipe (Gestor)
```
[Frontend]
  └─> GestorDashboard.jsx
      ├─> equipesService.getMinhaEquipe()
      │   └─> GET /api/equipes/minha-equipe/
      │
      └─> equipesService.getPontosEquipe(id, { data })
          └─> GET /api/equipes/{id}/pontos/?data=YYYY-MM-DD
              │
[Backend]  │
  ┌────────┘
  └─> EquipeViewSet.pontos()
      ├─> Valida permissão (gestor da equipe)
      ├─> Filtra pontos por equipe e data
      └─> Retorna lista de pontos
          │
[Frontend]  │
  ┌────────┘
  └─> Agrupa pontos por usuário
      ├─> Calcula horas trabalhadas
      ├─> Determina status (trabalhando, completo, etc)
      └─> Renderiza cards de funcionários
```

## 🔐 Sistema de Permissões

### Matriz de Permissões

| Recurso | Admin | Gestor | Funcionário |
|---------|-------|--------|-------------|
| Ver todos usuários | ✅ | ❌ | ❌ |
| Ver equipe | ✅ | ✅ (própria) | ✅ (própria) |
| **Criar usuários (UI)** | ✅ | ❌ | ❌ |
| Editar pontos | ✅ | ✅ (equipe) | ❌ |
| Ver pontos | ✅ (todos) | ✅ (equipe) | ✅ (próprios) |
| **Bater ponto (c/ localização)** | ✅ | ✅ | ✅ |
| Aprovar abonos | ✅ | ✅ (equipe) | ❌ |
| Ver banco de horas | ✅ (todos) | ✅ (equipe) | ✅ (próprio) |

### Implementação
```python
# Em cada ViewSet
def get_queryset(self):
    user = self.request.user

    if user.is_admin():
        return Model.objects.all()
    elif user.is_gestor():
        return Model.objects.filter(usuario__equipe__gestor=user)
    else:
        return Model.objects.filter(usuario=user)
```

## 📡 API Endpoints Completos

### Autenticação
- `POST /api/auth/login/` - Login (retorna JWT)
- `POST /api/auth/refresh/` - Refresh token

### Usuários
- `GET /api/usuarios/` - Listar usuários
- `POST /api/usuarios/` - Criar usuário (admin)
- `GET /api/usuarios/me/` - Dados do usuário logado
- `GET /api/usuarios/{id}/` - Detalhes de usuário
- `PUT /api/usuarios/{id}/` - Editar usuário
- `POST /api/usuarios/{id}/alterar-senha/` - Alterar senha

### Pontos
- `POST /api/pontos/bater/` - Registrar ponto (com localização opcional)
  - Body (opcional): `{ latitude, longitude, endereco }`
- `GET /api/pontos/hoje/` - Batidas de hoje
- `GET /api/pontos/historico/?mes=1&ano=2025` - Histórico
- `PUT /api/pontos/{id}/editar/` - Editar ponto (gestor)

### Abonos
- `POST /api/pontos/abonos/` - Solicitar abono
- `GET /api/pontos/abonos/` - Listar abonos
- `POST /api/pontos/abonos/{id}/aprovar/` - Aprovar/rejeitar

### Banco de Horas
- `GET /api/banco-horas/saldo/` - Saldo atual
- `GET /api/banco-horas/historico/?mes=1&ano=2025` - Histórico

### Equipes
- `GET /api/equipes/` - Listar equipes
- `GET /api/equipes/minha-equipe/` - Equipe do gestor
- `GET /api/equipes/{id}/pontos/?data=2025-01-30` - Pontos da equipe

## ⚙️ Regras de Negócio Implementadas

### 1. Cálculo de Horas Trabalhadas

```python
def calcular_horas_trabalhadas(batidas):
    if len(batidas) == 1:
        return 0  # Desconsiderar

    elif len(batidas) == 2:
        return diferença_entre_elas

    elif len(batidas) == 3:
        return (batida2 - batida1) + tempo_desde_batida3

    else:  # 4+
        manha = batida2 - batida1
        tarde = batida4 - batida3
        extra = calcular_extras(batidas[4:])
        return manha + tarde + extra
```

### 2. Validações

- ✅ Intervalo mínimo de 10 minutos entre batidas
- ✅ Não permite ponto em data futura
- ✅ Máximo de 4 batidas por dia (padrão)
- ✅ **Localização opcional (latitude/longitude/endereco)**
  - Desativada por padrão no frontend
  - Toggle para ativar/desativar
  - Geocodificação reversa via OpenStreetMap Nominatim
  - Fallback para coordenadas se geocodificação falhar

### 3. Jornadas

- **Segunda a Sexta**: 8h trabalho + 1h almoço
- **Sábado**: 4h trabalho + 15min almoço
- **Domingo**: 0h (não trabalhado)

### 4. Auditoria

Todos os pontos editados registram:
- Quem editou (`editado_por`)
- Quando editou (`editado_em`)
- Justificativa obrigatória

## 🔄 Signals e Automações

### Signal: `atualizar_banco_horas`

**Trigger**: Após criar ou editar um `Ponto`

**Ações**:
1. Busca todas as batidas do dia
2. Calcula horas trabalhadas (regras de 1-4+ batidas)
3. Determina horas esperadas (dia da semana)
4. Cria ou atualiza `BancoHoras` do dia
5. Calcula saldo do dia
6. Recalcula saldo acumulado

## 🎨 Design System (Frontend)

### Cores
```javascript
colors: {
  primary: {
    50: '#f0fdf4',
    500: '#10B981',  // Verde claro
    700: '#047857',  // Verde médio
    900: '#064E3B',  // Verde escuro
  }
}
```

### Componentes Principais
- **Layout**: Header + Content + Bottom Navigation
- **Cards**: Bordas arredondadas, sombras suaves
- **Botões**: Gradientes, transições suaves
- **Inputs**: Focus ring em verde primário

### Responsividade
- **Mobile**: Bottom navigation, cards full-width
- **Tablet**: Grid de 2 colunas
- **Desktop**: Grid de 3+ colunas, sidebar

## 🔒 Segurança

### JWT
- Access token: 15 minutos
- Refresh token: 7 dias
- Rotação automática de refresh
- Blacklist após rotação

### CORS
- Desenvolvimento: `CORS_ALLOW_ALL_ORIGINS = True`
- Produção: Lista específica de origens

### Validações
- Rate limiting (planejado)
- Validação de IP (planejado)
- **Geolocalização (✅ implementado, opcional)**
  - Browser Geolocation API
  - Geocodificação reversa via OpenStreetMap
  - Persistência de preferência (localStorage)

---

**Arquitetura v1.3**
Última atualização: 12/10/2025 17:45

## 🚀 Inicialização Automática (v1.3)

### Script de Entrypoint (`entrypoint.sh`)

O sistema agora possui um script de inicialização automática que executa na primeira vez que os containers sobem:

```bash
#!/bin/sh
# 1. Aguarda PostgreSQL ficar pronto (healthcheck)
# 2. Aplica migrações automaticamente
# 3. Coleta arquivos estáticos
# 4. Verifica se usuários existem
# 5. Se banco vazio: popula cargos + dados de teste
# 6. Inicia servidor Django
```

**Benefícios:**
- ✅ Zero configuração manual necessária
- ✅ `docker-compose up --build` e está pronto!
- ✅ Idempotente (não duplica dados em reinicializações)
- ✅ Credenciais exibidas nos logs para fácil acesso

**Fluxo de Inicialização:**
```
Container Inicia
    ↓
Aguarda PostgreSQL (healthcheck)
    ↓
Roda migrações
    ↓
Coleta estáticos
    ↓
Verifica usuários no banco
    ↓
┌──────────────────┬──────────────────┐
│ Banco Vazio      │ Banco Populado   │
│ (1ª execução)    │ (reinicializações)│
├──────────────────┼──────────────────┤
│ seed_cargos      │ Pula seeds       │
│ seed_data        │                  │
│ Exibe credenciais│                  │
└──────────────────┴──────────────────┘
    ↓
Inicia Django runserver
```

## 🆕 Funcionalidades Recentes (v1.2)

### 1. Geolocalização Opcional
- **Toggle Switch**: Ativar/desativar no frontend
- **Padrão**: Desativada (privacidade first)
- **Captura**: Latitude, longitude via Browser API
- **Geocodificação**: Converte coordenadas → endereço legível
- **API Externa**: OpenStreetMap Nominatim (gratuito)
- **Persistência**: localStorage mantém preferência
- **Modelo**: Campo `endereco` no modelo Ponto

### 2. Cadastro de Usuários (Interface Web)
- **Página**: `/cadastro-usuario` (exclusiva para ADMIN)
- **Acesso**: Botão no Dashboard (visível apenas para ADMIN)
- **Campos**: username, senha, nome, CPF, matrícula, email, tipo, equipe, jornada
- **Validações**: CPF com máscara automática, campos obrigatórios
- **API**: POST /api/usuarios/
- **Feedback**: Mensagens de sucesso/erro
- **UX**: Formulário responsivo com design system consistente

### 3. Sistema de Cargos Completo
- **App Cargos**: Novo módulo no backend
- **15 Cargos**: Hierarquia completa de desenvolvimento
  - Assistente de Desenvolvimento
  - Desenvolvedor Júnior I, II, III
  - Desenvolvedor Pleno I, II, III
  - Desenvolvedor Sênior I, II, III
  - Gestor, PO Júnior/Pleno/Sênior, Tech Leader
- **API**: GET /api/cargos/ (paginado, com total de usuários)
- **Integração**: Campo `cargo` no modelo Usuario
- **Admin**: Interface completa para gerenciamento
- **Seed**: Comando `seed_cargos` para popular cargos

## 🧪 Testes Realizados (30/09/2025)

### ✅ Endpoints Testados
- **POST /api/auth/login/** - Autenticação JWT ✅
- **GET /api/usuarios/me/** - Dados do usuário logado ✅
- **POST /api/pontos/bater/** - Registro de ponto ✅
- **GET /api/pontos/hoje/** - Batidas do dia ✅
- **GET /api/banco-horas/** - Saldo de horas ✅
- **GET /api/equipes/** - Listagem de equipes ✅
- **GET /api/cargos/** - Listagem de cargos ✅

### ✅ Funcionalidades Validadas
- Signal de cálculo automático de banco de horas
- Sequência automática de tipos de batida
- Permissões por perfil (ADMIN/GESTOR/FUNCIONARIO)
- Geolocalização opcional com geocodificação reversa
- Relacionamentos entre Usuario → Cargo → Equipe

### 📊 Dados de Teste
- 6 usuários cadastrados (1 admin, 1 gestor, 4 funcionários)
- 1 equipe com 5 membros
- 15 cargos ativos
- Histórico de pontos e banco de horas funcionando
