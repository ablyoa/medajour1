// Enhanced doctors data with more details
const doctorsData = [
    // الأطباء الظاهرين في الصفحة الرئيسية
    {
        id: 1,
        name: "د. فاطمة الزهراء",
        specialty: "طبيبة عامة",
        image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxواG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=870&q=80",
        active: true,
        whatsapp: "212600000001",
        price: 50,
        experience: 10,
        bio: "طبيبة عامة متخصصة في الطب العام والرعاية الأولية. خبرة واسعة في تشخيص وعلاج الأمراض الشائعة.",
        education: "دكتوراه في الطب العام من جامعة محمد الخامس",
        languages: "العربية، الإنجليزية، الفرنسية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C",
        showOnHomepage: true
    },
    {
        id: 2,
        name: "د. نادية الصيدلانية",
        specialty: "طبيبة صيدلية",
        image: "https://images.unsplash.com/photo-1594824475317-1c4b8b6b8e8e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=870&q=80",
        active: true,
        whatsapp: "212600000002",
        price: 50,
        experience: 8,
        bio: "طبيبة صيدلية متخصصة في الأدوية والعلاجات. تقدم استشارات حول الأدوية وتفاعلاتها والجرعات المناسبة.",
        education: "دكتوراه في الصيدلة من جامعة الرباط، دبلوم في الصيدلة السريرية",
        languages: "العربية، الإنجليزية، الفرنسية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C",
        showOnHomepage: true
    },
    {
        id: 3,
        name: "د. عبد الرحمن الأسناني",
        specialty: "طبيب أسنان",
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=870&q=80",
        active: true,
        whatsapp: "212600000003",
        price: 50,
        experience: 12,
        bio: "طبيب أسنان متخصص في علاج وتجميل الأسنان. خبرة في زراعة الأسنان والتقويم والعلاجات التجميلية.",
        education: "دكتوراه في طب الأسنان من جامعة الدار البيضاء، تدريب في التقويم",
        languages: "العربية، الإنجليزية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C",
        showOnHomepage: true
    },
    {
        id: 4,
        name: "د. ليلى بناني",
        specialty: "طبيبة أطفال",
        image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=464&q=80",
        active: true,
        whatsapp: "212600000004",
        price: 50,
        experience: 12,
        bio: "طبيبة أطفال متخصصة في رعاية الأطفال من الولادة حتى سن المراهقة. خبرة واسعة في التطعيمات والنمو الطبيعي للأطفال.",
        education: "دكتوراه في طب الأطفال من جامعة الرباط، دبلوم في طب الأطفال من كندا",
        languages: "العربية، الإنجليزية، الفرنسية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C",
        showOnHomepage: true
    },
    {
        id: 5,
        name: "د. أمين العلمي",
        specialty: "أخصائي أمراض القلب",
        image: "https://images.unsplash.com/photo-1582750421291-d8a48a9bf7da?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=387&q=80",
        active: true,
        whatsapp: "212600000005",
        price: 50,
        experience: 15,
        bio: "طبيب قلب متخصص مع خبرة واسعة في علاج أمراض القلب والأوعية الدموية. حاصل على شهادة البورد الأوروبي في أمراض القلب.",
        education: "دكتوراه في الطب من جامعة محمد الخامس، تخصص أمراض القلب من فرنسا",
        languages: "العربية، الإنجليزية، الفرنسية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C",
        showOnHomepage: true
    },
    // الأطباء الإضافيين (يظهرون في صفحة جميع الأطباء والتخصصات فقط)
    {
        id: 6,
        name: "د. يوسف ناصري",
        specialty: "أخصائي أمراض جلدية",
        image: "https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=870&q=80",
        active: true,
        whatsapp: "212600000006",
        price: 50,
        experience: 8,
        bio: "طبيب جلدية متخصص في علاج الأمراض الجلدية والتجميل الطبي. خبرة في الليزر والعلاجات التجميلية الحديثة.",
        education: "دكتوراه في الأمراض الجلدية من جامعة الدار البيضاء، تدريب في التجميل الطبي",
        languages: "العربية، الإنجليزية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C",
        showOnHomepage: false
    },
    {
        id: 7,
        name: "د. حنان الشرقاوي",
        specialty: "طبيبة نساء وتوليد",
        image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=870&q=80",
        active: true,
        whatsapp: "212600000007",
        price: 50,
        experience: 18,
        bio: "طبيبة نساء وتوليد متخصصة في متابعة الحمل والولادة الطبيعية والقيصرية. خبرة واسعة في علاج أمراض النساء.",
        education: "دكتوراه في النساء والتوليد من جامعة فاس، تخصص في الحمل عالي الخطورة",
        languages: "العربية، الفرنسية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C",
        showOnHomepage: false
    },
    {
        id: 8,
        name: "د. محمد الإدريسي",
        specialty: "طبيب عظام",
        image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxواG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=870&q=80",
        active: true,
        whatsapp: "212600000008",
        price: 50,
        experience: 14,
        bio: "طبيب عظام متخصص في جراحة العظام والمفاصل. خبرة واسعة في علاج الكسور والإصابات الرياضية.",
        education: "دكتوراه في جراحة العظام من جامعة الرباط، تدريب في جراحة المفاصل بألمانيا",
        languages: "العربية، الإنجليزية، الألمانية",
        paymentLink: "https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C",
        showOnHomepage: false
    }
];

