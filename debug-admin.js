// Debug Admin - Direct testing within admin dashboard
// This script will be loaded in admin dashboard to test database connection directly

console.log('🔧 Debug Admin loaded');

// Direct database test function
window.debugDatabase = async function() {
    console.log('🔍 Starting direct database debug...');
    
    const results = {
        timestamp: new Date().toISOString(),
        tests: [],
        environment: {},
        finalResult: null
    };
    
    // Environment check
    results.environment = {
        userAgent: navigator.userAgent,
        url: window.location.href,
        online: navigator.onLine,
        fetchSupport: typeof fetch !== 'undefined',
        localStorageSupport: typeof localStorage !== 'undefined'
    };
    
    console.log('📊 Environment:', results.environment);
    
    // Test 1: Direct fetch to Supabase
    try {
        console.log('🔄 Test 1: Direct fetch to Supabase...');
        
        const url = 'https://ekhufcrxwipalsuijhoj.supabase.co/rest/v1/doctors?select=id&limit=1';
        const headers = {
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0',
            'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0',
            'Content-Type': 'application/json'
        };
        
        console.log('📤 Request URL:', url);
        console.log('📤 Request Headers:', headers);
        
        const response = await fetch(url, {
            method: 'GET',
            headers: headers
        });
        
        console.log('📥 Response Status:', response.status);
        console.log('📥 Response OK:', response.ok);
        
        const test1 = {
            name: 'Direct Fetch',
            success: response.ok,
            status: response.status,
            statusText: response.statusText
        };
        
        if (response.ok) {
            const data = await response.json();
            test1.data = data;
            console.log('✅ Test 1 Success:', data);
        } else {
            const errorText = await response.text();
            test1.error = errorText;
            console.log('❌ Test 1 Failed:', errorText);
        }
        
        results.tests.push(test1);
        
    } catch (error) {
        console.log('❌ Test 1 Exception:', error);
        results.tests.push({
            name: 'Direct Fetch',
            success: false,
            error: error.message,
            stack: error.stack
        });
    }
    
    // Test 2: Add doctor test
    try {
        console.log('🔄 Test 2: Add doctor test...');
        
        const testDoctor = {
            name: `د. اختبار مباشر ${Date.now()}`,
            specialty: 'طبيب اختبار مباشر',
            image: 'https://via.placeholder.com/200',
            active: true,
            whatsapp: '212600000444',
            price: 60,
            experience: 2,
            bio: 'طبيب تجريبي للاختبار المباشر',
            education: 'دكتوراه في الطب',
            languages: 'العربية',
            payment_link: 'https://www.paypal.com/ncp/payment/MMDRLRBAM8P5C',
            show_on_homepage: false
        };
        
        const url = 'https://ekhufcrxwipalsuijhoj.supabase.co/rest/v1/doctors';
        const headers = {
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0',
            'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHVmY3J4d2lwYWxzdWlqaG9qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTA1NTAsImV4cCI6MjA2ODY2NjU1MH0.YSzimjCVoMzzUbNapGMap_aZ3UrSVNI_jwyBzlejcx0',
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
        };
        
        console.log('📤 Add Doctor URL:', url);
        console.log('📤 Add Doctor Data:', testDoctor);
        
        const response = await fetch(url, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(testDoctor)
        });
        
        console.log('📥 Add Response Status:', response.status);
        console.log('📥 Add Response OK:', response.ok);
        
        const test2 = {
            name: 'Add Doctor',
            success: response.ok,
            status: response.status,
            statusText: response.statusText
        };
        
        if (response.ok) {
            const data = await response.json();
            test2.data = data;
            console.log('✅ Test 2 Success:', data);
        } else {
            const errorText = await response.text();
            test2.error = errorText;
            console.log('❌ Test 2 Failed:', errorText);
        }
        
        results.tests.push(test2);
        
    } catch (error) {
        console.log('❌ Test 2 Exception:', error);
        results.tests.push({
            name: 'Add Doctor',
            success: false,
            error: error.message,
            stack: error.stack
        });
    }
    
    // Test 3: Check current functions
    try {
        console.log('🔄 Test 3: Check current functions...');
        
        const functions = {
            'window.addDoctorWithSDK': typeof window.addDoctorWithSDK,
            'window.addDoctorToDatabase': typeof window.addDoctorToDatabase,
            'window.supabaseSDK': typeof window.supabaseSDK,
            'window.simpleDB': typeof window.simpleDB,
            'window.supabaseClient': typeof window.supabaseClient
        };
        
        console.log('📊 Available Functions:', functions);
        
        results.tests.push({
            name: 'Function Check',
            success: true,
            functions: functions
        });
        
    } catch (error) {
        console.log('❌ Test 3 Exception:', error);
        results.tests.push({
            name: 'Function Check',
            success: false,
            error: error.message
        });
    }
    
    // Final analysis
    const successfulTests = results.tests.filter(t => t.success).length;
    const totalTests = results.tests.length;
    
    results.finalResult = {
        successRate: `${successfulTests}/${totalTests}`,
        allPassed: successfulTests === totalTests,
        summary: successfulTests === totalTests ? 
            'جميع الاختبارات نجحت - المشكلة في الكود' : 
            'بعض الاختبارات فشلت - مشكلة في الاتصال أو الإعدادات'
    };
    
    console.log('📊 Final Results:', results);
    
    // Display results in UI
    displayDebugResults(results);
    
    return results;
};

