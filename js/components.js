// Components: interactive executive UX modules

import { qs, qsa } from './utils.js';

let toastTimer = null;

export function showToast(message) {
    const toast = qs('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2600);
}

/* 1. Theme Toggle (Obsidian Dark <-> Ivory Light) */
export function initThemeToggle() {
    const btn = qs('#themeToggle');
    const root = document.documentElement;
    const themeMeta = qs('meta[name="theme-color"]');

    const applyTheme = (theme) => {
        root.setAttribute('data-theme', theme);
        if (themeMeta) {
            themeMeta.setAttribute('content', theme === 'light' ? '#F1F1EF' : '#161615');
        }
        try {
            localStorage.setItem('ar-portfolio-theme', theme);
        } catch (_) {
            // ignore storage restrictions
        }
    };

    try {
        const saved = localStorage.getItem('ar-portfolio-theme');
        if (saved === 'light' || saved === 'dark') {
            applyTheme(saved);
        }
    } catch (_) {
        // default dark
    }

    if (!btn) return;
    btn.addEventListener('click', () => {
        const current = root.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
    });
}

/* 2. Mobile Navigation */
export function initMobileNav() {
    const hamburger = qs('#hamburger');
    const navMenu = qs('#navMenu');
    if (!hamburger || !navMenu) return;

    const closeMenu = () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
    };

    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = navMenu.classList.toggle('active');
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    qsa('.nav-link', navMenu).forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
            closeMenu();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            closeMenu();
        }
    });
}

/* 3. Smooth Scroll with Sticky Nav Offset */
export function initSmoothScroll() {
    qsa('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            const target = qs(href);
            if (!target) return;
            e.preventDefault();
            const navHeight = qs('.navbar')?.offsetHeight || 72;
            const top = target.getBoundingClientRect().top + window.scrollY - navHeight + 4;
            window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        });
    });
}

/* 4. Scroll Progress, Active Nav, Navbar State & Back-to-Top */
export function initScrollEffects() {
    const navbar = qs('.navbar');
    const scrollIndicator = qs('.scroll-indicator');
    const progressBar = qs('#scrollProgress');
    const backToTop = qs('#backToTop');
    const sections = qsa('section[id]');
    const navLinks = qsa('.nav-link');

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    let ticking = false;

    const onScroll = () => {
        const y = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0;

        if (progressBar) progressBar.style.width = `${pct}%`;
        if (navbar) navbar.classList.toggle('scrolled', y > 40);
        if (scrollIndicator) scrollIndicator.classList.toggle('hidden', y > 60);
        if (backToTop) backToTop.classList.toggle('visible', y > 420);

        // Active section highlight
        const probe = y + 140;
        let activeId = 'home';
        sections.forEach((sec) => {
            if (probe >= sec.offsetTop) {
                activeId = sec.id;
            }
        });

        navLinks.forEach((link) => {
            const isMatch = link.getAttribute('href') === `#${activeId}`;
            link.classList.toggle('active', isMatch);
        });

        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });

    onScroll();
}