// Global state management
window.medConsultApp = {
    doctors: doctorsData,

    // Update doctor data and refresh displays
    updateDoctor: function(doctorId, newData) {
        const doctorIndex = this.doctors.findIndex(d => d.id === doctorId);
        if (doctorIndex !== -1) {
            Object.assign(this.doctors[doctorIndex], newData);
            this.refreshDisplays();

            // Trigger real-time updates
            this.notifyStatusChange(doctorId, newData);
        }
    },

    // Notify all components about status changes
    notifyStatusChange: function(doctorId, newData) {
        // Dispatch custom event for real-time updates
        const event = new CustomEvent('doctorStatusChanged', {
            detail: { doctorId, newData }
        });
        window.dispatchEvent(event);
    },

    // Refresh all displays that show doctor data
    refreshDisplays: function() {
        // Update localStorage first
        localStorage.setItem('medichat_data', JSON.stringify(this.doctors));

        // Force immediate refresh of main page
        if (document.getElementById('doctor-cards-container')) {
            renderDoctorCards();
        }

        // Force immediate refresh of specialties
        if (document.getElementById('specialties-container')) {
            renderSpecialties();
        }

        // Force immediate refresh of admin dashboard
        if (typeof loadAdminStats === 'function') {
            loadAdminStats();
        }
        if (typeof filterDoctors === 'function') {
            filterDoctors();
        }

        // Force immediate refresh of doctor dashboard
        if (typeof filterDoctorsList === 'function') {
            filterDoctorsList();
        }

        // Force immediate refresh of all doctors page
        if (typeof filterAllDoctors === 'function') {
            filterAllDoctors();
        }

        // Force immediate refresh of specialty page
        if (typeof filterSpecialtyDoctors === 'function') {
            filterSpecialtyDoctors();
        }

        // Force refresh of current page displays
        refreshCurrentPageDisplays();

        // Trigger storage event for other tabs
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'medichat_data',
            newValue: JSON.stringify(this.doctors)
        }));

        console.log('All displays refreshed immediately');
    },

    // Get active doctors only
    getActiveDoctors: function() {
        return this.doctors.filter(doctor => doctor.active);
    },

    // Get doctor by ID
    getDoctorById: function(id) {
        return this.doctors.find(doctor => doctor.id === id);
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    // Fast initialization - load from localStorage first for immediate display
    const fastInit = () => {
        const savedData = localStorage.getItem('medichat_data');
        if (savedData) {
            try {
                const doctors = JSON.parse(savedData);
                if (doctors && doctors.length > 0) {
                    window.medConsultApp.doctors = doctors;
                    console.log('⚡ Fast init: Loaded from localStorage');
                    return true;
                }
            } catch (e) {
                console.error('Fast init error:', e);
            }
        }
        return false;
    };

    // Try fast initialization first
    if (!fastInit()) {
        // If no localStorage data, use default data immediately
        window.medConsultApp.doctors = [...doctorsData];
        console.log('⚡ Using default data');
    }

    // Render immediately with available data
    renderNavbar();
    renderFooter();

    // Call render functions based on which page is loaded
    if (document.getElementById('doctor-cards-container')) {
        renderDoctorCards();
        setupMainPageRealTimeUpdates();
    }
    if (document.getElementById('specialties-container')) {
        renderSpecialties();
    }
    applyAnimations();

    // Setup global real-time updates
    setupGlobalRealTimeUpdates();

    // Then do smart data initialization in background (non-blocking)
    setTimeout(async () => {
        await initializeAppData();
        // Refresh displays if data was updated
        refreshCurrentPageDisplays();
    }, 100);
});

