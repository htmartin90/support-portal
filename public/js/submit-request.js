// Runs when the submit request page loads
document.addEventListener('DOMContentLoaded', async function () {
    setupRequestForm();

    // Send logged-out visitors to the login page before they fill in the form
    try {
        redirectIfLoggedOut(await fetch('/api/session'));
    } catch (error) {
        console.error('Error checking login:', error);
    }
});

// Handles the request form submission
function setupRequestForm() {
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
            const response = await fetch('/api/requests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    subject,
                    category,
                    description
                })
            });

            if (redirectIfLoggedOut(response)) {
                return;
            }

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