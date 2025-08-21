// Secretary Control Dashboard Management
document.addEventListener('DOMContentLoaded', () => {
    console.log('Secretary control page loaded'); // للتشخيص

    // Check authentication immediately
    if (!checkSecretaryAuthentication()) {
        window.location.href = 'secretary-access.html';
        return;
    }

    console.log('Authentication passed'); // للتشخيص

    // Initialize everything immediately
    initializeSecretaryControl();

    // Hide modals on page load
    const modals = ['mail-modal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (modal) modal.style.display = 'none';
    });

    // Initialize mail form with delay to ensure DOM is ready
    setTimeout(() => {
        const mailForm = document.getElementById('mail-form');
        if (mailForm) {
            mailForm.addEventListener('submit', handleMailSubmit);
            console.log('Mail form event listener added'); // للتشخيص
        } else {
            console.log('Mail form not found'); // للتشخيص
        }
    }, 100);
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

function logoutSecretary() {
    if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
        sessionStorage.removeItem('secretary_logged_in');
        sessionStorage.removeItem('secretary_login_time');
        window.location.href = 'secretary-access.html';
    }
}

function initializeSecretaryControl() {
    console.log('🚀 Initializing secretary control...'); // للتشخيص

    // تشخيص localStorage
    console.log('🔍 Checking localStorage...');
    console.log('📦 All localStorage keys:', Object.keys(localStorage));
    console.log('📋 secretary_requests:', localStorage.getItem('secretary_requests'));

    loadSecretaryStats();
    loadSecretaryRequests();

    // Auto-refresh every 30 seconds
    setInterval(() => {
        loadSecretaryStats();
        loadSecretaryRequests();
    }, 30000);

    console.log('✅ Secretary control initialized'); // للتشخيص
}

function loadSecretaryStats() {
    const requests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    
    const totalRequests = requests.length;
    const pendingRequests = requests.filter(r => r.status === 'pending').length;
    const completedRequests = requests.filter(r => r.status === 'completed').length;
    
    document.getElementById('total-requests').textContent = totalRequests;
    document.getElementById('pending-requests').textContent = pendingRequests;
    document.getElementById('completed-requests').textContent = completedRequests;
}

function loadSecretaryRequests() {
    console.log('🔍 Starting to load secretary requests...'); // للتشخيص

    const requests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    const container = document.getElementById('secretary-requests-list');

    console.log('📋 Found requests in localStorage:', requests); // للتشخيص
    console.log('📦 Container element:', container); // للتشخيص

    if (!container) {
        console.error('❌ Container element not found!');
        return;
    }

    if (requests.length === 0) {
        console.log('📭 No requests found, showing empty message');
        container.innerHTML = '<div class="no-items">لا توجد طلبات سكرتاريا</div>';
        return;
    }

    console.log(`📊 Processing ${requests.length} requests...`);

    const requestsHtml = requests.map((request, index) => {
        console.log(`🔄 Processing request ${index + 1}:`, request);

        const statusClass = getStatusClass(request.status);
        const statusText = getStatusText(request.status);

        return `
            <div class="control-item ${statusClass}" data-id="${request.id}">
                <div class="control-item-header" onclick="viewRequestDetails('${request.id}')">
                    <div class="control-item-info">
                        <h4>${request.contactName} - ${request.organizationName}</h4>
                        <p class="service-type">${getServiceTypeText(request.serviceType)}</p>
                        <p class="request-date">${new Date(request.timestamp).toLocaleDateString('ar')}</p>
                        <p class="request-preview">${request.requestDetails.substring(0, 80)}...</p>
                    </div>
                    <div class="control-item-status">
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                </div>
                <div class="control-item-actions">
                    <div class="request-selection">
                        <label class="checkbox-label">
                            <input type="checkbox" class="request-checkbox" data-request-id="${request.id}"
                                ${request.status === 'completed' ? 'checked' : ''}>
                            <span class="checkmark"></span>
                        </label>
                    </div>
                    ${request.status === 'pending' ? `
                        <button class="btn small-btn success" onclick="markRequestAsCompleted('${request.id}')">
                            ✅ تمت المعالجة
                        </button>
                    ` : `
                        <span class="completed-text">✅ تمت المعالجة</span>
                    `}
                </div>
            </div>
        `;
    }).join('');

    console.log('✅ Generated HTML for requests, updating container...');
    container.innerHTML = requestsHtml;
    console.log('🎉 Secretary requests loaded successfully!');
}

function updateRequestStatus(requestId, newStatus) {
    const requests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    const requestIndex = requests.findIndex(r => r.id === requestId);

    if (requestIndex !== -1) {
        requests[requestIndex].status = newStatus;
        requests[requestIndex].updatedAt = new Date().toISOString();
        localStorage.setItem('secretary_requests', JSON.stringify(requests));

        loadSecretaryStats();
        loadSecretaryRequests();

        console.log(`Request ${requestId} status updated to ${newStatus}`);
    }
}

function markRequestAsCompleted(requestId) {
    updateRequestStatus(requestId, 'completed');

    // Also update the checkbox
    const checkbox = document.querySelector(`input[data-request-id="${requestId}"]`);
    if (checkbox) {
        checkbox.checked = true;
    }
}

