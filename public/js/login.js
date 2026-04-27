document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
  
    localStorage.clear(); // clears any previous user
  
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
          localStorage.setItem('userId', data.id);
          localStorage.setItem('userName', data.full_name);
  
          message.textContent = 'Logging in...';
          message.className = "form-message success";
  
          setTimeout(() => {
              window.location.href = 'dashboard.html';
          }, 500);
        } else {
          message.textContent = data.error;
          message.className = "form-message error";
        }
  
    } catch (error) {
        console.error('Error:', error);
        message.textContent = 'Something went wrong.';
        message.className = "form-message error";
    }
  });