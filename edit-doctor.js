// Edit Doctor Page Management
let currentDoctorData = {};

document.addEventListener('DOMContentLoaded', () => {
    // Ensure we have the global app object
    if (!window.medConsultApp) {
        window.medConsultApp = { doctors: [] };
    }

    // Load data from localStorage first
    const savedData = localStorage.getItem('medichat_data');
    if (savedData) {
        try {
            window.medConsultApp.doctors = JSON.parse(savedData);
        } catch (e) {
            console.error('Error loading saved data:', e);
        }
    }

    initializeEditDoctorPage();
});

function initializeEditDoctorPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = parseInt(urlParams.get('id'));
    const isAdminMode = urlParams.get('admin') === 'true';

    console.log('Initializing edit page for doctor ID:', doctorId, 'Admin mode:', isAdminMode);

    if (!doctorId) {
        showError('لم يتم تحديد الطبيب');
        return;
    }

    // Ensure getDoctorById function exists
    if (!window.medConsultApp.getDoctorById) {
        window.medConsultApp.getDoctorById = function(id) {
            return this.doctors.find(doctor => doctor.id === id);
        };
    }

    const doctor = window.medConsultApp.getDoctorById(doctorId);
    if (!doctor) {
        console.error('Doctor not found with ID:', doctorId);
        console.log('Available doctors:', window.medConsultApp.doctors);
        showError('لم يتم العثور على الطبيب');
        return;
    }

    currentDoctorData = { ...doctor };
    currentDoctorData.isAdminMode = isAdminMode;

    console.log('Doctor data loaded:', currentDoctorData);

    // Update page for admin mode
    if (isAdminMode) {
        updatePageForAdminMode();
        console.log('Admin mode activated');
    }

    loadDoctorData();
    setupEventListeners();
}

function updatePageForAdminMode() {
    console.log('Updating page for admin mode');

    // Update page title
    const pageTitle = document.querySelector('#page-title');
    if (pageTitle) {
        pageTitle.textContent = `تعديل بيانات الطبيب - ${currentDoctorData.name} (وضع الإدارة)`;
    }

    // Update breadcrumb
    const breadcrumbLinks = document.querySelectorAll('.breadcrumb-link');
    if (breadcrumbLinks.length > 1) {
        breadcrumbLinks[1].href = 'admin-dashboard.html';
        breadcrumbLinks[1].textContent = 'لوحة الإدارة';
    }

    // Add admin indicator at the top
    const pageHeader = document.querySelector('.page-header');
    if (pageHeader && !document.querySelector('.admin-mode-indicator')) {
        const adminIndicator = document.createElement('div');
        adminIndicator.className = 'admin-mode-indicator';
        adminIndicator.innerHTML = `
            <div style="background: linear-gradient(135deg, #dc3545, #c82333); color: white; padding: 15px 25px; border-radius: 12px; margin-bottom: 25px; text-align: center; font-weight: 600; box-shadow: 0 4px 15px rgba(220, 53, 69, 0.3);">
                🛡️ وضع الإدارة - لديك صلاحيات كاملة لتعديل جميع بيانات الطبيب
            </div>
        `;
        pageHeader.appendChild(adminIndicator);
    }

    // Update cancel button to go back to admin dashboard
    const cancelBtn = document.querySelector('.cancel-btn');
    if (cancelBtn) {
        cancelBtn.href = 'admin-dashboard.html';
        cancelBtn.textContent = 'العودة إلى لوحة الإدارة';
    }

    console.log('Admin mode page updates completed');
}

function updatePageTitle(doctorName) {
    document.title = `تعديل ${doctorName} - MediChat`;
    document.getElementById('page-title').textContent = `تعديل ملف ${doctorName}`;
    document.getElementById('doctor-name-breadcrumb').textContent = doctorName;
}

