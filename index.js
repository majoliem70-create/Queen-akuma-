const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ auth: state });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) qrcode.generate(qr, { small: true });
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) startBot();
    }
    if (connection === 'open') console.log('Queen Akuma connectee !');
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const from = msg.key.remoteJid;

    if (text === '.ping') {
      await sock.sendMessage(from, { text: 'Pong ! Queen Akuma est en ligne' });
    }
    if (text === '.menu') {
      await sock.sendMessage(from, { text: 'QUEEN AKUMA\n\n.ping - Tester le robot\n.menu - Voir le menu\n.bonjour - Saluer' });
    }
    if (text === '.bonjour') {
      await sock.sendMessage(from, { text: 'Bonjour ! Je suis Queen Akuma' });
    }
  });
}
startBot();
