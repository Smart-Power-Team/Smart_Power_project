Smart Power – توثيق واجهات برمجة التطبيقات (API Documentation)

1. المقدمة (Introduction)

يوضح هذا الملف واجهات برمجة التطبيقات (APIs) التي يستخدمها الـ Frontend للتواصل مع الـ Backend في مشروع Smart Power.

* اسم المشروع: Smart Power
* Backend: Node.js, Express.js, TypeScript
* قاعدة البيانات: MySQL
* تنسيق البيانات: JSON
* المسار الأساسي للـ API: /api

⸻

2. واجهات المصادقة (Authentication APIs)

2.1 إنشاء حساب مستخدم (User Signup)

* Endpoint: /api/auth/signup
* Method: POST
* الوصف: إنشاء حساب جديد للمستخدم.

البيانات المطلوبة (Request Body):

{
  "name": "Ahmed",
  "email": "ahmed@example.com",
  "phone": "01012345678",
  "city": "Cairo",
  "password": "123456"
}

الاستجابة عند النجاح – 201:

{
  "user": {
    "id": "user_example",
    "name": "Ahmed",
    "email": "ahmed@example.com"
  },
  "token": "session_token"
}

الأخطاء المحتملة:

* 400: وجود بيانات ناقصة أو غير صحيحة.
* 409: البريد الإلكتروني مسجل بالفعل.
* 500: تعذر إنشاء الحساب.

2.2 تسجيل الدخول (User Login)

* Endpoint: /api/auth/login
* Method: POST
* الوصف: التحقق من بيانات المستخدم وتسجيل دخوله.

البيانات المطلوبة:

{
  "email": "ahmed@example.com",
  "password": "123456"
}

الاستجابة عند النجاح – 200:

{
  "user": {
    "id": "user_example",
    "name": "Ahmed",
    "email": "ahmed@example.com"
  },
  "token": "session_token"
}

الأخطاء المحتملة:

* 400: البريد الإلكتروني أو كلمة المرور غير موجودة.
* 401: البريد الإلكتروني أو كلمة المرور غير صحيحة.
* 500: تعذر تسجيل الدخول.

2.3 تسجيل الخروج (User Logout)

* Endpoint: /api/auth/logout
* Method: POST
* الوصف: إنهاء جلسة المستخدم الحالية.

البيانات المطلوبة: لا توجد.

الاستجابة عند النجاح – 200:

{
  "ok": true
}

الأخطاء المحتملة:

* 403: تم رفض مصدر الطلب.
* 500: تعذر تسجيل الخروج.

2.4 الحصول على بيانات المستخدم الحالي (Get Current User)

* Endpoint: /api/auth/me
* Method: GET
* الوصف: إرجاع بيانات المستخدم الذي قام بتسجيل الدخول.

الاستجابة عند النجاح – 200:

{
  "user": {
    "id": "user_example",
    "name": "Ahmed",
    "email": "ahmed@example.com"
  },
  "token": "session_token"
}

في حالة عدم وجود جلسة تسجيل دخول:

{
  "user": null
}

2.5 استعادة البريد الإلكتروني (Recover Email)

* Endpoint: /api/auth/recover-email
* Method: POST
* الوصف: البحث عن حساب المستخدم باستخدام رقم الهاتف المسجل والاسم بشكل اختياري.

البيانات المطلوبة:

{
  "phone": "01012345678",
  "name": "Ahmed"
}

الاستجابة عند النجاح – 200:

{
  "found": true,
  "name": "Ahmed",
  "maskedEmail": "ah***@example.com",
  "recoveredEmail": "ahmed@example.com",
  "city": "Cairo"
}

الأخطاء المحتملة:

* 400: رقم الهاتف ناقص أو غير صحيح.
* 404: لم يتم العثور على حساب مطابق.
* 500: تعذرت استعادة البريد الإلكتروني.

2.6 طلب إعادة تعيين كلمة المرور (Request Password Reset)

* Endpoint: /api/auth/request-reset
* Method: POST
* الوصف: إنشاء كود تحقق لاستخدامه في استعادة كلمة المرور.

البيانات المطلوبة:

{
  "email": "ahmed@example.com",
  "phone": "01012345678"
}

الاستجابة عند النجاح – 200:

{
  "ok": true,
  "message": "Verification code generated.",
  "verificationCode": "123456"
}

الأخطاء المحتملة:

