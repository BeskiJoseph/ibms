import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import './UserForm.css';

const UserForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user: currentUser } = useContext(AuthContext);
    const [loading, setLoading] = useState(id ? true : false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'Staff',
        status: 'active'
    });

    useEffect(() => {
        if (id) {
            fetchUser();
        }
    }, [id]);

    const fetchUser = async () => {
        try {
            const { data } = await api.get(`/users/${id}`);
            setFormData({
                name: data.name,
                email: data.email,
                password: '',
                confirmPassword: '',
                role: data.role,
                status: data.status
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Error fetching user');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.name || !formData.email) {
            setError('Please fill in all required fields');
            return;
        }

        // For new user, password is required
        if (!id && !formData.password) {
            setError('Password is required for new users');
            return;
        }

        // If password is provided, it must match confirmation
        if (formData.password && formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password && formData.password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        try {
            setLoading(true);
            
            if (id) {
                // Update user
                const updateData = {
                    name: formData.name,
                    email: formData.email,
                    role: formData.role,
                    status: formData.status
                };
                
                // Only include password if it was changed
                if (formData.password) {
                    updateData.password = formData.password;
                }

                await api.put(`/users/${id}`, updateData);
                alert('User updated successfully!');
            } else {
                // Create new user
                await api.post('/users', {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role,
                    status: formData.status
                });
                alert('User created successfully!');
            }
            
            navigate('/users');
        } catch (err) {
            setError(err.response?.data?.message || 'Error saving user');
        } finally {
            setLoading(false);
        }
    };

    if (currentUser?.role !== 'Admin') {
        return <div className="error-message">You do not have permission to manage users</div>;
    }

    if (loading && id) {
        return <div className="spinner"></div>;
    }

    return (
        <div className="form-container">
            <div className="form-card">
                <div className="form-header">
                    <h2>{id ? 'Edit User' : 'Add New User'}</h2>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Full Name *</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter user's full name"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email Address *</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter email address"
                            required
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="password">{id ? 'New Password (leave blank to keep current)' : 'Password'} {!id && '*'}</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder={id ? 'Leave blank to keep current password' : 'Enter password'}
                                required={!id}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">{id ? 'Confirm New Password' : 'Confirm Password'} {!id && '*'}</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder={id ? 'Leave blank to keep current password' : 'Confirm password'}
                                required={!id}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="role">Role *</label>
                            <select
                                id="role"
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                required
                            >
                                <option value="Staff">Staff</option>
                                <option value="Admin">Admin</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="status">
                                Status {formData.role === 'Admin' && '(Cannot be changed for Admin)'}
                            </label>
                            <select
                                id="status"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                required
                                disabled={formData.role === 'Admin'}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => navigate('/users')}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? (id ? 'Updating...' : 'Creating...') : (id ? 'Update User' : 'Create User')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UserForm;
