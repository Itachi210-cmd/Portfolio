/* ============================================================
   script.js  –  DeveloperFolio Portfolio Controller
   Dark Theme (#171C28) | GSAP 3.12.5 + ScrollTrigger + Lenis 1.1.13
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ======================================
       1. THREE.JS INITIALIZATION & FALLBACK
       (Preserved for architectural continuity without conflicting with light editorial UI)
    ====================================== */
    function initThreeScene() {
        const canvas = document.getElementById('three-canvas');
        if (!canvas) return;

        // If canvas is hidden for the editorial theme, skip heavy rendering loop
        const isCanvasVisible = window.getComputedStyle(canvas).display !== 'none';

        if (!isCanvasVisible || prefersReducedMotion) {
            return;
        }

        const check = setInterval(() => {
            if (window.__THREE_API) {
                clearInterval(check);
                const { initScene, isWebGLAvailable } = window.__THREE_API;
                if (isWebGLAvailable()) {
                    initScene(canvas);
                }
            }
        }, 60);

        setTimeout(() => clearInterval(check), 3000);
    }
    initThreeScene();

    /* ======================================
       2. LENIS SMOOTH SCROLL & UNIFIED GSAP RAF
       (One RAF loop via gsap.ticker to eliminate duplicate frame loops)
    ====================================== */
    let lenis = null;

    if (!prefersReducedMotion && typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.0,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            smoothWheel: true,
        });

        // Sync Lenis with GSAP ScrollTrigger
        if (typeof ScrollTrigger !== 'undefined') {
            lenis.on('scroll', ScrollTrigger.update);

            if (typeof gsap !== 'undefined') {
                gsap.ticker.add((time) => {
                    lenis.raf(time * 1000);
                });
                gsap.ticker.lagSmoothing(0);
            }
        } else {
            // Fallback RAF if GSAP is not present
            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);
        }
    }

    /* ======================================
       3. GSAP SCROLLTRIGGER ANIMATIONS
    ====================================== */
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !prefersReducedMotion) {
        gsap.registerPlugin(ScrollTrigger);

        /* --- Hero Entrance Timeline (Single restrained entrance) --- */
        const heroTl = gsap.timeline({ delay: 0.08 });
        heroTl
            .from('.hero-eyebrow', {
                opacity: 0,
                y: 8,
                duration: 0.35,
                ease: 'power2.out',
            })
            .from('.hero-title', {
                opacity: 0,
                y: 12,
                duration: 0.45,
                ease: 'power2.out',
            }, '-=0.2')
            .from('.typing-wrapper, .tagline, .hero-btns, .hero-social', {
                opacity: 0,
                y: 10,
                stagger: 0.05,
                duration: 0.4,
                ease: 'power2.out',
            }, '-=0.25')
            .from('.hero-portrait-card', {
                opacity: 0,
                y: 12,
                duration: 0.5,
                ease: 'power2.out',
            }, '-=0.35');

        /* --- Editorial Section Headers Reveal --- */
        document.querySelectorAll('.section-header').forEach((header) => {
            gsap.from(header.children, {
                scrollTrigger: {
                    trigger: header,
                    start: 'top 88%',
                    once: true,
                },
                opacity: 0,
                y: 20,
                stagger: 0.08,
                duration: 0.6,
                ease: 'power2.out',
            });
        });

        /* --- Staggered Card Groups Reveal --- */
        const revealGroups = [
            { trigger: '.about-editorial-grid', targets: '.about-left-col, .about-edu-list .info-card, .experience-timeline .timeline-item' },
            { trigger: '.stats-grid', targets: '.stats-grid .stat-item' },
            { trigger: '.skills-grid', targets: '.skills-grid .skill-category' },
            { trigger: '.cert-grid', targets: '.cert-grid .cert-card' },
            { trigger: '.contact-editorial-layout', targets: '.contact-editorial-layout > div' },
        ];

        revealGroups.forEach(group => {
            const triggerEl = document.querySelector(group.trigger);
            if (!triggerEl) return;

            const targetEls = document.querySelectorAll(group.targets);
            if (targetEls.length === 0) return;

            gsap.from(targetEls, {
                scrollTrigger: {
                    trigger: triggerEl,
                    start: 'top 85%',
                    once: true,
                },
                opacity: 0,
                y: 24,
                stagger: 0.09,
                duration: 0.65,
                ease: 'power2.out',
            });
        });

        /* --- Projects Grid Card Reveals --- */
        document.querySelectorAll('.project-card').forEach((item) => {
            gsap.from(item, {
                scrollTrigger: {
                    trigger: item,
                    start: 'top 88%',
                    once: true,
                },
                opacity: 0,
                y: 26,
                duration: 0.6,
                ease: 'power2.out',
            });
        });

        ScrollTrigger.refresh();
    }

    /* ======================================
       3B. PROJECT CATEGORY FILTERING
    ====================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterButtons.length > 0 && projectCards.length > 0) {
        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');

                filterButtons.forEach((b) => {
                    b.classList.remove('active');
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');

                const visibleCards = [];
                projectCards.forEach((card) => {
                    const category = card.getAttribute('data-category');
                    const match = filter === 'all' || category === filter;
                    card.classList.toggle('is-hidden', !match);
                    if (match) visibleCards.push(card);
                });

                if (typeof gsap !== 'undefined' && !prefersReducedMotion && visibleCards.length > 0) {
                    gsap.fromTo(
                        visibleCards,
                        { opacity: 0, y: 14 },
                        { opacity: 1, y: 0, stagger: 0.06, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
                    );
                }

                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.refresh();
                }
            });
        });
    }

    /* ======================================
       4. HERO TYPING EFFECT
    ====================================== */
    const roles = [
        'Full Stack Developer',
        'AI Automation Developer',
        'Next.js, React & Node.js Engineer',
        'Real-Time WebSockets & CRDT Builder',
        'Flutter & FastAPI Developer'
    ];
    const typedEl = document.getElementById('typed-text');
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function runTyping() {
        if (!typedEl) return;
        const currentRole = roles[roleIdx];

        if (!deleting) {
            typedEl.textContent = currentRole.substring(0, charIdx + 1);
            charIdx++;
            if (charIdx === currentRole.length) {
                deleting = true;
                setTimeout(runTyping, 2200);
                return;
            }
        } else {
            typedEl.textContent = currentRole.substring(0, charIdx - 1);
            charIdx--;
            if (charIdx === 0) {
                deleting = false;
                roleIdx = (roleIdx + 1) % roles.length;
            }
        }
        setTimeout(runTyping, deleting ? 45 : 85);
    }
    runTyping();

    /* ======================================
       5. STATS COUNTER ANIMATION
    ====================================== */
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length > 0) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.getAttribute('data-count'), 10);
                    let current = 0;
                    const stepTime = 60;
                    const timer = setInterval(() => {
                        current += 1;
                        if (current >= target) {
                            current = target;
                            clearInterval(timer);
                        }
                        el.textContent = current;
                    }, stepTime);
                    counterObserver.unobserve(el);
                }
            });
        }, { threshold: 0.4 });

        statNumbers.forEach(num => counterObserver.observe(num));
    }

    /* ======================================
       6. NAVBAR SCROLL EFFECT & ACTIVE SPY
    ====================================== */
    const header = document.getElementById('header');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links .nav-link');

    function onScrollHandler() {
        if (window.scrollY > 30) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active link spy
        let currentId = '';
        sections.forEach(sec => {
            const top = sec.offsetTop - 140;
            if (window.scrollY >= top) {
                currentId = sec.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === currentId) {
                link.classList.add('active');
            }
        });
    }
    window.addEventListener('scroll', onScrollHandler, { passive: true });
    onScrollHandler();

    /* ======================================
       7. SMOOTH SCROLLING FOR NAV ANCHORS
    ====================================== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#' || targetId === '') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                if (lenis) {
                    lenis.scrollTo(target, { offset: -80 });
                } else {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
                closeMobileMenu();
            }
        });
    });

    /* ======================================
       8. MOBILE MENU TOGGLE
    ====================================== */
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMenu = document.getElementById('close-menu');
    const menuOverlay = document.getElementById('menu-overlay');

    function closeMobileMenu() {
        if (mobileMenu) mobileMenu.classList.remove('active');
        if (menuOverlay) menuOverlay.classList.remove('active');
        if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    function openMobileMenu() {
        if (mobileMenu) mobileMenu.classList.add('active');
        if (menuOverlay) menuOverlay.classList.add('active');
        if (hamburger) hamburger.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    if (hamburger) hamburger.addEventListener('click', openMobileMenu);
    if (closeMenu) closeMenu.addEventListener('click', closeMobileMenu);
    if (menuOverlay) menuOverlay.addEventListener('click', closeMobileMenu);

    // Close on Escape key
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    /* ======================================
       9. BACK TO TOP BUTTON
    ====================================== */
    const backToTop = document.getElementById('back-to-top');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }, { passive: true });

        backToTop.addEventListener('click', () => {
            if (lenis) {
                lenis.scrollTo(0);
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    /* ======================================
       10. PAGE VISIBILITY OPTIMIZATION
    ====================================== */
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (lenis) lenis.stop();
        } else {
            if (lenis) lenis.start();
        }
    });

});
