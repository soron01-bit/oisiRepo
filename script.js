document.addEventListener('DOMContentLoaded', () => {
    
    // Initialize Lucide Icons
    lucide.createIcons();
    
    // DOM Elements
    const lockScreen = document.getElementById('lock-screen');
    const lockCard = document.querySelector('.lock-card');
    const passcodeInput = document.getElementById('passcode-input');
    const unlockBtn = document.getElementById('unlock-btn');
    const errorMessage = document.getElementById('error-message');
    const portfolioContainer = document.getElementById('portfolio-container');
    const lockSiteBtn = document.getElementById('lock-site-btn');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const lockThemeToggleBtn = document.getElementById('lock-theme-toggle-btn');
    const mobileTabItems = document.querySelectorAll('.mobile-tab-item');
    
    // Correct Passcode Date of Birth
    const TARGET_NORMALIZED = "17022003"; // 17/02/2003
    
    // ==================== SECURITY GATEWAY ====================
    
    // Check if already unlocked previously
    if (localStorage.getItem('portfolio_unlocked_amrita') === 'true') {
        unlockSite(true); // Instant unlock without transition
    } else {
        // Focus the passcode input on load
        setTimeout(() => passcodeInput.focus(), 500);
    }
    
    // Normalization helper
    function getNormalizedValue(value) {
        return value.replace(/[^0-9]/g, '');
    }
    
    // Format input as DD/MM/YYYY while typing
    // Format input as DD/MM/YYYY while typing, preserving manual slashes
    passcodeInput.addEventListener('input', (e) => {
        let value = e.target.value;
        
        // Allow digits and slashes
        let clean = value.replace(/[^0-9/]/g, '');
        
        // Normalize slashes (no double slashes, no leading slash)
        clean = clean.replace(/\/+/g, '/').replace(/^\//, '');
        
        let parts = clean.split('/');
        if (parts.length > 3) {
            parts = parts.slice(0, 3);
        }
        
        // Distribute overflow digits
        if (parts[0] && parts[0].length > 2) {
            parts[1] = parts[0].substring(2) + (parts[1] || '');
            parts[0] = parts[0].substring(0, 2);
        }
        if (parts[1] && parts[1].length > 2) {
            parts[2] = parts[1].substring(2) + (parts[2] || '');
            parts[1] = parts[1].substring(0, 2);
        }
        if (parts[2] && parts[2].length > 4) {
            parts[2] = parts[2].substring(0, 4);
        }
        
        let formatted = parts.join('/');
        
        // Auto-append slash if typed 2 digits and not backspacing
        if (e.inputType !== 'deleteContentBackward') {
            if (parts[0] && parts[0].length === 2 && parts.length === 1) {
                formatted = parts[0] + '/';
            } else if (parts[1] && parts[1].length === 2 && parts.length === 2) {
                formatted = parts[0] + '/' + parts[1] + '/';
            }
        }
        
        e.target.value = formatted;
        
        // Hide error message on typing
        if (errorMessage.style.display === 'flex') {
            errorMessage.style.display = 'none';
            lockCard.classList.remove('shake');
        }
    });
    
    // Trigger unlock on button click
    unlockBtn.addEventListener('click', attemptUnlock);
    
    // Trigger unlock on Enter key press
    passcodeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            attemptUnlock();
        }
    });
    
    function attemptUnlock() {
        const rawInput = passcodeInput.value;
        const normalizedInput = getNormalizedValue(rawInput);
        
        if (normalizedInput === TARGET_NORMALIZED) {
            // Success
            localStorage.setItem('portfolio_unlocked_amrita', 'true');
            unlockSite(false); // Smooth transition unlock
        } else {
            // Failure - Shake animation & Show error
            lockCard.classList.remove('shake');
            void lockCard.offsetWidth; // Trigger reflow to restart animation
            lockCard.classList.add('shake');
            errorMessage.style.display = 'flex';
            
            // Clear input and focus
            passcodeInput.value = '';
            passcodeInput.focus();
        }
    }
    
    function unlockSite(instant) {
        if (instant) {
            lockScreen.style.display = 'none';
            portfolioContainer.classList.remove('locked');
        } else {
            lockScreen.classList.add('fade-out');
            portfolioContainer.classList.remove('locked');
            
            // Cleanup lockscreen element after transition completes (800ms)
            setTimeout(() => {
                lockScreen.style.display = 'none';
            }, 800);
        }
        
        // Trigger reveal checker immediately on unlock
        setTimeout(checkReveals, 300);
    }
    
    // Lock Site Action
    lockSiteBtn.addEventListener('click', () => {
        localStorage.removeItem('portfolio_unlocked_amrita');
        // Smooth lock reload
        portfolioContainer.classList.add('locked');
        lockScreen.style.display = 'flex';
        void lockScreen.offsetWidth; // Trigger reflow
        lockScreen.classList.remove('fade-out');
        passcodeInput.value = '';
        errorMessage.style.display = 'none';
        lockCard.classList.remove('shake');
        
        setTimeout(() => {
            passcodeInput.focus();
        }, 500);
    });
    
    // ==================== INTERACTIVE UI LOGIC ====================
    
    // Scroll Reveal Intersection Observer
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Unobserve after revealing to prevent refiring
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });
    
    revealElements.forEach(element => {
        revealObserver.observe(element);
    });
    
    // Backup helper check for fallback scroll detection
    function checkReveals() {
        revealElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            const elemTop = rect.top;
            const elemBottom = rect.bottom;
            
            // Check if element is partially visible
            const isVisible = (elemTop < window.innerHeight - 50) && (elemBottom > 0);
            if (isVisible) {
                el.classList.add('revealed');
            }
        });
    }
    
    // ==================== SPA PAGE ROUTER ====================
    const pages = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    function showPage(pageId) {
        // Hide all sections
        pages.forEach(page => {
            page.classList.add('page-hidden');
        });
        
        // Show active section
        const activePage = document.getElementById(pageId);
        if (activePage) {
            activePage.classList.remove('page-hidden');
            
            // Instantly reveal scrollspy visual elements on active page
            const revealElements = activePage.querySelectorAll('.scroll-reveal');
            revealElements.forEach(el => el.classList.add('revealed'));
        }
        
        // Update Desktop Navigation Link Active State
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${pageId}`) {
                link.classList.add('active');
            }
        });
        
        // Update Mobile Bottom Tab Active State
        mobileTabItems.forEach(tab => {
            tab.classList.remove('active');
            if (tab.getAttribute('href') === `#${pageId}`) {
                tab.classList.add('active');
            }
        });
        
        // Reset scroll position to top of page
        window.scrollTo({
            top: 0,
            behavior: 'instant'
        });
    }
    
    // Intercept clicks on links pointing to sections
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection && targetSection.tagName === 'SECTION') {
                e.preventDefault();
                showPage(targetId);
            }
        });
    });
    
    // By default showing home page always
    showPage('home');
    
    // ==================== LIGHT / DARK THEME SYSTEM ====================
    function setTheme(isLight) {
        if (isLight) {
            document.body.classList.add('light-mode');
            localStorage.setItem('portfolio_theme', 'light');
        } else {
            document.body.classList.remove('light-mode');
            localStorage.setItem('portfolio_theme', 'dark');
        }
    }
    
    // Initialize Theme
    const savedTheme = localStorage.getItem('portfolio_theme');
    if (savedTheme === 'light') {
        setTheme(true);
    } else {
        setTheme(false);
    }
    
    // Theme toggles event listeners
    themeToggleBtn.addEventListener('click', () => {
        const isLight = document.body.classList.contains('light-mode');
        setTheme(!isLight);
    });
    
    if (lockThemeToggleBtn) {
        lockThemeToggleBtn.addEventListener('click', () => {
            const isLight = document.body.classList.contains('light-mode');
            setTheme(!isLight);
        });
    }
    
    // ==================== CONTACT FORM SUBMISSION ====================
    const contactForm = document.getElementById('contact-form');
    const contactSuccess = document.getElementById('contact-success');
    const submitBtn = document.getElementById('submit-btn');
    const resetFormBtn = document.getElementById('reset-form-btn');
    
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Show loading state
        const originalBtnHTML = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>Sending...</span><i class="loading-spin" data-lucide="loader-2"></i>`;
        lucide.createIcons(); // Initialize spinner icon
        
        // Simulate API call (1.5 seconds)
        setTimeout(() => {
            // Transition form to success screen
            contactForm.style.display = 'none';
            contactSuccess.style.display = 'flex';
            
            // Restore button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
            lucide.createIcons();
            
            contactForm.reset();
        }, 1500);
    });
    
    // Reset Form button
    resetFormBtn.addEventListener('click', () => {
        contactSuccess.style.display = 'none';
        contactForm.style.display = 'flex';
    });
});
