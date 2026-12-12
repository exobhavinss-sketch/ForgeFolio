UPDATE app_settings
SET value = 'bhavinshankur.tech@yahoo.com',
    updated_at = datetime('now')
WHERE key = 'business_email' AND value = 'contact@folioforge.in';

UPDATE app_settings
SET value = '+919579111964',
    updated_at = datetime('now')
WHERE key = 'business_whatsapp' AND value = '';
