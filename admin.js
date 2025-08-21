// Admin Dashboard Management System
let filteredDoctors = [];

document.addEventListener('DOMContentLoaded', () => {
    // Wait for the global app to be available
    if (!window.medConsultApp) {
        console.error('MedConsult app is not available. Make sure script.js is loaded before admin.js');
        return;
    }

    filteredDoctors = [...window.medConsultApp.doctors];
    initializeAdminDashboard();
    loadNotifications();
    updateNotificationsBadge();

    // Ensure notifications modal is hidden on page load
    const notificationsModal = document.getElementById('notifications-modal');
    if (notificationsModal) {
        notificationsModal.style.display = 'none';
    }
});

function initializeAdminDashboard() {
    loadAdminStats();
    loadDoctorsGrid();
    setupEventListeners();
    setupRealTimeSearch();
    setupRealTimeUpdates();
    setupQuickEditForm();

    // Add auto-refresh every 30 seconds
    setInterval(() => {
        loadAdminStats();
    }, 30000);
}

function setupQuickEditForm() {
    // No longer needed - direct navigation to edit page
    console.log('Quick edit form setup skipped - using direct navigation');
}

// Quick edit function removed - using direct navigation to edit page

function openAddDoctorModal() {
    addNewDoctor();
}

function addNewDoctor() {
    // Generate new ID
    const maxId = Math.max(...window.medConsultApp.doctors.map(d => d.id), 0);
    const newId = maxId + 1;

    const newDoctor = {
        id: newId,
        name: "طبيب جديد",
        specialty: "طبيب عام",
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxواG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=870&q=80",
        active: true,
        whatsapp: "212600000000",
        price: 50,
        experience: 1,
        bio: "طبيب جديد في المنصة",
        education: "دكتوراه في الطب",
        languages: "العربية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C", // رابط الدفع الافتراضي
        showOnHomepage: false // New doctors don't show on homepage by default
    };

    // Add to doctors array
    window.medConsultApp.doctors.push(newDoctor);

    // Save to localStorage
    localStorage.setItem('medichat_data', JSON.stringify(window.medConsultApp.doctors));

    // Refresh all displays
    refreshAllDisplays();

    // Show success message
    showAdminNotification('تم إضافة طبيب جديد بنجاح!', 'success');

    // Open edit page for the new doctor
    setTimeout(() => {
        window.location.href = `edit-doctor.html?id=${newId}`;
    }, 1000);
}

function refreshAllDisplays() {
    // Force immediate refresh of all displays across the entire application

    // Main page displays
    if (typeof renderDoctorCards === 'function') {
        renderDoctorCards();
    }
    if (typeof renderSpecialties === 'function') {
        renderSpecialties();
    }

    // Doctor profile page
    if (typeof filterDoctors === 'function') {
        filterDoctors();
    }

    // All doctors page
    if (typeof filterDoctors === 'function') {
        filterDoctors();
    }

    // Admin dashboard
    loadAdminStats();
    filterDoctors();

    // Specialty pages
    if (typeof renderSpecialtyDoctors === 'function') {
        renderSpecialtyDoctors();
    }

    // Update specialty filters in all pages
    if (typeof setupSpecialtyFilter === 'function') {
        setupSpecialtyFilter();
    }

    console.log('All displays refreshed comprehensively');
}

