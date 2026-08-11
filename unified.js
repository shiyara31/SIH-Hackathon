// Unified Dashboard Logic - ResQLink

document.addEventListener('DOMContentLoaded', () => {
    let currentTab = 'all';
    let searchQuery = '';

    const feedContainer = document.getElementById('unified-feed');
    const searchInput = document.getElementById('search-input');
    const tabButtons = document.querySelectorAll('.tab-btn');

    const totalCountEl = document.getElementById('total-count');
    const pendingCountEl = document.getElementById('pending-count');
    const completedCountEl = document.getElementById('completed-count');

    function render() {
        const requests = window.resqlinkStore.getRequests();

        // Calculate global stats
        const total = requests.length;
        const pending = requests.filter(r => r.status !== 'Completed').length;
        const completed = requests.filter(r => r.status === 'Completed').length;

        totalCountEl.textContent = total;
        pendingCountEl.textContent = pending;
        completedCountEl.textContent = completed;

        // Filter by tab
        let filtered = requests;
        if (currentTab !== 'all') {
            filtered = filtered.filter(r => r.channel.toLowerCase() === currentTab.toLowerCase());
        }

        // Filter by search query
        if (searchQuery.trim() !== '') {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(r => 
                (r.name && r.name.toLowerCase().includes(query)) ||
                (r.location && r.location.toLowerCase().includes(query)) ||
                (r.message && r.message.toLowerCase().includes(query)) ||
                (r.type && r.type.toLowerCase().includes(query)) ||
                (r.channel && r.channel.toLowerCase().includes(query))
            );
        }

        // Empty state render
        if (filtered.length === 0) {
            feedContainer.innerHTML = `
                <div class="empty-state">
                    <p>No matching requests found.</p>
                </div>
            `;
            return;
        }

        // Render card list
        feedContainer.innerHTML = filtered.map(req => {
            const isCompleted = req.status === 'Completed';
            const channelBadgeClass = `badge-${req.channel}`;
            const statusBadgeClass = isCompleted ? 'badge-completed' : 'badge-pending';
            const typeClass = (req.type || 'GENERAL').toLowerCase();
            
            return `
                <div class="request-card" id="card-${req.id}">
                    <div class="request-info">
                        <div class="request-header">
                            <span class="badge ${channelBadgeClass}">${req.channel.toUpperCase()}</span>
                            <span class="badge ${statusBadgeClass}">${req.status}</span>
                            <span class="request-title">${escapeHtml(req.name || 'Emergency Signal')}</span>
                        </div>
                        <div class="request-message">${escapeHtml(req.message)}</div>
                        <div class="request-meta">
                            <span>📍 <strong>Location:</strong> ${escapeHtml(req.location)}</span>
                            <span>🏷️ <strong>Type:</strong> <span class="badge tag-${typeClass}">${escapeHtml(req.type)}</span></span>
                            <span>⏱️ <strong>Time:</strong> ${escapeHtml(req.timestamp)}</span>
                        </div>
                    </div>
                    <div class="request-actions">
                        ${isCompleted ? 
                            `<button class="action-btn btn-reopen" onclick="toggleStatus('${req.id}', 'Pending')">Reopen</button>` :
                            `<button class="action-btn btn-resolve" onclick="toggleStatus('${req.id}', 'Completed')">Resolve</button>`
                        }
                        <button class="action-btn btn-delete" onclick="deleteReq('${req.id}')" title="Delete request">✕</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Helper HTML escaper
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>"']/g, function(m) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            }[m];
        });
    }

    // Event Listeners
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTab = btn.getAttribute('data-tab');
            render();
        });
    });

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
    });

    // Global toggle status helper
    window.toggleStatus = (id, newStatus) => {
        window.resqlinkStore.updateStatus(id, newStatus);
    };

    // Global delete helper
    window.deleteReq = (id) => {
        window.resqlinkStore.deleteRequest(id);
    };

    // Listen to store & storage sync
    window.addEventListener('resqlink_data_updated', render);
    window.addEventListener('storage', (e) => {
        if (e.key === 'resqlink_requests') {
            render();
        }
    });

    // Initial render
    render();
});
