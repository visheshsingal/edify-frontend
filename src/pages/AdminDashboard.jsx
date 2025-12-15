import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { Search, Star, Trash2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import './AdminDashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#8dd1e1'];

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('create');
    // Updated state for Instructor Creation
    const [formData, setFormData] = useState({ 
        name: '', username: '', password: '', email: '', phoneNumber: '', qualification: '' 
    });
    const [avatar, setAvatar] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    
    const [msg, setMsg] = useState('');
    const { user } = useAuth();
    
    // Data States
    const [courses, setCourses] = useState([]);
    const [filteredCourses, setFilteredCourses] = useState([]);
    const [instructors, setInstructors] = useState([]); // New state
    const [students, setStudents] = useState([]); // New state
    const [applications, setApplications] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [salesData, setSalesData] = useState({ courseSales: [], categorySales: [] }); // Charts Data
    
    // Edit States
    const [editingUser, setEditingUser] = useState(null);
    const [editUserData, setEditUserData] = useState({ name: '', username: '', email: '', phoneNumber: '', qualification: '', password: '' });
    const [editAvatar, setEditAvatar] = useState(null);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDate, setFilterDate] = useState('all');

    useEffect(() => {
        if (activeTab === 'courses') fetchCourses();
        if (activeTab === 'analytics') fetchAnalytics();
        if (activeTab === 'instructors') fetchInstructors();
        if (activeTab === 'students') fetchStudents();
        if (activeTab === 'applications') fetchApplications();
    }, [activeTab]);

    useEffect(() => {
        filterCourses();
    }, [searchTerm, filterDate, courses]);

    const fetchCourses = async () => {
        try {
            const res = await axios.get('http://localhost:5004/api/courses');
            setCourses(res.data);
            setFilteredCourses(res.data);
        } catch (err) {
            console.error(err);
        }
    };
    
    const fetchInstructors = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5004/api/admin/instructors', { headers: { 'x-auth-token': token } });
            setInstructors(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5004/api/admin/students', { headers: { 'x-auth-token': token } });
            setStudents(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchApplications = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5004/api/admin/applications', { headers: { 'x-auth-token': token } });
            setApplications(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchAnalytics = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5004/api/admin/analytics', {
                 headers: { 'x-auth-token': token }
            });
            setAnalytics(res.data);

             // Fetch Sales Data for Charts
             const salesRes = await axios.get('http://localhost:5004/api/admin/analytics/sales', {
                headers: { 'x-auth-token': token }
            });
            setSalesData(salesRes.data);
            
        } catch (err) {
             console.error(err);
        }
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setEditUserData({ 
            name: user.name, 
            username: user.username, 
            email: user.email || '', 
            phoneNumber: user.phoneNumber || '', 
            qualification: user.qualification || '',
            password: '' // Reset password field
        });
        setEditAvatar(null);
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        
        const data = new FormData();
        Object.keys(editUserData).forEach(key => {
             // Only append if value is truthy, though for update it might replace. 
             // Actually, for password we only send if not empty.
             if (key === 'password' && !editUserData[key]) return;
             data.append(key, editUserData[key]);
        });
        if (editAvatar) data.append('avatar', editAvatar);

        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5004/api/admin/users/${editingUser._id}`, data, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                    'x-auth-token': token 
                }
            });
            alert('User updated successfully');
            setEditingUser(null);
            fetchInstructors(); // Refresh list
        } catch (err) {
            console.error(err);
            alert('Error updating user');
        }
    };

    const filterCourses = () => {
        let temp = [...courses];
        if (searchTerm) {
            temp = temp.filter(c => c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.instructor?.name?.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        if (filterDate !== 'all') {
            const now = new Date();
            temp = temp.filter(c => {
                const cDate = new Date(c.createdAt);
                if (filterDate === 'today') return cDate.toDateString() === now.toDateString();
                if (filterDate === 'week') {
                    const weekAgo = new Date(now.setDate(now.getDate() - 7));
                    return cDate >= weekAgo;
                }
                return true;
            });
        }
        setFilteredCourses(temp);
    };

    const handleCreateInstructor = async (e) => {
        e.preventDefault();
        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (avatar) data.append('avatar', avatar);

        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5004/api/admin/create-instructor', data, {
                headers: { 'Content-Type': 'multipart/form-data', 'x-auth-token': token }
            });
            setMsg('Instructor created successfully!');
            setFormData({ name: '', username: '', password: '', email: '', phoneNumber: '', qualification: '' });
            setAvatar(null);
        } catch (err) {
            setMsg(err.response?.data?.msg || 'Error creating instructor');
        }
    };

    const handleApprove = async (appId) => {
        if (!window.confirm('Are you sure you want to approve this instructor application?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5004/api/admin/applications/${appId}/approve`, {}, {
                headers: { 'x-auth-token': token }
            });
            alert('Application approved successfully! Credentials will be shared via mail.');
            fetchApplications();
        } catch (err) {
            console.error(err);
            alert('Error approving application');
        }
    };

    const handleToggleFeature = async (courseId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5004/api/admin/courses/${courseId}/feature`, {}, {
                headers: { 'x-auth-token': token }
            });
            // Update local state to reflect change immediately (optimistic UI or re-fetch)
            setCourses(prev => prev.map(c => 
                c._id === courseId ? { ...c, isFeatured: !c.isFeatured } : c
            ));
            setFilteredCourses(prev => prev.map(c => 
                c._id === courseId ? { ...c, isFeatured: !c.isFeatured } : c
            ));
        } catch (err) {
            console.error(err);
            alert('Error toggling feature status');
        }
    };

    const handleDeleteCourse = async (courseId) => {
        if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5004/api/admin/courses/${courseId}`, {
                headers: { 'x-auth-token': token }
            });
            // Update local state
            setCourses(prev => prev.filter(c => c._id !== courseId));
            setFilteredCourses(prev => prev.filter(c => c._id !== courseId));
            alert('Course deleted successfully');
        } catch (err) {
            console.error(err);
            alert('Error deleting course');
        }
    };

    // ... (Other functions) ...

    return (
        <div className="admin-dashboard">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} role="admin" />
            
            <div className="dashboard-content animate-fade-in">
                <h1 className="dashboard-title">Admin Dashboard</h1>
                
                {/* Tab: Create Instructor */}
                {activeTab === 'create' && (
                    <div className="dashboard-form-container animate-slide-left">
                        <div className="form-header">
                            <h3>Create Instructor</h3>
                        </div>
                        {msg && <div style={{ color: msg.includes('Error') ? 'red' : 'green', marginBottom: '1rem' }}>{msg}</div>}
                        <form onSubmit={handleCreateInstructor}>
                            <div className="form-group">
                                <label className="form-label">Name</label>
                                <input type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div className="form-group">
                                    <label className="form-label">Email</label>
                                    <input type="email" className="form-input" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Phone Number</label>
                                    <input type="tel" className="form-input" value={formData.phoneNumber} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Qualification</label>
                                <input type="text" className="form-input" value={formData.qualification} onChange={(e) => setFormData({...formData, qualification: e.target.value})} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Profile Photo</label>
                                <input type="file" className="form-input" onChange={(e) => setAvatar(e.target.files[0])} accept="image/*" />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div className="form-group">
                                    <label className="form-label">Username</label>
                                    <input type="text" className="form-input" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Password</label>
                                    <div style={{position: 'relative'}}>
                                        <input 
                                            type={showPassword ? "text" : "password"} 
                                            className="form-input" 
                                            value={formData.password} 
                                            onChange={(e) => setFormData({...formData, password: e.target.value})} 
                                            required 
                                        />
                                        <button 
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{
                                                position: 'absolute',
                                                right: '10px',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                color: 'var(--text-muted)'
                                            }}
                                        >
                                            {showPassword ? 'Hide' : 'Show'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <button className="btn btn-primary" style={{width: '100%'}}>Create Instructor</button>
                        </form>
                    </div>
                )}

                {/* Tab: All Instructors */}
                {activeTab === 'instructors' && (
                    <div>
                         {editingUser ? (
                             <div className="dashboard-form-container animate-slide-right">
                                 <div className="form-header">
                                     <h3>Edit Instructor: {editingUser.name}</h3>
                                 </div>
                                 <form onSubmit={handleUpdateUser}>
                                     <div className="form-group">
                                         <label className="form-label">Name</label>
                                         <input type="text" className="form-input" value={editUserData.name} onChange={(e) => setEditUserData({...editUserData, name: e.target.value})} required />
                                     </div>
                                     <div className="form-group">
                                         <label className="form-label">Username</label>
                                         <input type="text" className="form-input" value={editUserData.username} onChange={(e) => setEditUserData({...editUserData, username: e.target.value})} required />
                                     </div>
                                     <div className="form-group">
                                         <label className="form-label">Email</label>
                                         <input type="email" className="form-input" value={editUserData.email} onChange={(e) => setEditUserData({...editUserData, email: e.target.value})} />
                                     </div>
                                     <div className="form-group">
                                         <label className="form-label">Phone Number</label>
                                         <input type="tel" className="form-input" value={editUserData.phoneNumber} onChange={(e) => setEditUserData({...editUserData, phoneNumber: e.target.value})} />
                                     </div>
                                     <div className="form-group">
                                         <label className="form-label">Qualification</label>
                                         <input type="text" className="form-input" value={editUserData.qualification} onChange={(e) => setEditUserData({...editUserData, qualification: e.target.value})} />
                                     </div>
                                     <div className="form-group">
                                         <label className="form-label">New Password (leave blank to keep current)</label>
                                         <input type="password" className="form-input" value={editUserData.password} onChange={(e) => setEditUserData({...editUserData, password: e.target.value})} placeholder="New Password" />
                                     </div>
                                     <div className="form-group">
                                         <label className="form-label">Profile Photo (leave blank to keep current)</label>
                                         {editingUser.avatar && <div style={{ marginBottom: '5px' }}><img src={editingUser.avatar} alt="Current" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} /></div>}
                                         <input type="file" className="form-input" onChange={(e) => setEditAvatar(e.target.files[0])} accept="image/*" />
                                     </div>
                                     <div style={{display: 'flex', gap: '10px'}}>
                                         <button className="btn btn-primary">Update</button>
                                         <button type="button" className="btn btn-outline" onClick={() => setEditingUser(null)}>Cancel</button>
                                     </div>
                                 </form>
                             </div>
                         ) : (
                             <div className="list-grid animate-fade-in">
                                 {instructors.map(inst => (
                                     <div key={inst._id} className="list-item">
                                         <div className="item-info">
                                             <h4>{inst.name}</h4>
                                             <span className="item-sub-info">@{inst.username} | {inst.email || 'No Email'}</span>
                                         </div>
                                         <div className="item-actions">
                                             <button className="btn btn-outline" onClick={() => handleEditUser(inst)}>Edit</button>
                                         </div>
                                     </div>
                                 ))}
                                 {instructors.length === 0 && <p>No instructors found.</p>}
                             </div>
                         )}
                    </div>
                )}

                 {/* Tab: All Students */}
                {activeTab === 'students' && (
                    <div className="list-grid animate-fade-in">
                         {students.map(std => (
                             <div key={std._id} className="list-item">
                                 <div className="item-info">
                                     <h4>{std.name}</h4>
                                     <span className="item-sub-info">{std.email}</span>
                                     <div style={{ fontSize: '0.8rem', marginTop: '0.25rem', color: 'var(--primary)' }}>
                                        <strong>enrolled in:</strong> {std.enrolledCourses?.join(', ') || 'No active enrollments'}
                                     </div>
                                 </div>
                                 <div className="item-actions">
                                     <span className="badge" style={{ background: 'var(--primary)', marginRight: '0.5rem', color: 'white' }}>
                                         {std.enrolledCourses?.length || 0} Courses
                                     </span>
                                     <span className="badge">Student</span>
                                 </div>
                             </div>
                         ))}
                         {students.length === 0 && <p>No students found.</p>}
                    </div>
                )}

                {/* Tab: All Courses */}
                {activeTab === 'courses' && (
                    <div className="animate-fade-in">
                         <div className="filter-bar">
                             <div className="search-wrapper">
                                 <Search className="search-icon" size={18}/>
                                 <input 
                                    type="text" 
                                    className="search-input-field" 
                                    placeholder="Search by Title or Instructor..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                 />
                             </div>
                             <select className="filter-select" value={filterDate} onChange={(e) => setFilterDate(e.target.value)}>
                                 <option value="all">All Time</option>
                                 <option value="today">Today</option>
                                 <option value="week">Past Week</option>
                             </select>
                         </div>

                         <div className="list-grid">
                             {filteredCourses.map(course => (
                                 <div key={course._id} className="list-item">
                                     <div className="item-info">
                                         <h4>{course.title}</h4>
                                         <span className="item-sub-info">Instructor: {course.instructor?.name || 'Unknown'} | {new Date(course.createdAt).toLocaleDateString()}</span>
                                     </div>
                                     <div className="item-actions">
                                         <span className="badge">₹{course.price}</span>
                                         <span className="badge" style={{ marginLeft: '10px' }}>{course.category}</span>
                                         <button 
                                            onClick={() => handleToggleFeature(course._id)}
                                            className="btn-feature"
                                            title={course.isFeatured ? "Remove from Featured" : "Add to Featured"}
                                        >
                                            <Star 
                                                size={20} 
                                                fill={course.isFeatured ? "gold" : "none"} 
                                                color={course.isFeatured ? "gold" : "var(--text-muted)"} 
                                            />
                                        </button>
                                        <button 
                                            onClick={() => handleDeleteCourse(course._id)}
                                            className="btn-feature"
                                            style={{ marginLeft: '10px', color: '#dc2626' }}
                                            title="Delete Course"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                     </div>
                                 </div>
                             ))}
                             {filteredCourses.length === 0 && <p>No courses found.</p>}
                         </div>
                    </div>
                )}
                
                {/* Tab: Applications */}
                {activeTab === 'applications' && (
                    <div className="list-grid animate-fade-in">
                        {applications.map(app => (
                            <div key={app._id} className="application-card">
                                <div className="app-header">
                                    <div>
                                        <h4>{app.name}</h4>
                                        <div className="item-sub-info">
                                            {app.email} • {app.phoneNumber}
                                        </div>
                                    </div>
                                    <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                                        <span className={`app-status status-${app.status}`}>
                                            {app.status.toUpperCase()}
                                        </span>
                                        {app.status === 'pending' && (
                                            <button 
                                                className="btn btn-primary btn-sm" 
                                                onClick={() => handleApprove(app._id)}
                                            >
                                                Approve
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="app-details">
                                    <strong>Qualification:</strong>
                                    <p style={{marginTop: '0.5rem'}}>{app.qualification}</p>
                                </div>
                                <div className="app-details">
                                    <strong>Experience / Teaching Interest:</strong>
                                    <p className="app-message">{app.experience}</p>
                                </div>
                                <div style={{marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)'}}>
                                    Applied on: {new Date(app.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                        {applications.length === 0 && <p>No applications found.</p>}
                    </div>
                )}

                {/* Tab: Analytics */}
                {activeTab === 'analytics' && analytics && (
                    <div className="animate-fade-in">
                        <div className="stats-grid animate-slide-left">
                            <div className="stat-card">
                                <h2 className="stat-value">{analytics.totalStudents}</h2>
                                <p className="stat-label">Total Students</p>
                            </div>
                            <div className="stat-card">
                                <h2 className="stat-value">{analytics.totalInstructors}</h2>
                                <p className="stat-label">Total Instructors</p>
                            </div>
                            <div className="stat-card">
                                <h2 className="stat-value">{analytics.totalCourses}</h2>
                                <p className="stat-label">Total Courses</p>
                            </div>
                            <div className="stat-card">
                                <h2 className="stat-value">{analytics.totalEnrollments}</h2>
                                <p className="stat-label">Total Enrollments</p>
                            </div>
                            <div className="stat-card" style={{ gridColumn: 'span 2' }}>
                                <h2 className="stat-value">₹{analytics.totalEarnings || 0}</h2>
                                <p className="stat-label">Total Money Earned</p>
                            </div>
                        </div>

                         {/* Charts Section */}
                         <div className="charts-grid animate-slide-right">
                            <div className="chart-card">
                                <h3 className="chart-title">Top Selling Courses (Enrollments)</h3>
                                <ResponsiveContainer width="100%" height="85%">
                                    <BarChart data={salesData.courseSales}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" tick={{fontSize: 12}} interval={0} angle={-30} textAnchor="end" height={60} />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip />
                                        <Legend wrapperStyle={{paddingTop: '20px'}} />
                                        <Bar dataKey="sales" fill="#0088FE" name="Enrollments" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="chart-card">
                                <h3 className="chart-title">Sales by Category</h3>
                                <ResponsiveContainer width="100%" height="85%">
                                    <PieChart>
                                        <Pie
                                            data={salesData.categorySales}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                                            outerRadius={100}
                                            fill="#82ca9d"
                                            dataKey="value"
                                        >
                                            {salesData.categorySales.map((entry, index) => (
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

            </div>
        </div>
    );
};

export default AdminDashboard;
