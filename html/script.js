// Katalog - Main JavaScript File
console.log('Script.js loaded successfully');

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing...');
    
    // Initialize all functionality
    initNavigation();
    initSmoothScrolling();
    initAnimations();
    initContactForm();
    initMobileMenu();
    initHeroAnimation();
    
    console.log('All initialization complete');
});

// Navigation functionality
function initNavigation() {
    const header = document.querySelector('.header');
    const nav = document.querySelector('.nav');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Shrinking navbar effect
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
            nav.classList.add('shrunk');
        } else {
            header.classList.remove('scrolled');
            nav.classList.remove('shrunk');
        }
    });

    // Active navigation link highlighting
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Handle smooth scrolling for anchor links
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
}

// Mobile menu functionality
function initMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }
}

// Smooth scrolling for all internal links
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Intersection Observer for animations
function initAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe all elements with fade-in class
    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(element => {
        observer.observe(element);
    });

    // Observe cards for hover effects
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        observer.observe(card);
    });
}

// Contact form validation and submission
function initContactForm() {
    const form = document.getElementById('contact-form');
    console.log('initContactForm called, form found:', !!form);
    
    if (form) {
        console.log('Adding submit event listener to form');
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            console.log('Form submit event triggered');
            
            if (typeof window.logFormSubmission === 'function') {
                window.logFormSubmission('🚀 Form submit event triggered!', 'info');
                window.logFormSubmission(`🔍 Event type: ${e.type}`, 'info');
                window.logFormSubmission(`🔍 Event target: ${e.target.id || e.target.tagName}`, 'info');
                window.logFormSubmission(`🔍 preventDefault called: true`, 'info');
            }
            
            const isValid = validateForm();
            console.log('Form validation result:', isValid);
            
            if (typeof window.logFormSubmission === 'function') {
                window.logFormSubmission(`🔍 Form validation result: ${isValid}`, isValid ? 'success' : 'error');
                
            }
            
            if (isValid) {
                console.log('Validation passed, calling submitForm');
                if (typeof window.logFormSubmission === 'function') {
                    window.logFormSubmission('✅ Validation passed, calling submitForm()...', 'success');
                }
                submitForm();
            } else {
                console.log('Validation failed');
                if (typeof window.logFormSubmission === 'function') {
                    window.logFormSubmission('❌ Validation failed, form not submitted', 'error');
                }
            }
        });

        // Real-time validation
        const inputs = form.querySelectorAll('input, textarea, select');
        console.log('Found form inputs:', inputs.length);
        
        inputs.forEach((input, index) => {
            console.log(`Input ${index}:`, input.id || input.name || 'no-id', input.type);
            
            input.addEventListener('blur', function() {
                console.log('Blur event on:', this.id || this.name || 'no-id');
                validateField(this);
            });

            input.addEventListener('input', function() {
                clearErrors(this);
            });
        });
    }
}

// Form validation functions
function validateForm() {
    const form = document.getElementById('contact-form');
    let isValid = true;
    
    // Clear all previous errors
    const allFields = form.querySelectorAll('input, textarea, select');
    allFields.forEach(field => clearErrors(field));
    
    // Check required name
    const nameField = form.querySelector('#name');
    if (!nameField?.value?.trim()) {
        showError(nameField, 'Name is required.');
        isValid = false;
    }
    
    // Check that either email OR phone is provided
    const emailField = form.querySelector('#email');
    const phoneField = form.querySelector('#phone');
    const emailValue = emailField?.value?.trim();
    const phoneValue = phoneField?.value?.trim();
    
    if (!emailValue && !phoneValue) {
        showError(emailField, 'Either email or phone number is required.');
        showError(phoneField, 'Either email or phone number is required.');
        isValid = false;
    } else {
        // Validate email format if provided
        if (emailValue && !isValidEmail(emailValue)) {
            showError(emailField, 'Please enter a valid email address.');
            isValid = false;
        }
        // Validate phone format if provided
        if (phoneValue && !isValidPhone(phoneValue)) {
            showError(phoneField, 'Please enter a valid phone number.');
            isValid = false;
        }
    }
    
    // Check required service
    const serviceField = form.querySelector('#service');
    if (!serviceField?.value) {
        showError(serviceField, 'Please select a service.');
        isValid = false;
    }
    
    // Check required checkbox
    const checkbox = form.querySelector('input[type="checkbox"][required]');
    if (!checkbox?.checked) {
        showError(checkbox, 'You must agree to be contacted.');
        isValid = false;
    }
    
    // Check message and offer options if empty
    const messageField = form.querySelector('#message');
    const messageValue = messageField?.value?.trim();
    if (!messageValue) {
        const proceed = confirm('Your message is empty. Would you like to send anyway or go back to add a message?\n\nClick OK to send without message, Cancel to go back and edit.');
        if (!proceed) {
            messageField?.focus();
            return false;
        }
    }
    
    return isValid;
}

