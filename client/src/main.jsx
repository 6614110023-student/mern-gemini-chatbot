import { createRoot } from 'react-dom/client';
import { StrictMode, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
// import { Register } from './pages/register';
// import { Login } from './pages/login';
// import { Chats } from './pages/chats';
// import { Chat } from './pages/chat';
import { Register } from './gemini_pages/register';
import { Login } from './gemini_pages/login';
import { Chats } from './gemini_pages/chats';
import { Chat } from './gemini_pages/chat';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
        <Routes>
            <Route path='/' element={<Login />} />
            <Route path='/register' element={<Register />} />
            <Route path='/chats' element={<Chats />} />
            <Route path='/chat' element={<Chat />} />
        </Routes>
        </BrowserRouter>
    </StrictMode>
);