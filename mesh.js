// Mesh Simulator Logic - ResQLink

document.addEventListener('DOMContentLoaded', () => {
    const sendBtn = document.getElementById('send-mesh-btn');
    const messageInput = document.getElementById('mesh-message');
    const locationInput = document.getElementById('mesh-location');
    const statusPill = document.getElementById('mesh-status');
    const terminal = document.getElementById('terminal-log');
    const requestsList = document.getElementById('mesh-requests-list');

    // Nodes and Arrows
    const nodeCitizen = document.getElementById('node-citizen');
    const nodeA = document.getElementById('node-a');
    const nodeB = document.getElementById('node-b');
    const nodeResponder = document.getElementById('node-responder');

    const arrow1 = document.getElementById('arrow-1');
    const arrow2 = document.getElementById('arrow-2');
    const arrow3 = document.getElementById('arrow-3');

    let isTransmitting = false;

    function addLog(msg, type = 'dim') {
        const line = document.createElement('div');
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        line.className = `log-line text-${type}`;
        line.innerHTML = `<span class="text-time">[${time}]</span> ${escapeHtml(msg)}`;
        terminal.appendChild(line);
        terminal.scrollTop = terminal.scrollHeight;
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

    function clearNodeHighlights() {
        [nodeCitizen, nodeA, nodeB, nodeResponder].forEach(n => n.classList.remove('active-hop'));
        [arrow1, arrow2, arrow3].forEach(a => a.classList.remove('active'));
    }

    sendBtn.addEventListener('click', async () => {
        const msg = messageInput.value.trim();
        const loc = locationInput.value.trim() || 'Sector 7';

        if (!msg) {
            alert('Please enter a message for the mesh transmission.');
            return;
        }

        if (isTransmitting) return;
        isTransmitting = true;
        sendBtn.disabled = true;

        clearNodeHighlights();

        // Step 1: Citizen node
        nodeCitizen.classList.add('active-hop');
        statusPill.textContent = 'Transmitting from Citizen...';
        addLog(`Initiating mesh packet transmission: "${msg.substring(0, 30)}..."`, 'highlight');

        await delay(800);

        // Step 2: Hop 1 -> Node A
        arrow1.classList.add('active');
        nodeCitizen.classList.remove('active-hop');
        nodeA.classList.add('active-hop');
        statusPill.textContent = 'Hopping to Node A...';
        addLog('Packet relayed to Node A (Radio Hop #1)', 'dim');

        await delay(900);

        // Step 3: Hop 2 -> Node B
        arrow2.classList.add('active');
        nodeA.classList.remove('active-hop');
        nodeB.classList.add('active-hop');
        statusPill.textContent = 'Hopping to Node B...';
        addLog('Packet relayed to Node B (Radio Hop #2)', 'dim');

        await delay(900);

        // Step 4: Hop 3 -> Responder
        arrow3.classList.add('active');
        nodeB.classList.remove('active-hop');
        nodeResponder.classList.add('active-hop');
        statusPill.textContent = 'Delivered to Responder!';
        addLog('SUCCESS: Packet acknowledged by Emergency Responder unit.', 'success');

        // Store request into shared store
        window.resqlinkStore.addRequest({
            channel: 'mesh',
            name: 'Mesh User',
            message: msg,
            location: loc,
            priority: 'High'
        });

        // Reset state after brief highlight
        await delay(1200);
        clearNodeHighlights();
        statusPill.textContent = 'Ready to transmit...';

        messageInput.value = '';
        locationInput.value = '';
        isTransmitting = false;
        sendBtn.disabled = false;
    });

    function renderMeshList() {
        const allRequests = window.resqlinkStore.getRequests();
        const meshRequests = allRequests.filter(r => r.channel === 'mesh');

        if (meshRequests.length === 0) {
            requestsList.innerHTML = `
                <div class="empty-state">
                    <p>No previous requests found.</p>
                </div>
            `;
            return;
        }

        requestsList.innerHTML = meshRequests.map(r => `
            <div class="mesh-card-item">
                <div class="mesh-card-info">
                    <p>${escapeHtml(r.message)}</p>
                    <div class="mesh-card-meta">
                        <span>📍 ${escapeHtml(r.location)}</span> | 
                        <span>⏱️ ${escapeHtml(r.timestamp)}</span>
                    </div>
                </div>
                <span class="badge ${r.status === 'Completed' ? 'badge-completed' : 'badge-pending'}">${r.status}</span>
            </div>
        `).join('');
    }

    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    window.addEventListener('resqlink_data_updated', renderMeshList);
    window.addEventListener('storage', (e) => {
        if (e.key === 'resqlink_requests') renderMeshList();
    });

    renderMeshList();
});