// Global real-time updates system
function setupGlobalRealTimeUpdates() {
    // Listen for storage changes (when data is updated in other tabs/pages)
    window.addEventListener('storage', (e) => {
        if (e.key === 'medichat_data') {
            try {
                window.medConsultApp.doctors = JSON.parse(e.newValue);
                refreshCurrentPageDisplays();
                console.log('Page updated from storage change');
            } catch (error) {
                console.error('Error updating from storage:', error);
            }
        }
    });

    // Periodic refresh to catch any missed updates (reduced frequency)
    setInterval(() => {
        const currentData = localStorage.getItem('medichat_data');
        if (currentData) {
            try {
                const parsedData = JSON.parse(currentData);
                if (JSON.stringify(parsedData) !== JSON.stringify(window.medConsultApp.doctors)) {
                    window.medConsultApp.doctors = parsedData;
                    refreshCurrentPageDisplays();
                    console.log('🔄 Data updated');
                }
            } catch (e) {
                console.error('Error in periodic refresh:', e);
            }
        }
    }, 10000); // Check every 10 seconds (reduced from 3)
}

// Refresh displays based on current page
function refreshCurrentPageDisplays() {
    // Main page
    if (document.getElementById('doctor-cards-container')) {
        renderDoctorCards();
    }
    if (document.getElementById('specialties-container')) {
        renderSpecialties();
    }

    // Doctor profile page
    if (typeof filterDoctorsList === 'function') {
        filterDoctorsList();
    }

    // All doctors page
    if (typeof filterAllDoctors === 'function') {
        filterAllDoctors();
    }

    // Admin dashboard
    if (typeof loadAdminStats === 'function') {
        loadAdminStats();
    }
    if (typeof filterDoctors === 'function') {
        filterDoctors();
    }
}

// Smart data initialization with database support
async function initializeAppData() {
    console.log('🔄 Initializing app data...');

    // Check if database integration is available
    if (window.medichatDatabase && window.medichatDatabase.isAvailable()) {
        console.log('💾 Loading data from database...');
        try {
            await window.medichatDatabase.loadDoctors();
            console.log('✅ Data loaded from database successfully');
            return;
        } catch (error) {
            console.error('❌ Database loading failed, falling back to localStorage:', error);
        }
    }

    // Fallback to localStorage
    console.log('📱 Loading data from localStorage...');
    const savedData = localStorage.getItem('medichat_data');
    let needsUpdate = false;

    if (savedData) {
        try {
            const parsedData = JSON.parse(savedData);

            // Check if data structure is current (has showOnHomepage property)
            if (parsedData.length > 0 && parsedData[0].showOnHomepage === undefined) {
                needsUpdate = true;
            } else {
                window.medConsultApp.doctors = parsedData;
                console.log(`✅ Loaded ${parsedData.length} doctors from localStorage`);
            }
        } catch (e) {
            needsUpdate = true;
        }
    } else {
        needsUpdate = true;
    }

    // Update data if needed
    if (needsUpdate) {
        window.medConsultApp.doctors = [...doctorsData];
        localStorage.setItem('medichat_data', JSON.stringify(window.medConsultApp.doctors));
        console.log('📝 Data structure updated to latest version');
    }
}

