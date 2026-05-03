<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest


  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup


```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## 📚 Documentação do Projeto

### API Documentation
- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Documentação completa de todos os endpoints REST (1200+ linhas)
  - Autenticação
  - Usuários
  - Posts e Comments
  - E-books
  - Categorias
  - Wallet
  - Anúncios (Ads)

### WebSocket em Tempo Real
- **[WEBSOCKET_DOCUMENTATION.md](WEBSOCKET_DOCUMENTATION.md)** - Referência completa dos eventos WebSocket
- **[WEBSOCKET_QUICK_START.md](WEBSOCKET_QUICK_START.md)** - Guia rápido para começar
- **[SOCKET_IO_IMPLEMENTATION_GUIDE.md](SOCKET_IO_IMPLEMENTATION_GUIDE.md)** - Guia de implementação com exemplos em:
  - ✅ React (hooks customizados)
  - ✅ Vue 3 (composables)
  - ✅ Vanilla JavaScript
  - ✅ Tratamento de erros e reconexão
- **[SOCKET_IO_ARCHITECTURE.md](SOCKET_IO_ARCHITECTURE.md)** - Diagramas de arquitetura e fluxos de dados
  - Fluxo de conexão WebSocket
  - Fluxo de mensagens
  - Fluxo de notificações
  - Arquitetura de módulos
  - Estados de conexão

### Arquivos de Teste
- **[test-requests.http](test-requests.http)** - 50+ exemplos de requisições REST (use com REST Client extension)
- **[postman-collection.json](postman-collection.json)** - Coleção Postman/Insomnia para testes
- **[websocket-test-client.js](websocket-test-client.js)** - Client JavaScript para testar WebSockets

### Guias Específicos
- **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Instruções para testes
- **[src/auth/AUTH_GUIDE.md](src/auth/AUTH_GUIDE.md)** - Guia de autenticação JWT

---

## 🔌 Recursos Principais

### REST API
- Autenticação com JWT (access + refresh tokens)
- CRUD para Users, Posts, Comments, E-books, Categories, Wallet, Anúncios
- Likes, Follow, Ratings
- Validação com DTOs e class-validator
- CORS habilitado para desenvolvimento

### WebSocket (Socket.IO)
- **`/messaging`** - Chat privado com histórico
  - Enviar/receber mensagens
  - Indicador de digitação
  - Status online/offline
  - Conversas paginadas
  - Marcar como lido
  
- **`/notifications`** - Notificações em tempo real
  - Criar/ler notificações
  - Broadcast para usuários
  - Suporte para LIKE, COMMENT, FOLLOW, etc.

### Banco de Dados
- PostgreSQL (Neon)
- Prisma ORM
- Migrations automáticas
- Relações bem definidas

---

## 🚀 Quick Start

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
```env
DATABASE_URL=postgresql://...
JWT_SECRET=sua_chave_secreta
JWT_EXPIRATION=1h
```

### 3. Executar migrações
```bash
npx prisma migrate dev
```

### 4. Iniciar o servidor
```bash
npm run start:dev
```

### 5. Testar a API
```bash
# Ver exemplos em test-requests.http
```

---

## 📖 Como Usar WebSockets

### JavaScript/React
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000/messaging', {
  auth: { token: 'seu_token_jwt' }
});

socket.on('connect', () => console.log('Conectado!'));
socket.emit('sendMessage', { recipientId: 'user-id', content: 'Olá!' });
socket.on('newMessage', (msg) => console.log('Mensagem recebida:', msg));
```

Veja [SOCKET_IO_IMPLEMENTATION_GUIDE.md](SOCKET_IO_IMPLEMENTATION_GUIDE.md) para:
- Exemplos completos em React
- Exemplos completos em Vue 3
- Tratamento robusto de erros
- Reconnection logic
- Best practices

---

## 🧪 Testando

### Teste REST com curl
```bash
# Registrar usuário
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456","name":"Test User"}'

# Criar anúncio
curl -X POST http://localhost:3000/ads \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"userId":"uuid","status":"ACTIVE","link":"https://example.com"}'
```

### Teste WebSocket com Node.js
```bash
node websocket-test-client.js
```

### Teste no Postman
Importe o arquivo [postman-collection.json](postman-collection.json)

---

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
