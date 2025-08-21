// Ultimate Fix - Final solution for database connection
// This is the most basic and reliable approach possible

console.log('🚀 Ultimate Fix loading...');

// Ultimate database connection
window.ultimateDB = {
    url: 'https://ekhufcrxwipalsuijhoj.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0',
    
    // Test connection with minimal approach
    async test() {
        try {
            console.log('🔄 Ultimate test starting...');
            
            const response = await fetch(`${this.url}/rest/v1/doctors?select=id&limit=1`, {
                method: 'GET',
                headers: {
                    'apikey': this.key,
                    'Authorization': `Bearer ${this.key}`
                }
            });
            
            console.log(`📡 Ultimate test response: ${response.status}`);
            
            if (response.ok) {
                const data = await response.json();
                console.log('✅ Ultimate test SUCCESS:', data);
                return { success: true, data };
            } else {
                const error = await response.text();
                console.log('❌ Ultimate test FAILED:', error);
                return { success: false, error, status: response.status };
            }
            
        } catch (error) {
            console.log('❌ Ultimate test EXCEPTION:', error);
            return { success: false, error: error.message };
        }
    },
    
    // Add doctor with minimal approach
    async add(doctorData) {
        try {
            console.log('➕ Ultimate add starting...');
            console.log('📝 Doctor data:', doctorData);
            
            // Prepare minimal data
            const data = {
                name: doctorData.name,
                specialty: doctorData.specialty,
                image: doctorData.image || 'https://via.placeholder.com/200',
                active: true,
                whatsapp: doctorData.whatsapp,
                price: parseInt(doctorData.price) || 50,
                experience: parseInt(doctorData.experience) || 1,
                bio: doctorData.bio || `طبيب متخصص في ${doctorData.specialty}`,
                education: doctorData.education || 'دكتوراه في الطب',
                languages: doctorData.languages || 'العربية',
                payment_link: doctorData.paymentLink || 'https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C',
                show_on_homepage: false
            };
            
            console.log('📝 Prepared data:', data);
            
            const response = await fetch(`${this.url}/rest/v1/doctors`, {
                method: 'POST',
                headers: {
                    'apikey': this.key,
                    'Authorization': `Bearer ${this.key}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify(data)
            });
            
            console.log(`📡 Ultimate add response: ${response.status}`);
            
            if (response.ok) {
                const result = await response.json();
                console.log('✅ Ultimate add SUCCESS:', result);
                return { success: true, data: result[0] || result };
            } else {
                const error = await response.text();
                console.log('❌ Ultimate add FAILED:', error);
                return { success: false, error, status: response.status };
            }
            
        } catch (error) {
            console.log('❌ Ultimate add EXCEPTION:', error);
            return { success: false, error: error.message };
        }
    }
};

// Ultimate add doctor function
window.ultimateAddDoctor = async function(doctorData) {
    console.log('🚀 Ultimate add doctor process starting...');
    
    try {
        // Step 1: Test connection
        console.log('🔄 Step 1: Testing connection...');
        const testResult = await window.ultimateDB.test();
        
        if (!testResult.success) {
            console.log('⚠️ Connection test failed, using localStorage');
            return ultimateFallbackToLocal(doctorData);
        }
        
        console.log('✅ Connection test passed');
        
        // Step 2: Add to database
        console.log('🔄 Step 2: Adding to database...');
        const addResult = await window.ultimateDB.add(doctorData);
        
        if (addResult.success) {
            console.log('✅ Database add successful');
            
            // Step 3: Update localStorage
            try {
                console.log('🔄 Step 3: Updating localStorage...');
                await ultimateUpdateLocalStorage();
                console.log('✅ localStorage updated');
            } catch (syncError) {
                console.log('⚠️ localStorage sync failed:', syncError);
            }
            
            return { success: true, source: 'database', data: addResult.data };
        } else {
            console.log('❌ Database add failed:', addResult.error);
            return ultimateFallbackToLocal(doctorData);
        }
        
    } catch (error) {
        console.log('❌ Ultimate process failed:', error);
        return ultimateFallbackToLocal(doctorData);
    }
};

// Fallback to localStorage
function ultimateFallbackToLocal(doctorData) {
    try {
        console.log('📱 Ultimate fallback to localStorage...');
        
        // Get current data
        let doctors = [];
        const savedData = localStorage.getItem('medichat_data');
        if (savedData) {
            doctors = JSON.parse(savedData);
        }
        
        // Generate ID
        const maxId = doctors.length > 0 ? Math.max(...doctors.map(d => d.id || 0)) : 0;
        doctorData.id = maxId + 1;
        
        // Add doctor
        doctors.push(doctorData);
        
        // Save to localStorage
        localStorage.setItem('medichat_data', JSON.stringify(doctors));
        
        // Update global app data
        if (window.medConsultApp) {
            window.medConsultApp.doctors = doctors;
        }
        
        console.log('✅ Ultimate localStorage save successful');
        return { success: true, source: 'localStorage', data: doctorData };
        
    } catch (error) {
        console.log('❌ Ultimate localStorage save failed:', error);
        return { success: false, error: error.message };
    }
}

// Update localStorage from database
async function ultimateUpdateLocalStorage() {
    try {
        const response = await fetch(`${window.ultimateDB.url}/rest/v1/doctors?select=*&order=id`, {
            method: 'GET',
            headers: {
                'apikey': window.ultimateDB.key,
                'Authorization': `Bearer ${window.ultimateDB.key}`
            }
        });
        
        if (response.ok) {
            const doctors = await response.json();
            localStorage.setItem('medichat_data', JSON.stringify(doctors));
            
            if (window.medConsultApp) {
                window.medConsultApp.doctors = doctors;
            }
            
            // Refresh displays
            if (typeof refreshAllDisplays === 'function') {
                refreshAllDisplays();
            }
            
            return true;
        }
        
        return false;
        
    } catch (error) {
        console.log('❌ Ultimate localStorage update failed:', error);
        return false;
    }
}

// Ultimate test function for manual testing
window.ultimateTest = async function() {
    console.log('🧪 Ultimate manual test starting...');
    
    const testDoctor = {
        name: `د. اختبار نهائي ${Date.now()}`,
        specialty: 'طبيب اختبار نهائي',
        image: 'https://via.placeholder.com/200',
        whatsapp: '212600000333',
        price: 50,
        experience: 1,
        bio: 'طبيب تجريبي للاختبار النهائي',
        education: 'دكتوراه في الطب',
        languages: 'العربية',
        paymentLink: 'https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C'
    };
    
    const result = await window.ultimateAddDoctor(testDoctor);
    
    console.log('🧪 Ultimate test result:', result);
    
    if (result.success) {
        if (result.source === 'database') {
            alert('✅ الاختبار النهائي نجح! تم إضافة الطبيب في قاعدة البيانات.');
        } else {
            alert('⚠️ الاختبار النهائي: تم إضافة الطبيب محلياً فقط.');
        }
    } else {
        alert(`❌ الاختبار النهائي فشل: ${result.error}`);
    }
    
    return result;
};

// Auto-initialize
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Ultimate Fix auto-initializing...');
    
    // Test connection on load
    const testResult = await window.ultimateDB.test();
    
    if (testResult.success) {
        console.log('✅ Ultimate Fix: Database available on load');
        await ultimateUpdateLocalStorage();
    } else {
        console.log('⚠️ Ultimate Fix: Database not available on load');
    }
});

// Add ultimate test button
setTimeout(() => {
    if (document.querySelector('.admin-container') || document.querySelector('.container')) {
        const testBtn = document.createElement('button');
        testBtn.innerHTML = '🧪 اختبار نهائي';
        testBtn.style.cssText = `
            position: fixed;
            bottom: 80px;
            right: 20px;
            background: #28a745;
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 25px;
            cursor: pointer;
            font-weight: bold;
            box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            z-index: 9999;
            font-size: 14px;
        `;
        
        testBtn.onclick = window.ultimateTest;
        document.body.appendChild(testBtn);
        
        console.log('✅ Ultimate test button added');
    }
}, 2000);

console.log('✅ Ultimate Fix loaded successfully');