function setupMainPageRealTimeUpdates() {
    // Listen for doctor status changes and update main page immediately
    window.addEventListener('doctorStatusChanged', (event) => {
        const { newData } = event.detail;

        // Re-render doctor cards to reflect status changes
        if (newData.hasOwnProperty('active')) {
            renderDoctorCards();
            renderSpecialties(); // Also update specialties if container exists
        }
    });
}

function applyAnimations() {
    const elementsToFadeIn = document.querySelectorAll('.hero, .step, .doctor-card, .profile-card, .dashboard-form, .stat-card, .doctors-table-section');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    elementsToFadeIn.forEach(el => {
        observer.observe(el);
    });
}

function renderNavbar() {
    const header = document.getElementById('main-header');

    // Get top 4 specialties for header
    const topSpecialties = getTopSpecialtiesForHeader();

    header.innerHTML = `
        <nav>
            <a href="index.html" class="logo">Med<span>rapide</span></a>

            <ul class="nav-links">
                <li><a href="index.html">الرئيسية</a></li>
                <li><a href="all-doctors.html">الأطباء</a></li>
                <li class="dropdown">
                    <a href="all-specialties.html" class="dropdown-toggle">التخصصات <span class="dropdown-arrow">▼</span></a>
                    <ul class="dropdown-menu">
                        ${topSpecialties.map(specialty => `
                            <li><a href="specialty.html?name=${encodeURIComponent(specialty.name)}">${specialty.name} (${specialty.count})</a></li>
                        `).join('')}
                        <li class="dropdown-divider"></li>
                        <li><a href="all-specialties.html" class="view-all-link">جميع التخصصات</a></li>
                    </ul>
                </li>
                <li><a href="#contact-section" onclick="scrollToAbout()">من نحن</a></li>
                <li><a href="#contact-section">اتصل بنا</a></li>
            </ul>

            <button class="menu-btn" onclick="openNav()">&#9776;</button>

            <div id="menu-sidebar" class="sidebar">
                <div class="sidebar-header">
                    <h3 class="sidebar-title">لوحات التحكم</h3>
                    <a href="javascript:void(0)" class="close-btn" onclick="closeNav()">&times;</a>
                </div>
                <div class="sidebar-content">
                    <a href="doctor-dashboard.html" class="sidebar-link">
                        <span>لوحة تحكم الطبيب</span>
                    </a>
                    <a href="secretary-dashboard.html" class="sidebar-link">
                        <span>لوحة تحكم السكرتاريا</span>
                    </a>
                    <a href="admin-dashboard.html" class="sidebar-link">
                        <span>لوحة تحكم الإدارة</span>
                    </a>
                </div>
            </div>
        </nav>
    `;

    // Setup dropdown functionality
    setupDropdownMenu();
}

function getTopSpecialtiesForHeader() {
    if (!window.medConsultApp) return [];

    const specialtyStats = {};
    window.medConsultApp.doctors.forEach(doctor => {
        if (doctor.active) {
            if (specialtyStats[doctor.specialty]) {
                specialtyStats[doctor.specialty]++;
            } else {
                specialtyStats[doctor.specialty] = 1;
            }
        }
    });

    return Object.entries(specialtyStats)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 4);
}

