/**
 * 💬 Teste de Mensagens WebSocket
 * 
 * Script para testar o módulo de mensagens em tempo real
 * 
 * Uso (Node.js):
 *   node test-messaging.js <token-jwt>
 * 
 * Uso (Browser):
 *   Incluir arquivo em HTML e chamar testMessaging('<token>')
 */

// ============================================
// ✅ CONFIGURAÇÕES
// ============================================

const CONFIG = {
  SERVER_URL: 'http://localhost:3000',
  WEBSOCKET_URL: 'http://localhost:3000',
  NAMESPACE: '/messaging',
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

class MessagingWebSocketTest {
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
      log('success', '✅ Conectado ao servidor WebSocket de mensagens');
      log('info', `🆔 Socket ID: ${this.socket.id}`);
    });

    this.socket.on('disconnect', (reason) => {
      this.isConnected = false;
      log('warning', `⚠️ Desconectado do servidor (Razão: ${reason})`);
    });

    this.socket.on('connect_error', (error) => {
      log('error', '❌ Erro de conexão', error);
    });

    // 💬 Eventos de mensagens
    this.socket.on('newMessage', (message) => {
      log('event', '💬 Nova mensagem recebida:', message);
    });

    this.socket.on('onlineUsers', (users) => {
      log('event', '👥 Usuários online:', users);
    });

    this.socket.on('typing', (data) => {
      log('event', '⌨️ Digitando:', data);
    });

    // Eventos gerais
    this.socket.on('error', (error) => {
      log('error', '❌ Erro WebSocket:', error);
    });
  }

  /**
   * Enviar evento: sendMessage
   */
  sendMessage(recipientId, content) {
    log('info', `📤 Enviando: sendMessage (to=${recipientId}, content="${content}")`);
    this.socket.emit('sendMessage', { recipientId, content }, (response) => {
      log('success', '📥 Resposta recebida:', response);
    });
  }

  /**
   * Enviar evento: getOnlineUsers
   */
  getOnlineUsers() {
    log('info', '📤 Enviando: getOnlineUsers');
    this.socket.emit('getOnlineUsers', {}, (response) => {
      log('success', '📥 Resposta recebida:', response);
    });
  }

  /**
   * Enviar evento: typing (start)
   */
  typingStart(recipientId) {
    log('info', `📤 Enviando: typing start (to=${recipientId})`);
    this.socket.emit('typing', { recipientId, state: 'start' }, (response) => {
      log('success', '📥 Resposta recebida:', response);
    });
  }

  /**
   * Enviar evento: typing (end)
   */
  typingEnd(recipientId) {
    log('info', `📤 Enviando: typing end (to=${recipientId})`);
    this.socket.emit('typing', { recipientId, state: 'end' }, (response) => {
      log('success', '📥 Resposta recebida:', response);
    });
  }

  /**
   * Enviar evento: typing (cancel)
   */
  typingCancel(recipientId) {
    log('info', `📤 Enviando: typing cancel (to=${recipientId})`);
    this.socket.emit('typing', { recipientId, state: 'cancel' }, (response) => {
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
 * Teste completo de mensagens
 */
async function runFullTest(token) {
  log('info', '═══════════════════════════════════════════════════════════');
  log('info', '🧪 TESTE COMPLETO - MENSAGENS WEBSOCKET');
  log('info', '═══════════════════════════════════════════════════════════');

  const tester = new MessagingWebSocketTest(token);

  try {
    // 1️⃣ Conectar
    log('info', '\n1️⃣ Conectando ao servidor...');
    await tester.initSocket();
    await tester.sleep(1000);

    // 2️⃣ Obter usuários online
    log('info', '\n2️⃣ Solicitando usuários online...');
    tester.getOnlineUsers();
    await tester.sleep(2000);

    // 3️⃣ Simular digitação
    log('info', '\n3️⃣ Testando evento de digitação...');
    const testUserId = 'test-user-id-123';

    tester.typingStart(testUserId);
    await tester.sleep(1000);

    tester.typingEnd(testUserId);
    await tester.sleep(2000);

    // 4️⃣ Enviar mensagem
    log('info', '\n4️⃣ Enviando mensagem...');
    tester.sendMessage(testUserId, 'Olá! Isso é um teste do sistema.');
    await tester.sleep(2000);

    // 5️⃣ Desconectar
    log('info', '\n5️⃣ Desconectando...');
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
  log('info', '💬 TESTE INTERATIVO - MENSAGENS WEBSOCKET');
  log('info', '═══════════════════════════════════════════════════════════');

  const tester = new MessagingWebSocketTest(token);

  try {
    // Conectar
    await tester.initSocket();
    log('info', '\n📌 Conectado! Aguardando eventos de mensagens...');
    log('info', 'Pressione Ctrl+C para encerrar\n');

    // Manter conexão aberta
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const askCommand = () => {
      rl.question(
        '\n📝 Digite um comando (getOnline, sendMsg, typing, disconnect): ',
        async (input) => {
          const [command, ...args] = input.trim().toLowerCase().split(' ');

          switch (command) {
            case 'getonline':
              tester.getOnlineUsers();
              break;

            case 'sendmsg':
              if (args.length < 2) {
                log('warning', '⚠️ Uso: sendMsg <userId> <mensagem>');
              } else {
                const userId = args[0];
                const message = args.slice(1).join(' ');
                tester.sendMessage(userId, message);
              }
              break;

            case 'typing':
              if (args.length < 2) {
                log('warning', '⚠️ Uso: typing <userId> <start|end|cancel>');
              } else {
                const userId = args[0];
                const state = args[1];
                if (state === 'start') tester.typingStart(userId);
                else if (state === 'end') tester.typingEnd(userId);
                else if (state === 'cancel') tester.typingCancel(userId);
                else log('warning', '⚠️ Estado inválido (start, end, cancel)');
              }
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
    log('info', '   node test-messaging.js <token-jwt> [full|interactive]');
    log('info', '\n📝 Exemplos:');
    log('info', '   node test-messaging.js eyJhbGc... full');
    log('info', '   node test-messaging.js eyJhbGc... interactive');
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
  window.MessagingWebSocketTest = MessagingWebSocketTest;
  window.runFullTest = runFullTest;
  log('success', '✅ MessagingWebSocketTest carregado no window');
}
