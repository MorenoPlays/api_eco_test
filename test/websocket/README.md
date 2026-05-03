# 🧪 Testes WebSocket - ECO API

> Testadores interativos para validar os módulos de notificações e mensagens em tempo real

## 📁 Estrutura

```
test/websocket/
├── test-notifications.js        # Testador Node.js/Browser para notificações
├── test-notifications.html      # Interface gráfica para testar notificações
├── test-messaging.js            # Testador Node.js/Browser para mensagens
├── test-messaging.html          # Interface gráfica para testar mensagens
└── README.md                    # Este arquivo
```

---

## 🔔 Testador de Notificações

### Via Browser (Recomendado)

1. **Abra o arquivo HTML:**
   ```bash
   # Abra no seu navegador
   open test-notifications.html
   # ou no VS Code
   code test-notifications.html
   ```

2. **Faça login e obtenha um token JWT:**
   ```bash
   curl -X POST http://localhost:3000/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"seu@email.com","password":"sua-senha"}'
   ```

3. **Cole o token JWT na interface**

4. **Clique em "Conectar"** e comece a testar!

### Via Node.js (Modo Full)

```bash
# Instalar dependências (se não tiver)
npm install socket.io-client

# Executar teste completo
node test-notifications.js <seu-token-jwt>

# Exemplos:
node test-notifications.js eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Output esperado:**
```
[10:30:45] 🚀 Testador WebSocket iniciado no ambiente: node
[10:30:45] 📡 Inicializando Socket.io client...

1️⃣ Conectando ao servidor...
[10:30:46] ✅ Conectado ao servidor WebSocket de notificações
[10:30:46] 🆔 Socket ID: abc123def456

2️⃣ Solicitando lista de notificações...
[10:30:46] 📤 Enviando: getNotifications (page=1, limit=10)
[10:30:47] 📥 Resposta recebida: {...}

... mais eventos ...
```

### Via Node.js (Modo Interativo)

```bash
node test-notifications.js <seu-token-jwt> interactive

# Comandos disponíveis:
# - getNotifications
# - markAllAsRead
# - disconnect
```

---

## 💬 Testador de Mensagens

### Via Browser (Recomendado)

1. **Abra o arquivo HTML:**
   ```bash
   open test-messaging.html
   ```

2. **Cole seu token JWT**

3. **Clique em "Conectar"** e comece a testar!

### Via Node.js (Modo Full)

```bash
node test-messaging.js <seu-token-jwt>

# Exemplos:
node test-messaging.js eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Via Node.js (Modo Interativo)

```bash
node test-messaging.js <seu-token-jwt> interactive

# Comandos disponíveis:
# - getOnline               # Obter usuários online
# - sendMsg                 # Enviar mensagem
# - typing                  # Simular digitação
# - disconnect              # Desconectar
```

---

## 🔧 Recursos da Interface Gráfica

### 📊 Painel de Configuração
- **Status da Conexão** - Indicador visual em tempo real
- **Token JWT** - Cole seu token de autenticação
- **URL do Servidor** - Configurável (default: http://localhost:3000)
- **Botões de Controle** - Conectar/Desconectar

### 📋 Painel de Controles
- **Parâmetros de Paginação** - Page e Limit para listagens
- **Comandos Rápidos** - Botões para ações comuns
- **Filtros** - IDs de notificações/mensagens para testes granulares

### 📢 Visualizador de Logs
- **Logs em tempo real** - Todos os eventos e respostas
- **Cores por tipo** - Info, Success, Error, Warning, Events
- **Timestamps** - Hora exata de cada evento
- **Dados JSON** - Formatados e indentados
- **Botão Limpar** - Remove histórico de logs

---

## 📝 Exemplos de Uso

### Testando Notificações

#### 1. Teste Básico (Browser)

```javascript
// A interface cuida de tudo, bem intuitiva!
// 1. Cole o token
// 2. Clique em "Conectar"
// 3. Clique em "Get Notifications"
// 4. Veja os logs aparecerem em tempo real
```

#### 2. Teste com Node.js

```bash
# Teste completo (executa todos os cenários)
node test-notifications.js $JWT_TOKEN full

# Teste interativo (você controla)
node test-notifications.js $JWT_TOKEN interactive
```

#### 3. Teste Customizado (Node.js)

```javascript
// Em test-notifications.js, customize a função runFullTest():
async function runFullTest(token) {
  const tester = new NotificationsWebSocketTest(token);
  
  try {
    await tester.initSocket();
    
    // Seus testes aqui:
    tester.getNotifications(1, 50);
    await tester.sleep(1000);
    
    tester.markAsRead('notification-id-123');
    await tester.sleep(1000);
    
    tester.markAllAsRead();
    await tester.sleep(1000);
    
    tester.disconnect();
  } catch (error) {
    console.error('Erro:', error);
  }
}
```

### Testando Mensagens

#### 1. Teste Básico (Browser)

```javascript
// Mesmo modelo que notificações
// 1. Cole o token
// 2. Clique em "Conectar"
// 3. Cole o UUID de um usuário
// 4. Clique em "Send Message"
// 5. Veja a resposta nos logs
```

#### 2. Cenário: Enviar Mensagem e Listar Usuários Online

```bash
# Node.js interativo
node test-messaging.js $JWT_TOKEN interactive

# Depois no prompt:
# > getOnline
# > sendMsg user-uuid-123 Olá pessoal!
# > disconnect
```

---

## 🛠️ Obter Token JWT

### Opção 1: Via cURL

```bash
# Fazer login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "SenhaSegura123!"
  }' | jq '.accessToken'

# Resultado:
# "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Opção 2: Via REST Client (VS Code)

Crie `test-requests.http`:

```http
### Login
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "SenhaSegura123!"
}
```

Clique em "Send Request" e copie o `accessToken`

### Opção 3: Via Insomnia/Postman

1. Crie uma requisição `POST` para `http://localhost:3000/auth/login`
2. Body (JSON):
   ```json
   {
     "email": "usuario@example.com",
     "password": "SenhaSegura123!"
   }
   ```