function validateField(field) {
    if (!field) {
        console.error('validateField: field is null');
        return false;
    }
    
    const value = field.value.trim();
    const fieldType = field.type;
    const fieldName = field.name;
    let isValid = true;
    let errorMessage = '';

    // Clear previous errors
    clearErrors(field);

    // Required field validation
    if (field.hasAttribute('required')) {
        if (fieldType === 'checkbox' && !field.checked) {
            errorMessage = 'You must agree to the terms to continue.';
            isValid = false;
        } else if (fieldType !== 'checkbox' && !value) {
            errorMessage = `${getFieldLabel(fieldName)} is required.`;
            isValid = false;
        }
    }
    // Email validation
    else if (fieldType === 'email' && value && !isValidEmail(value)) {
        errorMessage = 'Please enter a valid email address.';
        isValid = false;
    }
    // Phone validation
    else if (fieldType === 'tel' && value && !isValidPhone(value)) {
        errorMessage = 'Please enter a valid phone number.';
        isValid = false;
    }
    // Message length validation
    else if (fieldName === 'message' && value && value.length < 10) {
        errorMessage = 'Message must be at least 10 characters long.';
        isValid = false;
    }

    if (!isValid) {
        showError(field, errorMessage);
    } else {
        showSuccess(field);
    }

    return isValid;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

function getFieldLabel(fieldName) {
    const labels = {
        'name': 'Name',
        'email': 'Email',
        'phone': 'Phone',
        'company': 'Company',
        'subject': 'Subject',
        'message': 'Message',
        'service': 'Service Interest'
    };
    return labels[fieldName] || fieldName;
}

function showError(field, message) {
    if (!field || !field.parentNode) {
        console.error('showError: Invalid field or parentNode');
        return;
    }
    
    field.classList.add('error');
    field.classList.remove('success');
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.style.color = '#dc3545';
    errorElement.style.fontSize = '0.875rem';
    errorElement.style.marginTop = '0.25rem';
    errorElement.textContent = message;
    field.parentNode.appendChild(errorElement);
}

function showSuccess(field) {
    if (!field) {
        console.error('showSuccess: field is null');
        return;
    }
    
    field.classList.remove('error');
    field.classList.add('success');
    clearErrors(field);
}

function clearErrors(field) {
    if (!field || !field.parentNode) {
        console.error('clearErrors: Invalid field or parentNode');
        return;
    }
    
    field.classList.remove('error');
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
}

// Contact form submission
function submitForm() {
    console.log('submitForm() called');
    
    try {
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission('📋 submitForm() function called', 'info');
        }
        
        const form = document.getElementById('contact-form');
        if (!form) {
            console.error('submitForm: Contact form not found');
            if (typeof window.logFormSubmission === 'function') {
                window.logFormSubmission('❌ Contact form not found in submitForm()', 'error');
            }
            return;
        }
        
        const submitBtn = form.querySelector('button[type="submit"]');
        if (!submitBtn) {
            console.error('submitForm: Submit button not found');
            if (typeof window.logFormSubmission === 'function') {
                window.logFormSubmission('❌ Submit button not found in submitForm()', 'error');
            }
            return;
        }
        
        const originalText = submitBtn.textContent;
        console.log('Form and button found successfully');
        
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission('✅ Form and submit button found successfully', 'success');
        }
        
        // Show loading state
        submitBtn.innerHTML = '<span class="loading"></span> Sending...';
        submitBtn.disabled = true;

        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission('🔄 Button disabled, showing loading state...', 'info');
        }

        // Gather form data safely with detailed logging
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission('🔍 Starting form data gathering...', 'info');
        }
    
        const formData = {};
        const fieldIds = ['name', 'email', 'phone', 'company', 'service', 'budget', 'timeline', 'message'];
        
        fieldIds.forEach(fieldId => {
            try {
                if (typeof window.logFormSubmission === 'function') {
                    window.logFormSubmission(`🔍 Processing field: ${fieldId}`, 'info');
                }
                
                const field = form.querySelector(`#${fieldId}`);
                if (field) {
                    if (typeof window.logFormSubmission === 'function') {
                        window.logFormSubmission(`🔍 Field ${fieldId} found, accessing value...`, 'info');
                    }
                    
                    const fieldValue = field.value;
                    formData[fieldId] = fieldValue || '';
                    
                    if (typeof window.logFormSubmission === 'function') {
                        window.logFormSubmission(`✅ Field ${fieldId}: '${fieldValue || 'EMPTY'}'`, 'success');
                    }
                } else {
                    formData[fieldId] = '';
                    if (typeof window.logFormSubmission === 'function') {
                        window.logFormSubmission(`⚠️ Field ${fieldId}: NOT FOUND`, 'warning');
                    }
                }
            } catch (error) {
                formData[fieldId] = '';
                if (typeof window.logFormSubmission === 'function') {
                    window.logFormSubmission(`❌ Error accessing field ${fieldId}: ${error.message}`, 'error');
                    window.logFormSubmission(`📍 Error stack for ${fieldId}: ${error.stack}`, 'error');
                }
            }
        });
    
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission(`📝 Form data collected: ${JSON.stringify(formData, null, 2)}`, 'info');
        }
        
        // Backend URL for submission
        const backendUrl = `https://${window.location.hostname}/api/contact`;
        
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission(`🌐 Submitting to: ${backendUrl}`, 'info');
        }
        
        // Submit form data to backend
        console.log('Submitting form to:', backendUrl);
    
        // Log fetch start
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission('🌐 Starting fetch request...', 'info');
        }
    
        fetch(backendUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => {
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission(`📡 Received response: ${response.status} ${response.statusText}`, response.ok ? 'success' : 'error');
        }
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission('📝 Parsing response JSON...', 'info');
        }
        
        return response.json();
    })
    .then(data => {
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission(`✅ Response data received: ${JSON.stringify(data)}`, 'success');
        }
        
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission('🔄 Submit button reset', 'info');
        }
        
        if (data.success) {
            console.log('Form submitted successfully:', data.message);
            if (typeof window.logFormSubmission === 'function') {
                window.logFormSubmission(`🎉 Form submitted successfully: ${data.message}`, 'success');
            }
            showSuccessMessage(data.message);
            
            // Reset form
            form.reset();
            
            // Clear field states
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.classList.remove('success', 'error');
            });
            
            if (typeof window.logFormSubmission === 'function') {
                window.logFormSubmission('🔄 Form reset and cleared', 'info');
            }
        } else {
            console.error('Form submission failed:', data.error);
            if (typeof window.logFormSubmission === 'function') {
                window.logFormSubmission(`❌ Backend error: ${data.error}`, 'error');
            }
            showErrorMessage(data.error || 'Unknown error occurred');
        }
    })
    .catch(error => {
        console.error('Form submission error:', error);
        
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission(`💥 Fetch error: ${error.name}: ${error.message}`, 'error');
        }
        
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission('🔄 Submit button reset after error', 'warning');
        }
        
        if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
            if (typeof window.logFormSubmission === 'function') {
                window.logFormSubmission('🚫 Network connectivity error detected', 'error');
            }
            showErrorMessage('Network error - unable to connect to server');
        } else {
            showErrorMessage(`Failed to submit form: ${error.message}`);
        }
        
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission('📋 Error message displayed to user', 'warning');
        }
    });
    
    } catch (error) {
        console.error('submitForm: Unexpected error:', error);
        if (typeof window.logFormSubmission === 'function') {
            window.logFormSubmission(`💥 Unexpected error in submitForm: ${error.message}`, 'error');
            window.logFormSubmission(`📍 Error stack: ${error.stack}`, 'error');
        }
        
        // Reset button if it got stuck
        const form = document.getElementById('contact-form');
        const submitBtn = form?.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.textContent = 'Send Message';
            submitBtn.disabled = false;
        }
        
        alert('An unexpected error occurred. Please try again or contact support.');
    }
}