// Delete doctor function
async function deleteDoctor(doctorId) {
    if (!confirm('هل أنت متأكد من حذف هذا الطبيب؟ لا يمكن التراجع عن هذا الإجراء.')) {
        return;
    }

    try {
        console.log(`🗑️ Deleting doctor with ID: ${doctorId}`);

        // Show loading message
        showAdminNotification('🔄 جاري حذف الطبيب من قاعدة البيانات...', 'info');

        // Try multiple database deletion methods
        let databaseDeleted = false;

        // Method 1: Try ultimate system
        if (typeof window.ultimateDeleteDoctor === 'function') {
            try {
                const result = await window.ultimateDeleteDoctor(doctorId);
                if (result.success) {
                    console.log('✅ Doctor deleted using ultimate system');
                    databaseDeleted = true;
                }
            } catch (error) {
                console.log('⚠️ Ultimate delete failed:', error);
            }
        }

        // Method 2: Try direct Supabase API
        if (!databaseDeleted && window.supabaseConfig) {
            try {
                const response = await fetch(`${window.supabaseConfig.url}/rest/v1/doctors?id=eq.${doctorId}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': window.supabaseConfig.anonKey,
                        'Authorization': `Bearer ${window.supabaseConfig.anonKey}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    console.log('✅ Doctor deleted from database via direct API');
                    databaseDeleted = true;
                } else {
                    console.log('⚠️ Direct API delete failed:', response.status);
                }
            } catch (error) {
                console.log('⚠️ Direct API delete error:', error);
            }
        }

        // Method 3: Try config-based deletion
        if (!databaseDeleted && window.ultimateConfig) {
            try {
                const response = await fetch(`${window.ultimateConfig.supabaseUrl}/rest/v1/doctors?id=eq.${doctorId}`, {
                    method: 'DELETE',
                    headers: {
                        'apikey': window.ultimateConfig.supabaseKey,
                        'Authorization': `Bearer ${window.ultimateConfig.supabaseKey}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    console.log('✅ Doctor deleted from database via config');
                    databaseDeleted = true;
                } else {
                    console.log('⚠️ Config-based delete failed:', response.status);
                }
            } catch (error) {
                console.log('⚠️ Config-based delete error:', error);
            }
        }

        // Remove from local storage and app data regardless of database result
        const currentDoctors = JSON.parse(localStorage.getItem('medichat_data') || '[]');
        const doctorToDelete = currentDoctors.find(d => d.id === parseInt(doctorId));
        const updatedDoctors = currentDoctors.filter(doctor => doctor.id !== parseInt(doctorId));

        // Save updated data
        localStorage.setItem('medichat_data', JSON.stringify(updatedDoctors));

        // Update global app data
        if (window.medConsultApp) {
            window.medConsultApp.doctors = updatedDoctors;
        }

        // Refresh all displays immediately
        refreshAllDisplays();

        // Show appropriate success message
        const doctorName = doctorToDelete ? doctorToDelete.name : `الطبيب رقم ${doctorId}`;
        if (databaseDeleted) {
            showAdminNotification(`✅ تم حذف ${doctorName} بنجاح من قاعدة البيانات وجميع صفحات الموقع`, 'success');
        } else {
            showAdminNotification(`⚠️ تم حذف ${doctorName} من الموقع محلياً. قد تحتاج لحذفه يدوياً من قاعدة البيانات`, 'warning');
        }

        console.log('✅ Doctor deleted successfully');

    } catch (error) {
        console.error('❌ Error deleting doctor:', error);
        showAdminNotification(`❌ فشل في حذف الطبيب: ${error.message}`, 'error');
    }
}

function setupRealTimeUpdates() {
    // Listen for doctor status changes
    window.addEventListener('doctorStatusChanged', (event) => {
        const { doctorId, newData } = event.detail;

        // Update admin dashboard immediately
        loadAdminStats();
        filterDoctors();

        // Show notification about the change
        const doctor = window.medConsultApp.getDoctorById(doctorId);
        if (doctor && newData.hasOwnProperty('active')) {
            showAdminNotification(
                `تم ${newData.active ? 'تنشيط' : 'إلغاء تنشيط'} الطبيب ${doctor.name}`,
                newData.active ? 'success' : 'warning'
            );
        }
    });
}

function setupEventListeners() {
    // Add doctor form submission
    document.getElementById('add-doctor-form').addEventListener('submit', handleAddDoctor);

    // Modal close events
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('add-doctor-modal');
        if (e.target === modal) {
            closeAddDoctorModal();
        }
    });
}

function loadAdminStats() {
    const totalDoctorsStat = document.getElementById('total-doctors-stat');
    const activeDoctorsStat = document.getElementById('active-doctors-stat');
    const inactiveDoctorsStat = document.getElementById('inactive-doctors-stat');
    const averagePriceStat = document.getElementById('average-price-stat');

    const doctors = window.medConsultApp.doctors;
    const totalDoctors = doctors.length;
    const activeDoctors = doctors.filter(d => d.active).length;
    const inactiveDoctors = totalDoctors - activeDoctors;
    const averagePrice = 50; // Fixed price for all doctors

    if (totalDoctorsStat) totalDoctorsStat.textContent = totalDoctors;
    if (activeDoctorsStat) activeDoctorsStat.textContent = activeDoctors;
    if (inactiveDoctorsStat) inactiveDoctorsStat.textContent = inactiveDoctors;
    if (averagePriceStat) averagePriceStat.textContent = `${averagePrice} درهم`;
}

function loadDoctorsGrid() {
    const grid = document.getElementById('doctors-grid');
    if (!grid) {
        console.error("Element with ID 'doctors-grid' not found.");
        return;
    }

    if (filteredDoctors.length === 0) {
        grid.innerHTML = '<p class="no-doctors">لا يوجد أطباء متاحون.</p>';
        return;
    }

    const cardsHtml = filteredDoctors.map(doctor => `
        <div class="admin-doctor-card ${doctor.active ? 'active' : 'inactive'}" data-doctor-id="${doctor.id}">
            <div class="card-header">
                <img src="${doctor.image}" alt="${doctor.name}" class="doctor-avatar">
                <div class="doctor-info">
                    <h3>${doctor.name}</h3>
                    <p class="specialty">${doctor.specialty}</p>
                    <span class="status ${doctor.active ? 'active' : 'inactive'}">
                        ${doctor.active ? '● متاح' : '● غير متاح'}
                    </span>
                </div>
            </div>
            <div class="card-body">
                <div class="doctor-details">
                    <p><strong>السعر:</strong> 50 درهم</p>
                    <p><strong>الواتساب:</strong> ${doctor.whatsapp}</p>
                    <p><strong>الخبرة:</strong> ${doctor.experience || 'غير محدد'} سنوات</p>
                </div>
            </div>
            <div class="card-actions">
                <button class="action-btn edit-btn" onclick="editDoctor(${doctor.id})" title="تعديل">
                    ✏️
                </button>
                <button class="action-btn toggle-btn ${doctor.active ? 'deactivate' : 'activate'}"
                        onclick="toggleDoctorStatus(${doctor.id})"
                        title="${doctor.active ? 'إلغاء التنشيط' : 'تنشيط'}">
                    ${doctor.active ? '⏸️' : '▶️'}
                </button>
                <button class="action-btn delete-btn" onclick="deleteDoctor(${doctor.id})" title="حذف">
                    🗑️
                </button>
                <button class="action-btn view-btn" onclick="viewDoctorProfile(${doctor.id})" title="عرض الملف">
                    👁️
                </button>
            </div>
        </div>
    `).join('');

    grid.innerHTML = cardsHtml;
}

function filterDoctors() {
    const statusFilter = document.getElementById('status-filter').value;
    const searchTerm = document.getElementById('search-input').value.toLowerCase();

    filteredDoctors = window.medConsultApp.doctors.filter(doctor => {
        const matchesStatus = statusFilter === 'all' ||
                            (statusFilter === 'active' && doctor.active) ||
                            (statusFilter === 'inactive' && !doctor.active);

        const matchesSearch = doctor.name.toLowerCase().includes(searchTerm) ||
                            doctor.specialty.toLowerCase().includes(searchTerm);

        return matchesStatus && matchesSearch;
    });

    loadDoctorsGrid();
}

function searchDoctors() {
    filterDoctors();
}

let currentEditingDoctorId = null;

function editDoctor(doctorId) {
    console.log('Admin editing doctor with ID:', doctorId);

    // Verify doctor exists
    const doctor = window.medConsultApp.getDoctorById(doctorId);
    if (!doctor) {
        console.error('Doctor not found for editing:', doctorId);
        showAdminNotification('لم يتم العثور على الطبيب', 'error');
        return;
    }

    console.log('Navigating to edit page for doctor:', doctor.name);

    // Direct navigation to doctor's control panel with admin mode
    window.location.href = `edit-doctor.html?id=${doctorId}&admin=true`;
}

function closeQuickEditModal() {
    document.getElementById('quick-edit-modal').style.display = 'none';
    currentEditingDoctorId = null;
}

function toggleDoctorStatus(doctorId) {
    const doctor = window.medConsultApp.getDoctorById(doctorId);
    if (!doctor) return;

    const newStatus = !doctor.active;

    // Update directly in global doctors array
    const doctorIndex = window.medConsultApp.doctors.findIndex(d => d.id === doctorId);
    if (doctorIndex !== -1) {
        window.medConsultApp.doctors[doctorIndex].active = newStatus;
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

    // Show notification
    showAdminNotification(
        `تم ${newStatus ? 'تنشيط' : 'إلغاء تنشيط'} الطبيب ${doctor.name}`,
        newStatus ? 'success' : 'warning'
    );

    // Update admin displays
    loadAdminStats();
    filterDoctors();
}

function deleteDoctor(doctorId) {
    const doctor = window.medConsultApp.getDoctorById(doctorId);
    if (!doctor) return;

    if (confirm(`هل أنت متأكد من حذف الطبيب ${doctor.name}؟ هذا الإجراء لا يمكن التراجع عنه.`)) {
        const index = window.medConsultApp.doctors.findIndex(d => d.id === doctorId);
        if (index !== -1) {
            window.medConsultApp.doctors.splice(index, 1);
            showAdminNotification(`تم حذف الطبيب ${doctor.name}`, 'info');
            window.medConsultApp.refreshDisplays();
            loadAdminStats();
            filterDoctors();
        }
    }
}

// Image upload functions for new doctor
function openNewDoctorImageUpload() {
    document.getElementById('new-doctor-image-file').click();
}

function handleNewDoctorImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showAdminNotification('حجم الصورة كبير جداً. يرجى اختيار صورة أصغر من 5 ميجابايت.', 'error');
            return;
        }

        // Check file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
            showAdminNotification('يرجى اختيار ملف صورة صحيح (PNG, JPG, JPEG).', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            const imageUrl = e.target.result;

            // Update hidden input
            document.getElementById('new-doctor-image').value = imageUrl;

            // Show preview
            const previewContainer = document.getElementById('new-doctor-image-preview');
            const previewImage = document.getElementById('new-doctor-preview-image');
            const uploadArea = document.querySelector('#add-doctor-modal .upload-area');

            if (previewContainer && previewImage && uploadArea) {
                previewImage.src = imageUrl;
                previewContainer.style.display = 'block';
                uploadArea.style.display = 'none';
            }

            showAdminNotification('تم رفع الصورة بنجاح!', 'success');
        };
        reader.readAsDataURL(file);
    }
}

// Setup event listeners for new doctor image upload
document.addEventListener('DOMContentLoaded', function() {
    const imageFileInput = document.getElementById('new-doctor-image-file');
    if (imageFileInput) {
        imageFileInput.addEventListener('change', handleNewDoctorImageUpload);
    }
});

function viewDoctorProfile(doctorId) {
    window.open(`doctor.html?id=${doctorId}`, '_blank');
}

// Modal functions
function openAddDoctorModal() {
    document.getElementById('add-doctor-modal').style.display = 'block';
}

function closeAddDoctorModal() {
    document.getElementById('add-doctor-modal').style.display = 'none';
    document.getElementById('add-doctor-form').reset();
}

async function handleAddDoctor(e) {
    e.preventDefault();

    // Validate required fields
    const name = document.getElementById('new-doctor-name').value.trim();
    const specialty = document.getElementById('new-doctor-specialty').value;
    const price = parseInt(document.getElementById('new-doctor-price').value);
    const experience = parseInt(document.getElementById('new-doctor-experience').value) || 1;
    const whatsapp = document.getElementById('new-doctor-whatsapp').value.trim();
    const image = document.getElementById('new-doctor-image').value;
    const bio = document.getElementById('new-doctor-bio').value.trim();
    const education = document.getElementById('new-doctor-education').value.trim();
    const languages = document.getElementById('new-doctor-languages').value.trim();

    if (!name || !specialty || !price || !whatsapp || !image) {
        showAdminNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    const formData = {
        id: Math.max(...window.medConsultApp.doctors.map(d => d.id)) + 1,
        name: name,
        specialty: specialty,
        price: price,
        experience: experience,
        whatsapp: whatsapp,
        image: image,
        active: true,
        bio: bio || `طبيب متخصص في ${specialty}`,
        education: education || "دكتوراه في الطب",
        languages: languages || "العربية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C",
        showOnHomepage: false
    };

    // Try to add to database using ultimate system
    try {
        console.log('💾 Attempting to add doctor using Ultimate Fix...');

        // Check if ultimate function is available
        if (typeof window.ultimateAddDoctor !== 'function') {
            console.error('❌ Ultimate function not available');
            throw new Error('Ultimate function not loaded');
        }

        const result = await window.ultimateAddDoctor(formData);
        console.log('📊 Ultimate result:', result);

        if (result.success) {
            if (result.source === 'database') {
                showAdminNotification(`✅ تم إضافة الطبيب ${formData.name} بنجاح في قاعدة البيانات! سيظهر في جميع صفحات الموقع.`, 'success');
            } else {
                showAdminNotification(`⚠️ تم إضافة الطبيب ${formData.name} محلياً فقط (قاعدة البيانات غير متاحة). سيظهر في جميع صفحات الموقع.`, 'warning');
            }
        } else {
            throw new Error(result.error || 'Failed to add doctor');
        }

    } catch (error) {
        console.error('❌ Failed to add doctor:', error);
        showAdminNotification(`❌ فشل في إضافة الطبيب: ${error.message}`, 'error');
        return; // Exit early on error
    }

    closeAddDoctorModal();

    // Force immediate refresh of all displays
    refreshAllDisplays();
    loadAdminStats();
    filterDoctors();

    // Trigger refresh on other pages if they exist
    setTimeout(() => {
        refreshAllDisplays();
    }, 500);
}

// Quick actions
function exportDoctorsData() {
    const dataStr = JSON.stringify(window.medConsultApp.doctors, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `doctors-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);

    showAdminNotification('تم تصدير البيانات بنجاح', 'success');
}

function refreshData() {
    // Add loading animation
    const refreshBtn = document.querySelector('.refresh-btn');
    const originalText = refreshBtn.innerHTML;
    refreshBtn.innerHTML = '<span class="loading"></span> جاري التحديث...';
    refreshBtn.disabled = true;

    // Simulate loading time
    setTimeout(() => {
        loadAdminStats();
        filterDoctors();
        showAdminNotification('تم تحديث البيانات', 'info');

        refreshBtn.innerHTML = originalText;
        refreshBtn.disabled = false;
    }, 1000);
}

// Add real-time search functionality
function setupRealTimeSearch() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(searchDoctors, 300));
    }
}

// Debounce function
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

function showAdminNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;

    // Add to page
    document.body.appendChild(notification);

    // Auto remove after 4 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 4000);
}

// Links Management Functions
function openLinksModal() {
    const modal = document.getElementById('linksModal');
    if (modal) {
        // Load current links
        loadCurrentLinks();

        // Load auto-save state
        loadAutoSaveState();

        // Show modal with animation
        modal.style.display = 'block';
        modal.style.visibility = 'visible';
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.8)';

        // Force reflow
        modal.offsetHeight;

        // Animate in
        setTimeout(() => {
            modal.style.transition = 'all 0.3s ease';
            modal.style.opacity = '1';
            modal.style.transform = 'scale(1)';
        }, 10);

        // Add escape key listener
        document.addEventListener('keydown', handleModalKeydown);

        // Prevent body scroll
        document.body.style.overflow = 'hidden';

        // Ensure buttons are visible
        setTimeout(() => {
            ensureButtonsVisible();
        }, 100);
    }
}

