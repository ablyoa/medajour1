// Support Control Dashboard Management
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication immediately
    if (!checkSecretaryAuthentication()) {
        window.location.href = 'secretary-access.html';
        return;
    }

    // Initialize everything immediately
    initializeSupportControl();

    // Auto-refresh every 30 seconds
    setInterval(() => {
        loadSupportStats();
        loadSupportTickets();
    }, 30000);
});

function checkSecretaryAuthentication() {
    const isLoggedIn = sessionStorage.getItem('secretary_logged_in');
    const loginTime = sessionStorage.getItem('secretary_login_time');

    if (!isLoggedIn || !loginTime) {
        return false;
    }

    const currentTime = new Date();
    const sessionTime = new Date(loginTime);
    const sessionDuration = 24 * 60 * 60 * 1000; // 24 hours

    if (currentTime - sessionTime > sessionDuration) {
        // Session expired
        sessionStorage.removeItem('secretary_logged_in');
        sessionStorage.removeItem('secretary_login_time');
        return false;
    }

    return true;
}

function initializeSupportControl() {
    loadSupportStats();
    loadSupportTickets();
}

function loadSupportStats() {
    const tickets = JSON.parse(localStorage.getItem('support_tickets') || '[]');
    
    const totalTickets = tickets.length;
    const openTickets = tickets.filter(t => t.status === 'open').length;
    const resolvedTickets = tickets.filter(t => t.status === 'resolved').length;
    
    document.getElementById('total-tickets').textContent = totalTickets;
    document.getElementById('open-tickets').textContent = openTickets;
    document.getElementById('resolved-tickets').textContent = resolvedTickets;
}

function loadSupportTickets() {
    const tickets = JSON.parse(localStorage.getItem('support_tickets') || '[]');
    const container = document.getElementById('support-tickets-list');
    
    if (tickets.length === 0) {
        container.innerHTML = '<div class="no-items">لا توجد تذاكر دعم</div>';
        return;
    }
    
    const ticketsHtml = tickets.map(ticket => {
        const statusClass = getTicketStatusClass(ticket.status);
        const statusText = getTicketStatusText(ticket.status);
        
        return `
            <div class="control-item ${statusClass}" data-id="${ticket.id}">
                <div class="control-item-header" onclick="viewTicketDetails('${ticket.id}')">
                    <div class="control-item-info">
                        <h4>${getCategoryText(ticket.issueCategory)}</h4>
                        <p class="ticket-description">${ticket.issueDescription.substring(0, 80)}...</p>
                        <p class="ticket-date">${new Date(ticket.timestamp).toLocaleDateString('ar')}</p>
                    </div>
                    <div class="control-item-status">
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                </div>
                <div class="control-item-actions">
                    <div class="ticket-selection">
                        <label class="checkbox-label">
                            <input type="checkbox" class="ticket-checkbox" data-ticket-id="${ticket.id}"
                                ${ticket.status === 'resolved' ? 'checked' : ''}>
                            <span class="checkmark"></span>
                        </label>
                    </div>
                    ${ticket.status === 'open' ? `
                        <button class="btn small-btn success" onclick="markTicketAsResolved('${ticket.id}')">
                            ✅ تمت المعالجة
                        </button>
                    ` : `
                        <span class="completed-text">✅ تمت المعالجة</span>
                    `}
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = ticketsHtml;
}

function updateTicketStatus(ticketId, newStatus) {
    const tickets = JSON.parse(localStorage.getItem('support_tickets') || '[]');
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);

    if (ticketIndex !== -1) {
        tickets[ticketIndex].status = newStatus;
        tickets[ticketIndex].updatedAt = new Date().toISOString();
        localStorage.setItem('support_tickets', JSON.stringify(tickets));

        loadSupportStats();
        loadSupportTickets();

        console.log(`Ticket ${ticketId} status updated to ${newStatus}`);
    }
}

function markTicketAsResolved(ticketId) {
    updateTicketStatus(ticketId, 'resolved');

    // Also update the checkbox
    const checkbox = document.querySelector(`input[data-ticket-id="${ticketId}"]`);
    if (checkbox) {
        checkbox.checked = true;
    }
}

function viewTicketDetails(ticketId) {
    const tickets = JSON.parse(localStorage.getItem('support_tickets') || '[]');
    const ticket = tickets.find(t => t.id === ticketId);

    if (ticket) {
        const modal = document.getElementById('ticket-details-modal');
        if (!modal) {
            createTicketDetailsModal();
        }

        const modalTitle = document.getElementById('ticket-details-title');
        const modalContent = document.getElementById('ticket-details-content');

        modalTitle.textContent = `تفاصيل تذكرة الدعم - ${getCategoryText(ticket.issueCategory)}`;

        modalContent.innerHTML = `
            <div class="ticket-details-grid">
                <div class="detail-item">
                    <strong>نوع المشكلة:</strong> ${getCategoryText(ticket.issueCategory)}
                </div>
                <div class="detail-item">
                    <strong>تاريخ التذكرة:</strong> ${new Date(ticket.timestamp).toLocaleString('ar')}
                </div>
                <div class="detail-item">
                    <strong>الحالة:</strong> <span class="status-badge ${getTicketStatusClass(ticket.status)}">${getTicketStatusText(ticket.status)}</span>
                </div>
                <div class="detail-item full-width">
                    <strong>وصف المشكلة:</strong>
                    <div class="ticket-content">${ticket.issueDescription}</div>
                </div>
                <div class="detail-item full-width">
                    <strong>معلومات الجهاز:</strong>
                    <div class="device-info">${ticket.deviceInfo}</div>
                </div>
            </div>
        `;

        document.getElementById('ticket-details-modal').style.display = 'block';
    }
}

function createTicketDetailsModal() {
    const modalHtml = `
        <div id="ticket-details-modal" class="enhanced-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 id="ticket-details-title">تفاصيل التذكرة</h3>
                    <span class="close-modal" onclick="closeTicketDetailsModal()">&times;</span>
                </div>
                <div class="modal-body">
                    <div id="ticket-details-content">
                        <!-- Details will be loaded here -->
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function closeTicketDetailsModal() {
    document.getElementById('ticket-details-modal').style.display = 'none';
}

// Add event listener for checkboxes
document.addEventListener('change', (e) => {
    if (e.target.classList.contains('ticket-checkbox')) {
        const ticketId = e.target.dataset.ticketId;
        const isChecked = e.target.checked;

        if (isChecked) {
            updateTicketStatus(ticketId, 'resolved');
        } else {
            updateTicketStatus(ticketId, 'open');
        }
    }
});

// Helper functions
function getTicketStatusClass(status) {
    const classes = {
        'open': 'open',
        'in-progress': 'in-progress',
        'resolved': 'resolved',
        'closed': 'closed'
    };
    return classes[status] || 'open';
}

function getTicketStatusText(status) {
    const texts = {
        'open': 'مفتوحة',
        'in-progress': 'قيد المعالجة',
        'resolved': 'محلولة',
        'closed': 'مغلقة'
    };
    return texts[status] || 'غير محدد';
}

function getCategoryText(category) {
    const texts = {
        'payment': 'مشكلة في الدفع',
        'technical': 'مشكلة تقنية',
        'suggestion': 'نصح لتحسين الموقع'
    };
    return texts[category] || category;
}

// Export functions for global access
window.updateTicketStatus = updateTicketStatus;
window.markTicketAsResolved = markTicketAsResolved;
window.viewTicketDetails = viewTicketDetails;
window.closeTicketDetailsModal = closeTicketDetailsModal;
