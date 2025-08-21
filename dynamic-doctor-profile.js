// Dynamic Doctor Profile JavaScript
let currentDoctor = null;

document.addEventListener('DOMContentLoaded', function() {
    // Ensure medConsultApp is available
    if (!window.medConsultApp) {
        window.medConsultApp = { doctors: [] };
    }
    
    // Load data from localStorage if available
    const savedData = localStorage.getItem('medichat_data');
    if (savedData) {
        try {
            window.medConsultApp.doctors = JSON.parse(savedData);
        } catch (e) {
            console.error('Error loading saved data:', e);
        }
    }
    
    // Initialize the page
    initializePage();
});

function initializePage() {
    // Get doctor ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = parseInt(urlParams.get('id'));
    
    if (!doctorId) {
        showError('معرف الطبيب غير صحيح');
        return;
    }
    
    // Load doctor data
    loadDoctorProfile(doctorId);
}

async function loadDoctorProfile(doctorId) {
    // Show loading state
    showLoading();

    let doctor = null;

    // Try to get doctor from simple database first
    if (window.simpleDB) {
        try {
            console.log('🔍 Loading doctor from simple database...');
            doctor = await window.simpleDB.getDoctorById(doctorId);
        } catch (error) {
            console.error('❌ Failed to load doctor from database:', error);
        }
    }

    // Fallback to localStorage if database fails or doctor not found
    if (!doctor) {
        console.log('📱 Loading doctor from localStorage...');
        const savedData = localStorage.getItem('medichat_data');
        if (savedData) {
            try {
                const doctors = JSON.parse(savedData);
                doctor = doctors.find(d => d.id === doctorId);
            } catch (e) {
                console.error('Error parsing localStorage data:', e);
            }
        }

        // Also check medConsultApp
        if (!doctor && window.medConsultApp && window.medConsultApp.doctors) {
            doctor = window.medConsultApp.doctors.find(d => d.id === doctorId);
        }
    }

    if (!doctor) {
        showError('لم يتم العثور على الطبيب المطلوب');
        return;
    }

    currentDoctor = doctor;

    // Populate doctor information
    populateDoctorInfo(doctor);

    // Load related doctors
    loadRelatedDoctors(doctor.specialty, doctor.id);

    // Show profile content
    showProfileContent();
}

function populateDoctorInfo(doctor) {
    // Update page title
    document.title = `${doctor.name} - Medrapide`;

    // Update page header title
    const pageTitle = document.getElementById('page-title');
    if (pageTitle) {
        pageTitle.textContent = doctor.name;
    }
    
    // Update doctor image
    const doctorImage = document.getElementById('doctor-image');
    if (doctorImage) {
        doctorImage.src = doctor.image;
        doctorImage.alt = `صورة ${doctor.name}`;
    }
    
    // Update doctor name
    const doctorName = document.getElementById('doctor-name');
    if (doctorName) {
        doctorName.textContent = doctor.name;
    }
    
    // Update doctor specialty
    const doctorSpecialty = document.getElementById('doctor-specialty');
    if (doctorSpecialty) {
        doctorSpecialty.textContent = doctor.specialty;
    }
    
    // Update doctor experience
    const doctorExperience = document.getElementById('doctor-experience');
    if (doctorExperience) {
        doctorExperience.textContent = `${doctor.experience} سنة`;
    }
    
    // Update doctor price
    const doctorPrice = document.getElementById('doctor-price');
    if (doctorPrice) {
        doctorPrice.textContent = `50 درهم`;
    }
    
    // Update doctor languages
    const doctorLanguages = document.getElementById('doctor-languages');
    if (doctorLanguages) {
        doctorLanguages.textContent = doctor.languages || 'العربية';
    }
    
    // Update doctor bio
    const doctorBio = document.getElementById('doctor-bio');
    if (doctorBio) {
        doctorBio.textContent = doctor.bio || `طبيب متخصص في ${doctor.specialty}`;
    }
    
    // Update doctor education
    const doctorEducation = document.getElementById('doctor-education');
    if (doctorEducation) {
        doctorEducation.textContent = doctor.education || 'دكتوراه في الطب';
    }
    
    // Update status badge
    const statusBadge = document.getElementById('doctor-status-badge');
    const statusText = document.getElementById('doctor-status-text');
    if (statusBadge && statusText) {
        if (doctor.active) {
            statusBadge.className = 'status-badge active';
            statusText.textContent = 'متاح للاستشارة';
        } else {
            statusBadge.className = 'status-badge inactive';
            statusText.textContent = 'غير متاح حالياً';
        }
    }
    
    // Update WhatsApp button
    const whatsappBtn = document.getElementById('whatsapp-btn');
    if (whatsappBtn) {
        const message = encodeURIComponent(`أرغب في حجز استشارة مع ${doctor.name} من موقع Medrapide`);
        whatsappBtn.href = `https://wa.me/${doctor.whatsapp}?text=${message}`;
    }
    
    // Update payment button
    const paymentBtn = document.getElementById('payment-btn');
    if (paymentBtn) {
        paymentBtn.href = doctor.paymentLink || 'https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C';
        // Add doctor info to payment button for tracking
        paymentBtn.setAttribute('data-doctor-id', doctor.id);
        paymentBtn.setAttribute('data-doctor-name', doctor.name);
        paymentBtn.setAttribute('data-doctor-specialty', doctor.specialty);
    }
}