function loadDoctorData() {
    console.log('Loading doctor data:', currentDoctorData);

    // Populate form fields
    const nameField = document.getElementById('doctor-name');
    const specialtyField = document.getElementById('specialty');
    const priceField = document.getElementById('price');
    const experienceField = document.getElementById('experience');
    const whatsappField = document.getElementById('whatsapp');

    if (nameField) nameField.value = currentDoctorData.name || '';
    if (specialtyField) specialtyField.value = currentDoctorData.specialty || '';
    if (priceField) priceField.value = currentDoctorData.price || 50;
    if (experienceField) experienceField.value = currentDoctorData.experience || 1;
    if (whatsappField) whatsappField.value = currentDoctorData.whatsapp || '';
    const imageField = document.getElementById('image');
    const bioField = document.getElementById('bio');
    const educationField = document.getElementById('education');
    const languagesField = document.getElementById('languages');
    const statusSwitch = document.getElementById('status-switch');
    const statusLabel = document.getElementById('status-label');

    if (imageField) imageField.value = currentDoctorData.image || '';
    if (bioField) bioField.value = currentDoctorData.bio || '';
    if (educationField) educationField.value = currentDoctorData.education || '';
    if (languagesField) languagesField.value = currentDoctorData.languages || '';
    if (statusSwitch) {
        statusSwitch.checked = currentDoctorData.active;
        if (statusLabel) {
            statusLabel.textContent = currentDoctorData.active ? 'متاح للاستشارة' : 'غير متاح حاليًا';
        }
    }

    // Handle image display
    if (currentDoctorData.image) {
        const previewContainer = document.getElementById('image-preview');
        const previewImage = document.getElementById('preview-uploaded-image');
        const uploadArea = document.querySelector('.upload-area');

        if (previewContainer && previewImage && uploadArea) {
            previewImage.src = currentDoctorData.image;
            previewContainer.style.display = 'block';
            uploadArea.style.display = 'none';
        }
    }

    console.log('Doctor data loaded successfully into form');

    // Update preview after loading data
    updatePreview();
}

function setupEventListeners() {
    // Status switch with immediate effect
    const statusSwitch = document.getElementById('status-switch');
    const statusLabel = document.getElementById('status-label');
    
    statusSwitch.addEventListener('change', () => {
        const isActive = statusSwitch.checked;
        statusLabel.textContent = isActive ? 'متاح للاستشارة' : 'غير متاح حاليًا';

        // Update current data
        currentDoctorData.active = isActive;

        // Update directly in global doctors array
        const doctorIndex = window.medConsultApp.doctors.findIndex(d => d.id === currentDoctorData.id);
        if (doctorIndex !== -1) {
            window.medConsultApp.doctors[doctorIndex].active = isActive;
        }

        // Save to localStorage
        localStorage.setItem('medichat_data', JSON.stringify(window.medConsultApp.doctors));

        // Force immediate refresh of all displays
        if (typeof renderDoctorCards === 'function') {
            renderDoctorCards();
        }
        if (typeof renderSpecialties === 'function') {
            renderSpecialties();
        }

        // Update preview
        updatePreview();

        // Show notification
        showNotification(
            isActive ?
            'تم تنشيط حسابك. ستظهر بطاقتك في الصفحة الرئيسية.' :
            'تم إلغاء تنشيط حسابك. ستختفي بطاقتك من الصفحة الرئيسية.',
            isActive ? 'success' : 'warning'
        );
    });

    // Form submission
    document.getElementById('doctor-form').addEventListener('submit', handleFormSubmit);
    
    // Image file input
    document.getElementById('image-file').addEventListener('change', handleImageUpload);
}

function setupRealTimePreview() {
    const inputs = ['doctor-name', 'specialty', 'price', 'experience', 'image', 'bio'];

    inputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', () => {
                updatePreview();

                // Add visual feedback for changes
                input.style.borderColor = '#ffc107';
                setTimeout(() => {
                    input.style.borderColor = '';
                }, 1000);
            });
        }
    });

    // Setup image file upload
    const imageFileInput = document.getElementById('image-file');
    if (imageFileInput) {
        imageFileInput.addEventListener('change', handleImageUpload);
    }
}

function openImageUpload() {
    document.getElementById('image-file').click();
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showNotification('حجم الصورة كبير جداً. يرجى اختيار صورة أصغر من 5 ميجابايت.', 'error');
            return;
        }

        // Check file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
            showNotification('يرجى اختيار ملف صورة صحيح (PNG, JPG, JPEG).', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            const imageUrl = e.target.result;

            // Update hidden input
            document.getElementById('image').value = imageUrl;

            // Show preview
            const previewContainer = document.getElementById('image-preview');
            const previewImage = document.getElementById('preview-uploaded-image');
            const uploadArea = document.querySelector('.upload-area');

            if (previewContainer && previewImage && uploadArea) {
                previewImage.src = imageUrl;
                previewContainer.style.display = 'block';
                uploadArea.style.display = 'none';
            }

            // Update main preview
            updatePreview();
            showNotification('تم رفع الصورة بنجاح!', 'success');
        };
        reader.readAsDataURL(file);
    }
}

