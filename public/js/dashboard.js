const user = JSON.parse(localStorage.getItem('user'));
const welcomeMessage = document.getElementById('welcomeMessage');
const logoutBtn = document.getElementById('logoutBtn');

if (!user) {
    window.location.href= 'login.html';
} else {
    welcomeMessage.textContent = `Welcome, ${user.full_name}`;
}

logoutBtn.addEventListener('click', function() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
});

