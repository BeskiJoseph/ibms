import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import './InventoryList.css';

const InventoryList = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchItems();
    }, [search, categoryFilter, statusFilter]);

    const fetchItems = async () => {
        try {
            const params = {};
            if (search) params.search = search;
            if (categoryFilter) params.category = categoryFilter;
            if (statusFilter) params.status = statusFilter;

            const { data } = await api.get('/inventory', { params });
            setItems(data);
        } catch (error) {
            console.error('Error fetching inventory:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await api.delete(`/inventory/${id}`);
                fetchItems();
            } catch (error) {
                alert(error.response?.data?.message || 'Error deleting item');
            }
        }
    };

    const getStockBadge = (item) => {
        if (item.status === 'out-of-stock') {
            return <span className="badge badge-danger">Out of Stock</span>;
        }
        if (item.isLowStock) {
            return <span className="badge badge-warning">Low Stock</span>;
        }
        return <span className="badge badge-success">In Stock</span>;
    };

    if (loading) {
        return <div className="spinner"></div>;
    }

    return (
        <div className="inventory-container">
            <div className="inventory-header">
                <h1>Inventory Management</h1>
                <Link to="/inventory/new" className="btn btn-primary">
                    Add New Item
                </Link>
            </div>

            <div className="inventory-filters">
                <input
                    type="text"
                    className="form-control"
                    placeholder="Search by name or item ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select
                    className="form-control"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="">All Categories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Stationery">Stationery</option>
                </select>
                <select
                    className="form-control"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="out-of-stock">Out of Stock</option>
                </select>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Item ID</th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Available Qty</th>
                            <th>Min Stock</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.length > 0 ? (
                            items.map((item) => (
                                <tr key={item._id}>
                                    <td><strong>{item.itemId}</strong></td>
                                    <td>{item.name}</td>
                                    <td>{item.category}</td>
                                    <td><strong>₹{item.pricePerUnit}</strong></td>
                                    <td>{item.availableQuantity}</td>
                                    <td>{item.minStockLevel}</td>
                                    <td>{getStockBadge(item)}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <Link to={`/inventory/edit/${item._id}`} className="btn btn-sm btn-outline">
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(item._id)}
                                                className="btn btn-sm btn-danger"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="8" className="text-center text-muted">
                                    No items found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InventoryList;
