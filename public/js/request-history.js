// Runs when the request history page loads
document.addEventListener('DOMContentLoaded', function () {
    const userId = localStorage.getItem('userId');

    if (!userId) {
        window.location.href = 'login.html';
        return;
    }

    loadRequests(userId);
});

// Gets all requests for the logged-in user
async function loadRequests(userId) {
    const requestList = document.getElementById('requestList');

    try {
        const response = await fetch(`/api/requests/${userId}`);
        const requests = await response.json();

        if (!response.ok) {
            requestList.innerHTML = '<p class="error-message">Failed to load requests.</p>';
            return;
        }

        if (requests.length === 0) {
            requestList.innerHTML = '<p class="empty-message">No requests submitted yet.</p>';
            return;
        }

        requestList.innerHTML = '';

        requests.forEach(function (request) {
            const requestCard = document.createElement('article');
            requestCard.classList.add('request-card');

            requestCard.innerHTML = `
                <div>
                    <h3>${request.subject}</h3>
                    <p>${request.category} • Submitted on ${formatDate(request.created_at)}</p>
                </div>

                <div class="request-actions">
                    <span class="status ${getStatusClass(request.status)}">${request.status}</span>
                    <a href="request-detail.html?id=${request.id}" class="details-link">View Details</a>
                </div>
            `;

            requestList.appendChild(requestCard);
        });

    } catch (error) {
        console.error('Error loading requests:', error);
        requestList.innerHTML = '<p class="error-message">Something went wrong while loading requests.</p>';
    }
}

// Changes status text into the correct CSS class
function getStatusClass(status) {
    if (status === 'Pending') {
        return 'pending';
    }

    if (status === 'In Progress') {
        return 'progress';
    }

    if (status === 'Resolved') {
        return 'resolved';
    }

    return 'pending';
}

// Formats database date for display
function formatDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
}