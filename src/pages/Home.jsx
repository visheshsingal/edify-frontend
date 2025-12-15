import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Users, Award, BookOpen, TrendingUp, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import CourseCard from '../components/CourseCard';
import './Home.css';

const Home = () => {
    const [courses, setCourses] = useState([]);
    const [currentSlide, setCurrentSlide] = useState(0);

    // Hero slider images - placeholder URLs from Pexels
    const heroSlides = [
        {
            image: 'https://images.pexels.com/photos/4443160/pexels-photo-4443160.jpeg',
            title: 'Transform Your Future',
            subtitle: 'Learn from industry experts and advance your career'
        },
        {
            image: 'https://images.pexels.com/photos/5212345/pexels-photo-5212345.jpeg',
            title: 'Master New Skills',
            subtitle: 'Access thousands of courses in technology, business, and more'
        },
        {
            image: 'https://images.pexels.com/photos/7092350/pexels-photo-7092350.jpeg',
            title: 'Join Global Community',
            subtitle: 'Connect with millions of learners worldwide'
        }
    ];

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const res = await axios.get('http://localhost:5004/api/courses');
                if (res.data.length > 0) {
                    const featured = res.data.filter(c => c.isFeatured);
                    // If no featured courses, maybe show top 6? Or strict filtered?
                    // User said "jo usme mark ho vohi home page pe feature pe dikhe" -> Strict filter.
                    // But if 0 marked, let's fallback to Top 3 to avoid emptiness, or just empty?
                    // Let's stick to strict filter as per request.
                    setCourses(featured);
                }
            } catch (error) {
                console.error('Error fetching courses', error);
            }
        };
        fetchCourses();
    }, []);

    // Auto-advance slider
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
    };

    const whyUsFeatures = [
        {
            icon: <Users size={40} />,
            title: 'Expert Instructors',
            description: 'Learn from industry professionals with years of real-world experience'
        },
        {
            icon: <Award size={40} />,
            title: 'Certified Courses',
            description: 'Earn recognized certificates upon completion of courses'
        },
        {
            icon: <BookOpen size={40} />,
            title: 'Flexible Learning',
            description: 'Study at your own pace with lifetime access to course materials'
        },
        {
            icon: <TrendingUp size={40} />,
            title: 'Career Growth',
            description: 'Advance your career with in-demand skills and knowledge'
        }
    ];

    const testimonials = [
        {
            name: 'Sarah Johnson',
            role: 'Software Developer',
            image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
            text: 'Edify transformed my career! The courses are comprehensive and the instructors are top-notch. Highly recommended!',
            rating: 5
        },
        {
            name: 'Michael Chen',
            role: 'Data Scientist',
            image: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
            text: 'The best online learning platform I\'ve used. The quality of content and support is exceptional.',
            rating: 5
        },
        {
            name: 'Emily Rodriguez',
            role: 'UX Designer',
            image: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg',
            text: 'I gained practical skills that I could immediately apply in my job. Worth every penny!',
            rating: 5
        }
    ];

    return (
        <div className="home-page">
            {/* Hero Section with Slider */}
            <section className="hero-section">
                <div className="hero-slider">
                    {heroSlides.map((slide, index) => (
                        <div
                            key={index}
                            className={`hero-slide ${index === currentSlide ? 'active' : ''}`}
                            style={{ backgroundImage: `url(${slide.image})` }}
                        >
                            <div className="hero-overlay"></div>
                        </div>
                    ))}
                </div>
                
                <div className="container hero-content">
                    <div className="hero-text animate-fade-in">
                        <span className="hero-tag">Welcome to Edify</span>
                        <h1 className="hero-title">{heroSlides[currentSlide].title}</h1>
                        <p className="hero-subtitle">{heroSlides[currentSlide].subtitle}</p>
                        <div className="hero-buttons">
                            <Link to="/courses" className="btn btn-primary btn-lg">
                                Explore Courses <ArrowRight size={20} />
                            </Link>
                            <Link to="/about" className="btn btn-white btn-lg">
                                Learn More
                            </Link>
                        </div>
                    </div>
                </div>

                <button className="slider-btn prev" onClick={prevSlide}>
                    <ChevronLeft size={24} />
                </button>
                <button className="slider-btn next" onClick={nextSlide}>
                    <ChevronRight size={24} />
                </button>

                <div className="slider-dots">
                    {heroSlides.map((_, index) => (
                        <button
                            key={index}
                            className={`dot ${index === currentSlide ? 'active' : ''}`}
                            onClick={() => setCurrentSlide(index)}
                        />
                    ))}
                </div>
            </section>

            {/* Stats Section */}
            <section className="stats-section">
                <div className="container">
                    <div className="stats-grid">
                        <div className="stat-item">
                            <h3>10,000+</h3>
                            <p>Active Students</p>
                        </div>
                        <div className="stat-item">
                            <h3>500+</h3>
                            <p>Expert Instructors</p>
                        </div>
                        <div className="stat-item">
                            <h3>1,000+</h3>
                            <p>Quality Courses</p>
                        </div>
                        <div className="stat-item">
                            <h3>95%</h3>
                            <p>Success Rate</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Courses */}
            <section className="section courses-section">
                <div className="container">
                    <div className="section-header">
                        <div>
                            <h2 className="section-title">
                                Featured <span className="gradient-text">Courses</span>
                            </h2>
                            <p className="section-subtitle">
                                Handpicked courses to get you started on your learning journey
                            </p>
                        </div>
                    </div>

                    <div className="grid-cols-3">
                        {courses.map(course => (
                            <CourseCard key={course._id} course={course} />
                        ))}
                    </div>

                    <div className="view-all-container">
                        <Link to="/courses" className="btn btn-outline btn-lg">
                            View All Courses <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="section why-us-section">
                <div className="container">
                    <h2 className="section-title">
                        Why Choose <span className="gradient-text">Edify</span>
                    </h2>
                    <p className="section-subtitle">
                        We provide the best learning experience with cutting-edge technology and expert guidance
                    </p>

                    <div className="why-us-content">
                        <div className="why-us-image">
                            <img 
                                src="https://images.pexels.com/photos/4962977/pexels-photo-4962977.jpeg" 
                                alt="Why Choose Us"
                            />
                        </div>
                        <div className="why-us-features">
                            {whyUsFeatures.map((feature, index) => (
                                <div key={index} className="feature-card">
                                    <div className="feature-icon">{feature.icon}</div>
                                    <div className="feature-content">
                                        <h3>{feature.title}</h3>
                                        <p>{feature.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="section testimonials-section">
                <div className="container">
                    <h2 className="section-title">
                        What Our <span className="gradient-text">Students Say</span>
                    </h2>
                    <p className="section-subtitle">
                        Join thousands of satisfied learners who have transformed their careers
                    </p>

                    <div className="testimonials-grid">
                        {testimonials.map((testimonial, index) => (
                            <div key={index} className="testimonial-card glass-panel">
                                <div className="testimonial-rating">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <Star key={i} size={18} fill="var(--accent)" color="var(--accent)" />
                                    ))}
                                </div>
                                <p className="testimonial-text">"{testimonial.text}"</p>
                                <div className="testimonial-author">
                                    <img src={testimonial.image} alt={testimonial.name} />
                                    <div>
                                        <h4>{testimonial.name}</h4>
                                        <p>{testimonial.role}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-grid">
                        <div className="cta-content">
                            <span className="cta-badge">Start Learning Today</span>
                            <h2>Transform Your Future with Quality Education</h2>
                            <p>Join thousands of students worldwide who are advancing their careers and achieving their goals through our expert-led courses.</p>
                            
                            <div className="cta-features">
                                <div className="cta-feature">
                                    <CheckCircle size={20} />
                                    <span>Lifetime Access</span>
                                </div>
                                <div className="cta-feature">
                                    <CheckCircle size={20} />
                                    <span>Expert Instructors</span>
                                </div>
                                <div className="cta-feature">
                                    <CheckCircle size={20} />
                                    <span>Certificate of Completion</span>
                                </div>
                            </div>

                            <div className="cta-buttons">
                                <Link to="/signup" className="btn btn-primary btn-lg">
                                    Get Started Free <ArrowRight size={20} />
                                </Link>
                                <Link to="/courses" className="btn btn-outline btn-lg">
                                    Browse Courses
                                </Link>
                            </div>
                        </div>

                        <div className="cta-image">
                            <img 
                                src="https://images.unsplash.com/photo-1544531586-fde5298cdd40?q=80&w=2070&auto=format&fit=crop" 
                                alt="Students Learning"
                            />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
