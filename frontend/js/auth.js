/* ==========================================================================
   MINI SOCIAL MEDIA PLATFORM - AUTHENTICATION JS (LOGIN & REGISTER)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const token = getToken();

  // If already authenticated and visiting login or register, auto-redirect to home
  if (token && (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('register.html') || window.location.pathname === '/')) {
    window.location.href = 'home.html';
    return;
  }

  // Handle Login Form Submission
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();
      const loginBtn = document.getElementById('loginBtn');

      if (!email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
      }

      try {
        loginBtn.disabled = true;
        loginBtn.innerHTML = `<span>Signing in...</span>`;

        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });

        if (data.success) {
          setToken(data.token);
          setStoredUser(data.user);
          showToast('Welcome back!', 'success');
          setTimeout(() => {
            window.location.href = 'home.html';
          }, 500);
        }
      } catch (error) {
        showToast(error.message || 'Failed to login', 'error');
        loginBtn.disabled = false;
        loginBtn.innerHTML = `<span>Sign In</span>`;
      }
    });
  }

  // Handle Registration Form Submission
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const username = document.getElementById('regUsername').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value.trim();
      const bio = document.getElementById('regBio').value.trim();
      const profileImage = document.getElementById('regProfileImage').value.trim();
      const registerBtn = document.getElementById('registerBtn');

      if (!username || !email || !password) {
        showToast('Please fill in required fields', 'error');
        return;
      }

      if (username.length < 3) {
        showToast('Username must be at least 3 characters', 'error');
        return;
      }

      if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
      }

      try {
        registerBtn.disabled = true;
        registerBtn.innerHTML = `<span>Creating Account...</span>`;

        const data = await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ username, email, password, bio, profileImage }),
        });

        if (data.success) {
          setToken(data.token);
          setStoredUser(data.user);
          showToast('Account created successfully!', 'success');
          setTimeout(() => {
            window.location.href = 'home.html';
          }, 500);
        }
      } catch (error) {
        showToast(error.message || 'Registration failed', 'error');
        registerBtn.disabled = false;
        registerBtn.innerHTML = `<span>Create Account</span>`;
      }
    });
  }
});

// Logout Helper Function
const logout = async () => {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch (e) {
    // Ignore error on logout
  } finally {
    removeToken();
    removeStoredUser();
    showToast('Logged out', 'info');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 400);
  }
};
