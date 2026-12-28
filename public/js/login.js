document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
  
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const message = document.getElementById('message');
  
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
  
        const data = await response.json();
  
        if (response.ok) {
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