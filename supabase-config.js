// Supabase Configuration for MediChat
const SUPABASE_CONFIG = {
    // Project Details
    projectId: 'ekhufcrxwipalsuijhoj',
    projectName: 'medichat-doctors-db',
    region: 'eu-west-1',
    
    // Database Connection
    host: 'db.ekhufcrxwipalsuijhoj.supabase.co',
    
    // API URLs
    url: 'https://ekhufcrxwipalsuijhoj.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0',
    
    // Database Schema
    tables: {
        doctors: {
            name: 'doctors',
            columns: {
                id: 'SERIAL PRIMARY KEY',
                name: 'VARCHAR(255) NOT NULL',
                specialty: 'VARCHAR(255) NOT NULL',
                image: 'TEXT',
                active: 'BOOLEAN DEFAULT true',
                whatsapp: 'VARCHAR(50) NOT NULL',
                price: 'INTEGER NOT NULL DEFAULT 50',
                experience: 'INTEGER NOT NULL DEFAULT 1',
                bio: 'TEXT',
                education: 'TEXT',
                languages: 'VARCHAR(500) DEFAULT \'العربية\'',
                payment_link: 'TEXT DEFAULT \'https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C\'',
                show_on_homepage: 'BOOLEAN DEFAULT false',
                created_at: 'TIMESTAMP WITH TIME ZONE DEFAULT NOW()',
                updated_at: 'TIMESTAMP WITH TIME ZONE DEFAULT NOW()'
            },
            indexes: [
                'idx_doctors_specialty',
                'idx_doctors_active',
                'idx_doctors_show_on_homepage',
                'idx_doctors_created_at'
            ]
        }
    }
};

// Simple Supabase client implementation
class SimpleSupabaseClient {
    constructor(url, key) {
        this.url = url;
        this.key = key;
        this.headers = {
            'apikey': key,
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
        };
    }

    async request(method, endpoint, data = null) {
        const options = {
            method,
            headers: {
                ...this.headers,
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
                'Access-Control-Allow-Headers': 'Origin, Content-Type, Accept, Authorization, X-Requested-With'
            }
        };

        if (data && (method === 'POST' || method === 'PATCH')) {
            options.body = JSON.stringify(data);
        }

        console.log(`🌐 Making ${method} request to: ${this.url}/rest/v1${endpoint}`);
        console.log('📤 Request data:', data);

        try {
            const response = await fetch(`${this.url}/rest/v1${endpoint}`, options);

            console.log(`📥 Response status: ${response.status}`);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Response error:', errorText);
                throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
            }

            const result = await response.json();
            console.log('✅ Response data:', result);
            return result;
        } catch (error) {
            console.error('❌ Request failed:', error);
            throw error;
        }
    }

    from(table) {
        return new SupabaseTable(this, table);
    }
}

class SupabaseTable {
    constructor(client, table) {
        this.client = client;
        this.table = table;
        this.queryParams = [];
    }

    select(columns = '*') {
        this.queryParams.push(`select=${columns}`);
        return this;
    }

    eq(column, value) {
        this.queryParams.push(`${column}=eq.${value}`);
        return this;
    }

    order(column, ascending = true) {
        this.queryParams.push(`order=${column}.${ascending ? 'asc' : 'desc'}`);
        return this;
    }

    limit(count) {
        this.queryParams.push(`limit=${count}`);
        return this;
    }

    async execute() {
        const queryString = this.queryParams.length > 0 ? `?${this.queryParams.join('&')}` : '';
        return await this.client.request('GET', `/${this.table}${queryString}`);
    }

    async insert(data) {
        return await this.client.request('POST', `/${this.table}`, data);
    }

    async update(data) {
        const queryString = this.queryParams.length > 0 ? `?${this.queryParams.join('&')}` : '';
        return await this.client.request('PATCH', `/${this.table}${queryString}`, data);
    }

    async delete() {
        const queryString = this.queryParams.length > 0 ? `?${this.queryParams.join('&')}` : '';
        return await this.client.request('DELETE', `/${this.table}${queryString}`);
    }
}

// Database Functions
class MediChatDatabase {
    constructor() {
        this.config = SUPABASE_CONFIG;
        this.client = new SimpleSupabaseClient(this.config.url, this.config.anonKey);
        this.isConnected = false;
    }

    // Initialize connection
    async connect() {
        try {
            console.log('🔄 Testing Supabase connection...');
            console.log('🔗 URL:', this.config.url);
            console.log('🔑 API Key:', this.config.anonKey.substring(0, 20) + '...');

            // Test connection by fetching one doctor
            const result = await this.client.from('doctors').select('id').limit(1).execute();
            console.log('📊 Test query result:', result);

            console.log('✅ Connected to Supabase database successfully!');
            this.isConnected = true;
            return true;
        } catch (error) {
            console.error('❌ Database connection failed:', error);
            console.error('🔍 Error details:', error.message);
            this.isConnected = false;
            return false;
        }
    }
    
