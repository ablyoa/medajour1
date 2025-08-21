// Simple Supabase Integration for MediChat
// Using direct fetch calls to Supabase REST API

const SUPABASE_URL = 'https://ekhufcrxwipalsuijhoj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0';

// Simple Supabase client
class SimpleSupabase {
    constructor() {
        this.url = SUPABASE_URL;
        this.key = SUPABASE_ANON_KEY;
        this.headers = {
            'apikey': this.key,
            'Authorization': `Bearer ${this.key}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
        };
    }

    async testConnection() {
        try {
            console.log('🔄 Testing Supabase connection...');
            console.log('🔗 URL:', this.url);
            
            const response = await fetch(`${this.url}/rest/v1/doctors?select=id&limit=1`, {
                method: 'GET',
                headers: this.headers
            });

            console.log('📡 Response status:', response.status);
            console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));

            if (response.ok) {
                const data = await response.json();
                console.log('✅ Connection successful! Data:', data);
                return true;
            } else {
                const errorText = await response.text();
                console.error('❌ Connection failed:', response.status, errorText);
                return false;
            }
        } catch (error) {
            console.error('❌ Network error:', error);
            return false;
        }
    }

    async getAllDoctors() {
        try {
            console.log('📋 Fetching all doctors...');
            
            const response = await fetch(`${this.url}/rest/v1/doctors?select=*&order=id`, {
                method: 'GET',
                headers: this.headers
            });

            if (response.ok) {
                const doctors = await response.json();
                console.log(`✅ Found ${doctors.length} doctors`);
                return doctors;
            } else {
                const errorText = await response.text();
                console.error('❌ Failed to fetch doctors:', response.status, errorText);
                return [];
            }
        } catch (error) {
            console.error('❌ Error fetching doctors:', error);
            return [];
        }
    }

    async addDoctor(doctorData) {
        try {
            console.log('➕ Adding doctor to database...');
            console.log('📝 Doctor data:', doctorData);

            // Remove id if present (let database auto-generate)
            const { id, ...dataToInsert } = doctorData;
            console.log('📝 Data to insert:', dataToInsert);

            const response = await fetch(`${this.url}/rest/v1/doctors`, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify(dataToInsert)
            });

            console.log('📡 Insert response status:', response.status);

            if (response.ok) {
                const result = await response.json();
                console.log('✅ Doctor added successfully:', result);
                return result.length > 0 ? result[0] : { success: true };
            } else {
                const errorText = await response.text();
                console.error('❌ Failed to add doctor:', response.status, errorText);
                throw new Error(`Failed to add doctor: ${response.status} - ${errorText}`);
            }
        } catch (error) {
            console.error('❌ Error adding doctor:', error);
            throw error;
        }
    }

    async getDoctorById(id) {
        try {
            console.log(`🔍 Fetching doctor with ID: ${id}`);
            
            const response = await fetch(`${this.url}/rest/v1/doctors?id=eq.${id}&select=*`, {
                method: 'GET',
                headers: this.headers
            });

            if (response.ok) {
                const doctors = await response.json();
                const doctor = doctors.length > 0 ? doctors[0] : null;
                if (doctor) {
                    console.log(`✅ Found doctor: ${doctor.name}`);
                } else {
                    console.log('❌ Doctor not found');
                }
                return doctor;
            } else {
                const errorText = await response.text();
                console.error('❌ Failed to fetch doctor:', response.status, errorText);
                return null;
            }
        } catch (error) {
            console.error('❌ Error fetching doctor:', error);
            return null;
        }
    }

    async updateDoctor(id, doctorData) {
        try {
            console.log(`📝 Updating doctor with ID: ${id}`);
            console.log('📝 Update data:', doctorData);

            const response = await fetch(`${this.url}/rest/v1/doctors?id=eq.${id}`, {
                method: 'PATCH',
                headers: this.headers,
                body: JSON.stringify(doctorData)
            });

            if (response.ok) {
                const result = await response.json();
                console.log('✅ Doctor updated successfully:', result);
                return result.length > 0 ? result[0] : { success: true };
            } else {
                const errorText = await response.text();
                console.error('❌ Failed to update doctor:', response.status, errorText);
                throw new Error(`Failed to update doctor: ${response.status} - ${errorText}`);
            }
        } catch (error) {
            console.error('❌ Error updating doctor:', error);
            throw error;
        }
    }

    async deleteDoctor(id) {
        try {
            console.log(`🗑️ Deleting doctor with ID: ${id}`);

            const response = await fetch(`${this.url}/rest/v1/doctors?id=eq.${id}`, {
                method: 'DELETE',
                headers: this.headers
            });

            if (response.ok) {
                console.log('✅ Doctor deleted successfully');
                return true;
            } else {
                const errorText = await response.text();
                console.error('❌ Failed to delete doctor:', response.status, errorText);
                return false;
            }
        } catch (error) {
            console.error('❌ Error deleting doctor:', error);
            return false;
        }
    }
}

// Global instance
window.simpleSupabase = new SimpleSupabase();

// Enhanced database integration
class EnhancedMediChatDB {
    constructor() {
        this.supabase = window.simpleSupabase;
        this.isConnected = false;
        this.lastError = null;
    }

    async connect() {
        try {
            console.log('🔄 Connecting to MediChat database...');
            this.isConnected = await this.supabase.testConnection();
            
            if (this.isConnected) {
                console.log('✅ Database connected successfully!');
                this.lastError = null;
            } else {
                console.log('❌ Database connection failed');
                this.lastError = 'Connection test failed';
            }
            
            return this.isConnected;
        } catch (error) {
            console.error('❌ Database connection error:', error);
            this.isConnected = false;
            this.lastError = error.message;
            return false;
        }
    }

    async addDoctor(doctorData) {
        if (!this.isConnected) {
            await this.connect();
        }

        if (!this.isConnected) {
            throw new Error('Database not connected');
        }

        return await this.supabase.addDoctor(doctorData);
    }

    async getAllDoctors() {
        if (!this.isConnected) {
            await this.connect();
        }

        if (!this.isConnected) {
            return [];
        }

        return await this.supabase.getAllDoctors();
    }

    async getDoctorById(id) {
        if (!this.isConnected) {
            await this.connect();
        }

        if (!this.isConnected) {
            return null;
        }

        return await this.supabase.getDoctorById(id);
    }

    getStatus() {
        return {
            connected: this.isConnected,
            lastError: this.lastError,
            url: this.supabase.url
        };
    }
}

// Global enhanced database instance
window.enhancedMediChatDB = new EnhancedMediChatDB();

// Auto-initialize on page load
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initializing enhanced database connection...');
    
    try {
        await window.enhancedMediChatDB.connect();
        
        if (window.enhancedMediChatDB.isConnected) {
            console.log('🎉 Enhanced database ready!');
            
            // Load doctors from database
            const doctors = await window.enhancedMediChatDB.getAllDoctors();
            
            if (doctors && doctors.length > 0) {
                // Update global app data
                if (window.medConsultApp) {
                    window.medConsultApp.doctors = doctors;
                }
                
                // Update localStorage
                localStorage.setItem('medichat_data', JSON.stringify(doctors));
                localStorage.setItem('medichat_last_sync', Date.now().toString());
                
                console.log(`📊 Loaded ${doctors.length} doctors from database`);
                
                // Refresh displays
                if (typeof refreshAllDisplays === 'function') {
                    refreshAllDisplays();
                }
            }
        } else {
            console.log('⚠️ Database not available, using localStorage fallback');
        }
    } catch (error) {
        console.error('❌ Enhanced database initialization failed:', error);
    }
});

console.log('📦 Simple Supabase integration loaded');
