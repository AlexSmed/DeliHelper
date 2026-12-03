import React from "react";

export default function Header({ page, username, onNavigate, onLogout }) {
    const pages = [
        { name: "Recipes", label: "Products & recipes", icon: "🥗" },
        { name: "Routines", label: "Routines", icon: "☷" },
        { name: "Bulletins", label: "Bulletin board", icon: "▤" },
        { name: "Allergy Checker", label: "Allergy checker", icon: "⚠" }
    ];

    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-mark">D</div>
                <span>Deli<span className="brand-light">Helper</span></span>
            </div>
            <p className="nav-heading">WORKSPACE</p>
            <nav className="nav-list" aria-label="Main navigation">
                {pages.map(item => (
                    <button
                        key={item.name}
                        className={`nav-item ${page === item.name ? "active" : ""}`}
                        aria-current={page === item.name ? "page" : undefined}
                        onClick={() => onNavigate(item.name)}
                    >
                        <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                        {item.label}
                    </button>
                ))}
            </nav>
            <div className="sidebar-bottom">
                <div className="profile-row">
                    <div className="profile-avatar">{username?.slice(0, 2).toUpperCase()}</div>
                    <strong>{username}</strong>
                </div>
                <button className="logout" onClick={onLogout}>Logout</button>
            </div>
        </aside>
    );
}
