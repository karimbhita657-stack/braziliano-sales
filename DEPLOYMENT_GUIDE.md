# برازليانو سيلز — دليل النشر على الإنتاج

## 📋 متطلبات النشر

### 1. البيئة (Environment Variables)
أنشئ ملف `.env.production`:

```bash
VITE_API_URL=https://api.braziliano-sales.com
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_ENV=production
```

### 2. الأمان (Security Checklist)

- [ ] **HTTPS فقط**: جميع الطلبات عبر HTTPS
- [ ] **CSP Headers**: تفعيل Content Security Policy
- [ ] **CORS Properly**: تحديد نطاقات آمنة فقط
- [ ] **API Rate Limiting**: تقييد معدل الطلبات
- [ ] **Input Validation**: التحقق من جميع المدخلات
- [ ] **Output Encoding**: ترميز الإخراج لمنع XSS
- [ ] **Secrets Management**: استخدام متغيرات البيئة فقط
- [ ] **Database Encryption**: تشفير البيانات في الخزينة

### 3. الأداء (Performance)

```bash
# تشغيل بناء الإنتاج
npm run build

# اختبار الأداء
npm run preview
```

**معايير الأداء:**
- ⏱️ **First Contentful Paint (FCP)**: < 1.5s
- ⏱️ **Largest Contentful Paint (LCP)**: < 2.5s
- ⏱️ **Cumulative Layout Shift (CLS)**: < 0.1
- ⏱️ **Time to Interactive (TTI)**: < 3.8s

### 4. CDN و التخزين المؤقت (Caching)

استخدم **Cloudflare** أو **AWS CloudFront**:

```
Static Files (JS, CSS, Images):
  Cache-Control: max-age=31536000  (1 year for versioned files)
  
HTML Files:
  Cache-Control: max-age=3600, must-revalidate  (1 hour)
  
API Responses:
  Cache-Control: max-age=300  (5 minutes)
```

---

## 🚀 خيارات النشر

### الخيار 1: **Vercel** (موصى به)

```bash
# تثبيت Vercel CLI
npm i -g vercel

# الدخول
vercel login

# النشر
vercel --prod

# التكوين التلقائي:
# - HTTPS مفعل
# - CDN عام
# - Automatic deployments من Git
```

**vercel.json:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "VITE_SUPABASE_URL": "@supabase_url",
    "VITE_SUPABASE_ANON_KEY": "@supabase_key"
  }
}
```

### الخيار 2: **Netlify**

```bash
# تثبيت Netlify CLI
npm i -g netlify-cli

# الدخول والنشر
netlify login
netlify deploy --prod
```

**netlify.toml:**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[env.production]
  VITE_SUPABASE_URL = "https://your-project.supabase.co"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### الخيار 3: **Docker + AWS/Google Cloud**

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

---

## 🔒 تقوية الأمان قبل النشر

### 1. إضافة Security Headers

```javascript
// vite.config.ts
export default {
  server: {
    headers: {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  },
};
```

### 2. CORS Configuration

```javascript
// Backend API
const corsOptions = {
  origin: 'https://braziliano-sales.com',
  credentials: true,
  optionsSuccessStatus: 200,
};
```

### 3. Firebase/Supabase Rules

```sql
-- Supabase: Enable Row Level Security (RLS)
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access their own sales"
ON sales FOR SELECT
USING (auth.uid() = user_id);
```

---

## 📊 المراقبة والتسجيل

### 1. Error Tracking (Sentry)

```bash
npm install @sentry/react
```

```typescript
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: 'https://your-sentry-url',
  environment: 'production',
  tracesSampleRate: 0.1,
});
```

### 2. Analytics (Google Analytics)

```typescript
import { useEffect } from 'react';

export const useAnalytics = () => {
  useEffect(() => {
    // Track page views
    window.gtag?.('config', 'GA_MEASUREMENT_ID');
  }, []);
};
```

### 3. Logging Service

```typescript
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data);
    // Send to server
  },
  error: (message: string, error: Error) => {
    console.error(`[ERROR] ${message}`, error);
    // Send to monitoring service
  },
};
```

---

## ✅ Pre-Deployment Checklist

- [ ] جميع الاختبارات تمرر بنجاح
- [ ] بدون أخطاء TypeScript أو ESLint
- [ ] متغيرات البيئة معرّفة بشكل صحيح
- [ ] HTTPS مفعل
- [ ] CDN مشغل
- [ ] Monitoring وLogs مفعلة
- [ ] Backups مقررة يومياً
- [ ] SSL Certificate ساري المفعول
- [ ] Database Encryption فعال
- [ ] Rate Limiting مفعل
- [ ] CORS محدد بشكل صارم
- [ ] CSP Headers موجودة

---

## 🔄 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 18

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm run test -- --run

      - name: Build
        run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}

      - name: Deploy to Vercel
        run: |
          npm i -g vercel
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

---

## 📈 بعد النشر

1. **المراقبة**: تابع الأخطاء والأداء
2. **User Testing**: اختبار الميزات الجديدة
3. **Feedback**: جمع تقارير المستخدمين
4. **Optimization**: تحسين الأداء بناءً على البيانات
5. **Documentation**: تحديث الوثائق للفريق

---

**Last Updated:** 9 December 2025  
**Status:** Ready for Production Deployment ✅
