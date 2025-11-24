// Core interactions for Future You AI Coach™ site

document.addEventListener('DOMContentLoaded', () => {
  setupSmoothScroll();
  setupNavToggle();
  setupScrollAnimations();
  setupParallaxHero();
  setupAuth();
  setupFooterYear();
});

/**
 * Smooth scrolling for anchor links and data-scroll buttons
 */
function setupSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"], [data-scroll]');
  if (!links.length) return;

  const scrollToTarget = (targetSelector) => {
    const target = document.querySelector(targetSelector);
    if (!target) return;

    const header = document.querySelector('.site-header');
    const headerHeight = header ? header.offsetHeight : 0;
    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = targetPosition - (headerHeight + 16);

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    });
  };

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      const dataScroll = link.getAttribute('data-scroll');

      const targetSelector = dataScroll || (href && href.startsWith('#') ? href : null);
      if (!targetSelector || targetSelector === '#') return;

      event.preventDefault();
      scrollToTarget(targetSelector);
    });
  });
}

/**
 * Mobile navigation toggle
 */
function setupNavToggle() {
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  if (!navToggle || !mainNav) return;

  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.classList.toggle('is-open');
    mainNav.classList.toggle('open', isOpen);
  });

  // Close nav when clicking a link
  mainNav.addEventListener('click', (event) => {
    const target = event.target;
    if (target.tagName.toLowerCase() === 'a') {
      navToggle.classList.remove('is-open');
      mainNav.classList.remove('open');
    }
  });
}

/**
 * Scroll-triggered animations using IntersectionObserver
 */
function setupScrollAnimations() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) {
    return;
  }

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('visible'));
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
    {
      threshold: 0.2,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/**
 * Simple parallax effect on hero background and content
 */
function setupParallaxHero() {
  const hero = document.querySelector('.hero');
  const heroInner = document.querySelector('.hero-inner');
  if (!hero) return;

  const handleScroll = () => {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const limit = window.innerHeight * 1.2;

    if (scrollY <= limit) {
      const backgroundShift = scrollY * 0.3;
      const contentShift = scrollY * 0.12;

      hero.style.transform = `translate3d(0, ${backgroundShift * -0.02}px, 0)`;
      if (heroInner) {
        heroInner.style.transform = `translate3d(0, ${contentShift * -0.12}px, 0)`;
      }
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
}

/**
 * Authentication UI (localStorage-based)
 */
function setupAuth() {
  const authPanel = document.getElementById('auth-panel');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const authMessage = document.getElementById('auth-message');
  const dashboard = document.getElementById('dashboard');
  const dashboardEmail = document.getElementById('dashboard-email');
  const logoutBtn = document.getElementById('logout-btn');
  const authTabs = document.querySelectorAll('.auth-tab');

  if (!authPanel || !loginForm || !signupForm || !dashboard) {
    return;
  }

  let users = {};

  const loadUsers = () => {
    try {
      const data = localStorage.getItem('fyac_users');
      if (data) {
        users = JSON.parse(data) || {};
      } else {
        users = {};
      }
    } catch (error) {
      console.warn('LocalStorage is not available or data is corrupted.', error);
      users = {};
    }
  };

  const saveUsers = () => {
    try {
      localStorage.setItem('fyac_users', JSON.stringify(users));
    } catch (error) {
      console.warn('Unable to save user data to localStorage.', error);
    }
  };

  const setCurrentUser = (email) => {
    try {
      if (email) {
        localStorage.setItem('fyac_currentUser', email);
      } else {
        localStorage.removeItem('fyac_currentUser');
      }
    } catch (error) {
      console.warn('Unable to update current user in localStorage.', error);
    }
  };

  const getCurrentUser = () => {
    try {
      return localStorage.getItem('fyac_currentUser');
    } catch (error) {
      return null;
    }
  };

  const showMessage = (message, type = 'info') => {
    if (!authMessage) return;
    authMessage.textContent = message;
    authMessage.className = `auth-message ${type}`;
  };

  const showDashboard = (email) => {
    if (dashboardEmail) {
      dashboardEmail.textContent = email;
    }
    dashboard.classList.remove('hidden');
    authPanel.classList.add('hidden');
    showMessage('');
  };

  const showAuthPanel = () => {
    dashboard.classList.add('hidden');
    authPanel.classList.remove('hidden');
  };

  // Initialize users and current session
  loadUsers();
  const existingUser = getCurrentUser();
  if (existingUser && users[existingUser]) {
    showDashboard(existingUser);
  } else {
    showAuthPanel();
  }

  // Tabs switching
  authTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.authTarget;
      authTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      loginForm.classList.toggle('active', target === 'login');
      signupForm.classList.toggle('active', target === 'signup');

      showMessage('');
    });
  });

  // Sign up handler
  signupForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = signupForm.querySelector('input[name="email"]')?.value.trim().toLowerCase();
    const password = signupForm.querySelector('input[name="password"]')?.value;
    const confirmPassword = signupForm.querySelector('input[name="confirmPassword"]')?.value;

    if (!email || !password || !confirmPassword) {
      showMessage('Please complete all fields before signing up.', 'error');
      return;
    }

    if (!validateEmail(email)) {
      showMessage('Please enter a valid email address.', 'error');
      return;
    }

    if (password.length < 6) {
      showMessage('Password should be at least 6 characters.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showMessage('Passwords do not match.', 'error');
      return;
    }

    if (users[email]) {
      showMessage('An account already exists with this email. Try logging in instead.', 'error');
      return;
    }

    users[email] = {
      password,
      createdAt: new Date().toISOString(),
    };
    saveUsers();
    setCurrentUser(email);
    showMessage('Account created. Redirecting to your workspace…', 'success');

    setTimeout(() => {
      showDashboard(email);
    }, 250);
  });

  // Login handler
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const email = loginForm.querySelector('input[name="email"]')?.value.trim().toLowerCase();
    const password = loginForm.querySelector('input[name="password"]')?.value;

    if (!email || !password) {
      showMessage('Please enter both email and password.', 'error');
      return;
    }

    if (!users[email]) {
      showMessage('No account found for this email. Try signing up first.', 'error');
      return;
    }

    if (users[email].password !== password) {
      showMessage('Incorrect password. Please try again.', 'error');
      return;
    }

    setCurrentUser(email);
    showMessage('Logging you in…', 'success');

    setTimeout(() => {
      showDashboard(email);
    }, 200);
  });

  // Logout handler
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      setCurrentUser(null);
      showAuthPanel();
      showMessage('You’ve been logged out.', 'info');

      // Reset forms visually
      loginForm.reset();
      signupForm.reset();

      // Switch back to login tab
      authTabs.forEach((t) => t.classList.remove('active'));
      const loginTab = document.querySelector('.auth-tab[data-auth-target="login"]');
      if (loginTab) {
        loginTab.classList.add('active');
      }
      loginForm.classList.add('active');
      signupForm.classList.remove('active');
    });
  }
}

/**
 * Simple email validation helper
 */
function validateEmail(email) {
  if (!email) return false;
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}

/**
 * Footer year helper
 */
function setupFooterYear() {
  const yearSpan = document.getElementById('footer-year');
  if (!yearSpan) return;
  const now = new Date();
  yearSpan.textContent = now.getFullYear();
}
