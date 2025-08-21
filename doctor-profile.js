// Doctor Profile Management System
let currentDoctorData = {
    id: 1,
    name: "د. أحمد المصري",
    specialty: "طبيب قلب",
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=870&q=80",
    active: true,
    whatsapp: "212600000001",
    price: 200,
    experience: 5,
    bio: "طبيب قلب متخصص مع خبرة واسعة في علاج أمراض القلب والأوعية الدموية.",
    education: "دكتوراه في الطب من جامعة محمد الخامس، تخصص أمراض القلب",
    languages: "العربية، الإنجليزية، الفرنسية"
};

document.addEventListener('DOMContentLoaded', () => {
    // Check which page we're on
    if (document.getElementById('doctors-selection-grid')) {
        // Doctor dashboard (selection page)
        initializeDoctorSelectionPage();
    } else if (document.getElementById('doctor-form')) {
        // Edit doctor page
        initializeDoctorEditPage();
    } else if (document.getElementById('doctor-profile-container')) {
        // Doctor profile page
        renderDoctorProfile();
    }
});

// Doctor Selection Page Functions
function initializeDoctorSelectionPage() {
    setupSpecialtyFilter();
    filterDoctorsList();
    setupAnimations();
}

function setupSpecialtyFilter() {
    const specialtyFilter = document.getElementById('specialty-filter');
    if (!specialtyFilter) return;

    // Get unique specialties
    const specialties = [...new Set(window.medConsultApp.doctors.map(d => d.specialty))];

    specialties.forEach(specialty => {
        const option = document.createElement('option');
        option.value = specialty;
        option.textContent = specialty;
        specialtyFilter.appendChild(option);
    });
}

function filterDoctorsList() {
    // Load fresh data from localStorage
    const savedData = localStorage.getItem('medichat_data');
    if (savedData) {
        try {
            window.medConsultApp.doctors = JSON.parse(savedData);
        } catch (e) {
            console.error('Error loading saved data:', e);
        }
    }

    const filteredDoctors = filterDoctorsData();
    updateDoctorsCount(filteredDoctors.length);
    renderDoctorsSelectionGrid(filteredDoctors);
}

function updateDoctorsCount(count) {
    const title = document.getElementById('doctors-count-title');
    if (count === 0) {
        title.textContent = 'لا يوجد أطباء';
    } else if (count === 1) {
        title.textContent = 'طبيب واحد';
    } else if (count === 2) {
        title.textContent = 'طبيبان';
    } else if (count <= 10) {
        title.textContent = `${count} أطباء`;
    } else {
        title.textContent = `${count} طبيباً`;
    }
}

