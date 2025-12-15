import React from 'react';
import { Home, Users, BookOpen, BarChart2, PlusCircle, Settings, LogOut, Video, FileText, TrendingUp } from 'lucide-react';

import './Sidebar.css';

const Sidebar = ({ activeTab, setActiveTab, role }) => {
    let menuItems = [];
    let roleLabel = '';

    if (role === 'admin') {
        roleLabel = 'Admin';
        menuItems = [
            { id: 'create', label: 'Create Instructor', icon: <PlusCircle size={20} /> },
            { id: 'instructors', label: 'All Instructors', icon: <Users size={20} /> },
            { id: 'students', label: 'All Students', icon: <Users size={20} /> },
            { id: 'courses', label: 'All Courses', icon: <BookOpen size={20} /> },
            { id: 'applications', label: 'Applications', icon: <FileText size={20} /> },
            { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={20} /> },
        ];
    } else if (role === 'instructor') {
        roleLabel = 'Instructor';
        menuItems = [
            { id: 'profile', label: 'Profile', icon: <Users size={20} /> },
            { id: 'create', label: 'Create Course', icon: <PlusCircle size={20} /> },
            { id: 'my-courses', label: 'My Courses', icon: <BookOpen size={20} /> },
            { id: 'students', label: 'My Students', icon: <Users size={20} /> },
            { id: 'progress', label: 'Progress Tracker', icon: <TrendingUp size={20} /> },
            { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={20} /> },
        ];
    } else {
        roleLabel = 'Student';
        menuItems = [
            { id: 'my-courses', label: 'My Courses', icon: <BookOpen size={20} /> },
            { id: 'my-certificates', label: 'My Certificates', icon: <FileText size={20} /> },
        ];
    }

    return (
        <div className="dashboard-sidebar">
            <div className="sidebar-header">
                <h3 className="sidebar-role">{roleLabel}</h3>
                <span className="sidebar-subtitle">Dashboard</span>
            </div>

            <nav className="sidebar-nav">
                <ul className="sidebar-menu">
                    {menuItems.map(item => (
                        <li key={item.id} className="sidebar-menu-item">
                            <button
                                onClick={() => setActiveTab(item.id)}
                                className={`sidebar-menu-button ${activeTab === item.id ? 'active' : ''}`}
                            >
                                <span className="menu-icon">{item.icon}</span>
                                <span className="menu-label">{item.label}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
};

export default Sidebar;
