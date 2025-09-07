import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import 'bootstrap/dist/css/bootstrap.min.css';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Check for success message from registration
    useEffect(() => {
        if (location.state?.message) {
            setError(location.state.message);
        }
    }, [location.state]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(email, password);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
        }
        setLoading(false);
    };

    return (
        <div className='d-flex vh-100 justify-content-center align-items-center bg-light'>
            <div className='p-4 bg-white rounded shadow' style={{ width: '400px' }}>
                <h2 className='text-center mb-4'>Sign In</h2>
                
                {error && (
                    <div className={`alert ${error.includes('successful') ? 'alert-success' : 'alert-danger'}`} role='alert'>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className='mb-3'>
                        <label htmlFor='email' className='form-label'>Email</label>
                        <input
                            type='email'
                            className='form-control'
                            id='email'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className='mb-3'>
                        <label htmlFor='password' className='form-label'>Password</label>
                        <input
                            type='password'
                            className='form-control'
                            id='password'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    
                    <button 
                        type='submit' 
                        className='btn btn-primary w-100 mb-3'
                        disabled={loading}
                    >
                        {loading ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>

                <div className='text-center'>
                    <p className='mb-0'>
                        Don't have an account? <Link to='/register'>Sign up</Link>
                    </p>
                </div>

                <div className='mt-3 p-3 bg-light rounded'>
                    <small className='text-muted'>
                        <strong>Demo Accounts:</strong><br/>
                        Admin: admin@store-rating.com / admin123<br/>
                        Store Owner: owner@example.com / password123<br/>
                        User: user@example.com / password123
                    </small>
                </div>
            </div>
        </div>
    );
}

export default Login;
