// Join Us Form Handler
document.addEventListener('DOMContentLoaded', () => {
    initializeJoinUsPage();
});

function initializeJoinUsPage() {
    setupFormValidation();
    setupFormSubmission();
    setupAnimations();
}

function setupFormValidation() {
    const form = document.getElementById('join-us-form');
    const inputs = form.querySelectorAll('input[required], select[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    // Remove existing error
    clearFieldError(event);
    
    if (!value) {
        showFieldError(field, 'هذا الحقل مطلوب');
        return false;
    }
    
    // Specific validations
    switch (field.type) {
        case 'email':
            if (!isValidEmail(value)) {
                showFieldError(field, 'يرجى إدخال بريد إلكتروني صحيح');
                return false;
            }
            break;
        case 'tel':
            if (!isValidPhone(value)) {
                showFieldError(field, 'يرجى إدخال رقم هاتف صحيح');
                return false;
            }
            break;
    }
    
    return true;
}

function clearFieldError(event) {
    const field = event.target;
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
    field.classList.remove('error');
}

function showFieldError(field, message) {
    field.classList.add('error');
    
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    
    field.parentNode.appendChild(errorElement);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    // Accept various phone formats
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
}

function setupFormSubmission() {
    const form = document.getElementById('join-us-form');
    
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        const submitBtn = form.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';
        submitBtn.disabled = true;
        
        try {
            const formData = collectFormData();
            await submitApplication(formData);
            
            // Show success modal
            showSuccessModal();
            
            // Reset form
            form.reset();
            
        } catch (error) {
            console.error('Error submitting application:', error);
            showErrorMessage('حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.');
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}

function validateForm() {
    const form = document.getElementById('join-us-form');
    const requiredFields = form.querySelectorAll('input[required], select[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!validateField({ target: field })) {
            isValid = false;
        }
    });
    
    return isValid;
}

function collectFormData() {
    const form = document.getElementById('join-us-form');
    const formData = new FormData(form);
    
    return {
        name: formData.get('doctorName'),
        specialty: formData.get('doctorSpecialty'),
        phone: formData.get('doctorPhone'),
        email: formData.get('doctorEmail'),
        experience: formData.get('doctorExperience') || 'غير محدد',
        location: formData.get('doctorLocation') || 'غير محدد',
        message: formData.get('doctorMessage') || '',
        timestamp: new Date().toISOString(),
        status: 'pending'
    };
}

async function submitApplication(applicationData) {
    // Save to localStorage for admin dashboard
    const existingApplications = JSON.parse(localStorage.getItem('doctor_applications') || '[]');
    
    // Generate unique ID
    applicationData.id = 'app_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    existingApplications.push(applicationData);
    localStorage.setItem('doctor_applications', JSON.stringify(existingApplications));
    
    // Also save to notifications for admin
    const existingNotifications = JSON.parse(localStorage.getItem('admin_notifications') || '[]');
    
    const notification = {
        id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        type: 'doctor_application',
        title: 'طلب انضمام جديد',
        message: `طلب انضمام من ${applicationData.name} - ${applicationData.specialty}`,
        data: applicationData,
        timestamp: new Date().toISOString(),
        read: false
    };
    
    existingNotifications.unshift(notification);
    localStorage.setItem('admin_notifications', JSON.stringify(existingNotifications));
    
    console.log('✅ Application submitted successfully');
}

function showSuccessModal() {
    const modal = document.getElementById('success-modal');
    modal.style.display = 'block';
    
    // Close modal when clicking outside
    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeSuccessModal();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeSuccessModal();
        }
    });
}

function closeSuccessModal() {
    const modal = document.getElementById('success-modal');
    modal.style.display = 'none';
}

function showErrorMessage(message) {
    // Create error notification
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-notification';
    errorDiv.innerHTML = `
        <div class="error-content">
            <i class="fas fa-exclamation-triangle"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    document.body.appendChild(errorDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 5000);
}

function setupAnimations() {
    // Animate form elements on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    });
    
    const animatedElements = document.querySelectorAll('.form-card, .intro-card, .requirements-card');
    animatedElements.forEach(el => observer.observe(el));
}

// Close modal when clicking the X button
document.addEventListener('click', (event) => {
    if (event.target.classList.contains('close-modal')) {
        closeSuccessModal();
    }
});
