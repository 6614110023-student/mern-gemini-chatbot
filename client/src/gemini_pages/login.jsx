import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Cookie from 'universal-cookie';
import { httpRequest } from '../utilities/httpRequest'

export function Login() {
    const naivigate = useNavigate();
    const [username, setUsername] = useState();
    const [password, setPassword] = useState();
    const [passwordVisible, setPasswordVisible] = useState(false);

    useEffect(() => {
        const cookie = new Cookie();
        if(cookie.get('account')) naivigate('/chats');
    }, []);

    const login = async(event) => {
        event.preventDefault();
        const response = await httpRequest({ 
            method: 'post', 
            path: '/authentication', 
            body: { username, password }
        });
        if(!response.success) return alert(response.message);
        naivigate('/chats');
    }

    return (
        <div style={{ maxWidth: '400px', margin: '100px auto', padding: '30px', fontFamily: 'Arial, sans-serif', border: '1px solid #e0e0e0', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
            <h1 style={{ textAlign: 'center', margin: '0 0 20px 0', color: '#333' }}>LOGIN</h1>
            <form onSubmit={login}>
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>USERNAME</label>
                    <input 
                        type="text" 
                        onInput={event => setUsername(event.target.value)}
                        placeholder='username'
                        autoComplete='off'
                        required
                        style={{ width: '94%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '14px' }}
                    />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>PASSWORD</label>
                    <div style={{ display: 'flex', gap: '5px' }}>
                        <input 
                            type={ passwordVisible ? 'text' : 'password'} 
                            onInput={event => setPassword(event.target.value)}
                            placeholder='password'
                            autoComplete='off'
                            required
                            style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '14px' }}
                        />
                        <button 
                            onClick={event => {
                                event.preventDefault();
                                setPasswordVisible(!passwordVisible);
                            }}
                            style={{ padding: '0 10px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: '#eee', cursor: 'pointer', fontSize: '12px' }}
                        >{ passwordVisible ? 'hide' : 'show'}</button>
                    </div>
                </div>

                <input 
                    type="submit" 
                    value="LOGIN" 
                    style={{ width: '100%', padding: '12px', borderRadius: '4px', border: 'none', backgroundColor: '#007bff', color: 'white', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginBottom: '15px' }}
                />
            </form>
            <div style={{ textAlign: 'center', fontSize: '14px' }}>
                <Link to='/register' style={{ color: '#007bff', textDecoration: 'none' }}>You don't have an account yet ?</Link>
            </div>
        </div>
    );
}