function viewRequestDetails(requestId) {
    const requests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    const request = requests.find(r => r.id === requestId);

    if (request) {
        const modal = document.getElementById('request-details-modal');
        if (!modal) {
            createRequestDetailsModal();
        }

        const modalTitle = document.getElementById('request-details-title');
        const modalContent = document.getElementById('request-details-content');

        modalTitle.textContent = `تفاصيل طلب السكرتاريا - ${request.contactName}`;

        modalContent.innerHTML = `
            <div class="request-details-grid">
                <div class="detail-item">
                    <strong>اسم المسؤول:</strong> ${request.contactName}
                </div>
                <div class="detail-item">
                    <strong>اسم المؤسسة:</strong> ${request.organizationName}
                </div>
                <div class="detail-item">
                    <strong>البريد الإلكتروني:</strong> ${request.contactEmail}
                </div>
                <div class="detail-item">
                    <strong>رقم الهاتف:</strong> ${request.contactPhone}
                </div>
                <div class="detail-item">
                    <strong>نوع الخدمة:</strong> ${getServiceTypeText(request.serviceType)}
                </div>
                <div class="detail-item">
                    <strong>تاريخ الطلب:</strong> ${new Date(request.timestamp).toLocaleString('ar')}
                </div>
                <div class="detail-item full-width">
                    <strong>تفاصيل الطلب الكاملة:</strong>
                    <div class="request-content-full">${request.requestDetails}</div>
                </div>
                <div class="detail-item">
                    <strong>الحالة:</strong> <span class="status-badge ${getStatusClass(request.status)}">${getStatusText(request.status)}</span>
                </div>
                <div class="detail-item full-width">
                    <div class="request-actions">
                        <button class="btn copy-btn" onclick="copyRequestDetails('${request.id}')">
                            📋 نسخ تفاصيل الطلب
                        </button>
                        <button class="btn report-btn" onclick="createReportFromRequest('${request.id}')">
                            📧 إنشاء تقرير من هذا الطلب
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('request-details-modal').style.display = 'block';
    }
}

// Add event listener for checkboxes
document.addEventListener('change', (e) => {
    if (e.target.classList.contains('request-checkbox')) {
        const requestId = e.target.dataset.requestId;
        const isChecked = e.target.checked;

        if (isChecked) {
            updateRequestStatus(requestId, 'completed');
        } else {
            updateRequestStatus(requestId, 'pending');
        }
    }
});

function createRequestDetailsModal() {
    const modalHtml = `
        <div id="request-details-modal" class="enhanced-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 id="request-details-title">تفاصيل الطلب</h3>
                    <span class="close-modal" onclick="closeRequestDetailsModal()">&times;</span>
                </div>
                <div class="modal-body">
                    <div id="request-details-content">
                        <!-- Details will be loaded here -->
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function closeRequestDetailsModal() {
    document.getElementById('request-details-modal').style.display = 'none';
}

function copyRequestDetails(requestId) {
    const requests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    const request = requests.find(r => r.id === requestId);

    if (request) {
        const detailsText = `
تفاصيل طلب السكرتاريا:
========================

اسم المسؤول: ${request.contactName}
اسم المؤسسة: ${request.organizationName}
البريد الإلكتروني: ${request.contactEmail}
رقم الهاتف: ${request.contactPhone}
نوع الخدمة: ${getServiceTypeText(request.serviceType)}
تاريخ الطلب: ${new Date(request.timestamp).toLocaleString('ar')}

تفاصيل الطلب:
${request.requestDetails}

الحالة: ${getStatusText(request.status)}
        `.trim();

        navigator.clipboard.writeText(detailsText).then(() => {
            alert('تم نسخ تفاصيل الطلب بنجاح!');
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = detailsText;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            alert('تم نسخ تفاصيل الطلب بنجاح!');
        });
    }
}

function createReportFromRequest(requestId) {
    const requests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    const request = requests.find(r => r.id === requestId);

    if (request) {
        console.log('📋 Creating report from request:', request);

        // Close the details modal
        closeRequestDetailsModal();

        // Open the mail modal
        openMailModal();

        // Pre-fill the report with request details
        setTimeout(() => {
            const reportTypeSelect = document.getElementById('report-type');
            const messageTextarea = document.getElementById('mail-message');

            console.log('📝 Form elements found:', {
                reportTypeSelect: !!reportTypeSelect,
                messageTextarea: !!messageTextarea
            });

            if (reportTypeSelect && messageTextarea) {
                reportTypeSelect.value = 'business'; // Default to business

                const reportContent = `تقرير مفصل بخصوص طلب السكرتاريا:

═══════════════════════════════════════
📋 معلومات الطلب الأساسية:
═══════════════════════════════════════

🏢 اسم المؤسسة: ${request.organizationName}
👤 اسم المسؤول: ${request.contactName}
📧 البريد الإلكتروني: ${request.contactEmail}
📞 رقم الهاتف: ${request.contactPhone}
🔧 نوع الخدمة المطلوبة: ${getServiceTypeText(request.serviceType)}
📅 تاريخ تقديم الطلب: ${new Date(request.timestamp).toLocaleString('ar')}
📊 الحالة الحالية: ${getStatusText(request.status)}

═══════════════════════════════════════
📝 تفاصيل الطلب الكاملة:
═══════════════════════════════════════

${request.requestDetails}

═══════════════════════════════════════
💼 ملاحظات السكرتاريا:
═══════════════════════════════════════

[يرجى إضافة ملاحظاتك وتوصياتك هنا]

═══════════════════════════════════════
✅ الإجراءات المطلوبة:
═══════════════════════════════════════

[ ] مراجعة الطلب
[ ] التواصل مع العميل
[ ] تحديد الموعد
[ ] متابعة التنفيذ

═══════════════════════════════════════`;

                messageTextarea.value = reportContent;

                console.log('✅ Report content filled successfully');

                // Focus on the textarea for immediate editing
                messageTextarea.focus();
                messageTextarea.scrollTop = messageTextarea.scrollHeight;
            } else {
                console.error('❌ Form elements not found');
            }
        }, 200); // Increased timeout to ensure modal is fully loaded
    } else {
        console.error('❌ Request not found:', requestId);
    }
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

function getServiceTypeText(type) {
    const texts = {
        'employee-health': 'خدمات صحية للموظفين',
        'medical-consultation': 'استشارات طبية للعملاء',
        'health-programs': 'برامج صحية متخصصة',
        'emergency-support': 'دعم طبي طارئ',
        'custom': 'خدمة مخصصة'
    };
    return texts[type] || type;
}

// تم إزالة وظائف الإشعارات من لوحة السكرتاريا

// Mail functions
function openMailModal() {
    console.log('Opening mail modal...'); // للتشخيص
    const modal = document.getElementById('mail-modal');
    if (modal) {
        modal.style.display = 'block';
        console.log('Mail modal opened successfully'); // للتشخيص
    } else {
        console.log('Mail modal not found!'); // للتشخيص
    }
}

function closeMailModal() {
    document.getElementById('mail-modal').style.display = 'none';
}

function handleMailSubmit(e) {
    e.preventDefault();
    console.log('Mail form submitted!'); // للتشخيص

    const formData = new FormData(e.target);
    const reportType = formData.get('reportType');
    const message = formData.get('message');

    console.log('Report type:', reportType, 'Message:', message); // للتشخيص

    // التحقق من وجود نوع التقرير
    if (!reportType) {
        alert('يرجى اختيار نوع التقرير');
        return;
    }

    // التحقق من وجود محتوى
    if (!message || !message.trim()) {
        alert('يرجى كتابة محتوى التقرير');
        return;
    }

    // تحديد عنوان التقرير حسب النوع
    const reportTitles = {
        'business': 'تقرير البزنس من السكرتاريا',
        'support': 'تقرير الدعم من السكرتاريا'
    };

    const mailData = {
        id: 'MAIL_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        type: 'secretary_mail',
        subject: reportTitles[reportType] || 'تقرير من السكرتاريا',
        priority: 'normal',
        message: message.trim(),
        reportType: reportType,
        sender: 'السكرتاريا',
        timestamp: new Date().toISOString(),
        read: false
    };

    // إرسال فوري بدون أي تأخير أو loading
    try {
        console.log('📧 Starting mail submission process...');

        // Save to admin notifications (mail section)
        const adminNotifications = JSON.parse(localStorage.getItem('admin_notifications') || '[]');
        console.log('📋 Current admin notifications:', adminNotifications.length);

        const notification = {
            id: 'mail_notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            type: 'mail',
            title: mailData.subject,
            message: mailData.message.substring(0, 100) + '...',
            data: mailData,
            timestamp: new Date().toISOString(),
            read: false
        };

        console.log('📨 Created notification:', notification);

        adminNotifications.unshift(notification);
        localStorage.setItem('admin_notifications', JSON.stringify(adminNotifications));

        console.log('💾 Saved to localStorage. New count:', adminNotifications.length);

        // التحقق من الحفظ
        const savedNotifications = JSON.parse(localStorage.getItem('admin_notifications') || '[]');
        console.log('✅ Verification - saved notifications:', savedNotifications.length);

        // Reset form and close modal immediately
        document.getElementById('mail-form').reset();
        closeMailModal();

        // Show success message
        alert('تم إرسال التقرير بنجاح!');

        console.log('🎉 Mail sent successfully to admin!');
    } catch (error) {
        console.error('❌ Error sending mail:', error);
        alert('حدث خطأ في إرسال التقرير. يرجى المحاولة مرة أخرى.');
    }
}

// Export functions for global access
window.loadSecretaryRequests = loadSecretaryRequests;
window.updateRequestStatus = updateRequestStatus;
window.markRequestAsCompleted = markRequestAsCompleted;
window.viewRequestDetails = viewRequestDetails;
window.closeRequestDetailsModal = closeRequestDetailsModal;
window.copyRequestDetails = copyRequestDetails;
window.createReportFromRequest = createReportFromRequest;
window.openMailModal = openMailModal;
window.closeMailModal = closeMailModal;
window.logoutSecretary = logoutSecretary;
