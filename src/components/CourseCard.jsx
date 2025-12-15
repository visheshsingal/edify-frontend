import React from 'react';

import { Link } from 'react-router-dom';

const CourseCard = ({ course }) => (
    <Link to={`/courses/${course._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', transition: 'transform 0.3s', cursor: 'pointer' }}>
            <div style={{ height: '180px', background: 'var(--surface)', borderRadius: '8px', marginBottom: '1rem', overflow: 'hidden' }}>
                 <img src={course.thumbnail || 'https://via.placeholder.com/300x200?text=Course'} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--primary)', background: 'rgba(99, 102, 241, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>{course.category}</span>

            </div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{course.title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem', height: '40px', overflow: 'hidden' }}>{course.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', fontSize: '1.1rem' }}>₹{course.price}</span>
                <button className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem' }}>View Course</button>
            </div>
        </div>
    </Link>
);

export default CourseCard;
