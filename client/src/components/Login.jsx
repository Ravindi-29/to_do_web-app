import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [role, setRole] = useState('user');

    const [showVerification, setShowVerification] = useState(false);
    const [verificationCode, setVerificationCode] = useState('');

    const [error, setError] = useState('');

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isLogin) {
                // Handling Login
                const res = await api.post('/auth/login', { email, password });
                if (res.data.requireVerification) {
                    setShowVerification(true);
                } else {
                    login(res.data.user, res.data.token);
                    navigate('/');
                }
            } else {
                // Handling Register
                await api.post('/auth/register', { username, email, password, role });
                setIsLogin(true);
                setError('Registration successful! Please login.');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred');
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/verify-code', { email, code: verificationCode });
            login(res.data.user, res.data.token);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid code');
        }
    };

    if (showVerification) {
        return (
            <div className="auth-container">
                <h2>Admin Verification</h2>
                <p className="subtitle">Enter the code sent to your email.</p>
                <form onSubmit={handleVerify}>
                    <div className="form-group">
                        <label>Verification Code</label>
                        <input
                            type="text"
                            required
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value)}
                        />
                    </div>
                    {error && <div className="error-message">{error}</div>}
                    <button type="submit" className="btn-primary">Verify & Login</button>
                </form>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <h2>{isLogin ? 'Welcome Back' : 'Create an Account'}</h2>
            <p className="subtitle">
                {isLogin ? 'Sign in to access your dashboard' : 'Sign up to create your task lists'}
            </p>

            <form onSubmit={handleSubmit}>
                {!isLogin && (
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                )}
                <div className="form-group">
                    <label>Email</label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                {!isLogin && (
                    <div className="form-group">
                        <label>Role</label>
                        <select value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                )}

                {error && <div className="error-message">{error}</div>}

                <button type="submit" className="btn-primary">
                    {isLogin ? 'Login' : 'Register'}
                </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: '0.9rem', marginTop: '10px' }}>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <span
                    style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '500' }}
                    onClick={() => {
                        setIsLogin(!isLogin);
                        setError('');
                    }}
                >
                    {isLogin ? 'Sign up' : 'Log in'}
                </span>
            </p>
        </div>
    );
};

export default Login;