function loadAutoSaveState() {
    // Load auto-save preference from localStorage
    const autoSaveState = localStorage.getItem('medichat_auto_save') === 'true';

    // Wait for DOM to be ready
    setTimeout(() => {
        const autoSaveBtn = document.getElementById('auto-save-btn');
        const autoSaveText = autoSaveBtn?.querySelector('.auto-save-text');

        if (autoSaveBtn) {
            // Ensure button is visible
            autoSaveBtn.style.display = 'flex';

            if (autoSaveState) {
                autoSaveEnabled = true;
                autoSaveBtn.classList.add('active');
                if (autoSaveText) autoSaveText.textContent = 'الحفظ التلقائي مُفعل';
                const icon = autoSaveBtn.querySelector('.btn-icon');
                if (icon) icon.textContent = '✅';

                // Enable auto-save for inputs
                setTimeout(() => {
                    enableAutoSaveForInputs();
                }, 100);
            }
        }

        // Ensure all buttons are visible
        const allButtons = document.querySelectorAll('.footer-actions button');
        allButtons.forEach(btn => {
            btn.style.display = 'flex';
        });

        console.log('✅ Auto-save state loaded and buttons made visible');
    }, 200);
}

function closeLinksModal() {
    const modal = document.getElementById('linksModal');
    if (modal) {
        // Disable auto-save when closing modal
        if (autoSaveEnabled) {
            disableAutoSaveForInputs();
        }

        // Animate out
        modal.style.transition = 'all 0.3s ease';
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.8)';

        setTimeout(() => {
            modal.style.display = 'none';
            modal.style.transition = '';
        }, 300);

        // Remove escape key listener
        document.removeEventListener('keydown', handleModalKeydown);

        // Restore body scroll
        document.body.style.overflow = '';

        // Hide auto-save indicator if exists
        const indicator = document.getElementById('auto-save-indicator');
        if (indicator) {
            indicator.style.opacity = '0';
            indicator.style.transform = 'translateY(-20px)';
        }
    }
}

