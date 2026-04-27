// Runs when the dashboard page loads
document.addEventListener('DOMContentLoaded', function () {
    const userId = localStorage.getItem('userId');

    // If no user is logged in, send them back to login
    if (!userId) {
        window.location.href = 'login.html';
        return;
    }

    loadDashboardRequests(userId);
});

// Gets the logged-in user's requests from the backend
async function loadDashboardRequests(userId) {
    const requestList = document.getElementById('requestList');

    try {
        const response = await fetch(`http://localhost:3000/api/requests/${userId}`);

        const requests = await response.json();

        if (response.ok) {
            updateStatusCards(requests);
            displayRecentRequests(requests);
        } else {
            requestList.innerHTML = `<p class="error-message">${requests.error || 'Could not load requests.'}</p>`;
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        requestList.innerHTML = `<p class="error-message">Something went wrong while loading your requests.</p>`;
    }
}

// Updates the number cards at the top of the dashboard
function updateStatusCards(requests) {
    const totalRequests = requests.length;

    const pendingRequests = requests.filter(function (request) {
        return request.status === 'Pending';
    }).length;

    const inProgressRequests = requests.filter(function (request) {
        return request.status === 'In Progress';
    }).length;

    const resolvedRequests = requests.filter(function (request) {
        return request.status === 'Resolved';
    }).length;

    document.getElementById('totalRequests').textContent = totalRequests;
    document.getElementById('pendingRequests').textContent = pendingRequests;
    document.getElementById('inProgressRequests').textContent = inProgressRequests;
    document.getElementById('resolvedRequests').textContent = resolvedRequests;
}

// Displays only the most recent requests on the dashboard
function displayRecentRequests(requests) {
    const requestList = document.getElementById('requestList');

    requestList.innerHTML = '';

    if (requests.length === 0) {
        requestList.innerHTML = '<p class="empty-message">You have not submitted any support requests yet.</p>';
        return;
    }

    const recentRequests = requests.slice(0, 3);

    recentRequests.forEach(function (request) {
        const requestCard = document.createElement('article');
        requestCard.classList.add('request-card');

        requestCard.innerHTML = `
            <div>
                <h3>${request.subject}</h3>
                <p>Submitted on ${formatDate(request.created_at)}</p>
            </div>
            
            <div class="request-actions">
                <span class="status ${getStatusClass(request.status)}">${request.status}</span>
                <a href="request-detail.html?id=${request.id}" class="details-link">View Details</a>
            </div>
        `;

        requestList.appendChild(requestCard);
    });
}

// Changes database status text into a CSS class name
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

// Formats the date so it looks cleaner on the dashboard
function formatDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
}