// MediChat Backend System - Enhanced Version
// Robust localStorage-based backend with real-time updates

class MediChatBackend {
    constructor() {
        this.storageKey = 'medichat_data';
        this.backupKey = 'medichat_backup';
        this.isInitialized = false;
        this.updateListeners = [];
        this.initializeStorage();
        this.setupAutoSave();
        this.setupEventListeners();
    }

    initializeStorage() {
        try {
            // Check if data exists in localStorage
            const existingData = localStorage.getItem(this.storageKey);

            if (!existingData && window.medConsultApp && window.medConsultApp.doctors) {
                // Initialize with default data
                this.saveData(window.medConsultApp.doctors);
                console.log('Backend initialized with default data');
            } else if (existingData) {
                // Load existing data and update global state
                const savedData = JSON.parse(existingData);
                if (window.medConsultApp) {
                    window.medConsultApp.doctors = savedData;
                    console.log('Backend loaded existing data:', savedData.length, 'doctors');
                }
            }

            this.isInitialized = true;
        } catch (error) {
            console.error('Error initializing storage:', error);
            this.isInitialized = false;
        }
    }

    saveData(doctors) {
        try {
            // Create backup before saving
            const currentData = localStorage.getItem(this.storageKey);
            if (currentData) {
                localStorage.setItem(this.backupKey, currentData);
            }

            // Save new data
            localStorage.setItem(this.storageKey, JSON.stringify(doctors));
            
            // Update timestamp
            localStorage.setItem(this.storageKey + '_timestamp', Date.now().toString());
            
            console.log('Data saved successfully');
            return true;
        } catch (error) {
            console.error('Error saving data:', error);
            return false;
        }
    }

    loadData() {
        try {
            const data = localStorage.getItem(this.storageKey);
            if (data) {
                return JSON.parse(data);
            }
            return null;
        } catch (error) {
            console.error('Error loading data:', error);
            return null;
        }
    }

    updateDoctor(doctorId, updates) {
        try {
            console.log('Updating doctor:', doctorId, 'with updates:', updates);

            // Get current data
            let doctors = this.loadData();
            if (!doctors && window.medConsultApp && window.medConsultApp.doctors) {
                doctors = [...window.medConsultApp.doctors];
            }

            if (!doctors) {
                console.error('No doctors data available');
                return false;
            }

            const doctorIndex = doctors.findIndex(d => d.id === parseInt(doctorId));
            if (doctorIndex === -1) {
                console.error('Doctor not found:', doctorId);
                return false;
            }

            // Update doctor data
            const oldData = { ...doctors[doctorIndex] };
            Object.assign(doctors[doctorIndex], updates);

            console.log('Doctor updated from:', oldData, 'to:', doctors[doctorIndex]);

            // Save updated data
            const success = this.saveData(doctors);

            if (success) {
                // Update global app state immediately
                window.medConsultApp.doctors = doctors;

                // Trigger immediate UI refresh
                this.forceRefreshAll();

                // Trigger update event
                this.triggerUpdateEvent(doctorId, updates, doctors[doctorIndex]);

                console.log('Doctor update successful');
            }

            return success;
        } catch (error) {
            console.error('Error updating doctor:', error);
            return false;
        }
    }

    forceRefreshAll() {
        // Force refresh all UI components immediately
        setTimeout(() => {
            if (typeof renderDoctorCards === 'function') {
                renderDoctorCards();
            }
            if (typeof renderSpecialties === 'function') {
                renderSpecialties();
            }
            if (typeof loadAdminStats === 'function') {
                loadAdminStats();
            }
            if (typeof filterDoctors === 'function') {
                filterDoctors();
            }
            if (typeof filterDoctorsList === 'function') {
                filterDoctorsList();
            }
        }, 10);
    }

