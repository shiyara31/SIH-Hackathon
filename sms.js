// SMS Disaster Coordination Logic - ResQLink

document.addEventListener('DOMContentLoaded', () => {
    const sendBtn = document.getElementById('send-sms-btn');
    const messageInput = document.getElementById('sms-message');
    const locationInput = document.getElementById('sms-location');
    const pendingCounter = document.getElementById('sms-pending-counter');
    const smsFeed = document.getElementById('sms-feed');
    const copyTollFreeBtn = document.getElementById('btn-copy-tollfree');

    if (copyTollFreeBtn) {
        copyTollFreeBtn.addEventListener('click', () => {
            const tollFreeNum = '1800-112-0112';
            navigator.clipboard.writeText(tollFreeNum).then(() => {
                const originalText = copyTollFreeBtn.innerHTML;
                copyTollFreeBtn.innerHTML = '<span>✓ Copied!</span>';
                copyTollFreeBtn.style.borderColor = '#10b981';
                copyTollFreeBtn.style.color = '#10b981';
                setTimeout(() => {
                    copyTollFreeBtn.innerHTML = originalText;
                    copyTollFreeBtn.style.borderColor = '';
                    copyTollFreeBtn.style.color = '';
                }, 2000);
            }).catch(err => {
                alert('Toll-Free Helpline Number: ' + tollFreeNum);
            });
        });
    }

    const kwPills = document.querySelectorAll('.kw-pill');

    // Leaflet map instance & markers layer
    let map = null;
    let markersLayer = null;

    function initMap() {
        const mapContainer = document.getElementById('relief-map');
        if (!mapContainer || map) return;

        // Center near Bangalore / disaster zone coordinates
        map = L.map('relief-map').setView([12.965, 77.68], 11);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        markersLayer = L.layerGroup().addTo(map);
    }

    function updateMapMarkers(requests) {
        if (!map || !markersLayer) return;
        markersLayer.clearLayers();

        requests.forEach(req => {
            if (req.lat && req.lng) {
                const typeKey = (req.type || 'GENERAL').toLowerCase();
                let color = '#64748b';
                if (typeKey.includes('medic')) color = '#ef4444';
                else if (typeKey.includes('food')) color = '#f59e0b';
                else if (typeKey.includes('flood')) color = '#06b6d4';
                else if (typeKey.includes('rescue')) color = '#a855f7';

                if (req.status === 'Completed') color = '#10b981';

                const circle = L.circleMarker([req.lat, req.lng], {
                    radius: 9,
                    fillColor: color,
                    color: '#ffffff',
                    weight: 2,
                    opacity: 1,
                    fillOpacity: 0.95
                });

                circle.bindPopup(`
                    <div style="font-family: 'Outfit', sans-serif;">
                        <strong style="color: #0f172a; font-size: 0.95rem;">${escapeHtml(req.type || 'EMERGENCY')}</strong><br/>
                        <span style="color: #334155;">"${escapeHtml(req.message)}"</span><br/>
                        <small style="color: #64748b;">📍 ${escapeHtml(req.location)}</small><br/>
                        <small style="color: #2563eb;">🛡️ ${escapeHtml(req.assignedTo || 'Local Volunteers')}</small>
                    </div>
                `);

                markersLayer.addLayer(circle);
            }
        });
    }

    // Keyword click handlers
    kwPills.forEach(pill => {
        pill.addEventListener('click', () => {
            const kw = pill.getAttribute('data-kw');
            if (messageInput.value.trim() === '') {
                messageInput.value = `HELP ${kw} `;
            } else {
                messageInput.value += ` ${kw}`;
            }
            messageInput.focus();
        });
    });

    // Send SMS handler
    sendBtn.addEventListener('click', () => {
        const msg = messageInput.value.trim();
        const loc = locationInput.value.trim() || 'mangr';

        if (!msg) {
            alert('Please enter an SMS emergency message.');
            return;
        }

        window.resqlinkStore.addRequest({
            channel: 'sms',
            name: 'Citizen SOS',
            message: msg,
            location: loc,
            type: window.resqlinkStore.detectType(msg),
            status: 'Assigned',
            assignedTo: 'Local Volunteers',
            priority: 'High'
        });

        messageInput.value = '';
        locationInput.value = '';
        renderSMSFeed();
    });

    function renderSMSFeed() {
        const requests = window.resqlinkStore.getRequests();
        const smsRequests = requests.filter(r => r.channel === 'sms');
        const pendingCount = smsRequests.filter(r => r.status !== 'Completed').length;

        pendingCounter.textContent = `${pendingCount} Pending`;

        if (smsRequests.length === 0) {
            smsFeed.innerHTML = `
                <div class="dark-empty-state">
                    <p>No active requests. Waiting for incoming SMS...</p>
                </div>
            `;
        } else {
            smsFeed.innerHTML = smsRequests.map(req => {
                const isCompleted = req.status === 'Completed';
                const timestampStr = req.timestamp || new Date().toLocaleString();
                const assignedTeam = req.assignedTo || 'Local Volunteers';
                const category = (req.type || 'GENERAL').toUpperCase();
                const typeClass = category.toLowerCase();
                const statusLabel = isCompleted ? 'Completed' : (req.status || 'Assigned');

                return `
                    <div class="sms-card-item card-border-${typeClass}">
                        <div class="sms-card-top">
                            <span class="category-tag tag-${typeClass}">${escapeHtml(category)}</span>
                            <span class="sms-timestamp">${escapeHtml(timestampStr)}</span>
                        </div>
                        
                        <div class="sms-quoted-msg">"${escapeHtml(req.message)}"</div>
                        
                        <div class="sms-details-row">
                            <span class="assigned-label">🛡️ Assigned: <strong>${escapeHtml(assignedTeam)}</strong></span>
                            <span class="location-label">📍 Location: <span class="loc-name">${escapeHtml(req.location)}</span></span>
                        </div>

                        <div class="sms-actions-row">
                            <span class="status-badge-${isCompleted ? 'completed' : 'assigned'}">${escapeHtml(statusLabel)}</span>
                            ${isCompleted ? 
                                `<button class="btn-reopen-outlined" onclick="window.resqlinkStore.updateStatus('${req.id}', 'Assigned')">Reopen Request</button>` :
                                `<button class="btn-mark-completed" onclick="window.resqlinkStore.updateStatus('${req.id}', 'Completed')">Mark as Completed</button>`
                            }
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Update map markers
        updateMapMarkers(requests);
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

    // Initialize map
    initMap();

    window.addEventListener('resqlink_data_updated', renderSMSFeed);
    window.addEventListener('storage', (e) => {
        if (e.key === 'resqlink_requests') renderSMSFeed();
    });

    renderSMSFeed();
});
