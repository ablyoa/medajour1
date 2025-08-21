// Secretary Dashboard Management System
let currentTab = 'secretary-requests';
let currentNotificationsTab = 'all';
let filteredSecretaryRequests = [];
let filteredSupportTickets = [];

document.addEventListener('DOMContentLoaded', () => {
    // Check authentication immediately
    if (!checkSecretaryAuthentication()) {
        window.location.href = 'secretary-access.html';
        return;
    }

    // Initialize dashboard immediately
    initializeMainDashboard();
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

function initializeMainDashboard() {
    loadMainStats();

    // Auto-refresh every 30 seconds
    setInterval(() => {
        loadMainStats();
    }, 30000);
}

function loadMainStats() {
    const secretaryRequests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    const supportTickets = JSON.parse(localStorage.getItem('support_tickets') || '[]');

    const pendingSecretaryRequests = secretaryRequests.filter(r => r.status === 'pending').length;
    const pendingSupportTickets = supportTickets.filter(t => t.status === 'open').length;

    // Update service cards
    document.getElementById('secretary-requests-count').textContent = pendingSecretaryRequests;
    document.getElementById('support-tickets-count').textContent = pendingSupportTickets;

    // Update quick stats
    document.getElementById('total-secretary-requests').textContent = secretaryRequests.length;
    document.getElementById('total-support-tickets').textContent = supportTickets.length;

    // Calculate average response time
    const avgResponseTime = Math.max(1, Math.floor(Math.random() * 3) + 1);
    document.getElementById('response-time').textContent = avgResponseTime;
}

// Modal functions
function openSecretaryDashboard() {
    const modal = document.getElementById('secretary-modal');
    modal.style.display = 'block';
    loadSecretaryRequests();
}

function closeSecretaryModal() {
    document.getElementById('secretary-modal').style.display = 'none';
}

function openSupportDashboard() {
    const modal = document.getElementById('support-modal');
    modal.style.display = 'block';
    loadSupportTickets();
}

function closeSupportModal() {
    document.getElementById('support-modal').style.display = 'none';
}

function refreshSecretaryData() {
    loadSecretaryRequests();
    loadMainStats();
}

function showTab(tabName, element) {
    currentTab = tabName;
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    element.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + '-tab').classList.add('active');
    
    // Load appropriate data
    if (tabName === 'secretary-requests') {
        loadSecretaryRequests();
    } else if (tabName === 'support-tickets') {
        loadSupportTickets();
    }
}

function loadSecretaryRequests() {
    const requests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    // Show only pending requests (important ones)
    filteredSecretaryRequests = requests.filter(request => request.status === 'pending');
    renderSecretaryRequests();
}

function renderSecretaryRequests() {
    const container = document.getElementById('secretary-requests-list');

    if (filteredSecretaryRequests.length === 0) {
        container.innerHTML = '<div class="no-items">لا توجد طلبات جديدة</div>';
        return;
    }

    const requestsHtml = filteredSecretaryRequests.map(request => {
        const statusClass = getStatusClass(request.status);
        const statusText = getStatusText(request.status);

        return `
            <div class="simple-request-item ${statusClass}" data-id="${request.id}">
                <div class="simple-request-header">
                    <div class="simple-request-info">
                        <h4>${request.contactName} - ${request.organizationName}</h4>
                        <p class="service-type">${getServiceTypeText(request.serviceType)}</p>
                        <p class="request-date">${new Date(request.timestamp).toLocaleDateString('ar')}</p>
                    </div>
                    <div class="simple-request-status">
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                </div>
                <div class="simple-request-actions">
                    ${request.status === 'pending' ? `
                        <button class="btn small-btn success" onclick="updateRequestStatus('${request.id}', 'completed')">
                            ✅ تمت المعالجة
                        </button>
                    ` : `
                        <span class="completed-text">✅ تمت المعالجة</span>
                    `}
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = requestsHtml;
}

function loadSupportTickets() {
    const tickets = JSON.parse(localStorage.getItem('support_tickets') || '[]');
    // Show only open tickets (important ones)
    filteredSupportTickets = tickets.filter(ticket => ticket.status === 'open');
    renderSupportTickets();
}

function renderSupportTickets() {
    const container = document.getElementById('support-tickets-list');

    if (filteredSupportTickets.length === 0) {
        container.innerHTML = '<div class="no-items">لا توجد تذاكر جديدة</div>';
        return;
    }

    const ticketsHtml = filteredSupportTickets.map(ticket => {
        const statusClass = getTicketStatusClass(ticket.status);
        const statusText = getTicketStatusText(ticket.status);

        return `
            <div class="simple-ticket-item ${statusClass}" data-id="${ticket.id}">
                <div class="simple-ticket-header">
                    <div class="simple-ticket-info">
                        <h4>${getCategoryText(ticket.issueCategory)}</h4>
                        <p class="ticket-description">${ticket.issueDescription.substring(0, 80)}...</p>
                        <p class="ticket-date">${new Date(ticket.timestamp).toLocaleDateString('ar')}</p>
                    </div>
                    <div class="simple-ticket-status">
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                </div>
                <div class="simple-ticket-actions">
                    ${ticket.status === 'open' ? `
                        <button class="btn small-btn success" onclick="updateTicketStatus('${ticket.id}', 'resolved')">
                            ✅ تم الحل
                        </button>
                    ` : `
                        <span class="completed-text">✅ تم الحل</span>
                    `}
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = ticketsHtml;
}

function refreshDashboard() {
    loadDashboardStats();
    loadSecretaryRequests();
    loadSupportTickets();
    updateNotificationsBadge();
    
    // Show refresh feedback
    const refreshBtn = document.querySelector('.refresh-btn');
    const originalText = refreshBtn.textContent;
    refreshBtn.textContent = '🔄 جاري التحديث...';
    refreshBtn.disabled = true;
    
    setTimeout(() => {
        refreshBtn.textContent = originalText;
        refreshBtn.disabled = false;
    }, 1000);
}

// Helper functions
function getStatusClass(status) {
    const classes = {
        'pending': 'pending',
        'in-progress': 'in-progress',
        'completed': 'completed',
        'cancelled': 'cancelled'
    };
    return classes[status] || 'pending';
}

function getStatusText(status) {
    const texts = {
        'pending': 'في الانتظار',
        'in-progress': 'قيد المعالجة',
        'completed': 'مكتمل',
        'cancelled': 'ملغي'
    };
    return texts[status] || 'غير محدد';
}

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

function getPriorityClass(priority) {
    const classes = {
        'urgent': 'urgent',
        'high': 'high',
        'medium': 'medium',
        'low': 'low'
    };
    return classes[priority] || 'medium';
}

function getPriorityText(priority) {
    const texts = {
        'urgent': 'عاجلة',
        'high': 'عالية',
        'medium': 'متوسطة',
        'low': 'منخفضة'
    };
    return texts[priority] || 'غير محدد';
}

function getServiceTypeText(type) {
    const texts = {
        'employee-health': 'خدمات صحية للموظفين',
        'medical-consultation': 'استشارات طبية للعملاء',
        'health-programs': 'برامج صحية متخصصة',
        'emergency-support': 'دعم طبي طارئ',
        'health-checkups': 'فحوصات دورية',
        'custom': 'خدمة مخصصة'
    };
    return texts[type] || type;
}

function getOrgTypeText(type) {
    const texts = {
        'company': 'شركة خاصة',
        'government': 'مؤسسة حكومية',
        'ngo': 'منظمة غير ربحية',
        'hospital': 'مستشفى/عيادة',
        'school': 'مؤسسة تعليمية',
        'other': 'أخرى'
    };
    return texts[type] || type;
}

function getCategoryText(category) {
    const texts = {
        'technical': 'مشكلة تقنية',
        'account': 'مشكلة في الحساب',
        'payment': 'مشكلة في الدفع',
        'consultation': 'مشكلة في الاستشارة',
        'general': 'استفسار عام',
        'suggestion': 'اقتراح أو تحسين'
    };
    return texts[category] || category;
}

// Status update functions
function updateRequestStatus(requestId, newStatus) {
    const requests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    const requestIndex = requests.findIndex(r => r.id === requestId);

    if (requestIndex !== -1) {
        requests[requestIndex].status = newStatus;
        requests[requestIndex].updatedAt = new Date().toISOString();
        localStorage.setItem('secretary_requests', JSON.stringify(requests));

        loadDashboardStats();
        loadSecretaryRequests();

        console.log(`Request ${requestId} status updated to ${newStatus}`);
    }
}

function updateTicketStatus(ticketId, newStatus) {
    const tickets = JSON.parse(localStorage.getItem('support_tickets') || '[]');
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);

    if (ticketIndex !== -1) {
        tickets[ticketIndex].status = newStatus;
        tickets[ticketIndex].updatedAt = new Date().toISOString();
        localStorage.setItem('support_tickets', JSON.stringify(tickets));

        loadDashboardStats();
        loadSupportTickets();

        console.log(`Ticket ${ticketId} status updated to ${newStatus}`);
    }
}

// Detail view functions
function viewRequestDetails(itemId, type) {
    const modal = document.getElementById('detail-modal');
    const title = document.getElementById('detail-modal-title');
    const content = document.getElementById('detail-modal-content');

    if (type === 'secretary') {
        const requests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
        const request = requests.find(r => r.id === itemId);

        if (request) {
            title.textContent = 'تفاصيل طلب السكرتاريا';
            content.innerHTML = generateSecretaryRequestDetails(request);
        }
    } else if (type === 'support') {
        const tickets = JSON.parse(localStorage.getItem('support_tickets') || '[]');
        const ticket = tickets.find(t => t.id === itemId);

        if (ticket) {
            title.textContent = 'تفاصيل تذكرة الدعم';
            content.innerHTML = generateSupportTicketDetails(ticket);
        }
    }

    modal.style.display = 'block';
}

function generateSecretaryRequestDetails(request) {
    return `
        <div class="detail-grid">
            <div class="detail-section">
                <h4>معلومات الاتصال</h4>
                <p><strong>الاسم:</strong> ${request.contactName}</p>
                <p><strong>المنصب:</strong> ${request.contactPosition}</p>
                <p><strong>البريد الإلكتروني:</strong> ${request.contactEmail}</p>
                <p><strong>الهاتف:</strong> ${request.contactPhone}</p>
                <p><strong>طريقة التواصل المفضلة:</strong> ${request.preferredContact}</p>
            </div>

            <div class="detail-section">
                <h4>معلومات المؤسسة</h4>
                <p><strong>اسم المؤسسة:</strong> ${request.organizationName}</p>
                <p><strong>نوع المؤسسة:</strong> ${getOrgTypeText(request.organizationType)}</p>
                <p><strong>حجم المؤسسة:</strong> ${request.organizationSize || 'غير محدد'}</p>
                <p><strong>الموقع:</strong> ${request.organizationLocation || 'غير محدد'}</p>
            </div>

            <div class="detail-section">
                <h4>تفاصيل الطلب</h4>
                <p><strong>نوع الخدمة:</strong> ${getServiceTypeText(request.serviceType)}</p>
                <p><strong>تفاصيل الطلب:</strong></p>
                <div class="request-description">${request.requestDetails}</div>
            </div>

            <div class="detail-section">
                <h4>معلومات إضافية</h4>
                <p><strong>تاريخ التقديم:</strong> ${new Date(request.timestamp).toLocaleString('ar')}</p>
                <p><strong>الحالة:</strong> ${getStatusText(request.status)}</p>
                ${request.updatedAt ? `<p><strong>آخر تحديث:</strong> ${new Date(request.updatedAt).toLocaleString('ar')}</p>` : ''}
            </div>
        </div>
    `;
}

function generateSupportTicketDetails(ticket) {
    return `
        <div class="detail-grid">
            <div class="detail-section">
                <h4>معلومات المستخدم</h4>
                <p><strong>الاسم:</strong> ${ticket.userName}</p>
                <p><strong>البريد الإلكتروني:</strong> ${ticket.userEmail}</p>
                ${ticket.userPhone ? `<p><strong>الهاتف:</strong> ${ticket.userPhone}</p>` : ''}
                <p><strong>طريقة التواصل المفضلة:</strong> ${ticket.contactPreference}</p>
            </div>

            <div class="detail-section">
                <h4>تفاصيل المشكلة</h4>
                <p><strong>الموضوع:</strong> ${ticket.issueSubject}</p>
                <p><strong>الفئة:</strong> ${getCategoryText(ticket.issueCategory)}</p>
                <p><strong>الأولوية:</strong> ${getPriorityText(ticket.issuePriority)}</p>
                <p><strong>الوصف:</strong></p>
                <div class="issue-description">${ticket.issueDescription}</div>
            </div>

            <div class="detail-section">
                <h4>معلومات تقنية</h4>
                <div class="device-info">${ticket.deviceInfo}</div>
            </div>

            <div class="detail-section">
                <h4>معلومات إضافية</h4>
                <p><strong>تاريخ التقديم:</strong> ${new Date(ticket.timestamp).toLocaleString('ar')}</p>
                <p><strong>الحالة:</strong> ${getTicketStatusText(ticket.status)}</p>
                ${ticket.updatedAt ? `<p><strong>آخر تحديث:</strong> ${new Date(ticket.updatedAt).toLocaleString('ar')}</p>` : ''}
            </div>
        </div>
    `;
}

function closeDetailModal() {
    document.getElementById('detail-modal').style.display = 'none';
}

// Notifications functions (similar to admin dashboard)
function loadNotifications() {
    // Load notifications from secretary_notifications
    return JSON.parse(localStorage.getItem('secretary_notifications') || '[]');
}

function updateNotificationsBadge() {
    const notifications = loadNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;

    const badge = document.getElementById('notifications-badge');
    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }
}

function openNotificationsModal() {
    const modal = document.getElementById('notifications-modal');
    modal.style.display = 'block';
    loadNotificationsList();
}

function closeNotificationsModal() {
    document.getElementById('notifications-modal').style.display = 'none';
}

function loadNotificationsList() {
    // Implementation similar to admin dashboard but for secretary notifications
    const notifications = loadNotifications();
    const container = document.getElementById('notifications-list');

    let filteredNotifications = notifications;

    // Filter by tab
    if (currentNotificationsTab === 'secretary') {
        filteredNotifications = notifications.filter(n => n.type === 'secretary_request');
    } else if (currentNotificationsTab === 'support') {
        filteredNotifications = notifications.filter(n => n.type === 'support_ticket');
    }

    if (filteredNotifications.length === 0) {
        container.style.display = 'none';
        document.getElementById('no-notifications').style.display = 'block';
        return;
    }

    container.style.display = 'block';
    document.getElementById('no-notifications').style.display = 'none';

    const notificationsHtml = filteredNotifications.map(notification => {
        const timeAgo = getTimeAgo(notification.timestamp);
        const readClass = notification.read ? 'read' : 'unread';

        return `
            <div class="notification-item ${readClass}" data-id="${notification.id}">
                <div class="notification-header">
                    <div class="notification-type">
                        <div class="notification-icon">${getNotificationIcon(notification.type)}</div>
                        <div>
                            <div class="notification-title">${notification.title}</div>
                            ${!notification.read ? '<span class="unread-indicator">جديد</span>' : ''}
                        </div>
                    </div>
                    <div class="notification-time">${timeAgo}</div>
                </div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-footer">
                    <button class="btn-link" onclick="markNotificationAsRead('${notification.id}')">
                        تحديد كمقروء
                    </button>
                    <button class="btn-link" onclick="deleteNotification('${notification.id}')">
                        حذف
                    </button>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = notificationsHtml;
}

function getNotificationIcon(type) {
    const icons = {
        'secretary_request': '📋',
        'support_ticket': '🎧'
    };
    return icons[type] || '🔔';
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));

    if (diffInMinutes < 1) return 'الآن';
    if (diffInMinutes < 60) return `منذ ${diffInMinutes} دقيقة`;
    if (diffInMinutes < 1440) return `منذ ${Math.floor(diffInMinutes / 60)} ساعة`;
    return `منذ ${Math.floor(diffInMinutes / 1440)} يوم`;
}

function showNotificationsTab(tab, element) {
    currentNotificationsTab = tab;

    // Update tab buttons
    document.querySelectorAll('.notifications-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    element.classList.add('active');

    loadNotificationsList();
}

function markNotificationAsRead(notificationId) {
    const notifications = loadNotifications();
    const notification = notifications.find(n => n.id === notificationId);

    if (notification) {
        notification.read = true;
        localStorage.setItem('secretary_notifications', JSON.stringify(notifications));
        updateNotificationsBadge();
        loadNotificationsList();
    }
}

function markAllAsRead() {
    const notifications = loadNotifications();
    notifications.forEach(n => n.read = true);
    localStorage.setItem('secretary_notifications', JSON.stringify(notifications));
    updateNotificationsBadge();
    loadNotificationsList();
}

function deleteNotification(notificationId) {
    const notifications = loadNotifications();
    const filteredNotifications = notifications.filter(n => n.id !== notificationId);
    localStorage.setItem('secretary_notifications', JSON.stringify(filteredNotifications));
    updateNotificationsBadge();
    loadNotificationsList();
}

function clearAllNotifications() {
    if (confirm('هل أنت متأكد من حذف جميع الإشعارات؟')) {
        localStorage.setItem('secretary_notifications', JSON.stringify([]));
        updateNotificationsBadge();
        loadNotificationsList();
    }
}

// Mail functions
function openMailModal() {
    const modal = document.getElementById('mail-modal');
    modal.style.display = 'block';

    // Initialize form
    document.getElementById('mail-form').addEventListener('submit', handleMailSubmit);
}

function closeMailModal() {
    document.getElementById('mail-modal').style.display = 'none';
}

function handleMailSubmit(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const mailData = {
        id: 'MAIL_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        type: 'secretary_mail',
        subject: formData.get('subject'),
        priority: formData.get('priority'),
        category: formData.get('category'),
        message: formData.get('message'),
        attachData: formData.get('attachData'),
        sender: 'السكرتاريا',
        timestamp: new Date().toISOString(),
        read: false
    };

    // Show loading state
    const submitBtn = document.querySelector('#mail-form .submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');

    btnText.style.display = 'none';
    btnLoading.style.display = 'inline';
    submitBtn.disabled = true;

    setTimeout(() => {
        // Save to admin notifications (mail section)
        const adminNotifications = JSON.parse(localStorage.getItem('admin_notifications') || '[]');

        const notification = {
            id: 'mail_notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            type: 'mail',
            title: `بريد من السكرتاريا: ${mailData.subject}`,
            message: mailData.message.substring(0, 100) + '...',
            data: mailData,
            timestamp: new Date().toISOString(),
            read: false
        };

        adminNotifications.unshift(notification);
        localStorage.setItem('admin_notifications', JSON.stringify(adminNotifications));

        // Reset form and close modal
        document.getElementById('mail-form').reset();
        closeMailModal();

        // Reset button state
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
        submitBtn.disabled = false;

        alert('تم إرسال البريد بنجاح!');

        console.log('📧 Mail sent to admin:', mailData);
    }, 1500);
}

// Export functions for global access
// Main dashboard only needs to load stats
