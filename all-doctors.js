// All Doctors Page Management
let filteredAllDoctors = [];
let currentView = 'grid';

document.addEventListener('DOMContentLoaded', () => {
    // Ensure we have the global app object
    if (!window.medConsultApp) {
        window.medConsultApp = { doctors: [] };
    }

    // Load fresh data from localStorage
    const savedData = localStorage.getItem('medichat_data');
    if (savedData) {
        try {
            window.medConsultApp.doctors = JSON.parse(savedData);
        } catch (e) {
            console.error('Error loading saved data:', e);
        }
    }

    initializeAllDoctorsPage();

    // Setup real-time updates listener
    setupRealTimeUpdates();
});

// Setup real-time updates for when data changes
function setupRealTimeUpdates() {
    // Listen for storage changes (when data is updated in other tabs/pages)
    window.addEventListener('storage', (e) => {
        if (e.key === 'medichat_data') {
            try {
                window.medConsultApp.doctors = JSON.parse(e.newValue);
                filteredAllDoctors = [...window.medConsultApp.doctors];
                setupSpecialtyFilter();
                filterAllDoctors();
                console.log('All doctors page updated from storage change');
            } catch (error) {
                console.error('Error updating from storage:', error);
            }
        }
    });

    // Periodic refresh to catch any missed updates
    setInterval(() => {
        const currentData = localStorage.getItem('medichat_data');
        if (currentData) {
            try {
                const parsedData = JSON.parse(currentData);
                if (JSON.stringify(parsedData) !== JSON.stringify(window.medConsultApp.doctors)) {
                    window.medConsultApp.doctors = parsedData;
                    filteredAllDoctors = [...window.medConsultApp.doctors];
                    setupSpecialtyFilter();
                    filterAllDoctors();
                    console.log('All doctors page refreshed from periodic check');
                }
            } catch (e) {
                console.error('Error in periodic refresh:', e);
            }
        }
    }, 5000); // Check every 5 seconds
}

function initializeAllDoctorsPage() {
    filteredAllDoctors = [...window.medConsultApp.doctors];
    setupSpecialtyFilter();
    filterAllDoctors();
    setupAnimations();

    console.log('All doctors page initialized with:', filteredAllDoctors.length, 'doctors');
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

function filterAllDoctors() {
    const specialtyFilter = document.getElementById('specialty-filter').value;
    const statusFilter = document.getElementById('status-filter').value;
    const searchTerm = document.getElementById('search-doctors').value.toLowerCase();
    const sortBy = document.getElementById('sort-doctors').value;
    
    // Filter doctors
    filteredAllDoctors = window.medConsultApp.doctors.filter(doctor => {
        const matchesSpecialty = specialtyFilter === 'all' || doctor.specialty === specialtyFilter;
        const matchesStatus = statusFilter === 'all' || 
                            (statusFilter === 'active' && doctor.active) ||
                            (statusFilter === 'inactive' && !doctor.active);
        const matchesSearch = doctor.name.toLowerCase().includes(searchTerm) ||
                            doctor.specialty.toLowerCase().includes(searchTerm);
        
        return matchesSpecialty && matchesStatus && matchesSearch;
    });
    
    // Sort doctors
    filteredAllDoctors.sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.name.localeCompare(b.name, 'ar');
            case 'specialty':
                return a.specialty.localeCompare(b.specialty, 'ar');
            case 'experience':
                return (b.experience || 0) - (a.experience || 0);
            case 'price':
                return a.price - b.price;
            default:
                return 0;
        }
    });
    
    updateResultsCount();
    renderAllDoctors();
}

function updateResultsCount() {
    const resultsCount = document.getElementById('results-count');
    const count = filteredAllDoctors.length;
    
    if (count === 0) {
        resultsCount.textContent = 'لا توجد نتائج';
    } else if (count === 1) {
        resultsCount.textContent = 'طبيب واحد';
    } else if (count === 2) {
        resultsCount.textContent = 'طبيبان';
    } else if (count <= 10) {
        resultsCount.textContent = `${count} أطباء`;
    } else {
        resultsCount.textContent = `${count} طبيباً`;
    }
}

