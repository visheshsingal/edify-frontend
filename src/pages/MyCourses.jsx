import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Clock, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import './MyCourses.css';

const MyCourses = () => {
    const { user } = useAuth();
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEnrolledCourses = async () => {
            try {
                // Fetch all courses
                const res = await axios.get('http://localhost:5004/api/courses');
                
                // Filter courses where user is enrolled
                const enrolled = res.data.filter(course => 
                    course.enrolledStudents && course.enrolledStudents.includes(user.id)
                );
                
                setEnrolledCourses(enrolled);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching enrolled courses:', error);
                setLoading(false);
            }
        };

        if (user) {
            fetchEnrolledCourses();
        }
    }, [user]);

    if (loading) {
        return (
            <div className="my-courses-page">
                <section className="page-banner">
                    <div className="banner-overlay"></div>
                    <div className="container banner-content">
                        <h1 className="banner-title">My Courses</h1>
                        <p className="banner-subtitle">Loading your enrolled courses...</p>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="my-courses-page">
            {/* Banner Section */}
            <section className="page-banner">
                <div className="banner-overlay"></div>
                <div className="container banner-content">
                    <h1 className="banner-title">My Courses</h1>
                    <p className="banner-subtitle">Continue your learning journey</p>
                </div>
            </section>

            {/* Courses Section */}
            <section className="section">
                <div className="container">
                    {enrolledCourses.length > 0 ? (
                        <>
                            <div className="courses-header">
                                <h2>Your Enrolled Courses</h2>
                                <p className="courses-count">{enrolledCourses.length} {enrolledCourses.length === 1 ? 'course' : 'courses'}</p>
                            </div>

                            <div className="enrolled-courses-grid">
                                {enrolledCourses.map(course => (
                                    <div key={course._id} className="enrolled-course-card glass-panel">
                                        <div className="course-thumbnail">
                                            {course.thumbnail ? (
                                                <img src={course.thumbnail} alt={course.title} />
                                            ) : (
                                                <div className="thumbnail-placeholder">
                                                    <BookOpen size={48} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="course-content">
                                            <h3>{course.title}</h3>
                                            <p className="course-description">{course.description}</p>
                                            
                                            <div className="course-meta">
                                                <div className="meta-item">
                                                    <PlayCircle size={16} />
                                                    <span>{course.videos?.length || 0} videos</span>
                                                </div>
                                                <div className="meta-item">
                                                    <Clock size={16} />
                                                    <span>Lifetime access</span>
                                                </div>
                                            </div>

                                            <Link to={`/courses/${course._id}`} className="btn btn-primary btn-continue">
                                                Continue Learning
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="no-courses-enrolled">
                            <div className="no-courses-icon">
                                <BookOpen size={64} />
                            </div>
                            <h2>No Courses Enrolled Yet</h2>
                            <p>Start your learning journey by enrolling in courses that interest you.</p>
                            <Link to="/courses" className="btn btn-primary btn-lg">
                                Browse Courses
                            </Link>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default MyCourses;
