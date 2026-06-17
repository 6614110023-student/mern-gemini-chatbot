import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Cookie from 'universal-cookie';
import { httpRequest } from '../utilities/httpRequest';

export function Register() {
    const navigate = useNavigate();
    const [username, setUsername] = useState();
    const [password, setPassword] = useState();
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState();
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
    const [autoLogin, setAutoLogin] = useState(false);

    useEffect(() => {
        const cookie = new Cookie();
        if(cookie.get('account')) navigate('/chats');
    }, []);

    const register = async(event) => {
        event.preventDefault();
        const registerResponse = await httpRequest({
            method: 'post',
            path: '/account',
            body: { username, password }
        });
        if(!registerResponse.success) 
            return alert(registerResponse.message);
        
        if(!autoLogin) return navigate('/');
        await httpRequest({
            method: 'post',
            path: '/authentication',
            body: { username, password }
        });
        navigate('/chats');
    }

    return (
        <div style={{ maxWidth: '400px', margin: '60px auto', padding: '30px', fontFamily: 'Arial, sans-serif', border: '1px solid #e0e0e0', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
            <h1 style={{ textAlign: 'center', margin: '0 0 20px 0', color: '#333' }}>REGISTER</h1>
            <form onSubmit={register}>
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

                <div style={{ marginBottom: '15px' }}>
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

                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>CONFIRM PASSWORD</label>
                    <div style={{ display: 'flex', gap: '5px' }}>
                        <input 
                            type={ confirmPasswordVisible ? 'text' : 'password'}
                            onInput={event => setConfirmPassword(event.target.value)}
                            placeholder='confirm password'
                            autoComplete='off'
                            required  
                            style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '14px' }}
                        />
                        <button 
                            onClick={event => {
                                event.preventDefault();
                                setConfirmPasswordVisible(!confirmPasswordVisible);
                            }}
                            style={{ padding: '0 10px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: '#eee', cursor: 'pointer', fontSize: '12px' }}
                        >{ confirmPasswordVisible ? 'hide' : 'show'}</button>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '20px' }}>
                    <input 
                        type="checkbox" 
                        onChange={event => setAutoLogin(event.target.checked)}
                        id="autoLoginCheck"
                    />
                    <label htmlFor="autoLoginCheck" style={{ fontSize: '14px', color: '#555', cursor: 'pointer' }}>auto login ?</label>
                </div>

                <input 
                    type="submit" 
                    value="REGISTER" 
                    style={{ width: '100%', padding: '12px', borderRadius: '4px', border: 'none', backgroundColor: '#28a745', color: 'white', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginBottom: '15px' }}
                />
            </form>
            <div style={{ textAlign: 'center', fontSize: '14px' }}>
                <Link to='/' style={{ color: '#007bff', textDecoration: 'none' }}>Already have an account?</Link>
            </div>
        </div>
    );
}