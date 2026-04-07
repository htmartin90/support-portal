const user = JSON.parse(localStorage.getItem('user'));
const requestDetail = document.getElementById('requestDetail');

if(!user) {
    window.location.href = 'login.html';
} else {
    loadRequestDetail();
}

async function loadRequestDetail() {
    const params = new URLSearchParams(window.location.search);
    const requestId = params.get('id');

    if (!requestId) {
        requestDetail.textContent = 'No request ID provided';
        return;
    }

    try {
        const response = await fetch(`http://localhost:3000/api/request/${requestId}`);

        if (!response.ok) {
            requestDetail.textContent = 'Failed to load request details.';
            return;
        }

        const request = await response.json();

        requestDetail.innerHTML = `
            <div class="request-card">
                <h2>${request.subject}</h2>
                <p><strong>Category:</strong>${request.category}</p>
                <p><strong>Status:</strong>${request.status}</p>
                <p><strong>Description:</strong></p>
                <p>${request.description}</p>
                <p><strong>Submitted:</strong>${new Date(request.created_at).toLocaleString()}</p>
                <p><strong>Last Updated:</strong>${new Date(request.updated_at).toLocaleString()}</p>
            </div>
        `;
    } catch (error) {
        console.error('Error loading request detail:', error);
        requestDetail.textContent = 'Something went wrong.';
    }
}
