process.env.NODE_ENV ??= 'test';
process.env.DATABASE_URL ??= 'postgresql://market:market@localhost:5432/market';
process.env.JWT_ACCESS_SECRET ??= 'test-secret-at-least-32-characters-long';
// E2E ilovasi lokal .env dagi tokenni olib, haqiqiy botni ishga tushirmasin (T-57 dan keyin muhim).
process.env.TELEGRAM_BOT_TOKEN = '';
