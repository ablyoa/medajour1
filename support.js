// Support Form Management
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('support-form');
    if (form) {
        form.addEventListener('submit', handleSupportFormSubmit);
    }
});

function handleSupportFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const supportTicket = {
        id: 'TICKET_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        type: 'support_ticket',
        userName: 'مستخدم مجهول',
        userEmail: 'anonymous@user.com',
        userPhone: '',
        issueCategory: formData.get('issueCategory'),
        issuePriority: 'medium',
        issueSubject: getCategoryText(formData.get('issueCategory')),
        issueDescription: formData.get('issueDescription'),
        deviceInfo: getDeviceInfo(),
        contactPreference: 'email',
        timestamp: new Date().toISOString(),
        status: 'open',
        userAgent: navigator.userAgent,
        pageUrl: window.location.href
    };

    // Validate required fields
    if (!supportTicket.issueCategory || !supportTicket.issueDescription) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }
    
    // إرسال فوري مباشر بدون أي تأخير أو loading
    try {
        // Save to localStorage
        saveSupportTicket(supportTicket);

        // Create notification for secretary dashboard
        createSupportNotification(supportTicket);

        // Reset form immediately
        document.getElementById('support-form').reset();

        // Show success modal immediately
        showSuccessModal(supportTicket.id, supportTicket.issuePriority);

        console.log('✅ Support ticket submitted:', supportTicket);
    } catch (error) {
        console.error('Error submitting support ticket:', error);
        alert('حدث خطأ في إرسال التذكرة. يرجى المحاولة مرة أخرى.');
    }
}

function saveSupportTicket(ticket) {
    const existingTickets = JSON.parse(localStorage.getItem('support_tickets') || '[]');
    existingTickets.unshift(ticket);
    localStorage.setItem('support_tickets', JSON.stringify(existingTickets));
}

function createSupportNotification(ticket) {
    const priorityText = {
        'low': 'منخفضة',
        'medium': 'متوسطة', 
        'high': 'عالية',
        'urgent': 'عاجلة'
    };
    
    const notification = {
        id: 'support_notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        type: 'support_ticket',
        title: `تذكرة دعم جديدة - ${priorityText[ticket.issuePriority]}`,
        message: `${ticket.issueSubject} - من ${ticket.userName}`,
        data: ticket,
        timestamp: new Date().toISOString(),
        read: false
    };
    
    // Save to secretary notifications (support tickets go to secretary dashboard)
    const existingNotifications = JSON.parse(localStorage.getItem('secretary_notifications') || '[]');
    existingNotifications.unshift(notification);
    localStorage.setItem('secretary_notifications', JSON.stringify(existingNotifications));
}

function getDeviceInfo() {
    return `
المتصفح: ${navigator.userAgent}
الشاشة: ${screen.width}x${screen.height}
اللغة: ${navigator.language}
المنطقة الزمنية: ${Intl.DateTimeFormat().resolvedOptions().timeZone}
تاريخ الزيارة: ${new Date().toLocaleString('ar')}
    `.trim();
}

function getCategoryText(category) {
    const texts = {
        'payment': 'مشكلة في الدفع',
        'technical': 'مشكلة تقنية',
        'suggestion': 'نصح لتحسين الموقع'
    };
    return texts[category] || category;
}

function selectCategory(category) {
    // Remove active class from all cards
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.remove('active');
    });
    
    // Add active class to selected card
    event.target.closest('.category-card').classList.add('active');
    
    // Update the select field
    const categorySelect = document.getElementById('issue-category');
    if (categorySelect) {
        categorySelect.value = category;
    }
    
    // Scroll to form
    document.querySelector('.form-card').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

function showSuccessModal(ticketId, priority) {
    const modal = document.getElementById('success-modal');
    const ticketNumber = document.getElementById('ticket-number');
    const ticketPriority = document.getElementById('ticket-priority');
    
    const priorityText = {
        'low': 'منخفضة',
        'medium': 'متوسطة', 
        'high': 'عالية',
        'urgent': 'عاجلة'
    };
    
    if (ticketNumber) {
        ticketNumber.textContent = ticketId;
    }
    
    if (ticketPriority) {
        ticketPriority.textContent = priorityText[priority] || priority;
    }
    
    modal.style.display = 'block';
    
    // Auto close after 5 seconds
    setTimeout(() => {
        closeSuccessModal();
    }, 5000);
}

function closeSuccessModal() {
    const modal = document.getElementById('success-modal');
    modal.style.display = 'none';
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    const modal = document.getElementById('success-modal');
    if (e.target === modal) {
        closeSuccessModal();
    }
});

// Form validation helpers
document.addEventListener('DOMContentLoaded', () => {
    // Add real-time validation
    const requiredFields = document.querySelectorAll('input[required], select[required], textarea[required]');
    
    requiredFields.forEach(field => {
        field.addEventListener('blur', validateField);
        field.addEventListener('input', clearFieldError);
    });
});

function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    
    if (!value) {
        showFieldError(field, 'هذا الحقل مطلوب');
    } else if (field.type === 'email' && !isValidEmail(value)) {
        showFieldError(field, 'يرجى إدخال بريد إلكتروني صحيح');
    } else if (field.type === 'tel' && value && !isValidPhone(value)) {
        showFieldError(field, 'يرجى إدخال رقم هاتف صحيح');
    } else {
        clearFieldError(field);
    }
}

function showFieldError(field, message) {
    clearFieldError(field);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
    field.classList.add('error');
}

function clearFieldError(field) {
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
    field.classList.remove('error');
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,}$/;
    return phoneRegex.test(phone);
}

// Export functions for global access
window.selectCategory = selectCategory;
window.closeSuccessModal = closeSuccessModal;