function handleModalKeydown(e) {
    if (e.key === 'Escape') {
        closeLinksModal();
    }
}

function ensureButtonsVisible() {
    // Make sure all buttons in the footer are visible
    const footerActions = document.querySelector('.footer-actions');
    const allButtons = document.querySelectorAll('.footer-actions button');

    if (footerActions) {
        footerActions.style.display = 'flex';
        footerActions.style.visibility = 'visible';
    }

    allButtons.forEach((button, index) => {
        button.style.display = 'flex';
        button.style.visibility = 'visible';
        button.style.opacity = '1';

        console.log(`Button ${index + 1} (${button.className}): Made visible`);
    });

    // Specifically check the save buttons
    const saveBtn = document.querySelector('.save-links-btn');
    const autoSaveBtn = document.getElementById('auto-save-btn');
    const cancelBtn = document.querySelector('.btn-secondary');

    if (saveBtn) {
        saveBtn.style.display = 'flex';
        console.log('✅ Save button made visible');
    } else {
        console.error('❌ Save button not found');
    }

    if (autoSaveBtn) {
        autoSaveBtn.style.display = 'flex';
        console.log('✅ Auto-save button made visible');
    } else {
        console.error('❌ Auto-save button not found');
    }

    if (cancelBtn) {
        cancelBtn.style.display = 'flex';
        console.log('✅ Cancel button made visible');
    } else {
        console.error('❌ Cancel button not found');
    }
}

// Click outside to close modal
document.addEventListener('click', function(e) {
    const modal = document.getElementById('linksModal');
    if (modal && e.target === modal) {
        closeLinksModal();
    }
});

function loadCurrentLinks() {
    // Load saved links from localStorage
    const savedLinks = JSON.parse(localStorage.getItem('medichat_links') || '{}');

    // Payment links
    const paypalInput = document.getElementById('paypal-link');
    if (paypalInput) {
        paypalInput.value = savedLinks.paypalLink || 'https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C';
        validateInput(paypalInput, 'paypal-status');
    }

    // Social media links
    const socialInputs = [
        { id: 'facebook-link', key: 'facebookLink', status: 'facebook-status' },
        { id: 'twitter-link', key: 'twitterLink', status: 'twitter-status' },
        { id: 'instagram-link', key: 'instagramLink', status: 'instagram-status' },
        { id: 'linkedin-link', key: 'linkedinLink', status: 'linkedin-status' }
    ];

    socialInputs.forEach(({ id, key, status }) => {
        const input = document.getElementById(id);
        if (input) {
            input.value = savedLinks[key] || '';
            validateInput(input, status);
            setupInputValidation(input, status);
        }
    });

    // Contact info
    const emailInput = document.getElementById('contact-email');
    if (emailInput) {
        emailInput.value = savedLinks.contactEmail || '';
        validateInput(emailInput, 'email-status');
        setupInputValidation(emailInput, 'email-status');
    }

    const phoneInput = document.getElementById('contact-phone');
    if (phoneInput) {
        phoneInput.value = savedLinks.contactPhone || '';
        validateInput(phoneInput, 'phone-status');
        setupInputValidation(phoneInput, 'phone-status');
    }

    // Setup validation for PayPal input
    if (paypalInput) {
        setupInputValidation(paypalInput, 'paypal-status');
    }

    // Show last updated info
    if (savedLinks.lastUpdated) {
        const lastUpdatedElement = document.getElementById('last-updated');
        if (lastUpdatedElement) {
            const date = new Date(savedLinks.lastUpdated);
            lastUpdatedElement.textContent = `آخر تحديث: ${date.toLocaleDateString('ar-SA')} ${date.toLocaleTimeString('ar-SA')}`;
        }
    }
}

function setupInputValidation(input, statusId) {
    input.addEventListener('input', () => {
        validateInput(input, statusId);
    });

    input.addEventListener('blur', () => {
        validateInput(input, statusId);
    });
}

function validateInput(input, statusId) {
    const statusElement = document.getElementById(statusId);
    if (!statusElement) return;

    const value = input.value.trim();

    // Clear previous status
    statusElement.className = 'input-status';
    statusElement.textContent = '';

    if (!value) {
        return; // Empty is okay
    }

    let isValid = false;

    if (input.type === 'email') {
        isValid = isValidEmail(value);
        statusElement.textContent = isValid ? '✓' : '✗';
    } else if (input.type === 'url' || input.id.includes('link')) {
        isValid = isValidUrl(value);
        statusElement.textContent = isValid ? '✓' : '✗';
    } else if (input.type === 'tel') {
        isValid = value.length > 5; // Basic phone validation
        statusElement.textContent = isValid ? '✓' : '✗';
    }

    statusElement.className = `input-status ${isValid ? 'valid' : 'invalid'}`;
}