function setupDropdownMenu() {
    const dropdown = document.querySelector('.dropdown');
    const dropdownMenu = document.querySelector('.dropdown-menu');

    if (!dropdown || !dropdownMenu) return;

    dropdown.addEventListener('mouseenter', () => {
        dropdownMenu.style.display = 'block';
        setTimeout(() => {
            dropdownMenu.classList.add('show');
        }, 10);
    });

    dropdown.addEventListener('mouseleave', () => {
        dropdownMenu.classList.remove('show');
        setTimeout(() => {
            dropdownMenu.style.display = 'none';
        }, 300);
    });
}

function renderFooter() {
    const footer = document.getElementById('main-footer');
    footer.innerHTML = `
        <div class="container">
            <div class="footer-content">
                <div class="footer-section about">
                    <h2 class="logo-footer">Med<span>rapide</span></h2>
                    <p>منصة Medrapide هي الحل الأمثل للاستشارات الطبية عبر الإنترنت في المغرب. نربط المرضى بأفضل الأطباء المتخصصين لتقديم استشارات طبية آمنة وموثوقة من خلال تقنيات حديثة ومتطورة. نهدف إلى جعل الرعاية الصحية في متناول الجميع بسهولة وأمان.</p>

                </div>
                <div class="footer-section links">
                    <h3>روابط سريعة</h3>
                    <ul>
                        <li><a href="all-doctors.html">جميع الأطباء</a></li>
                        <li><a href="all-specialties.html">جميع التخصصات</a></li>
                        <li><a href="faq.html">الأسئلة الشائعة</a></li>
                        <li><a href="privacy-policy.html">سياسة الخصوصية</a></li>
                        <li><a href="terms-of-service.html">شروط الاستخدام</a></li>
                        <li><a href="join-us.html">العمل معنا</a></li>
                    </ul>
                </div>
                <div id="contact-section" class="footer-section contact">
                    <h3>تواصل معنا</h3>
                    <p><i class="icon-email"></i> <a href="mailto:${getContactEmail()}" class="contact-email">${getContactEmail()}</a></p>
                    <p><i class="icon-phone"></i> <a href="tel:${getContactPhone().replace(/\s/g, '')}" class="contact-phone">${getContactPhone()}</a></p>
                    <p><i class="icon-location"></i> مراكش، المغرب</p>
                    <div class="social-links">
                        ${getSocialLink('facebook') !== '#' ? `
                        <a href="${getSocialLink('facebook')}" class="social-link facebook" title="فيسبوك" target="_blank">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                            </svg>
                        </a>` : ''}
                        ${getSocialLink('instagram') !== '#' ? `
                        <a href="${getSocialLink('instagram')}" class="social-link instagram" title="إنستغرام" target="_blank">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                            </svg>
                        </a>` : ''}
                        ${getSocialLink('twitter') !== '#' ? `
                        <a href="${getSocialLink('twitter')}" class="social-link twitter" title="تويتر" target="_blank">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                            </svg>
                        </a>` : ''}
                        ${getSocialLink('linkedin') !== '#' ? `
                        <a href="${getSocialLink('linkedin')}" class="social-link linkedin" title="لينكد إن" target="_blank">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                            </svg>
                        </a>` : ''}
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                &copy; ${new Date().getFullYear()} Medrapide. جميع الحقوق محفوظة.
            </div>
        </div>
    `;
}

