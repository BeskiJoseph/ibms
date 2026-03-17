import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <h2>IBMS</h2>
                </Link>

                <div className="navbar-menu">
                    <Link to="/" className="nav-link">Dashboard</Link>
                    <Link to="/inventory" className="nav-link">Inventory</Link>
                    <Link to="/billing" className="nav-link">Billing</Link>
                    <Link to="/bills" className="nav-link">Bills</Link>
                    {user.role === 'Admin' && (
                        <Link to="/users" className="nav-link">Users</Link>
                    )}
                </div>

                <div className="navbar-user">
                    <span className="user-name">{user.name}</span>
                    <span className="user-role badge badge-primary">{user.role}</span>
                    <button onClick={handleLogout} className="btn btn-sm btn-outline">
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
