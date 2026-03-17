import React from 'react';
import './StatsCard.css';

const StatsCard = ({ title, value, variant = 'primary', icon }) => {
    return (
        <div className={`stat-card ${variant}`}>
            <div className="stat-content">
                <p className="stat-label">{title}</p>
                <h2 className="stat-value">{value}</h2>
            </div>
            {icon && <div className="stat-icon">{icon}</div>}
        </div>
    );
};

export default StatsCard;