function loadRelatedDoctors(specialty, currentDoctorId) {
    const relatedDoctorsContainer = document.getElementById('related-doctors-container');
    if (!relatedDoctorsContainer) return;
    
    // Find doctors with same specialty (excluding current doctor)
    const relatedDoctors = window.medConsultApp.doctors
        .filter(doctor => doctor.specialty === specialty && doctor.id !== currentDoctorId)
        .slice(0, 3); // Show max 3 related doctors
    
    if (relatedDoctors.length === 0) {
        relatedDoctorsContainer.innerHTML = '<p class="no-related-doctors">لا توجد أطباء آخرون في نفس التخصص حالياً</p>';
        return;
    }
    
    // Generate related doctors HTML
    const relatedDoctorsHTML = relatedDoctors.map(doctor => `
        <div class="related-doctor-card">
            <img src="${doctor.image}" alt="${doctor.name}" class="related-doctor-image">
            <div class="related-doctor-info">
                <h4>${doctor.name}</h4>
                <p>${doctor.specialty}</p>
                <div class="related-doctor-stats">
                    <span>${doctor.experience} سنة خبرة</span>
                    <span>50 درهم</span>
                </div>
                <a href="doctor.html?id=${doctor.id}" class="btn small-btn">عرض الملف</a>
            </div>
        </div>
    `).join('');
    
    relatedDoctorsContainer.innerHTML = relatedDoctorsHTML;
}

function showLoading() {
    document.getElementById('loading-state').style.display = 'block';
    document.getElementById('error-state').style.display = 'none';
    document.getElementById('doctor-profile-content').style.display = 'none';
}

function showError(message) {
    document.getElementById('loading-state').style.display = 'none';
    document.getElementById('error-state').style.display = 'block';
    document.getElementById('doctor-profile-content').style.display = 'none';
    
    const errorContent = document.querySelector('#error-state .error-content h2');
    if (errorContent) {
        errorContent.textContent = message;
    }
}

function showProfileContent() {
    document.getElementById('loading-state').style.display = 'none';
    document.getElementById('error-state').style.display = 'none';
    document.getElementById('doctor-profile-content').style.display = 'block';
}

// Add CSS for loading and error states
const additionalCSS = `
.loading-container {
    text-align: center;
    padding: 60px 20px;
}

.loading-spinner {
    width: 50px;
    height: 50px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid var(--primary-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto 20px;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.error-container {
    text-align: center;
    padding: 60px 20px;
}

.error-content {
    max-width: 500px;
    margin: 0 auto;
}

.error-content h2 {
    color: var(--danger-color);
    margin-bottom: 15px;
}

.related-doctors-section {
    margin-top: 40px;
    padding: 30px;
    background: var(--background-light);
    border-radius: var(--border-radius);
}

.related-doctors-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    margin-top: 20px;
}

.related-doctor-card {
    background: var(--background-white);
    border-radius: var(--border-radius);
    padding: 20px;
    text-align: center;
    box-shadow: var(--shadow);
    transition: transform 0.3s ease;
}

.related-doctor-card:hover {
    transform: translateY(-5px);
}

.related-doctor-image {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    object-fit: cover;
    margin-bottom: 15px;
}

.related-doctor-info h4 {
    margin: 0 0 5px 0;
    color: var(--primary-color);
}

.related-doctor-info p {
    margin: 0 0 10px 0;
    color: var(--text-light);
    font-size: 0.9rem;
}

.related-doctor-stats {
    display: flex;
    justify-content: space-between;
    margin-bottom: 15px;
    font-size: 0.85rem;
    color: var(--text-secondary);
}

.no-related-doctors {
    text-align: center;
    color: var(--text-light);
    font-style: italic;
}
`;

