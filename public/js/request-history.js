const user = JSON.parse(localStorage.getItem('user'));
const requestList = document.getElementById('requestList');

if(!user) {
    window.location.href= 'login.html';
} else {
    loadRequests();
}

async function loadRequests() {
    try {
        const response = await fetch(`http://localhost:3000/api/requests/${user.id}`);
        const requests = await response.json();

        if (!response.ok) {
            requestList.textContent = 'Failed to load requests';
            return;
        }
        
        if (requests.length === 0) {
            requestList.innerHTML = '<p>No requests submitted yet.</p>';
            return;
        }

        let html = '';

        requests.forEach((request) => {
            html += `
              <div class="request-card">
                <h3>
                  <a href="request-detail.html?id=${request.id}">${request.subject}</a>
                </h3>
                <p><strong>Category:</strong> ${request.category}</p>
                <p><strong>Status:</strong> ${request.status}</p>
                <p><strong>Submitted:</strong> ${new Date(request.created_at).toLocaleString()}</p>
              </div>
              <hr>
            `;
          });
        requestList.innerHTML = html;
    } catch (error) {
        console.error('Error loading requests:', error);
        requestList.textContent = 'Something went wrong.';
    }
}