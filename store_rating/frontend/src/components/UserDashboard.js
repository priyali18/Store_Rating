import React, { useState, useEffect } from 'react';
import axios from 'axios';

function UserDashboard() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedStore, setSelectedStore] = useState(null);
    const [rating, setRating] = useState(5);
    const [review, setReview] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchStores();
    }, []);

    const fetchStores = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/stores');
            setStores(response.data);
        } catch (error) {
            console.error('Error fetching stores:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRatingSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage('');

        try {
            await axios.post('http://localhost:5000/api/ratings', {
                storeId: selectedStore.id,
                rating: rating,
                review: review
            });
            setMessage('Rating submitted successfully!');
            setReview('');
            setRating(5);
            fetchStores(); // Refresh stores to update ratings
        } catch (error) {
            setMessage(error.response?.data?.message || 'Error submitting rating');
        } finally {
            setSubmitting(false);
        }
    };

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (
            <span key={i} className={i < rating ? 'text-warning' : 'text-muted'}>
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
            <h2>Welcome to Store Rating Platform</h2>
            <p className='text-muted'>Browse stores and submit your ratings</p>

            {/* Store List */}
            <div className='row'>
                {stores.map(store => (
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
                                    {renderStars(Math.round(store.average_rating || 0))}
                                    <span className='ms-2'>
                                        ({store.total_ratings || 0} ratings)
                                    </span>
                                </div>
                                <button 
                                    className='btn btn-primary btn-sm'
                                    onClick={() => setSelectedStore(store)}
                                    data-bs-toggle='modal'
                                    data-bs-target='#ratingModal'
                                >
                                    Rate This Store
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Rating Modal */}
            {selectedStore && (
                <div className='modal fade' id='ratingModal' tabIndex='-1'>
                    <div className='modal-dialog'>
                        <div className='modal-content'>
                            <div className='modal-header'>
                                <h5 className='modal-title'>Rate {selectedStore.name}</h5>
                                <button 
                                    type='button' 
                                    className='btn-close' 
                                    data-bs-dismiss='modal'
                                ></button>
                            </div>
                            <form onSubmit={handleRatingSubmit}>
                                <div className='modal-body'>
                                    {message && (
                                        <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-danger'}`}>
                                            {message}
                                        </div>
                                    )}
                                    
                                    <div className='mb-3'>
                                        <label className='form-label'>Rating</label>
                                        <div>
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <button
                                                    key={star}
                                                    type='button'
                                                    className={`btn btn-sm me-1 ${rating >= star ? 'btn-warning' : 'btn-outline-warning'}`}
                                                    onClick={() => setRating(star)}
                                                >
                                                    ★
                                                </button>
                                            ))}
                                            <span className='ms-2'>{rating} star{rating !== 1 ? 's' : ''}</span>
                                        </div>
                                    </div>
                                    
                                    <div className='mb-3'>
                                        <label htmlFor='review' className='form-label'>Review (Optional)</label>
                                        <textarea
                                            className='form-control'
                                            id='review'
                                            rows='3'
                                            value={review}
                                            onChange={(e) => setReview(e.target.value)}
                                            placeholder='Share your experience...'
                                        ></textarea>
                                    </div>
                                </div>
                                <div className='modal-footer'>
                                    <button 
                                        type='button' 
                                        className='btn btn-secondary' 
                                        data-bs-dismiss='modal'
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type='submit' 
                                        className='btn btn-primary'
                                        disabled={submitting}
                                    >
                                        {submitting ? 'Submitting...' : 'Submit Rating'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserDashboard;
