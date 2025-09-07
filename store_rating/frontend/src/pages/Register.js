import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import 'bootstrap/dist/css/bootstrap.min.css';

function Register() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        role: 'user'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Validation
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters long');
            setLoading(false);
            return;
        }

        const result = await register({
            username: formData.username,
            email: formData.email,
            password: formData.password,
            firstName: formData.firstName,
            lastName: formData.lastName,
            role: formData.role
        });

        if (result.success) {
            navigate('/login', { 
                state: { message: 'Registration successful! Please log in.' } 
            });
        } else {
            setError(result.message);
        }
        setLoading(false);
    };

    return (
        <div className='d-flex vh-100 justify-content-center align-items-center bg-light'>
            <div className='p-4 bg-white rounded shadow' style={{ width: '400px' }}>
                <h2 className='text-center mb-4'>Create Account</h2>
                
                {error && (
                    <div className='alert alert-danger' role='alert'>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className='row mb-3'>
                        <div className='col-md-6'>
                            <label htmlFor='firstName' className='form-label'>First Name</label>
                            <input
                                type='text'
                                className='form-control'
                                id='firstName'
                                name='firstName'
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className='col-md-6'>
                            <label htmlFor='lastName' className='form-label'>Last Name</label>
                            <input
                                type='text'
                                className='form-control'
                                id='lastName'
                                name='lastName'
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className='mb-3'>
                        <label htmlFor='username' className='form-label'>Username</label>
                        <input
                            type='text'
                            className='form-control'
                            id='username'
                            name='username'
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className='mb-3'>
                        <label htmlFor='email' className='form-label'>Email</label>
                        <input
                            type='email'
                            className='form-control'
                            id='email'
                            name='email'
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className='mb-3'>
                        <label htmlFor='role' className='form-label'>Account Type</label>
                        <select
                            className='form-select'
                            id='role'
                            name='role'
                            value={formData.role}
                            onChange={handleChange}
                        >
                            <option value='user'>Normal User</option>
                            <option value='store_owner'>Store Owner</option>
                        </select>
                    </div>

                    <div className='mb-3'>
                        <label htmlFor='password' className='form-label'>Password</label>
                        <input
                            type='password'
                            className='form-control'
                            id='password'
                            name='password'
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className='mb-3'>
                        <label htmlFor='confirmPassword' className='form-label'>Confirm Password</label>
                        <input
                            type='password'
                            className='form-control'
                            id='confirmPassword'
                            name='confirmPassword'
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button 
                        type='submit' 
                        className='btn btn-primary w-100 mb-3'
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <div className='text-center'>
                    <p className='mb-0'>
                        Already have an account? <Link to='/login'>Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;
