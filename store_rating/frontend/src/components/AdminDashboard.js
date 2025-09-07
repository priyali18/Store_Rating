import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('users');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [usersResponse, storesResponse] = await Promise.all([
                axios.get('http://localhost:5000/api/admin/users'),
                axios.get('http://localhost:5000/api/stores')
            ]);
            setUsers(usersResponse.data);
            setStores(storesResponse.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getRoleBadgeClass = (role) => {
        switch (role) {
            case 'admin':
                return 'badge bg-danger';
            case 'store_owner':
                return 'badge bg-warning';
            case 'user':
                return 'badge bg-primary';
            default:
                return 'badge bg-secondary';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    if (loading) {
        return (
            <div className='d-flex justify-content-center'>
                <div className='spinner-border' role='status'>
                    <span className='visually-hidden'>Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div>
            <h2>Admin Dashboard</h2>
            <p className='text-muted'>Manage users and monitor platform activity</p>

            {/* Statistics Cards */}
            <div className='row mb-4'>
                <div className='col-md-3'>
                    <div className='card bg-primary text-white'>
                        <div className='card-body'>
                            <h5 className='card-title'>Total Users</h5>
                            <h3>{users.length}</h3>
                        </div>
                    </div>
                </div>
                <div className='col-md-3'>
                    <div className='card bg-success text-white'>
                        <div className='card-body'>
                            <h5 className='card-title'>Total Stores</h5>
                            <h3>{stores.length}</h3>
                        </div>
                    </div>
                </div>
                <div className='col-md-3'>
                    <div className='card bg-warning text-white'>
                        <div className='card-body'>
                            <h5 className='card-title'>Store Owners</h5>
                            <h3>{users.filter(u => u.role === 'store_owner').length}</h3>
                        </div>
                    </div>
                </div>
                <div className='col-md-3'>
                    <div className='card bg-info text-white'>
                        <div className='card-body'>
                            <h5 className='card-title'>Regular Users</h5>
                            <h3>{users.filter(u => u.role === 'user').length}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <ul className='nav nav-tabs mb-4'>
                <li className='nav-item'>
                    <button 
                        className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveTab('users')}
                    >
                        Users ({users.length})
                    </button>
                </li>
                <li className='nav-item'>
                    <button 
                        className={`nav-link ${activeTab === 'stores' ? 'active' : ''}`}
                        onClick={() => setActiveTab('stores')}
                    >
                        Stores ({stores.length})
                    </button>
                </li>
            </ul>

            {/* Users Tab */}
            {activeTab === 'users' && (
                <div className='card'>
                    <div className='card-header'>
                        <h5>All Users</h5>
                    </div>
                    <div className='card-body'>
                        <div className='table-responsive'>
                            <table className='table table-striped'>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Username</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Joined</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user.id}>
                                            <td>{user.id}</td>
                                            <td>{user.username}</td>
                                            <td>{user.first_name} {user.last_name}</td>
                                            <td>{user.email}</td>
                                            <td>
                                                <span className={getRoleBadgeClass(user.role)}>
                                                    {user.role.replace('_', ' ').toUpperCase()}
                                                </span>
                                            </td>
                                            <td>{formatDate(user.created_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Stores Tab */}
            {activeTab === 'stores' && (
                <div className='card'>
                    <div className='card-header'>
                        <h5>All Stores</h5>
                    </div>
                    <div className='card-body'>
                        <div className='table-responsive'>
                            <table className='table table-striped'>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Owner</th>
                                        <th>Address</th>
                                        <th>Rating</th>
                                        <th>Total Ratings</th>
                                        <th>Created</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stores.map(store => (
                                        <tr key={store.id}>
                                            <td>{store.id}</td>
                                            <td>{store.name}</td>
                                            <td>{store.owner_name}</td>
                                            <td>{store.address}</td>
                                            <td>
                                                {store.average_rating ? (
                                                    <span>
                                                        {store.average_rating.toFixed(1)} ⭐
                                                    </span>
                                                ) : (
                                                    <span className='text-muted'>No ratings</span>
                                                )}
                                            </td>
                                            <td>{store.total_ratings || 0}</td>
                                            <td>{formatDate(store.created_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;
