/**
 * 🔔 Teste de Notificações WebSocket
 * 
 * Script para testar o módulo de notificações em tempo real
 * 
 * Uso (Node.js):
 *   node test-notifications.js <token-jwt>
 * 
 * Uso (Browser):
 *   Incluir arquivo em HTML e chamar testNotifications('<token>')
 */

// ============================================
// ✅ CONFIGURAÇÕES
// ============================================

const CONFIG = {
  SERVER_URL: 'http://localhost:3000',
  WEBSOCKET_URL: 'http://localhost:3000',
  NAMESPACE: '/notifications',
};

// ============================================
// 🔧 FUNÇÕES UTILITÁRIAS
// ============================================

/**
 * Log com timestamp e cor
 */
function log(type, message, data = null) {
  const timestamp = new Date().toLocaleTimeString('pt-BR');
  const prefix = `[${timestamp}]`;

  const colors = {
    info: '\x1b[36m',    // Cyan
    success: '\x1b[32m', // Green
    error: '\x1b[31m',   // Red
    warning: '\x1b[33m', // Yellow
    event: '\x1b[35m',   // Magenta
    reset: '\x1b[0m',
  };

  const color = colors[type] || colors.info;

  console.log(`${color}${prefix} ${message}${colors.reset}`);
  if (data) {
    console.log(JSON.stringify(data, null, 2));
  }
}

/**
 * Detectar ambiente (Node.js ou Browser)
 */
function getEnvironment() {
  if (typeof window !== 'undefined') return 'browser';
  if (typeof process !== 'undefined' && process.versions && process.versions.node) {
    return 'node';
  }
  return 'unknown';
}

// ============================================
// 🌐 WEBSOCKET TEST CLASS
// ============================================

class NotificationsWebSocketTest {
  constructor(token, options = {}) {
    this.token = token;
    this.socket = null;
    this.isConnected = false;
    this.environment = getEnvironment();
    this.options = {
      timeout: options.timeout || 30000,
      debug: options.debug !== false,
      ...options,
    };

    log('info', `🚀 Testador WebSocket iniciado no ambiente: ${this.environment}`);
  }

  /**
   * Inicializar Socket.io client
   */
  async initSocket() {
    try {
      log('info', '📡 Inicializando Socket.io client...');

      // Detectar qual biblioteca usar
      let ioModule;

      if (this.environment === 'node') {
        // Node.js - usar require
        try {
          ioModule = require('socket.io-client');
        } catch (e) {
          log('error', 'Socket.io-client não está instalado no Node.js');
          log('info', 'Execute: npm install socket.io-client');
          throw new Error('socket.io-client required');
        }
      } else if (this.environment === 'browser') {
        // Browser - usar window.io (deve estar incluído no HTML)
        if (typeof window.io === 'undefined') {
          throw new Error(
            'Socket.io not found. Inclua <script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script> no HTML',
          );
        }
        ioModule = window.io;
      }

      // Criar conexão
      this.socket = ioModule(CONFIG.WEBSOCKET_URL + CONFIG.NAMESPACE, {
        auth: {
          token: this.token,
        },
      });

      // Configurar listeners
      this.setupListeners();

      // Aguardar conexão
      await this.waitForConnection();

      return this;
    } catch (error) {
      log('error', '❌ Erro ao inicializar Socket.io', error);
      throw error;
    }
  }

