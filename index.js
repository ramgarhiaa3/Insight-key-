const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const BOT_TOKEN = '8913917085:AAGR3zMUOq8SS19Ttsk44DVv63Jyjmyyj1c';
const ADMIN_ID = 5251567467;
const FIREBASE_URL = 'https://insight-key-system-default-rtdb.asia-southeast1.firebasedatabase.app';

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

function generateKey() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let raw = '';
    for (let i = 0; i < 12; i++) {
        raw += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

bot.onText(/\/genkey (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;

    if (userId !== ADMIN_ID) {
        return bot.sendMessage(chatId, "❌ **Access Denied!** Only admin can run this bot.", { parse_mode: 'Markdown' });
    }

    const days = parseInt(match[1]);
    if (isNaN(days) || days <= 0) {
        return bot.sendMessage(chatId, "⚠️ Usage: `/genkey 30` (Specify number of days)", { parse_mode: 'Markdown' });
    }

    const key = generateKey();
    const keyData = {
        days: days,
        status: 'unused',
        deviceId: '',
        createdAt: Date.now()
    };

    try {
        await axios.put(`${FIREBASE_URL}/keys/${key}.json`, keyData);
        bot.sendMessage(chatId, `✅ **Key Generated Successfully!**\n\n🔑 **Key:** \`${key}\`\n⏳ **Validity:** ${days} Days\n📌 **Status:** Unused`, { parse_mode: 'Markdown' });
    } catch (err) {
        bot.sendMessage(chatId, "❌ Firebase Error! Check database rules or URL.");
    }
});
