// Specialty Page Management
let currentSpecialty = '';
let specialtyDoctors = [];
let filteredSpecialtyDoctors = [];
let currentSpecialtyView = 'grid';

document.addEventListener('DOMContentLoaded', () => {
    // Try immediate initialization first
    if (tryImmediateInit()) {
        return;
    }

    // If immediate init fails, use fast fallback
    let attempts = 0;
    const maxAttempts = 10; // Reduced to 1 second maximum wait

    const initWhenReady = () => {
        attempts++;

        if (window.medConsultApp && window.medConsultApp.doctors && window.medConsultApp.doctors.length > 0) {
            console.log('✅ MedConsult app is ready, initializing specialty page');
            initializeSpecialtyPage();
        } else if (attempts < maxAttempts) {
            setTimeout(initWhenReady, 100);
        } else {
            // Final fallback - force load from localStorage
            console.log('⚡ Using fast localStorage fallback');
            loadFromLocalStorageFallback();
        }
    };

    initWhenReady();
});

function tryImmediateInit() {
    // Try to initialize immediately if data is already available
    if (window.medConsultApp && window.medConsultApp.doctors && window.medConsultApp.doctors.length > 0) {
        console.log('⚡ Immediate initialization successful');
        initializeSpecialtyPage();
        return true;
    }

    // Try localStorage immediately
    const savedData = localStorage.getItem('medichat_data');
    if (savedData) {
        try {
            const doctors = JSON.parse(savedData);
            if (doctors && doctors.length > 0) {
                console.log('⚡ Immediate localStorage initialization');
                if (!window.medConsultApp) {
                    window.medConsultApp = { doctors: doctors };
                } else {
                    window.medConsultApp.doctors = doctors;
                }
                initializeSpecialtyPage();
                return true;
            }
        } catch (e) {
            console.error('Error parsing localStorage data:', e);
        }
    }

    return false;
}

function loadFromLocalStorageFallback() {
    const savedData = localStorage.getItem('medichat_data');
    if (savedData) {
        try {
            const doctors = JSON.parse(savedData);
            if (doctors && doctors.length > 0) {
                console.log('📱 Final localStorage fallback successful');
                window.medConsultApp = { doctors: doctors };
                initializeSpecialtyPage();
                return;
            }
        } catch (e) {
            console.error('Error in final fallback:', e);
        }
    }

    // If all else fails, show error
    console.error('❌ All initialization methods failed');
    showError('فشل في تحميل البيانات. يرجى إعادة تحميل الصفحة.');
}

function initializeSpecialtyPage() {
    // Get specialty name from URL
    const urlParams = new URLSearchParams(window.location.search);
    currentSpecialty = urlParams.get('name');

    if (!currentSpecialty) {
        console.error('❌ No specialty specified in URL');
        showError('لم يتم تحديد التخصص');
        return;
    }

    // Decode URL-encoded specialty name
    currentSpecialty = decodeURIComponent(currentSpecialty);

    // Update page title and content
    document.title = `${currentSpecialty} - Medrapide`;
    updateSpecialtyHeader();
    loadSpecialtyDoctors();
    loadRelatedSpecialties();
    setupAnimations();
}

function updateSpecialtyHeader() {
    // Update specialty title and icon
    const titleElement = document.getElementById('specialty-name-title');
    const iconElement = document.getElementById('specialty-icon-large');

    if (titleElement) {
        titleElement.textContent = currentSpecialty;
    }

    if (iconElement) {
        iconElement.textContent = getSpecialtyIcon(currentSpecialty);
    }
    
    // Update description based on specialty
    const descriptions = {
        'أخصائي أمراض القلب': 'أطباء متخصصون في تشخيص وعلاج أمراض القلب والأوعية الدموية',
        'طبيبة أطفال': 'أطباء متخصصون في رعاية صحة الأطفال من الولادة حتى المراهقة',
        'أخصائي أمراض جلدية': 'أطباء متخصصون في علاج الأمراض الجلدية والتجميل الطبي',
        'طبيبة نساء وتوليد': 'أطباء متخصصون في صحة المرأة والحمل والولادة',
        'طبيب عظام': 'أطباء متخصصون في علاج أمراض وإصابات العظام والمفاصل',
        'طبيب عيون': 'أطباء متخصصون في تشخيص وعلاج أمراض العيون',
        'طبيب أنف وأذن وحنجرة': 'أطباء متخصصون في علاج أمراض الأنف والأذن والحنجرة',
        'طبيب نفسي': 'أطباء متخصصون في الصحة النفسية والعلاج النفسي',
        'طبيب باطنة': 'أطباء متخصصون في تشخيص وعلاج الأمراض الباطنية',
        'طبيب أسنان': 'أطباء متخصصون في صحة الفم والأسنان'
    };
    
    const description = descriptions[currentSpecialty] || 'أطباء متخصصون في هذا المجال الطبي';
    document.getElementById('specialty-description').textContent = description;
}

