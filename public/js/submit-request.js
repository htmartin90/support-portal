// Runs when the submit request page loads
document.addEventListener('DOMContentLoaded', function () {
    const userId = localStorage.getItem('userId');

    if (!userId) {
        window.location.href = 'login.html';
        return;
    }

    setupRequestForm(userId);
});

// Handles the request form submission
function setupRequestForm(userId) {
    document.getElementById('requestForm').addEventListener('submit', async function (e) {
        e.preventDefault();

        const subject = document.getElementById('subject').value.trim();
        const category = document.getElementById('category').value;
        const description = document.getElementById('description').value.trim();
        const message = document.getElementById('message');

        // Reset message state
        message.textContent = '';
        message.className = 'form-message';

        try {
            const response = await fetch('http://localhost:3000/api/requests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    user_id: userId,
                    subject,
                    category,
                    description
                })
            });

            const data = await response.json();

            if (response.ok) {
                message.textContent = 'Request submitted successfully. Redirecting to dashboard...';
                message.className = 'form-message success';

                document.getElementById('requestForm').reset();

                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                message.textContent = data.error || 'Failed to submit request.';
                message.className = 'form-message error';
            }

        } catch (error) {
            console.error('Error:', error);
            message.textContent = 'Something went wrong.';
            message.className = 'form-message error';
        }
    });
}