function renderDoctorCards() {
    const container = document.getElementById('doctor-cards-container');
    if (!container) {
        console.error("Element with ID 'doctor-cards-container' not found.");
        return;
    }

    // Get only active doctors that should show on homepage
    const activeDoctors = window.medConsultApp.doctors.filter(doctor =>
        doctor.active && doctor.showOnHomepage !== false
    );

    if (activeDoctors.length === 0) {
        container.innerHTML = `
            <div class="no-doctors-message">
                <h3>لا يوجد أطباء متاحون حاليًا</h3>
                <p>نعتذر، جميع الأطباء غير متاحين في الوقت الحالي. يرجى المحاولة لاحقاً.</p>
            </div>
        `;
        return;
    }

    const cardsHtml = activeDoctors.map(doctor => {
        return `
            <div class="doctor-card" data-doctor-id="${doctor.id}">
                <img src="${doctor.image}" alt="صورة الطبيب ${doctor.name}" class="doctor-image" loading="lazy">
                <div class="card-content">
                    <h3>${doctor.name}</h3>
                    <p class="specialty">${doctor.specialty}</p>
                    <div class="doctor-meta">
                        <span class="experience">خبرة ${doctor.experience} سنوات</span>
                        <span class="price">50 درهم</span>
                    </div>
                    <div class="card-buttons">
                        <a href="https://wa.me/${doctor.whatsapp}?text=أرغب في حجز استشارة طبية من موقع Medrapide مع ${doctor.name}"
                           target="_blank"
                           class="btn whatsapp-btn"
                           onclick="trackConsultationClick('${doctor.id}', 'whatsapp', this)">
                            💬 استشارة فورية
                        </a>
                        <a href="doctor.html?id=${doctor.id}"
                           class="btn profile-btn"
                           onclick="trackConsultationClick('${doctor.id}', 'profile', this)">
                            👨‍⚕️ ملف الطبيب
                        </a>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = cardsHtml;
}

function renderSpecialties() {
    const container = document.getElementById('specialties-container');
    if (!container) {
        console.error("Element with ID 'specialties-container' not found.");
        return;
    }

    // Get unique specialties with doctor counts (only homepage doctors for main page)
    const specialtyStats = {};
    window.medConsultApp.doctors.forEach(doctor => {
        // Only count doctors that should show on homepage for main page specialties
        if (doctor.showOnHomepage !== false) {
            if (specialtyStats[doctor.specialty]) {
                specialtyStats[doctor.specialty].total++;
                if (doctor.active) {
                    specialtyStats[doctor.specialty].active++;
                }
            } else {
                specialtyStats[doctor.specialty] = {
                    total: 1,
                    active: doctor.active ? 1 : 0
                };
            }
        }
    });

    // Get top 4 specialties with active doctors
    const topSpecialties = Object.entries(specialtyStats)
        .filter(([_, stats]) => stats.active > 0)
        .sort((a, b) => b[1].active - a[1].active)
        .slice(0, 4);

    if (topSpecialties.length === 0) {
        container.innerHTML = '<p class="no-specialties">لا توجد تخصصات متاحة حالياً.</p>';
        return;
    }

    const specialtiesHtml = topSpecialties.map(([specialty, stats]) => {
        return `
            <div class="specialty-card" data-specialty="${specialty}">
                <div class="specialty-icon">
                    ${getSpecialtyIcon(specialty)}
                </div>
                <div class="specialty-content">
                    <h3>${specialty}</h3>
                    <p class="doctor-count">${stats.active} ${stats.active === 1 ? 'طبيب متاح' : 'أطباء متاحين'}</p>
                    <a href="specialty.html?name=${encodeURIComponent(specialty)}" class="btn specialty-btn">
                        عرض الأطباء
                    </a>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = specialtiesHtml;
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
        'طبيب أسنان': '🦷'
    };
    return icons[specialty] || '👨‍⚕️';
}

// Track consultation clicks for analytics
function trackConsultationClick(doctorId, type, buttonElement) {
    console.log(`Consultation ${type} clicked for doctor ${doctorId}`);

    // Add visual feedback
    const button = buttonElement || document.activeElement;
    const originalText = button.textContent;

    if (type === 'whatsapp') {
        button.innerHTML = '<span class="loading"></span> جاري التوجيه...';
        button.style.pointerEvents = 'none';

        setTimeout(() => {
            button.innerHTML = originalText;
            button.style.pointerEvents = 'auto';
        }, 2000);
    }

    // In a real app, this would send analytics data to a server
    if (window.medConsultApp) {
        window.medConsultApp.analytics = window.medConsultApp.analytics || [];
        window.medConsultApp.analytics.push({
            doctorId,
            type,
            timestamp: new Date().toISOString()
        });
    }
}

// Add smooth scrolling to anchor links
document.addEventListener('DOMContentLoaded', () => {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add loading states to forms
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', function() {
            const submitBtn = this.querySelector('button[type="submit"]');
            if (submitBtn && !submitBtn.disabled) {
                const originalText = submitBtn.textContent;
                submitBtn.innerHTML = '<span class="loading"></span> جاري الحفظ...';
                submitBtn.disabled = true;

                // Re-enable after 3 seconds (in real app, this would be after server response)
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, 3000);
            }
        });
    });
});

