# 📚 Documentação da API - ECO Backend

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Autenticação](#autenticação)
3. [Estrutura de Resposta](#estrutura-de-resposta)
4. [Módulos e Endpoints](#módulos-e-endpoints)
5. [Notificações](#notificações)
6. [Mensagens](#mensagens)
7. [Enums](#enums)
8. [Erros](#erros)
9. [Paginação](#paginação)

---

## 🚀 Visão Geral

**ECO Backend** é uma API REST construída com NestJS para gerenciar uma plataforma social com recursos de:
- 👥 Autenticação e perfis de usuários
- 📱 Posts e comentários
- 📚 E-books e categorias
- 💳 Sistema de carteira e transações
- 📢 Publicidade e anúncios
- 🔐 Controle de autorização

**Base URL**: `http://localhost:3000`
**Versão**: 1.0
**Versão Node**: 18+
**Banco de Dados**: PostgreSQL

---

## 🔐 Autenticação

### Visão Geral
A API usa **JWT (JSON Web Tokens)** para autenticação. Todos os endpoints protegidos requerem um header `Authorization` com o token.

### Headers Obrigatórios para Endpoints Protegidos

```
Authorization: Bearer <seu_access_token>
```

### Tipos de Usuário

- `USER` - Usuário comum
- `TEACHER` - Professor
- `COMPANY` - Empresa/Anunciante

---

## 📦 Estrutura de Resposta

### Resposta com Sucesso

```json
{
  "id": "uuid",
  "email": "user@example.com",
  "userType": "USER",
  "status": "ACTIVE",
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T10:00:00Z"
}
```

### Resposta com Token

```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": 3600,
  "tokenType": "Bearer"
}
```

### Resposta com Paginação

```json
{
  "data": [...],
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10
}
```

---

## 👤 Módulo de Autenticação

### Endpoint: `POST /auth/register`

**Descrição**: Registrar um novo usuário e criar seu perfil

**Autenticação**: ❌ Não requerida

**Request**:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "displayName": "João Silva",
  "username": "joaosilva",
  "userType": "USER"
}
```

**Response** (201):
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "tokenType": "Bearer"
}
```

**Erros**:
- `400` - Email já em uso ou dados inválidos
- `422` - Validação falhou

---

### Endpoint: `POST /auth/login`

**Descrição**: Fazer login e obter tokens

**Autenticação**: ❌ Não requerida

**Request**:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response** (200):
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "tokenType": "Bearer"
}
```

**Erros**:
- `400` - Credenciais inválidas
- `404` - Usuário não encontrado

---

### Endpoint: `POST /auth/refresh-token`

**Descrição**: Renovar o access token usando refresh token

**Autenticação**: ❌ Não requerida

**Request**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response** (200):
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600
}
```

---

## 👨‍💼 Módulo de Usuários

### Endpoint: `GET /users`

**Descrição**: Listar todos os usuários com paginação

**Autenticação**: ❌ Não requerida

**Query Parameters**:
- `page` (default: 1) - Número da página
- `limit` (default: 10) - Itens por página

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "userType": "USER",
      "status": "ACTIVE",
      "profile": {
        "displayName": "João Silva",
        "username": "joaosilva",
        "bio": "Desenvolvedor"
      }
    }
  ],
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10
}
```

---

### Endpoint: `GET /users/:id`

**Descrição**: Obter perfil de um usuário específico

**Autenticação**: ❌ Não requerida

**Parameters**:
- `id` - UUID do usuário

**Response** (200):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "userType": "USER",
  "status": "ACTIVE",
  "createdAt": "2024-01-01T10:00:00Z",
  "profile": {
    "displayName": "João Silva",
    "username": "joaosilva",
    "bio": "Desenvolvedor"
  }
}
```

**Erros**:
- `404` - Usuário não encontrado

---

### Endpoint: `GET /users/me`

**Descrição**: Obter dados do usuário autenticado

**Autenticação**: ✅ Requerida (jwt)

**Response** (200):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "userType": "USER",
  "status": "ACTIVE",
  "profile": {
    "displayName": "João Silva",
    "username": "joaosilva"
  }
}
```

---

### Endpoint: `PATCH /users/me`

**Descrição**: Atualizar dados do usuário autenticado

**Autenticação**: ✅ Requerida (jwt)

**Request**:
```json
{
  "userType": "TEACHER",
  "profile": {
    "displayName": "João Silva",
    "username": "joaosilva",
    "bio": "Professor de Programação"
  }
}
```

**Response** (200):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "userType": "TEACHER",
  "status": "ACTIVE"
}
```

---

### Endpoint: `PATCH /users/:id`

**Descrição**: Atualizar dados de um usuário específico

**Autenticação**: ❌ Não requerida

**Parameters**:
- `id` - UUID do usuário

**Request**:
```json
{
  "userType": "USER",
  "status": "ACTIVE"
}
```

---

### Endpoint: `DELETE /users/:id`

**Descrição**: Deletar um usuário

**Autenticação**: ❌ Não requerida

**Response** (200): Sem corpo

---

## 📱 Módulo de Posts

### Endpoint: `POST /posts`

**Descrição**: Criar um novo post

**Autenticação**: ✅ Requerida (jwt)

**Request**:
```json
{
  "content": "Olá mundo! Este é meu primeiro post.",
  "type": "NORMAL",
  "status": "PUBLISHED"
}
```

**Response** (201):
```json
{
  "id": "uuid",
  "authorId": "uuid",
  "content": "Olá mundo! Este é meu primeiro post.",
  "type": "NORMAL",
  "status": "PUBLISHED",
  "createdAt": "2024-01-01T10:00:00Z",
  "author": {
    "id": "uuid",
    "email": "user@example.com",
    "profile": {
      "displayName": "João Silva",
      "username": "joaosilva"
    }
  }
}
```

---

### Endpoint: `GET /posts/feed`

**Descrição**: Obter feed do usuário autenticado com paginação

**Autenticação**: ✅ Requerida (jwt)

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 20)

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "content": "Post exemplo",
      "type": "NORMAL",
      "status": "PUBLISHED",
      "author": {
        "displayName": "João Silva",
        "username": "joaosilva"
      },
      "_count": {
        "likes": 10,
        "comments": 5
      }
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 20,
  "totalPages": 3
}
```

---

### Endpoint: `GET /posts/explore`

**Descrição**: Explorar posts populares

**Autenticação**: ❌ Não requerida

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 20)

**Response** (200):
```json
{
  "data": [...]
}
```

---

### Endpoint: `GET /posts`

**Descrição**: Listar todos os posts

**Autenticação**: ❌ Não requerida

**Response** (200):
```json
{
  "data": [...]
}
```

---

### Endpoint: `GET /posts/:id`

**Descrição**: Obter detalhes de um post específico

**Autenticação**: ❌ Não requerida

**Parameters**:
- `id` - UUID do post

**Response** (200):
```json
{
  "id": "uuid",
  "content": "Conteúdo do post",
  "type": "NORMAL",
  "status": "PUBLISHED",
  "author": {
    "displayName": "João Silva",
    "username": "joaosilva"
  },
  "comments": [
    {
      "id": "uuid",
      "text": "Ótimo post!",
      "author": {
        "displayName": "Maria Silva",
        "username": "mariasilva"
      }
    }
  ],
  "_count": {
    "likes": 10,
    "comments": 3
  }
}
```

---

### Endpoint: `PATCH /posts/:id`

**Descrição**: Atualizar um post

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID do post

**Request**:
```json
{
  "content": "Conteúdo atualizado",
  "status": "DRAFT"
}
```

**Response** (200):
```json
{
  "id": "uuid",
  "content": "Conteúdo atualizado",
  "status": "DRAFT"
}
```

---

### Endpoint: `DELETE /posts/:id`

**Descrição**: Deletar um post

**Autenticação**: ✅ Requerida (jwt)

**Response** (200): Sem corpo

---

## 💬 Módulo de Comentários

### Endpoint: `POST /posts/:id/comments`

**Descrição**: Criar um comentário em um post

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID do post

**Request**:
```json
{
  "text": "Ótimo post!"
}
```

**Response** (201):
```json
{
  "id": "uuid",
  "text": "Ótimo post!",
  "postId": "uuid",
  "authorId": "uuid",
  "author": {
    "displayName": "Maria Silva",
    "username": "mariasilva"
  },
  "createdAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `GET /posts/:id/comments`

**Descrição**: Listar comentários de um post

**Autenticação**: ❌ Não requerida

**Parameters**:
- `id` - UUID do post

**Response** (200):
```json
[
  {
    "id": "uuid",
    "text": "Ótimo post!",
    "author": {
      "displayName": "Maria Silva",
      "username": "mariasilva"
    },
    "createdAt": "2024-01-01T10:00:00Z"
  }
]
```

---

## ❤️ Módulo de Likes

### Endpoint: `POST /posts/:id/likes`

**Descrição**: Dar like em um post

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID do post

**Response** (201):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "postId": "uuid",
  "createdAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `DELETE /posts/:id/likes`

**Descrição**: Remover like de um post

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID do post

**Response** (200): Sem corpo

---

## 📕 Módulo de E-books

### Endpoint: `POST /ebooks`

**Descrição**: Criar um novo e-book

**Autenticação**: ✅ Requerida (jwt)

**Request**:
```json
{
  "title": "Guia do Node.js",
  "description": "Aprenda Node.js do zero",
  "content": "Conteúdo em PDF ou texto",
  "categoryId": "uuid",
  "status": "DRAFT"
}
```

**Response** (201):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "title": "Guia do Node.js",
  "description": "Aprenda Node.js do zero",
  "status": "DRAFT",
  "category": {
    "id": "uuid",
    "name": "Programação"
  },
  "createdAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `GET /ebooks`

**Descrição**: Listar e-books com filtros

**Autenticação**: ❌ Não requerida

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 10)
- `status` (opcional) - "DRAFT", "PUBLISHED", "UNPUBLISHED"
- `categoryId` (opcional)
- `search` (opcional) - Buscar por título

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Guia do Node.js",
      "description": "Aprenda Node.js do zero",
      "status": "PUBLISHED",
      "category": {
        "name": "Programação"
      },
      "author": {
        "displayName": "João Silva",
        "username": "joaosilva"
      }
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 10,
  "totalPages": 5
}
```

---

### Endpoint: `GET /ebooks/my-ebooks`

**Descrição**: Obter e-books do usuário autenticado

**Autenticação**: ✅ Requerida (jwt)

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 10)

**Response** (200):
```json
{
  "data": [...]
}
```

---

### Endpoint: `GET /ebooks/:id`

**Descrição**: Obter detalhes de um e-book

**Autenticação**: ❌ Não requerida

**Parameters**:
- `id` - UUID do e-book

**Response** (200):
```json
{
  "id": "uuid",
  "title": "Guia do Node.js",
  "description": "Aprenda Node.js do zero",
  "content": "...",
  "status": "PUBLISHED",
  "category": {
    "id": "uuid",
    "name": "Programação"
  },
  "author": {
    "displayName": "João Silva",
    "username": "joaosilva"
  }
}
```

---

### Endpoint: `PATCH /ebooks/:id`

**Descrição**: Atualizar um e-book

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID do e-book

**Request**:
```json
{
  "title": "Guia Completo do Node.js",
  "status": "PUBLISHED"
}
```

**Response** (200):
```json
{
  "id": "uuid",
  "title": "Guia Completo do Node.js",
  "status": "PUBLISHED"
}
```

---

### Endpoint: `DELETE /ebooks/:id`

**Descrição**: Deletar um e-book

**Autenticação**: ✅ Requerida (jwt)

**Response** (200): Sem corpo

---

## 📚 Módulo de Categorias

### Endpoint: `POST /categories`

**Descrição**: Criar uma nova categoria (admin)

**Autenticação**: ✅ Requerida (jwt)

**Request**:
```json
{
  "name": "Programação",
  "description": "Categorias de programação",
  "icon": "💻"
}
```

**Response** (201):
```json
{
  "id": "uuid",
  "name": "Programação",
  "slug": "programacao",
  "description": "Categorias de programação",
  "iconUrl": "💻",
  "createdAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `GET /categories`

**Descrição**: Listar todas as categorias

**Autenticação**: ❌ Não requerida

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 10)

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Programação",
      "slug": "programacao",
      "iconUrl": "💻",
      "totalEbooks": 25
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

