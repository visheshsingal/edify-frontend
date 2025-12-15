import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import AllCourses from './pages/AllCourses';
import CourseDetails from './pages/CourseDetails';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import MyCourses from './pages/MyCourses'; // Keep for now if referenced, or remove if unused. Let's keep to avoid errors if I missed removing it usage.
import ApplyInstructor from './pages/ApplyInstructor';
import ScrollToTop from './components/ScrollToTop';
import StudentDashboard from './pages/StudentDashboard';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />; // Or unauthorized page

  return children;
};

function AppRoutes() {
  return (
    <>
      <Navbar />
      <div style={{ minHeight: 'calc(100vh - 300px)' }}> {/* Spacer for footer sticky effect */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/courses" element={<AllCourses />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          <Route 
            path="/my-courses" 
            element={<Navigate to="/dashboard" replace />} 
          />
          
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/instructor/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                <InstructorDashboard />
              </ProtectedRoute>
            } 
          />
           <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['user', 'admin', 'instructor']}>
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/apply-instructor" 
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <ApplyInstructor />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
      <Footer />
    </>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
