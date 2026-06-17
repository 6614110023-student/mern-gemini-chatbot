import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'
import { io } from 'socket.io-client';
import { httpRequest } from '../utilities/httpRequest';
export const socket = io('http://localhost:5000', { withCredentials: true, autoConnect: false });

function MessageSender() {
    const location = useLocation();
    const [message, setMessage] = useState('');
    const onSendHandler = (event) => {
        event.preventDefault();
        socket.emit('send-message', { chatId: location.state.id, message });
        setMessage('');
    }
    return (
        <form onSubmit={onSendHandler} style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <input 
                type="text" 
                value={message}
                onChange={event => setMessage(event.target.value)}
                placeholder='พิมพ์ข้อความที่นี่...' 
                style={{ flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc', fontSize: '16px' }}
            />
            <input 
                type="submit" 
                value="ส่ง" 
                style={{ padding: '10px 20px', borderRadius: '5px', border: 'none', backgroundColor: '#007bff', color: 'white', cursor: 'pointer', fontWeight: 'bold' }}
            />
        </form>
    );
}

export function Chat() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isConnected, setIsConnected] = useState(socket.connected);
    const [title, setTitle] = useState();
    const [model, setModel] = useState();
    const [history, setHistory] = useState([]);

    useEffect(() => {
        function onConnect() { setIsConnected(true); }
        function onDisconnect() { setIsConnected(false); }
        function onStartMessage(data) { setHistory(data.history); }
        function onReieveMessage(data) { 
            setHistory(messages => [...messages, data.user, data.model]); 
        }
        socket.connect();
        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('start-message', onStartMessage);
        socket.on('recieve-message', onReieveMessage);
        socket.emit('join-room', { chatId: location.state.id });

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
            socket.off('start-message', onStartMessage);
            socket.off('recieve-message', onReieveMessage);
            socket.disconnect();
        }
    }, []);

    return (
        <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', fontFamily: 'Arial, sans-serif', border: '1px solid #e0e0e0', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', marginBottom: '10px' }}>
                <button onClick={() => navigate('/chats')} style={{ padding: '5px 10px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#f8f9fa', cursor: 'pointer' }}>← กลับ</button>
                <span style={{ fontSize: '12px', color: isConnected ? 'green' : 'red' }}>● {isConnected ? 'Connected' : 'Disconnected'}</span>
            </div>
            <h1 style={{ margin: '0 0 5px 0', fontSize: '24px', color: '#333' }}>{title || "Chat Room"}</h1>
            <h4 style={{ margin: '0 0 15px 0', color: '#666', fontWeight: 'normal' }}>Model: {model || "Gemini"}</h4>
            
            {/* กล่อง Chat History */}
            <div style={{ height: '400px', overflowY: 'auto', border: '1px solid #eee', borderRadius: '5px', padding: '15px', backgroundColor: '#f9f9f9', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {
                    history.map((history, index) => {
                        const isUser = history.role === 'user';
                        return (
                            <div key={index} style={{ 
                                display: 'flex', 
                                flexDirection: 'column',
                                alignItems: isUser ? 'flex-end' : 'flex-start'
                            }}>
                                <div style={{ fontSize: '12px', color: '#888', marginBottom: '2px' }}>{history.role}</div>
                                <div style={{ 
                                    maxWidth: '80%', 
                                    padding: '10px 15px', 
                                    borderRadius: '15px', 
                                    backgroundColor: isUser ? '#007bff' : '#e9ecef', 
                                    color: isUser ? 'white' : '#333',
                                    wordBreak: 'break-word'
                                }}>
                                    <p style={{ margin: 0 }}>{history.parts[0].text}</p>
                                </div>
                            </div>
                        )
                    })
                }
            </div>
            
            <MessageSender />
        </div>
    );
}