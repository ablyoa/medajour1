// Database Integration for MediChat
// This file handles the integration between the website and Supabase database

// Initialize database connection
let medichatDB = null;
let isUsingDatabase = false;

// Initialize database on page load
document.addEventListener('DOMContentLoaded', async function() {
    await initializeDatabase();
});

async function initializeDatabase() {
    try {
        console.log('🔄 Initializing MediChat Database...');
        
        // Create database instance
        medichatDB = new MediChatDatabase();
        
        // Test connection
        const connected = await medichatDB.connect();
        
        if (connected) {
            isUsingDatabase = true;
            console.log('✅ Database integration enabled!');
            
            // Load doctors from database
            await loadDoctorsFromDatabase();
        } else {
            console.log('⚠️ Database connection failed, using localStorage fallback');
            isUsingDatabase = false;
        }
    } catch (error) {
        console.error('❌ Database initialization failed:', error);
        isUsingDatabase = false;
    }
}

// Load doctors from database and sync with localStorage
async function loadDoctorsFromDatabase() {
    try {
        if (!isUsingDatabase) return;
        
        console.log('📥 Loading doctors from database...');
        const doctors = await medichatDB.getAllDoctors();
        
        if (doctors && doctors.length > 0) {
            // Update medConsultApp with database data
            if (window.medConsultApp) {
                window.medConsultApp.doctors = doctors;
            }
            
            // Sync with localStorage for offline access
            localStorage.setItem('medichat_data', JSON.stringify(doctors));
            localStorage.setItem('medichat_last_sync', Date.now().toString());
            
            console.log(`✅ Loaded ${doctors.length} doctors from database`);
            
            // Refresh displays if functions exist
            if (typeof refreshAllDisplays === 'function') {
                refreshAllDisplays();
            }
        }
    } catch (error) {
        console.error('❌ Error loading doctors from database:', error);
    }
}

// Add doctor to database
async function addDoctorToDatabase(doctorData) {
    try {
        if (!isUsingDatabase || !medichatDB || !medichatDB.isConnected) {
            console.log('⚠️ Database not available, using localStorage only');
            return null;
        }

        console.log('➕ Adding doctor to database...');
        console.log('📝 Original doctor data:', doctorData);

        // Prepare data for database (convert field names)
        const dbData = {
            name: doctorData.name,
            specialty: doctorData.specialty,
            image: doctorData.image,
            active: doctorData.active !== false,
            whatsapp: doctorData.whatsapp,
            price: parseInt(doctorData.price) || 50,
            experience: parseInt(doctorData.experience) || 1,
            bio: doctorData.bio || `طبيب متخصص في ${doctorData.specialty}`,
            education: doctorData.education || 'دكتوراه في الطب',
            languages: doctorData.languages || 'العربية',
            payment_link: doctorData.paymentLink || 'https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C',
            show_on_homepage: doctorData.showOnHomepage || false
        };

        console.log('📝 Prepared database data:', dbData);

        const result = await medichatDB.addDoctor(dbData);
        console.log('📊 Database add result:', result);

        if (result) {
            console.log('✅ Doctor added to database successfully!');

            // Reload doctors from database to get updated data
            await loadDoctorsFromDatabase();

            return result;
        }

        console.log('⚠️ No result returned from database');
        return null;
    } catch (error) {
        console.error('❌ Error adding doctor to database:', error);
        console.error('🔍 Full error:', error);

        // Re-throw the error so the caller can handle it
        throw error;
    }
}

// Update doctor in database
async function updateDoctorInDatabase(doctorId, doctorData) {
    try {
        if (!isUsingDatabase) {
            console.log('⚠️ Database not available, using localStorage only');
            return null;
        }
        
        console.log(`📝 Updating doctor ${doctorId} in database...`);
        
        // Prepare data for database
        const dbData = {
            name: doctorData.name,
            specialty: doctorData.specialty,
            image: doctorData.image,
            active: doctorData.active !== false,
            whatsapp: doctorData.whatsapp,
            price: parseInt(doctorData.price) || 50,
            experience: parseInt(doctorData.experience) || 1,
            bio: doctorData.bio,
            education: doctorData.education,
            languages: doctorData.languages,
            payment_link: doctorData.paymentLink,
            show_on_homepage: doctorData.showOnHomepage || false
        };
        
        const result = await medichatDB.updateDoctor(doctorId, dbData);
        
        if (result) {
            console.log('✅ Doctor updated in database successfully!');
            
            // Reload doctors from database
            await loadDoctorsFromDatabase();
            
            return result;
        }
        
        return null;
    } catch (error) {
        console.error('❌ Error updating doctor in database:', error);
        return null;
    }
}

// Delete doctor from database
async function deleteDoctorFromDatabase(doctorId) {
    try {
        if (!isUsingDatabase) {
            console.log('⚠️ Database not available, using localStorage only');
            return false;
        }
        
        console.log(`🗑️ Deleting doctor ${doctorId} from database...`);
        
        const success = await medichatDB.deleteDoctor(doctorId);
        
        if (success) {
            console.log('✅ Doctor deleted from database successfully!');
            
            // Reload doctors from database
            await loadDoctorsFromDatabase();
            
            return true;
        }
        
        return false;
    } catch (error) {
        console.error('❌ Error deleting doctor from database:', error);
        return false;
    }
}

// Get doctor by ID from database
async function getDoctorFromDatabase(doctorId) {
    try {
        if (!isUsingDatabase) {
            // Fallback to localStorage
            const savedData = localStorage.getItem('medichat_data');
            if (savedData) {
                const doctors = JSON.parse(savedData);
                return doctors.find(d => d.id === doctorId) || null;
            }
            return null;
        }
        
        return await medichatDB.getDoctorById(doctorId);
    } catch (error) {
        console.error('❌ Error getting doctor from database:', error);
        return null;
    }
}

// Sync localStorage with database
async function syncWithDatabase() {
    try {
        if (!isUsingDatabase) return;
        
        console.log('🔄 Syncing with database...');
        await loadDoctorsFromDatabase();
        console.log('✅ Sync completed!');
    } catch (error) {
        console.error('❌ Sync failed:', error);
    }
}

// Check if database is available
function isDatabaseAvailable() {
    return isUsingDatabase && medichatDB && medichatDB.isConnected;
}

// Get database status
function getDatabaseStatus() {
    return {
        connected: isUsingDatabase,
        lastSync: localStorage.getItem('medichat_last_sync'),
        doctorsCount: window.medConsultApp ? window.medConsultApp.doctors.length : 0
    };
}

// Export functions for global use
window.medichatDatabase = {
    initialize: initializeDatabase,
    loadDoctors: loadDoctorsFromDatabase,
    addDoctor: addDoctorToDatabase,
    updateDoctor: updateDoctorInDatabase,
    deleteDoctor: deleteDoctorFromDatabase,
    getDoctor: getDoctorFromDatabase,
    sync: syncWithDatabase,
    isAvailable: isDatabaseAvailable,
    getStatus: getDatabaseStatus
};

// Auto-sync every 5 minutes if database is available
setInterval(async () => {
    if (isUsingDatabase) {
        await syncWithDatabase();
    }
}, 5 * 60 * 1000); // 5 minutes
