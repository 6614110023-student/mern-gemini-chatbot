import { useState, useEffect} from 'react';
import { useNavigate } from 'react-router-dom';
import Cookie from 'universal-cookie';
import { httpRequest } from '../utilities/httpRequest';

// UI Button Styles เพื่อนํามาใช้ซ้ำ
const btnStyle = { padding: '8px 12px', borderRadius: '4px', border: '1px solid #ccc', cursor: 'pointer', backgroundColor: '#fff' };
const dangerBtnStyle = { ...btnStyle, backgroundColor: '#dc3545', color: '#white', borderColor: '#dc3545' };

function DeleteAccountButton() {
    const navigate = useNavigate();
    const onClickHandler = async() => {
        await httpRequest({ method: 'delete', path: '/account' });
        navigate('/');
    }
    return <button onClick={onClickHandler} style={{...dangerBtnStyle, color: 'white'}}>Delete Account</button>
}
function LogoutButton() {
    const navigate = useNavigate();
    const onClickHandler = async() => {
        await httpRequest({ method: 'delete', path: '/authentication' });
        navigate('/');
    }
    return <button onClick={onClickHandler} style={btnStyle}>Logout</button>
}
function ClearChatsButton() {
    const onClearHandler = async() => {
        await httpRequest({
            method: 'delete',
            path: '/chats'
        });
        window.location.reload();
    }
    return <button onClick={onClearHandler} style={dangerBtnStyle}>Clear All Chats</button>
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
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
            <button onClick={onVisibleHandler} style={{...btnStyle, backgroundColor: '#28a745', color: 'white', borderColor: '#28a745'}}>+ Create New Chat</button>
            <ClearChatsButton />
            <DeleteAccountButton />
            <LogoutButton/>
        </div>
        { visible && <div style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '5px', backgroundColor: '#f8f9fa', marginBottom: '20px' }}>
            <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>AI Model</label>
                <select value={model} onChange={event => setModel(event.target.value)} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}>
                    <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                    <option value="gemini-3.1-flash-lite">Gemini 3.5 Flash Lite</option>
                    <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                </select>
            </div>
            <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Chat Name</label>
                <input 
                    type="text"
                    value={title}
                    onChange={event => setTitle(event.target.value)} 
                    placeholder='chat title'
                    autoComplete='off'
                    style={{ width: '96%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
            </div>
            <button onClick={onCreateHandler} style={{...btnStyle, backgroundColor: '#007bff', color: 'white', borderColor: '#007bff', width: '100%' }}>Create</button>
        </div>}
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
    return (
        <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            padding: '12px 15px', 
            border: '1px solid #eee', 
            borderRadius: '6px', 
            marginBottom: '10px',
            backgroundColor: isHovered ? '#f1f3f5' : '#fff',
            transition: 'background-color 0.2s'
        }}>
            <div
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)} 
                onClick={() => navigate('/chat', { state: { id }})}
                style={{ cursor: isHovered ? 'pointer' : 'default', flex: 1 }}
            >
                <p style={{ margin: 0, fontSize: '16px' }}><b>{title}</b> <span style={{ color: '#666', fontSize: '14px' }}>({model})</span></p>
            </div>
            <button onClick={onDeleteHandler} style={{...dangerBtnStyle, padding: '5px 10px', fontSize: '14px', color: 'white'}}>Delete</button>
        </div>
    );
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

    return (
        <div style={{ maxWidth: '700px', margin: '40px auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '20px' }}>
                <h1 style={{ margin: 0, color: '#333' }}>CHATS</h1>
                <span style={{ color: '#666' }}>Welcome, <b>{useranme}</b></span>
            </div>
            
            <CreateNewChatSection />
            
            <h4 style={{ marginBottom: '10px', color: '#495057' }}>Your Chat History</h4>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                {chats.length === 0 ? (
                    <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>No chats available. Create one above!</p>
                ) : (
                    chats.map((chat, index) => 
                        <ChatElement key={chat.id} id={chat.id} title={chat.title} model={chat.model} />
                    )
                )}
            </div>
        </div>
    );
}