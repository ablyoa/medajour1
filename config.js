// Medrapide Configuration File
// ملف إعدادات منصة الاستشارات الطبية

const MedConsultConfig = {
    // إعدادات عامة
    app: {
        name: 'Medrapide',
        version: '1.0.0',
        description: 'منصة الاستشارات الطبية',
        author: 'فريق Medrapide',
        language: 'ar',
        direction: 'rtl'
    },

    // إعدادات الاتصال
    contact: {
        email: 'contact@medrapide.ma',
        phone: '+212 5 24 00 00 00',
        address: 'مراكش، المغرب',
        whatsappSupport: '212524000000'
    },

    // إعدادات الأطباء
    doctors: {
        // الحد الأدنى والأقصى للأسعار
        priceRange: {
            min: 50,
            max: 1000,
            currency: 'درهم'
        },
        
        // سنوات الخبرة
        experienceRange: {
            min: 1,
            max: 50
        },
        
        // التخصصات المتاحة
        specialties: [
            'طبيب قلب',
            'طبيب أطفال',
            'طبيب جلدية',
            'طبيب نساء وتوليد',
            'طبيب عظام',
            'طبيب عيون',
            'طبيب أنف وأذن وحنجرة',
            'طبيب نفسي',
            'طبيب باطنة',
            'طبيب أسنان',
            'طبيب تجميل',
            'طبيب مسالك بولية'
        ],
        
        // اللغات المدعومة
        languages: [
            'العربية',
            'الإنجليزية',
            'الفرنسية',
            'الأمازيغية'
        ]
    },

    // إعدادات واجهة المستخدم
    ui: {
        // الألوان الرئيسية
        colors: {
            primary: '#0D4C92',
            secondary: '#59C1BD',
            accent: '#F4A261',
            success: '#28a745',
            warning: '#ffc107',
            danger: '#dc3545',
            light: '#F8F9FA',
            dark: '#333333'
        },
        
        // الخطوط
        fonts: {
            primary: 'Tajawal, sans-serif',
            fallback: 'Arial, sans-serif'
        },
        
        // أحجام الشاشة للتصميم المتجاوب
        breakpoints: {
            mobile: '768px',
            tablet: '1024px',
            desktop: '1200px'
        },
        
        // إعدادات الرسوم المتحركة
        animations: {
            duration: '0.3s',
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            fadeInThreshold: 0.1
        }
    },

    // إعدادات الأداء
    performance: {
        // تأخير البحث (بالميلي ثانية)
        searchDebounce: 300,
        
        // فترة التحديث التلقائي (بالميلي ثانية)
        autoRefreshInterval: 30000,
        
        // مدة عرض الإشعارات (بالميلي ثانية)
        notificationDuration: 4000,
        
        // تحميل الصور التدريجي
        lazyLoading: true
    },

    // إعدادات التحليلات
    analytics: {
        enabled: true,
        trackClicks: true,
        trackFormSubmissions: true,
        trackPageViews: true
    },

    // إعدادات الأمان
    security: {
        // تأكيد العمليات الحساسة
        confirmDeletion: true,
        confirmStatusChange: false,
        
        // التحقق من صحة البيانات
        validateInputs: true,
        
        // الحد الأقصى لحجم الملفات (بالبايت)
        maxFileSize: 5 * 1024 * 1024, // 5MB
        
        // أنواع الملفات المسموحة للصور
        allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp']
    },

    // إعدادات التخزين المحلي
    storage: {
        // مفاتيح التخزين
        keys: {
            doctors: 'medconsult_doctors',
            analytics: 'medconsult_analytics',
            preferences: 'medconsult_preferences'
        },
        
        // مدة انتهاء صلاحية البيانات (بالأيام)
        expiration: 30
    },

    // رسائل النظام
    messages: {
        success: {
            doctorAdded: 'تم إضافة الطبيب بنجاح',
            doctorUpdated: 'تم تحديث بيانات الطبيب بنجاح',
            doctorDeleted: 'تم حذف الطبيب بنجاح',
            statusChanged: 'تم تغيير حالة الطبيب بنجاح',
            dataExported: 'تم تصدير البيانات بنجاح',
            dataRefreshed: 'تم تحديث البيانات'
        },
        
        error: {
            doctorNotFound: 'لم يتم العثور على الطبيب',
            invalidData: 'البيانات المدخلة غير صحيحة',
            networkError: 'خطأ في الاتصال بالشبكة',
            fileTooBig: 'حجم الملف كبير جداً',
            invalidFileType: 'نوع الملف غير مدعوم'
        },
        
        warning: {
            unsavedChanges: 'لديك تغييرات غير محفوظة',
            confirmDelete: 'هل أنت متأكد من الحذف؟',
            confirmStatusChange: 'هل تريد تغيير حالة الطبيب؟'
        },
        
        info: {
            loading: 'جاري التحميل...',
            saving: 'جاري الحفظ...',
            processing: 'جاري المعالجة...',
            noResults: 'لا توجد نتائج',
            noDoctors: 'لا يوجد أطباء متاحون حالياً'
        }
    },

    // إعدادات التطوير
    development: {
        debug: false,
        logLevel: 'info', // 'debug', 'info', 'warn', 'error'
        mockData: false,
        showPerformanceMetrics: false
    },

    // روابط مفيدة
    links: {
        documentation: '#',
        support: '#',
        privacy: '#',
        terms: '#',
        about: '#'
    },

    // روابط التواصل الاجتماعي الافتراضية
    socialMedia: {
        facebook: 'https://www.facebook.com/medrapide',
        twitter: 'https://twitter.com/medrapide',
        instagram: 'https://www.instagram.com/medrapide',
        linkedin: 'https://www.linkedin.com/company/medrapide'
    }
};

// تصدير الإعدادات للاستخدام في الملفات الأخرى
if (typeof window !== 'undefined') {
    window.MedConsultConfig = MedConsultConfig;
}

// للاستخدام في Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MedConsultConfig;
}