function showSuccessMessage(message) {
    const form = document.getElementById('contact-form');
    
    // Create success message
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <div style="background: #d4edda; color: #155724; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border: 1px solid #c3e6cb;">
            <strong>Thank you!</strong> ${message || 'Your message has been sent successfully. We\'ll get back to you within 24 hours.'}
        </div>
    `;
    
    form.parentNode.insertBefore(successDiv, form);
    
    // Remove success message after 5 seconds
    setTimeout(() => {
        successDiv.remove();
    }, 5000);
    
    // Scroll to success message
    successDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showErrorMessage(message) {
    const form = document.getElementById('contact-form');
    
    // Remove existing messages
    const existingMessages = form.parentNode.querySelectorAll('.success-message, .error-message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <div style="background: #f8d7da; color: #721c24; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border: 1px solid #f5c6cb;">
            <strong>❌ Error:</strong> ${message}
            <br><br>
            <p>Please try again, or contact us directly at <a href="mailto:hello@katalog.tech">hello@katalog.tech</a></p>
        </div>
    `;
    
    form.parentNode.insertBefore(errorDiv, form);
    
    // Remove error message after 10 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 10000);
    
    // Scroll to error message
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Search functionality (for product pages)
function initSearch() {
    const searchInput = document.getElementById('search-input');
    const productCards = document.querySelectorAll('.card');
    
    if (searchInput) {
        const debouncedSearch = debounce(performSearch, 300);
        searchInput.addEventListener('input', debouncedSearch);
    }

    function performSearch() {
        const searchTerm = searchInput.value.toLowerCase();
        
        productCards.forEach(card => {
            const title = card.querySelector('.card-title').textContent.toLowerCase();
            const description = card.querySelector('.card-description').textContent.toLowerCase();
            
            if (title.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = 'block';
                card.classList.add('fade-in', 'visible');
            } else {
                card.style.display = 'none';
            }
        });
    }
}

// Filter functionality (for product pages)
function initFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filter products
            productCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filter === 'all' || category === filter) {
                    card.style.display = 'block';
                    card.classList.add('fade-in', 'visible');
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

// Image lazy loading
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.getAttribute('data-src');
                img.removeAttribute('data-src');
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Initialize additional features on specific pages
function initPageSpecificFeatures() {
    const currentPage = window.location.pathname;
    
    if (currentPage.includes('products')) {
        initSearch();
        initFilters();
    }
    
    initLazyLoading();
}

// Call page-specific initialization
document.addEventListener('DOMContentLoaded', initPageSpecificFeatures);

// Handle browser back/forward navigation
window.addEventListener('popstate', function(e) {
    // Refresh page-specific features
    setTimeout(initPageSpecificFeatures, 100);
});

// Removed preloadImages function - images don't exist

// Hero Canvas Animation
function initHeroAnimation() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let animationId;
    
    // Set canvas size
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Particle system
    const particles = [];
    const connections = [];
    const maxParticles = 120;
    const connectionDistance = 150;
    
    // Particle class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.size = Math.random() * 3 + 2;
            this.opacity = Math.random() * 0.6 + 0.6;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            // Wrap around edges
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(20, 55, 151, ${this.opacity})`;
            ctx.fill();
        }
    }
    
    // Initialize particles
    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
    }
    
    // Draw connections between nearby particles
    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < connectionDistance) {
                    const opacity = (1 - distance / connectionDistance) * 0.7;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(20, 55, 151, ${opacity})`;
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }
            }
        }
    }
    
    // Animation loop
    function animate() {
        // Clear canvas completely for white background
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Update and draw particles
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        // Draw connections
        drawConnections();
        
        animationId = requestAnimationFrame(animate);
    }
    
    // Start animation
    animate();
    
    // Cleanup function
    return () => {
        if (animationId) {
            cancelAnimationFrame(animationId);
        }
    };
}

// Export utility functions for use in other scripts
window.KatalogJS = {
    validateField,
    showError,
    showSuccess,
    clearErrors,
    debounce,
    initHeroAnimation
};