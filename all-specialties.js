// All Specialties Page Management
let allSpecialties = [];
let filteredSpecialties = [];

document.addEventListener('DOMContentLoaded', () => {
    // Fast initialization - try immediate load
    if (tryFastInit()) {
        initializeAllSpecialtiesPage();
        return;
    }

    // Fallback with short wait
    let attempts = 0;
    const maxAttempts = 5; // 0.5 seconds max wait

    const initWhenReady = () => {
        attempts++;

        if (window.medConsultApp && window.medConsultApp.doctors) {
            initializeAllSpecialtiesPage();
        } else if (attempts < maxAttempts) {
            setTimeout(initWhenReady, 100);
        } else {
            // Final fallback
            loadFromLocalStorageAndInit();
        }
    };

    initWhenReady();
});

function tryFastInit() {
    // Try immediate initialization
    if (window.medConsultApp && window.medConsultApp.doctors) {
        return true;
    }

    // Try localStorage immediately
    const savedData = localStorage.getItem('medichat_data');
    if (savedData) {
        try {
            const doctors = JSON.parse(savedData);
            if (doctors && doctors.length > 0) {
                if (!window.medConsultApp) {
                    window.medConsultApp = { doctors: doctors };
                } else {
                    window.medConsultApp.doctors = doctors;
                }
                console.log('⚡ All specialties: Fast init successful');
                return true;
            }
        } catch (e) {
            console.error('Fast init error:', e);
        }
    }

    return false;
}

function loadFromLocalStorageAndInit() {
    const savedData = localStorage.getItem('medichat_data');
    if (savedData) {
        try {
            const doctors = JSON.parse(savedData);
            if (doctors && doctors.length > 0) {
                window.medConsultApp = { doctors: doctors };
                initializeAllSpecialtiesPage();
                return;
            }
        } catch (e) {
            console.error('Final fallback error:', e);
        }
    }

    console.error('❌ All specialties: Failed to load data');
}

function initializeAllSpecialtiesPage() {
    generateSpecialtiesData();
    updateSpecialtiesStats();
    filterSpecialties();
    setupAnimations();
}

function generateSpecialtiesData() {
    const specialtyStats = {};

    // Get all possible specialties from config
    const allPossibleSpecialties = [
        'طب عام',
        'طب الصيدلة',
        'طب الأسنان',
        'أمراض القلب',
        'طب الأطفال',
        'الأمراض الجلدية',
        'النساء والتوليد',
        'طب العظام',
        'طب العيون',
        'الأنف والأذن والحنجرة',
        'الطب النفسي',
        'الطب الباطني',
        'التغذية العلاجية',
        'طب الطوارئ'
    ];

    // Initialize all specialties with zero counts
    allPossibleSpecialties.forEach(specialty => {
        specialtyStats[specialty] = {
            name: specialty,
            total: 0,
            active: 0,
            inactive: 0,
            available: false
        };
    });

    // Function to map specific doctor specialty to general specialty
    function mapToGeneralSpecialty(doctorSpecialty) {
        const specialtyMap = {
            'طبيب عام': 'طب عام',
            'طبيبة عامة': 'طب عام',
            'طبيب صيدلة': 'طب الصيدلة',
            'طبيبة صيدلية': 'طب الصيدلة',
            'طبيب أسنان': 'طب الأسنان',
            'طبيبة أسنان': 'طب الأسنان',
            'أخصائي أمراض القلب': 'أمراض القلب',
            'أخصائية أمراض القلب': 'أمراض القلب',
            'طبيب أطفال': 'طب الأطفال',
            'طبيبة أطفال': 'طب الأطفال',
            'أخصائي أمراض جلدية': 'الأمراض الجلدية',
            'أخصائية أمراض جلدية': 'الأمراض الجلدية',
            'طبيبة نساء وتوليد': 'النساء والتوليد',
            'طبيب عظام': 'طب العظام',
            'طبيبة عظام': 'طب العظام',
            'طبيب عيون': 'طب العيون',
            'طبيبة عيون': 'طب العيون',
            'طبيب أنف وأذن وحنجرة': 'الأنف والأذن والحنجرة',
            'طبيبة أنف وأذن وحنجرة': 'الأنف والأذن والحنجرة',
            'طبيب نفسي': 'الطب النفسي',
            'طبيبة نفسية': 'الطب النفسي',
            'طبيب باطنة': 'الطب الباطني',
            'طبيبة باطنة': 'الطب الباطني',
            'أخصائي تغذية': 'التغذية العلاجية',
            'أخصائية تغذية': 'التغذية العلاجية',
            'طبيب طوارئ': 'طب الطوارئ',
            'طبيبة طوارئ': 'طب الطوارئ'
        };

        return specialtyMap[doctorSpecialty] || doctorSpecialty;
    }

    // Count doctors in each specialty
    window.medConsultApp.doctors.forEach(doctor => {
        const generalSpecialty = mapToGeneralSpecialty(doctor.specialty);

        if (specialtyStats[generalSpecialty]) {
            specialtyStats[generalSpecialty].total++;
            specialtyStats[generalSpecialty].available = true;

            if (doctor.active) {
                specialtyStats[generalSpecialty].active++;
            } else {
                specialtyStats[generalSpecialty].inactive++;
            }
        }
    });

    allSpecialties = Object.values(specialtyStats);
    filteredSpecialties = [...allSpecialties];
}

