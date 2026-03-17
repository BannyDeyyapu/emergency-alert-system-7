import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();

  // If already logged in, redirect to admin
  if (sessionStorage.getItem('staffLoggedIn') === 'true') {
    window.location.href = '/admin.html';
    return;
  }

  const loginForm = document.getElementById('login-form');
  const errorMsg = document.getElementById('error-msg');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(loginForm);
    const username = formData.get('username');
    const password = formData.get('password');

    // Hardcoded check
    if (username === 'Banny' && password === 'Banny@8688') {
      // Success
      sessionStorage.setItem('staffLoggedIn', 'true');
      window.location.href = '/admin.html';
    } else {
      // Error
      errorMsg.classList.add('active');
      loginForm.reset();
      
      // Remove error after 3 seconds
      setTimeout(() => {
        errorMsg.classList.remove('active');
      }, 3000);
    }
  });
});