// Inject additional CSS
const style = document.createElement('style');
style.textContent = additionalCSS;
document.head.appendChild(style);

// Smart back navigation function
function smartGoBack() {
    // Check if user came from within the site
    const referrer = document.referrer;
    const currentDomain = window.location.origin;

    if (referrer && referrer.startsWith(currentDomain)) {
        // Check if user came from all-doctors page
        if (referrer.includes('all-doctors.html')) {
            // Go to top of all-doctors page
            window.location.href = 'all-doctors.html';
        } else {
            // User came from other pages (index, specialty, etc.), use history back
            window.history.back();
        }
    } else {
        // User came from external source or direct link, go to all doctors
        window.location.href = 'all-doctors.html';
    }
}

// Make function globally available
window.smartGoBack = smartGoBack;

// Function to track payment button clicks
function trackPaymentClick() {
    const paymentBtn = document.getElementById('payment-btn');
    if (!paymentBtn) return;

    const doctorId = paymentBtn.getAttribute('data-doctor-id');
    const doctorName = paymentBtn.getAttribute('data-doctor-name');
    const doctorSpecialty = paymentBtn.getAttribute('data-doctor-specialty');

    // Create payment notification for admin
    const notification = {
        id: 'payment_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        type: 'payment_click',
        title: 'نقرة على زر الدفع',
        message: `قام شخص بالضغط على زر الدفع للطبيب ${doctorName} (${doctorSpecialty})`,
        data: {
            doctorId: doctorId,
            doctorName: doctorName,
            doctorSpecialty: doctorSpecialty,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            pageUrl: window.location.href
        },
        timestamp: new Date().toISOString(),
        read: false
    };

    // Save notification to localStorage
    const existingNotifications = JSON.parse(localStorage.getItem('admin_notifications') || '[]');
    existingNotifications.unshift(notification);
    localStorage.setItem('admin_notifications', JSON.stringify(existingNotifications));

    console.log('💳 Payment click tracked:', {
        doctor: doctorName,
        specialty: doctorSpecialty,
        time: new Date().toLocaleString('ar')
    });

    // Show confirmation message to user
    showPaymentConfirmation();
}

// Function to show payment confirmation message
function showPaymentConfirmation() {
    // Create confirmation overlay
    const overlay = document.createElement('div');
    overlay.className = 'payment-confirmation-overlay';
    overlay.innerHTML = `
        <div class="payment-confirmation-modal">
            <div class="confirmation-icon">💳</div>
            <h3>تم تسجيل طلب الدفع</h3>
            <p>سيتم توجيهك إلى صفحة الدفع الآن</p>
            <p class="confirmation-note">تذكر أخذ لقطة شاشة بعد إتمام الدفع وإرسالها للطبيب</p>
            <button onclick="closePaymentConfirmation()" class="confirmation-btn">متابعة</button>
        </div>
    `;

    document.body.appendChild(overlay);

    // Auto close after 3 seconds
    setTimeout(() => {
        closePaymentConfirmation();
    }, 3000);
}

// Function to close payment confirmation
function closePaymentConfirmation() {
    const overlay = document.querySelector('.payment-confirmation-overlay');
    if (overlay) {
        overlay.remove();
    }
}

// Make functions globally available
window.trackPaymentClick = trackPaymentClick;
window.showPaymentConfirmation = showPaymentConfirmation;
window.closePaymentConfirmation = closePaymentConfirmation;
