/* ===== GLACIOALERT – AUTH CLIENT JS ===== */
document.addEventListener('DOMContentLoaded', () => {
  // Theme init in case it hasn't run
  Theme.init();
  
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const errDiv = document.getElementById('error-message');

  const setError = (msg) => {
    if (!errDiv) return;
    errDiv.textContent = msg;
    errDiv.style.display = msg ? 'block' : 'none';
  };

  // Login Form Submission
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setError('');
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    Loader.show();
    try {
      const data = await API.post('/auth/login', { email, password });
      
      // Save details to localStorage
      localStorage.setItem('ga_token', data.token);
      localStorage.setItem('ga_role', data.user.role);
      localStorage.setItem('ga_user', data.user.name);
      localStorage.setItem('ga_email', data.user.email);

      Toast.success('Login Successful', `Welcome back, ${data.user.name}!`);
      
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1000);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Login failed. Please check your credentials.');
      Toast.error('Login Failed', err.message);
    } finally {
      Loader.hide();
    }
  });

  // Signup Form Submission
  signupForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setError('');

    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;

    if (!name || !email || !password) {
      setError('All fields are required.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    Loader.show();
    try {
      const data = await API.post('/auth/register', { name, email, password });
      
      // Store on success
      localStorage.setItem('ga_token', data.token);
      localStorage.setItem('ga_role', data.user.role);
      localStorage.setItem('ga_user', data.user.name);
      localStorage.setItem('ga_email', data.user.email);

      Toast.success('Account Created', `Welcome to GlacioAlert, ${data.user.name}!`);

      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1000);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Registration failed.');
      Toast.error('Registration Failed', err.message);
    } finally {
      Loader.hide();
    }
  });
});
