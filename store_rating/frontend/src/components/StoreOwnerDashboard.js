import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StoreOwnerDashboard() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddStore, setShowAddStore] = useState(false);
    const [newStore, setNewStore] = useState({
        name: '',
        description: '',
        address: '',
        phone: '',
        email: '',
        website: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchMyStores();
    }, []);

    const fetchMyStores = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/user/stores');
            setStores(response.data);
        } catch (error) {
            console.error('Error fetching stores:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddStore = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage('');

        try {
            await axios.post('http://localhost:5000/api/stores', newStore);
            setMessage('Store added successfully!');
            setNewStore({
                name: '',
                description: '',
                address: '',
                phone: '',
                email: '',
                website: ''
            });
            setShowAddStore(false);
            fetchMyStores();
        } catch (error) {
            setMessage(error.response?.data?.message || 'Error adding store');
        } finally {
            setSubmitting(false);
        }
    };

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (
            <span key={i} className={i < Math.round(rating || 0) ? 'text-warning' : 'text-muted'}>
                ★
            </span>
        ));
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
            <div className='d-flex justify-content-between align-items-center mb-4'>
                <div>
                    <h2>My Stores</h2>
                    <p className='text-muted'>Manage your stores and view ratings</p>
                </div>
                <button 
                    className='btn btn-primary'
                    onClick={() => setShowAddStore(true)}
                >
                    Add New Store
                </button>
            </div>

            {message && (
                <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-danger'}`}>
                    {message}
                </div>
            )}

            {/* Add Store Form */}
            {showAddStore && (
                <div className='card mb-4'>
                    <div className='card-header'>
                        <h5>Add New Store</h5>
                    </div>
                    <div className='card-body'>
                        <form onSubmit={handleAddStore}>
                            <div className='row'>
                                <div className='col-md-6 mb-3'>
                                    <label htmlFor='name' className='form-label'>Store Name *</label>
                                    <input
                                        type='text'
                                        className='form-control'
                                        id='name'
                                        value={newStore.name}
                                        onChange={(e) => setNewStore({...newStore, name: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className='col-md-6 mb-3'>
                                    <label htmlFor='address' className='form-label'>Address *</label>
                                    <input
                                        type='text'
                                        className='form-control'
                                        id='address'
                                        value={newStore.address}
                                        onChange={(e) => setNewStore({...newStore, address: e.target.value})}
                                        required
                                    />
                                </div>
                            </div>
                            
                            <div className='mb-3'>
                                <label htmlFor='description' className='form-label'>Description</label>
                                <textarea
                                    className='form-control'
                                    id='description'
                                    rows='3'
                                    value={newStore.description}
                                    onChange={(e) => setNewStore({...newStore, description: e.target.value})}
                                ></textarea>
                            </div>
                            
                            <div className='row'>
                                <div className='col-md-4 mb-3'>
                                    <label htmlFor='phone' className='form-label'>Phone</label>
                                    <input
                                        type='tel'
                                        className='form-control'
                                        id='phone'
                                        value={newStore.phone}
                                        onChange={(e) => setNewStore({...newStore, phone: e.target.value})}
                                    />
                                </div>
                                <div className='col-md-4 mb-3'>
                                    <label htmlFor='email' className='form-label'>Email</label>
                                    <input
                                        type='email'
                                        className='form-control'
                                        id='email'
                                        value={newStore.email}
                                        onChange={(e) => setNewStore({...newStore, email: e.target.value})}
                                    />
                                </div>
                                <div className='col-md-4 mb-3'>
                                    <label htmlFor='website' className='form-label'>Website</label>
                                    <input
                                        type='url'
                                        className='form-control'
                                        id='website'
                                        value={newStore.website}
                                        onChange={(e) => setNewStore({...newStore, website: e.target.value})}
                                    />
                                </div>
                            </div>
                            
                            <div className='d-flex gap-2'>
                                <button 
                                    type='submit' 
                                    className='btn btn-primary'
                                    disabled={submitting}
                                >
                                    {submitting ? 'Adding...' : 'Add Store'}
                                </button>
                                <button 
                                    type='button' 
                                    className='btn btn-secondary'
                                    onClick={() => setShowAddStore(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Store List */}
            <div className='row'>
                {stores.length === 0 ? (
                    <div className='col-12'>
                        <div className='alert alert-info'>
                            You haven't added any stores yet. Click "Add New Store" to get started!
                        </div>
                    </div>
                ) : (
                    stores.map(store => (
                        <div key={store.id} className='col-md-6 col-lg-4 mb-4'>
                            <div className='card h-100'>
                                <div className='card-body'>
                                    <h5 className='card-title'>{store.name}</h5>
                                    <p className='card-text'>{store.description}</p>
                                    <p className='card-text'>
                                        <small className='text-muted'>
                                            📍 {store.address}
                                        </small>
                                    </p>
                                    {store.phone && (
                                        <p className='card-text'>
                                            <small className='text-muted'>
                                                📞 {store.phone}
                                            </small>
                                        </p>
                                    )}
                                    <div className='mb-2'>
                                        {renderStars(store.average_rating)}
                                        <span className='ms-2'>
                                            {store.average_rating ? store.average_rating.toFixed(1) : 'No ratings'} 
                                            ({store.total_ratings || 0} ratings)
                                        </span>
                                    </div>
                                    <button 
                                        className='btn btn-outline-primary btn-sm'
                                        onClick={() => {
                                            // TODO: Implement store details view
                                            alert('Store details view coming soon!');
                                        }}
                                    >
                                        View Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default StoreOwnerDashboard;
