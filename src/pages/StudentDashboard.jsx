import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, PlayCircle, Download } from 'lucide-react';
import './StudentDashboard.css';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('my-courses');
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (activeTab === 'my-courses') fetchEnrolledCourses();
        if (activeTab === 'my-certificates') fetchCertificates();
    }, [activeTab]);

    const fetchEnrolledCourses = async () => {
        setLoading(true);
        try {
            // Fetch all courses and filter (as per original logic, or better: separate endpoint)
            const res = await axios.get('http://localhost:5004/api/courses');
            const enrolled = res.data.filter(course => 
                course.enrolledStudents && course.enrolledStudents.includes(user.id)
            );
            setEnrolledCourses(enrolled);
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCertificates = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5004/api/certificates/my-certificates', {
                headers: { 'x-auth-token': token }
            });
            setCertificates(res.data);
        } catch (error) {
            console.error('Error fetching certificates:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="student-dashboard">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} role="user" />

            <div className="dashboard-content animate-fade-in">
                <h1 className="dashboard-title">Student Dashboard</h1>

                {/* Tab: My Courses */}
                {activeTab === 'my-courses' && (
                    <div className="animate-fade-in">
                        <div className="section-header">
                            <h3 className="section-title">My Learning</h3>
                        </div>
                        {loading && <div className="loader"></div>}
                        {!loading && enrolledCourses.length === 0 && (
                            <div className="empty-state">
                                <p>You are not enrolled in any courses yet.</p>
                                <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
                            </div>
                        )}
                        <div className="courses-grid">
                            {enrolledCourses.map(course => (
                                <div key={course._id} className="student-course-card">
                                    <div className="course-thumbnail-container">
                                         {course.thumbnail && <img src={course.thumbnail} alt={course.title} className="course-thumbnail" />}
                                    </div>
                                    <div className="course-content">
                                        <h4 className="course-title">{course.title}</h4>
                                        <div className="course-meta">
                                            <span className="meta-item"><PlayCircle size={14} /> {course.videos?.length || 0} Videos</span>
                                        </div>
                                        <div className="course-footer">
                                            <Link to={`/courses/${course._id}`} className="btn btn-primary" style={{ width: '100%' }}>
                                                Continue Learning
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Tab: My Certificates */}
                {activeTab === 'my-certificates' && (
                    <div className="animate-fade-in">
                        <div className="section-header">
                            <h3 className="section-title">My Achievements</h3>
                        </div>
                        {loading && <div className="loader"></div>}
                        {!loading && certificates.length === 0 && (
                            <div className="empty-state">
                                <p>No certificates earned yet. Complete a course to earn one!</p>
                            </div>
                        )}
                        <div className="certificates-grid">
                             {certificates.map(cert => (
                                 <div key={cert._id} className="certificate-card">
                                     <div className="certificate-preview">
                                         <img src={cert.certificateUrl} alt="Certificate" className="certificate-image" />
                                     </div>
                                     <div className="certificate-info">
                                         <h4 className="certificate-title">{cert.course?.title || 'Course Certificate'}</h4>
                                         <p className="certificate-meta">
                                             Issued by: {cert.instructor?.name || 'Instructor'} on {new Date(cert.issueDate).toLocaleDateString()}
                                         </p>
                                         <a href={cert.certificateUrl} download target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>
                                             <Download size={16} /> Download High Res
                                         </a>
                                     </div>
                                 </div>
                             ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