* 400: البريد الإلكتروني أو رقم الهاتف غير صحيح.
* 404: الحساب غير موجود.
* 500: تعذر إنشاء كود إعادة التعيين.

2.7 إعادة تعيين كلمة المرور (Reset Password)

* Endpoint: /api/auth/reset-password
* Method: POST
* الوصف: تحديث كلمة المرور بعد التحقق من كود الاستعادة.

البيانات المطلوبة:

{
  "email": "ahmed@example.com",
  "code": "123456",
  "newPassword": "newpass123"
}

الاستجابة عند النجاح – 200:

{
  "ok": true,
  "message": "Password updated successfully."
}

الأخطاء المحتملة:

* 400: بيانات ناقصة أو كلمة مرور ضعيفة أو كود غير صحيح أو منتهي الصلاحية.
* 500: تعذرت إعادة تعيين كلمة المرور.

⸻

3. واجهات الملف الشخصي والتفضيلات (Profile and Preferences APIs)

3.1 تحديث الملف الشخصي (Update User Profile)

* Endpoint: /api/profile
* Method: PUT
* المصادقة: مطلوبة.
* الوصف: تحديث بيانات الملف الشخصي للمستخدم.

البيانات المطلوبة:

{
  "name": "Ahmed",
  "email": "ahmed@example.com",
  "phone": "01012345678",
  "city": "Cairo",
  "about": "Smart Power User",
  "plan": "Starter",
  "avatarUrl": "/src/assets/avatar.jpg"
}

الاستجابة عند النجاح – 200:

{
  "user": {
    "id": "user_example",
    "name": "Ahmed",
    "email": "ahmed@example.com"
  }
}

الأخطاء المحتملة:

* 401: المستخدم غير مسجل الدخول.
* 403: تم رفض مصدر الطلب.
* 409: البريد الإلكتروني مستخدم بالفعل.
* 500: تعذر تحديث الملف الشخصي.

3.2 الحصول على تفضيلات المستخدم (Get User Preferences)

* Endpoint: /api/preferences
* Method: GET
* الوصف: استرجاع إعدادات المظهر واللغة.

معامل اختياري في الرابط (Query Parameter):

userId

الاستجابة عند النجاح – 200:

{
  "theme": "dark",
  "lang": "en",
  "updatedAt": "2026-12-20T00:00:00.000Z"
}

الأخطاء المحتملة:

* 500: تعذر تحميل التفضيلات.

3.3 تحديث تفضيلات المستخدم (Update User Preferences)

* Endpoint: /api/preferences
* Method: PUT
* الوصف: حفظ إعدادات المظهر واللغة التي اختارها المستخدم.

البيانات المطلوبة:

{
  "theme": "light",
  "lang": "ar"
}

الاستجابة عند النجاح – 200:

{
  "theme": "light",
  "lang": "ar",
  "updatedAt": "2026-12-20T00:00:00.000Z"
}

الأخطاء المحتملة:

* 403: تم رفض مصدر الطلب.
* 500: تعذر حفظ التفضيلات.

⸻

4. واجهات الشات بوت (Chatbot APIs)

4.1 حالة الشات بوت (Chatbot Status)

* Endpoint: /api/chat/status
* Method: GET
* الوصف: التحقق من إعداد Gemini API ومعرفة الموديلات المتاحة.

الاستجابة عند النجاح – 200:

{
  "configured": true,
  "models": ["gemini-3.5-flash"]
}

4.2 الحصول على سجل المحادثات (Get Chat History)

* Endpoint: /api/chat/history
* Method: GET
* الوصف: استرجاع الرسائل السابقة في المحادثة.

معامل اختياري:

userId

الاستجابة عند النجاح – 200:

{
  "messages": [
    {
      "id": "msg_example",
      "userId": "user_example",
      "role": "user",
      "content": "How can I save electricity?",
      "direction": "ltr",
      "createdAt": "2026-12-20T00:00:00.000Z"
    }
  ]
}

الأخطاء المحتملة:

* 500: تعذر تحميل سجل المحادثات.

4.3 حذف سجل المحادثات (Delete Chat History)

* Endpoint: /api/chat/history
* Method: DELETE
* الوصف: حذف سجل المحادثات الخاص بالمستخدم المحدد.

الاستجابة عند النجاح – 200:

{
  "ok": true
}

الأخطاء المحتملة:

