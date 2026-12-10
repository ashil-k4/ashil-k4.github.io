/* ============================================================================
   Ashil K — Portfolio Interactive Logic & Backend Integration
   ============================================================================ */

(() => {
    'use strict';

    /**
     * Local fallback configuration (used if backend is offline or when previewing statically).
     * When the Java Spring Boot backend is running, live data from MySQL overrides this automatically.
     * You can also update email/social links directly here or in database/schema.sql.
     */
    const PORTFOLIO_DEFAULTS = {
        profile: {
            fullName: 'Ashil K',
            title: 'Aspiring Data Scientist',
            tagline: 'Turning Data Into Insights, Ideas Into Impact.',
            bioSummary:
                'Computer Science Engineering student passionate about uncovering patterns in complex datasets through Data Science, Statistics, Mathematics, and Artificial Intelligence.',
            email: 'ashilkalappadan123@gmail.com',
            githubUrl: 'https://github.com/ashil-k4',
            linkedinUrl: 'https://www.linkedin.com/in/ashil-k-b8162837b',
            profileImagePath: 'assets/profile.jpg'
        },
        skills: [
            { name: 'Python', category: 'Programming', focusNote: 'Primary language for data workflows & experimentation' },
            { name: 'Java', category: 'Programming', focusNote: 'Object-oriented systems & backend engineering' },
            { name: 'C', category: 'Programming', focusNote: 'Foundational memory & algorithmic problem solving' },
            { name: 'Pandas', category: 'Data & Analytics', focusNote: 'Tabular data wrangling, cleaning & exploratory analysis' },
            { name: 'NumPy', category: 'Data & Analytics', focusNote: 'Vectorized numerical computing & linear algebra' },
            { name: 'Matplotlib', category: 'Data & Analytics', focusNote: 'Custom analytical charts & statistical plots' },
            { name: 'Seaborn', category: 'Data & Analytics', focusNote: 'Statistical data visualization & distributions' },
            { name: 'SQL', category: 'Database & Web', focusNote: 'Relational querying, aggregations & data extraction' },
            { name: 'MySQL', category: 'Database & Web', focusNote: 'Schema design, persistence & structured data storage' },
            { name: 'HTML', category: 'Database & Web', focusNote: 'Semantic web document structure' },
            { name: 'CSS', category: 'Database & Web', focusNote: 'Responsive UI layouts & modern styling' },
            { name: 'JavaScript', category: 'Database & Web', focusNote: 'Interactive client-side behavior & API integration' }
        ],
        learningJourney: [
            {
                stageNumber: 1,
                topicTitle: 'Statistics & Mathematical Foundations',
                phaseLabel: 'Core Pillar',
                description:
                    'Building rigor in probability theory, descriptive & inferential statistics, distributions, hypothesis testing, and linear algebra for data reasoning.',
                keyConcepts: 'Probability, Distributions, Hypothesis Testing, Linear Algebra'
            },
            {
                stageNumber: 2,
                topicTitle: 'Data Analytics & Exploratory Analysis',
                phaseLabel: 'Active Focus',
                description:
                    'Transforming raw structured datasets into clear narratives through cleaning, feature inspection, SQL querying, and visual storytelling.',
                keyConcepts: 'EDA, Data Cleaning, Aggregation, Visual Storytelling'
            },
            {
                stageNumber: 3,
                topicTitle: 'Machine Learning Fundamentals',
                phaseLabel: 'Growing Track',
                description:
                    'Studying supervised and unsupervised learning principles, regression, classification, model evaluation metrics, and bias-variance trade-offs.',
                keyConcepts: 'Regression, Classification, Cross-Validation, Scikit-Learn'
            },
            {
                stageNumber: 4,
                topicTitle: 'Artificial Intelligence & Applied Systems',
                phaseLabel: 'Forward Horizon',
                description:
                    'Exploring neural architectures, intelligent decision systems, and end-to-end data pipelines that connect analytical models to real applications.',
                keyConcepts: 'Neural Networks, AI Workflows, Model Deployment'
            }
        ],
        projects: [],
        certifications: []
    };

    const SKILL_BADGES = {
        Python: 'Py',
        Java: 'Jv',
        C: 'C',
        Pandas: 'Pd',
        NumPy: 'Np',
        Matplotlib: 'Mpl',
        Seaborn: 'Sbn',
        SQL: 'SQL',
        MySQL: 'DB',
        HTML: 'H5',
        CSS: 'C3',
        JavaScript: 'JS'
    };

    const API_BASE = resolveApiBaseUrl();
    const STATIC_FORM_ENDPOINT = ''; // Optional: add Formspree or Web3Forms URL for static hosting
    let backendAvailable = false;
    let portfolioState = structuredClone(PORTFOLIO_DEFAULTS);
    let activeSkillFilter = 'All';

    function isLocalEnvironment() {
        const { protocol, hostname } = window.location;
        return protocol === 'file:' || hostname === 'localhost' || hostname === '127.0.0.1';
    }

    function resolveApiBaseUrl() {
        const { protocol, hostname, port } = window.location;
        const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
        if (protocol === 'file:') {
            return 'http://localhost:8080';
        }
        if (isLocal && port && port !== '8080') {
            return 'http://localhost:8080';
        }
        return '';
    }

    function escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function stripProtocol(url) {
        return String(url || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');
    }

    // ------------------------------------------------------------------------
    // Initialization
    // ------------------------------------------------------------------------
    document.addEventListener('DOMContentLoaded', () => {
        setCurrentYear();
        initNavigation();
        initScrollReveal();
        initBackgroundCanvas();

        if (document.body.dataset.page === 'home') {
            initRoleCycle();
            initStatExplorer();
            initSkillFilters();
            initCopyEmail();
            initContactForm();
            renderAllSections();
        }

        syncWithBackend();
    });

    function setCurrentYear() {
        const yearEl = document.getElementById('current-year');
        if (yearEl) {
            yearEl.textContent = String(new Date().getFullYear());
        }
    }

    // ------------------------------------------------------------------------
    // Backend Sync (Spring Boot + MySQL)
    // ------------------------------------------------------------------------
    async function syncWithBackend() {
        const statusDot = document.getElementById('backend-status-dot');
        const statusText = document.getElementById('backend-status-text');

        try {
            const response = await fetch(`${API_BASE}/api/portfolio`, {
                headers: { Accept: 'application/json' }
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const payload = await response.json();
            if (payload && payload.success && payload.data) {
                backendAvailable = true;
                const data = payload.data;
                portfolioState = {
                    profile: data.profile || PORTFOLIO_DEFAULTS.profile,
                    skills: Array.isArray(data.skills) && data.skills.length ? data.skills : PORTFOLIO_DEFAULTS.skills,
                    learningJourney:
                        Array.isArray(data.learningJourney) && data.learningJourney.length
                            ? data.learningJourney
                            : PORTFOLIO_DEFAULTS.learningJourney,
                    projects: Array.isArray(data.projects) ? data.projects : [],
                    certifications: Array.isArray(data.certifications) ? data.certifications : []
                };

                renderAllSections();
                if (statusDot && statusText) {
                    statusDot.className = 'status-indicator online';
                    statusText.textContent = 'Java Spring Boot & SQL backend connected';
                }
                return;
            }
        } catch (_err) {
            // Static fallback remains active silently so UX stays uninterrupted
        }

        backendAvailable = false;
        if (statusDot && statusText) {
            if (isLocalEnvironment()) {
                statusDot.className = 'status-indicator offline';
                statusText.textContent = 'Preview mode (start Java backend on :8080 to submit form)';
            } else {
                statusDot.className = 'status-indicator online';
                statusText.textContent = STATIC_FORM_ENDPOINT
                    ? 'Online contact form ready'
                    : 'Direct email contact ready (ashilkalappadan123@gmail.com)';
            }
        }
    }

    function renderAllSections() {
        applyProfileDetails();
        if (document.body.dataset.page !== 'home') {
            return;
        }
        renderSkills(activeSkillFilter);
        renderLearningJourney();
        renderProjects();
        renderCertifications();
    }

    function applyProfileDetails() {
        const p = portfolioState.profile;
        if (!p) return;

        const nameEl = document.getElementById('profile-name');
        const titleEl = document.getElementById('profile-title');
        const taglineEl = document.getElementById('profile-tagline');
        const profileImg = document.getElementById('profile-image');
        const aboutProfileImg = document.getElementById('about-profile-image');

        if (nameEl && p.fullName) nameEl.textContent = p.fullName;
        if (titleEl && p.title) titleEl.textContent = p.title;
        if (taglineEl && p.tagline) taglineEl.textContent = `\u201C${p.tagline}\u201D`;
        if (profileImg && p.profileImagePath) profileImg.src = p.profileImagePath;
        if (aboutProfileImg && p.profileImagePath) aboutProfileImg.src = p.profileImagePath;

        const emailLinkHero = document.getElementById('hero-email-link');
        const githubLinkHero = document.getElementById('hero-github-link');
        const linkedinLinkHero = document.getElementById('hero-linkedin-link');

        if (emailLinkHero && p.email) emailLinkHero.href = `mailto:${p.email}`;
        if (githubLinkHero && p.githubUrl) githubLinkHero.href = p.githubUrl;
        if (linkedinLinkHero && p.linkedinUrl) linkedinLinkHero.href = p.linkedinUrl;

        const contactEmail = document.getElementById('contact-email-display');
        const contactGithub = document.getElementById('contact-github-display');
        const githubHandle = document.getElementById('github-handle-text');
        const contactLinkedin = document.getElementById('contact-linkedin-display');
        const linkedinHandle = document.getElementById('linkedin-handle-text');

        if (contactEmail && p.email) {
            contactEmail.textContent = p.email;
            contactEmail.href = `mailto:${p.email}`;
        }
        if (contactGithub && p.githubUrl) {
            contactGithub.href = p.githubUrl;
        }
        if (githubHandle && p.githubUrl) {
            githubHandle.textContent = stripProtocol(p.githubUrl);
        }
        if (contactLinkedin && p.linkedinUrl) {
            contactLinkedin.href = p.linkedinUrl;
        }
        if (linkedinHandle && p.linkedinUrl) {
            linkedinHandle.textContent = stripProtocol(p.linkedinUrl);
        }
    }

    // ------------------------------------------------------------------------
    // Dynamic Rendering: Skills, Learning Journey, Projects, Certifications
    // ------------------------------------------------------------------------
    function initSkillFilters() {
        const filterButtons = document.querySelectorAll('[data-skill-filter]');
        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                activeSkillFilter = btn.dataset.skillFilter || 'All';
                filterButtons.forEach((b) => {
                    const isActive = b === btn;
                    b.classList.toggle('active', isActive);
                    b.setAttribute('aria-selected', String(isActive));
                });
                renderSkills(activeSkillFilter);
            });
        });
    }

    function renderSkills(filter) {
        const grid = document.getElementById('skills-grid');
        if (!grid) return;

        const items =
            filter === 'All'
                ? portfolioState.skills
                : portfolioState.skills.filter((s) => s.category === filter);

        grid.innerHTML = items
            .map((skill) => {
                const badge = SKILL_BADGES[skill.name] || skill.name.slice(0, 2).toUpperCase();
                return `
                    <article class="glass-card skill-card">
                        <div class="skill-card-top">
                            <span class="skill-badge">${escapeHtml(badge)}</span>
                            <span class="skill-category-tag">${escapeHtml(skill.category)}</span>
                        </div>
                        <h3 class="skill-name">${escapeHtml(skill.name)}</h3>
                        <p class="skill-focus">${escapeHtml(skill.focusNote)}</p>
                    </article>
                `;
            })
            .join('');
    }

    function renderLearningJourney() {
        const grid = document.getElementById('journey-grid');
        if (!grid) return;

        grid.innerHTML = portfolioState.learningJourney
            .map((stage) => {
                const concepts = String(stage.keyConcepts || '')
                    .split(',')
                    .map((c) => c.trim())
                    .filter(Boolean);

                return `
                    <article class="glass-card journey-card">
                        <div class="journey-top">
                            <span class="journey-step">STAGE 0${escapeHtml(stage.stageNumber)}</span>
                            <span class="journey-phase">${escapeHtml(stage.phaseLabel)}</span>
                        </div>
                        <h3>${escapeHtml(stage.topicTitle)}</h3>
                        <p>${escapeHtml(stage.description)}</p>
                        <div class="concept-chips">
                            ${concepts.map((c) => `<span class="concept-chip">${escapeHtml(c)}</span>`).join('')}
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    function renderProjects() {
        const container = document.getElementById('projects-container');
        if (!container) return;

        const projects = portfolioState.projects || [];
        if (projects.length === 0) {
            container.innerHTML = `
                <div class="glass-card coming-soon-panel">
                    <span class="coming-soon-badge">
                        <span class="pulse-dot" aria-hidden="true"></span>
                        Coming Soon &bull; Research &amp; Build Phase
                    </span>
                    <h3>Real Data Science Projects Launching Soon</h3>
                    <p class="coming-soon-lead">
                        I am actively working on foundational datasets, statistical notebooks, and end-to-end analytical applications.
                        Rather than displaying placeholder demos, verified projects will appear here as soon as they are completed and published.
                    </p>
                    <div class="upcoming-tracks">
                        <div class="track-item">
                            <span class="track-tag">Planned Track 01</span>
                            <h4>Exploratory Data Analysis</h4>
                            <p>Dataset cleaning, distribution diagnostics, and visual storytelling with Pandas, Matplotlib &amp; Seaborn.</p>
                        </div>
                        <div class="track-item">
                            <span class="track-tag">Planned Track 02</span>
                            <h4>Statistical &amp; Predictive Modeling</h4>
                            <p>Regression, classification baselines, and quantitative model evaluation grounded in statistics.</p>
                        </div>
                        <div class="track-item">
                            <span class="track-tag">Planned Track 03</span>
                            <h4>SQL &amp; Data Engineering Flows</h4>
                            <p>Structured MySQL analytical schemas paired with Python and Java data services.</p>
                        </div>
                    </div>
                    <a href="#contact" class="btn btn-secondary">Collaborate or Share Dataset Ideas</a>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="projects-grid">
                ${projects
                    .map((proj) => {
                        const stack = String(proj.techStack || '')
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean);
                        return `
                            <article class="glass-card project-card">
                                <span class="skill-category-tag">${escapeHtml(proj.category)}</span>
                                <h3>${escapeHtml(proj.title)}</h3>
                                <p>${escapeHtml(proj.summary)}</p>
                                <div class="concept-chips">
                                    ${stack.map((t) => `<span class="concept-chip">${escapeHtml(t)}</span>`).join('')}
                                </div>
                                <div class="project-links">
                                    ${
                                        proj.githubUrl
                                            ? `<a href="${escapeHtml(proj.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">GitHub &nearr;</a>`
                                            : ''
                                    }
                                    ${
                                        proj.liveUrl
                                            ? `<a href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Live Demo &nearr;</a>`
                                            : ''
                                    }
                                </div>
                            </article>
                        `;
                    })
                    .join('')}
            </div>
        `;
    }

    function renderCertifications() {
        const container = document.getElementById('certifications-container');
        if (!container) return;

        const certs = portfolioState.certifications || [];
        if (certs.length === 0) {
            container.innerHTML = `
                <div class="glass-card cert-empty-panel">
                    <div class="cert-empty-copy">
                        <h3>Ready for Verified Credentials</h3>
                        <p>
                            This section is dynamically connected to the portfolio database and intentionally left clear of placeholder certificates.
                            Earned certifications in Data Science, Python, SQL, and Machine Learning will display here automatically once added.
                        </p>
                    </div>
                    <span class="cert-ready-badge">Schema Ready &bull; MySQL Integrated</span>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="certifications-grid">
                ${certs
                    .map(
                        (cert) => `
                            <article class="glass-card cert-card">
                                <span class="skill-category-tag">${escapeHtml(cert.focusArea || 'Credential')}</span>
                                <h3>${escapeHtml(cert.title)}</h3>
                                <p class="edu-institution">${escapeHtml(cert.issuer)}${cert.issueDate ? ` &bull; ${escapeHtml(cert.issueDate)}` : ''}</p>
                                ${
                                    cert.credentialUrl
                                        ? `<div class="cert-footer"><a href="${escapeHtml(cert.credentialUrl)}" target="_blank" rel="noopener noreferrer" class="inline-link">Verify Credential &nearr;</a></div>`
                                        : ''
                                }
                            </article>
                        `
                    )
                    .join('')}
            </div>
        `;
    }

    // ------------------------------------------------------------------------
    // Navigation, Scroll Spy & Reveal Animations
    // ------------------------------------------------------------------------
    function initNavigation() {
        const header = document.getElementById('site-header');
        const toggle = document.getElementById('nav-toggle');
        const nav = document.getElementById('primary-nav');

        if (header) {
            const onScroll = () => {
                header.classList.toggle('scrolled', window.scrollY > 24);
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
        }

        if (toggle && nav) {
            const closeMenu = () => {
                nav.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            };

            toggle.addEventListener('click', () => {
                const expanded = toggle.getAttribute('aria-expanded') === 'true';
                toggle.setAttribute('aria-expanded', String(!expanded));
                nav.classList.toggle('open', !expanded);
            });

            nav.querySelectorAll('a').forEach((link) => {
                link.addEventListener('click', closeMenu);
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') closeMenu();
            });
        }

        if (document.body.dataset.page === 'home') {
            const sectionLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
            const sections = sectionLinks
                .map((link) => document.querySelector(link.getAttribute('href')))
                .filter(Boolean);

            if (sections.length && 'IntersectionObserver' in window) {
                const observer = new IntersectionObserver(
                    (entries) => {
                        entries.forEach((entry) => {
                            if (entry.isIntersecting) {
                                const id = `#${entry.target.id}`;
                                sectionLinks.forEach((link) => {
                                    link.classList.toggle('active', link.getAttribute('href') === id);
                                });
                            }
                        });
                    },
                    { rootMargin: '-40% 0px -50% 0px' }
                );
                sections.forEach((sec) => observer.observe(sec));
            }
        }
    }

    function initScrollReveal() {
        const elements = document.querySelectorAll('.reveal');
        if (!elements.length) return;

        if (!('IntersectionObserver' in window)) {
            elements.forEach((el) => el.classList.add('visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        elements.forEach((el) => observer.observe(el));
    }

    // ------------------------------------------------------------------------
    // Hero Role Cycle & Interactive Stat Explorer
    // ------------------------------------------------------------------------
    function initRoleCycle() {
        const el = document.getElementById('role-cycle');
        if (!el) return;

        const roles = ['Data Analytics', 'Mathematics & Statistics', 'Machine Learning', 'Artificial Intelligence'];
        let index = 0;

        setInterval(() => {
            el.style.opacity = '0';
            setTimeout(() => {
                index = (index + 1) % roles.length;
                el.textContent = roles[index];
                el.style.opacity = '1';
            }, 200);
        }, 2800);
    }

    function initStatExplorer() {
        const canvas = document.getElementById('stat-viz-canvas');
        const metric1 = document.getElementById('viz-metric-1');
        const metric2 = document.getElementById('viz-metric-2');
        const modeButtons = document.querySelectorAll('[data-viz-mode]');
        const resampleBtn = document.getElementById('resample-viz');

        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let mode = 'regression';
        let points = generateRegressionSample();

        function gaussianRandom() {
            let u = 0;
            let v = 0;
            while (u === 0) u = Math.random();
            while (v === 0) v = Math.random();
            return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        }

        function generateRegressionSample() {
            const count = 28;
            const slope = 0.52 + Math.random() * 0.35;
            const intercept = 0.12 + Math.random() * 0.12;
            const arr = [];
            for (let i = 0; i < count; i++) {
                const x = 0.08 + (i / (count - 1)) * 0.84 + (Math.random() - 0.5) * 0.03;
                const y = Math.min(0.95, Math.max(0.05, slope * x + intercept + gaussianRandom() * 0.085));
                arr.push({ x, y });
            }
            return arr;
        }

        function generateGaussianSample() {
            const arr = [];
            for (let i = 0; i < 180; i++) {
                arr.push(gaussianRandom());
            }
            return arr;
        }

        function drawChart() {
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            // Subtle grid
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
            ctx.lineWidth = 1;
            for (let gx = 40; gx < w; gx += 55) {
                ctx.beginPath();
                ctx.moveTo(gx, 12);
                ctx.lineTo(gx, h - 18);
                ctx.stroke();
            }
            for (let gy = 25; gy < h - 18; gy += 36) {
                ctx.beginPath();
                ctx.moveTo(20, gy);
                ctx.lineTo(w - 16, gy);
                ctx.stroke();
            }

            if (mode === 'regression') {
                drawRegression(w, h);
            } else {
                drawGaussian(w, h);
            }
        }

        function drawRegression(w, h) {
            const padX = 28;
            const padY = 20;
            const plotW = w - padX * 2;
            const plotH = h - padY * 2;

            const n = points.length;
            const meanX = points.reduce((acc, p) => acc + p.x, 0) / n;
            const meanY = points.reduce((acc, p) => acc + p.y, 0) / n;

            let num = 0;
            let den = 0;
            for (const p of points) {
                num += (p.x - meanX) * (p.y - meanY);
                den += (p.x - meanX) ** 2;
            }
            const m = den === 0 ? 0 : num / den;
            const b = meanY - m * meanX;

            let ssRes = 0;
            let ssTot = 0;
            for (const p of points) {
                const pred = m * p.x + b;
                ssRes += (p.y - pred) ** 2;
                ssTot += (p.y - meanY) ** 2;
            }
            const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);

            // Residuals
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.28)';
            ctx.lineWidth = 1;
            for (const p of points) {
                const px = padX + p.x * plotW;
                const py = padY + (1 - p.y) * plotH;
                const pyHat = padY + (1 - (m * p.x + b)) * plotH;
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px, pyHat);
                ctx.stroke();
            }

            // OLS Regression Line
            const x1 = 0.04;
            const x2 = 0.96;
            const y1 = m * x1 + b;
            const y2 = m * x2 + b;

            const grad = ctx.createLinearGradient(0, 0, w, 0);
            grad.addColorStop(0, '#3b82f6');
            grad.addColorStop(1, '#22d3ee');

            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(padX + x1 * plotW, padY + (1 - y1) * plotH);
            ctx.lineTo(padX + x2 * plotW, padY + (1 - y2) * plotH);
            ctx.stroke();

            // Scatter points
            for (const p of points) {
                const px = padX + p.x * plotW;
                const py = padY + (1 - p.y) * plotH;
                ctx.fillStyle = '#22d3ee';
                ctx.beginPath();
                ctx.arc(px, py, 3.6, 0, Math.PI * 2);
                ctx.fill();
            }

            if (metric1) metric1.textContent = `R\u00B2 = ${r2.toFixed(2)}  |  y = ${m.toFixed(2)}x + ${b.toFixed(2)}`;
            if (metric2) metric2.textContent = `n = ${n} points`;
        }

        function drawGaussian(w, h) {
            const samples = points;
            const bins = 15;
            const minV = -3;
            const maxV = 3;
            const counts = new Array(bins).fill(0);

            for (const v of samples) {
                const idx = Math.floor(((v - minV) / (maxV - minV)) * bins);
                if (idx >= 0 && idx < bins) counts[idx]++;
            }

            const maxCount = Math.max(...counts, 1);
            const padX = 28;
            const padY = 22;
            const plotW = w - padX * 2;
            const plotH = h - padY * 2;
            const barW = plotW / bins;

            // Histogram bars
            for (let i = 0; i < bins; i++) {
                const barH = (counts[i] / maxCount) * (plotH * 0.86);
                const x = padX + i * barW + 2;
                const y = h - padY - barH;
                ctx.fillStyle = 'rgba(59, 130, 246, 0.35)';
                ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
                ctx.lineWidth = 1;
                ctx.fillRect(x, y, barW - 4, barH);
                ctx.strokeRect(x, y, barW - 4, barH);
            }

            // Normal PDF curve overlay
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let px = 0; px <= plotW; px += 4) {
                const z = minV + (px / plotW) * (maxV - minV);
                const pdf = Math.exp(-0.5 * z * z);
                const y = h - padY - pdf * (plotH * 0.88);
                if (px === 0) ctx.moveTo(padX + px, y);
                else ctx.lineTo(padX + px, y);
            }
            ctx.stroke();

            const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
            const variance = samples.reduce((a, b) => a + (b - mean) ** 2, 0) / samples.length;
            const std = Math.sqrt(variance);

            if (metric1) metric1.textContent = `\u03BC = ${mean.toFixed(2)}  |  \u03C3 = ${std.toFixed(2)}`;
            if (metric2) metric2.textContent = `N = ${samples.length} draws`;
        }

        modeButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                mode = btn.dataset.vizMode;
                modeButtons.forEach((b) => b.classList.toggle('active', b === btn));
                points = mode === 'regression' ? generateRegressionSample() : generateGaussianSample();
                drawChart();
            });
        });

        if (resampleBtn) {
            resampleBtn.addEventListener('click', () => {
                points = mode === 'regression' ? generateRegressionSample() : generateGaussianSample();
                drawChart();
            });
        }

        drawChart();
    }

    // ------------------------------------------------------------------------
    // Interactive Background Data Constellation Canvas
    // ------------------------------------------------------------------------
    function initBackgroundCanvas() {
        const canvas = document.getElementById('data-canvas');
        if (!canvas) return;

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let nodes = [];
        const pointer = { x: null, y: null };

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            const targetCount = Math.min(58, Math.max(24, Math.floor((width * height) / 28000)));
            nodes = Array.from({ length: targetCount }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,
                r: 1.4 + Math.random() * 1.8
            }));
        }

        function step() {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                if (!prefersReduced) {
                    a.x += a.vx;
                    a.y += a.vy;
                    if (a.x < 0 || a.x > width) a.vx *= -1;
                    if (a.y < 0 || a.y > height) a.vy *= -1;
                }

                // Draw connections
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 145) {
                        const alpha = (1 - dist / 145) * 0.18;
                        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }

                if (pointer.x !== null) {
                    const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
                    if (pd < 170) {
                        const alpha = (1 - pd / 170) * 0.3;
                        ctx.strokeStyle = `rgba(59, 130, 246, ${alpha.toFixed(3)})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(pointer.x, pointer.y);
                        ctx.stroke();
                    }
                }

                ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
                ctx.beginPath();
                ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
                ctx.fill();
            }

            if (!prefersReduced) {
                requestAnimationFrame(step);
            }
        }

        window.addEventListener('resize', resize);
        window.addEventListener('pointermove', (e) => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
        }, { passive: true });
        window.addEventListener('pointerleave', () => {
            pointer.x = null;
            pointer.y = null;
        });

        resize();
        step();
    }

    // ------------------------------------------------------------------------
    // Contact Form Validation, Copy Email & Submission
    // ------------------------------------------------------------------------
    function initCopyEmail() {
        const copyBtn = document.getElementById('copy-email-btn');
        const emailDisplay = document.getElementById('contact-email-display');
        if (!copyBtn || !emailDisplay) return;

        copyBtn.addEventListener('click', async () => {
            const email = emailDisplay.textContent.trim();
            try {
                await navigator.clipboard.writeText(email);
                copyBtn.textContent = 'Copied!';
                setTimeout(() => {
                    copyBtn.textContent = 'Copy';
                }, 1800);
            } catch (_err) {
                copyBtn.textContent = 'Select';
            }
        });
    }

    function initContactForm() {
        const form = document.getElementById('contact-form');
        const messageInput = document.getElementById('contact-message');
        const charCounter = document.getElementById('message-char-counter');
        const submitBtn = document.getElementById('submit-btn');
        const feedbackEl = document.getElementById('form-feedback');

        if (!form) return;

        const fields = {
            name: document.getElementById('contact-name'),
            email: document.getElementById('contact-email'),
            subject: document.getElementById('contact-subject'),
            message: messageInput
        };

        if (messageInput && charCounter) {
            messageInput.addEventListener('input', () => {
                charCounter.textContent = `${messageInput.value.length} / 3000`;
            });
        }

        Object.entries(fields).forEach(([key, input]) => {
            if (!input) return;
            input.addEventListener('input', () => {
                setFieldError(key, '');
            });
        });

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            hideFeedback();

            const payload = {
                name: fields.name.value.trim(),
                email: fields.email.value.trim(),
                subject: fields.subject.value.trim(),
                message: fields.message.value.trim(),
                website: document.getElementById('contact-website')?.value || ''
            };

            const clientErrors = validateContact(payload);
            if (Object.keys(clientErrors).length > 0) {
                Object.entries(clientErrors).forEach(([field, msg]) => setFieldError(field, msg));
                showFeedback('error', 'Please correct the highlighted fields before sending.');
                return;
            }

            if (!backendAvailable && !isLocalEnvironment()) {
                if (STATIC_FORM_ENDPOINT) {
                    setSubmitting(true);
                    try {
                        const staticRes = await fetch(STATIC_FORM_ENDPOINT, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                            body: JSON.stringify({
                                name: payload.name,
                                email: payload.email,
                                subject: payload.subject,
                                message: payload.message
                            })
                        });
                        if (staticRes.ok) {
                            showFeedback('success', 'Thank you for reaching out! Your message has been sent.');
                            form.reset();
                            if (charCounter) charCounter.textContent = '0 / 3000';
                            return;
                        }
                    } catch (_staticErr) {
                        // Fall through to mailto draft below
                    } finally {
                        setSubmitting(false);
                    }
                }

                const recipient = portfolioState.profile?.email || 'ashilkalappadan123@gmail.com';
                const mailBody = `From: ${payload.name} (${payload.email})\n\n${payload.message}`;
                const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(mailBody)}`;
                window.location.href = mailtoUrl;
                showFeedback(
                    'success',
                    `Opening your email app addressed to ${recipient}. If it did not open, you can email ${recipient} directly.`
                );
                return;
            }

            setSubmitting(true);
            try {
                const response = await fetch(`${API_BASE}/api/contact`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const result = await response.json().catch(() => null);

                if (response.ok && result && result.success) {
                    const refId = result.data && result.data.referenceId ? ` (Ref #${result.data.referenceId})` : '';
                    showFeedback('success', `${result.message}${refId}`);
                    form.reset();
                    if (charCounter) charCounter.textContent = '0 / 3000';
                    return;
                }

                if (response.status === 400 && result && result.data && typeof result.data === 'object') {
                    Object.entries(result.data).forEach(([field, msg]) => setFieldError(field, msg));
                }

                const errMsg =
                    (result && result.message) ||
                    'Could not submit your message. Please verify your details and try again.';
                showFeedback('error', errMsg);
            } catch (_networkErr) {
                showFeedback(
                    'error',
                    'Unable to reach the Java backend server at http://localhost:8080. Please start the Spring Boot backend and MySQL database, then try again.'
                );
            } finally {
                setSubmitting(false);
            }
        });

        function validateContact(data) {
            const errors = {};
            if (data.name.length < 2 || data.name.length > 100) {
                errors.name = 'Name must be between 2 and 100 characters.';
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(data.email) || data.email.length > 150) {
                errors.email = 'Please enter a valid email address.';
            }
            if (data.subject.length < 3 || data.subject.length > 160) {
                errors.subject = 'Subject must be between 3 and 160 characters.';
            }
            if (data.message.length < 10 || data.message.length > 3000) {
                errors.message = 'Message must be between 10 and 3000 characters.';
            }
            return errors;
        }

        function setFieldError(fieldKey, msg) {
            const input = fields[fieldKey];
            const errorEl = document.getElementById(`error-${fieldKey}`);
            if (input) input.classList.toggle('invalid', Boolean(msg));
            if (errorEl) errorEl.textContent = msg || '';
        }

        function setSubmitting(loading) {
            if (!submitBtn) return;
            submitBtn.disabled = loading;
            submitBtn.classList.toggle('loading', loading);
            const label = submitBtn.querySelector('.btn-label');
            if (label) label.textContent = loading ? 'Sending...' : 'Send Message';
        }

        function showFeedback(type, text) {
            if (!feedbackEl) return;
            feedbackEl.hidden = false;
            feedbackEl.className = `form-feedback ${type}`;
            feedbackEl.textContent = text;
        }

        function hideFeedback() {
            if (!feedbackEl) return;
            feedbackEl.hidden = true;
            feedbackEl.textContent = '';
        }
    }
})();
