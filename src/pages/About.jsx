import React from 'react';
import { Users, Award, BookOpen, Target, TrendingUp, Heart } from 'lucide-react';
import './About.css';

const About = () => {
  const stats = [
    { number: '50K+', label: 'Active Students' },
    { number: '500+', label: 'Expert Instructors' },
    { number: '1000+', label: 'Quality Courses' },
    { number: '95%', label: 'Success Rate' }
  ];

  const values = [
    {
      icon: <Target size={40} />,
      title: 'Our Mission',
      description: 'To democratize education by making high-quality learning accessible to everyone, everywhere.'
    },
    {
      icon: <Heart size={40} />,
      title: 'Our Vision',
      description: 'To create a world where anyone can transform their life through learning and skill development.'
    },
    {
      icon: <TrendingUp size={40} />,
      title: 'Our Goal',
      description: 'To empower millions of learners worldwide to achieve their career and personal goals.'
    }
  ];

  const features = [
    {
      icon: <Users size={32} />,
      title: 'Expert Instructors',
      description: 'Learn from industry professionals with years of real-world experience and passion for teaching.'
    },
    {
      icon: <Award size={32} />,
      title: 'Certified Courses',
      description: 'Earn recognized certificates upon completion to showcase your skills to employers worldwide.'
    },
    {
      icon: <BookOpen size={32} />,
      title: 'Lifetime Access',
      description: 'Get unlimited access to your courses and learn at your own pace, anytime, anywhere.'
    }
  ];

  return (
    <div className="about-page">
      {/* Banner Section */}
      <section className="page-banner">
        <div className="banner-overlay"></div>
        <div className="container banner-content">
          <h1 className="banner-title">About Edify</h1>
          <p className="banner-subtitle">Empowering learners worldwide with quality education</p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="section">
        <div className="container">
          <div className="about-intro">
            <h2 className="section-title">
              Transforming Lives Through <span className="gradient-text">Education</span>
            </h2>
            <p className="section-subtitle">
              Edify is a leading online learning platform dedicated to helping students, professionals, 
              and lifelong learners acquire new skills and achieve their goals. We believe that education 
              is the key to unlocking human potential and creating a better future for all.
            </p>
          </div>

          {/* Stats */}
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <h3>{stat.number}</h3>
                <p>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="section values-section">
        <div className="container">
          <h2 className="section-title">Our Core Values</h2>
          <div className="values-grid">
            {values.map((value, index) => (
              <div key={index} className="value-card glass-panel">
                <div className="value-icon">{value.icon}</div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="section story-section">
        <div className="container">
          <h2 className="section-title">Our Story</h2>
          <div className="story-grid">
            <div className="story-image">
              <img 
                src="https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg" 
                alt="Our Story"
              />
            </div>
            <div className="story-text">
              <div className="story-highlight">
                <h3>Building the Future of Education</h3>
                <p>
                  Founded in 2020, Edify started with a simple yet powerful mission: to make quality 
                  education accessible to everyone, regardless of their location or background.
                </p>
              </div>
              
              <div className="story-content">
                <p>
                  What began as a small team of passionate educators has grown into a global platform 
                  serving thousands of students worldwide. We believe that education is not just about 
                  acquiring knowledge—it's about transforming lives and creating opportunities.
                </p>
                <p>
                  Today, we partner with industry experts and leading institutions to offer courses that 
                  are comprehensive, practical, and relevant to today's job market. Our commitment to 
                  excellence and innovation continues to drive us forward as we help learners achieve 
                  their dreams.
                </p>
              </div>

              <div className="story-stats">
                <div className="story-stat">
                  <h4>2020</h4>
                  <p>Founded</p>
                </div>
                <div className="story-stat">
                  <h4>50K+</h4>
                  <p>Students Served</p>
                </div>
                <div className="story-stat">
                  <h4>100+</h4>
                  <p>Countries</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