* 500: تعذر حذف سجل المحادثات.

4.4 إرسال رسالة للشات بوت (Send Chat Message)

* Endpoint: /api/chat
* Method: POST
* الوصف: إرسال رسالة إلى الشات بوت واستقبال رد من الذكاء الاصطناعي.

البيانات المطلوبة:

{
  "userId": "user_example",
  "message": "How much electricity does my AC consume?",
  "lang": "en"
}

الاستجابة عند النجاح – 200:

{
  "userMessage": {
    "role": "user",
    "content": "How much electricity does my AC consume?"
  },
  "assistantMessage": {
    "role": "assistant",
    "content": "Your AC consumption depends on its power and operating hours."
  }
}

الأخطاء المحتملة:

* 400: نص الرسالة مطلوب.
* 429: تم تجاوز الحد المسموح لعدد الرسائل.
* 503: Gemini API غير مُعد.
* 502: حدث خطأ في خدمة Gemini.
* 500: تعذر معالجة رسالة الشات بوت.

⸻

5. واجهات محاكاة استهلاك الطاقة (Energy Simulation APIs)

5.1 الحصول على حالة المحاكاة (Get Simulation State)

* Endpoint: /api/energy/state
* Method: GET
* الوصف: استرجاع بيانات المحاكاة الحالية والأجهزة المنزلية المحفوظة ورصيد كارت الكهرباء.

الاستجابة عند النجاح – 200:

{
  "device": "Air Conditioner",
  "voltage": 220,
  "current": 6.8,
  "power": 1496,
  "cost": 2.17,
  "efficiency": 80,
  "status": "ON",
  "cardBalance": 100,
  "homeDevices": [],
  "history": []
}

الأخطاء المحتملة:

* 500: تعذر تحميل بيانات المحاكاة.

5.2 حفظ الأجهزة المنزلية ورصيد الكارت (Save Home Appliances and Card Balance)

* Endpoint: /api/energy/home
* Method: PUT
* الوصف: حفظ الأجهزة الكهربائية المنزلية ورصيد كارت الكهرباء.

البيانات المطلوبة:

{
  "homeDevices": [
    {
      "id": "device_1",
      "typeId": "refrigerator",
      "brand": "Samsung",
      "sizeValue": "16",
      "quantity": 1,
      "hoursPerDay": 24,
      "enabled": true
    }
  ],
  "cardBalance": 100,
  "initialCardBalance": 100
}

الاستجابة عند النجاح – 200:

{
  "success": true,
  "homeDevices": [],
  "cardBalance": 100,
  "initialCardBalance": 100
}

الأخطاء المحتملة:

* 400: بيانات جهاز غير صحيحة أو رصيد غير صالح أو عدد الأجهزة أكبر من 50.
* 403: تم رفض مصدر الطلب.
* 500: تعذر حفظ بيانات المحاكاة المنزلية.

5.3 تشغيل محاكاة استهلاك الطاقة (Run Energy Simulation)

* Endpoint: /api/energy/simulate
* Method: POST
* الوصف: حساب القدرة الكهربائية والتكلفة بالساعة، وتحديث حالة المحاكاة وحفظ سجل بيانات الاستهلاك.

البيانات المطلوبة:

{
  "device": "Air Conditioner",
  "voltage": 220,
  "current": 6.8,
  "efficiency": 80,
  "status": "ON",
  "operatingHours": 8,
  "daysPerMonth": 30
}

الاستجابة عند النجاح – 200:

يتم إرجاع حالة المحاكاة بعد تحديثها، وتشمل بيانات الجهاز وسجل الاستهلاك.

الأخطاء المحتملة:

* 400: اسم الجهاز مطلوب أو توجد بيانات غير صحيحة.
* 403: تم رفض مصدر الطلب.
* 500: بيانات المحاكاة غير موجودة أو تعذر حفظها.

⸻

6. واجهات الإشعارات (Notification APIs)

6.1 الحصول على الإشعارات (Get Notifications)

* Endpoint: /api/notifications
* Method: GET
* الوصف: استرجاع أحدث الإشعارات.

الاستجابة عند النجاح – 200:

{
  "notifications": [
    {
      "id": "notif_example",
      "type": "warning",
      "title": "High Load",
      "titleAr": "حمل مرتفع",
      "message": "High electricity consumption detected.",
      "messageAr": "تم اكتشاف استهلاك كهرباء مرتفع."
    }
  ]
}

