import {
    initThemeToggle,
    initMobileNav,
    initSmoothScroll,
    initScrollEffects,
    initIntersectionAnimations,
    initCardSpotlights,
    initViewMoreExperience,
    initSkillsFilter,
    initCertifications,
    initCopyEmail,
    initFooterYear
} from './components.js';
import { includePartials } from './utils.js';

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', async () => {
    await includePartials();
    initThemeToggle();
    initMobileNav();
    initSmoothScroll();
    initScrollEffects();
    initIntersectionAnimations();
    initCardSpotlights();
    initViewMoreExperience();
    initSkillsFilter();
    initCertifications();
    initCopyEmail();
    initFooterYear();
});
