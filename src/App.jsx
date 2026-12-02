
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  ArrowUpRight,
  Download,
  Menu,
  X,
  Code2,
  Sparkles,
  Mouse,
  BriefcaseBusiness,
  ChevronDown,
  Send,
  LoaderCircle,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

import './App.css';
import './contact-styles.css';

const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Experience', href: '#experience' },
  { name: 'Contact', href: '#contact' }
];

const skills = [
  { name: 'React.js', category: 'Frontend', level: 90 },
  { name: 'JavaScript', category: 'Frontend', level: 88 },
  { name: 'HTML & CSS', category: 'Frontend', level: 92 },
  { name: 'Node.js', category: 'Backend', level: 85 },
  { name: 'Express.js', category: 'Backend', level: 85 },
  { name: 'MongoDB', category: 'Database', level: 85 },
  { name: 'MySQL', category: 'Database', level: 75 },
  { name: 'Git & GitHub', category: 'Tools', level: 80 }
];

const projects = [
  {
    number: '01',
    name: 'StoreEase',
    type: 'Multi-Store Retail SaaS',
    description:
      'A comprehensive multi-store retail management platform featuring POS billing, inventory management, GST invoicing, subscriptions and analytics.',
    technologies: ['React', 'Node.js', 'MongoDB', 'Express'],
    link: 'https://store-ease-kappa.vercel.app/'
  },
  {
    number: '02',
    name: 'PeopleSuite',
    type: 'Business Management',
    description:
      'A business-focused application designed to simplify management workflows with a modern user interface and scalable architecture.',
    technologies: ['React', 'JavaScript', 'Node.js', 'CSS'],
    link: '#contact'
  },
  {
    number: '03',
    name: 'Full Stack Applications',
    type: 'Web Development',
    description:
      'Building responsive and scalable web applications with REST APIs, authentication, database integration and reusable components.',
    technologies: ['MERN Stack', 'REST API', 'JWT'],
    link: '#contact'
  }
];

