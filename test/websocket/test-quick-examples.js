/**
 * ⚡ EXEMPLOS RÁPIDOS - Testes WebSocket
 * 
 * Copie e cole os exemplos abaixo no console do browser
 * ou adapte para Node.js conforme necessário
 */

// ============================================
// 🔔 EXEMPLOS - NOTIFICAÇÕES
// ============================================

/**
 * Exemplo 1: Conectar e listar notificações
 */
async function exampleNotificationsBasic() {
  // Substituir 'seu-token' pelo token real
  const token = 'seu-token-jwt';

  const tester = new NotificationsWebSocketTest(token);
  await tester.initSocket();

  // Listar notificações
  tester.getNotifications(1, 20);

  // Desconectar após 3 segundos
  setTimeout(() => tester.disconnect(), 3000);
}

// Usar: exampleNotificationsBasic()

/**
 * Exemplo 2: Marcar notificação como lida
 */
async function exampleNotificationMarkAsRead() {
  const token = 'seu-token-jwt';
  const notificationId = 'uuid-da-notificacao';

  const tester = new NotificationsWebSocketTest(token);
  await tester.initSocket();

  // Marcar como lida
  tester.markAsRead(notificationId);

  setTimeout(() => tester.disconnect(), 2000);
}

// Usar: exampleNotificationMarkAsRead()

/**
 * Exemplo 3: Obter notificações não lidas
 */
async function exampleNotificationsUnread() {
  const token = 'seu-token-jwt';

  const tester = new NotificationsWebSocketTest(token);
  await tester.initSocket();

  // Listar todas (vai filtrar as não lidas no service)
  tester.getNotifications(1, 10);

  setTimeout(() => tester.disconnect(), 2000);
}

// Usar: exampleNotificationsUnread()

// ============================================
// 💬 EXEMPLOS - MENSAGENS
// ============================================

/**
 * Exemplo 1: Conectar e enviar mensagem
 */
async function exampleMessagingBasic() {
  const token = 'seu-token-jwt';
  const recipientId = 'uuid-do-usuario';

  const tester = new MessagingWebSocketTest(token);
  await tester.initSocket();

  // Enviar mensagem
  tester.sendMessage(recipientId, 'Olá! Como vai?');

  // Obter usuários online
  tester.getOnlineUsers();

  setTimeout(() => tester.disconnect(), 3000);
}

// Usar: exampleMessagingBasic()

/**
 * Exemplo 2: Indicador de digitação
 */
async function exampleMessagingTyping() {
  const token = 'seu-token-jwt';
  const recipientId = 'uuid-do-usuario';

  const tester = new MessagingWebSocketTest(token);
  await tester.initSocket();

  // Simular digitação
  tester.typingStart(recipientId);

  // Após 2 segundos, parar
  setTimeout(() => tester.typingEnd(recipientId), 2000);

  // Desconectar após 4 segundos
  setTimeout(() => tester.disconnect(), 4000);
}

// Usar: exampleMessagingTyping()

/**
 * Exemplo 3: Obter usuários online
 */
async function exampleMessagingOnlineUsers() {
  const token = 'seu-token-jwt';

  const tester = new MessagingWebSocketTest(token);
  await tester.initSocket();

  // Obter lista de usuários online
  tester.getOnlineUsers();

  setTimeout(() => tester.disconnect(), 2000);
}

// Usar: exampleMessagingOnlineUsers()

// ============================================
// 🔌 EXEMPLOS - CONEXÃO PERSISTENTE
// ============================================

/**
 * Exemplo 4: Manter conexão por 30 segundos
 */
async function examplePersistentConnection() {
  const token = 'seu-token-jwt';

  const tester = new NotificationsWebSocketTest(token);
  await tester.initSocket();

  console.log('Conectado! Recebendo eventos por 30 segundos...');
  console.log('Abra outro terminal/aba e envie eventos para ver aqui.');

  // Listar notificações a cada 10 segundos
  const interval = setInterval(() => {
    tester.getNotifications(1, 5);
  }, 10000);

  // Parar após 30 segundos
  setTimeout(() => {
    clearInterval(interval);
    tester.disconnect();
    console.log('Desconectado.');
  }, 30000);
}

// Usar: examplePersistentConnection()

// ============================================
// 📋 EXEMPLOS - TESTES EM LOTE
// ============================================

/**
 * Exemplo 5: Teste completo de notificações
 */
async function exampleNotificationsFullTest() {
  const token = 'seu-token-jwt';

  const tester = new NotificationsWebSocketTest(token);
  await tester.initSocket();

  console.log('1. Listando notificações...');
  tester.getNotifications(1, 10);
  await tester.sleep(1000);

  console.log('\n2. Marcando primeira como lida...');
  const firstNotificationId = 'uuid-da-primeira'; // Substitua
  tester.markAsRead(firstNotificationId);
  await tester.sleep(1000);

  console.log('\n3. Marcando todas como lidas...');
  tester.markAllAsRead();
  await tester.sleep(1000);

  console.log('\n4. Listando novamente...');
  tester.getNotifications(1, 10);
  await tester.sleep(1000);

  tester.disconnect();
  console.log('\n✅ Teste completo finalizado!');
}

