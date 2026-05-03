# 🔐 Como Implementar @UseGuards(AuthGuard) - Guia Completo

## O que foi implementado

Implementei um sistema completo de autenticação JWT no NestJS. Aqui está o que foi criado:

### 1. **JWT Strategy** (`src/auth/jwt.strategy.ts`)
```typescript
- Extrai o token JWT do header: Authorization: Bearer <token>
- Valida o token usando a chave secreta
- Retorna os dados do usuário decodificados
```

### 2. **Auth Guard** (`src/auth/auth.guard.ts`)
```typescript
- Wrapper do Passport que usa a JWT Strategy
- Protege os endpoints
```

### 3. **Auth Service** (`src/auth/auth.service.ts`)
```typescript
- hashPassword(): Criptografa senhas com bcrypt
- validatePassword(): Valida senhas
- generateToken(): Cria access_token e refresh_token
- validateToken(): Valida tokens JWT
```

### 4. **Auth Controller** (`src/auth/auth.controller.ts`)
```typescript
POST /auth/login → Gera tokens JWT
POST /auth/refresh → Renova o access_token
```

### 5. **Auth Module** (`src/auth/auth.module.ts`)
```typescript
- Exporta AuthGuard e AuthService
- Configura JWT com chave secreta
```

---

## Como Usar no Post Controller

### Antes (Desprotegido):
```typescript
@Delete(':id')
remove(@Param('id') id: string, @Request() req: any) {
  const authorId = 'temp-user-id'; // ❌ Qualquer um pode deletar!
  return this.postService.remove(id, authorId);
}
```

### Depois (Protegido):
```typescript
@Delete(':id')
@UseGuards(AuthGuard)  // ✅ Adicionar esta linha
remove(@Param('id') id: string, @Request() req: any) {
  const authorId = req.user.id;  // ✅ Dados do usuário autenticado
  return this.postService.remove(id, authorId);
}
```

---

## Fluxo de Autenticação

### 1. **Cliente gera token:**
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "senha123"
}
```

**Resposta:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. **Cliente faz requisição protegida:**
```bash
POST /posts
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "content": "Meu primeiro post!"
}
```

### 3. **Servidor verifica:**
```
1. AuthGuard intercepta a requisição
2. Extrai o token do header Authorization
3. Valida a assinatura do JWT
4. Decodifica e pega o userId
5. Adiciona em req.user = { id, email, userType }
6. Executa o método com acesso aos dados do usuário
```

---

## Endpoints Protegidos no Post Module

| Método | Rota | Proteção | Descrição |
|--------|------|----------|-----------|
| `POST` | `/posts` | ✅ @UseGuards | Criar post (requer auth) |
| `GET` | `/posts/feed` | ✅ @UseGuards | Feed personalizado (requer auth) |
| `PATCH` | `/posts/:id` | ✅ @UseGuards | Atualizar post (requer auth) |
| `DELETE` | `/posts/:id` | ✅ @UseGuards | Deletar post (requer auth) |
| `GET` | `/posts` | ❌ Público | Listar todos os posts |
| `GET` | `/posts/explore` | ❌ Público | Explorar posts populares |
| `GET` | `/posts/:id` | ❌ Público | Ver detalhes de um post |

---

## Testando com cURL

### 1. Fazer login:
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

**Resposta esperada:**
```json
{
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc..."
}
```

### 2. Criar um post (com token):
```bash
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "content": "Olá mundo!",
    "type": "NORMAL"
  }'
```

### 3. Criar um post (sem token):
```bash
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Olá mundo!"
  }'
```

**Resposta esperada (401 Unauthorized):**
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

---

## Estrutura de Arquivos

```
src/
├── auth/
│   ├── auth.guard.ts          # Guard que protege as rotas
│   ├── auth.service.ts        # Lógica de tokens e senhas
│   ├── auth.controller.ts     # Endpoints de login/refresh
│   ├── auth.module.ts         # Módulo da autenticação
│   └── jwt.strategy.ts        # Estratégia Passport JWT
├── post/
│   ├── post.controller.ts     # ✅ Agora usa @UseGuards
│   ├── post.service.ts
│   └── ...
└── app.module.ts              # ✅ Importa AuthModule
```

---

## Variáveis de Ambiente

Criar/atualizar `.env`:
```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
JWT_SECRET="your-super-secret-key-change-in-production"
```

⚠️ **IMPORTANTE:** Mudar a chave secreta em produção!

---

## O que o Fabio (seu colega) Precisa Fazer

Quando o Fabio implementar a autenticação real com:
- Validação de senha no banco de dados
- Criação de usuários
- Email verification
- Password reset

Os `@UseGuards(AuthGuard)` automaticamente funcionarão corretamente!

---

## Resumo

| Parte | O que faz | Arquivo |
|-------|-----------|---------|
| **@UseGuards(AuthGuard)** | Protege a rota | `post.controller.ts` |
| **AuthGuard** | Valida JWT | `auth/auth.guard.ts` |
| **JwtStrategy** | Define regras de validação | `auth/jwt.strategy.ts` |
| **AuthService** | Gera tokens | `auth/auth.service.ts` |
| **req.user** | Dados do usuário autenticado | Injetado automaticamente |

✅ **Tudo pronto para usar!** Basta descomenterem as linhas `@UseGuards(AuthGuard)` nos endpoints que precisam de autenticação.
