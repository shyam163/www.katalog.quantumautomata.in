// Enhanced form submission with comprehensive error handling and debugging
function submitForm() {
    const form = document.getElementById('contact-form');
    const submitBtn = form.querySelector('.btn-primary');
    const originalText = submitBtn.textContent;
    
    console.log('DEBUG: Form submission started');
    
    // Show loading state
    submitBtn.innerHTML = '<span class="loading"></span> Sending...';
    submitBtn.disabled = true;

    // Gather form data
    const formData = {
        name: form.querySelector('#name').value,
        email: form.querySelector('#email').value,
        phone: form.querySelector('#phone').value,
        company: form.querySelector('#company').value,
        service: form.querySelector('#service').value,
        budget: form.querySelector('#budget').value,
        timeline: form.querySelector('#timeline').value,
        subject: form.querySelector('#subject').value,
        message: form.querySelector('#message').value
    };
    
    console.log('DEBUG: Form data collected:', formData);
    
    // Multiple backend URLs to try
    const backendUrls = [
        'http://10.0.0.31:5002/contact',
        'http://127.0.0.1:5002/contact',
        'http://localhost:5002/contact'
    ];
    
    async function trySubmission(url, attempt = 0) {
        console.log(`DEBUG: Attempting submission to ${url} (attempt ${attempt + 1})`);
        
        try {
            // Create AbortController for timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            console.log(`DEBUG: Response status: ${response.status}`);
            console.log(`DEBUG: Response headers:`, [...response.headers.entries()]);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('DEBUG: Response data:', data);
            
            // Reset button
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            if (data.success) {
                console.log('DEBUG: Success response received');
                showSuccessMessage(data.message);
                
                // Reset form
                form.reset();
                
                // Clear field states
                const inputs = form.querySelectorAll('input, textarea, select');
                inputs.forEach(input => {
                    input.classList.remove('success', 'error');
                });
                
                return true;
            } else {
                console.log('DEBUG: Error in response:', data.error);
                showErrorMessage(data.error || 'Unknown error occurred');
                return false;
            }
            
        } catch (error) {
            console.error(`DEBUG: Error with ${url}:`, error);
            
            if (error.name === 'AbortError') {
                console.log('DEBUG: Request timed out');
                throw new Error('Request timed out after 15 seconds');
            } else if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
                console.log('DEBUG: Network error or CORS issue');
                throw new Error('Network error - unable to connect to server');
            } else {
                throw error;
            }
        }
    }
    
    // Try each URL in sequence
    async function attemptAllUrls() {
        for (let i = 0; i < backendUrls.length; i++) {
            try {
                const success = await trySubmission(backendUrls[i], i);
                if (success) {
                    return; // Success, exit
                }
            } catch (error) {
                console.log(`DEBUG: URL ${backendUrls[i]} failed:`, error.message);
                
                // If this was the last URL, show error
                if (i === backendUrls.length - 1) {
                    // Reset button
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    
                    showErrorMessage(`Failed to submit form: ${error.message}. Please check that the backend server is running on port 5002.`);
                }
            }
        }
    }
    
    // Start the submission process
    attemptAllUrls();
}

function showSuccessMessage(message) {
    const form = document.getElementById('contact-form');
    
    // Remove existing messages
    const existingMessages = form.parentNode.querySelectorAll('.success-message, .error-message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create success message
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <div style="background: #d4edda; color: #155724; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border: 1px solid #c3e6cb;">
            <strong> Success!</strong> ${message || 'Your message has been sent successfully. We\'ll get back to you within 24 hours.'}
        </div>
    `;
    
    form.parentNode.insertBefore(successDiv, form);
    
    // Remove success message after 8 seconds
    setTimeout(() => {
        successDiv.remove();
    }, 8000);
    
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
            <strong>L Error:</strong> ${message}
            <br><br>
            <details style="margin-top: 10px;">
                <summary style="cursor: pointer; font-weight: bold;">Debugging Information</summary>
                <div style="margin-top: 10px; font-family: monospace; font-size: 0.9em;">
                    <strong>Timestamp:</strong> ${new Date().toISOString()}<br>
                    <strong>User Agent:</strong> ${navigator.userAgent}<br>
                    <strong>URL:</strong> ${window.location.href}<br>
                    <strong>Backend URLs tried:</strong><br>
                    " http://10.0.0.31:5002/contact<br>
                    " http://127.0.0.1:5002/contact<br>
                    " http://localhost:5002/contact<br>
                    <br>
                    <strong>Troubleshooting:</strong><br>
                    1. Check browser console (F12) for more details<br>
                    2. Ensure backend server is running on port 5002<br>
                    3. Try accessing http://10.0.0.31:5002/health directly<br>
                </div>
            </details>
        </div>
    `;
    
    form.parentNode.insertBefore(errorDiv, form);
    
    // Remove error message after 15 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 15000);
    
    // Scroll to error message
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
}