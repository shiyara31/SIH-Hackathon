// Beacon Portal Logic - ResQLink

document.addEventListener('DOMContentLoaded', () => {
    const sendBtn = document.getElementById('send-beacon-btn');
    const nameInput = document.getElementById('beacon-name');
    const categoryInput = document.getElementById('beacon-category');
    const locationInput = document.getElementById('beacon-location');
    const notesInput = document.getElementById('beacon-notes');
    const signalsList = document.getElementById('beacon-signals-list');

    sendBtn.addEventListener('click', () => {
        const name = nameInput.value.trim() || 'Beacon Signal';
        const type = categoryInput.value;
        const loc = locationInput.value.trim() || 'Shelter Alpha';
        const notes = notesInput.value.trim() || `EMERGENCY BEACON SIGNAL - TYPE ${type}`;

        window.resqlinkStore.addRequest({
            channel: 'beacon',
            name: name,
            type: type,
            message: notes,
            location: loc,
            priority: 'High'
        });

        nameInput.value = '';
        locationInput.value = '';
        notesInput.value = '';

        renderBeaconFeed();
    });

    function renderBeaconFeed() {
        const requests = window.resqlinkStore.getRequests();
        const beaconRequests = requests.filter(r => r.channel === 'beacon');

        if (beaconRequests.length === 0) {
            signalsList.innerHTML = `
                <div class="empty-state">
                    <p>No active beacon signals detected.</p>
                </div>
            `;
            return;
        }

        signalsList.innerHTML = beaconRequests.map(req => {
            const isCompleted = req.status === 'Completed';

            return `
                <div class="beacon-item-card">
                    <div>
                        <div class="beacon-item-title">📡 ${escapeHtml(req.name)}</div>
                        <div class="beacon-item-msg">${escapeHtml(req.message)}</div>
                        <div class="beacon-item-meta">
                            <span>📍 ${escapeHtml(req.location)}</span> | 
                            <span>⏱️ ${escapeHtml(req.timestamp)}</span>
                        </div>
                    </div>
                    <div>
                        <span class="badge ${isCompleted ? 'badge-completed' : 'badge-beacon'}">${req.status}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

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

    window.addEventListener('resqlink_data_updated', renderBeaconFeed);
    window.addEventListener('storage', (e) => {
        if (e.key === 'resqlink_requests') renderBeaconFeed();
    });

    renderBeaconFeed();
});
