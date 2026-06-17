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
    return <form onSubmit={onSendHandler}>
        <input 
            type="text" 
            value={message}
            onChange={event => setMessage(event.target.value)}
            placeholder='message here' 
        />
        <input type="submit" value="send" />
    </form>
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

    return <>
        <h1>{title}</h1>
        <h4>{model}</h4>
        <hr />
        <MessageSender />
        <hr />
        {
            history.map((history, index) => <li key={index}>
                <h4>{history.role}</h4>
                <p>{history.parts[0].text}</p>
            </li>)
        }
    </>
}