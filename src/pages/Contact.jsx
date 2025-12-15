import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    // Add your form submission logic here
    alert('Thank you for your message! We will get back to you soon.');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const contactInfo = [
    {
      icon: <Mail size={24} />,
      title: 'Email Us',
      info: 'support@edify.com',
      subInfo: 'We reply within 24 hours'
    },
    {
      icon: <Phone size={24} />,
      title: 'Call Us',
      info: '+1 (555) 123-4567',
      subInfo: 'Mon-Fri from 9am to 6pm'
    },
    {
      icon: <MapPin size={24} />,
      title: 'Visit Us',
      info: '123 Learning Street',
      subInfo: 'Knowledge City, ED 10101'
    }
  ];

  return (
    <div className="contact-page">
      {/* Banner Section */}
      <section className="page-banner">
        <div className="banner-overlay"></div>
        <div className="container banner-content">
          <h1 className="banner-title">Contact Us</h1>
          <p className="banner-subtitle">We'd love to hear from you. Get in touch with us!</p>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="section">
        <div className="container">
          <div className="contact-info-grid">
            {contactInfo.map((item, index) => (
              <div key={index} className="contact-info-card glass-panel">
                <div className="contact-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p className="contact-main-info">{item.info}</p>
                <p className="contact-sub-info">{item.subInfo}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="section form-section">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-form-intro">
              <h2>Send Us a Message</h2>
              <p>
                Have a question or feedback? Fill out the form and our team will get back to you 
                as soon as possible. We're here to help!
              </p>
              
              <div className="contact-features">
                <div className="feature-item">
                  <MessageCircle size={20} />
                  <span>Quick Response</span>
                </div>
                <div className="feature-item">
                  <Mail size={20} />
                  <span>Email Support</span>
                </div>
                <div className="feature-item">
                  <Phone size={20} />
                  <span>Phone Support</span>
                </div>
              </div>
            </div>

            <div className="contact-form-wrapper glass-panel">
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Your Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Your Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="john@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="How can we help you?"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    className="form-input"
                    rows="6"
                    placeholder="Tell us more about your inquiry..."
                    required
                  ></textarea>
                </div>

                <button type="submit" className="btn btn-primary btn-submit">
                  <Send size={20} />
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
