// Secretary Form Management
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('secretary-form');
    if (form) {
        form.addEventListener('submit', handleSecretaryFormSubmit);
    }
});

function handleSecretaryFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const secretaryRequest = {
        id: 'SEC_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        type: 'secretary_request',
        contactName: formData.get('contactName'),
        contactPosition: 'مسؤول',
        organizationName: formData.get('organizationName'),
        organizationType: 'company',
        contactEmail: formData.get('contactEmail'),
        contactPhone: formData.get('contactPhone'),
        organizationSize: '',
        organizationLocation: '',
        serviceType: formData.get('serviceType'),
        requestDetails: formData.get('requestDetails'),
        preferredContact: 'phone',
        timestamp: new Date().toISOString(),
        status: 'pending',
        userAgent: navigator.userAgent,
        pageUrl: window.location.href
    };

    // Validate required fields
    if (!secretaryRequest.contactName || !secretaryRequest.organizationName ||
        !secretaryRequest.contactEmail || !secretaryRequest.contactPhone ||
        !secretaryRequest.serviceType || !secretaryRequest.requestDetails) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }
    
    // إرسال فوري مباشر بدون أي تأخير أو loading
    try {
        console.log('🚀 Submitting secretary request:', secretaryRequest);

        // Save to localStorage
        saveSecretaryRequest(secretaryRequest);
        console.log('💾 Request saved to localStorage');

        // التحقق من الحفظ
        const savedRequests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
        console.log('📋 All saved requests:', savedRequests);

        // Create notification for secretary dashboard
        createSecretaryNotification(secretaryRequest);
        console.log('🔔 Notification created');

        // Reset form immediately
        document.getElementById('secretary-form').reset();

        // Show success modal immediately
        showSuccessModal(secretaryRequest.id);

        console.log('✅ Secretary request submitted successfully!');
    } catch (error) {
        console.error('❌ Error submitting secretary request:', error);
        alert('حدث خطأ في إرسال الطلب. يرجى المحاولة مرة أخرى.');
    }
}

function saveSecretaryRequest(request) {
    const existingRequests = JSON.parse(localStorage.getItem('secretary_requests') || '[]');
    existingRequests.unshift(request);
    localStorage.setItem('secretary_requests', JSON.stringify(existingRequests));
}

function createSecretaryNotification(request) {
    const notification = {
        id: 'secretary_notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        type: 'secretary_request',
        title: 'طلب خدمات سكرتاريا جديد',
        message: `طلب جديد من ${request.contactName} - ${request.organizationName}`,
        data: request,
        timestamp: new Date().toISOString(),
        read: false
    };
    
    // Save to secretary notifications
    const existingNotifications = JSON.parse(localStorage.getItem('secretary_notifications') || '[]');
    existingNotifications.unshift(notification);
    localStorage.setItem('secretary_notifications', JSON.stringify(existingNotifications));
}

function showSuccessModal(requestId) {
    const modal = document.getElementById('success-modal');
    const requestNumber = document.getElementById('request-number');
    
    if (requestNumber) {
        requestNumber.textContent = requestId;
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

// Auto-fill organization type based on name
document.addEventListener('DOMContentLoaded', () => {
    const orgNameField = document.getElementById('organization-name');
    const orgTypeField = document.getElementById('organization-type');
    
    if (orgNameField && orgTypeField) {
        orgNameField.addEventListener('input', (e) => {
            const name = e.target.value.toLowerCase();
            
            if (name.includes('مستشفى') || name.includes('عيادة') || name.includes('طبي')) {
                orgTypeField.value = 'hospital';
            } else if (name.includes('جامعة') || name.includes('مدرسة') || name.includes('كلية')) {
                orgTypeField.value = 'school';
            } else if (name.includes('وزارة') || name.includes('حكومي') || name.includes('بلدية')) {
                orgTypeField.value = 'government';
            }
        });
    }
});

// Export functions for global access
window.closeSuccessModal = closeSuccessModal;
