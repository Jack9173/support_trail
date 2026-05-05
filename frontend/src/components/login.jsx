import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // Use standard axios here to get the initial tokens
            const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/token/`, {
                username,
                password
            });
            
            localStorage.setItem('access_token', response.data.access);
            localStorage.setItem('refresh_token', response.data.refresh);
            
            navigate('/');
        } catch (err) {
            setError('Invalid credentials. Please try again.');
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#13131a' }}>
            <div style={{ backgroundColor: '#1e1e2d', padding: '40px', borderRadius: '12px', width: '400px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
                <h2 style={{ color: '#fff', textAlign: 'center', marginBottom: '24px' }}>System Login</h2>
                
                {error && <p style={{ color: '#ff6b6b', textAlign: 'center' }}>{error}</p>}
                
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <input 
                        type="text" 
                        placeholder="Username" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={{ padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#2b2b3d', color: '#fff' }}
                        required
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#2b2b3d', color: '#fff' }}
                        required
                    />
                    <button 
                        type="submit" 
                        style={{ padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#6c5ce7', color: '#fff', fontWeight: 'bold', cursor: 'pointer', marginTop: '8px' }}
                    >
                        Sign In
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;