    // Get all doctors
    async getAllDoctors() {
        try {
            console.log('📋 Fetching all doctors from database...');
            const doctors = await this.client.from('doctors').select('*').order('id').execute();
            console.log(`✅ Found ${doctors.length} doctors`);
            return doctors;
        } catch (error) {
            console.error('❌ Error fetching doctors:', error);
            return [];
        }
    }

    // Get doctor by ID
    async getDoctorById(id) {
        try {
            console.log(`🔍 Fetching doctor with ID: ${id}`);
            const doctors = await this.client.from('doctors').select('*').eq('id', id).execute();
            const doctor = doctors.length > 0 ? doctors[0] : null;
            if (doctor) {
                console.log(`✅ Found doctor: ${doctor.name}`);
            } else {
                console.log('❌ Doctor not found');
            }
            return doctor;
        } catch (error) {
            console.error('❌ Error fetching doctor:', error);
            return null;
        }
    }

    // Add new doctor
    async addDoctor(doctorData) {
        try {
            console.log('➕ Adding new doctor to database...');
            console.log('📝 Doctor data:', doctorData);

            // Remove id field if it exists (let database auto-generate)
            const { id, ...dataWithoutId } = doctorData;
            console.log('📝 Data without ID:', dataWithoutId);

            const result = await this.client.from('doctors').insert(dataWithoutId);
            console.log('📊 Insert result:', result);

            if (result && result.length > 0) {
                console.log(`✅ Doctor ${doctorData.name} added successfully!`);
                return result[0];
            } else {
                console.log('⚠️ Insert succeeded but no data returned');
                return { success: true, data: dataWithoutId };
            }
        } catch (error) {
            console.error('❌ Error adding doctor:', error);
            console.error('🔍 Error details:', error.message);
            throw error; // Re-throw to let caller handle
        }
    }

    // Update doctor
    async updateDoctor(id, doctorData) {
        try {
            console.log(`📝 Updating doctor with ID: ${id}`);
            const result = await this.client.from('doctors').eq('id', id).update(doctorData);
            console.log(`✅ Doctor updated successfully!`);
            return result[0];
        } catch (error) {
            console.error('❌ Error updating doctor:', error);
            return null;
        }
    }

    // Delete doctor
    async deleteDoctor(id) {
        try {
            console.log(`🗑️ Deleting doctor with ID: ${id}`);
            await this.client.from('doctors').eq('id', id).delete();
            console.log(`✅ Doctor deleted successfully!`);
            return true;
        } catch (error) {
            console.error('❌ Error deleting doctor:', error);
            return false;
        }
    }

    // Get doctors by specialty
    async getDoctorsBySpecialty(specialty) {
        try {
            console.log(`🏥 Fetching doctors with specialty: ${specialty}`);
            const doctors = await this.client.from('doctors').select('*').eq('specialty', specialty).order('id').execute();
            console.log(`✅ Found ${doctors.length} doctors in ${specialty}`);
            return doctors;
        } catch (error) {
            console.error('❌ Error fetching doctors by specialty:', error);
            return [];
        }
    }

    // Get active doctors
    async getActiveDoctors() {
        try {
            console.log('🟢 Fetching active doctors...');
            const doctors = await this.client.from('doctors').select('*').eq('active', true).order('id').execute();
            console.log(`✅ Found ${doctors.length} active doctors`);
            return doctors;
        } catch (error) {
            console.error('❌ Error fetching active doctors:', error);
            return [];
        }
    }

    // Get homepage doctors
    async getHomepageDoctors() {
        try {
            console.log('🏠 Fetching homepage doctors...');
            const doctors = await this.client.from('doctors').select('*').eq('show_on_homepage', true).eq('active', true).order('id').execute();
            console.log(`✅ Found ${doctors.length} homepage doctors`);
            return doctors;
        } catch (error) {
            console.error('❌ Error fetching homepage doctors:', error);
            return [];
        }
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SUPABASE_CONFIG, MediChatDatabase };
} else {
    window.SUPABASE_CONFIG = SUPABASE_CONFIG;
    window.MediChatDatabase = MediChatDatabase;
}

// Usage Instructions:
/*
1. Go to your Supabase dashboard: https://supabase.com/dashboard
2. Select your project: medichat-doctors-db
3. Go to Settings > API
4. Copy the Project URL and anon/public key
5. Replace the placeholders above with your actual values
6. Install Supabase client: npm install @supabase/supabase-js
7. Initialize the client and implement the database functions

Example implementation:
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey)

async getAllDoctors() {
    const { data, error } = await supabase
        .from('doctors')
        .select('*')
        .order('id');
    
    if (error) throw error;
    return data;
}
*/
