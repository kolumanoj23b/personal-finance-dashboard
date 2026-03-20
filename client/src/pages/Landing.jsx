import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  HiOutlineChartPie, HiOutlineCurrencyRupee, HiOutlineLightBulb,
  HiOutlineShieldCheck, HiOutlineDocumentReport, HiOutlineBell,
  HiOutlineArrowRight, HiOutlinePlay, HiOutlineCheck, HiOutlineStar
} from 'react-icons/hi';

/* ═══════════════════════════════════════════
   PARTICLE CANVAS BACKGROUND
   ═══════════════════════════════════════════ */
const ParticleCanvas = () => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const initParticles = useCallback((width, height) => {
    const count = Math.min(Math.floor((width * height) / 8000), 150);
    const particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        color: Math.random() > 0.5 ? '108,92,231' : '116,185,255',
      });
    }
    return particles;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    particlesRef.current = initParticles(width, height);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      particlesRef.current = initParticles(width, height);
    };

    const handleMouse = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouse);

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      const particles = particlesRef.current;
      const mouse = mouseRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Mouse repulsion
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const force = (120 - dist) / 120;
          p.vx -= (dx / dist) * force * 0.3;
          p.vy -= (dy / dist) * force * 0.3;
        }

        // Damping
        p.vx *= 0.99;
        p.vy *= 0.99;

        p.x += p.vx;
        p.y += p.vy;

        // Wrap around
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${p.opacity})`;
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const d = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(108,92,231,${0.08 * (1 - d / 130)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouse);
    };
  }, [initParticles]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
};

/* ═══════════════════════════════════════════
   FLOATING ORBS
   ═══════════════════════════════════════════ */
const FloatingOrbs = () => (
  <div className="landing-orbs">
    <div className="orb orb-1" />
    <div className="orb orb-2" />
    <div className="orb orb-3" />
    <div className="orb orb-4" />
    <div className="orb orb-5" />
  </div>
);

/* ═══════════════════════════════════════════
   SCROLL REVEAL HOOK
   ═══════════════════════════════════════════ */
const useScrollReveal = (threshold = 0.15) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, isVisible];
};

/* ═══════════════════════════════════════════
   ANIMATED COUNTER
   ═══════════════════════════════════════════ */
const AnimatedCounter = ({ end, suffix = '', prefix = '', duration = 2000 }) => {
  const [count, setCount] = useState(0);
  const [ref, isVisible] = useScrollReveal();

  useEffect(() => {
    if (!isVisible) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isVisible, end, duration]);

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
};

/* ═══════════════════════════════════════════
   FEATURE CARD
   ═══════════════════════════════════════════ */
const FeatureCard = ({ icon: Icon, title, description, gradient, delay }) => {
  const [ref, isVisible] = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`landing-feature-card ${isVisible ? 'visible' : ''}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="feature-icon" style={{ background: gradient }}>
        <Icon size={28} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="feature-shine" />
    </div>
  );
};

/* ═══════════════════════════════════════════
   TESTIMONIAL CARD
   ═══════════════════════════════════════════ */
