import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { PlayCircle, Lock, CheckCircle, AlertCircle, Clock, BookOpen } from 'lucide-react';
import './CourseDetails.css';

const CourseDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentVideo, setCurrentVideo] = useState(null);

    useEffect(() => {
        fetchCourse();
    }, [id]);

    // Update currentVideo when course updates (e.g. after enrollment to get videoUrl)
    useEffect(() => {
        if (course && currentVideo) {
            const updatedVideo = course.videos?.find(v => v._id === currentVideo._id);
            if (updatedVideo && updatedVideo.videoUrl && updatedVideo.videoUrl !== currentVideo.videoUrl) {
                setCurrentVideo(updatedVideo);
            }
        }
    }, [course]);

    // Progress tracking
    const [lastProgressUpdate, setLastProgressUpdate] = useState(0);
    const [youtubePlayer, setYoutubePlayer] = useState(null);

    // Track video progress
    const trackProgress = async (videoId, percentage) => {
        if (!user || !isEnrolled || !course) return;
        
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5004/api/progress/track', {
                courseId: course._id,
                videoId: videoId,
                completionPercentage: percentage
            }, {
                headers: { 'x-auth-token': token }
            });
        } catch (err) {
            console.error('Error tracking progress:', err);
        }
    };

    // YouTube Player Setup
    useEffect(() => {
        if (!currentVideo || currentVideo.type !== 'youtube' || !currentVideo.videoUrl) return;

        // Load YouTube IFrame API
        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        }

        const initPlayer = () => {
            const videoId = getYouTubeId(currentVideo.videoUrl);
            if (!videoId) return;

            const player = new window.YT.Player('youtube-player', {
                videoId: videoId,
                events: {
                    onStateChange: (event) => {
                        // Track when video ends
                        if (event.data === window.YT.PlayerState.ENDED) {
                            trackProgress(currentVideo._id, 100);
                        }
                    }
                }
            });

            setYoutubePlayer(player);

            // Track progress every 10 seconds
            const interval = setInterval(() => {
                if (player && player.getCurrentTime && player.getDuration) {
                    const currentTime = player.getCurrentTime();
                    const duration = player.getDuration();
                    if (duration > 0) {
                        const percentage = Math.round((currentTime / duration) * 100);
                        if (percentage > lastProgressUpdate + 5) { // Update every 5%
                            trackProgress(currentVideo._id, percentage);
                            setLastProgressUpdate(percentage);
                        }
                    }
                }
            }, 10000);

            return () => clearInterval(interval);
        };

        if (window.YT && window.YT.Player) {
            initPlayer();
        } else {
            window.onYouTubeIframeAPIReady = initPlayer;
        }

        return () => {
            if (youtubePlayer) {
                youtubePlayer.destroy();
            }
        };
    }, [currentVideo]);

    // HTML5 Video Progress Tracking
    useEffect(() => {
        if (!currentVideo || currentVideo.type !== 'upload' || !currentVideo.videoUrl) return;

        const videoElement = document.querySelector('video');
        if (!videoElement) return;

        const handleTimeUpdate = () => {
            const percentage = Math.round((videoElement.currentTime / videoElement.duration) * 100);
            if (percentage > lastProgressUpdate + 5) { // Update every 5%
                trackProgress(currentVideo._id, percentage);
                setLastProgressUpdate(percentage);
            }
        };

        const handleEnded = () => {
            trackProgress(currentVideo._id, 100);
        };

        videoElement.addEventListener('timeupdate', handleTimeUpdate);
        videoElement.addEventListener('ended', handleEnded);

        return () => {
            videoElement.removeEventListener('timeupdate', handleTimeUpdate);
            videoElement.removeEventListener('ended', handleEnded);
        };
    }, [currentVideo]);

    const fetchCourse = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = token ? { 'x-auth-token': token } : {};
            const res = await axios.get(`http://localhost:5004/api/courses/${id}`, { headers });
            
            if (res.data) {
                setCourse(res.data);
                // Safe check for videos
                // Auto-select removed to show thumbnail initially
                // if (res.data.videos && Array.isArray(res.data.videos) && res.data.videos.length > 0) {
                //      setCurrentVideo(res.data.videos[0]);
                // }
            } else {
                setError('Course not found');
            }
        } catch (err) {
            console.error(err);
            setError('Failed to load course details');
        } finally {
            setLoading(false);
        }
    };

    const handleBuyNow = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const orderRes = await axios.post('http://localhost:5004/api/payment/create-order', 
                { courseId: course._id }, 
                { headers: { 'x-auth-token': token } }
            );

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_RjSP0HzeykI5Mj",
                amount: orderRes.data.amount,
                currency: orderRes.data.currency,
                name: "Edify",
                description: `Purchase ${course.title}`,
                order_id: orderRes.data.id,
                handler: async function (response) {
                    try {
                        const verifyRes = await axios.post('http://localhost:5004/api/payment/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            courseId: course._id
                        }, { headers: { 'x-auth-token': token } });

                        if (verifyRes.data.msg === 'success') {
                            setCourse(prev => {
                                // Optimistically update enrollment to show "Enrolled" button immediately
                                if (!prev) return prev;
                                const alreadyEnrolled = prev.enrolledStudents?.some(id => 
                                    (typeof id === 'object' ? id.toString() : String(id)) === (typeof user._id === 'object' ? user._id.toString() : String(user._id))
                                );
                                if (alreadyEnrolled) return prev;
                                
                                return {
                                    ...prev,
                                    enrolledStudents: [...(prev.enrolledStudents || []), user._id]
                                };
                            });
                            
                            alert('Payment Successful! You are enrolled.');
                            await fetchCourse(); // Refresh to update enrollment status and get unlocked video URLs
                        } else {
                            alert('Payment verification failed.');
                        }
                    } catch (error) {
                       console.error(error);
                       alert('Payment verification error');
                    }
                },
                prefill: {
                    name: user.name,
                    email: user.email,
                    contact: "9999999999"
                },
                theme: {
                    color: "#3399cc"
                }
            };

            const rzp1 = new window.Razorpay(options);
            rzp1.open();

        } catch (err) {
            console.error(err);
            alert('Error initiating payment');
        }
    };

    const isEnrolled = useMemo(() => {
        if (!user || !course) return false;
        
        try {
            // Helper to clean IDs for comparison (handle objects, strings, quotes)
            const cleanId = (id) => {
                if (!id) return '';
                const str = typeof id === 'object' ? (id.toString ? id.toString() : JSON.stringify(id)) : String(id);
                return str.replace(/['"]+/g, '').trim().toLowerCase();
            };

            const userId = cleanId(user._id);

            // Check if user is the instructor
            const instr = course.instructor;
            const instructorId = instr && (instr._id || instr);
            if (cleanId(instructorId) === userId) return true;

            // Check if user is in enrolledStudents array
            if (course.enrolledStudents && Array.isArray(course.enrolledStudents)) {
                if (course.enrolledStudents.some(id => cleanId(id) === userId)) return true;
            }

            // FALLBACK: If backend sent video URLs
            if (course.videos && course.videos.length > 0) {
                 const firstVideo = course.videos[0];
                 if (!firstVideo.isFree && firstVideo.videoUrl) {
                     return true;
                 }
            }
        } catch (e) {
             // ...
            console.error("Error in isEnrolled check:", e);
            return false;
        }

        return false;
    }, [user, course]);

    if (loading) return (
        <div className="course-details-page loading-state">
            <div className="loader"></div>
            <p>Loading course details...</p>
        </div>
    );

    if (error || !course) return (
        <div className="course-details-page error-state">
            <AlertCircle size={48} />
            <h2>{error || 'Course not found'}</h2>
            <button className="btn btn-primary" onClick={() => navigate('/courses')}>
                Back to Courses
            </button>
        </div>
    );

    const videos = course.videos || [];

    // Helper to extract YouTube ID
    const getYouTubeId = (url) => {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    return (
        <div className="course-details-page">
            <div className="container">
                <div className="course-grid">
                    
                    {/* Left Column: Player & Info */}
                    <div className="course-main">
                        <div className="video-player-container">
                            {currentVideo ? (
                                <div className="video-wrapper">
                                    {currentVideo.type === 'youtube' && currentVideo.videoUrl ? (
                                        <iframe 
                                            id="youtube-player"
                                            src={`https://www.youtube.com/embed/${getYouTubeId(currentVideo.videoUrl)}?enablejsapi=1`}
                                            title={currentVideo.title} 
                                            frameBorder="0" 
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                            allowFullScreen
                                        ></iframe>
                                    ) : (
                                        <video controls controlsList="nodownload">
                                            <source src={currentVideo.videoUrl} type="video/mp4" />
                                            Your browser does not support the video tag.
                                        </video>
                                    )}
                                </div>
                            ) : (
                                <div className="video-placeholder" style={{ padding: 0 }}>
                                    {course.thumbnail ? (
                                        <img 
                                            src={course.thumbnail} 
                                            alt={course.title} 
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                        />
                                    ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
                                            <PlayCircle size={64} />
                                            <h3>Select a video content to start learning</h3>
                                            {!isEnrolled && <p>Enroll now to access full course content</p>}
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {currentVideo && (
                                <div className="current-video-info">
                                    <h2>{currentVideo.title}</h2>
                                </div>
                            )}
                        </div>

                        <div className="course-info-section">
                            <h1>{course.title}</h1>
                            <div className="course-badges">
                                <span className="category-badge">{course.category}</span>
                                <span className="info-badge"><Clock size={16} /> Lifetime Access</span>
                                <span className="info-badge"><BookOpen size={16} /> {videos.length} Lessons</span>
                            </div>
                            <div className="course-description">
                                <h3>About this course</h3>
                                <p style={{ 
                                    whiteSpace: 'pre-wrap', 
                                    wordBreak: 'break-word', 
                                    overflowWrap: 'break-word',
                                    maxHeight: 'none',
                                    height: 'auto',
                                    display: 'block'
                                }}>{course.description}</p>
                            </div>
                        </div>

                        <div className="instructor-section">
                            <h3>Instructor</h3>
                            <div className="instructor-card">
                                <img 
                                    src={course.instructor?.avatar || "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png"} 
                                    alt={course.instructor?.name} 
                                    className="instructor-avatar"
                                />
                                <div className="instructor-details">
                                    <h4>{course.instructor?.name || "Instructor"}</h4>
                                    <p className="instructor-qual">{course.instructor?.qualification}</p>
                                    <p className="instructor-email">{course.instructor?.email}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Syllabus & Payment */}
                    <div className="course-sidebar">
                        {/* Price Card */}
                        <div className="price-card">
                            <div className="price-header">
                                <span className="price-label">Price</span>
                                <span className="price-amount">₹{course.price}</span>
                            </div>
                            
                            {!isEnrolled ? (
                                <button className="btn btn-primary btn-enroll" onClick={handleBuyNow}>
                                    Enroll Now
                                </button>
                            ) : (
                                <button className="btn btn-success btn-enrolled" disabled>
                                    <CheckCircle size={20} /> Enrolled
                                </button>
                            )}
                            
                            <p className="guarantee-text">30-Day Money-Back Guarantee</p>
                        </div>

                        {/* Course Content List */}
                        <div className="content-list-card">
                            <h3>Course Content</h3>
                            <div className="content-list">
                                {videos.length > 0 ? (
                                    videos.map((video, index) => {
                                        const canWatch = isEnrolled || video.isFree;
                                        const isActive = currentVideo && currentVideo._id === video._id;
                                        
                                        return (
                                            <div 
                                                key={index} 
                                                className={`content-item ${isActive ? 'active' : ''} ${!canWatch ? 'locked' : ''}`}
                                                onClick={() => canWatch && setCurrentVideo(video)}
                                            >
                                                <div className="content-icon">
                                                    {canWatch ? (
                                                        isActive ? <PlayCircle size={20} /> : <CheckCircle size={20} />
                                                    ) : (
                                                        <Lock size={20} />
                                                    )}
                                                </div>
                                                <div className="content-details">
                                                    <span className="content-title">{index + 1}. {video.title}</span>
                                                    <div className="content-meta">
                                                        {!canWatch && <span className="status-badge locked">Locked</span>}
                                                        {video.isFree && !isEnrolled && <span className="status-badge free">Free Preview</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })
                                ) : (
                                    <p className="no-content">No lessons added yet.</p>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default CourseDetails;
