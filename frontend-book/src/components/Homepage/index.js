import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import useBaseUrl from '@docusaurus/useBaseUrl';
import './styles.module.css';

function FeatureCard({title, description, icon, link}) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3 className="feature-title">{title}</h3>
      <p className="feature-description">{description}</p>
      {link && (
        <Link to={link.path} className="feature-link">
          {link.text}
        </Link>
      )}
    </div>
  );
}

function HomepageHero() {
  const {siteConfig} = useDocusaurusContext();

  return (
    <section className="hero-section">
      <div className="hero-container">
        <div className="hero-content">
          <h1 className="hero-title">
            {siteConfig.title}
          </h1>
          <p className="hero-subtitle">
            {siteConfig.tagline}
          </p>
          <div className="hero-cta">
            <Link className="button button--primary button--lg hero-button" to="/docs/intro">
              Get Started
            </Link>
            <Link className="button button--secondary button--lg hero-button" to="/docs/category/module-1---frontend-fundamentals">
              Browse Modules
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <div className="hero-placeholder">
            <span>📚</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    {
      title: 'Modern Frontend Fundamentals',
      description: 'Learn the core technologies and concepts that power modern web development.',
      icon: '⚛️',
      link: { path: '/docs/category/module-1---frontend-fundamentals', text: 'Explore Module 1' }
    },
    {
      title: 'Advanced Techniques',
      description: 'Dive deep into advanced patterns and best practices for experienced developers.',
      icon: '🚀',
      link: { path: '/docs/category/module-2---advanced-frontend-development', text: 'Explore Module 2' }
    },
    {
      title: 'AI & Robotics Integration',
      description: 'Discover how artificial intelligence and robotics intersect with frontend technologies.',
      icon: '🤖',
      link: { path: '/docs/category/module-3---the-ai-robot-brain-nvidia-isaac', text: 'Explore Module 3' }
    },
    {
      title: 'Vision-Language-Action Systems',
      description: 'Understand how vision, language, and action systems work together in modern AI.',
      icon: '👁️',
      link: { path: '/docs/category/module-4---vision-language-action-vla', text: 'Explore Module 4' }
    }
  ];

  return (
    <section className="features-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Learning Paths</h2>
          <p className="section-description">Choose your path to master modern frontend development and AI integration</p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              link={feature.link}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="cta-section">
      <div className="container">
        <div className="cta-content">
          <h2 className="cta-title">Ready to Start Learning?</h2>
          <p className="cta-description">Join thousands of developers mastering modern frontend technologies and AI integration.</p>
          <div className="cta-buttons">
            <Link className="button button--primary button--lg cta-button" to="/docs/intro">
              Begin Your Journey
            </Link>
            <Link className="button button--secondary button--lg cta-button" to="/blog">
              Read Our Blog
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Homepage() {
  return (
    <main className="homepage">
      <HomepageHero />
      <FeaturesSection />
      <CTASection />
    </main>
  );
}