---

### Endpoint: `GET /categories/:id`

**Descrição**: Obter detalhes de uma categoria

**Autenticação**: ❌ Não requerida

**Parameters**:
- `id` - UUID da categoria

**Response** (200):
```json
{
  "id": "uuid",
  "name": "Programação",
  "slug": "programacao",
  "description": "Categorias de programação",
  "iconUrl": "💻",
  "children": [],
  "totalEbooks": 25,
  "createdAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `PATCH /categories/:id`

**Descrição**: Atualizar uma categoria (admin)

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID da categoria

**Request**:
```json
{
  "name": "Desenvolvimento Web",
  "description": "Web e Frontend"
}
```

**Response** (200):
```json
{
  "id": "uuid",
  "name": "Desenvolvimento Web",
  "slug": "desenvolvimento-web"
}
```

---

### Endpoint: `DELETE /categories/:id`

**Descrição**: Deletar uma categoria (admin)

**Autenticação**: ✅ Requerida (jwt)

**Response** (200): Sem corpo

---

## 💳 Módulo de Carteira

### Endpoint: `GET /wallet/me`

**Descrição**: Obter carteira do usuário autenticado

**Autenticação**: ✅ Requerida (jwt)

**Response** (200):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "balance": 1500.50,
  "currency": "USD",
  "status": "ACTIVE",
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `GET /wallet/:id`

**Descrição**: Obter carteira de um usuário específico

**Autenticação**: ❌ Não requerida

**Parameters**:
- `id` - UUID do usuário

**Response** (200):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "balance": 1500.50,
  "currency": "USD",
  "status": "ACTIVE"
}
```