// Display debug results in admin UI
function displayDebugResults(results) {
    // Create debug panel
    let debugPanel = document.getElementById('debug-panel');
    if (!debugPanel) {
        debugPanel = document.createElement('div');
        debugPanel.id = 'debug-panel';
        debugPanel.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            width: 400px;
            max-height: 80vh;
            background: white;
            border: 2px solid #007bff;
            border-radius: 8px;
            padding: 15px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            z-index: 10000;
            font-family: 'Courier New', monospace;
            font-size: 12px;
            overflow-y: auto;
            direction: ltr;
        `;
        document.body.appendChild(debugPanel);
    }
    
    let html = `
        <div style="text-align: center; margin-bottom: 10px;">
            <h3 style="margin: 0; color: #007bff;">🔧 نتائج التشخيص المباشر</h3>
            <button onclick="document.getElementById('debug-panel').remove()" style="float: right; background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">✕</button>
        </div>
        
        <div style="margin-bottom: 10px; padding: 10px; background: ${results.finalResult.allPassed ? '#d4edda' : '#f8d7da'}; border-radius: 5px;">
            <strong>النتيجة النهائية:</strong><br>
            ${results.finalResult.summary}<br>
            <strong>معدل النجاح:</strong> ${results.finalResult.successRate}
        </div>
    `;
    
    results.tests.forEach((test, index) => {
        const bgColor = test.success ? '#d4edda' : '#f8d7da';
        const icon = test.success ? '✅' : '❌';
        
        html += `
            <div style="margin-bottom: 8px; padding: 8px; background: ${bgColor}; border-radius: 5px;">
                <strong>${icon} ${test.name}</strong><br>
        `;
        
        if (test.status) {
            html += `Status: ${test.status} ${test.statusText}<br>`;
        }
        
        if (test.error) {
            html += `Error: ${test.error}<br>`;
        }
        
        if (test.data) {
            html += `Data: ${JSON.stringify(test.data).substring(0, 100)}...<br>`;
        }
        
        if (test.functions) {
            html += `Functions: ${JSON.stringify(test.functions, null, 2)}<br>`;
        }
        
        html += `</div>`;
    });
    
    html += `
        <div style="margin-top: 10px; text-align: center;">
            <button onclick="window.debugDatabase()" style="background: #007bff; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer;">🔄 إعادة الاختبار</button>
        </div>
    `;
    
    debugPanel.innerHTML = html;
}

// Add debug button to admin interface
function addDebugButton() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', addDebugButton);
        return;
    }
    
    // Find a good place to add the button
    const container = document.querySelector('.admin-container') || document.querySelector('.container') || document.body;
    
    if (container) {
        const debugBtn = document.createElement('button');
        debugBtn.innerHTML = '🔧 تشخيص مباشر';
        debugBtn.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #dc3545;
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
        
        debugBtn.onclick = window.debugDatabase;
        document.body.appendChild(debugBtn);
        
        console.log('✅ Debug button added to admin interface');
    }
}

// Auto-add debug button
addDebugButton();

console.log('✅ Debug Admin ready - look for the red debug button');
