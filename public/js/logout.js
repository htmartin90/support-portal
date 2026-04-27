// Handles logging out from any protected page
document.addEventListener('DOMContentLoaded', function () {
    const logoutLink = document.getElementById('logoutLink');

    if (!logoutLink) {
        return;
    }

    logoutLink.addEventListener('click', function (e) {
        e.preventDefault();

        localStorage.removeItem('userId');
        localStorage.removeItem('userName');

        window.location.href = 'login.html';
    });
});