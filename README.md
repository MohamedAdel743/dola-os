# DOLA OS — Personal Developer Brain & Knowledge Hub

أداة شخصية مجانية 100% باسم **Dola** لحفظ وتنظيم كل ما تتعلمه وتتابعه كمبرمج و Data Analyst:
- فيديوهات وقنوات يوتيوب (مع معاينة مصغّرة وتشغيل مدمج داخل الصفحة)
- روابط، مقالات، أبحاث، فيتشرز وملاحظات مذاكرة بـ Markdown
- مختبر أكواد (SQL / Python / DAX / Bash) مع نسخ بضغطة واحدة
- خرائط طريق تفاعلية (Interactive Roadmaps) مرتبطة بمواردك
- شبكة معرفة تفاعلية (Knowledge Constellation Graph)
- لوحة قيادة متقدمة برسوم بيانية (Area, Donut, Skill Radar, Activity Heatmap)
- فلترة وبحث فوري (`Ctrl+K`) وعرض Grid / Table / Kanban Board
- مزامنة تلقائية حية (**Auto-Sync + Supabase Realtime**) بين الويب والموبايل والديسكتوب
- واجهة ثنائية اللغة (**العربية RTL** + **الإنجليزية LTR**) مع ثيم **Developer Dark Glass**

## 1) التشغيل المحلي
```bash
npm install
npm run dev
```

## 2) الرفع على GitHub + Vercel (رابط ويب مجاني 24/7)
ملف `vercel.json` و `.gitignore` جاهزان:
```bash
git remote add origin https://github.com/YOUR_USERNAME/dola-os.git
git branch -M main
git push -u origin main
```
بعدها على [vercel.com](https://vercel.com):
1. اضغط **Add New → Project** واختر مستودع `dola-os`.
2. (اختياري ومُوصى به) أضف المتغيرين من `.env.example` في **Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. اضغط **Deploy** — ستحصل على رابط HTTPS دائم يعمل على كل الأجهزة!

## 3) تفعيل المزامنة التلقائية بأسهل طريقة (Vercel + PIN — بدون Supabase ولا SQL!)
1. جوه مشروعك على **Vercel** ← افتح تاب **Storage** ← اضغط **Create Database** ← اختار **Upstash Redis** (مجاني).
2. ادخل **Settings → Environment Variables** ← أضف المتغير `DOLA_SYNC_PIN` بقيمة باسورد خاص بيك.
3. اعمل **Redeploy** مرة واحدة — افتح رابطك من أي جهاز، ادخل **الحساب والمزامنة**، اكتب نفس الـ PIN واضغط **ربط وتفعيل تلقائياً**.
4. بياناتك بتشتغل **أوفلاين بالكامل بدون نت**، وأول ما يرجع النت بتتزامن تلقائياً!

*(طريقة Supabase الاختيارية لا تزال متاحة داخل تبويب `Supabase (اختياري)` في صفحة الإعدادات مع ملف `supabase/schema.sql`).*

## 4) تشغيل/بناء تطبيق الديسكتوب (Windows `.exe`)
ملفات `electron/main.cjs` و `electron/preload.cjs` و `electron-builder.json` جاهزة!
```bash
npm install -D electron electron-builder
# لبناء ملف .exe محمول (Portable) داخل مجلد dist-desktop/
npm run desktop:portable
# أو لبناء مثبّت Windows (Installer) مع اختصار Desktop & Start Menu
npm run desktop:installer
```
*(كما يمكنك تثبيت التطبيق مباشرة كـ PWA من Chrome/Edge بضغطة واحدة بعد رفعه على Vercel!)*

## 5) الموبايل (Android / iOS)
- **الأسرع (PWA)**: افتح رابط Vercel من Chrome أو Safari واختر **Add to Home Screen**.
- **Android APK أصلي (Capacitor)**:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npm run mobile:sync
npm run mobile:android
```
