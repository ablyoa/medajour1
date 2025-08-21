// Supabase SDK Integration - Using official Supabase JavaScript client
// This approach uses the official SDK which handles CORS and authentication better

console.log('📦 Loading Supabase SDK Integration...');

// Load Supabase SDK from CDN
function loadSupabaseSDK() {
    return new Promise((resolve, reject) => {
        if (window.supabase) {
            console.log('✅ Supabase SDK already loaded');
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
        script.onload = () => {
            console.log('✅ Supabase SDK loaded from CDN');
            resolve();
        };
        script.onerror = () => {
            console.error('❌ Failed to load Supabase SDK');
            reject(new Error('Failed to load Supabase SDK'));
        };
        document.head.appendChild(script);
    });
}

// Initialize Supabase client
async function initializeSupabaseClient() {
    try {
        await loadSupabaseSDK();
        
        const supabaseUrl = 'https://ekhufcrxwipalsuijhoj.supabase.co';
        const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0';
        
        window.supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey, {
            auth: {
                persistSession: false,
                autoRefreshToken: false
            }
        });
        
        console.log('✅ Supabase client initialized');
        return window.supabaseClient;
        
    } catch (error) {
        console.error('❌ Failed to initialize Supabase client:', error);
        throw error;
    }
}

// SDK-based database functions
window.supabaseSDK = {
    client: null,
    
    async initialize() {
        try {
            this.client = await initializeSupabaseClient();
            return true;
        } catch (error) {
            console.error('❌ SDK initialization failed:', error);
            return false;
        }
    },

    async testConnection() {
        try {
            if (!this.client) {
                await this.initialize();
            }
            
            console.log('🔄 Testing SDK connection...');
            
            const { data, error } = await this.client
                .from('doctors')
                .select('id')
                .limit(1);
            
            if (error) {
                console.error('❌ SDK connection test failed:', error);
                return false;
            }
            
            console.log('✅ SDK connection test successful');
            return true;
            
        } catch (error) {
            console.error('❌ SDK connection test error:', error);
            return false;
        }
    },

    async getAllDoctors() {
        try {
            if (!this.client) {
                await this.initialize();
            }
            
            console.log('📋 Fetching doctors with SDK...');
            
            const { data, error } = await this.client
                .from('doctors')
                .select('*')
                .order('id');
            
            if (error) {
                console.error('❌ SDK fetch doctors failed:', error);
                return [];
            }
            
            console.log(`✅ SDK: Found ${data.length} doctors`);
            return data;
            
        } catch (error) {
            console.error('❌ SDK fetch doctors error:', error);
            return [];
        }
    },

    async addDoctor(doctorData) {
        try {
            if (!this.client) {
                await this.initialize();
            }
            
            console.log('➕ Adding doctor with SDK...');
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

            console.log('📝 Prepared data for SDK:', dbData);

            const { data, error } = await this.client
                .from('doctors')
                .insert([dbData])
                .select();

            if (error) {
                console.error('❌ SDK add doctor failed:', error);
                throw new Error(`SDK Error: ${error.message}`);
            }

            console.log('✅ SDK: Doctor added successfully:', data);
            return data.length > 0 ? data[0] : data;
            
        } catch (error) {
            console.error('❌ SDK add doctor error:', error);
            throw error;
        }
    },

    async getDoctorById(id) {
        try {
            if (!this.client) {
                await this.initialize();
            }
            
            console.log(`🔍 Getting doctor ${id} with SDK...`);
            
            const { data, error } = await this.client
                .from('doctors')
                .select('*')
                .eq('id', id)
                .single();

            if (error) {
                console.error('❌ SDK get doctor failed:', error);
                return null;
            }

            console.log(`✅ SDK: Found doctor ${data.name}`);
            return data;
            
        } catch (error) {
            console.error('❌ SDK get doctor error:', error);
            return null;
        }
    }
};

// Enhanced add doctor function using SDK
window.addDoctorWithSDK = async function(doctorData) {
    console.log('🚀 Starting SDK add doctor process...');
    
    try {
        // Test connection first
        const connected = await window.supabaseSDK.testConnection();
        
        if (!connected) {
            console.log('⚠️ SDK connection failed, using localStorage');
            return { success: true, source: 'localStorage', message: 'قاعدة البيانات غير متاحة' };
        }

        // Try to add to database using SDK
        const result = await window.supabaseSDK.addDoctor(doctorData);
        
        if (result) {
            console.log('✅ Doctor added to database successfully with SDK');
            
            // Update localStorage with fresh data from database
            try {
                const allDoctors = await window.supabaseSDK.getAllDoctors();
                if (allDoctors && allDoctors.length > 0) {
                    localStorage.setItem('medichat_data', JSON.stringify(allDoctors));
                    
                    // Update global app data
                    if (window.medConsultApp) {
                        window.medConsultApp.doctors = allDoctors;
                    }
                }
            } catch (syncError) {
                console.error('⚠️ Failed to sync data after SDK add:', syncError);
            }
            
            return { success: true, source: 'database', data: result };
        } else {
            throw new Error('No result returned from SDK');
        }
        
    } catch (error) {
        console.error('❌ Failed to add doctor with SDK:', error);
        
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

// Auto-initialize SDK and load data
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Auto-initializing Supabase SDK...');
    
    try {
        const initialized = await window.supabaseSDK.initialize();
        
        if (initialized) {
            console.log('✅ Supabase SDK initialized, testing connection...');
            
            const connected = await window.supabaseSDK.testConnection();
            
            if (connected) {
                console.log('✅ SDK connected, loading doctors...');
                
                const doctors = await window.supabaseSDK.getAllDoctors();
                
                if (doctors && doctors.length > 0) {
                    // Update global app data
                    if (window.medConsultApp) {
                        window.medConsultApp.doctors = doctors;
                    }
                    
                    // Update localStorage
                    localStorage.setItem('medichat_data', JSON.stringify(doctors));
                    localStorage.setItem('medichat_last_sync', Date.now().toString());
                    
                    console.log(`📊 SDK: Loaded ${doctors.length} doctors`);
                    
                    // Refresh displays if available
                    if (typeof refreshAllDisplays === 'function') {
                        refreshAllDisplays();
                    }
                } else {
                    console.log('⚠️ No doctors found in database');
                }
            } else {
                console.log('⚠️ SDK connection failed, using localStorage');
            }
        } else {
            console.log('⚠️ SDK initialization failed, using localStorage');
        }
    } catch (error) {
        console.error('❌ SDK initialization error:', error);
    }
});

console.log('✅ Supabase SDK Integration loaded successfully');