---

### Endpoint: `GET /wallet/me/transactions`

**Descrição**: Listar transações da carteira do usuário

**Autenticação**: ✅ Requerida (jwt)

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 10)

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "walletId": "uuid",
      "amount": 100.00,
      "type": "DEPOSIT",
      "description": "Depósito de saldo",
      "status": "COMPLETED",
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 10,
  "totalPages": 5
}
```

---

### Endpoint: `POST /wallet/withdrawals/request`

**Descrição**: Solicitar saque da carteira

**Autenticação**: ✅ Requerida (jwt)

**Request**:
```json
{
  "amount": 500.00,
  "method": "BANK_TRANSFER",
  "details": {
    "bankAccount": "1234567890",
    "bankCode": "001"
  }
}
```

**Response** (201):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "amount": 500.00,
  "method": "BANK_TRANSFER",
  "status": "PENDING",
  "createdAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `GET /wallet/withdrawals`

**Descrição**: Listar saques do usuário

**Autenticação**: ✅ Requerida (jwt)

**Query Parameters**:
- `page` (default: 1)
- `limit` (default: 10)

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "amount": 500.00,
      "method": "BANK_TRANSFER",
      "status": "PENDING",
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ],
  "total": 20,
  "page": 1,
  "limit": 10,
  "totalPages": 2
}
```

