document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
  
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const message = document.getElementById('message');
  
    try {
      const response = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });
  
      console.log('Response status:', response.status);
  
      const data = await response.json();
      console.log('Response data:', data);
  
      if (response.ok) {
        localStorage.setItem('user', JSON.stringify(data));
        message.textContent = 'Login successful.';
        window.location.href = 'dashboard.html';
      } else {
        message.textContent = data.error;
      }
    } catch (error) {
      console.error('Error:', error);
      message.textContent = 'Something went wrong.';
    }
  });