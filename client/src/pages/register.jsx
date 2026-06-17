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

    return <>
        <h1>REGISTER</h1>
        <form onSubmit={register}>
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
            <label>CONFIRM PASSWORD</label>
            <br />
            <input 
                type={ confirmPasswordVisible ? 'text' : 'password'}
                onInput={event => setConfirmPassword(event.target.value)}
                placeholder='confirm password'
                autoComplete='off'
                required  
            />
            <button 
                onClick={event => {
                    event.preventDefault();
                    setConfirmPasswordVisible(!confirmPasswordVisible);
                }}
            >{ confirmPasswordVisible ? 'hide' : 'show'}</button>
            <br />
            <input 
                type="checkbox" 
                onChange={event => setAutoLogin(event.target.checked)}
            />
            <label>auto login ?</label>
            <br />
            <input type="submit" value="REGISTER" />
        </form>
        <Link to='/'>Already have an account?</Link>
    </>
}