3. Copie o valor de `accessToken`

---

## 🧪 Matriz de Testes

### ✅ Notificações - Cenários Cobertos

| Cenário | Browser | Node.js | Status |
|---------|---------|---------|--------|
| Conectar ao WebSocket | ✅ | ✅ | OK |
| Listar notificações | ✅ | ✅ | OK |
| Obter notificações não lidas | ✅ | ✅ | OK |
| Marcar como lida | ✅ | ✅ | OK |
| Marcar todas como lidas | ✅ | ✅ | OK |
| Deletar notificação | ✅ | ✅ | OK |
| Filtrar por tipo | ✅ | ✅ | OK |
| Receber eventos em tempo real | ✅ | ✅ | OK |

### ✅ Mensagens - Cenários Cobertos

| Cenário | Browser | Node.js | Status |
|---------|---------|---------|--------|
| Conectar ao WebSocket | ✅ | ✅ | OK |
| Enviar mensagem | ✅ | ✅ | OK |
| Obter usuários online | ✅ | ✅ | OK |
| Indicador de digitação | ✅ | ✅ | OK |
| Receber mensagens | ✅ | ✅ | OK |
| Escutar eventos online/offline | ✅ | ✅ | OK |

---

## 🔐 Segurança

### ✅ O que está protegido

- **Autenticação JWT** - Todos os eventos requerem token válido
- **Validação de Token** - Verificado na conexão e em cada evento
- **Permissões** - Usuários só veem suas próprias notificações/mensagens
- **Conexão HTTPS** - Use em produção

### ⚠️ Para Testes em Desenvolvimento

```bash
# Desabilitar verificação SSL (APENAS para testes!)
export NODE_TLS_REJECT_UNAUTHORIZED=0
node test-notifications.js $JWT_TOKEN
```

---

## 🐛 Troubleshooting

### Erro: "Socket.io not found"

**Solução (Browser):**
```html
<!-- Verificar que está incluído no HTML -->
<script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script>
```

**Solução (Node.js):**
```bash
npm install socket.io-client
```

### Erro: "Unauthorized" ou "Invalid token"

- ✅ Verificar que o token foi copiado completamente
- ✅ Verificar que o servidor está rodando
- ✅ Gerar um novo token e tentar novamente

### Erro: "Connection timeout"

- ✅ Verificar que o servidor está rodando em `http://localhost:3000`
- ✅ Verificar que não há firewall bloqueando
- ✅ Verificar URL no campo "URL do Servidor"

### Erro: "CORS error"

- ✅ Verificar que o servidor permite WebSocket
- ✅ Verificar headers do servidor
- ✅ Tentar usar Node.js em vez de browser

### ❌ Erro: "Erro de conexão" (Erro Mais Comum)

**Causa**: Namespaces WebSocket incorretos na URL

**Solução**: Use os namespaces corretos:

```javascript
// ✅ CORRETO - notificações
socket = io('http://localhost:3000/notifications', {
  auth: { token: 'seu-token' }
});

// ✅ CORRETO - mensagens
socket = io('http://localhost:3000/messaging', {
  auth: { token: 'seu-token' }
});

// ❌ ERRADO - não use /websocket/
socket = io('http://localhost:3000/websocket/notifications', { ... })
socket = io('http://localhost:3000/websocket/messaging', { ... })
```

**Verifique também**:
- ✅ Token JWT está sendo passado em `auth.token`
- ✅ Servidor está rodando em `http://localhost:3000`
- ✅ Nenhum firewall está bloqueando a porta 3000
- ✅ DevTools (F12) mostra conexão estabelecida

**Debug**:
```javascript
// Abra o console (F12) e veja:
// ✅ "✅ Conectado ao servidor WebSocket de notificações"
// ❌ "❌ Erro de conexão" = namespace errado ou token inválido
```

---

## 📚 Arquivos de Documentação Relacionados

- [NOTIFICATIONS_USAGE.md](../../NOTIFICATIONS_USAGE.md) - Endpoints REST
- [MESSAGING_USAGE.md](../../MESSAGING_USAGE.md) - Endpoints REST
- [API_DOCUMENTATION.md](../../API_DOCUMENTATION.md) - Documentação completa
- [NOTIFICATIONS_NEXT_STEPS.md](../../NOTIFICATIONS_NEXT_STEPS.md) - Integração

---

## 👨‍💻 Desenvolvido Por

**Emanuel** - Módulos de Notificações e Mensagens  
Documentação: 19 de março de 2026

---

## 📝 Licença

Parte do projeto ECO Backend - Uso interno