---

## 📢 Módulo de Anúncios (Ads)

**Campos do Modelo Ad:**
- `id` - UUID único do anúncio
- `userId` - UUID do usuário criador do anúncio
- `status` - Status do anúncio (ACTIVE, PAUSED, FINISHED, REJECTED)
- `placement` - Local de exibição (FEED, EXPLORE, SIDEBAR)
- `link` - URL de destino do anúncio
- `description` - Descrição do anúncio
- `viewsCount` - Número total de visualizações
- `clicksCount` - Número total de cliques
- `createdAt` - Data de criação
- `updatedAt` - Data da última atualização

### Endpoint: `POST /ads`

**Descrição**: Criar um novo anúncio

**Autenticação**: ✅ Requerida (jwt)

**Request**:
```json
{
  "userId": "uuid",
  "status": "PAUSED",
  "placement": "FEED",
  "link": "https://example.com",
  "description": "Descrição do anúncio",
  "viewsCount": 0,
  "clicksCount": 0
}
```

**Request Body** (Campos obrigatórios/opcionais):
- `userId` (obrigatório) - UUID do usuário
- `status` (opcional) - AdStatus (ACTIVE, PAUSED, FINISHED, REJECTED)
- `placement` (opcional) - AdPlacement (FEED, EXPLORE, SIDEBAR)
- `link` (opcional) - URL de destino do anúncio
- `description` (opcional) - Descrição do anúncio
- `viewsCount` (opcional, default: 0) - Número de visualizações
- `clicksCount` (opcional, default: 0) - Número de cliques