function saveLinks() {
    try {
        // Show loading state
        const saveButton = document.querySelector('.save-links-btn');
        const originalText = saveButton.innerHTML;
        saveButton.innerHTML = '<span class="btn-icon">⏳</span> جاري الحفظ...';
        saveButton.disabled = true;

        // Collect all links
        const links = {
            paypalLink: document.getElementById('paypal-link')?.value.trim() || '',
            facebookLink: document.getElementById('facebook-link')?.value.trim() || '',
            twitterLink: document.getElementById('twitter-link')?.value.trim() || '',
            instagramLink: document.getElementById('instagram-link')?.value.trim() || '',
            linkedinLink: document.getElementById('linkedin-link')?.value.trim() || '',
            contactEmail: document.getElementById('contact-email')?.value.trim() || '',
            contactPhone: document.getElementById('contact-phone')?.value.trim() || '',
            lastUpdated: new Date().toISOString()
        };

        // Validate all inputs
        let hasErrors = false;
        const validationErrors = [];

        // Validate PayPal link
        if (links.paypalLink && !isValidUrl(links.paypalLink)) {
            validationErrors.push('رابط PayPal غير صحيح');
            hasErrors = true;
        }

        // Validate social media links
        const socialLinks = [
            { key: 'facebookLink', name: 'Facebook' },
            { key: 'twitterLink', name: 'Twitter' },
            { key: 'instagramLink', name: 'Instagram' },
            { key: 'linkedinLink', name: 'LinkedIn' }
        ];

        socialLinks.forEach(({ key, name }) => {
            if (links[key] && !isValidUrl(links[key])) {
                validationErrors.push(`رابط ${name} غير صحيح`);
                hasErrors = true;
            }
        });

        // Validate email
        if (links.contactEmail && !isValidEmail(links.contactEmail)) {
            validationErrors.push('البريد الإلكتروني غير صحيح');
            hasErrors = true;
        }

        // Validate phone
        if (links.contactPhone && links.contactPhone.length < 5) {
            validationErrors.push('رقم الهاتف غير صحيح');
            hasErrors = true;
        }

        if (hasErrors) {
            showAdminNotification(`❌ يرجى تصحيح الأخطاء التالية:\n${validationErrors.join('\n')}`, 'error');

            // Restore button
            saveButton.innerHTML = originalText;
            saveButton.disabled = false;
            return;
        }

        // Save to localStorage
        localStorage.setItem('medichat_links', JSON.stringify(links));

        // Update all pages immediately
        updateLinksInAllPages(links);

        // Show success animation
        saveButton.innerHTML = '<span class="btn-icon">✅</span> تم الحفظ!';

        setTimeout(() => {
            // Close modal
            closeLinksModal();

            // Show success message
            showAdminNotification('✅ تم حفظ الروابط وتطبيقها في جميع صفحات الموقع بنجاح!', 'success');

            // Restore button
            saveButton.innerHTML = originalText;
            saveButton.disabled = false;
        }, 1000);

        console.log('✅ Links saved successfully:', links);

    } catch (error) {
        console.error('❌ Error saving links:', error);
        showAdminNotification(`❌ فشل في حفظ الروابط: ${error.message}`, 'error');

        // Restore button
        const saveButton = document.querySelector('.save-links-btn');
        if (saveButton) {
            saveButton.innerHTML = '<span class="btn-icon">💾</span> حفظ التغييرات';
            saveButton.disabled = false;
        }
    }
}

function updateLinksInAllPages(links) {
    console.log('🔄 Updating links in all pages...', links);

    // Update PayPal links in all payment buttons
    const paymentButtons = document.querySelectorAll('a[href*="paypal.com"], .payment-btn, .consult-btn');
    console.log(`Found ${paymentButtons.length} payment buttons to update`);

    paymentButtons.forEach((button, index) => {
        if (links.paypalLink) {
            const oldHref = button.href;
            button.href = links.paypalLink;
            console.log(`Updated payment button ${index + 1}: ${oldHref} → ${links.paypalLink}`);
        }
    });

    // Update social media links in footer
    updateSocialMediaLinks(links);

    // Update contact information
    updateContactInfo(links);

    // Update footer in all possible locations
    updateFooterInAllLocations(links);

    // Trigger update in other pages via storage event
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'medichat_links',
        newValue: JSON.stringify(links)
    }));

    // Force refresh of current page displays
    if (typeof refreshCurrentPageDisplays === 'function') {
        refreshCurrentPageDisplays();
    }

    // Force update footer if it exists
    if (typeof renderFooter === 'function') {
        renderFooter();
    }

    console.log('✅ Links updated successfully in all pages');
}

function updateFooterInAllLocations(links) {
    // Update contact info in all possible selectors
    const emailSelectors = [
        'a[href^="mailto:"]',
        '.contact-email',
        '.footer-email',
        '#contact-email',
        '.email-link'
    ];

    const phoneSelectors = [
        'a[href^="tel:"]',
        '.contact-phone',
        '.footer-phone',
        '#contact-phone',
        '.phone-link'
    ];

    // Update email links
    emailSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            if (links.contactEmail) {
                element.href = `mailto:${links.contactEmail}`;
                if (element.textContent && element.textContent.includes('@')) {
                    element.textContent = links.contactEmail;
                }
                console.log(`Updated email link: ${selector}`);
            }
        });
    });

    // Update phone links
    phoneSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            if (links.contactPhone) {
                element.href = `tel:${links.contactPhone}`;
                if (element.textContent && (element.textContent.includes('+') || element.textContent.includes('0'))) {
                    element.textContent = links.contactPhone;
                }
                console.log(`Updated phone link: ${selector}`);
            }
        });
    });
}

function updateSocialMediaLinks(links) {
    // Update Facebook link
    const facebookLinks = document.querySelectorAll('a[href*="facebook.com"], .facebook-link');
    facebookLinks.forEach(link => {
        if (links.facebookLink) {
            link.href = links.facebookLink;
            link.style.display = 'inline-block';
        } else {
            link.style.display = 'none';
        }
    });

    // Update Twitter link
    const twitterLinks = document.querySelectorAll('a[href*="twitter.com"], .twitter-link');
    twitterLinks.forEach(link => {
        if (links.twitterLink) {
            link.href = links.twitterLink;
            link.style.display = 'inline-block';
        } else {
            link.style.display = 'none';
        }
    });

    // Update Instagram link
    const instagramLinks = document.querySelectorAll('a[href*="instagram.com"], .instagram-link');
    instagramLinks.forEach(link => {
        if (links.instagramLink) {
            link.href = links.instagramLink;
            link.style.display = 'inline-block';
        } else {
            link.style.display = 'none';
        }
    });

    // Update LinkedIn link
    const linkedinLinks = document.querySelectorAll('a[href*="linkedin.com"], .linkedin-link');
    linkedinLinks.forEach(link => {
        if (links.linkedinLink) {
            link.href = links.linkedinLink;
            link.style.display = 'inline-block';
        } else {
            link.style.display = 'none';
        }
    });


}

function updateContactInfo(links) {
    // Update email links
    const emailLinks = document.querySelectorAll('a[href^="mailto:"], .contact-email');
    emailLinks.forEach(link => {
        if (links.contactEmail) {
            link.href = `mailto:${links.contactEmail}`;
            link.textContent = links.contactEmail;
        }
    });

    // Update phone links
    const phoneLinks = document.querySelectorAll('a[href^="tel:"], .contact-phone');
    phoneLinks.forEach(link => {
        if (links.contactPhone) {
            link.href = `tel:${links.contactPhone}`;
            link.textContent = links.contactPhone;
        }
    });
}

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Auto-save functionality
let autoSaveEnabled = false;
let autoSaveTimeout = null;

