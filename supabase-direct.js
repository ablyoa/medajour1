// Direct Supabase Integration - Alternative approach
// This file provides a direct connection to Supabase with better error handling

const SUPABASE_CONFIG = {
    url: 'https://ekhufcrxwipalsuijhoj.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0'
};

class DirectSupabaseClient {
    constructor() {
        this.baseUrl = SUPABASE_CONFIG.url;
        this.apiKey = SUPABASE_CONFIG.anonKey;
        this.isConnected = false;
        this.lastError = null;
    }

    getHeaders() {
        return {
            'apikey': this.apiKey,
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
        };
    }

    async makeRequest(endpoint, options = {}) {
        const url = `${this.baseUrl}/rest/v1${endpoint}`;
        const headers = this.getHeaders();
        
        console.log(`🌐 Making request to: ${url}`);
        console.log(`📤 Method: ${options.method || 'GET'}`);
        
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    ...headers,
                    ...options.headers
                }
            });

            console.log(`📥 Response status: ${response.status}`);
            console.log(`📥 Response ok: ${response.ok}`);

            if (!response.ok) {
                const errorText = await response.text();
                console.error(`❌ HTTP Error ${response.status}:`, errorText);
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }

            const data = await response.json();
            console.log(`✅ Response data:`, data);
            return data;

        } catch (error) {
            console.error(`❌ Request failed:`, error);
            this.lastError = error.message;
            throw error;
        }
    }

    async testConnection() {
        try {
            console.log('🔄 Testing connection to Supabase...');
            const data = await this.makeRequest('/doctors?select=id&limit=1');
            this.isConnected = true;
            this.lastError = null;
            console.log('✅ Connection test successful');
            return true;
        } catch (error) {
            this.isConnected = false;
            this.lastError = error.message;
            console.error('❌ Connection test failed:', error);
            return false;
        }
    }

    async getAllDoctors() {
        try {
            console.log('📋 Fetching all doctors...');
            const doctors = await this.makeRequest('/doctors?select=*&order=id');
            console.log(`✅ Retrieved ${doctors.length} doctors`);
            return doctors;
        } catch (error) {
            console.error('❌ Failed to fetch doctors:', error);
            return [];
        }
    }

    async addDoctor(doctorData) {
        try {
            console.log('➕ Adding new doctor...');
            console.log('📝 Doctor data:', doctorData);

            // Remove id field to let database auto-generate
            const { id, ...dataToInsert } = doctorData;
            console.log('📝 Data to insert:', dataToInsert);

            const result = await this.makeRequest('/doctors', {
                method: 'POST',
                body: JSON.stringify(dataToInsert)
            });

            console.log('✅ Doctor added successfully:', result);
            return result.length > 0 ? result[0] : result;
        } catch (error) {
            console.error('❌ Failed to add doctor:', error);
            throw error;
        }
    }

    async getDoctorById(id) {
        try {
            console.log(`🔍 Fetching doctor with ID: ${id}`);
            const doctors = await this.makeRequest(`/doctors?id=eq.${id}&select=*`);
            const doctor = doctors.length > 0 ? doctors[0] : null;
            
            if (doctor) {
                console.log(`✅ Found doctor: ${doctor.name}`);
            } else {
                console.log('❌ Doctor not found');
            }
            
            return doctor;
        } catch (error) {
            console.error('❌ Failed to fetch doctor:', error);
            return null;
        }
    }

    getStatus() {
        return {
            connected: this.isConnected,
            lastError: this.lastError,
            url: this.baseUrl
        };
    }
}

// Global instance
window.directSupabase = new DirectSupabaseClient();

// Enhanced database manager
class DatabaseManager {
    constructor() {
        this.client = window.directSupabase;
        this.fallbackToLocal = true;
    }

    async initialize() {
        console.log('🚀 Initializing Database Manager...');
        
        try {
            const connected = await this.client.testConnection();
            
            if (connected) {
                console.log('✅ Database connection established');
                await this.syncFromDatabase();
                return true;
            } else {
                console.log('⚠️ Database connection failed, using localStorage');
                return false;
            }
        } catch (error) {
            console.error('❌ Database initialization failed:', error);
            return false;
        }
    }

    async syncFromDatabase() {
        try {
            console.log('🔄 Syncing data from database...');
            const doctors = await this.client.getAllDoctors();
            
            if (doctors && doctors.length > 0) {
                // Update global app data
                if (window.medConsultApp) {
                    window.medConsultApp.doctors = doctors;
                }
                
                // Update localStorage
                localStorage.setItem('medichat_data', JSON.stringify(doctors));
                localStorage.setItem('medichat_last_sync', Date.now().toString());
                
                console.log(`📊 Synced ${doctors.length} doctors from database`);
                
                // Refresh displays if available
                if (typeof refreshAllDisplays === 'function') {
                    refreshAllDisplays();
                }
                
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('❌ Sync from database failed:', error);
            return false;
        }
    }

    async addDoctor(doctorData) {
        console.log('💾 Attempting to add doctor...');
        
        try {
            // Try database first
            if (this.client.isConnected) {
                console.log('🗄️ Adding to database...');
                
                const dbData = this.prepareDoctorData(doctorData);
                const result = await this.client.addDoctor(dbData);
                
                if (result) {
                    console.log('✅ Doctor added to database successfully');
                    
                    // Sync back from database to get updated data
                    await this.syncFromDatabase();
                    
                    return { success: true, source: 'database', data: result };
                }
            }
            
            throw new Error('Database not available');
            
        } catch (error) {
            console.error('❌ Database add failed:', error);
            
            if (this.fallbackToLocal) {
                console.log('📱 Falling back to localStorage...');
                return this.addDoctorToLocal(doctorData);
            }
            
            throw error;
        }
    }

    addDoctorToLocal(doctorData) {
        try {
            // Generate new ID
            const maxId = Math.max(...window.medConsultApp.doctors.map(d => d.id), 0);
            doctorData.id = maxId + 1;
            
            // Add to app data
            window.medConsultApp.doctors.push(doctorData);
            
            // Save to localStorage
            localStorage.setItem('medichat_data', JSON.stringify(window.medConsultApp.doctors));
            
            console.log('📱 Doctor added to localStorage');
            return { success: true, source: 'localStorage', data: doctorData };
            
        } catch (error) {
            console.error('❌ Failed to add to localStorage:', error);
            throw error;
        }
    }

    prepareDoctorData(doctorData) {
        return {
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
    }

    async getDoctorById(id) {
        try {
            if (this.client.isConnected) {
                return await this.client.getDoctorById(id);
            }
        } catch (error) {
            console.error('❌ Failed to get doctor from database:', error);
        }
        
        // Fallback to localStorage
        const savedData = localStorage.getItem('medichat_data');
        if (savedData) {
            try {
                const doctors = JSON.parse(savedData);
                return doctors.find(d => d.id === parseInt(id)) || null;
            } catch (error) {
                console.error('❌ Failed to parse localStorage data:', error);
            }
        }
        
        return null;
    }

    getStatus() {
        return {
            database: this.client.getStatus(),
            localStorage: {
                hasData: !!localStorage.getItem('medichat_data'),
                lastSync: localStorage.getItem('medichat_last_sync')
            }
        };
    }
}

// Global database manager
window.databaseManager = new DatabaseManager();

// Auto-initialize on page load
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Auto-initializing database...');
    await window.databaseManager.initialize();
});

console.log('📦 Direct Supabase integration loaded');
