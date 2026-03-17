import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import StatsCard from '../Common/StatsCard';
import './Dashboard.css';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const { data } = await api.get('/dashboard/stats');
            setStats(data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="spinner"></div>;
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>Admin Dashboard</h1>
                <p className="text-muted">Welcome back, {user?.name}!</p>
            </div>

            <div className="stats-grid">
                <StatsCard
                    title="Total Inventory Items"
                    value={stats?.inventory?.total || 0}
                    variant="primary"
                />
                <StatsCard
                    title="Low Stock Items"
                    value={stats?.inventory?.lowStock || 0}
                    variant="warning"
                />
                <StatsCard
                    title="Out of Stock"
                    value={stats?.inventory?.outOfStock || 0}
                    variant="danger"
                />
                <StatsCard
                    title="Total Sales"
                    value={`₹${stats?.sales?.total || 0}`}
                    variant="success"
                />
                <StatsCard
                    title="Today's Sales"
                    value={`₹${stats?.sales?.today || 0}`}
                    variant="success"
                />
                <StatsCard
                    title="Total Bills"
                    value={stats?.sales?.totalBills || 0}
                    variant="primary"
                />
            </div>

            <div className="dashboard-actions">
                <Link to="/inventory/new" className="btn btn-primary">
                    Add New Item
                </Link>
                <Link to="/billing" className="btn btn-secondary">
                    Create Bill
                </Link>
                <Link to="/users/new" className="btn btn-outline">
                    Add User
                </Link>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Recent Bills</h3>
                </div>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Bill ID</th>
                                <th>Customer</th>
                                <th>Amount</th>
                                <th>Payment Method</th>
                                <th>Date</th>
                                <th>Created By</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats?.recentBills?.length > 0 ? (
                                stats.recentBills.map((bill) => (
                                    <tr key={bill._id}>
                                        <td><strong>{bill.billId}</strong></td>
                                        <td>{bill.customerName}</td>
                                        <td><strong>₹{bill.totalAmount.toFixed(2)}</strong></td>
                                        <td>
                                            <span className="badge badge-primary">{bill.paymentMethod}</span>
                                        </td>
                                        <td>{new Date(bill.createdAt).toLocaleDateString()}</td>
                                        <td>{bill.createdBy?.name}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center text-muted">
                                        No bills yet
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