    addDoctor(doctorData) {
        try {
            const doctors = this.loadData();
            if (!doctors) return false;

            // Generate new ID
            const maxId = Math.max(...doctors.map(d => d.id), 0);
            doctorData.id = maxId + 1;

            // Add doctor
            doctors.push(doctorData);
            
            // Save updated data
            const success = this.saveData(doctors);
            
            if (success) {
                window.medConsultApp.doctors = doctors;
                this.triggerUpdateEvent(doctorData.id, doctorData);
            }
            
            return success;
        } catch (error) {
            console.error('Error adding doctor:', error);
            return false;
        }
    }

    deleteDoctor(doctorId) {
        try {
            const doctors = this.loadData();
            if (!doctors) return false;

            const filteredDoctors = doctors.filter(d => d.id !== doctorId);
            
            if (filteredDoctors.length === doctors.length) {
                return false; // Doctor not found
            }

            const success = this.saveData(filteredDoctors);
            
            if (success) {
                window.medConsultApp.doctors = filteredDoctors;
                this.triggerUpdateEvent(doctorId, { deleted: true });
            }
            
            return success;
        } catch (error) {
            console.error('Error deleting doctor:', error);
            return false;
        }
    }

    triggerUpdateEvent(doctorId, updates, doctorData) {
        // Trigger multiple events for different components
        const events = [
            new CustomEvent('doctorDataChanged', {
                detail: { doctorId, updates, doctorData, timestamp: Date.now() }
            }),
            new CustomEvent('doctorStatusChanged', {
                detail: { doctorId, newData: updates, doctor: doctorData, timestamp: Date.now() }
            }),
            new CustomEvent('dataRefreshRequired', {
                detail: { type: 'doctor_update', doctorId, timestamp: Date.now() }
            })
        ];

        events.forEach(event => {
            window.dispatchEvent(event);
            console.log('Event dispatched:', event.type, event.detail);
        });

        // Notify all registered listeners
        this.updateListeners.forEach(listener => {
            try {
                listener(doctorId, updates, doctorData);
            } catch (error) {
                console.error('Error in update listener:', error);
            }
        });
    }

    addUpdateListener(listener) {
        this.updateListeners.push(listener);
    }

    removeUpdateListener(listener) {
        const index = this.updateListeners.indexOf(listener);
        if (index > -1) {
            this.updateListeners.splice(index, 1);
        }
    }

