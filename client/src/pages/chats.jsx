import { useState, useEffect} from 'react';
import { useNavigate } from 'react-router-dom';
import Cookie from 'universal-cookie';
import { httpRequest } from '../utilities/httpRequest';

// components
function DeleteAccountButton() {
    const navigate = useNavigate();
    const onClickHandler = async() => {
        await httpRequest({ method: 'delete', path: '/account' });
        navigate('/');
    }
    return <button onClick={onClickHandler}>Delete Account</button>
}
function LogoutButton() {
    const navigate = useNavigate();
    const onClickHandler = async() => {
        await httpRequest({ method: 'delete', path: '/authentication' });
        navigate('/');
    }
    return <button onClick={onClickHandler}>Logout</button>
}
function ClearChatsButton() {
    const onClearHandler = async() => {
        await httpRequest({
            method: 'delete',
            path: '/chats'
        });
        window.location.reload();
    }
    return <button onClick={onClearHandler}>Clear All Chats</button>
}
function CreateNewChatSection() {
    const [visible, setVisible] = useState(false);
    const [title, setTitle] = useState('');
    const [model, setModel] = useState('gemini-3.5-flash');
    const onVisibleHandler = () => {
        setVisible(!visible);
    }
    const onCreateHandler = async() => {
        await httpRequest({
            method: 'post',
            path: '/chat',
            body: { title: title.length > 0 ? title : Date.now(), model }
        });
        window.location.reload();
    }
    return <>
        <button onClick={onVisibleHandler}>create a new chat</button>
        <ClearChatsButton />
        <DeleteAccountButton />
        <LogoutButton/>
        { visible && <>
            <hr />
            <label>AI Model </label>
            <select value={model} onChange={event => setModel(event.target.value)}>
                <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                <option value="gemini-3.1-flash-lite">Gemini 3.5 Flash Lite</option>
                <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
            </select>
            <label> Chat Name </label>
            <input 
                type="text"
                value={title}
                onChange={event => setTitle(event.target.value)} 
                placeholder='chat title'
                autoComplete='off'
            />
            <button onClick={onCreateHandler}>create</button>
            <hr />
        </>}
    </>
}
function ChatElement({ id, title, model }) {
    const navigate = useNavigate();
    const [isHovered, setIsHovered] = useState(false);
    const onDeleteHandler = async(event) => {
        await httpRequest({
            method: 'delete',
            path: `/chat?chatId=${id}`
        });
        window.location.reload();
    }
    return <>
        <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)} 
            onClick={() => navigate('/chat', { state: { id }})}
            style={{ cursor: isHovered ? 'pointer' : 'default' }}
        >
            <p><b>{title}</b> ({model})</p>
        </div>
        <button onClick={onDeleteHandler}>Delete</button>
        <hr />
    </>
}

export function Chats() {
    const navigate = useNavigate();
    const [accountId, setAccountId] = useState();
    const [useranme, setUsername] = useState();
    const [chats, setChats] = useState([]);

    useEffect(() => {
        const cookie = new Cookie();
        const deconstructureCookie = cookie.get('account');
        try {
            setAccountId(deconstructureCookie.accountId);
            setUsername(deconstructureCookie.useranme);
        } catch(error) {
            navigate('/')
        }
        (async() => {
            const response = await httpRequest({ method: 'get', path: '/chats' });
            setChats(response.object);
        })();
    }, []);

    return <>
        <h1>CHATS</h1>
        <hr />
        <CreateNewChatSection />
        <h4>Chats</h4>
        <hr />
        {chats.map((chat, index) => 
            <ChatElement key={chat.id} id={chat.id} title={chat.title} model={chat.model} />
        )}
    </>
}