**Response** (201):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "status": "PAUSED",
  "placement": "FEED",
  "link": "https://example.com",
  "description": "Descrição do anúncio",
  "viewsCount": 0,
  "clicksCount": 0,
  "user": {
    "email": "user@example.com",
    "profile": {
      "displayName": "João Silva",
      "username": "joaosilva"
    }
  },
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `GET /ads`

**Descrição**: Listar todos os anúncios

**Autenticação**: ❌ Não requerida

**Query Parameters**:
- `page` (default: 1) - Número da página
- `limit` (default: 10) - Itens por página

**Response** (200):
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "status": "ACTIVE",
    "placement": "FEED",
    "link": "https://example.com",
    "description": "Descrição do anúncio",
    "viewsCount": 150,
    "clicksCount": 25,
    "user": {
      "displayName": "João Silva",
      "username": "joaosilva"
    },
    "createdAt": "2024-01-01T10:00:00Z"
  }
]
```

---

### Endpoint: `GET /ads/:id`

**Descrição**: Obter detalhes de um anúncio

**Autenticação**: ❌ Não requerida

**Parameters**:
- `id` - UUID do anúncio

**Response** (200):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "status": "ACTIVE",
  "placement": "FEED",
  "link": "https://example.com",
  "description": "Descrição do anúncio",
  "viewsCount": 150,
  "clicksCount": 25,
  "user": {
    "email": "user@example.com",
    "profile": {
      "displayName": "João Silva",
      "username": "joaosilva"
    }
  },
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `PATCH /ads/:id`

**Descrição**: Atualizar um anúncio

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID do anúncio

**Request** (Todos os campos são opcionais):
```json
{
  "status": "ACTIVE",
  "placement": "SIDEBAR",
  "link": "https://example.com/updated",
  "description": "Descrição atualizada do anúncio",
  "viewsCount": 200,
  "clicksCount": 35
}
```

**Response** (200):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "status": "ACTIVE",
  "placement": "SIDEBAR",
  "link": "https://example.com/updated",
  "description": "Descrição atualizada do anúncio",
  "viewsCount": 200,
  "clicksCount": 35,
  "user": {
    "email": "user@example.com",
    "profile": {
      "displayName": "João Silva",
      "username": "joaosilva"
    }
  },
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T11:00:00Z"
}
```

---

### Endpoint: `DELETE /ads/:id`

**Descrição**: Deletar um anúncio

**Autenticação**: ✅ Requerida (jwt)

**Response** (200): Sem corpo

---

## � Notificações

### Visão Geral
O módulo de Notificações gerencia alertas em tempo real para atividades do usuário como likes, comentários, seguimentos, etc.

**WebSocket**: `/websocket/notifications`

### Endpoint: `POST /notifications`

**Descrição**: Criar uma notificação

**Autenticação**: ✅ Requerida (jwt)

**Request**:
```json
{
  "title": "Novo like",
  "message": "João Silva curtiu seu post",
  "type": "LIKE",
  "referenceId": "uuid-do-post",
  "referenceType": "POST",
  "content": "Informações adicionais sobre a notificação"
}
```