function toggleAutoSave() {
    const autoSaveBtn = document.getElementById('auto-save-btn');
    const autoSaveText = autoSaveBtn.querySelector('.auto-save-text');

    autoSaveEnabled = !autoSaveEnabled;

    // Save auto-save preference
    localStorage.setItem('medichat_auto_save', autoSaveEnabled.toString());

    if (autoSaveEnabled) {
        autoSaveBtn.classList.add('active');
        autoSaveText.textContent = 'الحفظ التلقائي مُفعل';
        autoSaveBtn.querySelector('.btn-icon').textContent = '✅';

        // Enable auto-save for all inputs
        enableAutoSaveForInputs();

        showAdminNotification('✅ تم تفعيل الحفظ التلقائي - ستُحفظ التغييرات تلقائياً كل ثانيتين', 'success');
    } else {
        autoSaveBtn.classList.remove('active');
        autoSaveText.textContent = 'تفعيل الحفظ التلقائي';
        autoSaveBtn.querySelector('.btn-icon').textContent = '🔄';

        // Disable auto-save
        disableAutoSaveForInputs();

        showAdminNotification('⚠️ تم إلغاء الحفظ التلقائي - يجب الحفظ يدوياً', 'warning');
    }
}

function enableAutoSaveForInputs() {
    const inputs = document.querySelectorAll('#linksModal input');
    inputs.forEach(input => {
        input.addEventListener('input', handleAutoSave);
        input.addEventListener('blur', handleAutoSave);
    });
}

function disableAutoSaveForInputs() {
    const inputs = document.querySelectorAll('#linksModal input');
    inputs.forEach(input => {
        input.removeEventListener('input', handleAutoSave);
        input.removeEventListener('blur', handleAutoSave);
    });

    // Clear any pending auto-save
    if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
        autoSaveTimeout = null;
    }
}

function handleAutoSave() {
    if (!autoSaveEnabled) return;

    // Clear previous timeout
    if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
    }

    // Set new timeout for auto-save (2 seconds after last change)
    autoSaveTimeout = setTimeout(() => {
        autoSaveLinks();
    }, 2000);
}

function autoSaveLinks() {
    if (!autoSaveEnabled) return;

    try {
        // Collect all links (same as saveLinks but without UI feedback)
        const links = {
            paypalLink: document.getElementById('paypal-link')?.value.trim() || '',
            facebookLink: document.getElementById('facebook-link')?.value.trim() || '',
            twitterLink: document.getElementById('twitter-link')?.value.trim() || '',
            instagramLink: document.getElementById('instagram-link')?.value.trim() || '',
            linkedinLink: document.getElementById('linkedin-link')?.value.trim() || '',
            contactEmail: document.getElementById('contact-email')?.value.trim() || '',
            contactPhone: document.getElementById('contact-phone')?.value.trim() || '',
            lastUpdated: new Date().toISOString(),
            autoSaved: true
        };

        // Basic validation (don't auto-save if there are errors)
        let hasErrors = false;

        if (links.paypalLink && !isValidUrl(links.paypalLink)) hasErrors = true;
        if (links.facebookLink && !isValidUrl(links.facebookLink)) hasErrors = true;
        if (links.twitterLink && !isValidUrl(links.twitterLink)) hasErrors = true;
        if (links.instagramLink && !isValidUrl(links.instagramLink)) hasErrors = true;
        if (links.linkedinLink && !isValidUrl(links.linkedinLink)) hasErrors = true;
        if (links.contactEmail && !isValidEmail(links.contactEmail)) hasErrors = true;
        if (links.contactPhone && links.contactPhone.length > 0 && links.contactPhone.length < 5) hasErrors = true;

        if (hasErrors) {
            console.log('⚠️ Auto-save skipped due to validation errors');
            return;
        }

        // Save to localStorage
        localStorage.setItem('medichat_links', JSON.stringify(links));

        // Update all pages immediately
        updateLinksInAllPages(links);

        // Force update in other tabs/windows
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'medichat_links',
            newValue: JSON.stringify(links),
            oldValue: localStorage.getItem('medichat_links')
        }));

        // Show subtle notification
        showAutoSaveNotification();

        console.log('✅ Links auto-saved successfully and broadcasted to all pages');

    } catch (error) {
        console.error('❌ Auto-save error:', error);
    }
}