function renderAllDoctors() {
    const container = document.getElementById('all-doctors-container');
    if (!container) return;
    
    if (filteredAllDoctors.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <h3>لا توجد نتائج</h3>
                <p>لم نجد أطباء يطابقون معايير البحث المحددة.</p>
                <button class="btn" onclick="clearFilters()">مسح الفلاتر</button>
            </div>
        `;
        return;
    }
    
    const doctorsHtml = filteredAllDoctors.map(doctor => {
        const statusClass = doctor.active ? 'active' : 'inactive';
        const statusText = doctor.active ? 'متاح للاستشارة' : 'غير متاح حالياً';
        
        if (currentView === 'list') {
            return `
                <div class="doctor-list-item ${statusClass}" data-doctor-id="${doctor.id}">
                    <img src="${doctor.image}" alt="${doctor.name}" class="doctor-avatar" loading="lazy">
                    <div class="doctor-info">
                        <h3>${doctor.name}</h3>
                        <p class="specialty">${doctor.specialty}</p>
                        <div class="doctor-details">
                            <span class="experience">خبرة ${doctor.experience || 'غير محدد'} سنوات</span>
                            <span class="price">50 درهم</span>
                            <span class="status ${statusClass}">${statusText}</span>
                        </div>
                    </div>
                    <div class="doctor-actions">
                        ${doctor.active ? `
                            <a href="https://wa.me/${doctor.whatsapp}?text=أرغب في حجز استشارة طبية من موقع Medrapide مع ${doctor.name}"
                               target="_blank" class="btn whatsapp-btn">
                                💬 استشارة
                            </a>
                        ` : ''}
                        <a href="doctor.html?id=${doctor.id}" class="btn profile-btn">
                            👨‍⚕️ الملف الشخصي
                        </a>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="doctor-card ${statusClass}" data-doctor-id="${doctor.id}">
                    <img src="${doctor.image}" alt="${doctor.name}" class="doctor-image" loading="lazy">
                    <div class="card-content">
                        <h3>${doctor.name}</h3>
                        <p class="specialty">${doctor.specialty}</p>
                        <div class="doctor-meta">
                            <span class="experience">خبرة ${doctor.experience || 'غير محدد'} سنوات</span>
                            <span class="price">50 درهم</span>
                        </div>
                        <div class="status-indicator">
                            <span class="status ${statusClass}">${statusText}</span>
                        </div>
                        <div class="card-buttons">
                            ${doctor.active ? `
                                <a href="https://wa.me/${doctor.whatsapp}?text=أرغب في حجز استشارة طبية من موقع Medrapide مع ${doctor.name}"
                                   target="_blank" class="btn whatsapp-btn">
                                    💬 استشارة فورية
                                </a>
                            ` : ''}
                            <a href="doctor.html?id=${doctor.id}" class="btn profile-btn">
                                👨‍⚕️ ملف الطبيب
                            </a>
                        </div>
                    </div>
                </div>
            `;
        }
    }).join('');
    
    container.innerHTML = doctorsHtml;
    
    // Apply animations
    setTimeout(() => {
        const cards = container.querySelectorAll('.doctor-card, .doctor-list-item');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('fade-in');
            }, index * 100);
        });
    }, 100);
}

function toggleView(view) {
    currentView = view;
    const container = document.getElementById('all-doctors-container');
    const viewButtons = document.querySelectorAll('.view-btn');
    
    // Update active button
    viewButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });
    
    // Update container class
    if (view === 'list') {
        container.className = 'doctors-list';
    } else {
        container.className = 'doctors-grid';
    }
    
    renderAllDoctors();
}

function clearFilters() {
    document.getElementById('specialty-filter').value = 'all';
    document.getElementById('status-filter').value = 'active';
    document.getElementById('search-doctors').value = '';
    document.getElementById('sort-doctors').value = 'name';
    filterAllDoctors();
}

function setupAnimations() {
    // Add scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    // Observe filter section
    const filtersSection = document.querySelector('.filters-section');
    if (filtersSection) {
        observer.observe(filtersSection);
    }
}
