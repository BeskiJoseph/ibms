import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './CreateBill.css';

const CreateBill = () => {
    const navigate = useNavigate();
    const [customerName, setCustomerName] = useState('Walk-in Customer');
    const [inventory, setInventory] = useState([]);
    const [selectedItems, setSelectedItems] = useState([]);
    const [discount, setDiscount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        try {
            const { data } = await api.get('/inventory', { params: { status: 'active' } });
            setInventory(data.filter(item => item.availableQuantity > 0));
        } catch (error) {
            console.error('Error fetching inventory:', error);
        }
    };

    const addItem = () => {
        setSelectedItems([...selectedItems, { itemId: '', quantity: 1 }]);
    };

    const removeItem = (index) => {
        setSelectedItems(selectedItems.filter((_, i) => i !== index));
    };

    const updateItem = (index, field, value) => {
        const updated = [...selectedItems];
        updated[index][field] = value;
        setSelectedItems(updated);
    };

    const getItemDetails = (itemId) => {
        return inventory.find(item => item.itemId === itemId);
    };

    const calculateSubtotal = () => {
        return selectedItems.reduce((total, item) => {
            const details = getItemDetails(item.itemId);
            if (details) {
                return total + (details.pricePerUnit * item.quantity);
            }
            return total;
        }, 0);
    };

    const calculateTax = (subtotal) => {
        return (subtotal * 18) / 100; // 18% tax
    };

    const calculateTotal = () => {
        const subtotal = calculateSubtotal();
        const tax = calculateTax(subtotal);
        return subtotal + tax - discount;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (selectedItems.length === 0) {
            setError('Please add at least one item');
            return;
        }

        if (selectedItems.some(item => !item.itemId)) {
            setError('Please select items for all rows');
            return;
        }

        setLoading(true);

        try {
            const billData = {
                customerName,
                items: selectedItems,
                discount: parseFloat(discount) || 0,
                paymentMethod
            };

            const { data } = await api.post('/bills', billData);
            navigate(`/bills/${data._id}`);
        } catch (error) {
            setError(error.response?.data?.message || 'Error creating bill');
        } finally {
            setLoading(false);
        }
    };

    const subtotal = calculateSubtotal();
    const tax = calculateTax(subtotal);
    const total = calculateTotal();

    return (
        <div className="billing-container">
            <div className="billing-header">
                <h1>Create New Bill</h1>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Customer Information</h3>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Customer Name</label>
                        <input
                            type="text"
                            className="form-control"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Enter customer name"
                        />
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Items</h3>
                        <button type="button" onClick={addItem} className="btn btn-sm btn-primary">
                            Add Item
                        </button>
                    </div>

                    <div className="items-table">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th>Price</th>
                                    <th>Quantity</th>
                                    <th>Subtotal</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedItems.map((item, index) => {
                                    const details = getItemDetails(item.itemId);
                                    const itemSubtotal = details ? details.pricePerUnit * item.quantity : 0;

                                    return (
                                        <tr key={index}>
                                            <td>
                                                <select
                                                    className="form-control"
                                                    value={item.itemId}
                                                    onChange={(e) => updateItem(index, 'itemId', e.target.value)}
                                                    required
                                                >
                                                    <option value="">Select Item</option>
                                                    {inventory.map((inv) => (
                                                        <option key={inv.itemId} value={inv.itemId}>
                                                            {inv.name} ({inv.itemId}) - Available: {inv.availableQuantity}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                {details ? `₹${details.pricePerUnit}` : '-'}
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value))}
                                                    min="1"
                                                    max={details?.availableQuantity || 1}
                                                    required
                                                />
                                            </td>
                                            <td>
                                                <strong>₹{itemSubtotal.toFixed(2)}</strong>
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(index)}
                                                    className="btn btn-sm btn-danger"
                                                >
                                                    Remove
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {selectedItems.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="text-center text-muted">
                                            No items added. Click "Add Item" to start.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="billing-summary">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Payment Details</h3>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Payment Method</label>
                                <select
                                    className="form-control"
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    required
                                >
                                    <option value="Cash">Cash</option>
                                    <option value="UPI">UPI</option>
                                    <option value="Card">Card</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Discount (₹)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    value={discount}
                                    onChange={(e) => setDiscount(e.target.value)}
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                        </div>

                        <div className="summary-details">
                            <div className="summary-row">
                                <span>Subtotal:</span>
                                <strong>₹{subtotal.toFixed(2)}</strong>
                            </div>
                            <div className="summary-row">
                                <span>Tax (18%):</span>
                                <strong>₹{tax.toFixed(2)}</strong>
                            </div>
                            <div className="summary-row">
                                <span>Discount:</span>
                                <strong>- ₹{parseFloat(discount || 0).toFixed(2)}</strong>
                            </div>
                            <div className="summary-row total">
                                <span>Total Amount:</span>
                                <strong>₹{total.toFixed(2)}</strong>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                            {loading ? 'Creating Bill...' : 'Create Bill'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CreateBill;
