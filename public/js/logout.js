// Handles logging out from any protected page
document.addEventListener('DOMContentLoaded', function () {
    const logoutLink = document.getElementById('logoutLink');

    if (!logoutLink) {
        return;
    }

    logoutLink.addEventListener('click', async function (e) {
        e.preventDefault();

        try {
            const response = await fetch('/api/logout', { method: 'POST' });

            if (!response.ok) {
                throw new Error('Logout failed');
            }

            window.location.href = 'login.html';
        } catch (error) {
            console.error('Error logging out:', error);
            alert('Could not log you out. Please try again.');
        }
    });
});