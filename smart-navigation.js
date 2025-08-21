// Smart Navigation System for MediChat
class SmartNavigation {
    constructor() {
        this.navigationStack = [];
        this.currentPage = '';
        this.setupNavigation();
    }

    setupNavigation() {
        // Initialize navigation on page load
        this.initializePage();
        
        // Setup back button functionality
        this.setupBackButtons();
        
        // Track navigation changes
        this.trackNavigation();
    }

    initializePage() {
        const currentPath = window.location.pathname;
        const currentPage = this.getPageFromPath(currentPath);
        
        this.currentPage = currentPage;
        this.addToStack(currentPage);
        this.updateBackButton();
    }

    getPageFromPath(path) {
        const filename = path.split('/').pop() || 'index.html';
        
        const pageMap = {
            'index.html': { name: 'الرئيسية', url: 'index.html', level: 0 },
            'all-doctors.html': { name: 'جميع الأطباء', url: 'all-doctors.html', level: 1 },
            'all-specialties.html': { name: 'جميع التخصصات', url: 'all-specialties.html', level: 1 },
            'specialty.html': { name: 'التخصص', url: 'specialty.html', level: 2 },
            'doctor.html': { name: 'ملف الطبيب', url: 'doctor.html', level: 2 },
            'doctor-dashboard.html': { name: 'لوحة تحكم الأطباء', url: 'doctor-dashboard.html', level: 1 },
            'edit-doctor.html': { name: 'تعديل الطبيب', url: 'edit-doctor.html', level: 2 },
            'admin-dashboard.html': { name: 'لوحة تحكم الإدارة', url: 'admin-dashboard.html', level: 1 }
        };

        return pageMap[filename] || { name: 'صفحة غير معروفة', url: 'index.html', level: 0 };
    }

    addToStack(page) {
        // Remove duplicates and add current page
        this.navigationStack = this.navigationStack.filter(p => p.url !== page.url);
        this.navigationStack.push(page);
        
        // Keep only last 5 pages
        if (this.navigationStack.length > 5) {
            this.navigationStack.shift();
        }
    }

    getBackDestination() {
        if (this.navigationStack.length < 2) {
            return { name: 'الرئيسية', url: 'index.html', level: 0 };
        }

        // Get the previous page
        const currentPageIndex = this.navigationStack.length - 1;
        const previousPage = this.navigationStack[currentPageIndex - 1];
        
        // Smart navigation logic
        const currentLevel = this.currentPage.level;
        
        if (currentLevel === 0) {
            // Already at home, nowhere to go back
            return null;
        } else if (currentLevel === 1) {
            // Go back to home
            return { name: 'الرئيسية', url: 'index.html', level: 0 };
        } else if (currentLevel === 2) {
            // Go back to appropriate level 1 page
            return this.getSmartBackDestination();
        }
        
        return previousPage;
    }

    getSmartBackDestination() {
        const currentPath = window.location.pathname;
        const urlParams = new URLSearchParams(window.location.search);
        
        if (currentPath.includes('specialty.html')) {
            return { name: 'جميع التخصصات', url: 'all-specialties.html', level: 1 };
        } else if (currentPath.includes('doctor.html')) {
            return { name: 'جميع الأطباء', url: 'all-doctors.html', level: 1 };
        } else if (currentPath.includes('edit-doctor.html')) {
            return { name: 'لوحة تحكم الأطباء', url: 'doctor-dashboard.html', level: 1 };
        }
        
        // Default fallback
        return { name: 'الرئيسية', url: 'index.html', level: 0 };
    }

    setupBackButtons() {
        // Find all back buttons and replace them with smart navigation
        const backButtons = document.querySelectorAll('.back-link');
        
        backButtons.forEach(button => {
            // Remove existing href
            button.removeAttribute('href');
            
            // Add click handler
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateBack();
            });
            
            // Add cursor pointer
            button.style.cursor = 'pointer';
        });
    }

    updateBackButton() {
        const backDestination = this.getBackDestination();
        const backButtons = document.querySelectorAll('.back-link');

        backButtons.forEach(button => {
            if (backDestination) {
                button.style.display = 'inline-flex';
                // Simple "رجوع" text for all buttons
                button.innerHTML = `← رجوع`;
                button.setAttribute('data-destination', backDestination.url);
                button.setAttribute('title', `العودة إلى ${backDestination.name}`);
            } else {
                button.style.display = 'none';
            }
        });
    }

    navigateBack() {
        const backDestination = this.getBackDestination();
        
        if (backDestination) {
            // Add smooth transition effect
            document.body.style.opacity = '0.8';
            document.body.style.transition = 'opacity 0.3s ease';
            
            setTimeout(() => {
                window.location.href = backDestination.url;
            }, 150);
        }
    }

    trackNavigation() {
        // Track when user navigates to new pages
        window.addEventListener('beforeunload', () => {
            // Save navigation state to sessionStorage
            sessionStorage.setItem('mediChatNavigation', JSON.stringify(this.navigationStack));
        });

        // Restore navigation state on page load
        const savedNavigation = sessionStorage.getItem('mediChatNavigation');
        if (savedNavigation) {
            try {
                this.navigationStack = JSON.parse(savedNavigation);
            } catch (e) {
                console.log('Could not restore navigation state');
            }
        }
    }

    // Public method to manually add navigation
    navigateTo(pageName, url, level = 1) {
        const page = { name: pageName, url: url, level: level };
        this.addToStack(page);
        this.currentPage = page;
        this.updateBackButton();
    }
}

// Enhanced Back Button Styling
function enhanceBackButtonStyling() {
    const style = document.createElement('style');
    style.textContent = `
        .back-link {
            display: inline-flex !important;
            align-items: center;
            gap: 8px;
            text-decoration: none;
            margin-bottom: 1.5rem;
            font-size: 1rem;
            font-weight: 600;
            padding: 12px 24px;
            background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
            color: var(--background-white);
            border-radius: 25px;
            box-shadow: 0 4px 15px rgba(13, 76, 146, 0.3);
            transition: all 0.3s ease;
            border: none;
            width: fit-content;
            cursor: pointer;
            user-select: none;
            position: relative;
            overflow: hidden;
        }

        .back-link:before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
            transition: left 0.5s;
        }

        .back-link:hover:before {
            left: 100%;
        }

        .back-link:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 25px rgba(13, 76, 146, 0.4);
            color: var(--background-white);
        }

        .back-link:active {
            transform: translateY(-1px);
        }
    `;
    document.head.appendChild(style);
}

// Initialize smart navigation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Enhance back button styling
    enhanceBackButtonStyling();
    
    // Initialize smart navigation
    window.smartNavigation = new SmartNavigation();
    
    console.log('Smart Navigation initialized');
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmartNavigation;
}