const TestimonialCard = ({ name, role, text, rating, delay }) => {
  const [ref, isVisible] = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`landing-testimonial ${isVisible ? 'visible' : ''}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="testimonial-stars">
        {Array.from({ length: rating }, (_, i) => (
          <HiOutlineStar key={i} style={{ fill: '#ffab40', color: '#ffab40' }} />
        ))}
      </div>
      <p>"{text}"</p>
      <div className="testimonial-author">
        <div className="testimonial-avatar">{name.charAt(0)}</div>
        <div>
          <h4>{name}</h4>
          <span>{role}</span>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════
   MAIN LANDING PAGE
   ═══════════════════════════════════════════ */
const Landing = () => {
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    { icon: HiOutlineChartPie, title: 'Visual Analytics', description: 'Interactive charts and graphs that make your financial data come alive. Track trends with beautiful visualizations.', gradient: 'linear-gradient(135deg, #6c5ce7, #a29bfe)' },
    { icon: HiOutlineCurrencyRupee, title: 'Smart Tracking', description: 'Effortlessly log income and expenses with intelligent categorization and payment method tracking.', gradient: 'linear-gradient(135deg, #00e676, #69f0ae)' },
    { icon: HiOutlineLightBulb, title: 'AI Insights', description: 'Get personalized financial recommendations based on your spending patterns and savings goals.', gradient: 'linear-gradient(135deg, #ffab40, #ffd54f)' },
    { icon: HiOutlineShieldCheck, title: 'Budget Guards', description: 'Set category-wise budget limits with real-time alerts when you\'re approaching your spending caps.', gradient: 'linear-gradient(135deg, #ff5252, #ff8a80)' },
    { icon: HiOutlineDocumentReport, title: 'Export Reports', description: 'Generate professional PDF and CSV reports for any period. Perfect for tax planning and review.', gradient: 'linear-gradient(135deg, #448aff, #82b1ff)' },
    { icon: HiOutlineBell, title: 'Smart Alerts', description: 'Never overspend again. Get real-time notifications for budget limits, unusual spending, and savings milestones.', gradient: 'linear-gradient(135deg, #18ffff, #84ffff)' },
  ];

  const stats = [
    { value: 50000, suffix: '+', label: 'Transactions Tracked' },
    { value: 99, suffix: '%', label: 'Uptime' },
    { value: 15, suffix: 'L+', prefix: '₹', label: 'Money Managed' },
    { value: 4.9, suffix: '/5', label: 'User Rating' },
  ];

  return (
    <div className="landing-page">
      <ParticleCanvas />
      <FloatingOrbs />

      {/* ── NAVBAR ── */}
      <nav className={`landing-nav ${scrollY > 50 ? 'scrolled' : ''}`}>
        <div className="landing-nav-inner">
          <div className="landing-brand">
            <div className="landing-brand-icon">💰</div>
            <span>FinanceFlow</span>
          </div>
          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#stats">About</a>
            <a href="#testimonials">Reviews</a>
          </div>
          <div className="landing-nav-actions">
            <Link to="/login" className="landing-btn-ghost">Sign In</Link>
            <Link to="/register" className="landing-btn-primary">
              Get Started <HiOutlineArrowRight />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="landing-hero" ref={heroRef}>
        <div
          className="landing-hero-content"
          style={{ transform: `translateY(${scrollY * 0.15}px)`, opacity: 1 - scrollY / 700 }}
        >
          <div className="landing-badge">
            <span className="badge-dot" />
            <span>Trusted by 10,000+ users worldwide</span>
          </div>

          <h1 className="landing-title">
            <span className="title-line">Master Your</span>
            <span className="title-line gradient-text">Financial Future</span>
            <span className="title-line">With Intelligence</span>
          </h1>

          <p className="landing-subtitle">
            Track expenses, set budgets, get AI-powered insights, and visualize your financial 
            journey — all in one beautiful, dark-themed dashboard built for the modern professional.
          </p>

          <div className="landing-hero-cta">
            <Link to="/register" className="landing-btn-primary landing-btn-lg">
              Start For Free <HiOutlineArrowRight />
            </Link>
            <button className="landing-btn-outline landing-btn-lg">
              <HiOutlinePlay /> Watch Demo
            </button>
          </div>

          <div className="landing-hero-trust">
            <div className="trust-avatars">
              {['A', 'R', 'S', 'M', 'K'].map((letter, i) => (
                <div key={i} className="trust-avatar" style={{ animationDelay: `${i * 0.1}s` }}>
                  {letter}
                </div>
              ))}
            </div>
            <div className="trust-text">
              <div className="trust-stars">
                {[...Array(5)].map((_, i) => <HiOutlineStar key={i} style={{ fill: '#ffab40', color: '#ffab40' }} />)}
              </div>
              <span>Rated 4.9/5 from 2,000+ reviews</span>
            </div>
          </div>
        </div>

        {/* Hero Mockup */}
        <div className="landing-hero-visual" style={{ transform: `translateY(${scrollY * 0.08}px)` }}>
          <div className="mockup-container">
            <div className="mockup-glow" />
            <div className="mockup-screen">
              {/* Mini dashboard mockup */}
              <div className="mockup-topbar">
                <div className="mockup-dots">
                  <span /><span /><span />
                </div>
                <span className="mockup-url">financeflow.app/dashboard</span>
              </div>
              <div className="mockup-content">
                <div className="mockup-cards">
                  <div className="mc mc-green">
                    <div className="mc-label">Income</div>
                    <div className="mc-value">₹52,400</div>
                  </div>
                  <div className="mc mc-red">
                    <div className="mc-label">Expenses</div>
                    <div className="mc-value">₹31,200</div>
                  </div>
                  <div className="mc mc-purple">
                    <div className="mc-label">Savings</div>
                    <div className="mc-value">₹21,200</div>
                  </div>
                </div>
                <div className="mockup-chart">
                  <svg viewBox="0 0 300 100" className="mini-chart">
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6c5ce7" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#6c5ce7" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d="M0,80 C30,70 60,40 90,50 C120,60 150,30 180,35 C210,40 240,20 270,25 L300,15 L300,100 L0,100 Z" fill="url(#chartGrad)" />
                    <path d="M0,80 C30,70 60,40 90,50 C120,60 150,30 180,35 C210,40 240,20 270,25 L300,15" fill="none" stroke="#6c5ce7" strokeWidth="2.5" className="chart-line-anim" />
                  </svg>
                </div>
                <div className="mockup-rows">
                  <div className="mockup-row"><span className="mr-dot green" /><span>Salary</span><span className="mr-amt">+₹45,000</span></div>
                  <div className="mockup-row"><span className="mr-dot red" /><span>Food</span><span className="mr-amt">-₹4,200</span></div>
                  <div className="mockup-row"><span className="mr-dot orange" /><span>Shopping</span><span className="mr-amt">-₹6,800</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="landing-scroll-indicator">
          <div className="scroll-mouse">
            <div className="scroll-wheel" />
          </div>
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="landing-section" id="features">
        <div className="landing-container">
          <div className="landing-section-header">
            <span className="section-tag">Features</span>
            <h2>Everything You Need to <span className="gradient-text">Take Control</span></h2>
            <p>Powerful tools designed to simplify your financial management.</p>
          </div>
          <div className="landing-features-grid">
            {features.map((f, i) => (
              <FeatureCard key={i} {...f} delay={i * 100} />
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="landing-section landing-stats-section" id="stats">
        <div className="landing-container">
          <div className="landing-stats-grid">
            {stats.map((stat, i) => (
              <div key={i} className="landing-stat">
                <div className="stat-value">
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} prefix={stat.prefix || ''} />
                </div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="landing-section" id="how-it-works">
        <div className="landing-container">
          <div className="landing-section-header">
            <span className="section-tag">How It Works</span>
            <h2>Get Started in <span className="gradient-text">3 Simple Steps</span></h2>
            <p>From sign-up to financial mastery in minutes.</p>
          </div>
          <div className="landing-steps">
            {[
              { num: '01', title: 'Create Account', desc: 'Sign up in seconds. No credit card required, no hidden fees.' },
              { num: '02', title: 'Add Transactions', desc: 'Log your income and expenses. Categorize, tag, and organize effortlessly.' },
              { num: '03', title: 'Get Insights', desc: 'Watch your dashboard come alive with charts, insights, and smart alerts.' },
            ].map((step, i) => {
              const [ref, isVisible] = useScrollReveal();
              return (
                <div key={i} ref={ref} className={`landing-step ${isVisible ? 'visible' : ''}`} style={{ transitionDelay: `${i * 150}ms` }}>
                  <div className="step-number">{step.num}</div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                  {i < 2 && <div className="step-connector" />}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="landing-section" id="testimonials">
        <div className="landing-container">
          <div className="landing-section-header">
            <span className="section-tag">Testimonials</span>
            <h2>Loved by <span className="gradient-text">Professionals</span></h2>
            <p>See what our users have to say about FinanceFlow.</p>
          </div>
          <div className="landing-testimonials-grid">
            <TestimonialCard name="Arjun Patel" role="Software Engineer" text="FinanceFlow completely transformed how I manage my money. The insights are incredibly accurate and the UI is gorgeous." rating={5} delay={0} />
            <TestimonialCard name="Priya Sharma" role="Freelance Designer" text="As a freelancer with irregular income, the budget tracking and smart alerts are a lifesaver. Best finance app I've used." rating={5} delay={100} />
            <TestimonialCard name="Rahul Verma" role="Startup Founder" text="The export reports feature saves me hours during tax season. The dark theme is easy on the eyes during late-night work." rating={5} delay={200} />
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="landing-section landing-cta-section">
        <div className="landing-container">
          <div className="landing-cta-card">
            <div className="cta-glow" />
            <h2>Ready to Take Control of Your <span className="gradient-text">Finances</span>?</h2>
            <p>Join thousands of users who are already mastering their money with FinanceFlow.</p>
            <div className="landing-hero-cta" style={{ justifyContent: 'center' }}>
              <Link to="/register" className="landing-btn-primary landing-btn-lg">
                Get Started Free <HiOutlineArrowRight />
              </Link>
            </div>
            <div className="cta-features">
              {['No credit card required', 'Free forever plan', 'Export anytime'].map((f, i) => (
                <span key={i}><HiOutlineCheck /> {f}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="landing-footer">
        <div className="landing-container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="landing-brand">
                <div className="landing-brand-icon">💰</div>
                <span>FinanceFlow</span>
              </div>
              <p>Your intelligent personal finance companion. Track, analyze, and optimize your financial life.</p>
            </div>
            <div className="footer-links">
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#testimonials">Reviews</a>
            </div>
            <div className="footer-links">
              <h4>Company</h4>
              <a href="#">About</a>
              <a href="#">Blog</a>
              <a href="#">Careers</a>
            </div>
            <div className="footer-links">
              <h4>Legal</h4>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Security</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 FinanceFlow. Crafted with 💜 for the modern professional.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
