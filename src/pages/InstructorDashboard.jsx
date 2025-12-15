import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import './InstructorDashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const InstructorDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    
    // Data
    const [courses, setCourses] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [salesData, setSalesData] = useState([]); // New state for charts
    const [msg, setMsg] = useState('');
    
    // Create/Edit Course State
    const [courseData, setCourseData] = useState({ title: '', description: '', price: '', category: '' });
    const [thumbnail, setThumbnail] = useState(null);
    const [editingCourseId, setEditingCourseId] = useState(null);

    // Video Management State
    const [manageCourse, setManageCourse] = useState(null); // The course currently being managed
    const [videoData, setVideoData] = useState({ title: '', type: 'upload', videoUrl: '', isFree: false });
    const [videoFile, setVideoFile] = useState(null);
    const [editingVideoId, setEditingVideoId] = useState(null);

    // Students State
    const [students, setStudents] = useState([]);

    // Progress Tracker State
    const [progressData, setProgressData] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedStudent, setExpandedStudent] = useState(null);

    // Certificate Upload State
    const fileInputRef = useRef(null);
    const [selectedStudentForCert, setSelectedStudentForCert] = useState(null);

    useEffect(() => {
        if (activeTab === 'my-courses') fetchMyCourses();
        if (activeTab === 'analytics') fetchAnalytics();
        if (activeTab === 'students') fetchMyStudents();
        if (activeTab === 'progress') {
            fetchProgressData();
            fetchMyCourses();
        }
        
        // Reset form when switching to create tab if not editing
        if (activeTab === 'create' && !editingCourseId) {
            setCourseData({ title: '', description: '', price: '', category: '' });
            setThumbnail(null);
        }
    }, [activeTab]);

    const handleCertificateUpload = async (e) => {
        const file = e.target.files[0];
        if (!file || !selectedStudentForCert) return;

        const formData = new FormData();
        formData.append('certificate', file);
        formData.append('studentId', selectedStudentForCert.studentId);
        formData.append('courseId', selectedStudentForCert.courseId);

        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5004/api/certificates/upload', formData, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                    'x-auth-token': token 
                }
            });
            alert('Certificate uploaded successfully!');
            e.target.value = null; // Reset input
            setSelectedStudentForCert(null);
            if (activeTab === 'progress') fetchProgressData(); // Refresh list
        } catch (err) {
            console.error(err);
            alert('Error uploading certificate');
        }
    };

    const handleDeleteCertificate = async (certificateId) => {
        if (!window.confirm('Are you sure you want to delete this certificate?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5004/api/certificates/${certificateId}`, {
                headers: { 'x-auth-token': token }
            });
            alert('Certificate deleted successfully');
            if (activeTab === 'progress') fetchProgressData(); // Refresh
        } catch (err) {
            console.error(err);
            alert('Error deleting certificate');
        }
    };


    const fetchMyCourses = async () => {
        try {
            const res = await axios.get('http://localhost:5004/api/courses'); 
            // Filter for instructor's courses
            setCourses(res.data.filter(c => {
                const instrId = c.instructor?._id || c.instructor;
                return instrId === user._id || instrId === user.id;
            }));
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMyStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5004/api/courses/instructor/students', {
                headers: { 'x-auth-token': token }
            });
            setStudents(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchProgressData = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5004/api/progress/instructor/students', {
                headers: { 'x-auth-token': token }
            });
            setProgressData(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchAnalytics = async () => {
         try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5004/api/courses/instructor/analytics', {
                 headers: { 'x-auth-token': token }
            });
            setAnalytics(res.data);
            
            // Fetch Sales Data for Charts
            const salesRes = await axios.get('http://localhost:5004/api/courses/instructor/analytics/sales', {
                headers: { 'x-auth-token': token }
            });
            setSalesData(salesRes.data.salesData);

        } catch (err) {
             console.error(err);
        }
    };

    const handleSaveCourse = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('title', courseData.title);
        formData.append('description', courseData.description);
        formData.append('price', courseData.price);
        formData.append('category', courseData.category);
        if (thumbnail) formData.append('thumbnail', thumbnail);

        try {
            const token = localStorage.getItem('token');
            let res;
            
            if (editingCourseId) {
                // UPDATE EXISTING COURSE
                res = await axios.put(`http://localhost:5004/api/courses/${editingCourseId}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data', 'x-auth-token': token }
                });
                setMsg('Course updated successfully!');
            } else {
                // CREATE NEW COURSE
                res = await axios.post('http://localhost:5004/api/courses', formData, {
                    headers: { 'Content-Type': 'multipart/form-data', 'x-auth-token': token }
                });
                setMsg('Course created successfully! Redirecting to add videos...');
            }

            setCourseData({ title: '', description: '', price: '', category: '' });
            setThumbnail(null);
            setEditingCourseId(null);
            
            setTimeout(() => {
                setMsg('');
                if (!editingCourseId) setManageCourse(res.data); // Open for management if new
                setActiveTab('my-courses'); // Switch tab
                fetchMyCourses(); // Refresh list
            }, 1000);
        } catch (err) {
            console.error(err);
            setMsg('Error saving course');
        }
    };

    const handleEditDetails = (course) => {
        setCourseData({
            title: course.title,
            description: course.description,
            price: course.price,
            category: course.category
        });
        setEditingCourseId(course._id);
        setActiveTab('create');
    };

    const handleAddVideo = async (e) => {
        e.preventDefault();
        if (!manageCourse) return;
        
        // If we are editing (editingVideoId is set)
        if (editingVideoId) {
             try {
                 const token = localStorage.getItem('token');
                 await axios.put(`http://localhost:5004/api/courses/${manageCourse._id}/videos/${editingVideoId}`, {
                     title: videoData.title,
                     isFree: videoData.isFree
                 }, { headers: { 'x-auth-token': token } });
                 
                 alert('Video updated successfully!');
                 refreshCourseData(); // Helper to refresh logic
                 resetVideoForm();
             } catch (err) {
                 console.error(err);
                 alert('Error updating video');
             }
             return;
        }

        const formData = new FormData();
        formData.append('title', videoData.title);
        formData.append('type', videoData.type);
        formData.append('isFree', videoData.isFree);
        
        if (videoData.type === 'upload' && videoFile) {
            formData.append('video', videoFile);
        } else if (videoData.type === 'youtube') {
            formData.append('videoUrl', videoData.videoUrl);
        }

        try {
             const token = localStorage.getItem('token');
             await axios.post(`http://localhost:5004/api/courses/${manageCourse._id}/videos`, formData, {
                 headers: { 'Content-Type': 'multipart/form-data', 'x-auth-token': token }
             });
             alert('Video added successfully!');
             refreshCourseData();
             resetVideoForm();
        } catch (err) {
            console.error(err);
            alert('Error adding video');
        }
    };

    const handleDeleteVideo = async (videoId) => {
        if (!window.confirm('Are you sure you want to delete this video?')) return;
        try {
             const token = localStorage.getItem('token');
             await axios.delete(`http://localhost:5004/api/courses/${manageCourse._id}/videos/${videoId}`, {
                 headers: { 'x-auth-token': token }
             });
             refreshCourseData();
        } catch (err) {
             console.error(err);
             alert('Error deleting video');
        }
    };

    const handleEditVideo = (video) => {
        setVideoData({
            title: video.title,
            type: video.type,
            videoUrl: video.videoUrl || '',
            isFree: video.isFree
        });
        setEditingVideoId(video._id);
    };

    const resetVideoForm = () => {
        setVideoData({ title: '', type: 'upload', videoUrl: '', isFree: false });
        setVideoFile(null);
        setEditingVideoId(null);
    };

    const refreshCourseData = async () => {
        try {
             const res = await axios.get(`http://localhost:5004/api/courses/${manageCourse._id}`);
             setManageCourse(res.data);
             // Also update the main list
             setCourses(prev => prev.map(c => c._id === manageCourse._id ? res.data : c));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="instructor-dashboard">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} role="instructor" />

            <div className="dashboard-content animate-fade-in">
                <h1 className="dashboard-title">Instructor Dashboard</h1>

                {/* Tab: Profile */}
                {activeTab === 'profile' && (
                    <div className="dashboard-card profile-card animate-slide-left">
                         <div className="profile-avatar-container">
                             {user?.avatar ? (
                                 <img src={user.avatar} alt="Profile" className="profile-avatar" />
                             ) : (
                                 <div className="profile-avatar-placeholder">
                                     {user?.name?.charAt(0)}
                                 </div>
                             )}
                         </div>
                         <div className="profile-details">
                             <div className="profile-detail-item">
                                 <span className="profile-label">Name:</span>
                                 <span>{user?.name}</span>
                             </div>
                             <div className="profile-detail-item">
                                 <span className="profile-label">Username:</span>
                                 <span>{user?.username}</span>
                             </div>
                             <div className="profile-detail-item">
                                 <span className="profile-label">Role:</span>
                                 <span>{user?.role}</span>
                             </div>
                             <div className="profile-detail-item">
                                 <span className="profile-label">Email:</span>
                                 <span>{user?.email || 'N/A'}</span>
                             </div>
                             <div className="profile-detail-item">
                                 <span className="profile-label">Phone:</span>
                                 <span>{user?.phoneNumber || 'N/A'}</span>
                             </div>
                             <div className="profile-detail-item">
                                 <span className="profile-label">Qualification:</span>
                                 <span>{user?.qualification || 'N/A'}</span>
                             </div>
                         </div>
                    </div>
                )}

                {/* Tab: Create/Edit Course */}
                {activeTab === 'create' && (
                    <div className="dashboard-form-container animate-slide-right">
                        <div className="form-header">
                            <h3>{editingCourseId ? 'Edit Course Details' : 'Create New Course'}</h3>
                            {editingCourseId && <button className="btn btn-outline btn-sm" onClick={() => { setEditingCourseId(null); setCourseData({title:'',description:'',price:'',category:''}); setActiveTab('my-courses'); }}>Cancel Edit</button>}
                        </div>
                        
                        {msg && <div style={{ color: msg.includes('Error') ? 'red' : 'green', marginBottom: '1rem' }}>{msg}</div>}
                        <form onSubmit={handleSaveCourse}>
                            <div className="form-group">
                                <label className="form-label">Course Title</label>
                                <input type="text" className="form-input" value={courseData.title} onChange={(e) => setCourseData({...courseData, title: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-input" rows="8" value={courseData.description} onChange={(e) => setCourseData({...courseData, description: e.target.value})} required ></textarea>
                            </div>
                             <div className="grid-cols-2">
                                <div className="form-group">
                                    <label className="form-label">Category</label>
                                    <select
                                        name="category"
                                        value={courseData.category}
                                        onChange={(e) => setCourseData({...courseData, category: e.target.value})}
                                        required
                                        className="form-input"
                                    >
                                        <option value="">Select Category</option>
                                        <option value="Web Development">Web Development</option>
                                        <option value="Android Development">Android Development</option>
                                        <option value="Digital Marketing">Digital Marketing</option>
                                        <option value="SEO">SEO</option>
                                        <option value="Data Science">Data Science</option>
                                        <option value="UI / UX Design">UI / UX Design</option>
                                        <option value="Cyber Security">Cyber Security</option>
                                        <option value="Programming Basics">Programming Basics</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Price (₹)</label>
                                    <input type="number" className="form-input" value={courseData.price} onChange={(e) => setCourseData({...courseData, price: e.target.value})} required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Thumbnail Image {editingCourseId && '(Leave empty to keep current)'}</label>
                                <input type="file" className="form-input" onChange={(e) => setThumbnail(e.target.files[0])} accept="image/*" />
                            </div>
                            <button className="btn btn-primary" style={{width: '100%'}}>{editingCourseId ? 'Update Course' : 'Create Course & Proceed'}</button>
                        </form>
                    </div>
                )}

                {/* Tab: My Courses */}
                {activeTab === 'my-courses' && !manageCourse && (
                    <div className="animate-fade-in">
                        <div className="section-header">
                            <h3 className="section-title">My Courses</h3>
                            <button className="btn btn-primary" onClick={() => setActiveTab('create')}>+ New Course</button>
                        </div>
                        <div className="course-list-grid">
                             {courses.map(course => (
                                 <div key={course._id} className="course-card">
                                     <div className="course-info">
                                         <h4>{course.title}</h4>
                                         <span className="course-meta">{course.videos.length} Videos | ₹{course.price}</span>
                                     </div>
                                     <div className="course-actions">
                                         <button className="btn btn-outline" onClick={() => handleEditDetails(course)}>Edit Details</button>
                                         <button className="btn btn-primary" onClick={() => setManageCourse(course)}>Manage Content</button>
                                     </div>
                                 </div>
                             ))}
                             {courses.length === 0 && <p style={{color: 'var(--text-muted)'}}>You haven't created any courses yet.</p>}
                        </div>
                    </div>
                )}

                {/* Sub-view: Manage Content (Video Addition) */}
                {activeTab === 'my-courses' && manageCourse && (
                     <div className="dashboard-content animate-slide-left" style={{padding: 0}}>
                        <div className="section-header">
                            <h3 className="section-title">Manage Content: {manageCourse.title}</h3>
                            <button className="btn btn-outline" onClick={() => setManageCourse(null)}>Back to Courses</button>
                        </div>
                        
                        <div className="video-management-grid">
                            {/* Add Video Form */}
                            <div className="dashboard-form-container" style={{boxShadow: 'none', padding: '1.5rem'}}>
                                <div className="form-header">
                                    <h4>{editingVideoId ? 'Edit Video' : 'Add New Video'}</h4>
                                </div>
                                <form onSubmit={handleAddVideo}>
                                     <div className="form-group">
                                        <label className="form-label">Video Title</label>
                                        <input type="text" className="form-input" value={videoData.title} onChange={(e) => setVideoData({...videoData, title: e.target.value})} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Video Type</label>
                                        <select className="form-input" value={videoData.type} onChange={(e) => setVideoData({...videoData, type: e.target.value})}>
                                            <option value="upload">Upload Video</option>
                                            <option value="youtube">YouTube Link</option>
                                        </select>
                                    </div>
                                    
                                    {videoData.type === 'upload' ? (
                                         <div className="form-group">
                                            <label className="form-label">Select Video File</label>
                                            <input type="file" className="form-input" onChange={(e) => setVideoFile(e.target.files[0])} accept="video/*" required />
                                        </div>
                                    ) : (
                                         <div className="form-group">
                                            <label className="form-label">YouTube URL</label>
                                            <input type="text" className="form-input" value={videoData.videoUrl} onChange={(e) => setVideoData({...videoData, videoUrl: e.target.value})} required placeholder="https://youtube.com/..." />
                                        </div>
                                    )}

                                    <div className="form-group" style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                                        <input type="checkbox" id="isFree" checked={videoData.isFree} onChange={(e) => setVideoData({...videoData, isFree: e.target.checked})} />
                                        <label htmlFor="isFree">Free Preview (Unlocked for non-buyers)</label>
                                    </div>

                                    <div style={{display: 'flex', gap: '10px'}}>
                                        <button className="btn btn-primary" style={{width: '100%'}}>{editingVideoId ? 'Update Video' : 'Add Video'}</button>
                                        {editingVideoId && <button type="button" className="btn btn-outline" onClick={resetVideoForm}>Cancel</button>}
                                    </div>
                                </form>
                            </div>

                            {/* Existing Videos List */}
                            <div className="dashboard-card" style={{boxShadow: 'none', border: 'none', padding: 0, background: 'transparent'}}>
                                <h4 style={{marginBottom: '1rem', color: 'var(--primary-dark)'}}>Existing Videos</h4>
                                <ul className="video-list">
                                    {manageCourse.videos && manageCourse.videos.map((v, i) => (
                                        <li key={i} className="video-list-item">
                                            <div>
                                                <span style={{ fontWeight: '600', marginRight: '10px', color: 'var(--primary)' }}>{i+1}. {v.title}</span>
                                                <span style={{ fontSize: '0.75rem', background: v.isFree ? '#d1fae5' : '#e5e7eb', color: v.isFree ? '#059669' : '#374151', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                                                    {v.isFree ? 'Free' : 'Locked'}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button className="btn btn-sm btn-outline" style={{padding: '4px 8px', fontSize: '0.8rem'}} onClick={() => handleEditVideo(v)}>Edit</button>
                                                <button className="btn btn-sm btn-outline" style={{padding: '4px 8px', fontSize: '0.8rem', color: 'red', borderColor: 'red'}} onClick={() => handleDeleteVideo(v._id)}>Delete</button>
                                            </div>
                                        </li>
                                    ))}
                                    {(!manageCourse.videos || manageCourse.videos.length === 0) && <p style={{color: 'var(--text-muted)'}}>No videos added yet.</p>}
                                </ul>
                            </div>
                        </div>
                     </div>
                )}

                {/* Tab: My Students */}
                {activeTab === 'students' && (
                    <div className="table-container animate-fade-in">
                        <div style={{padding: '1.5rem', borderBottom: '1px solid var(--border)'}}>
                            <h3 className="section-title">My Students</h3>
                        </div>
                        {students.length > 0 ? (
                            <table className="dashboard-table">
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Enrolled Courses</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.map((student) => (
                                        <tr key={student._id}>
                                            <td style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                <img 
                                                    src={student.avatar || "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png"} 
                                                    alt={student.name} 
                                                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} 
                                                />
                                                <div>
                                                    <div style={{ fontWeight: 600, color: 'var(--primary)' }}>{student.name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{student.email}</div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                    {student.enrolledCourses?.map((course, idx) => (
                                                        <span key={idx} style={{ 
                                                            fontSize: '0.8rem', 
                                                            background: 'rgba(37, 99, 235, 0.1)', 
                                                            color: 'var(--primary)', 
                                                            padding: '0.2rem 0.6rem', 
                                                            borderRadius: '12px',
                                                            fontWeight: 500
                                                        }}>
                                                            {course.courseTitle}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                                <p>No students enrolled in your courses yet.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Tab: Analytics */}
                {activeTab === 'analytics' && analytics && (
                    <div className="animate-fade-in">
                        <div className="stats-grid animate-slide-left">
                             <div className="stat-card">
                                <h2 className="stat-value">{analytics.totalCourses}</h2>
                                <p className="stat-label">Total Courses</p>
                            </div>
                            <div className="stat-card">
                                <h2 className="stat-value">{analytics.totalEnrollments}</h2>
                                <p className="stat-label">Total Students Enrolled</p>
                            </div>
                             <div className="stat-card">
                                <h2 className="stat-value">₹{analytics.totalEarnings}</h2>
                                <p className="stat-label">Total Earnings</p>
                            </div>
                        </div>

                        {/* Charts Section */}
                        <div className="charts-grid animate-slide-right">
                            <div className="chart-container">
                                <h3 className="chart-title">Sales per Course (Enrollments)</h3>
                                <ResponsiveContainer width="100%" height="85%">
                                    <BarChart data={salesData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" tick={{fontSize: 12}} />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="sales" fill="#1e3a8a" name="Enrollments" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="chart-container">
                                <h3 className="chart-title">Course Contribution</h3>
                                <ResponsiveContainer width="100%" height="85%">
                                    <PieChart>
                                        <Pie
                                            data={salesData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                                            outerRadius={100}
                                            fill="#8884d8"
                                            dataKey="sales"
                                        >
                                            {salesData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab: Progress Tracker */}
                {activeTab === 'progress' && (
                    <div className="animate-fade-in">
                        <div className="section-header">
                            <h3 className="section-title">Student Progress Tracker</h3>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <div className="form-group" style={{ margin: 0, minWidth: '200px' }}>
                                    <input 
                                        type="text" 
                                        placeholder="Search student..." 
                                        className="form-input"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        style={{ padding: '0.6rem', borderRadius: '8px' }}
                                    />
                                </div>
                                <div className="form-group" style={{ margin: 0, minWidth: '250px' }}>
                                    <select 
                                        className="form-input"
                                        value={selectedCourse}
                                        onChange={(e) => setSelectedCourse(e.target.value)}
                                        style={{ padding: '0.6rem', borderRadius: '8px' }}
                                    >
                                        <option value="all">All Courses</option>
                                        {courses.map(course => (
                                            <option key={course._id} value={course._id}>{course.title}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {progressData.length > 0 ? (
                            <div className="table-container">
                                <table className="dashboard-table">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Course</th>
                                            <th>Progress</th>
                                            <th>Completed</th>
                                            <th>Last Activity</th>
                                            <th style={{textAlign: 'center'}}>Certificate</th>
                                            <th style={{textAlign: 'center'}}>Details</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {progressData
                                            .filter(item => {
                                                const matchesCourse = selectedCourse === 'all' || item.course._id === selectedCourse;
                                                const matchesSearch = item.student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                                                    item.student.email.toLowerCase().includes(searchQuery.toLowerCase());
                                                return matchesCourse && matchesSearch;
                                            })
                                            .map((item, idx) => (
                                                <React.Fragment key={idx}>
                                                    <tr>
                                                        <td>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                                <img 
                                                                    src={item.student.avatar || "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png"} 
                                                                    alt={item.student.name}
                                                                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                                                                />
                                                                <div>
                                                                    <div style={{ fontWeight: 600 }}>{item.student.name}</div>
                                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.student.email}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div style={{ fontWeight: 500 }}>{item.course.title}</div>
                                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.course.totalVideos} videos</div>
                                                        </td>
                                                        <td>
                                                            <div style={{ width: '100%', maxWidth: '150px' }}>
                                                                <div className="progress-bar-container">
                                                                    <div 
                                                                        className="progress-bar-fill" 
                                                                        style={{ 
                                                                            width: `${item.overallProgress}%`, 
                                                                            background: item.overallProgress === 100 ? '#10b981' : 'var(--primary)'
                                                                        }}
                                                                    ></div>
                                                                </div>
                                                                <div style={{ fontSize: '0.8rem', marginTop: '4px', color: 'var(--text-muted)' }}>
                                                                    {item.overallProgress}%
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span style={{ 
                                                                background: item.completedVideos === item.course.totalVideos ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                                                color: item.completedVideos === item.course.totalVideos ? '#10b981' : 'var(--primary)',
                                                                padding: '0.3rem 0.8rem',
                                                                borderRadius: '12px',
                                                                fontSize: '0.85rem',
                                                                fontWeight: 600
                                                            }}>
                                                                {item.completedVideos}/{item.course.totalVideos}
                                                            </span>
                                                        </td>
                                                        <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                                            {item.lastActivity ? new Date(item.lastActivity).toLocaleDateString() : 'No activity'}
                                                        </td>
                                                        <td style={{ textAlign: 'center' }}>
                                                            {item.certificate ? (
                                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                                                                    <a 
                                                                        href={item.certificate.url} 
                                                                        target="_blank" 
                                                                        rel="noopener noreferrer" 
                                                                        style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'underline' }}
                                                                    >
                                                                        View Certificate
                                                                    </a>
                                                                    <button 
                                                                        className="btn btn-sm btn-outline"
                                                                        onClick={() => handleDeleteCertificate(item.certificate._id)}
                                                                        style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', color: 'red', borderColor: 'red' }}
                                                                    >
                                                                        Delete
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <button 
                                                                    className="btn btn-sm btn-outline"
                                                                    onClick={() => {
                                                                        setSelectedStudentForCert({ studentId: item.student._id, courseId: item.course._id });
                                                                        setTimeout(() => fileInputRef.current.click(), 50);
                                                                    }}
                                                                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                                                                >
                                                                    Upload
                                                                </button>
                                                            )}
                                                        </td>
                                                        <td style={{ textAlign: 'center' }}>
                                                            <button 
                                                                className="btn btn-sm btn-outline"
                                                                onClick={() => setExpandedStudent(expandedStudent === idx ? null : idx)}
                                                                style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                                                            >
                                                                {expandedStudent === idx ? 'Hide' : 'View'}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                    {expandedStudent === idx && (
                                                        <tr>
                                                            <td colSpan="7" style={{ padding: '1rem', background: '#f9fafb' }}>
                                                                <h4 style={{ marginBottom: '1rem', color: 'var(--primary-dark)' }}>Video-wise Progress</h4>
                                                                <div style={{ display: 'grid', gap: '0.8rem' }}>
                                                                    {item.videoProgress.length > 0 ? (
                                                                        item.videoProgress.map((vp, vpIdx) => (
                                                                            <div key={vpIdx} style={{ 
                                                                                display: 'flex', 
                                                                                alignItems: 'center', 
                                                                                gap: '1rem',
                                                                                padding: '0.8rem',
                                                                                background: 'white',
                                                                                borderRadius: '8px',
                                                                                border: '1px solid var(--border)'
                                                                            }}>
                                                                                <div style={{ flex: 1 }}>
                                                                                    <div style={{ fontWeight: 500, marginBottom: '0.3rem', color: 'var(--text-main)' }}>
                                                                                        Video {vpIdx + 1}
                                                                                    </div>
                                                                                    <div className="progress-bar-container" style={{height: '6px'}}>
                                                                                        <div 
                                                                                            className="progress-bar-fill"
                                                                                            style={{ 
                                                                                                width: `${vp.completionPercentage}%`, 
                                                                                                background: vp.isCompleted ? '#10b981' : 'var(--primary)'
                                                                                            }}
                                                                                        ></div>
                                                                                    </div>
                                                                                </div>
                                                                                <div style={{ minWidth: '80px', textAlign: 'right' }}>
                                                                                    <span style={{ 
                                                                                        fontSize: '0.9rem', 
                                                                                        fontWeight: 600,
                                                                                        color: vp.isCompleted ? '#10b981' : 'var(--text-muted)'
                                                                                    }}>
                                                                                        {vp.completionPercentage}%
                                                                                    </span>
                                                                                </div>
                                                                                <div style={{ minWidth: '100px', textAlign: 'right' }}>
                                                                                    <span style={{ 
                                                                                        fontSize: '0.75rem',
                                                                                        padding: '0.2rem 0.6rem',
                                                                                        borderRadius: '8px',
                                                                                        background: vp.isCompleted ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
                                                                                        color: vp.isCompleted ? '#10b981' : 'var(--text-muted)',
                                                                                        fontWeight: 600
                                                                                    }}>
                                                                                        {vp.isCompleted ? 'Completed' : 'In Progress'}
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        ))
                                                                    ) : (
                                                                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                                                                            No videos watched yet
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="dashboard-card" style={{ padding: '3rem', textAlign: 'center' }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                                    No student progress data available yet.
                                </p>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                                    Students need to start watching videos for progress to be tracked.
                                </p>
                            </div>
                        )}
                    </div>
                )}
                
                {/* Hidden File Input for Certificate Upload */}
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    style={{ display: 'none' }} 
                    onChange={handleCertificateUpload} 
                    accept="image/*"
                />
            </div>
        </div>
    );
};

export default InstructorDashboard;
