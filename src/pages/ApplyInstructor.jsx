import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import './ApplyInstructor.css';

const ApplyInstructor = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [hasApplied, setHasApplied] = useState(false);
    const [applicationStatus, setApplicationStatus] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        qualification: '',
        experience: ''
    });
    const [msg, setMsg] = useState('');

    useEffect(() => {
        if (user) {
            checkStatus();
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || ''
            }));
        }
    }, [user]);

    const checkStatus = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5004/api/auth/application-status', {
                headers: { 'x-auth-token': token }
            });
            if (res.data.hasApplied) {
                setHasApplied(true);
                setApplicationStatus(res.data.status);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5004/api/auth/apply-instructor', formData, {
                headers: { 'x-auth-token': token }
            });
            setHasApplied(true);
            setApplicationStatus('pending');
            // Scroll to top
            window.scrollTo(0, 0);
        } catch (err) {
            console.error(err);
            setMsg(err.response?.data?.msg || 'Error submitting application');
        }
    };

    if (loading) return <div className="loading-state"><div className="loader"></div></div>;

    if (hasApplied) {
        return (
            <div className="apply-instructor-page">
                <div className="container">
                    <div className="applied-state fade-in">
                        {applicationStatus === 'approved' ? (
                            <CheckCircle size={80} className="applied-icon" style={{color: '#059669'}} />
                        ) : applicationStatus === 'rejected' ? (
                            <AlertTriangle size={80} className="applied-icon" style={{color: '#dc2626'}} />
                        ) : (
                            <Clock size={80} className="applied-icon" style={{color: '#d97706'}} />
                        )}
                        
                        <h2>
                            {applicationStatus === 'pending' ? 'Application Submitted!' 
                            : applicationStatus === 'approved' ? 'Application Approved!' 
                            : 'Application Update'}
                        </h2>
                        
                        <p>
                            {applicationStatus === 'pending' ? 'Your application to become an instructor has been received and is currently under review.' 
                            : applicationStatus === 'approved' ? 'Congratulations! You are now an instructor.' 
                            : 'There was an update regarding your application.'}
                        </p>
                        
                        <div className={`status-badge status-${applicationStatus}`}>
                            Status: {applicationStatus}
                        </div>
                        
                        <button className="btn btn-primary" onClick={() => navigate('/dashboard')} style={{marginTop: '1.5rem'}}>
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="apply-instructor-page">
            {/* Banner Section */}
            <section className="page-banner">
                <div className="banner-overlay"></div>
                <div className="container banner-content">
                    <h1 className="banner-title">Become an Instructor</h1>
                    <p className="banner-subtitle">Share your knowledge and inspire students worldwide. Join our community of educators.</p>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div className="application-form-container fade-in">
                        {msg && <div style={{background: '#fee2e2', color: '#dc2626', padding: '1rem', borderRadius: '8px', marginBottom: '1rem'}}>{msg}</div>}
                        <form onSubmit={handleSubmit}>
                            {/* Single Grid for Top 4 Fields */}
                            <div className="form-grid">
                                <div className="form-group">
                                    <label className="form-label">Full Name</label>
                                    <input type="text" name="name" className="form-input" value={formData.name} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Email Address</label>
                                    <input type="email" name="email" className="form-input" value={formData.email} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Phone Number</label>
                                    <input type="tel" name="phoneNumber" className="form-input" value={formData.phoneNumber} onChange={handleChange} required placeholder="e.g. +91 9876543210" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Qualification</label>
                                    <input type="text" name="qualification" className="form-input" value={formData.qualification} onChange={handleChange} required placeholder="e.g. M.Tech in CS" />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">What do you want to teach? (Short Bio & Experience)</label>
                                <textarea 
                                    name="experience" 
                                    className="form-input" 
                                    rows="5" 
                                    value={formData.experience} 
                                    onChange={handleChange} 
                                    required 
                                    placeholder="Tell us about your expertise and what topics you plan to cover..."
                                ></textarea>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{width: '100%', padding: '1rem', fontSize: '1.1rem', marginTop: '1rem'}}>
                                Submit Application
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ApplyInstructor;