/* 5. Snappy Scroll Reveal Animations */
export function initIntersectionAnimations() {
    // Immediately reveal above-the-fold hero elements
    qsa('#home .scroll-animate, #home .stagger-item').forEach((el, idx) => {
        setTimeout(() => {
            el.classList.add('animate-in', 'has-animated');
        }, idx * 70);
    });

    const targets = qsa('.scroll-animate:not(.has-animated), .stagger-item:not(.has-animated)');
    if (!('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('animate-in', 'has-animated'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        let batchDelay = 0;
        entries.forEach((entry) => {
            if (entry.isIntersecting && !entry.target.classList.contains('has-animated')) {
                const el = entry.target;
                el.classList.add('has-animated');
                setTimeout(() => el.classList.add('animate-in'), batchDelay);
                batchDelay = Math.min(batchDelay + 60, 240);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    targets.forEach((el) => observer.observe(el));
}

/* 6. Subtle Mouse-Tracking Spotlight on Cards */
export function initCardSpotlights() {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    qsa('.spotlight-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}

/* 7. Experience: View Earlier Role Toggle */
export function initViewMoreExperience() {
    const btn = qs('#viewMoreExperienceBtn');
    const hiddenExp = qsa('.hidden-experience');
    if (!btn || hiddenExp.length === 0) return;

    let shown = false;
    btn.addEventListener('click', () => {
        shown = !shown;
        hiddenExp.forEach((card, index) => {
            if (shown) {
                card.classList.add('show');
                setTimeout(() => card.classList.add('animate-in', 'has-animated'), index * 80 + 20);
            } else {
                card.classList.remove('show');
            }
        });

        btn.innerHTML = shown
            ? '<i class="fas fa-minus"></i><span>Hide Earlier Role</span>'
            : '<i class="fas fa-plus"></i><span>View Earlier Role (2009 – 2014)</span>';
    });
}

/* 8. Skills Pillar Filter */
export function initSkillsFilter() {
    const bar = qs('#skillsFilterBar');
    const pillars = qsa('.skill-pillar');
    if (!bar || pillars.length === 0) return;

    const buttons = qsa('.filter-btn', bar);
    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.skillFilter;
            buttons.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-selected', String(active));
            });

            pillars.forEach((pillar) => {
                const match = filter === 'all' || pillar.dataset.skillGroup === filter;
                pillar.classList.toggle('is-hidden', !match);
                if (match) {
                    pillar.classList.add('animate-in', 'has-animated');
                }
            });
        });
    });
}

/* 9. Certifications Filter + View More + Interactive Lightbox */
export function initCertifications() {
    const filterBar = qs('#certFilterBar');
    const viewMoreBtn = qs('#viewMoreBtn');
    const viewMoreWrap = qs('#certViewMoreWrap');
    const cards = qsa('#certGrid .project-card');
    if (cards.length === 0) return;

    let currentFilter = 'all';
    let expandedAll = false;

    const syncCards = () => {
        cards.forEach((card) => {
            const matches = currentFilter === 'all' || card.dataset.certCategory === currentFilter;
            card.classList.toggle('filter-hidden', !matches);

            if (currentFilter !== 'all') {
                // When filtering by category, reveal all matching cards
                if (matches) {
                    card.classList.add('show', 'animate-in', 'has-animated');
                }
            } else {
                // In "All" mode, respect View More toggle for .hidden-project cards
                if (card.classList.contains('hidden-project')) {
                    card.classList.toggle('show', expandedAll);
                    if (expandedAll) {
                        card.classList.add('animate-in', 'has-animated');
                    }
                }
            }
        });

        if (viewMoreWrap) {
            viewMoreWrap.style.display = currentFilter === 'all' ? '' : 'none';
        }
    };

    if (filterBar) {
        const buttons = qsa('.filter-btn', filterBar);
        buttons.forEach((btn) => {
            btn.addEventListener('click', () => {
                currentFilter = btn.dataset.certFilter || 'all';
                buttons.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-selected', String(active));
                });
                syncCards();
            });
        });
    }

    if (viewMoreBtn) {
        viewMoreBtn.addEventListener('click', () => {
            expandedAll = !expandedAll;
            syncCards();
            viewMoreBtn.innerHTML = expandedAll
                ? '<i class="fas fa-compress-alt"></i><span>Show Fewer Certifications</span>'
                : '<i class="fas fa-layer-group"></i><span>View All 12 Certifications</span>';
        });
    }

    // Lightbox Modal
    const lightbox = qs('#certLightbox');
    const lbImg = qs('#lightboxImg');
    const lbTitle = qs('#lightboxTitle');
    const lbBadge = qs('#lightboxBadge');
    const lbDesc = qs('#lightboxDesc');
    const lbDrive = qs('#lightboxDriveLink');
    const lbCounter = qs('#lightboxCounter');
    const lbPrev = qs('#lightboxPrev');
    const lbNext = qs('#lightboxNext');

    if (!lightbox) return;

    let activeCards = [];
    let currentIndex = 0;

    const getVisibleCards = () =>
        cards.filter((c) => !c.classList.contains('filter-hidden') && (!c.classList.contains('hidden-project') || c.classList.contains('show')));

    const renderLightbox = () => {
        const card = activeCards[currentIndex];
        if (!card) return;

        const img = qs('.project-image img', card);
        const title = qs('.project-title', card)?.textContent?.trim() || '';
        const badge = qs('.project-badge', card)?.textContent?.trim() || 'Certificate';
        const date = qs('.cert-date', card)?.textContent?.trim() || '';
        const desc = qs('.project-description', card)?.textContent?.trim() || '';
        const driveUrl = card.dataset.certDrive || '#';

        if (lbImg && img) {
            lbImg.src = img.getAttribute('src');
            lbImg.alt = img.getAttribute('alt') || title;
        }
        if (lbTitle) lbTitle.textContent = title;
        if (lbBadge) lbBadge.textContent = date ? `${badge} · ${date}` : badge;
        if (lbDesc) lbDesc.textContent = desc;
        if (lbDrive) lbDrive.href = driveUrl;
        if (lbCounter) lbCounter.textContent = `${currentIndex + 1} / ${activeCards.length}`;
    };

    const openLightbox = (card) => {
        activeCards = getVisibleCards();
        currentIndex = Math.max(0, activeCards.indexOf(card));
        renderLightbox();
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
    };

    const closeLightbox = () => {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    };

    cards.forEach((card) => {
        qsa('[data-open-lightbox]', card).forEach((trigger) => {
            trigger.addEventListener('click', (e) => {
                // Allow clicking the Drive link inside overlay without opening lightbox
                if (e.target.closest('a')) return;
                e.preventDefault();
                openLightbox(card);
            });
        });
    });

    qsa('[data-close-lightbox]', lightbox).forEach((el) => {
        el.addEventListener('click', closeLightbox);
    });

    if (lbPrev) {
        lbPrev.addEventListener('click', () => {
            if (!activeCards.length) return;
            currentIndex = (currentIndex - 1 + activeCards.length) % activeCards.length;
            renderLightbox();
        });
    }

    if (lbNext) {
        lbNext.addEventListener('click', () => {
            if (!activeCards.length) return;
            currentIndex = (currentIndex + 1) % activeCards.length;
            renderLightbox();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft' && lbPrev) lbPrev.click();
        if (e.key === 'ArrowRight' && lbNext) lbNext.click();
    });
}

/* 10. Copy Email Button + Toast Feedback */
export function initCopyEmail() {
    const btn = qs('#copyEmailBtn');
    const emailEl = qs('#emailText');
    if (!btn || !emailEl) return;

    btn.addEventListener('click', async () => {
        const email = emailEl.textContent.trim();
        try {
            await navigator.clipboard.writeText(email);
            btn.innerHTML = '<i class="fas fa-check"></i><span>Copied</span>';
            showToast('Email copied to clipboard');
            setTimeout(() => {
                btn.innerHTML = '<i class="far fa-copy"></i><span>Copy</span>';
            }, 2200);
        } catch (_) {
            showToast(`Email: ${email}`);
        }
    });
}

/* 11. Dynamic Footer Year */
export function initFooterYear() {
    const el = qs('#currentYear');
    if (el) el.textContent = String(new Date().getFullYear());
}
