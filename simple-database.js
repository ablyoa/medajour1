// Simple Database Integration - Direct and Reliable
// This file provides the simplest possible connection to Supabase

console.log('📦 Loading Simple Database Integration...');

// Supabase configuration
const SIMPLE_DB_CONFIG = {
    url: 'https://ekhufcrxwipalsuijhoj.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0'
};

// Simple database functions
window.simpleDB = {
    // Test connection
    async testConnection() {
        try {
            console.log('🔄 Testing simple database connection...');
            
            const response = await fetch(`${SIMPLE_DB_CONFIG.url}/rest/v1/doctors?select=id&limit=1`, {
                method: 'GET',
                headers: {
                    'apikey': SIMPLE_DB_CONFIG.key,
                    'Authorization': `Bearer ${SIMPLE_DB_CONFIG.key}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log('📡 Connection test response:', response.status);
            
            if (response.ok) {
                console.log('✅ Simple database connection successful!');
                return true;
            } else {
                console.error('❌ Simple database connection failed:', response.status);
                return false;
            }
        } catch (error) {
            console.error('❌ Simple database connection error:', error);
            return false;
        }
    },

    // Get all doctors
    async getAllDoctors() {
        try {
            console.log('📋 Fetching doctors with simple database...');
            
            const response = await fetch(`${SIMPLE_DB_CONFIG.url}/rest/v1/doctors?select=*&order=id`, {
                method: 'GET',
                headers: {
                    'apikey': SIMPLE_DB_CONFIG.key,
                    'Authorization': `Bearer ${SIMPLE_DB_CONFIG.key}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const doctors = await response.json();
                console.log(`✅ Simple database: Found ${doctors.length} doctors`);
                return doctors;
            } else {
                console.error('❌ Simple database: Failed to fetch doctors:', response.status);
                return [];
            }
        } catch (error) {
            console.error('❌ Simple database: Error fetching doctors:', error);
            return [];
        }
    },

    // Add doctor
    async addDoctor(doctorData) {
        try {
            console.log('➕ Adding doctor with simple database...');
            console.log('📝 Doctor data:', doctorData);

            // Prepare data for database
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

            console.log('📝 Prepared data for database:', dbData);

            const response = await fetch(`${SIMPLE_DB_CONFIG.url}/rest/v1/doctors`, {
                method: 'POST',
                headers: {
                    'apikey': SIMPLE_DB_CONFIG.key,
                    'Authorization': `Bearer ${SIMPLE_DB_CONFIG.key}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(dbData)
            });

            console.log('📡 Add doctor response:', response.status);

            if (response.ok) {
                const result = await response.json();
                console.log('✅ Simple database: Doctor added successfully:', result);
                return result.length > 0 ? result[0] : result;
            } else {
                const errorText = await response.text();
                console.error('❌ Simple database: Failed to add doctor:', response.status, errorText);
                throw new Error(`Failed to add doctor: ${response.status} - ${errorText}`);
            }
        } catch (error) {
            console.error('❌ Simple database: Error adding doctor:', error);
            throw error;
        }
    },

    // Get doctor by ID
    async getDoctorById(id) {
        try {
            console.log(`🔍 Getting doctor ${id} with simple database...`);
            
            const response = await fetch(`${SIMPLE_DB_CONFIG.url}/rest/v1/doctors?id=eq.${id}&select=*`, {
                method: 'GET',
                headers: {
                    'apikey': SIMPLE_DB_CONFIG.key,
                    'Authorization': `Bearer ${SIMPLE_DB_CONFIG.key}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const doctors = await response.json();
                const doctor = doctors.length > 0 ? doctors[0] : null;
                
                if (doctor) {
                    console.log(`✅ Simple database: Found doctor ${doctor.name}`);
                } else {
                    console.log('❌ Simple database: Doctor not found');
                }
                
                return doctor;
            } else {
                console.error('❌ Simple database: Failed to get doctor:', response.status);
                return null;
            }
        } catch (error) {
            console.error('❌ Simple database: Error getting doctor:', error);
            return null;
        }
    }
};

// Enhanced add doctor function for admin
window.addDoctorToDatabase = async function(doctorData) {
    console.log('🚀 Starting enhanced add doctor process...');
    
    try {
        // Test connection first
        const connected = await window.simpleDB.testConnection();
        
        if (!connected) {
            console.log('⚠️ Database connection failed, using localStorage');
            return { success: true, source: 'localStorage', message: 'قاعدة البيانات غير متاحة' };
        }

        // Try to add to database
        const result = await window.simpleDB.addDoctor(doctorData);
        
        if (result) {
            console.log('✅ Doctor added to database successfully');
            
            // Update localStorage with fresh data from database
            try {
                const allDoctors = await window.simpleDB.getAllDoctors();
                if (allDoctors && allDoctors.length > 0) {
                    localStorage.setItem('medichat_data', JSON.stringify(allDoctors));
                    
                    // Update global app data
                    if (window.medConsultApp) {
                        window.medConsultApp.doctors = allDoctors;
                    }
                }
            } catch (syncError) {
                console.error('⚠️ Failed to sync data after add:', syncError);
            }
            
            return { success: true, source: 'database', data: result };
        } else {
            throw new Error('No result returned from database');
        }
        
    } catch (error) {
        console.error('❌ Failed to add doctor to database:', error);
        
        // Fallback to localStorage
        console.log('📱 Falling back to localStorage...');
        
        try {
            // Generate new ID
            const maxId = Math.max(...window.medConsultApp.doctors.map(d => d.id), 0);
            doctorData.id = maxId + 1;
            
            // Add to app data
            window.medConsultApp.doctors.push(doctorData);
            
            // Save to localStorage
            localStorage.setItem('medichat_data', JSON.stringify(window.medConsultApp.doctors));
            
            return { success: true, source: 'localStorage', data: doctorData };
            
        } catch (localError) {
            console.error('❌ Failed to save to localStorage:', localError);
            return { success: false, error: localError.message };
        }
    }
};

// Auto-initialize and load data
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Auto-initializing simple database...');
    
    try {
        const connected = await window.simpleDB.testConnection();
        
        if (connected) {
            console.log('✅ Simple database connected, loading doctors...');
            
            const doctors = await window.simpleDB.getAllDoctors();
            
            if (doctors && doctors.length > 0) {
                // Update global app data
                if (window.medConsultApp) {
                    window.medConsultApp.doctors = doctors;
                }
                
                // Update localStorage
                localStorage.setItem('medichat_data', JSON.stringify(doctors));
                localStorage.setItem('medichat_last_sync', Date.now().toString());
                
                console.log(`📊 Simple database: Loaded ${doctors.length} doctors`);
                
                // Refresh displays if available
                if (typeof refreshAllDisplays === 'function') {
                    refreshAllDisplays();
                }
            }
        } else {
            console.log('⚠️ Simple database not available, using localStorage');
        }
    } catch (error) {
        console.error('❌ Simple database initialization failed:', error);
    }
});

console.log('✅ Simple Database Integration loaded successfully');
