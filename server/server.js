const express = require('express');
const { createServer } = require('node:http');
const { Server } = require('socket.io');
const cors = require('cors');
const cookie = require('cookie-parser');
const { join } = require('node:path');
const passport = require('passport');

const { initializeEnvironment } = require('./configurations/environment');
const { connectDatabase } = require('./configurations/database');
const { configPassport } = require('./configurations/passport');
const { Controller } = require('./controller');
const { initializeRouter } = require('./routes');
const { Account } = require('./model/account');
const { initializeWebsocket } = require('./websocket');

(async() => {
    try {
        if(!await initializeEnvironment({ path: join(__dirname, '.env.development') }))
            throw new Error('Initialize Environment Error');
        if(!await connectDatabase())
            throw new Error('Connect Database Error');
        
        const server = express()
        const http = createServer(server);
        const websocket = new Server(http, {
            cors: {
                origin: process.env.CLIENT_HOST,
                methods: ['GET', 'POST'],
                credentials: true,
            }
        });
        configPassport(passport, Account);
        const controller = new Controller(Account);
        const router = initializeRouter(passport, controller);
        
        server.use(cors({ origin: process.env.CLIENT_HOST, credentials: true }));
        server.use(cookie());
        server.use(express.urlencoded({ extended: true }));
        server.use(express.json());
        server.use('/api', router);
        initializeWebsocket(websocket, Account);
        http.listen(process.env.PORT);
    } catch(error) {
        console.error(error);
    }
})();