const experiences = [
  {
    role: 'Software Developer',
    company: 'Glaze Rocks',
    period: 'September 2026 – Present',
    description:
      'Working on software development, building application features and developing modern web experiences.'
  },
  {
    role: 'MERN Stack Developer',
    company: 'Scalefull Technologies',
    period: 'August 2025 – April 2026',
    description:
      'Worked with React, Node.js, Express and MongoDB to develop full-stack web application features.'
  }
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [contactStatus, setContactStatus] = useState({
    type: '',
    message: ''
  });

  const [isSending, setIsSending] = useState(false);

  const handleContactChange = (event) => {
    const { name, value } = event.target;

    setContactForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleContactSubmit = async (event) => {
    event.preventDefault();

    if (isSending) return;

    setContactStatus({
      type: '',
      message: ''
    });

    if (
      !contactForm.name.trim() ||
      !contactForm.email.trim() ||
      !contactForm.subject.trim() ||
      !contactForm.message.trim()
    ) {
      setContactStatus({
        type: 'error',
        message: 'Please fill in all fields.'
      });
      return;
    }

    setIsSending(true);

    try {
      const apiBase = (
        import.meta.env.VITE_API_URL || 'http://localhost:5000'
      ).replace(/\/$/, '');

      const response = await fetch(`${apiBase}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contactForm),
        signal: AbortSignal.timeout(20000)
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to send your message. Please try again.'
        );
      }

      setContactStatus({
        type: 'success',
        message:
          result.message || 'Your message has been sent successfully!'
      });

      setContactForm({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      setContactStatus({
        type: 'error',
        message:
          error.name === 'TimeoutError'
            ? 'Request timed out. Please try again later.'
            : error.message || 'Something went wrong. Please try again later.'
      });
    } finally {
      setIsSending(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="portfolio">

      {/* NAVBAR */}
      <header className="navbar">
        <a href="#home" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <Code2 size={22} />
          </span>

          <span>
            Prayas<span className="brand-dot">.</span>
          </span>
        </a>

        <nav className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={closeMenu}
            >
              {link.name}
            </a>
          ))}
        </nav>

        <a href="#contact" className="nav-contact">
          Let's Talk <ArrowUpRight size={17} />
        </a>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main>

        {/* HERO */}
        <section className="hero section-container" id="home">

          <div className="hero-glow glow-one" />
          <div className="hero-glow glow-two" />

          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="availability">
              <span className="availability-dot" />
              Available for opportunities
            </div>

            <p className="hero-intro">
              HELLO, I'M PRAYAS KATKAR
            </p>

            <h1>
              Building digital
              <br />
              experiences that
              <br />
              <span className="gradient-text">
                make an impact.
              </span>
            </h1>

            <p className="hero-description">
              I'm a Full Stack Developer passionate about building
              modern, scalable and user-friendly web applications
              using the MERN stack.
            </p>

            <div className="hero-buttons">
              <a href="#projects" className="btn-primary">
                Explore My Work <ArrowUpRight size={18} />
              </a>

              <a href="/resume.pdf" download className="btn-secondary">
                Download CV <Download size={17} />
              </a>
            </div>

            <div className="hero-socials">
              <span>CONNECT WITH ME</span>

              <a
                href="https://github.com/"
                target="_blank"
                rel="noreferrer"
                className="social-text-icon"
                aria-label="GitHub"
              >
                GH
              </a>

              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noreferrer"
                className="social-text-icon"
                aria-label="LinkedIn"
              >
                in
              </a>

              <a
                href="mailto:prayaskatkar11302@gmail.com"
                aria-label="Email"
              >
                <Mail size={20} />
              </a>
            </div>
          </motion.div>

          {/* PROFILE CARD */}
          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />

            <div className="profile-card">

              <div className="profile-top">
                <span className="profile-indicator" />
                <span>DEVELOPER PROFILE</span>
                <Sparkles size={17} />
              </div>

              <div className="profile-avatar">
                <img
                  src="/profile.png"
                  alt="Prayas Katkar - Full Stack Developer"
                  className="profile-photo"
                />

                <div className="image-role-tag">
                  <span className="role-dot" />
                  Developer Profile
                </div>
              </div>

              <h2>Prayas Katkar</h2>

              <p>Full Stack Developer</p>

              <div className="profile-divider" />

              <div className="profile-tech">
                <span>React.js</span>
                <span>Node.js</span>
                <span>MongoDB</span>
                <span>Express.js</span>
              </div>

              <div className="profile-bottom">
                <Code2 size={17} />
                <span>Turning ideas into reality</span>
              </div>

            </div>

            <div className="floating-card floating-code">
              <Code2 size={19} />

              <div>
                <strong>Clean Code</strong>
                <small>Built with passion</small>
              </div>
            </div>

            <div className="floating-card floating-spark">
              <Sparkles size={20} />
              <span>Creative Developer</span>
            </div>

          </motion.div>

          <a href="#about" className="scroll-indicator">
            <Mouse size={17} />
            <span>SCROLL TO EXPLORE</span>
          </a>
        </section>

        {/* ABOUT */}
        <section
          className="content-section section-container"
          id="about"
        >
          <div className="section-heading">
            <span className="section-label">01 / ABOUT ME</span>

            <h2>
              More than just
              <span className="gradient-text"> writing code.</span>
            </h2>

            <p>
              I enjoy transforming ideas into meaningful digital
              experiences through clean code and thoughtful design.
            </p>
          </div>

          <div className="about-grid">
            <div className="about-card about-main">
              <span className="card-number">WHO I AM</span>

              <h3>
                Developer by profession, problem solver by passion.
              </h3>

              <p>
                I'm Prayas Katkar, a Full Stack Developer focused on
                building modern web applications using the MERN stack.
                I enjoy working across frontend and backend technologies,
                creating intuitive interfaces and developing scalable APIs.
              </p>

              <p>
                My goal is to continuously improve my technical skills
                and contribute to products that solve real-world problems.
              </p>
            </div>

            <div className="about-card about-stat">
              <Code2 size={28} />
              <h3>MERN</h3>
              <p>Full Stack Development</p>
            </div>

            <div className="about-card about-stat">
              <BriefcaseBusiness size={28} />
              <h3>Developer</h3>
              <p>Professional Experience</p>
            </div>
          </div>
        </section>

        {/* SKILLS */}
        <section
          className="content-section section-container"
          id="skills"
        >
          <div className="section-heading">
            <span className="section-label">02 / MY SKILLS</span>

            <h2>
              Technologies I
              <span className="gradient-text"> work with.</span>
            </h2>

            <p>
              Tools and technologies I use to build modern applications.
            </p>
          </div>

          <div className="skills-grid">
            {skills.map((skill, index) => (
              <motion.div
                className="skill-card"
                key={skill.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
              >
                <div className="skill-info">
                  <div>
                    <h3>{skill.name}</h3>
                    <span>{skill.category}</span>
                  </div>

                  <strong>{skill.level}%</strong>
                </div>

                <div className="skill-track">
                  <motion.div
                    className="skill-progress"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.level}%` }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 1,
                      delay: index * 0.08
                    }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* PROJECTS */}
        <section
          className="content-section section-container"
          id="projects"
        >
          <div className="section-heading">
            <span className="section-label">03 / SELECTED WORK</span>

            <h2>
              Things I've
              <span className="gradient-text"> built.</span>
            </h2>

            <p>
              A selection of applications and development work.
            </p>
          </div>

          <div className="projects-grid">
            {projects.map((project, index) => (
              <motion.article
                className="project-card"
                key={project.number}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.12 }}
              >
                <div className="project-top">
                  <span>{project.number}</span>

                  <a
                    href={project.link}
                    target={project.name === 'StoreEase' ? '_blank' : undefined}
                    rel={
                      project.name === 'StoreEase'
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    aria-label={`View ${project.name}`}
                  >
                    <ArrowUpRight size={21} />
                  </a>
                </div>

                <span className="project-type">
                  {project.type}
                </span>

                <h3>
                  {project.name === 'StoreEase' ? (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: 'inherit',
                        textDecoration: 'none'
                      }}
                    >
                      {project.name}
                    </a>
                  ) : (
                    project.name
                  )}
                </h3>

                <p>{project.description}</p>

                <div className="project-tech">
                  {project.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* EXPERIENCE */}
        <section
          className="content-section section-container"
          id="experience"
        >
          <div className="section-heading">
            <span className="section-label">04 / EXPERIENCE</span>

            <h2>
              My professional
              <span className="gradient-text"> journey.</span>
            </h2>

            <p>
              My career and development journey so far.
            </p>
          </div>

          <div className="timeline">
            {experiences.map((experience, index) => (
              <motion.div
                className="timeline-item"
                key={experience.company}
                initial={{ opacity: 0, x: -25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
              >
                <div className="timeline-marker" />

                <div className="timeline-card">
                  <span className="timeline-date">
                    {experience.period}
                  </span>

                  <h3>{experience.role}</h3>
                  <h4>{experience.company}</h4>
                  <p>{experience.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* EDUCATION */}
        <section
          className="content-section section-container"
          id="education"
        >
          <div className="section-heading">
            <span className="section-label">05 / EDUCATION</span>

            <h2>
              My academic
              <span className="gradient-text"> background.</span>
            </h2>
          </div>

          <div className="education-card">
            <span className="education-date">2020 – 2024</span>

            <h3>Bachelor of Technology (B.Tech)</h3>

            <p>
              Dnyanshree Institute of Engineering and Technology, Satara
            </p>
          </div>
        </section>

        {/* CONTACT */}
        <section
          className="content-section section-container"
          id="contact"
        >
          <div className="contact-card contact-card-form">
            <span className="section-label">06 / GET IN TOUCH</span>

            <h2>
              Let's build something
              <br />
              <span className="gradient-text">
                amazing together.
              </span>
            </h2>

            <p>
              Have an opportunity, project or idea? Send me a message
              and I'll get back to you.
            </p>

            <form
              className="contact-form"
              onSubmit={handleContactSubmit}
              noValidate
            >
              <div className="contact-form-grid">
                <label className="contact-field">
                  <span>Your name</span>

                  <input
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength="100"
                    placeholder="Enter your name"
                    value={contactForm.name}
                    onChange={handleContactChange}
                    required
                    disabled={isSending}
                  />
                </label>

                <label className="contact-field">
                  <span>Email address</span>

                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength="254"
                    placeholder="you@example.com"
                    value={contactForm.email}
                    onChange={handleContactChange}
                    required
                    disabled={isSending}
                  />
                </label>
              </div>

              <label className="contact-field">
                <span>Subject</span>

                <input
                  name="subject"
                  type="text"
                  maxLength="150"
                  placeholder="What would you like to discuss?"
                  value={contactForm.subject}
                  onChange={handleContactChange}
                  required
                  disabled={isSending}
                />
              </label>

              <label className="contact-field">
                <span>Message</span>

                <textarea
                  name="message"
                  rows="6"
                  maxLength="5000"
                  placeholder="Write your message here..."
                  value={contactForm.message}
                  onChange={handleContactChange}
                  required
                  disabled={isSending}
                />
              </label>

              {contactStatus.message && (
                <div
                  className={`contact-feedback ${contactStatus.type}`}
                  role="status"
                  aria-live="polite"
                >
                  {contactStatus.type === 'success' ? (
                    <CheckCircle2 size={19} />
                  ) : (
                    <AlertCircle size={19} />
                  )}

                  <span>{contactStatus.message}</span>
                </div>
              )}

              <button
                className="btn-primary contact-submit"
                type="submit"
                disabled={isSending}
              >
                {isSending ? (
                  <>
                    <LoaderCircle
                      className="sending-spinner"
                      size={18}
                    />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message <Send size={17} />
                  </>
                )}
              </button>
            </form>

            <div className="contact-email">
              <Mail size={17} />
              prayaskatkar11302@gmail.com
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <p>© 2026 Prayas Katkar. Crafted with passion.</p>

        <a href="#home">
          Back to top
          <ChevronDown size={14} className="back-arrow" />
        </a>
      </footer>

    </div>
  );
}

export default App;