function updatePreview() {
    const previewName = document.getElementById('preview-name');
    const previewSpecialty = document.getElementById('preview-specialty');
    const previewExperience = document.getElementById('preview-experience');
    const previewPrice = document.getElementById('preview-price');
    const previewImage = document.getElementById('preview-image');
    const previewStatus = document.getElementById('preview-status');
    
    // Update preview elements
    if (previewName) previewName.textContent = document.getElementById('doctor-name').value || currentDoctorData.name;
    if (previewSpecialty) previewSpecialty.textContent = document.getElementById('specialty').value || currentDoctorData.specialty;
    if (previewExperience) previewExperience.textContent = `${document.getElementById('experience').value || currentDoctorData.experience} سنوات خبرة`;
    if (previewPrice) previewPrice.textContent = `${document.getElementById('price').value || currentDoctorData.price} درهم للاستشارة`;
    if (previewImage) previewImage.src = document.getElementById('image').value || currentDoctorData.image;
    
    // Update status
    const isActive = document.getElementById('status-switch').checked;
    if (previewStatus) {
        previewStatus.textContent = isActive ? 'متاح للاستشارة' : 'غير متاح حاليًا';
        previewStatus.className = `status ${isActive ? 'active' : 'inactive'}`;
    }
}

function handleFormSubmit(e) {
    e.preventDefault();

    // Store old specialty for comparison
    const oldSpecialty = currentDoctorData.specialty;

    // Collect form data
    const formData = {
        name: document.getElementById('doctor-name').value,
        specialty: document.getElementById('specialty').value,
        price: parseInt(document.getElementById('price').value),
        experience: parseInt(document.getElementById('experience').value),
        whatsapp: document.getElementById('whatsapp').value,
        image: document.getElementById('image').value,
        bio: document.getElementById('bio').value,
        education: document.getElementById('education').value,
        languages: document.getElementById('languages').value,
        active: document.getElementById('status-switch').checked
    };

    // Update current doctor data
    Object.assign(currentDoctorData, formData);

    // Update directly in global doctors array
    const doctorIndex = window.medConsultApp.doctors.findIndex(d => d.id === currentDoctorData.id);
    if (doctorIndex !== -1) {
        Object.assign(window.medConsultApp.doctors[doctorIndex], formData);
    }

    // Save to localStorage
    localStorage.setItem('medichat_data', JSON.stringify(window.medConsultApp.doctors));

    // Trigger comprehensive refresh of all displays
    refreshAllDisplays();

    // Check if specialty changed and show appropriate message
    if (oldSpecialty !== formData.specialty) {
        showNotification(`تم حفظ التغييرات بنجاح! تم نقل الطبيب إلى تخصص "${formData.specialty}"`, 'success');
    } else {
        showNotification('تم حفظ التغييرات بنجاح!', 'success');
    }

    // Update preview
    updatePreview();

    // Update page title if name changed
    updatePageTitle(formData.name);

    // If in admin mode, show additional confirmation
    if (currentDoctorData.isAdminMode) {
        setTimeout(() => {
            showNotification('تم تحديث جميع الصفحات والتخصصات تلقائياً', 'info');
        }, 1500);
    }
}

// Comprehensive refresh function
function refreshAllDisplays() {
    // Refresh main page displays
    if (typeof renderDoctorCards === 'function') {
        renderDoctorCards();
    }
    if (typeof renderSpecialties === 'function') {
        renderSpecialties();
    }

    // Refresh doctor profile page
    if (typeof filterDoctorsList === 'function') {
        filterDoctorsList();
    }

    // Refresh all doctors page
    if (typeof filterAllDoctors === 'function') {
        filterAllDoctors();
    }

    // Refresh admin dashboard
    if (typeof loadAdminStats === 'function') {
        loadAdminStats();
    }
    if (typeof filterDoctors === 'function') {
        filterDoctors();
    }

    // Refresh specialty pages
    if (typeof renderSpecialtyDoctors === 'function') {
        renderSpecialtyDoctors();
    }

    console.log('All displays refreshed after data update');
}

function openImageUpload() {
    document.getElementById('image-file').click();
}

function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const imageUrl = e.target.result;
            document.getElementById('image').value = imageUrl;
            updatePreview();
        };
        reader.readAsDataURL(file);
    }
}

function resetForm() {
    if (confirm('هل أنت متأكد من إعادة تعيين النموذج؟ ستفقد جميع التغييرات غير المحفوظة.')) {
        loadDoctorData();
        updatePreview();
        showNotification('تم إعادة تعيين النموذج', 'info');
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function showError(message) {
    const container = document.querySelector('.container');
    container.innerHTML = `
        <div class="error-message">
            <h3>خطأ</h3>
            <p>${message}</p>
            <a href="doctor-dashboard.html" class="btn">العودة إلى لوحة التحكم</a>
        </div>
    `;
}

// Debounce function to limit API calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
