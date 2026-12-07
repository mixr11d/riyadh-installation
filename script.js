/**
 * Zero-Bug Conversion Tracking & Mobile UX Engine
 * Fully Verified for Google Ads Tag Assistant & Real-time Mobile Conversions
 */
(function () {
  'use strict';

  // =========================================================================
  // 1. الإعدادات المركزية لحساب جوجل والعميل
  // =========================================================================
  var CLIENT_PHONE = '0557589297';
  var CLIENT_INT_PHONE = '966557589297';

  var GOOGLE_ADS_ID = 'AW-18297955037';
  var CONVERSION_LABEL_CALL = 'eEpkCP7Y-4odEN3FkpVE';
  var CONVERSION_LABEL_WHATSAPP = 'LhHkCIPb94odEN3FkpVE';
  var CONVERSION_LABEL_FORM = 'iv-nCLK7_oodEN3FkpVE';

  var EXCLUDED_PHONES = ['0578539687', '966578539687'];
  var DEBOUNCE_MS = 2000;
  var lastTrackedMap = {};

  // =========================================================================
  // 2. التهيئة القياسية لـ Google Tag بدون تكرار
  // =========================================================================
  function hasValidAdsId() {
    return Boolean(GOOGLE_ADS_ID && GOOGLE_ADS_ID.indexOf('AW-') === 0);
  }

  function ensureGoogleTag() {
    if (!hasValidAdsId()) return false;

    if (!window.dataLayer) {
      window.dataLayer = [];
    }

    if (typeof window.gtag !== 'function') {
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
    }

    var existingScript = document.querySelector(
      'script[src*="googletagmanager.com/gtag/js"]'
    );
    if (!existingScript) {
      var scriptTag = document.createElement('script');
      scriptTag.id = 'google-ads-tag';
      scriptTag.async = true;
      scriptTag.src =
        'https://www.googletagmanager.com/gtag/js?id=' +
        encodeURIComponent(GOOGLE_ADS_ID);
      document.head.appendChild(scriptTag);
      window.gtag('js', new Date());
      window.gtag('config', GOOGLE_ADS_ID);
    }

    return true;
  }

  // دالة إرسال الإحالة الرسمية مع منع التكرار واستخدام beacon
  function triggerGoogleConversion(label) {
    if (!hasValidAdsId() || !label) return false;

    var now = Date.now();
    if (lastTrackedMap[label] && now - lastTrackedMap[label] < DEBOUNCE_MS) {
      return false;
    }
    lastTrackedMap[label] = now;

    if (!ensureGoogleTag()) return false;

    try {
      window.gtag('event', 'conversion', {
        send_to: GOOGLE_ADS_ID + '/' + label,
        transport_type: 'beacon'
      });
      return true;
    } catch (err) {
      return false;
    }
  }

  window.trackGoogleConversion = triggerGoogleConversion;
  ensureGoogleTag();

  // =========================================================================
  // 3. تتبع النقرات العام على مستوى المستند (Capture & Passive)
  // =========================================================================
  document.addEventListener(
    'click',
    function (e) {
      if (!e.target || typeof e.target.closest !== 'function') return;
      var target = e.target.closest('a');
      if (!target) return;

      // استثناء المطور الصارم قبل أي فحص آخر
      if (
        target.getAttribute('data-no-track') === 'true' ||
        target.hasAttribute('data-no-track') ||
        target.closest('[data-no-track="true"]')
      ) {
        return;
      }

      var rawHref = (target.getAttribute('href') || target.href || '').trim();
      if (!rawHref) return;
      var lowerHref = rawHref.toLowerCase();
      var cleanNumbers = rawHref.replace(/\D/g, '');

      // استبعاد أرقام المطور
      var isExcluded = EXCLUDED_PHONES.some(function (num) {
        var cleanExcluded = String(num).replace(/\D/g, '');
        return cleanExcluded && cleanNumbers.indexOf(cleanExcluded) !== -1;
      });
      if (isExcluded) return;

      // تتبع الاتصال الهاتفي (مع return لمنع احتسابها كواتساب أيضاً!)
      if (lowerHref.indexOf('tel:') === 0) {
        triggerGoogleConversion(CONVERSION_LABEL_CALL);
        return;
      }

      // تتبع الواتساب فقط
      if (
        lowerHref.indexOf('wa.me') !== -1 ||
        lowerHref.indexOf('api.whatsapp.com') !== -1 ||
        lowerHref.indexOf('whatsapp.com/send') !== -1 ||
        lowerHref.indexOf('whatsapp://') === 0
      ) {
        triggerGoogleConversion(CONVERSION_LABEL_WHATSAPP);
        return;
      }
    },
    { capture: true, passive: true }
  );

  // =========================================================================
  // 4. إدارة النماذج والقائمة المتنقلة وزر الصعود للأعلى
  // =========================================================================
  document.addEventListener('DOMContentLoaded', function () {
    // ربط جميع النماذج في الصفحة مع التحقق من صحة المدخلات
    var forms = document.querySelectorAll(
      'form.ajax-lead-form, form#inspectionForm, form[data-whatsapp-form="true"], form'
    );
    var handledForms = [];

    forms.forEach(function (leadForm) {
      if (handledForms.indexOf(leadForm) !== -1) return;
      handledForms.push(leadForm);

      leadForm.addEventListener('submit', function (e) {
        e.preventDefault();

        var nameEl =
          leadForm.querySelector('[name="name"]') ||
          leadForm.querySelector('#formName');
        var phoneEl =
          leadForm.querySelector('[name="phone"]') ||
          leadForm.querySelector('#formPhone');
        var districtEl =
          leadForm.querySelector('[name="district"]') ||
          leadForm.querySelector('#formDistrict') ||
          leadForm.querySelector('[name="neighborhood"]');
        var serviceEl =
          leadForm.querySelector('[name="service"]') ||
          leadForm.querySelector('#formService');
        var notesEl =
          leadForm.querySelector('[name="area"]') ||
          leadForm.querySelector('[name="notes"]') ||
          leadForm.querySelector('#formNotes');

        var name = nameEl ? nameEl.value.trim() : '';
        var phone = phoneEl ? phoneEl.value.trim() : '';
        var district = districtEl ? districtEl.value.trim() : 'الرياض';
        var service = serviceEl ? serviceEl.value.trim() : 'ساندوتش بانل ومظلات';
        var notes = notesEl ? notesEl.value.trim() : '';

        // التحقق من الاسم ورقم الجوال قبل إطلاق التحويل
        if (!name || name.length < 2) {
          if (nameEl) nameEl.focus();
          alert('الرجاء إدخال الاسم الكريم');
          return;
        }

        var cleanPhone = phone.replace(/\D/g, '');
        if (!cleanPhone || cleanPhone.length < 9 || cleanPhone.length > 15) {
          if (phoneEl) phoneEl.focus();
          alert('الرجاء إدخال رقم جوال صحيح');
          return;
        }

        // 1. إرسال إحالة النموذج أولاً بعد نجاح التحقق
        triggerGoogleConversion(CONVERSION_LABEL_FORM);

        // 2. تجهيز الرسالة وفتح الواتساب مباشرة داخل نقرة المستخدم (بدون حظر على الجوال)
        var lines = [
          '*طلب معاينة وتسعير جديد:*',
          'الاسم: ' + name,
          'الجوال: ' + phone,
          'الحي: ' + (district || 'الرياض'),
          'الخدمة: ' + (service || 'ساندوتش بانل ومظلات')
        ];
        if (notes) {
          lines.push('الملاحظات: ' + notes);
        }

        var targetUrl =
          'https://wa.me/' +
          CLIENT_INT_PHONE +
          '?text=' +
          encodeURIComponent(lines.join('\n'));

        var win = window.open(targetUrl, '_blank');
        if (win) {
          try {
            win.opener = null;
          } catch (err) {}
        } else {
          setTimeout(function () {
            window.location.href = targetUrl;
          }, 250);
        }
      });
    });

    // التحكم بالقائمة المتنقلة
    var mobileToggle = document.querySelector('.mobile-toggle');
    var drawer =
      document.querySelector('.mobile-nav-drawer') ||
      document.querySelector('.nav-menu');
    var overlay = document.querySelector('.mobile-overlay');
    var closeBtn = document.querySelector('.drawer-close');

    function openMenu() {
      if (drawer) drawer.classList.add('open');
      if (overlay) overlay.classList.add('active');
    }

    function closeMenu() {
      if (drawer) drawer.classList.remove('open');
      if (overlay) overlay.classList.remove('active');
    }

    if (mobileToggle) mobileToggle.addEventListener('click', openMenu);
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    if (overlay) overlay.addEventListener('click', closeMenu);

    // زر الصعود للأعلى
    var scrollTopBtn =
      document.querySelector('.scroll-top-left') ||
      document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
      window.addEventListener(
        'scroll',
        function () {
          if (window.pageYOffset > 300) {
            scrollTopBtn.classList.add('visible');
          } else {
            scrollTopBtn.classList.remove('visible');
          }
        },
        { passive: true }
      );

      scrollTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  });
})();