function loadSpecialtyDoctors() {
    // Reduced logging for better performance
    console.log('⚡ Loading specialty:', currentSpecialty);

    specialtyDoctors = window.medConsultApp.doctors.filter(doctor =>
        doctor.specialty === currentSpecialty
    );

    if (specialtyDoctors.length === 0) {
        // Try to find similar specialties for debugging only
        const availableSpecialties = [...new Set(window.medConsultApp.doctors.map(d => d.specialty))];
        const similarSpecialties = availableSpecialties.filter(spec =>
            spec.includes(currentSpecialty) || currentSpecialty.includes(spec)
        );

        if (similarSpecialties.length > 0) {
            console.log('🔍 Similar specialties found:', similarSpecialties);
        }

        showNoResults();
        return;
    }

    console.log('✅ Found', specialtyDoctors.length, 'doctors');
    updateSpecialtyStats();
    filterSpecialtyDoctors();
}

function updateSpecialtyStats() {
    const activeDoctors = specialtyDoctors.filter(d => d.active).length;
    const totalDoctors = specialtyDoctors.length;
    
    document.getElementById('doctors-count').textContent = activeDoctors;
    document.getElementById('total-doctors-count').textContent = totalDoctors;
}

function filterSpecialtyDoctors() {
    const statusFilter = document.getElementById('status-filter').value;
    const searchTerm = document.getElementById('search-doctors').value.toLowerCase();
    const sortBy = document.getElementById('sort-doctors').value;
    
    // Filter doctors
    filteredSpecialtyDoctors = specialtyDoctors.filter(doctor => {
        const matchesStatus = statusFilter === 'all' || 
                            (statusFilter === 'active' && doctor.active) ||
                            (statusFilter === 'inactive' && !doctor.active);
        const matchesSearch = doctor.name.toLowerCase().includes(searchTerm);
        
        return matchesStatus && matchesSearch;
    });
    
    // Sort doctors
    filteredSpecialtyDoctors.sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.name.localeCompare(b.name, 'ar');
            case 'experience':
                return (b.experience || 0) - (a.experience || 0);
            case 'price':
                return a.price - b.price;
            default:
                return 0;
        }
    });
    
    updateSpecialtyResultsCount();
    renderSpecialtyDoctors();
}