    setupEventListeners() {
        // Listen for page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && this.isInitialized) {
                this.syncData();
            }
        });

        // Listen for storage changes from other tabs
        window.addEventListener('storage', (e) => {
            if (e.key === this.storageKey && e.newValue) {
                try {
                    const newData = JSON.parse(e.newValue);
                    window.medConsultApp.doctors = newData;
                    this.forceRefreshAll();
                    console.log('Data synced from other tab');
                } catch (error) {
                    console.error('Error syncing data from storage:', error);
                }
            }
        });
    }

    syncData() {
        try {
            const savedData = this.loadData();
            if (savedData && window.medConsultApp) {
                window.medConsultApp.doctors = savedData;
                this.forceRefreshAll();
                console.log('Data synced successfully');
            }
        } catch (error) {
            console.error('Error syncing data:', error);
        }
    }

    setupAutoSave() {
        // Auto-save every 30 seconds
        setInterval(() => {
            if (window.medConsultApp && window.medConsultApp.doctors) {
                this.saveData(window.medConsultApp.doctors);
            }
        }, 30000);

        // Save on page unload
        window.addEventListener('beforeunload', () => {
            if (window.medConsultApp && window.medConsultApp.doctors) {
                this.saveData(window.medConsultApp.doctors);
            }
        });
    }

    exportData() {
        const data = this.loadData();
        if (!data) return null;

        const exportData = {
            doctors: data,
            timestamp: Date.now(),
            version: '1.0'
        };

        return JSON.stringify(exportData, null, 2);
    }

    importData(jsonData) {
        try {
            const importedData = JSON.parse(jsonData);
            
            if (!importedData.doctors || !Array.isArray(importedData.doctors)) {
                throw new Error('Invalid data format');
            }

            const success = this.saveData(importedData.doctors);
            
            if (success) {
                window.medConsultApp.doctors = importedData.doctors;
                window.medConsultApp.refreshDisplays();
            }
            
            return success;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    restoreBackup() {
        try {
            const backupData = localStorage.getItem(this.backupKey);
            if (!backupData) return false;

            const doctors = JSON.parse(backupData);
            const success = this.saveData(doctors);
            
            if (success) {
                window.medConsultApp.doctors = doctors;
                window.medConsultApp.refreshDisplays();
            }
            
            return success;
        } catch (error) {
            console.error('Error restoring backup:', error);
            return false;
        }
    }

    clearData() {
        try {
            localStorage.removeItem(this.storageKey);
            localStorage.removeItem(this.backupKey);
            localStorage.removeItem(this.storageKey + '_timestamp');
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    }

    getStats() {
        const doctors = this.loadData();
        if (!doctors) return null;

        const stats = {
            totalDoctors: doctors.length,
            activeDoctors: doctors.filter(d => d.active).length,
            inactiveDoctors: doctors.filter(d => !d.active).length,
            specialties: [...new Set(doctors.map(d => d.specialty))].length,
            lastUpdate: localStorage.getItem(this.storageKey + '_timestamp')
        };

        return stats;
    }
}

// API-like interface for easy integration
class MedrapideAPI {
    constructor(backend) {
        this.backend = backend;
    }

    // Doctor operations
    async getDoctors() {
        return this.backend.loadData() || [];
    }

    async getDoctor(id) {
        const doctors = await this.getDoctors();
        return doctors.find(d => d.id === id) || null;
    }

    async updateDoctor(id, updates) {
        return this.backend.updateDoctor(id, updates);
    }

    async addDoctor(doctorData) {
        return this.backend.addDoctor(doctorData);
    }

    async deleteDoctor(id) {
        return this.backend.deleteDoctor(id);
    }

    // Utility operations
    async getStats() {
        return this.backend.getStats();
    }

    async exportData() {
        return this.backend.exportData();
    }

    async importData(jsonData) {
        return this.backend.importData(jsonData);
    }

    async restoreBackup() {
        return this.backend.restoreBackup();
    }
}

// Initialize backend when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Wait for medConsultApp to be available
    const initBackend = () => {
        if (window.medConsultApp) {
            // Initialize backend
            window.medrapideBackend = new MediChatBackend();
            window.medrapideAPI = new MedrapideAPI(window.medrapideBackend);

            // Override medConsultApp methods to use backend
            const originalUpdateDoctor = window.medConsultApp.updateDoctor;
            window.medConsultApp.updateDoctor = function(doctorId, newData) {
                console.log('medConsultApp.updateDoctor called:', doctorId, newData);

                // Use backend for persistence
                const success = window.mediChatBackend.updateDoctor(doctorId, newData);

                if (success) {
                    console.log('Backend update successful, refreshing displays');
                    // Force immediate refresh
                    this.refreshDisplays();
                    window.mediChatBackend.forceRefreshAll();
                } else {
                    console.error('Backend update failed');
                }

                return success;
            };

            // Override refreshDisplays to be more aggressive
            const originalRefreshDisplays = window.medConsultApp.refreshDisplays;
            window.medConsultApp.refreshDisplays = function() {
                console.log('Refreshing all displays');

                // Call original method
                if (originalRefreshDisplays) {
                    originalRefreshDisplays.call(this);
                }

                // Force additional refresh
                window.medrapideBackend.forceRefreshAll();
            };

            console.log('Medrapide Backend initialized successfully');
        } else {
            // Retry after a short delay
            setTimeout(initBackend, 100);
        }
    };

    initBackend();
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MediChatBackend, MedrapideAPI };
}
