// Medrapide Application Updates and Enhancements
// This file contains additional functionality and improvements

// Enhanced Real-time Updates System
class MedrapideUpdates {
    constructor() {
        this.updateQueue = [];
        this.isProcessing = false;
        this.setupGlobalListeners();
    }

    setupGlobalListeners() {
        // Listen for doctor status changes across all pages
        window.addEventListener('doctorStatusChanged', (event) => {
            this.handleDoctorStatusChange(event.detail);
        });

        // Listen for page visibility changes to refresh data
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.refreshAllData();
            }
        });

        // Setup periodic updates every 30 seconds
        setInterval(() => {
            this.refreshAllData();
        }, 30000);
    }

    handleDoctorStatusChange(detail) {
        const { doctorId, newData } = detail;
        
        // Add to update queue
        this.updateQueue.push({
            type: 'doctor_status_change',
            doctorId,
            newData,
            timestamp: Date.now()
        });

        this.processUpdateQueue();
    }

    async processUpdateQueue() {
        if (this.isProcessing || this.updateQueue.length === 0) return;
        
        this.isProcessing = true;
        
        while (this.updateQueue.length > 0) {
            const update = this.updateQueue.shift();
            await this.processUpdate(update);
        }
        
        this.isProcessing = false;
    }

    async processUpdate(update) {
        switch (update.type) {
            case 'doctor_status_change':
                await this.updateDoctorStatus(update);
                break;
            default:
                console.log('Unknown update type:', update.type);
        }
    }

    async updateDoctorStatus(update) {
        const { doctorId, newData } = update;
        
        // Update all relevant UI components
        this.updateDoctorCards(doctorId, newData);
        this.updateSpecialtyCards();
        this.updateAdminDashboard();
        this.updateDoctorDashboard();
        
        // Show notification if status changed
        if (newData.hasOwnProperty('active')) {
            this.showGlobalNotification(doctorId, newData.active);
        }
    }

    updateDoctorCards(doctorId, newData) {
        // Update main page doctor cards
        const doctorCards = document.querySelectorAll(`[data-doctor-id="${doctorId}"]`);
        doctorCards.forEach(card => {
            if (newData.hasOwnProperty('active')) {
                card.classList.toggle('active', newData.active);
                card.classList.toggle('inactive', !newData.active);
                
                // Update status text
                const statusElement = card.querySelector('.status');
                if (statusElement) {
                    statusElement.textContent = newData.active ? 'متاح للاستشارة' : 'غير متاح حالياً';
                    statusElement.className = `status ${newData.active ? 'active' : 'inactive'}`;
                }
            }
        });
    }

    updateSpecialtyCards() {
        // Re-render specialties if container exists
        if (document.getElementById('specialties-container')) {
            renderSpecialties();
        }
    }

    updateAdminDashboard() {
        // Update admin dashboard if present
        if (typeof loadAdminStats === 'function') {
            loadAdminStats();
        }
        if (typeof filterDoctors === 'function') {
            filterDoctors();
        }
    }

    updateDoctorDashboard() {
        // Update doctor selection grid if present
        if (typeof filterDoctorsList === 'function') {
            filterDoctorsList();
        }
    }

    showGlobalNotification(doctorId, isActive) {
        const doctor = window.medConsultApp.getDoctorById(doctorId);
        if (!doctor) return;

        const message = `تم ${isActive ? 'تنشيط' : 'إلغاء تنشيط'} الطبيب ${doctor.name}`;
        const type = isActive ? 'success' : 'warning';
        
        this.createNotification(message, type);
    }

    createNotification(message, type = 'info') {
        // Remove existing notifications of the same type
        const existingNotifications = document.querySelectorAll(`.notification.${type}`);
        existingNotifications.forEach(notification => notification.remove());

        // Create new notification
        const notification = document.createElement('div');
        notification.className = `notification ${type} global-notification`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${this.getNotificationIcon(type)}</span>
                <span class="notification-message">${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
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

    getNotificationIcon(type) {
        const icons = {
            success: '✅',
            warning: '⚠️',
            error: '❌',
            info: 'ℹ️'
        };
        return icons[type] || 'ℹ️';
    }

    refreshAllData() {
        // Refresh main page if present
        if (document.getElementById('doctor-cards-container')) {
            renderDoctorCards();
        }
        
        // Refresh specialties if present
        if (document.getElementById('specialties-container')) {
            renderSpecialties();
        }
        
        // Refresh admin dashboard if present
        if (typeof loadAdminStats === 'function') {
            loadAdminStats();
        }
        
        // Refresh doctor dashboard if present
        if (typeof filterDoctorsList === 'function') {
            filterDoctorsList();
        }
    }
}

// Enhanced Navigation System
class NavigationManager {
    constructor() {
        this.navigationHistory = [];
        this.setupNavigationTracking();
    }

    setupNavigationTracking() {
        // Track page loads
        window.addEventListener('load', () => {
            this.addToHistory(window.location.href, document.title);
        });

        // Track navigation
        window.addEventListener('popstate', () => {
            this.addToHistory(window.location.href, document.title);
        });
    }

    addToHistory(url, title) {
        this.navigationHistory.push({
            url,
            title,
            timestamp: Date.now()
        });

        // Keep only last 10 entries
        if (this.navigationHistory.length > 10) {
            this.navigationHistory.shift();
        }
    }

    getBackUrl() {
        if (this.navigationHistory.length < 2) {
            return 'index.html';
        }
        return this.navigationHistory[this.navigationHistory.length - 2].url;
    }

    createSmartBackButton() {
        const backButtons = document.querySelectorAll('.back-link');
        backButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const backUrl = this.getBackUrl();
                window.location.href = backUrl;
            });
        });
    }
}

// Performance Monitoring
class PerformanceMonitor {
    constructor() {
        this.metrics = {};
        this.setupMonitoring();
    }

    setupMonitoring() {
        // Monitor page load time
        window.addEventListener('load', () => {
            const loadTime = performance.now();
            this.metrics.pageLoadTime = loadTime;
            console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
        });

        // Monitor function execution times
        this.wrapFunction('renderDoctorCards');
        this.wrapFunction('renderSpecialties');
        this.wrapFunction('filterDoctors');
    }

    wrapFunction(functionName) {
        if (typeof window[functionName] === 'function') {
            const originalFunction = window[functionName];
            window[functionName] = (...args) => {
                const startTime = performance.now();
                const result = originalFunction.apply(this, args);
                const endTime = performance.now();
                
                this.metrics[functionName] = endTime - startTime;
                console.log(`${functionName} executed in ${(endTime - startTime).toFixed(2)}ms`);
                
                return result;
            };
        }
    }

    getMetrics() {
        return this.metrics;
    }
}

// Initialize enhanced systems when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize update system
    window.medrapideUpdates = new MedrapideUpdates();
    
    // Initialize navigation manager
    window.navigationManager = new NavigationManager();
    
    // Initialize performance monitor (only in development)
    if (window.MedConsultConfig && window.MedConsultConfig.development.debug) {
        window.performanceMonitor = new PerformanceMonitor();
    }
    
    console.log('Medrapide enhanced systems initialized');
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MedrapideUpdates, NavigationManager, PerformanceMonitor };
}