**Response** (201):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "title": "Novo like",
  "message": "João Silva curtiu seu post",
  "type": "LIKE",
  "referenceId": "uuid-do-post",
  "referenceType": "POST",
  "content": "Informações adicionais",
  "isRead": false,
  "createdAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `GET /notifications`

**Descrição**: Listar todas as notificações do usuário

**Autenticação**: ✅ Requerida (jwt)

**Query Parameters**:
- `page` (default: 1) - Número da página
- `limit` (default: 20) - Itens por página

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "title": "Novo like",
      "message": "João Silva curtiu seu post",
      "type": "LIKE",
      "referenceId": "uuid-do-post",
      "referenceType": "POST",
      "isRead": false,
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 20,
  "totalPages": 3
}
```

---

### Endpoint: `GET /notifications/unread`

**Descrição**: Listar notificações não lidas

**Autenticação**: ✅ Requerida (jwt)

**Response** (200):
```json
{
  "data": [...],
  "total": 5,
  "page": 1,
  "limit": 20,
  "totalPages": 1
}
```

---

### Endpoint: `GET /notifications/count/unread`

**Descrição**: Contar notificações não lidas

**Autenticação**: ✅ Requerida (jwt)

**Response** (200):
```json
{
  "unreadCount": 5
}
```

---

### Endpoint: `GET /notifications/type/:type`

**Descrição**: Filtrar notificações por tipo

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `type` - Tipo de notificação (LIKE, COMMENT, FOLLOW, MESSAGE, etc)

**Query Parameters**:
- `page` (default: 1) - Número da página
- `limit` (default: 20) - Itens por página

**Response** (200): Mesmo formato que GET /notifications

---

### Endpoint: `GET /notifications/:id`

**Descrição**: Obter uma notificação específica

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID da notificação

**Response** (200):
```json
{
  "id": "uuid",
  "userId": "uuid",
  "title": "Novo like",
  "message": "João Silva curtiu seu post",
  "type": "LIKE",
  "referenceId": "uuid-do-post",
  "referenceType": "POST",
  "isRead": false,
  "createdAt": "2024-01-01T10:00:00Z"
}
```

---

### Endpoint: `PATCH /notifications/:id/read`

**Descrição**: Marcar uma notificação como lida

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID da notificação

**Response** (200):
```json
{
  "id": "uuid",
  "isRead": true,
  "updatedAt": "2024-01-01T10:05:00Z"
}
```

---

### Endpoint: `PATCH /notifications/bulk/read-all`

**Descrição**: Marcar todas as notificações como lidas

**Autenticação**: ✅ Requerida (jwt)

**Response** (200):
```json
{
  "success": true,
  "message": "Todas as notificações marcadas como lidas",
  "updatedCount": 5
}
```

---

### Endpoint: `DELETE /notifications/:id`

**Descrição**: Deletar uma notificação

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID da notificação

**Response** (200): Sem corpo

---

### Endpoint: `DELETE /notifications`

**Descrição**: Deletar todas as notificações

**Autenticação**: ✅ Requerida (jwt)

**Response** (200):
```json
{
  "success": true,
  "message": "Todas as notificações deletadas",
  "deletedCount": 15
}
```

---

### WebSocket Events

**Connect**:
```javascript
socket.connect()
```

**Eventos de Recepção**:
- `connect` - Conexão estabelecida
- `newNotification` - Nova notificação recebida
- `unreadNotifications` - Listagem de notificações
- `notificationsList` - Lista de todas as notificações
- `error` - Erro na conexão

**Eventos de Envio**:
- `getNotifications` - Obter notificações
- `markNotificationAsRead` - Marcar como lida
- `deleteNotification` - Deletar
- `markAllNotificationsAsRead` - Marcar todas como lidas

---

## 💬 Mensagens

### Visão Geral
O módulo de Mensagens gerencia comunicação privada entre usuários com agrupamento automático de conversas, rastreamento de status e paginação de histórico.

**WebSocket**: `/websocket/messaging`

**Message Status**: SENT, DELIVERED, READ

### Endpoint: `POST /messages`

**Descrição**: Enviar uma mensagem

**Autenticação**: ✅ Requerida (jwt)

**Request**:
```json
{
  "recipientId": "uuid-do-usuario-destinatario",
  "content": "Olá! Como você está?"
}
```

**Response** (201):
```json
{
  "id": "uuid",
  "senderId": "uuid",
  "recipientId": "uuid",
  "content": "Olá! Como você está?",
  "status": "SENT",
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T10:00:00Z"
}
```

**Erros**:
- `400` - Usuário destinatário não existe ou conteúdo inválido
- `403` - Não pode enviar mensagem para si mesmo

---

### Endpoint: `GET /messages/conversations`

**Descrição**: Listar conversas agrupadas por usuário

**Autenticação**: ✅ Requerida (jwt)

**Query Parameters**:
- `page` (default: 1) - Número da página
- `limit` (default: 20) - Itens por página

**Response** (200):
```json
{
  "data": [
    {
      "otherUser": {
        "id": "uuid",
        "email": "user@example.com",
        "profile": {
          "displayName": "João",
          "username": "joao"
        }
      },
      "lastMessage": {
        "id": "uuid",
        "content": "Última mensagem",
        "status": "READ",
        "createdAt": "2024-01-01T10:00:00Z"
      },
      "unreadCount": 2
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 20,
  "totalPages": 1
}
```

---

### Endpoint: `GET /messages/with/:userId`

**Descrição**: Obter histórico de mensagens com um usuário específico

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `userId` - UUID do outro usuário

**Query Parameters**:
- `page` (default: 1) - Número da página
- `limit` (default: 50) - Itens por página

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "senderId": "uuid",
      "recipientId": "uuid",
      "content": "Oi tudo bem?",
      "status": "READ",
      "sender": {
        "displayName": "João",
        "username": "joao"
      },
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 50,
  "totalPages": 1
}
```

---

### Endpoint: `GET /messages/unread`

**Descrição**: Listar mensagens não lidas

**Autenticação**: ✅ Requerida (jwt)

**Query Parameters**:
- `page` (default: 1) - Número da página
- `limit` (default: 50) - Itens por página

**Response** (200):
```json
{
  "data": [
    {
      "id": "uuid",
      "senderId": "uuid",
      "recipientId": "uuid",
      "content": "Você tem uma nova mensagem",
      "status": "SENT",
      "sender": {
        "displayName": "Maria",
        "username": "maria"
      },
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ],
  "total": 3,
  "page": 1,
  "limit": 50,
  "totalPages": 1
}
```

---

### Endpoint: `GET /messages/count/unread`

**Descrição**: Contar mensagens não lidas

**Autenticação**: ✅ Requerida (jwt)

**Response** (200):
```json
{
  "unreadCount": 5
}
```

---

### Endpoint: `GET /messages/:id`

**Descrição**: Obter uma mensagem específica

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID da mensagem

**Response** (200):
```json
{
  "id": "uuid",
  "senderId": "uuid",
  "recipientId": "uuid",
  "content": "Conteúdo da mensagem",
  "status": "READ",
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T10:05:00Z"
}
```

---

### Endpoint: `PATCH /messages/:id/read`

**Descrição**: Marcar uma mensagem como lida

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID da mensagem

**Response** (200):
```json
{
  "id": "uuid",
  "status": "READ",
  "updatedAt": "2024-01-01T10:05:00Z"
}
```

**Erros**:
- `403` - Apenas o destinatário pode marcar como lida

---

### Endpoint: `PATCH /messages/bulk/read`

**Descrição**: Marcar múltiplas mensagens como lidas

**Autenticação**: ✅ Requerida (jwt)

**Request**:
```json
{
  "messageIds": ["uuid1", "uuid2", "uuid3"]
}
```

**Response** (200):
```json
{
  "success": true,
  "message": "Mensagens marcadas como lidas",
  "updatedCount": 3
}
```

---

### Endpoint: `DELETE /messages/:id`

**Descrição**: Deletar uma mensagem

**Autenticação**: ✅ Requerida (jwt)

**Parameters**:
- `id` - UUID da mensagem

**Response** (200): Sem corpo

**Erros**:
- `403` - Apenas o remetente pode deletar

---

### WebSocket Events

**Connect**:
```javascript
socket.connect()
```

**Eventos de Recepção**:
- `connect` - Conexão estabelecida
- `newMessage` - Nova mensagem recebida
- `onlineUsers` - Lista de usuários online
- `typing` - Usuário está digitando
- `error` - Erro na conexão

**Eventos de Envio**:
- `sendMessage` - Enviar mensagem
- `getOnlineUsers` - Obter usuários online
- `typing` - Notificar que está digitando (3 estados: start, end, cancel)

---

## 📊 Enums

### NotificationType

```
LIKE - Alguém curtiu seu post
COMMENT - Novo comentário
FOLLOW - Novo seguidor
MESSAGE - Nova mensagem privada
MENTION - Você foi mencionado
PURCHASE - Compra de seu e-book
AD_APPROVED - Anúncio aprovado
AD_REJECTED - Anúncio rejeitado
EBOOK_PUBLISHED - E-book publicado
REPORT_RESOLVED - Denúncia resolvida
SYSTEM - Notificação do sistema
```

### MessageStatus

```
SENT - Mensagem enviada
DELIVERED - Mensagem entregue
READ - Mensagem lida
```

### UserType

```
USER - Usuário comum
TEACHER - Professor
COMPANY - Empresa/Anunciante
```

### UserStatus

```
ACTIVE - Ativo
SUSPENDED - Suspenso
BANNED - Bloqueado
PENDING_VERIFICATION - Aguardando verificação
```

### PostType

```
NORMAL - Post normal
REAL - Post real
```

### PostStatus

```
PUBLISHED - Publicado
DRAFT - Rascunho
REMOVED - Removido
```

### EbookStatus

```
DRAFT - Rascunho
PUBLISHED - Publicado
UNPUBLISHED - Despublicado
```

### AdStatus

```
ACTIVE - Ativo
PAUSED - Pausado
FINISHED - Finalizado
REJECTED - Rejeitado
```

### AdPlacement

```
FEED - No feed
EXPLORE - Na exploração
SIDEBAR - Na barra lateral
```

---

## ⚠️ Erros

### Códigos de Erro Padrão

| Código | Significado |
|--------|-----------|
| 200 | OK - Requisição bem-sucedida |
| 201 | Created - Recurso criado |
| 400 | Bad Request - Requisição inválida |
| 401 | Unauthorized - Não autenticado |
| 403 | Forbidden - Sem permissão |
| 404 | Not Found - Recurso não encontrado |
| 422 | Unprocessable Entity - Validação falhou |
| 500 | Internal Server Error - Erro do servidor |

### Formato de Erro

```json
{
  "statusCode": 400,
  "message": "Email já em uso",
  "error": "Bad Request"
}
```

---

## 📄 Paginação

### Query Parameters

- `page` - Número da página (padrão: 1, começa em 1)
- `limit` - Itens por página (padrão: 10)

### Response

```json
{
  "data": [...],
  "total": 100,        // Total de itens
  "page": 1,           // Página atual
  "limit": 10,         // Itens por página
  "totalPages": 10     // Total de páginas
}
```

### Exemplo

```
GET /users?page=2&limit=20
```

---

## 🔄 Fluxo de Autenticação Recomendado

1. **Registrar usuário**
   ```
   POST /auth/register
   ```

2. **Login**
   ```
   POST /auth/login
   ```

3. **Usar access token nos headers**
   ```
   Authorization: Bearer <access_token>
   ```

4. **Quando token expirar, renovar**
   ```
   POST /auth/refresh-token
   ```

---

## 🛠️ Variáveis de Ambiente

```env
DATABASE_URL=postgresql://user:password@localhost:5432/eco_db
JWT_SECRET=sua_chave_secreta_aqui
JWT_EXPIRATION=3600
REFRESH_TOKEN_EXPIRATION=604800
NODE_ENV=development
```

---

## 📞 Support

Para dúvidas ou problemas, entre em contato ou abra uma issue no repositório.

**Última atualização**: Março 17, 2026
**Versão da API**: 1.0.0
