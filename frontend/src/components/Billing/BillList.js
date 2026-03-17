import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import './BillList.css';

const BillList = () => {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        paymentMethod: '',
        paymentStatus: ''
    });

    useEffect(() => {
        fetchBills();
    }, [filters]);

    const fetchBills = async () => {
        try {
            const params = {};
            if (filters.startDate) params.startDate = filters.startDate;
            if (filters.endDate) params.endDate = filters.endDate;
            if (filters.paymentMethod) params.paymentMethod = filters.paymentMethod;
            if (filters.paymentStatus) params.paymentStatus = filters.paymentStatus;

            const { data } = await api.get('/bills', { params });
            setBills(data);
        } catch (error) {
            console.error('Error fetching bills:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (field, value) => {
        setFilters({ ...filters, [field]: value });
    };

    if (loading) {
        return <div className="spinner"></div>;
    }

    return (
        <div className="bills-container">
            <div className="bills-header">
                <h1>Bills History</h1>
                <Link to="/billing" className="btn btn-primary">
                    Create New Bill
                </Link>
            </div>

            <div className="bills-filters">
                <input
                    type="date"
                    className="form-control"
                    value={filters.startDate}
                    onChange={(e) => handleFilterChange('startDate', e.target.value)}
                    placeholder="Start Date"
                />
                <input
                    type="date"
                    className="form-control"
                    value={filters.endDate}
                    onChange={(e) => handleFilterChange('endDate', e.target.value)}
                    placeholder="End Date"
                />
                <select
                    className="form-control"
                    value={filters.paymentMethod}
                    onChange={(e) => handleFilterChange('paymentMethod', e.target.value)}
                >
                    <option value="">All Payment Methods</option>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                </select>
                <select
                    className="form-control"
                    value={filters.paymentStatus}
                    onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
                >
                    <option value="">All Status</option>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                </select>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Bill ID</th>
                            <th>Customer</th>
                            <th>Items</th>
                            <th>Amount</th>
                            <th>Payment Method</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bills.length > 0 ? (
                            bills.map((bill) => (
                                <tr key={bill._id}>
                                    <td><strong>{bill.billId}</strong></td>
                                    <td>{bill.customerName}</td>
                                    <td>{bill.items.length} items</td>
                                    <td><strong>₹{bill.totalAmount.toFixed(2)}</strong></td>
                                    <td>
                                        <span className="badge badge-primary">{bill.paymentMethod}</span>
                                    </td>
                                    <td>
                                        <span className={`badge ${bill.paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                                            {bill.paymentStatus}
                                        </span>
                                    </td>
                                    <td>{new Date(bill.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <Link to={`/bills/${bill._id}`} className="btn btn-sm btn-outline">
                                            View
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="8" className="text-center text-muted">
                                    No bills found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BillList;
