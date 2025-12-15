import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, Filter } from 'lucide-react';
import CourseCard from '../components/CourseCard';
import './AllCourses.css';

const AllCourses = () => {
    const [courses, setCourses] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const res = await axios.get('http://localhost:5004/api/courses');
                if (Array.isArray(res.data)) {
                    setCourses(res.data);
                }
            } catch (error) {
                 console.error("Error fetching courses", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, []);

    const categories = [
        'All',
        'Web Development',
        'Android Development',
        'Digital Marketing',
        'SEO',
        'Data Science',
        'UI / UX Design',
        'Cyber Security',
        'Programming Basics'
    ];

    const filteredCourses = courses.filter(course => {
        const title = course.title || '';
        const desc = course.description || '';
        const category = course.category || '';

        const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            desc.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesCategory = selectedCategory === 'All' || 
                               category === selectedCategory;
                               
        return matchesSearch && matchesCategory;
    });

    if (loading) return <div className="container section" style={{paddingTop: '100px'}}>Loading...</div>;

    return (
        <div className="courses-page">
            {/* Banner Section */}
            <section className="page-banner">
                <div className="banner-overlay"></div>
                <div className="container banner-content">
                    <h1 className="banner-title">Explore Our Courses</h1>
                    <p className="banner-subtitle">Discover thousands of courses to advance your career</p>
                </div>
            </section>

            {/* Search and Filter Section */}
            <section className="section">
                <div className="container">
                    <div className="search-filter-section">
                        <div className="search-box">
                            <Search size={20} />
                            <input
                                type="text"
                                placeholder="Search courses..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                        </div>

                        <div className="category-filters">
                            {categories.map(category => (
                                <button
                                    key={category}
                                    className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                                    onClick={() => setSelectedCategory(category)}
                                >
                                    {category.charAt(0).toUpperCase() + category.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Courses Grid */}
                    <div className="courses-count">
                        <p>{filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'} found</p>
                    </div>

                    {filteredCourses.length > 0 ? (
                        <div className="grid-cols-3">
                            {filteredCourses.map(course => (
                                <CourseCard key={course._id} course={course} />
                            ))}
                        </div>
                    ) : (
                        <div className="no-courses">
                            <p>No courses found matching your criteria.</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default AllCourses;
