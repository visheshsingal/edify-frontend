import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, BookOpen, LogOut, User, GraduationCap } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const dashboardRoute = user?.role === 'admin' ? '/admin/dashboard' 
                       : user?.role === 'instructor' ? '/instructor/dashboard' 
                       : '/dashboard';

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <Link to="/" className="nav-logo">
          <div className="logo-wrapper">
            <GraduationCap size={32} strokeWidth={2.5} />
            <span className="logo-text">Edify</span>
          </div>
        </Link>
        
        <div className="nav-toggle" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </div>

        <div className={`nav-links ${isOpen ? 'active' : ''}`}>
          <Link to="/" onClick={() => setIsOpen(false)} className="nav-link">Home</Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className="nav-link">About</Link>
          <Link to="/courses" onClick={() => setIsOpen(false)} className="nav-link">Courses</Link>
          <Link to="/contact" onClick={() => setIsOpen(false)} className="nav-link">Contact</Link>
          
          {user ? (
            <div className="auth-buttons">
              {user.role === 'user' && (
                <>
                  <Link to="/dashboard" className="btn btn-primary btn-sm" onClick={() => setIsOpen(false)}>
                    <User size={18} /> Dashboard
                  </Link>
                  <Link to="/apply-instructor" className="btn btn-outline btn-sm" onClick={() => setIsOpen(false)}>
                     Become Instructor
                  </Link>
                </>
              )}
              {user.role === 'admin' && (
                <Link to="/admin/dashboard" className="btn btn-primary btn-sm" onClick={() => setIsOpen(false)}>
                  <User size={18} /> Admin Panel
                </Link>
              )}
              {user.role === 'instructor' && (
                <Link to="/instructor/dashboard" className="btn btn-primary btn-sm" onClick={() => setIsOpen(false)}>
                  <User size={18} /> Instructor Panel
                </Link>
              )}
              {user.role !== 'user' && (
                <Link to="/my-courses" className="btn btn-outline btn-sm" onClick={() => setIsOpen(false)}>
                  <BookOpen size={18} /> My Courses
                </Link>
              )}
              <button onClick={handleLogout} className="btn btn-outline btn-sm" style={{ border: 'none', color: 'var(--text-secondary)' }}>
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm" onClick={() => setIsOpen(false)}>Login</Link>
              <Link to="/signup" className="btn btn-primary btn-sm" onClick={() => setIsOpen(false)}>Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
