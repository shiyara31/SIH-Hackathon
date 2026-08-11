// RespondPlatform Unified Store & LocalStorage Sync System

const STORAGE_KEY = 'resqlink_requests';

// Initial sample data if storage is empty
const defaultRequests = [
    {
        id: 'req_101',
        channel: 'sms',
        name: 'Citizen SOS',
        message: 'help',
        location: 'mangr',
        type: 'GENERAL',
        status: 'Assigned',
        assignedTo: 'Local Volunteers',
        priority: 'High',
        lat: 12.9569,
        lng: 77.7011,
        timestamp: new Date().toLocaleString()
    },
    {
        id: 'req_102',
        channel: 'sms',
        name: 'Citizen SOS',
        message: 'CRITICAL MEDICAL EMERGENCY NEAR SECTOR 4 SUBWAY',
        location: 'Sector 4, Main Ave',
        type: 'MEDICAL',
        status: 'Pending',
        assignedTo: 'NDRF Team 1',
        priority: 'High',
        lat: 12.9784,
        lng: 77.6408,
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toLocaleString()
    },
    {
        id: 'req_103',
        channel: 'mesh',
        name: 'Node Alpha User',
        message: 'FLOODING RISEN TO 4FT IN BASEMENT APARTMENTS',
        location: 'Sector 7, Block B',
        type: 'FLOOD',
        status: 'Pending',
        assignedTo: 'Local Volunteers',
        priority: 'High',
        lat: 12.9698,
        lng: 77.7500,
        timestamp: new Date(Date.now() - 1000 * 60 * 8).toLocaleString()
    }
];

class RequestStore {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem(STORAGE_KEY)) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultRequests));
        }
    }

    getRequests() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Error reading from localStorage', e);
            return [];
        }
    }

    addRequest(req) {
        const requests = this.getRequests();
        const baseLat = 12.9569 + (Math.random() - 0.5) * 0.08;
        const baseLng = 77.7011 + (Math.random() - 0.5) * 0.08;

        const newRequest = {
            id: 'req_' + Date.now(),
            name: req.name || (req.channel.toUpperCase() + ' User'),
            channel: req.channel || 'sms',
            message: req.message,
            location: req.location || 'Unknown Location',
            type: req.type || this.detectType(req.message),
            status: req.status || 'Assigned',
            assignedTo: req.assignedTo || 'Local Volunteers',
            priority: req.priority || 'Medium',
            lat: req.lat || baseLat,
            lng: req.lng || baseLng,
            timestamp: new Date().toLocaleString(),
            ...req
        };
        requests.unshift(newRequest);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
        this.notifyChange();
        return newRequest;
    }

    updateStatus(id, newStatus) {
        const requests = this.getRequests();
        const index = requests.findIndex(r => r.id === id);
        if (index !== -1) {
            requests[index].status = newStatus;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
            this.notifyChange();
        }
    }

    deleteRequest(id) {
        let requests = this.getRequests();
        requests = requests.filter(r => r.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
        this.notifyChange();
    }

    detectType(msg) {
        if (!msg) return 'GENERAL';
        const upper = msg.toUpperCase();
        if (upper.includes('MEDIC') || upper.includes('DOCTOR') || upper.includes('INJUR')) return 'MEDICAL';
        if (upper.includes('FOOD') || upper.includes('WATER') || upper.includes('RATION')) return 'FOOD';
        if (upper.includes('FLOOD') || upper.includes('WATER') || upper.includes('DROWN')) return 'FLOOD';
        if (upper.includes('RESCUE') || upper.includes('TRAPPED') || upper.includes('HELP')) return 'RESCUE';
        return 'GENERAL';
    }

    notifyChange() {
        window.dispatchEvent(new Event('resqlink_data_updated'));
        window.dispatchEvent(new Event('respondplatform_data_updated'));
    }
}

const store = new RequestStore();
window.resqlinkStore = store;
window.respondplatformStore = store;

// Global Multi-Theme Manager for RespondPlatform
(function() {
    const THEME_KEY = 'respondplatform_theme';
    
    function applyTheme(theme) {
        if (!theme) theme = 'nordic';
        document.documentElement.setAttribute('data-theme', theme);
        if (document.body) document.body.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_KEY, theme);
        
        document.querySelectorAll('.theme-select').forEach(select => {
            select.value = theme;
        });
    }

    function initTheme() {
        const savedTheme = localStorage.getItem(THEME_KEY) || 'nordic';
        applyTheme(savedTheme);
    }

    // Apply as early as possible
    initTheme();

    document.addEventListener('DOMContentLoaded', () => {
        initTheme();
        document.querySelectorAll('.theme-select').forEach(select => {
            select.addEventListener('change', (e) => {
                applyTheme(e.target.value);
            });
        });
    });
// WhatsApp Emergency Configuration
// Replace 'YOUR_PHONE_NUMBER' with your target WhatsApp number later (e.g. '919876543210')
window.WHATSAPP_NUMBER = 'YOUR_PHONE_NUMBER';
window.WHATSAPP_TEXT = 'HELP EMERGENCY - RespondPlatform Disaster Support';

window.openWhatsAppEmergency = function(customText) {
    const phone = (window.WHATSAPP_NUMBER && window.WHATSAPP_NUMBER !== 'YOUR_PHONE_NUMBER') ? window.WHATSAPP_NUMBER : '';
    const textMsg = encodeURIComponent(customText || window.WHATSAPP_TEXT);
    
    let waUrl = phone ? `https://wa.me/${phone}?text=${textMsg}` : `https://api.whatsapp.com/send?text=${textMsg}`;
    window.open(waUrl, '_blank');
};



