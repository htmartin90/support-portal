const user = JSON.parse(localStorage.getItem('user'));

if(!user) {
    window.location.href = 'login.html';
}

document.getElementById('requestForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const subject = document.getElementById('subject').value;
    const category = document.getElementById('category').value;
    const description = document.getElementById('description').value;
    const message = document.getElementById('message');

    try {
        const response = await fetch('http://localhost:3000/api/requests', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: user.id,
                subject,
                category,
                description
            })
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = data.message;
            document.getElementById('requestForm').reset();
        } else {
            message.textContent = data.error;
        }
    } catch (error) {
        console.error('Error:', error);
        message.textContent = 'Something went wrong.';
    }
});