function updateSpecialtiesStats() {
    const totalSpecialties = allSpecialties.length;
    const activeSpecialties = allSpecialties.filter(s => s.active > 0).length;
    const totalDoctors = allSpecialties.reduce((sum, s) => sum + s.total, 0);
    
    document.getElementById('total-specialties').textContent = totalSpecialties;
    document.getElementById('active-specialties').textContent = activeSpecialties;
    document.getElementById('total-doctors-count').textContent = totalDoctors;
}

function filterSpecialties() {
    const availabilityFilter = document.getElementById('availability-filter').value;
    const searchTerm = document.getElementById('search-specialties').value.toLowerCase();
    const sortBy = document.getElementById('sort-specialties').value;
    
    // Filter specialties
    filteredSpecialties = allSpecialties.filter(specialty => {
        const matchesAvailability = availabilityFilter === 'all' ||
                                  (availabilityFilter === 'available' && specialty.active > 0) ||
                                  (availabilityFilter === 'unavailable' && specialty.active === 0);
        
        const matchesSearch = specialty.name.toLowerCase().includes(searchTerm);
        
        return matchesAvailability && matchesSearch;
    });
    
    // Sort specialties
    filteredSpecialties.sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.name.localeCompare(b.name, 'ar');
            case 'doctors-count':
                return b.total - a.total;
            case 'active-doctors':
                return b.active - a.active;
            default:
                return 0;
        }
    });
    
    updateSpecialtiesResultsCount();
    renderAllSpecialties();
}

function updateSpecialtiesResultsCount() {
    const resultsCount = document.getElementById('specialties-results-count');
    const count = filteredSpecialties.length;
    
    if (count === 0) {
        resultsCount.textContent = 'لا توجد نتائج';
    } else if (count === 1) {
        resultsCount.textContent = 'تخصص واحد';
    } else if (count === 2) {
        resultsCount.textContent = 'تخصصان';
    } else if (count <= 10) {
        resultsCount.textContent = `${count} تخصصات`;
    } else {
        resultsCount.textContent = `${count} تخصصاً`;
    }
}

function renderAllSpecialties() {
    const container = document.getElementById('all-specialties-container');
    if (!container) return;
    
    if (filteredSpecialties.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <h3>لا توجد نتائج</h3>
                <p>لم نجد تخصصات تطابق معايير البحث المحددة.</p>
                <button class="btn" onclick="clearSpecialtiesFilters()">مسح الفلاتر</button>
            </div>
        `;
        return;
    }
    
    const specialtiesHtml = filteredSpecialties.map(specialty => {
        const isAvailable = specialty.active > 0;
        const statusClass = isAvailable ? 'available' : 'unavailable';
        
        return `
            <div class="specialty-card-detailed ${statusClass}" data-specialty="${specialty.name}">
                <div class="specialty-header">
                    <div class="specialty-icon">
                        ${getSpecialtyIcon(specialty.name)}
                    </div>
                    <div class="specialty-status">
                        <span class="status-indicator ${statusClass}">
                            ${isAvailable ? '● متاح' : '● غير متاح'}
                        </span>
                    </div>
                </div>
                
                <div class="specialty-content">
                    <h3>${specialty.name}</h3>
                    
                    <div class="specialty-stats">
                        <div class="stat">
                            <span class="stat-value">${specialty.total}</span>
                            <span class="stat-label">إجمالي الأطباء</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${specialty.active}</span>
                            <span class="stat-label">نشط</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${specialty.inactive}</span>
                            <span class="stat-label">غير نشط</span>
                        </div>
                    </div>
                    
                    <div class="specialty-actions">
                        ${isAvailable ? `
                            <a href="specialty.html?name=${encodeURIComponent(specialty.name)}" 
                               class="btn specialty-view-btn">
                                عرض الأطباء (${specialty.active})
                            </a>
                        ` : `
                            <button class="btn specialty-disabled-btn" disabled>
                                لا يوجد أطباء متاحين
                            </button>
                        `}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = specialtiesHtml;
    
    // Apply animations
    setTimeout(() => {
        const cards = container.querySelectorAll('.specialty-card-detailed');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('fade-in');
            }, index * 100);
        });
    }, 100);
}

function getSpecialtyIcon(specialty) {
    const icons = {
        'أخصائي أمراض القلب': '❤️',
        'طبيبة أطفال': '👶',
        'أخصائي أمراض جلدية': '🧴',
        'طبيبة نساء وتوليد': '🤱',
        'طبيب عظام': '🦴',
        'طبيب عيون': '👁️',
        'طبيب أنف وأذن وحنجرة': '👂',
        'طبيب نفسي': '🧠',
        'طبيب باطنة': '🩺',
        'طبيب أسنان': '🦷',
        'طبيب تجميل': '✨',
        'طبيب مسالك بولية': '🫘'
    };
    return icons[specialty] || '👨‍⚕️';
}

function clearSpecialtiesFilters() {
    document.getElementById('availability-filter').value = 'all';
    document.getElementById('search-specialties').value = '';
    document.getElementById('sort-specialties').value = 'name';
    filterSpecialties();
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
    
    // Observe sections
    const sections = document.querySelectorAll('.specialties-stats, .filters-section');
    sections.forEach(section => observer.observe(section));
}