  /**
   * Aguardar que a conexão seja estabelecida
   */
  waitForConnection() {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timeout ao conectar ao WebSocket'));
      }, this.options.timeout);

      this.socket.once('connect', () => {
        clearTimeout(timeout);
        resolve();
      });

      this.socket.once('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  }

  /**
   * Configurar listeners de eventos
   */
  setupListeners() {
    // ✅ Eventos de conexão
    this.socket.on('connect', () => {
      this.isConnected = true;
      log('success', '✅ Conectado ao servidor WebSocket de notificações');
      log('info', `🆔 Socket ID: ${this.socket.id}`);
    });

    this.socket.on('disconnect', (reason) => {
      this.isConnected = false;
      log('warning', `⚠️ Desconectado do servidor (Razão: ${reason})`);
    });

    this.socket.on('connect_error', (error) => {
      log('error', '❌ Erro de conexão', error);
    });

    // 🔔 Eventos de notificações
    this.socket.on('newNotification', (notification) => {
      log('event', '🔔 Nova notificação recebida:', notification);
    });

    this.socket.on('unreadNotifications', (data) => {
      log('event', '📬 Notificações não lidas:', data);
    });

    this.socket.on('notificationsList', (data) => {
      log('event', '📋 Lista de notificações:', data);
    });

    // Eventos gerais
    this.socket.on('error', (error) => {
      log('error', '❌ Erro WebSocket:', error);
    });
  }

  /**
   * Enviar evento: getNotifications
   */
  getNotifications(page = 1, limit = 20) {
    log('info', `📤 Enviando: getNotifications (page=${page}, limit=${limit})`);
    this.socket.emit('getNotifications', { page, limit }, (response) => {
      log('success', '📥 Resposta recebida:', response);
    });
  }

  /**
   * Enviar evento: markNotificationAsRead
   */
  markAsRead(notificationId) {
    log('info', `📤 Enviando: markNotificationAsRead (id=${notificationId})`);
    this.socket.emit('markNotificationAsRead', { notificationId }, (response) => {
      log('success', '📥 Resposta recebida:', response);
    });
  }

  /**
   * Enviar evento: deleteNotification
   */
  deleteNotification(notificationId) {
    log('info', `📤 Enviando: deleteNotification (id=${notificationId})`);
    this.socket.emit('deleteNotification', { notificationId }, (response) => {
      log('success', '📥 Resposta recebida:', response);
    });
  }

  /**
   * Enviar evento: markAllNotificationsAsRead
   */
  markAllAsRead() {
    log('info', '📤 Enviando: markAllNotificationsAsRead');
    this.socket.emit('markAllNotificationsAsRead', {}, (response) => {
      log('success', '📥 Resposta recebida:', response);
    });
  }

  /**
   * Desconectar
   */
  disconnect() {
    if (this.socket && this.isConnected) {
      log('info', '🔌 Desconectando...');
      this.socket.disconnect();
      this.isConnected = false;
    }
  }

  /**
   * Aguardar por um tempo
   */
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// ============================================
// 🧪 CENÁRIOS DE TESTE
// ============================================

/**
 * Teste completo de notificações
 */
async function runFullTest(token) {
  log('info', '═══════════════════════════════════════════════════════════');
  log('info', '🧪 TESTE COMPLETO - NOTIFICAÇÕES WEBSOCKET');
  log('info', '═══════════════════════════════════════════════════════════');

  const tester = new NotificationsWebSocketTest(token);

  try {
    // 1️⃣ Conectar
    log('info', '\n1️⃣ Conectando ao servidor...');
    await tester.initSocket();
    await tester.sleep(1000);

    // 2️⃣ Obter notificações
    log('info', '\n2️⃣ Solicitando lista de notificações...');
    tester.getNotifications(1, 10);
    await tester.sleep(2000);

    // 3️⃣ Marcar como lida
    log('info', '\n3️⃣ Testando marcar notificação como lida...');
    const testNotificationId = 'test-notification-id-123';
    tester.markAsRead(testNotificationId);
    await tester.sleep(2000);

    // 4️⃣ Marcar todas como lidas
    log('info', '\n4️⃣ Marcando todas as notificações como lidas...');
    tester.markAllAsRead();
    await tester.sleep(2000);

    // 5️⃣ Deletar notificação
    log('info', '\n5️⃣ Testando deletar notificação...');
    tester.deleteNotification(testNotificationId);
    await tester.sleep(2000);

    // 6️⃣ Desconectar
    log('info', '\n6️⃣ Desconectando...');
    tester.disconnect();

    log('success', '\n✅ Teste completo finalizado com sucesso!');
  } catch (error) {
    log('error', '\n❌ Erro durante o teste:', error.message);
    tester.disconnect();
    process.exit(1);
  }
}

/**
 * Teste interativo
 */
async function runInteractiveTest(token) {
  log('info', '═══════════════════════════════════════════════════════════');
  log('info', '💬 TESTE INTERATIVO - NOTIFICAÇÕES WEBSOCKET');
  log('info', '═══════════════════════════════════════════════════════════');

  const tester = new NotificationsWebSocketTest(token);

  try {
    // Conectar
    await tester.initSocket();
    log('info', '\n📌 Conectado! Aguardando eventos de notificações...');
    log('info', 'Pressione Ctrl+C para encerrar\n');

    // Manter conexão aberta
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const askCommand = () => {
      rl.question(
        '\n📝 Digite um comando (getNotifications, markAllAsRead, disconnect): ',
        async (input) => {
          switch (input.trim().toLowerCase()) {
            case 'getnotifications':
              tester.getNotifications();
              break;
            case 'markalasread':
              tester.markAllAsRead();
              break;
            case 'disconnect':
              tester.disconnect();
              rl.close();
              process.exit(0);
              break;
            default:
              log('warning', '⚠️ Comando não reconhecido');
          }
          askCommand();
        },
      );
    };

    askCommand();
  } catch (error) {
    log('error', '❌ Erro:', error.message);
    process.exit(1);
  }
}

// ============================================
// 🚀 EXECUÇÃO
// ============================================

if (typeof window === 'undefined') {
  // Node.js
  const args = process.argv.slice(2);
  const token = args[0];
  const mode = args[1] || 'full';

  if (!token) {
    log('warning', '⚠️ Token JWT não fornecido');
    log('info', '\n📌 Uso:');
    log('info', '   node test-notifications.js <token-jwt> [full|interactive]');
    log('info', '\n📝 Exemplos:');
    log('info', '   node test-notifications.js eyJhbGc... full');
    log('info', '   node test-notifications.js eyJhbGc... interactive');
    process.exit(1);
  }

  if (mode === 'interactive') {
    runInteractiveTest(token);
  } else {
    runFullTest(token);
  }
}

// Exportar para browser
if (typeof window !== 'undefined') {
  window.NotificationsWebSocketTest = NotificationsWebSocketTest;
  window.runFullTest = runFullTest;
  log('success', '✅ NotificationsWebSocketTest carregado no window');
}
