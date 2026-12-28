// Helpers used by more than one page

// Makes text safe to place inside HTML, so it is shown as text and never run as code
function escapeHtml(text) {
    const replacements = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    };

    return String(text ?? '').replace(/[&<>"']/g, function (character) {
        return replacements[character];
    });
}

// Sends the user to the login page if the server says they are not logged in
function redirectIfLoggedOut(response) {
    if (response.status === 401) {
        window.location.href = 'login.html';
        return true;
    }

    return false;
}