function renderDoctorsSelectionGrid(doctors) {
    const container = document.getElementById('doctors-selection-grid');
    if (!container) return;

    // Load fresh data from localStorage
    const savedData = localStorage.getItem('medichat_data');
    if (savedData) {
        try {
            window.medConsultApp.doctors = JSON.parse(savedData);
            // Re-filter with fresh data
            doctors = filterDoctorsData();
        } catch (e) {
            console.error('Error loading saved data:', e);
        }
    }

    if (doctors.length === 0) {
        container.innerHTML = `
            <div class="no-doctors-found">
                <h3>لا يوجد أطباء</h3>
                <p>لم نجد أطباء يطابقون معايير البحث المحددة.</p>
                <button class="btn" onclick="clearDoctorsFilters()">مسح الفلاتر</button>
            </div>
        `;
        return;
    }

    const doctorsHtml = doctors.map(doctor => {
        const statusClass = doctor.active ? 'active' : 'inactive';
        const statusText = doctor.active ? 'متاح للاستشارة' : 'غير متاح حالياً';

        return `
            <div class="doctor-selection-card ${statusClass}" onclick="selectDoctor(${doctor.id})">
                <img src="${doctor.image}" alt="${doctor.name}" class="doctor-selection-image" loading="lazy">
                <div class="doctor-selection-content">
                    <h3>${doctor.name}</h3>
                    <p class="specialty">${doctor.specialty}</p>
                    <div class="doctor-selection-meta">
                        <span class="experience">خبرة ${doctor.experience || 'غير محدد'} سنوات</span>
                        <span class="price">50 درهم</span>
                    </div>
                    <div class="status-indicator">
                        <span class="status ${statusClass}">${statusText}</span>
                    </div>
                    <div class="selection-action">
                        <span class="edit-icon">✏️</span>
                        <span>انقر للتعديل</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = doctorsHtml;

    // Apply animations
    setTimeout(() => {
        const cards = container.querySelectorAll('.doctor-selection-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('fade-in');
            }, index * 100);
        });
    }, 100);
}

function filterDoctorsData() {
    const searchTerm = document.getElementById('doctors-search').value.toLowerCase();
    const specialtyFilter = document.getElementById('specialty-filter').value;
    const statusFilter = document.getElementById('status-filter').value;

    return window.medConsultApp.doctors.filter(doctor => {
        const matchesSearch = doctor.name.toLowerCase().includes(searchTerm);
        const matchesSpecialty = specialtyFilter === 'all' || doctor.specialty === specialtyFilter;
        const matchesStatus = statusFilter === 'all' ||
                            (statusFilter === 'active' && doctor.active) ||
                            (statusFilter === 'inactive' && !doctor.active);

        return matchesSearch && matchesSpecialty && matchesStatus;
    });
}

function selectDoctor(doctorId) {
    window.location.href = `edit-doctor.html?id=${doctorId}`;
}

function clearDoctorsFilters() {
    document.getElementById('doctors-search').value = '';
    document.getElementById('specialty-filter').value = 'all';
    document.getElementById('status-filter').value = 'all';
    filterDoctorsList();
}

// Edit Doctor Page Functions
function initializeDoctorEditPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = parseInt(urlParams.get('id'));

    if (!doctorId) {
        showError('لم يتم تحديد الطبيب');
        return;
    }

    const doctor = window.medConsultApp.getDoctorById(doctorId);
    if (!doctor) {
        showError('لم يتم العثور على الطبيب');
        return;
    }

    currentDoctorData = { ...doctor };
    loadDoctorData();
    setupEventListeners();
    setupRealTimePreview();
    updatePreview();
    updatePageTitle(doctor.name);
}

function updatePageTitle(doctorName) {
    document.title = `تعديل ${doctorName} - MediChat`;
    document.getElementById('page-title').textContent = `تعديل ملف ${doctorName}`;
    document.getElementById('doctor-name-breadcrumb').textContent = doctorName;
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

function initializeDoctorDashboard() {
    // This function is kept for backward compatibility
    // but is no longer used in the new system
}

function loadDoctorData() {
    document.getElementById('doctor-name').value = currentDoctorData.name;
    document.getElementById('specialty').value = currentDoctorData.specialty;
    document.getElementById('price').value = currentDoctorData.price;
    document.getElementById('experience').value = currentDoctorData.experience;
    document.getElementById('whatsapp').value = currentDoctorData.whatsapp;
    document.getElementById('image').value = currentDoctorData.image;
    document.getElementById('bio').value = currentDoctorData.bio || '';
    document.getElementById('education').value = currentDoctorData.education || '';
    document.getElementById('languages').value = currentDoctorData.languages || '';
    document.getElementById('status-switch').checked = currentDoctorData.active;
}

function setupEventListeners() {
    // Status switch
    const statusSwitch = document.getElementById('status-switch');
    const statusLabel = document.getElementById('status-label');

    statusSwitch.addEventListener('change', () => {
        const isActive = statusSwitch.checked;
        statusLabel.textContent = isActive ? 'متاح للاستشارة' : 'غير متاح حاليًا';
        currentDoctorData.active = isActive;
        updatePreview();

        // Show notification about visibility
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
            input.addEventListener('input', debounce(updatePreview, 300));

            // Add visual feedback for changes
            input.addEventListener('input', () => {
                input.style.borderColor = '#ffc107';
                setTimeout(() => {
                    input.style.borderColor = '';
                }, 1000);
            });
        }
    });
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
    if (previewPrice) previewPrice.textContent = `50 درهم للاستشارة`;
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

    // Update global app state
    if (window.medConsultApp) {
        window.medConsultApp.updateDoctor(currentDoctorData.id, currentDoctorData);
    }

    // Show success message
    showNotification('تم حفظ التغييرات بنجاح!', 'success');

    // Update preview
    updatePreview();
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

// Original profile rendering function for doctor.html
function renderDoctorProfile() {
    const container = document.getElementById('doctor-profile-container');
    if (!container) {
        console.error("Profile container not found!");
        return;
    }

    // Get doctor ID from URL query parameters
    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = parseInt(urlParams.get('id'));

    if (isNaN(doctorId)) {
        container.innerHTML = '<p class="error">معرّف الطبيب غير صالح. يرجى العودة إلى <a href="index.html">الصفحة الرئيسية</a>.</p>';
        return;
    }

    // Find the doctor in our mock data (assuming doctorsData is globally available from script.js)
    const doctor = doctorsData.find(d => d.id === doctorId);

    if (!doctor) {
        container.innerHTML = `<p class="error">عذرًا، لم نتمكن من العثور على طبيب بالمعرف ${doctorId}. يرجى العودة إلى <a href="index.html">الصفحة الرئيسية</a>.</p>`;
        return;
    }

    // Update the page title to the doctor's name
    document.title = `${doctor.name} - MedConsult`;

    // Generate and inject the profile HTML
    const profileHtml = `
        <div class="profile-card">
            <div class="profile-header">
                <img src="${doctor.image}" alt="صورة ${doctor.name}" class="profile-image">
                <div class="profile-title">
                    <h1>${doctor.name}</h1>
                    <p class="specialty">${doctor.specialty}</p>
                    <span class="status ${doctor.active ? 'active' : 'inactive'}">
                        ${doctor.active ? '● متاح للاستشارة' : '● غير متاح حاليًا'}
                    </span>
                </div>
            </div>
            <div class="profile-body">
                <h2>عن الطبيب</h2>
                <p>${doctor.bio || 'هنا نضع نبذة عن الطبيب، خبراته، شهاداته، والإنجازات التي حققها في مجاله الطبي لزيادة ثقة المريض.'}</p>
                <h2>تفاصيل الاستشارة</h2>
                <p><strong>سعر الاستشارة:</strong> ${doctor.price} درهم مغربي</p>
                <div class="profile-buttons">
                    <a href="https://wa.me/${doctor.whatsapp}?text=أرغب في حجز استشارة من موقع MedConsult" target="_blank" class="btn whatsapp-btn large-btn">ابدأ الاستشارة (واتساب)</a>
                    <a href="${doctor.paymentLink || 'https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C'}" target="_blank" class="btn pay-btn large-btn">ادفع الآن</a>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = profileHtml;
}