import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

// Components for different user roles
import UserDashboard from '../components/UserDashboard';
import StoreOwnerDashboard from '../components/StoreOwnerDashboard';
import AdminDashboard from '../components/AdminDashboard';

function Dashboard() {
    const { user, logout } = useAuth();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(false);
    }, []);

    if (loading) {
        return (
            <div className='d-flex justify-content-center align-items-center vh-100'>
                <div className='spinner-border' role='status'>
                    <span className='visually-hidden'>Loading...</span>
                </div>
            </div>
        );
    }

    const renderDashboard = () => {
        switch (user.role) {
            case 'admin':
                return <AdminDashboard />;
            case 'store_owner':
                return <StoreOwnerDashboard />;
            case 'user':
            default:
                return <UserDashboard />;
        }
    };

    return (
        <div className='min-vh-100 bg-light'>
            {/* Navigation Bar */}
            <nav className='navbar navbar-expand-lg navbar-dark bg-primary'>
                <div className='container'>
                    <a className='navbar-brand' href='#'>
                        Store Rating Platform
                    </a>
                    
                    <div className='navbar-nav ms-auto'>
                        <div className='nav-item dropdown'>
                            <a 
                                className='nav-link dropdown-toggle' 
                                href='#' 
                                role='button' 
                                data-bs-toggle='dropdown'
                            >
                                {user.firstName} {user.lastName} ({user.role})
                            </a>
                            <ul className='dropdown-menu'>
                                <li>
                                    <button 
                                        className='dropdown-item' 
                                        onClick={logout}
                                    >
                                        Logout
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className='container mt-4'>
                {renderDashboard()}
            </div>
        </div>
    );
}

export default Dashboard;