// Add keyboard navigation support
document.addEventListener('keydown', (e) => {
    // Close modals with Escape key
    if (e.key === 'Escape') {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (modal.style.display === 'block') {
                modal.style.display = 'none';
            }
        });

        // Close sidebar
        const sidebar = document.getElementById('menu-sidebar');
        if (sidebar && sidebar.style.width !== '0px') {
            closeNav();
        }
    }
});

// Add intersection observer for animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements that should animate
    document.querySelectorAll('.doctor-card, .stat-card, .step, .admin-doctor-card').forEach(el => {
        observer.observe(el);
    });
}

/* Sidebar Functions */
function openNav() {
    document.getElementById("menu-sidebar").style.width = "250px";
}

function closeNav() {
    document.getElementById("menu-sidebar").style.width = "0";
}

/* Scroll to About Section */
function scrollToAbout() {
    const aboutSection = document.querySelector('.footer-section.about');
    if (aboutSection) {
        aboutSection.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        // Add highlight effect
        aboutSection.style.backgroundColor = 'rgba(89, 193, 189, 0.1)';
        aboutSection.style.borderRadius = '12px';
        aboutSection.style.padding = '20px';
        aboutSection.style.transition = 'all 0.3s ease';

        setTimeout(() => {
            aboutSection.style.backgroundColor = '';
            aboutSection.style.padding = '';
        }, 3000);
    }
}

// Function to refresh current page displays
function refreshCurrentPageDisplays() {
    // Force refresh of current page elements
    if (document.getElementById('doctor-cards-container')) {
        renderDoctorCards();
    }
    if (document.getElementById('specialties-container')) {
        renderSpecialties();
    }
    if (document.getElementById('all-doctors-container')) {
        renderAllDoctors();
    }
}

// Function to update links from localStorage
function updateLinksFromStorage() {
    const savedLinks = JSON.parse(localStorage.getItem('medichat_links') || '{}');
    if (Object.keys(savedLinks).length > 0) {
        updateLinksInCurrentPage(savedLinks);
    }
}

function updateLinksInCurrentPage(links) {
    // Update PayPal links in all payment buttons
    const paymentButtons = document.querySelectorAll('a[href*="paypal.com"], .payment-btn, .consult-btn');
    paymentButtons.forEach(button => {
        if (links.paypalLink) {
            button.href = links.paypalLink;
        }
    });

    // Update social media links in footer
    updateSocialMediaLinksInPage(links);

    // Update contact information
    updateContactInfoInPage(links);
}

