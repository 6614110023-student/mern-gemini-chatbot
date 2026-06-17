const cookie = require('cookie');
const jsonwebtoken = require('jsonwebtoken');
const { askGemini } = require('./configurations/gemini');

function initializeWebsocket(websocket, Account) {
    websocket.use(async(socket, next) => {
        try {
            const cookieHeader = socket.handshake.headers.cookie;
            if(!cookieHeader) return next(new Error('No cookie'));
            const cookies = cookie.parse(cookieHeader);
            const token = cookies.token;
            if(!token) return next(new Error('No token'));
            const decoded = jsonwebtoken.verify(token, process.env.JWT_KEY);
            const accountFound = await Account.findById(decoded.accountId);
            if(!accountFound) return next(new Error('Account not found'));
            socket.user = { accountId: decoded.accountId };
            next(); 
        } catch(error) {
            next(new Error('Unauthenticated'));
        }
    });

    websocket.on('connection', socket => {
        socket.on('join-room', async(data) => {
            const { chatId } = data;
            const accountId = socket.user.accountId;
            socket.join(`${accountId}${chatId}`);
            const history = await Account.getHistory({ chatId })
            websocket.in(`${accountId}${chatId}`).emit('start-message', { history });
        });
        socket.on('send-message', async(data) => {
            const accountId = socket.user.accountId;
            const { chatId, message } = data;
            const geminiChat = await Account.getChat({ chatId });
            const response = await askGemini({ geminiChat, message });
            await Account.sendMessage({ chatId, role: 'user', message });
            await Account.sendMessage({ chatId, role: 'model', message: response });
            const history = await Account.getHistory({ chatId });
            websocket.in(`${accountId}${chatId}`).emit('recieve-message', { user: history.at(-2), model: history.at(-1) });
        });
        socket.on('delete-message', async(data) => {
            const { chatId, messageId } = data;
            await Account.deleteMessage({ messageId });
            const history = await Account.getHistory({ chatId });
            websocket.in(`${accountId}${chatId}`).emit('delete-message', { history });
        });
    });
}

module.exports = { initializeWebsocket };