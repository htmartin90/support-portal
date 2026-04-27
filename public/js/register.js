document.getElementById('registerForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const full_name = document.getElementById('full_name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const message = document.getElementById('message');

    // Clear previous message
    message.textContent = '';
    message.className = 'form-message';

    try {
        const response = await fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ full_name, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = 'Account created. Redirecting to login...';
            message.className = 'form-message success';

            document.getElementById('registerForm').reset();

            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1200);

        } else {
            message.textContent = data.error || 'Registration failed.';
            message.className = 'form-message error';
        }

    } catch (error) {
        console.error('Error:', error);
        message.textContent = 'Something went wrong.';
        message.className = 'form-message error';
    }
});