function updateSocialMediaLinksInPage(links) {
    // Update Facebook link
    const facebookLinks = document.querySelectorAll('a[href*="facebook.com"], .facebook-link, .social-link.facebook');
    facebookLinks.forEach(link => {
        if (links.facebookLink) {
            link.href = links.facebookLink;
            link.style.display = 'inline-block';
        } else {
            link.style.display = 'none';
        }
    });

    // Update Twitter link
    const twitterLinks = document.querySelectorAll('a[href*="twitter.com"], .twitter-link, .social-link.twitter');
    twitterLinks.forEach(link => {
        if (links.twitterLink) {
            link.href = links.twitterLink;
            link.style.display = 'inline-block';
        } else {
            link.style.display = 'none';
        }
    });

    // Update Instagram link
    const instagramLinks = document.querySelectorAll('a[href*="instagram.com"], .instagram-link, .social-link.instagram');
    instagramLinks.forEach(link => {
        if (links.instagramLink) {
            link.href = links.instagramLink;
            link.style.display = 'inline-block';
        } else {
            link.style.display = 'none';
        }
    });

    // Update LinkedIn link
    const linkedinLinks = document.querySelectorAll('a[href*="linkedin.com"], .linkedin-link, .social-link.linkedin');
    linkedinLinks.forEach(link => {
        if (links.linkedinLink) {
            link.href = links.linkedinLink;
            link.style.display = 'inline-block';
        } else {
            link.style.display = 'none';
        }
    });


}

function updateContactInfoInPage(links) {
    // Update email links with multiple selectors
    const emailSelectors = [
        'a[href^="mailto:"]',
        '.contact-email',
        '.footer-email',
        '#contact-email',
        '.email-link'
    ];

    emailSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            if (links.contactEmail) {
                element.href = `mailto:${links.contactEmail}`;
                if (element.textContent && element.textContent.includes('@')) {
                    element.textContent = links.contactEmail;
                }
                console.log(`Updated email in page: ${selector}`);
            }
        });
    });

    // Update phone links with multiple selectors
    const phoneSelectors = [
        'a[href^="tel:"]',
        '.contact-phone',
        '.footer-phone',
        '#contact-phone',
        '.phone-link'
    ];

    phoneSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            if (links.contactPhone) {
                element.href = `tel:${links.contactPhone}`;
                if (element.textContent && (element.textContent.includes('+') || element.textContent.includes('0'))) {
                    element.textContent = links.contactPhone;
                }
                console.log(`Updated phone in page: ${selector}`);
            }
        });
    });

    // Force re-render footer if function exists
    if (typeof renderFooter === 'function') {
        console.log('🔄 Re-rendering footer with updated links');
        renderFooter();
    }
}

// Helper functions to get contact info from saved links
function getContactEmail() {
    const savedLinks = JSON.parse(localStorage.getItem('medichat_links') || '{}');
    return savedLinks.contactEmail || 'contact@medichat.ma';
}

function getContactPhone() {
    const savedLinks = JSON.parse(localStorage.getItem('medichat_links') || '{}');
    return savedLinks.contactPhone || '+212 5 24 00 00 00';
}

function getSocialLink(platform) {
    const savedLinks = JSON.parse(localStorage.getItem('medichat_links') || '{}');
    const linkMap = {
        'facebook': savedLinks.facebookLink,
        'twitter': savedLinks.twitterLink,
        'instagram': savedLinks.instagramLink,
        'linkedin': savedLinks.linkedinLink
    };

    // إذا لم يكن هناك رابط محفوظ، استخدم الرابط الافتراضي من config.js
    if (!linkMap[platform] || linkMap[platform] === '#') {
        const defaultLinks = window.MedConsultConfig?.socialMedia || {};
        return defaultLinks[platform] || '#';
    }

    return linkMap[platform];
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.medConsultApp.init();

    // Load and apply saved links
    updateLinksFromStorage();

    // Listen for storage changes from other tabs
    window.addEventListener('storage', function(e) {
        if (e.key === 'medichat_links' && e.newValue) {
            console.log('🔄 Links updated from storage event');
            const links = JSON.parse(e.newValue);
            updateLinksInCurrentPage(links);

            // Force re-render footer
            if (typeof renderFooter === 'function') {
                setTimeout(() => {
                    renderFooter();
                }, 100);
            }
        }

        if (e.key === 'medichat_data' && e.newValue) {
            // Update doctors data
            const doctors = JSON.parse(e.newValue);
            if (window.medConsultApp) {
                window.medConsultApp.doctors = doctors;
                window.medConsultApp.refreshDisplays();
            }
        }
    });
});