function showAutoSaveNotification() {
    // Create or update auto-save indicator
    let indicator = document.getElementById('auto-save-indicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'auto-save-indicator';
        indicator.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #28a745, #20c997);
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            font-size: 14px;
            font-weight: 600;
            box-shadow: 0 4px 15px rgba(40, 167, 69, 0.3);
            z-index: 10000;
            opacity: 0;
            transform: translateY(-20px);
            transition: all 0.3s ease;
        `;
        document.body.appendChild(indicator);
    }

    indicator.innerHTML = '✅ تم الحفظ تلقائياً';
    indicator.style.opacity = '1';
    indicator.style.transform = 'translateY(0)';

    // Hide after 2 seconds
    setTimeout(() => {
        indicator.style.opacity = '0';
        indicator.style.transform = 'translateY(-20px)';
    }, 2000);
}

// Auto-load and apply links on page load
document.addEventListener('DOMContentLoaded', function() {
    // Load and apply saved links
    const savedLinks = JSON.parse(localStorage.getItem('medichat_links') || '{}');
    if (Object.keys(savedLinks).length > 0) {
        console.log('🔄 Auto-applying saved links on page load');
        updateLinksInAllPages(savedLinks);
    }
});

// Listen for storage changes from other tabs
window.addEventListener('storage', function(e) {
    if (e.key === 'medichat_links' && e.newValue) {
        console.log('🔄 Links updated from another tab');
        const links = JSON.parse(e.newValue);
        updateLinksInAllPages(links);
    }

    // Listen for new notifications
    if (e.key === 'admin_notifications' && e.newValue) {
        console.log('🔔 New notification received');
        updateNotificationsBadge();
    }
});

// ===== NOTIFICATIONS SYSTEM =====
let currentNotificationsTab = 'all';

function loadNotifications() {
    const notifications = JSON.parse(localStorage.getItem('admin_notifications') || '[]');
    console.log('📋 Loaded notifications:', notifications.length);
    return notifications;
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

    // Mark notifications as read when opened
    setTimeout(() => {
        markAllAsRead();
    }, 1000);
}

function closeNotificationsModal() {
    const modal = document.getElementById('notifications-modal');
    modal.style.display = 'none';
}

function showNotificationsTab(tab, element) {
    currentNotificationsTab = tab;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    if (element) {
        element.classList.add('active');
    } else {
        // Find the button by tab name
        const buttons = document.querySelectorAll('.tab-btn');
        buttons.forEach(btn => {
            if ((tab === 'all' && btn.textContent.includes('الكل')) ||
                (tab === 'applications' && btn.textContent.includes('طلبات')) ||
                (tab === 'system' && btn.textContent.includes('النظام'))) {
                btn.classList.add('active');
            }
        });
    }

    loadNotificationsList();
}

function loadNotificationsList() {
    const notifications = loadNotifications();
    const container = document.getElementById('notifications-list');
    const noNotifications = document.getElementById('no-notifications');

    let filteredNotifications = notifications;

    // Filter by tab
    if (currentNotificationsTab === 'applications') {
        filteredNotifications = notifications.filter(n => n.type === 'doctor_application');
    } else if (currentNotificationsTab === 'mail') {
        filteredNotifications = notifications.filter(n => n.type === 'mail');
    } else if (currentNotificationsTab === 'system') {
        filteredNotifications = notifications.filter(n => n.type !== 'doctor_application' && n.type !== 'mail');
    }

    // Update tab counts
    updateTabCounts(notifications);

    if (filteredNotifications.length === 0) {
        container.style.display = 'none';
        noNotifications.style.display = 'block';
        return;
    }

    container.style.display = 'block';
    noNotifications.style.display = 'none';

    const notificationsHtml = filteredNotifications.map(notification => {
        const timeAgo = getTimeAgo(notification.timestamp);
        const readClass = notification.read ? 'read' : 'unread';
        const statusClass = getNotificationStatus(notification);

        return `
            <div class="notification-item ${readClass}" data-id="${notification.id}" onclick="toggleNotificationExpansion('${notification.id}')">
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

                <div class="notification-preview">${notification.message}</div>

                <div class="notification-full-content" id="content-${notification.id}">
                    ${getNotificationFullContent(notification)}
                </div>

                ${notification.type === 'doctor_application' ? `
                    <div class="notification-actions">
                        <button class="btn small-btn" onclick="event.stopPropagation(); viewDoctorApplication('${notification.data.id}')">
                            <i class="fas fa-eye"></i> عرض التفاصيل
                        </button>
                        ${notification.data.status === 'pending' ? `
                            <button class="btn small-btn success" onclick="event.stopPropagation(); approveDoctorApplication('${notification.data.id}')">
                                <i class="fas fa-check"></i> قبول
                            </button>
                            <button class="btn small-btn danger" onclick="event.stopPropagation(); rejectDoctorApplication('${notification.data.id}')">
                                <i class="fas fa-times"></i> رفض
                            </button>
                        ` : ''}
                    </div>
                ` : ''}

                <div class="notification-footer">
                    <div class="notification-status ${statusClass}">
                        ${getStatusText(notification)}
                    </div>
                    <div>
                        <button class="expand-btn" onclick="event.stopPropagation(); toggleNotificationExpansion('${notification.id}')">
                            <span id="expand-text-${notification.id}">عرض المزيد</span>
                            <i id="expand-icon-${notification.id}" class="fas fa-chevron-down"></i>
                        </button>
                        <button class="btn-link" onclick="event.stopPropagation(); deleteNotification('${notification.id}')">
                            <i class="fas fa-trash"></i> حذف
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = notificationsHtml;
}

function getNotificationIcon(type) {
    const icons = {
        'doctor_application': '👨‍⚕️',
        'payment_click': '💳',
        'mail': '📧',
        'system': '⚙️',
        'warning': '⚠️',
        'info': 'ℹ️',
        'success': '✅'
    };
    return icons[type] || '🔔';
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));

    if (diffInMinutes < 1) return 'الآن';
    if (diffInMinutes < 60) return `منذ ${diffInMinutes} دقيقة`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `منذ ${diffInHours} ساعة`;

    const diffInDays = Math.floor(diffInHours / 24);
    return `منذ ${diffInDays} يوم`;
}

function markAllAsRead() {
    const notifications = loadNotifications();
    notifications.forEach(n => n.read = true);
    localStorage.setItem('admin_notifications', JSON.stringify(notifications));
    updateNotificationsBadge();
    loadNotificationsList();
}

function clearAllNotifications() {
    if (confirm('هل أنت متأكد من حذف جميع الإشعارات؟')) {
        localStorage.setItem('admin_notifications', JSON.stringify([]));
        updateNotificationsBadge();
        loadNotificationsList();
    }
}

function deleteNotification(notificationId) {
    const notifications = loadNotifications();
    const updatedNotifications = notifications.filter(n => n.id !== notificationId);
    localStorage.setItem('admin_notifications', JSON.stringify(updatedNotifications));
    updateNotificationsBadge();
    loadNotificationsList();
}

function viewDoctorApplication(applicationId) {
    const applications = JSON.parse(localStorage.getItem('doctor_applications') || '[]');
    const application = applications.find(app => app.id === applicationId);

    if (!application) {
        alert('لم يتم العثور على الطلب');
        return;
    }

    const details = `
الاسم: ${application.name}
التخصص: ${application.specialty}
الهاتف: ${application.phone}
البريد الإلكتروني: ${application.email}
سنوات الخبرة: ${application.experience}
المدينة: ${application.location}
الرسالة: ${application.message || 'لا توجد رسالة'}
تاريخ التقديم: ${new Date(application.timestamp).toLocaleString('ar')}
    `;

    alert(details);
}

function approveDoctorApplication(applicationId) {
    if (confirm('هل تريد قبول هذا الطلب؟')) {
        // Here you would typically add the doctor to the system
        // For now, we'll just mark it as approved
        updateApplicationStatus(applicationId, 'approved');
        alert('تم قبول الطلب بنجاح');
    }
}

function rejectDoctorApplication(applicationId) {
    if (confirm('هل تريد رفض هذا الطلب؟')) {
        updateApplicationStatus(applicationId, 'rejected');
        alert('تم رفض الطلب');
    }
}

function updateApplicationStatus(applicationId, status) {
    const applications = JSON.parse(localStorage.getItem('doctor_applications') || '[]');
    const application = applications.find(app => app.id === applicationId);

    if (application) {
        application.status = status;
        application.processedAt = new Date().toISOString();
        localStorage.setItem('doctor_applications', JSON.stringify(applications));

        // Update notification status instead of removing it
        const notifications = loadNotifications();
        const notification = notifications.find(n =>
            n.type === 'doctor_application' && n.data.id === applicationId
        );

        if (notification) {
            notification.data.status = status;
            notification.read = true;
            localStorage.setItem('admin_notifications', JSON.stringify(notifications));
        }

        updateNotificationsBadge();
        loadNotificationsList();
    }
}