function updateSpecialtyResultsCount() {
    const resultsCount = document.getElementById('results-count');
    const count = filteredSpecialtyDoctors.length;
    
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

function renderSpecialtyDoctors() {
    const container = document.getElementById('specialty-doctors-container');
    if (!container) return;
    
    if (filteredSpecialtyDoctors.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <h3>لا توجد نتائج</h3>
                <p>لم نجد أطباء يطابقون معايير البحث المحددة في تخصص ${currentSpecialty}.</p>
                <button class="btn" onclick="clearSpecialtyFilters()">مسح الفلاتر</button>
            </div>
        `;
        return;
    }
    
    const doctorsHtml = filteredSpecialtyDoctors.map(doctor => {
        const statusClass = doctor.active ? 'active' : 'inactive';
        const statusText = doctor.active ? 'متاح للاستشارة' : 'غير متاح حالياً';
        
        if (currentSpecialtyView === 'list') {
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

function loadRelatedSpecialties() {
    // Get all specialties except current one
    const allSpecialties = [...new Set(window.medConsultApp.doctors.map(d => d.specialty))]
        .filter(specialty => specialty !== currentSpecialty)
        .slice(0, 4); // Show only 4 related specialties
    
    const container = document.getElementById('related-specialties-container');
    if (!container || allSpecialties.length === 0) {
        document.querySelector('.related-specialties-section').style.display = 'none';
        return;
    }
    
    const relatedHtml = allSpecialties.map(specialty => {
        const doctorsCount = window.medConsultApp.doctors.filter(d => 
            d.specialty === specialty && d.active
        ).length;
        
        return `
            <div class="related-specialty-card">
                <div class="related-specialty-icon">
                    ${getSpecialtyIcon(specialty)}
                </div>
                <h4>${specialty}</h4>
                <p>${doctorsCount} ${doctorsCount === 1 ? 'طبيب' : 'أطباء'}</p>
                <a href="specialty.html?name=${encodeURIComponent(specialty)}" class="btn related-btn">
                    عرض الأطباء
                </a>
            </div>
        `;
    }).join('');
    
    container.innerHTML = relatedHtml;
}

function toggleSpecialtyView(view) {
    currentSpecialtyView = view;
    const container = document.getElementById('specialty-doctors-container');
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
    
    renderSpecialtyDoctors();
}

function clearSpecialtyFilters() {
    document.getElementById('status-filter').value = 'active';
    document.getElementById('search-doctors').value = '';
    document.getElementById('sort-doctors').value = 'name';
    filterSpecialtyDoctors();
}

function getSpecialtyIcon(specialty) {
    const icons = {
        'أخصائي أمراض القلب': '❤️',
        'طبيبة أطفال': '👶',
        'طبيب أطفال': '👶',
        'أخصائي أمراض جلدية': '🧴',
        'طبيبة نساء وتوليد': '🤱',
        'طبيب عظام': '🦴',
        'طبيبة عظام': '🦴',
        'طبيب عيون': '👁️',
        'طبيبة عيون': '👁️',
        'طبيب أنف وأذن وحنجرة': '👂',
        'طبيبة أنف وأذن وحنجرة': '👂',
        'طبيب نفسي': '🧠',
        'طبيبة نفسية': '🧠',
        'طبيب باطنة': '🩺',
        'طبيبة باطنة': '🩺',
        'طبيب أسنان': '🦷',
        'طبيبة أسنان': '🦷',
        'طبيبة عامة': '👩‍⚕️',
        'طبيب عام': '👨‍⚕️',
        'طبيب صيدلة': '💊',
        'طبيبة صيدلية': '💊',
        'أخصائي تغذية': '🍎',
        'أخصائية تغذية': '🍎',
        'طبيب طوارئ': '🚨',
        'طبيبة طوارئ': '🚨'
    };
    return icons[specialty] || '👨‍⚕️';
}

function showError(message) {
    const container = document.getElementById('specialty-doctors-container');
    container.innerHTML = `
        <div class="error-message">
            <h3>خطأ</h3>
            <p>${message}</p>
            <a href="all-specialties.html" class="btn">عرض جميع التخصصات</a>
        </div>
    `;
}

function showNoResults() {
    document.getElementById('specialty-name-title').textContent = currentSpecialty;
    document.getElementById('doctors-count').textContent = '0';
    document.getElementById('total-doctors-count').textContent = '0';
    document.getElementById('results-count').textContent = 'لا يوجد أطباء';
    
    const container = document.getElementById('specialty-doctors-container');
    container.innerHTML = `
        <div class="no-results">
            <h3>لا يوجد أطباء في هذا التخصص</h3>
            <p>عذراً، لا يوجد أطباء متاحون حالياً في تخصص ${currentSpecialty}.</p>
            <a href="all-specialties.html" class="btn">تصفح التخصصات الأخرى</a>
        </div>
    `;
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
    const sections = document.querySelectorAll('.specialty-header-info, .filters-section, .related-specialties-section');
    sections.forEach(section => observer.observe(section));
}