// Usar: exampleNotificationsFullTest()

/**
 * Exemplo 6: Teste completo de mensagens
 */
async function exampleMessagingFullTest() {
  const token = 'seu-token-jwt';
  const userId = 'uuid-do-outro-usuario';

  const tester = new MessagingWebSocketTest(token);
  await tester.initSocket();

  console.log('1. Obter usuários online...');
  tester.getOnlineUsers();
  await tester.sleep(1000);

  console.log('\n2. Indicar que está digitando...');
  tester.typingStart(userId);
  await tester.sleep(2000);

  console.log('\n3. Enviar mensagem...');
  tester.sendMessage(userId, 'Olá! Teste automático.');
  await tester.sleep(1000);

  console.log('\n4. Parar digitação...');
  tester.typingEnd(userId);
  await tester.sleep(1000);

  tester.disconnect();
  console.log('\n✅ Teste completo finalizado!');
}

// Usar: exampleMessagingFullTest()

// ============================================
// 🧪 EXEMPLOS - DETECÇÃO DE ERROS
// ============================================

/**
 * Exemplo 7: Teste com tratamento de erros
 */
async function exampleErrorHandling() {
  const token = 'seu-token-jwt';
  const invalidNotificationId = 'invalid-id';

  const tester = new NotificationsWebSocketTest(token);

  try {
    await tester.initSocket();
    console.log('✅ Conectado');

    // Tentar marcar notificação inválida
    tester.markAsRead(invalidNotificationId);
    await tester.sleep(2000);

    tester.disconnect();
  } catch (error) {
    console.error('❌ Erro:', error.message);
  }
}

// Usar: exampleErrorHandling()

// ============================================
// 📝 EXEMPLOS - COM CALLBACKS
// ============================================

/**
 * Exemplo 8: Usar callbacks personalizados
 */
async function exampleWithCallbacks() {
  const token = 'seu-token-jwt';

  const tester = new NotificationsWebSocketTest(token);
  await tester.initSocket();

  // Ouvir eventos personalizados
  tester.socket.on('newNotification', (notification) => {
    console.log('🎉 Nova notificação recebida:', notification.title);
    console.log('Mensagem:', notification.message);
  });

  tester.socket.on('unreadNotifications', (data) => {
    console.log(`📬 Você tem ${data.length} notificações não lidas`);
    data.forEach((notif) => {
      console.log(`  - ${notif.title}`);
    });
  });

  // Solicitar notificações
  tester.getNotifications(1, 5);

  // Manter conectado por 10 segundos
  await tester.sleep(10000);
  tester.disconnect();
}

// Usar: exampleWithCallbacks()

// ============================================
// 🚀 GUIA DE USO
// ============================================

/**
 * 1. No Browser:
 *    a. Abra test-notifications.html ou test-messaging.html
 *    b. Cole este arquivo (test-quick-examples.js) em <script> tag
 *    c. Abra o console do browser (F12)
 *    d. Execute um dos exemplos:
 *       - exampleNotificationsBasic()
 *       - exampleMessagingBasic()
 *       - etc.
 * 
 * 2. Node.js:
 *    a. Adapte a exportação:
 *       - Remova 'window.' para exports
 *    b. Execute:
 *       node test-quick-examples.js
 */

// ============================================
// 🔑 OBTENDO UM TOKEN JWT
// ============================================

/*
// Via cURL:
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "SenhaSegura123!"
  }' | jq '.accessToken'

// Copie o token retornado e substitua em 'seu-token-jwt' nos exemplos acima
*/

// ============================================
// 💡 DICAS
// ============================================

/**
 * ✅ Sempre capture uma notificação/mensagem UUID para testar as operações:
 *    - Envie uma mensagem REST via POST /notifications
 *    - Copie o UUID retornado
 *    - Use nos exemplos above
 * 
 * ✅ Open 2 browser tabs simultâneamente:
 *    - Tab 1: Conecte com um usuário
 *    - Tab 2: Conecte com outro usuário
 *    - Teste envio de mensagens entre eles
 * 
 * ✅ Monitore os logs em tempo real:
 *    - A interface mantém histórico dos últimos 100 eventos
 *    - Use "Limpar Logs" para começar do zero
 * 
 * ✅ Para debugging:
 *    - Abra DevTools (F12)
 *    - Aba Network para ver WebSocket frames
 *    - Aba Console para ver logs JavaScript
 */

// ============================================
// 📚 RECURSOS ADICIONAIS
// ============================================

/**
 * Ver também:
 * - README.md na pasta test/websocket/
 * - NOTIFICATIONS_USAGE.md na raiz
 * - MESSAGING_USAGE.md na raiz
 * - API_DOCUMENTATION.md na raiz
 */

console.log('✨ Exemplos rápidos carregados!');
console.log('Execute um dos exemplos acima no console:');
console.log('  - exampleNotificationsBasic()');
console.log('  - exampleMessagingBasic()');
console.log('  - exampleNotificationsFullTest()');
console.log('  - exampleMessagingFullTest()');
console.log('  - examplePersistentConnection()');
