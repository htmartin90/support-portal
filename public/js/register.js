document.getElementById('registerForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const full_name = document.getElementById('full_name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const message = document.getElementById('message');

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
            message.textContent = data.message
            document.getElementById('registerForm').reset();
        } else {
            message.textContent = data.error;
        }
    } catch (error) {
        console.error('Error:', error);
        message.textContent = 'Something went wrong.';
    }
});