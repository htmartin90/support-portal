// Runs when the request detail page loads
document.addEventListener('DOMContentLoaded', function () {
    const userId = localStorage.getItem('userId');

    if (!userId) {
        window.location.href = 'login.html';
        return;
    }

    loadRequestDetail();
});

// Gets one request based on the ID in the URL
async function loadRequestDetail() {
    const requestDetail = document.getElementById('requestDetail');
    const params = new URLSearchParams(window.location.search);
    const requestId = params.get('id');

    if (!requestId) {
        requestDetail.innerHTML = '<p class="error-message">No request ID provided.</p>';
        return;
    }

    try {
        const response = await fetch(`http://localhost:3000/api/request/${requestId}`);
        const request = await response.json();

        if (!response.ok) {
            requestDetail.innerHTML = '<p class="error-message">Failed to load request details.</p>';
            return;
        }

        requestDetail.innerHTML = `
            <article class="detail-card">

                <div class="detail-header">
                    <div>
                        <h2>${request.subject}</h2>
                        <p class="detail-subtext">Submitted on ${formatDate(request.created_at)}</p>
                    </div>

                    <span class="status ${getStatusClass(request.status)}">${request.status}</span>
                </div>

                <div class="request-details">
                    <div>
                        <p class="detail-label">Category</p>
                        <p class="detail-value">${request.category}</p>
                    </div>

                    <div>
                        <p class="detail-label">Last Updated</p>
                        <p class="detail-value">${formatDate(request.updated_at)}</p>
                    </div>
                </div>

                <div class="detail-description">
                    <h3>Description</h3>
                    <p>${request.description}</p>
                </div>

            </article>
            `;

    } catch (error) {
        console.error('Error loading request detail:', error);
        requestDetail.innerHTML = '<p class="error-message">Something went wrong while loading this request.</p>';
    }
}

// Matches request status to the correct CSS class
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

// Formats database dates for display
function formatDate(dateString) {
    if (!dateString) {
        return 'Not available';
    }

    const date = new Date(dateString);

    return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
}