import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import './InventoryForm.css';

const InventoryForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = Boolean(id);

    const [formData, setFormData] = useState({
        itemId: '',
        name: '',
        category: '',
        pricePerUnit: '',
        availableQuantity: '',
        minStockLevel: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit) {
            fetchItem();
        }
    }, [id]);

    const fetchItem = async () => {
        try {
            const { data } = await api.get(`/inventory/${id}`);
            setFormData({
                itemId: data.itemId,
                name: data.name,
                category: data.category,
                pricePerUnit: data.pricePerUnit,
                availableQuantity: data.availableQuantity,
                minStockLevel: data.minStockLevel
            });
        } catch (error) {
            setError('Error loading item');
        }
    };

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

        try {
            if (isEdit) {
                await api.put(`/inventory/${id}`, formData);
            } else {
                await api.post('/inventory', formData);
            }
            navigate('/inventory');
        } catch (error) {
            setError(error.response?.data?.message || 'Error saving item');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">
            <div className="form-card">
                <h1>{isEdit ? 'Edit Inventory Item' : 'Add New Inventory Item'}</h1>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Item ID</label>
                            <input
                                type="text"
                                name="itemId"
                                className="form-control"
                                value={formData.itemId}
                                onChange={handleChange}
                                placeholder="Leave empty for auto-generation"
                                disabled={isEdit}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Item Name *</label>
                            <input
                                type="text"
                                name="name"
                                className="form-control"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Category *</label>
                            <select
                                name="category"
                                className="form-control"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Category</option>
                                <option value="Electronics">Electronics</option>
                                <option value="Furniture">Furniture</option>
                                <option value="Stationery">Stationery</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Price Per Unit (₹) *</label>
                            <input
                                type="number"
                                name="pricePerUnit"
                                className="form-control"
                                value={formData.pricePerUnit}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Available Quantity *</label>
                            <input
                                type="number"
                                name="availableQuantity"
                                className="form-control"
                                value={formData.availableQuantity}
                                onChange={handleChange}
                                min="0"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Minimum Stock Level *</label>
                            <input
                                type="number"
                                name="minStockLevel"
                                className="form-control"
                                value={formData.minStockLevel}
                                onChange={handleChange}
                                min="0"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Saving...' : isEdit ? 'Update Item' : 'Add Item'}
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => navigate('/inventory')}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InventoryForm;
