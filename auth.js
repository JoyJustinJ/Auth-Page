// Authentication handler
document.addEventListener('DOMContentLoaded', () => {
    const authWrapper = document.querySelector('.auth-wrapper');
    const loginForm = document.querySelector('.credentials-panel.signin form');
    const registerForm = document.querySelector('.credentials-panel.signup form');

    // Get form inputs
    const loginUsername = loginForm.querySelector('input[type="text"]');
    const loginPassword = loginForm.querySelector('input[type="password"]');

    const registerUsername = registerForm.querySelector('input[type="text"]');
    const registerEmail = registerForm.querySelector('input[type="email"]');
    const registerPassword = registerForm.querySelector('input[type="password"]');

    // Create message container
    const createMessageElement = () => {
        let messageEl = document.querySelector('.auth-message');
        if (!messageEl) {
            messageEl = document.createElement('div');
            messageEl.className = 'auth-message';
            authWrapper.insertBefore(messageEl, authWrapper.firstChild);
        }
        return messageEl;
    };

    // Show message
    const showMessage = (message, type = 'error') => {
        const messageEl = createMessageElement();
        messageEl.textContent = message;
        messageEl.className = `auth-message ${type}`;
        messageEl.style.display = 'block';

        setTimeout(() => {
            messageEl.style.display = 'none';
        }, 5000);
    };

    // Handle login
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = loginUsername.value.trim();
        const password = loginPassword.value;

        if (!username || !password) {
            showMessage('Please fill in all fields', 'error');
            return;
        }

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (data.success) {
                showMessage('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1500);
            } else {
                showMessage(data.message, 'error');
            }
        } catch (error) {
            showMessage('Connection error. Please try again.', 'error');
            console.error('Login error:', error);
        }
    });

    // Handle registration
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = registerUsername.value.trim();
        const email = registerEmail.value.trim();
        const password = registerPassword.value;

        if (!username || !email || !password) {
            showMessage('Please fill in all fields', 'error');
            return;
        }

        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();

            if (data.success) {
                showMessage('Registration successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = '/dashboard.html';
                }, 1500);
            } else {
                showMessage(data.message, 'error');
            }
        } catch (error) {
            showMessage('Connection error. Please try again.', 'error');
            console.error('Registration error:', error);
        }
    });

    // Check if user is already logged in
    checkSession();
});

// Check session on page load
async function checkSession() {
    try {
        const response = await fetch('/api/check-session');
        const data = await response.json();

        if (data.loggedIn) {
            // Redirect to dashboard if already logged in
            window.location.href = '/dashboard.html';
        }
    } catch (error) {
        console.error('Session check error:', error);
    }
}
