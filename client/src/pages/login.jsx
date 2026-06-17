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

    return <>
        <h1>LOGIN</h1>
        <form onSubmit={login}>
            <label>USERNAME</label>
            <br />
            <input 
                type="text" 
                onInput={event => setUsername(event.target.value)}
                placeholder='username'
                autoComplete='off'
                required
            />
            <br />

            <label>PASSWORD</label>
            <br />
            <input 
                type={ passwordVisible ? 'text' : 'password'} 
                onInput={event => setPassword(event.target.value)}
                placeholder='password'
                autoComplete='off'
                required
            />
            <button 
                onClick={event => {
                    event.preventDefault();
                    setPasswordVisible(!passwordVisible);
                }}
            >{ passwordVisible ? 'hide' : 'show'}</button>
            <br />
            <input type="submit" value="LOGIN" />
        </form>
        <Link to='/register'>You don't have an account yet ?</Link>
    </>
}