الأخطاء المحتملة:

* 500: تعذر تحميل الإشعارات.

6.2 حذف إشعار واحد (Delete One Notification)

* Endpoint: /api/notifications/:id
* Method: DELETE
* الوصف: حذف إشعار باستخدام المعرّف الخاص به.

مثال:

/api/notifications/notif_example

الاستجابة عند النجاح – 200:

{
  "notifications": []
}

الأخطاء المحتملة:

* 500: تعذر حذف الإشعار.

6.3 حذف جميع الإشعارات (Delete All Notifications)

* Endpoint: /api/notifications
* Method: DELETE
* الوصف: حذف جميع الإشعارات.

الاستجابة عند النجاح – 200:

{
  "notifications": []
}

الأخطاء المحتملة:

* 500: تعذر حذف جميع الإشعارات.

6.4 إعادة تعيين الإشعارات (Reset Notifications)

* Endpoint: /api/notifications/reset
* Method: POST
* الوصف: استبدال الإشعارات الحالية بمجموعة من الإشعارات التجريبية المحددة مسبقًا.

الاستجابة عند النجاح – 200:

يتم إرجاع قائمة الإشعارات التجريبية بعد إعادة تعيينها.

الأخطاء المحتملة:

* 403: تم رفض مصدر الطلب.
* 500: تعذر إعادة تعيين الإشعارات.

⸻

7. واجهة فحص حالة النظام (Health Check API)

7.1 فحص حالة السيرفر وقاعدة البيانات (Check Server and Database Status)

* Endpoint: /api/health
* Method: GET
* الوصف: التحقق من عمل السيرفر واتصاله بقاعدة بيانات MySQL.

الاستجابة عند النجاح – 200:

{
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-12-20T00:00:00.000Z"
}

الأخطاء المحتملة:

* 503: قاعدة البيانات غير متصلة.

⸻

8. المصادقة والأمان (Authentication and Security)

يستخدم المشروع مجموعة من الإجراءات للمساعدة في حماية بيانات المستخدمين:

* يتم تشفير كلمات المرور باستخدام خوارزمية scrypt قبل تخزينها في قاعدة البيانات.
* يتم تخزين جلسات المستخدمين في قاعدة بيانات MySQL.
* تستخدم بعض الواجهات المحمية نظام المصادقة باستخدام الجلسات.
* يدعم السيرفر استخدام Bearer Tokens وملفات تعريف الارتباط (Cookies) من نوع HTTP-only.
* يتم التحقق من صحة مدخلات المستخدم في العمليات المهمة.
* يتم تطبيق حماية CSRF على الطلبات التي لا تستخدم GET أو HEAD أو OPTIONS.
* يستخدم المشروع Parameterized SQL Queries للمساعدة في منع هجمات SQL Injection.

⸻

9. التعامل مع الأخطاء العامة (General Error Handling)

يستخدم النظام أكواد HTTP التالية لتوضيح نتيجة الطلب:

كود الحالة	المعنى
200	تم تنفيذ الطلب بنجاح
201	تم إنشاء مورد جديد بنجاح
400	طلب غير صحيح أو بيانات ناقصة
401	المصادقة مطلوبة أو بيانات الدخول غير صحيحة
403	تم رفض مصدر الطلب
404	المورد أو الحساب غير موجود
409	تعارض في البيانات
429	تجاوز عدد الطلبات المسموح به
500	خطأ داخلي في السيرفر
502	خطأ في خدمة الذكاء الاصطناعي الخارجية
503	الخدمة غير متاحة

تستخدم معظم استجابات الأخطاء تنسيق JSON التالي:

{
  "error": "Error description"
}

⸻

10. التواصل بين Frontend وBackend

يقوم الـ Frontend بإرسال طلبات HTTP إلى الـ Backend باستخدام واجهات API الموضحة في هذا الملف.

يقوم الـ Backend بالخطوات التالية:

1. استقبال الطلب من الـ Frontend.
2. التحقق من صحة البيانات المرسلة.
3. تنفيذ العملية المطلوبة.
4. التواصل مع قاعدة بيانات MySQL عند الحاجة.
5. إرجاع النتيجة إلى الـ Frontend في صورة JSON.

يساعد ذلك على عمل الـ Frontend والـ Backend معًا كنظام متكامل لتطبيق Smart Power.