// New helper functions for enhanced notifications
function updateTabCounts(notifications) {
    const allCount = notifications.filter(n => !n.read).length;
    const applicationsCount = notifications.filter(n => n.type === 'doctor_application' && !n.read).length;
    const mailCount = notifications.filter(n => n.type === 'mail' && !n.read).length;
    const systemCount = notifications.filter(n => n.type !== 'doctor_application' && n.type !== 'mail' && !n.read).length;

    const allCountEl = document.getElementById('all-count');
    const applicationsCountEl = document.getElementById('applications-count');
    const mailCountEl = document.getElementById('mail-count');
    const systemCountEl = document.getElementById('system-count');

    if (allCountEl) allCountEl.textContent = allCount > 0 ? allCount : '';
    if (applicationsCountEl) applicationsCountEl.textContent = applicationsCount > 0 ? applicationsCount : '';
    if (mailCountEl) mailCountEl.textContent = mailCount > 0 ? mailCount : '';
    if (systemCountEl) systemCountEl.textContent = systemCount > 0 ? systemCount : '';
}

function toggleNotificationExpansion(notificationId) {
    const content = document.getElementById(`content-${notificationId}`);
    const expandText = document.getElementById(`expand-text-${notificationId}`);
    const expandIcon = document.getElementById(`expand-icon-${notificationId}`);
    const notificationItem = document.querySelector(`[data-id="${notificationId}"]`);

    if (content && expandText && expandIcon) {
        const isExpanded = content.classList.contains('show');

        if (isExpanded) {
            content.classList.remove('show');
            expandText.textContent = 'عرض المزيد';
            expandIcon.className = 'fas fa-chevron-down';
            notificationItem.classList.remove('expanded');
        } else {
            content.classList.add('show');
            expandText.textContent = 'عرض أقل';
            expandIcon.className = 'fas fa-chevron-up';
            notificationItem.classList.add('expanded');

            // Mark as read when expanded
            markNotificationAsRead(notificationId);
        }
    }
}

function markNotificationAsRead(notificationId) {
    const notifications = loadNotifications();
    const notification = notifications.find(n => n.id === notificationId);

    if (notification && !notification.read) {
        notification.read = true;
        localStorage.setItem('admin_notifications', JSON.stringify(notifications));
        updateNotificationsBadge();

        // Update the notification item appearance
        const notificationItem = document.querySelector(`[data-id="${notificationId}"]`);
        if (notificationItem) {
            notificationItem.classList.remove('unread');
            notificationItem.classList.add('read');

            // Remove unread indicator
            const unreadIndicator = notificationItem.querySelector('.unread-indicator');
            if (unreadIndicator) {
                unreadIndicator.remove();
            }
        }
    }
}

function getNotificationFullContent(notification) {
    if (notification.type === 'doctor_application') {
        const data = notification.data;
        return `
            <div class="application-details">
                <h4>تفاصيل طلب الانضمام</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <strong>الاسم:</strong> ${data.name}
                    </div>
                    <div class="detail-item">
                        <strong>التخصص:</strong> ${data.specialty}
                    </div>
                    <div class="detail-item">
                        <strong>الهاتف:</strong> ${data.phone}
                    </div>
                    <div class="detail-item">
                        <strong>البريد الإلكتروني:</strong> ${data.email}
                    </div>
                    <div class="detail-item">
                        <strong>سنوات الخبرة:</strong> ${data.experience}
                    </div>
                    <div class="detail-item">
                        <strong>المدينة:</strong> ${data.location}
                    </div>
                    ${data.message ? `
                        <div class="detail-item full-width">
                            <strong>الرسالة:</strong>
                            <p>${data.message}</p>
                        </div>
                    ` : ''}
                    <div class="detail-item">
                        <strong>تاريخ التقديم:</strong> ${new Date(data.timestamp).toLocaleString('ar')}
                    </div>
                    ${data.processedAt ? `
                        <div class="detail-item">
                            <strong>تاريخ المعالجة:</strong> ${new Date(data.processedAt).toLocaleString('ar')}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    } else if (notification.type === 'payment_click') {
        const data = notification.data;
        return `
            <div class="payment-details">
                <h4>تفاصيل نقرة الدفع</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <strong>الطبيب:</strong> ${data.doctorName}
                    </div>
                    <div class="detail-item">
                        <strong>التخصص:</strong> ${data.doctorSpecialty}
                    </div>
                    <div class="detail-item">
                        <strong>التاريخ والوقت:</strong> ${new Date(data.timestamp).toLocaleString('ar')}
                    </div>
                    <div class="detail-item">
                        <strong>صفحة الطبيب:</strong> <a href="${data.pageUrl}" target="_blank">عرض الصفحة</a>
                    </div>
                    <div class="detail-item full-width">
                        <strong>معلومات المتصفح:</strong>
                        <p style="font-size: 0.8rem; color: #666;">${data.userAgent}</p>
                    </div>
                </div>
            </div>
        `;
    } else if (notification.type === 'mail') {
        const data = notification.data;
        const priorityText = {
            'normal': 'عادية',
            'high': 'عالية',
            'urgent': 'عاجلة'
        };
        const categoryText = {
            'general': 'عام',
            'secretary-request': 'طلب سكرتاريا',
            'support-ticket': 'تذكرة دعم',
            'urgent-matter': 'أمر عاجل',
            'report': 'تقرير'
        };

        return `
            <div class="mail-details">
                <h4>تفاصيل البريد</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <strong>المرسل:</strong> ${data.sender}
                    </div>
                    <div class="detail-item">
                        <strong>الموضوع:</strong> ${data.subject}
                    </div>
                    <div class="detail-item">
                        <strong>الأولوية:</strong> ${priorityText[data.priority] || data.priority}
                    </div>
                    <div class="detail-item">
                        <strong>الفئة:</strong> ${categoryText[data.category] || data.category}
                    </div>
                    <div class="detail-item">
                        <strong>التاريخ والوقت:</strong> ${new Date(data.timestamp).toLocaleString('ar')}
                    </div>
                    ${data.attachData && data.attachData !== 'none' ? `
                        <div class="detail-item">
                            <strong>المرفقات:</strong> ${data.attachData}
                        </div>
                    ` : ''}
                    <div class="detail-item full-width">
                        <strong>محتوى الرسالة:</strong>
                        <div class="mail-content">${data.message}</div>
                    </div>
                </div>
            </div>
        `;
    }

    return `<div class="notification-details">${notification.message}</div>`;
}

function getNotificationStatus(notification) {
    if (notification.type === 'doctor_application') {
        return notification.data.status || 'pending';
    }
    return 'info';
}

function getStatusText(notification) {
    if (notification.type === 'doctor_application') {
        const status = notification.data.status || 'pending';
        const statusTexts = {
            'pending': '⏳ في الانتظار',
            'approved': '✅ تم القبول',
            'rejected': '❌ تم الرفض'
        };
        return statusTexts[status] || '❓ غير محدد';
    }
    return '';
}