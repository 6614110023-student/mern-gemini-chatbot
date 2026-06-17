const jsonwebtoken = require('jsonwebtoken');

class Controller {
    constructor(Account) {
        this.Account = Account;
    }

    // /account
    getAccount = async(req, res) => {
        try {
            const { username } = req.query;
            if(!username)
                return res.status(400).json({ success: false, message: 'require username' });
            const result = await this.Account.canUsernameBeUsed({ username });
            res.json({ success: result, message: result ? null : 'this username is used'});
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    postAccount = async(req, res) => {
        try {
            const { username, password } = req.body;
            if(!(username && password))
                return res.status(400).json({ success: false, message: 'require username and password' });
            await this.Account.register({ username, password });
            res.json({ success: true });
        } catch (error) {
            if(error.status === 11000)
                return res.json({ success: false, message: 'this username is just used' });
            res.status(500).json({ success: false, message: error.message });
        }
    }
    deleteAccount = async(req, res) => {
        try {
            if(!req.user || !req.user.accountId)
                return res.status(401).json({ success: false, message: 'unauthenticated' });
            const { accountId } = req.user;
            await this.Account.deleteAccount({ accountId });
            res.clearCookie('token', { path: '/', httpOnly: true, sameSite: 'lax' });
            res.clearCookie('account', { path: '/', httpOnly: false, sameSite: 'lax' });
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    
    // /authentication
    postAuthentication = async(req, res) => {
        try {
            const { username, password } = req.body;
            if(!(username && password))
                return res.status(400).json({ success: false, message: 'require username and password' });
            const accountId = await this.Account.accountVerify({ username, password });
            if(!accountId)
                return res.json({ success: false, message: 'invalid username or password' });
            const token = jsonwebtoken.sign({ accountId }, process.env.JWT_KEY, { expiresIn: '1h' });
            res.cookie('token', token, { 
                path: '/', 
                httpOnly: true, 
                secure: false, 
                sameSite: 'lax', 
                maxAge: 900000
            });
            res.cookie('account', JSON.stringify({ accountId, username }), { 
                httpOnly: false, 
                secure: false, 
                sameSite: 'lax', 
                maxAge: 900000
            });
            res.json({ success: true });
        } catch (error) {
            console.log(error)
            res.status(500).json({ success: false, message: error.message });
        }
    }
    deleteAuthentication = async(req, res) => {
        res.clearCookie('token', { path: '/', httpOnly: true, sameSite: 'lax' });
        res.clearCookie('account', { path: '/', httpOnly: false, sameSite: 'lax' });
        res.json({ success: true });
    }

    // /chats
    getChats = async(req, res) => {
        try {
            if(!req.user) return res.status(401).json({ success: false, message: 'unauthenticated' });
            const { accountId } = req.user;
            const chats = await this.Account.getChats({ accountId });
            res.json({ success: true, object: chats });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    deleteChats = async(req, res) => {
        try {
            if(!req.user) return res.status(401).json({ success: false, message: 'unauthenticated' });
            const { accountId } = req.user;
            await this.Account.deleteChats({ accountId });
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // /chat
    getChat = async(req, res) => {
        try {
            if(!req.user) return res.status(401).json({ success: false, message: 'unauthenticated' });
            const { accountId } = req.user;
            const { chatId } = req.query;
            if(!chatId) return res.status(400).json({ success: false, message: 'require chatId' });
            const chat = await this.Account.getChat({ chatId });
            if(!chat) return res.status(404).json({ success: false, message: 'chat not found' });
            res.json({ success: true, object: chat });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    postChat = async(req, res) => {
        try {
            if(!req.user) return res.status(401).json({ success: false, message: 'unauthenticated' });
            const { accountId } = req.user;
            const { title, model } = req.body;
            await this.Account.createChat({ accountId, title, model });
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    patchChat = async(req, res) => {
        try {
            if(!req.user) return res.status(401).json({ success: false, message: 'unauthenticated' });
            const { accountId } = req.user;
            const { chatId } = req.query;
            const { field, value } = req.body;
            if(!(chatId && field && value))
                return res.status(400).json({ success: false, message: 'require chatId, field and value' });
            if(field === 'title')
                await this.Account.updateTitle({ chatId, model });
            else if(field === 'model')
                await this.Account.updateModel({ chatId, model });
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    deleteChat = async(req, res) => {
        try {
            if(!req.user) return res.status(401).json({ success: false, message: 'unauthenticated' });
            const { accountId } = req.user;
            const { chatId } = req.query;
            if(!chatId) return res.status(400).json({ success: false, message: 'require chatId' });
            await this.Account.deleteChat({ chatId });
            res.json({ success: true });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = { Controller };