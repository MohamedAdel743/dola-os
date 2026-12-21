import type { DolaStoreState, Folder, KnowledgeItem, Roadmap } from '../types';

function generateHeatmapData(): Record<string, number> {
  const map: Record<string, number> = {};
  const today = new Date();
  for (let i = 111; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const wave = Math.sin(i * 0.45) + Math.cos(i * 0.18);
    const val = i % 9 === 0 ? 0 : Math.max(0, Math.min(6, Math.round((wave + 2) * 1.45)));
    map[key] = val;
  }
  return map;
}

export const INITIAL_FOLDERS: Folder[] = [
  {
    id: 'fld_sql',
    nameAr: 'SQL & قواعد البيانات',
    nameEn: 'SQL & Databases',
    icon: 'Database',
    color: '#22d3ee',
    description: 'Window Functions, CTEs, Query Optimization & Data Warehousing',
  },
  {
    id: 'fld_python',
    nameAr: 'Python & تحليل البيانات',
    nameEn: 'Python & Analytics',
    icon: 'Code2',
    color: '#fbbf24',
    description: 'Pandas, Polars, NumPy, Automation & EDA workflows',
  },
  {
    id: 'fld_powerbi',
    nameAr: 'Power BI & التصور البصري',
    nameEn: 'Power BI & Viz',
    icon: 'BarChart3',
    color: '#34d399',
    description: 'DAX measures, Star Schema, Executive Dashboards',
  },
  {
    id: 'fld_ai',
    nameAr: 'الذكاء الاصطناعي & أبحاث',
    nameEn: 'AI & Research',
    icon: 'Sparkles',
    color: '#a78bfa',
    description: 'LLMs, AI Agents, Feature Engineering & Papers',
  },
  {
    id: 'fld_yt',
    nameAr: 'برامج وقنوات يوتيوب',
    nameEn: 'YouTube Programs',
    icon: 'Tv',
    color: '#fb7185',
    description: 'Series, Tech Talks, Documentaries & Channels',
  },
  {
    id: 'fld_personal',
    nameAr: 'تطوير شخصي وحياة',
    nameEn: 'Personal & Growth',
    icon: 'Compass',
    color: '#38bdf8',
    description: 'Productivity systems, Books, Habits & Ideas',
  },
];

export const INITIAL_ROADMAPS: Roadmap[] = [
  {
    id: 'rm_da_2026',
    titleAr: 'مسار محلل البيانات المحترف 2026',
    titleEn: 'Pro Data Analyst Roadmap 2026',
    description:
      'خريطة طريق متكاملة من الأساسيات حتى بناء Data Pipelines ولوحات تحكم تنفيذية احترافية باستخدام SQL, Python, Power BI و dbt.',
    icon: 'TrendingUp',
    color: '#22d3ee',
    targetDate: '2027-06-30',
    createdAt: '2026-10-01T10:00:00Z',
    nodes: [
      {
        id: 'n_excel',
        titleAr: 'Excel المتقدم & Power Query',
        titleEn: 'Advanced Excel & Power Query',
        description: 'XLOOKUP, Pivot Tables, Dynamic Arrays وتنظيف البيانات بـ Power Query.',
        status: 'completed',
        category: 'Foundations',
        phase: 0,
        order: 0,
        estimatedHours: 20,
        color: '#34d399',
      },
      {
        id: 'n_sql_core',
        titleAr: 'SQL الأساسيات & Joins',
        titleEn: 'SQL Fundamentals & Joins',
        description: 'SELECT, GROUP BY, HAVING, Subqueries, INNER/LEFT/FULL Joins.',
        status: 'completed',
        category: 'SQL',
        phase: 1,
        order: 0,
        estimatedHours: 24,
        color: '#22d3ee',
      },
      {
        id: 'n_sql_adv',
        titleAr: 'SQL المتقدم: Window & CTE',
        titleEn: 'Advanced SQL: Window & CTE',
        description: 'ROW_NUMBER, RANK, LAG/LEAD, Running Totals, Query Execution Plans.',
        status: 'in_progress',
        category: 'SQL',
        phase: 1,
        order: 1,
        estimatedHours: 32,
        color: '#22d3ee',
      },
      {
        id: 'n_python',
        titleAr: 'Python & Pandas / Polars',
        titleEn: 'Python & Pandas / Polars',
        description: 'Data Wrangling, GroupBy, Merge, Handling Missing Data & Fast Polars.',
        status: 'in_progress',
        category: 'Python',
        phase: 2,
        order: 0,
        estimatedHours: 40,
        color: '#fbbf24',
      },
      {
        id: 'n_stats',
        titleAr: 'الإحصاء & A/B Testing',
        titleEn: 'Statistics & A/B Testing',
        description: 'Hypothesis Testing, P-value, Confidence Intervals, Distributions.',
        status: 'planned',
        category: 'Math',
        phase: 2,
        order: 1,
        estimatedHours: 28,
        color: '#a78bfa',
      },
      {
        id: 'n_powerbi',
        titleAr: 'Power BI, Star Schema & DAX',
        titleEn: 'Power BI, Star Schema & DAX',
        description: 'Data Modeling, CALCULATE, Time Intelligence, KPI Storytelling.',
        status: 'in_progress',
        category: 'BI',
        phase: 3,
        order: 0,
        estimatedHours: 36,
        color: '#34d399',
      },
      {
        id: 'n_dbt',
        titleAr: 'dbt & BigQuery / Warehousing',
        titleEn: 'dbt & Cloud Warehousing',
        description: 'Modern ELT, dbt Models, Tests, Docs, Incremental Loads.',
        status: 'planned',
        category: 'Engineering',
        phase: 4,
        order: 0,
        estimatedHours: 30,
        color: '#38bdf8',
      },
      {
        id: 'n_ai_analytics',
        titleAr: 'AI Agents لتحليل البيانات',
        titleEn: 'AI Agents for Analytics',
        description: 'ربط LLMs مع قواعد البيانات، Text-to-SQL، وبناء تقارير تلقائية ذكية.',
        status: 'locked',
        category: 'AI',
        phase: 4,
        order: 1,
        estimatedHours: 25,
        color: '#f43f5e',
      },
    ],
  },
  {
    id: 'rm_content_2026',
    titleAr: 'مسار بناء المشاريع & البورتفوليو',
    titleEn: 'Portfolio & Projects Blueprint',
    description: 'تجهيز 4 مشاريع End-to-End قوية لرفع القيمة السوقية وإثبات المهارات العملية.',
    icon: 'Rocket',
    color: '#a78bfa',
    targetDate: '2027-03-15',
    createdAt: '2026-11-01T10:00:00Z',
    nodes: [
      {
        id: 'np_ecom',
        titleAr: 'تحليل مبيعات E-Commerce',
        titleEn: 'E-Commerce Sales Analytics',
        description: 'Cohort Retention, RFM Segmentation و Power BI Dashboard تفاعلي.',
        status: 'completed',
        category: 'Project',
        phase: 0,
        order: 0,
        estimatedHours: 18,
        color: '#34d399',
      },
      {
        id: 'np_churn',
        titleAr: 'توقع تسرب العملاء (Churn)',
        titleEn: 'SaaS Churn & Funnel Analysis',
        description: 'Python EDA + SQL Funnel + Feature Importance Visualization.',
        status: 'in_progress',
        category: 'Project',
        phase: 1,
        order: 0,
        estimatedHours: 22,
        color: '#fbbf24',
      },
      {
        id: 'np_pipeline',
        titleAr: 'Auto Pipeline بـ dbt + GitHub',
        titleEn: 'Automated ELT Pipeline',
        description: 'سحب API تلقائي يومياً + Transformation + Dashboard حي.',
        status: 'planned',
        category: 'Project',
        phase: 2,
        order: 0,
        estimatedHours: 26,
        color: '#22d3ee',
      },
    ],
  },
];

export const INITIAL_ITEMS: KnowledgeItem[] = [
  {
    id: 'itm_1',
    title: 'إتقان Window Functions في SQL (دليل المبرمجين العملي)',
    type: 'snippet',
    folderId: 'fld_sql',
    status: 'mastered',
    priority: 'critical',
    summary: 'أهم أنماط Window Functions المستخدمة في مقابلات Data Analysis والتقارير المالية: Ranking، Running Total، و Retention.',
    content: `## لماذا نحتاج Window Functions؟
تسمح لنا بتنفيذ حسابات عبر مجموعة صفوف مرتبطة بالصف الحالي **بدون دمج الصفوف** كما يحدث في \`GROUP BY\`.

### أهم الاستخدامات العملية
- [x] حساب الترتيب داخل كل قسم باستخدام \`DENSE_RANK()\`
- [x] حساب الإجمالي التراكمي \`SUM(...) OVER (ORDER BY ...)\`
- [x] المقارنة مع الشهر السابق \`LAG()\`
- [ ] بناء Cohort Analysis كامل باستخدام \`FIRST_VALUE()\`

> **قاعدة ذهبية**: استخدم \`QUALIFY\` في BigQuery/Snowflake/DuckDB لفلترة نتائج Window Functions بدون Subquery إضافية.`,
    code: `WITH monthly_sales AS (
  SELECT
    DATE_TRUNC('month', order_date) AS month,
    category,
    SUM(revenue) AS total_revenue
  FROM orders
  WHERE status = 'completed'
  GROUP BY 1, 2
)
SELECT
  month,
  category,
  total_revenue,
  LAG(total_revenue) OVER (PARTITION BY category ORDER BY month) AS prev_month,
  ROUND(
    (total_revenue - LAG(total_revenue) OVER (PARTITION BY category ORDER BY month))
    * 100.0 / NULLIF(LAG(total_revenue) OVER (PARTITION BY category ORDER BY month), 0),
    2
  ) AS mom_growth_pct,
  SUM(total_revenue) OVER (
    PARTITION BY category
    ORDER BY month
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM monthly_sales
ORDER BY category, month;`,
    codeLanguage: 'sql',
    tags: ['sql', 'window-functions', 'interview', 'analytics'],
    rating: 5,
    progress: 100,
    pinned: true,
    favorite: true,
    roadmapId: 'rm_da_2026',
    roadmapNodeId: 'n_sql_adv',
    checklist: [
      { id: 'c1', text: 'تطبيق MOM Growth على بيانات حقيقية', done: true },
      { id: 'c2', text: 'مراجعة الفرق بين RANK و DENSE_RANK', done: true },
      { id: 'c3', text: 'إضافة مثال Moving Average 7-day', done: false },
    ],
    createdAt: '2026-12-12T09:15:00Z',
    updatedAt: '2026-12-20T18:40:00Z',
  },
  {
    id: 'itm_2',
    title: 'Alex The Analyst — Data Analyst Bootcamp (SQL & Portfolio)',
    type: 'video',
    folderId: 'fld_yt',
    status: 'learning',
    priority: 'high',
    url: 'https://www.youtube.com/watch?v=rGx1QNdYzvs',
    youtubeId: 'rGx1QNdYzvs',
    channelName: 'Alex The Analyst',
    durationMinutes: 195,
    summary: 'شرح ممتاز ومبسط لمسار تحليل البيانات العملي ومشاريع البورتفوليو من الصفر خطوة بخطوة.',
    content: `## ملاحظات الفيديو
- **00:15:20** — كيف تختار Dataset مناسبة للمشروع.
- **00:48:00** — تنظيف البيانات قبل الاستعلامات المعقدة.
- **01:32:10** — تحويل نتائج SQL إلى Storytelling واضح في Power BI.

> مراجعة مهمة قبل تجهيز مشروع الـ E-Commerce الثاني.`,
    tags: ['youtube', 'bootcamp', 'portfolio', 'sql'],
    rating: 5,
    progress: 68,
    pinned: true,
    favorite: true,
    roadmapId: 'rm_da_2026',
    roadmapNodeId: 'n_sql_core',
    checklist: [
      { id: 'c21', text: 'مشاهدة جزء SQL Exploration', done: true },
      { id: 'c22', text: 'تطبيق خطوات Data Cleaning', done: true },
      { id: 'c23', text: 'رفع الكود النهائي على GitHub', done: false },
    ],
    createdAt: '2026-12-15T14:20:00Z',
    updatedAt: '2026-12-21T08:10:00Z',
  },
  {
    id: 'itm_3',
    title: 'Polars vs Pandas: تسريع تحليل البيانات الكبيرة 10x',
    type: 'research',
    folderId: 'fld_python',
    status: 'reviewed',
    priority: 'high',
    url: 'https://pola.rs/',
    summary: 'مقارنة بحثية معمقة بين مكتبة Polars المكتوبة بـ Rust و Pandas التقليدية في معالجة ملفات Parquet الضخمة.',
    content: `## ملخص البحث التقني
عند التعامل مع بيانات تتجاوز **5 مليون صف**:
| المعيار | Pandas | Polars |
|---|---|---|
| تنفيذ متعدد الأنوية | محدود | افتراضي (Multi-threaded) |
| Lazy Evaluation | غير مدعوم | مدعوم بالكامل (Query Optimizer) |
| استهلاك الذاكرة | مرتفع | منخفض جداً (Apache Arrow) |

### متى أختار Polars؟
1. معالجة ملفات CSV/Parquet ضخمة على الجهاز المحلي.
2. بناء Pipelines سريعة قبل تحميل البيانات لـ BigQuery أو DuckDB.
3. لما أحتاج Syntax أنظف قابل للـ chaining.`,
    code: `import polars as pl

df = (
    pl.scan_parquet("events/*.parquet")
    .filter(pl.col("event_type") == "purchase")
    .group_by("country", "device")
    .agg([
        pl.len().alias("orders_count"),
        pl.col("amount").sum().alias("total_revenue"),
        pl.col("amount").mean().alias("avg_order_value"),
    ])
    .sort("total_revenue", descending=True)
    .collect()
)
print(df.head(10))`,
    codeLanguage: 'python',
    tags: ['python', 'polars', 'pandas', 'performance', 'research'],
    rating: 5,
    progress: 85,
    pinned: true,
    favorite: false,
    roadmapId: 'rm_da_2026',
    roadmapNodeId: 'n_python',
    checklist: [
      { id: 'c31', text: 'مقارنة سرعة قراءة ملف 2GB', done: true },
      { id: 'c32', text: 'تجربة LazyFrame مع DuckDB', done: false },
    ],
    createdAt: '2026-12-10T11:30:00Z',
    updatedAt: '2026-12-19T22:00:00Z',
  },
  {
    id: 'itm_4',
    title: 'أهم DAX Measures لـ Time Intelligence في Power BI',
    type: 'snippet',
    folderId: 'fld_powerbi',
    status: 'reference',
    priority: 'high',
    summary: 'مكتبة سريعة لحساب YoY Growth, YTD, و Moving Average مع التعامل الآمن مع القسمة على صفر.',
    content: `## ملاحظات الأداء في DAX
- استخدم دائماً جدول **Date Table** مستقل ومعلم كـ Date Table.
- فضّل استخدام متغيرات \`VAR\` لتقليل تكرار الحسابات داخل الـ Filter Context.
- استخدم \`DIVIDE()\` دائماً بدلاً من \`/\`.`,
    code: `YoY Revenue Growth % =
VAR CurrentYearRev = [Total Revenue]
VAR PrevYearRev =
    CALCULATE(
        [Total Revenue],
        SAMEPERIODLASTYEAR('DimDate'[Date])
    )
RETURN
    DIVIDE(CurrentYearRev - PrevYearRev, PrevYearRev, BLANK())

Rolling 3M Avg =
AVERAGEX(
    DATESINPERIOD(
        'DimDate'[Date],
        LASTDATE('DimDate'[Date]),
        -3,
        MONTH
    ),
    [Total Revenue]
)`,
    codeLanguage: 'dax',
    tags: ['powerbi', 'dax', 'time-intelligence', 'kpi'],
    rating: 5,
    progress: 100,
    pinned: false,
    favorite: true,
    roadmapId: 'rm_da_2026',
    roadmapNodeId: 'n_powerbi',
    checklist: [],
    createdAt: '2026-12-08T16:45:00Z',
    updatedAt: '2026-12-18T12:15:00Z',
  },
  {
    id: 'itm_5',
    title: 'StatQuest with Josh Starmer — قناة الإحصاء و ML المفضلة',
    type: 'channel',
    folderId: 'fld_yt',
    status: 'reference',
    priority: 'medium',
    url: 'https://www.youtube.com/watch?v=qBigTkBLU6g',
    youtubeId: 'qBigTkBLU6g',
    channelName: 'StatQuest',
    durationMinutes: 600,
    summary: 'أفضل قناة لتبسيط الإحصاء و Hypothesis Testing و A/B Testing بأسلوب بصري عبقري.',
    content: `## الحلقات الأساسية التي أنوي مراجعتها
- [x] Histograms & Distributions
- [x] P-values Clearly Explained
- [ ] Statistical Power & Sample Size
- [ ] Logistic Regression & Evaluation Curves`,
    tags: ['youtube', 'channel', 'statistics', 'ab-testing'],
    rating: 5,
    progress: 55,
    pinned: false,
    favorite: true,
    roadmapId: 'rm_da_2026',
    roadmapNodeId: 'n_stats',
    checklist: [],
    createdAt: '2026-12-05T13:00:00Z',
    updatedAt: '2026-12-16T20:30:00Z',
  },
  {
    id: 'itm_6',
    title: 'هيكلة Text-to-SQL Agent باستخدام LLM + Schema Context',
    type: 'research',
    folderId: 'fld_ai',
    status: 'learning',
    priority: 'critical',
    url: 'https://docs.anthropic.com/',
    summary: 'كيف نبني مساعد ذكاء اصطناعي يحول أسئلة الإدارة الطبيعية إلى SQL آمن وموثوق بدقة تتجاوز 92%.',
    content: `## معمارية الـ Agent المقترحة
1. **Semantic Layer**: إعطاء النموذج أسماء الجداول + أوصاف الأعمدة + علاقات الـ Keys فقط.
2. **Few-shot Examples**: تخزين 10 استعلامات ذهبية (Golden Queries) ليتعلم أسلوب الشركة.
3. **Read-only Guardrail**: تنفيذ الاستعلام في Sandbox مع \`LIMIT 500\` وصلاحية قراءة فقط.
4. **Auto-heal Loop**: لو رجع خطأ SQL، نعيد إرسال رسالة الخطأ للنموذج ليصححه تلقائياً.

### فيتشر مستقبلية لـ DOLA OS
- ربط الـ Vault مباشرة ببحث دلالي (Semantic Search) لاسترجاع الملاحظات بالسؤال الطبيعي.`,
    tags: ['ai', 'llm', 'text-to-sql', 'agents', 'feature'],
    rating: 4,
    progress: 40,
    pinned: true,
    favorite: true,
    roadmapId: 'rm_da_2026',
    roadmapNodeId: 'n_ai_analytics',
    checklist: [
      { id: 'c61', text: 'توثيق Golden Queries schema', done: true },
      { id: 'c62', text: 'بناء Prototype باستخدام DuckDB', done: false },
    ],
    createdAt: '2026-12-18T19:00:00Z',
    updatedAt: '2026-12-21T10:15:00Z',
  },
  {
    id: 'itm_7',
    title: 'DuckDB Official Docs — قاعدة بيانات التحليل المحلية الخارقة',
    type: 'link',
    folderId: 'fld_sql',
    status: 'reference',
    priority: 'high',
    url: 'https://duckdb.org/docs/',
    summary: 'محرك SQL تحليلي In-process يقرأ ملفات Parquet و CSV و JSON مباشرة بدون سيرفر وبسرعة مذهلة.',
    content: `## لماذا DuckDB أساسي في أدواتي؟
- يعمل مباشرة داخل Python أو Terminal بدون إعداد Docker أو Postgres.
- يقرأ ملفات Parquet من جهازي أو S3 فوراً.
- مثالي لتجربة الاستعلامات المعقدة وبناء تقارير سريعة.`,
    code: `duckdb -c "SELECT category, COUNT(*) AS cnt, SUM(revenue) AS rev FROM 'sales.parquet' GROUP BY 1 ORDER BY 3 DESC;"`,
    codeLanguage: 'bash',
    tags: ['duckdb', 'sql', 'docs', 'tool'],
    rating: 5,
    progress: 90,
    pinned: false,
    favorite: false,
    roadmapId: 'rm_da_2026',
    roadmapNodeId: 'n_dbt',
    checklist: [],
    createdAt: '2026-12-03T08:00:00Z',
    updatedAt: '2026-12-14T11:20:00Z',
  },
  {
    id: 'itm_8',
    title: 'نظام المذاكرة العميقة (Deep Work) + قاعدة 90/20',
    type: 'note',
    folderId: 'fld_personal',
    status: 'mastered',
    priority: 'medium',
    summary: 'ملاحظاتي الشخصية حول تنظيم وقت المذاكرة البرمجية والحفاظ على تركيز عالٍ بدون تشتت السوشيال ميديا.',
    content: `## روتيني اليومي للمذاكرة
- **أول 90 دقيقة صباحاً**: أصعب موضوع تقني (Advanced SQL أو Python Project).
- **20 دقيقة راحة حقيقية**: بدون شاشة.
- **مراجعة المساء (15 دقيقة)**: تدوين أهم 3 معلومات في **DOLA OS** وربطها بالـ Roadmap.

> الاستمرارية اليومية الصغيرة تهزم الحماس المتقطع دائماً.`,
    tags: ['productivity', 'deep-work', 'habits', 'personal'],
    rating: 4,
    progress: 100,
    pinned: false,
    favorite: false,
    checklist: [
      { id: 'c81', text: 'إغلاق الإشعارات أثناء جلسة 90 دقيقة', done: true },
      { id: 'c82', text: 'مراجعة أسبوعية كل جمعة', done: true },
    ],
    createdAt: '2026-11-28T20:00:00Z',
    updatedAt: '2026-12-17T21:10:00Z',
  },
  {
    id: 'itm_9',
    title: 'Building a Data Pipeline from Scratch (Tech with Tim / Engineering)',
    type: 'video',
    folderId: 'fld_yt',
    status: 'inbox',
    priority: 'medium',
    url: 'https://www.youtube.com/watch?v=e-1mE_tX3dY',
    youtubeId: 'e-1mE_tX3dY',
    channelName: 'Data Engineering Hub',
    durationMinutes: 48,
    summary: 'فيديو تطبيقي لتصميم Pipeline يسحب البيانات ويحولها تلقائياً قبل العرض على Dashboard.',
    content: `## نقاط للمتابعة أثناء المشاهدة
- [ ] معرفة هيكلية المشروع ومجلدات dbt
- [ ] تسجيل أدوات الـ Scheduling المجانية (GitHub Actions)`,
    tags: ['youtube', 'pipeline', 'etl', 'automation'],
    rating: 4,
    progress: 15,
    pinned: false,
    favorite: false,
    roadmapId: 'rm_content_2026',
    roadmapNodeId: 'np_pipeline',
    checklist: [],
    createdAt: '2026-12-19T17:00:00Z',
    updatedAt: '2026-12-20T09:00:00Z',
  },
  {
    id: 'itm_10',
    title: 'Roadmap.sh — مرجع مسارات البرمجة وتحليل البيانات',
    type: 'link',
    folderId: 'fld_ai',
    status: 'reference',
    priority: 'medium',
    url: 'https://roadmap.sh/data-analyst',
    summary: 'خريطة تفاعلية عالمية لمقارنة خطتي الشخصية مع متطلبات السوق الحالية في Data Analysis.',
    content: `مقارنة دورية كل شهر مع المهارات الجديدة المطلوبة في إعلانات الوظائف، وتحديث خريطة **DOLA OS** بما يتناسب مع هدفي.`,
    tags: ['roadmap', 'career', 'reference', 'data-analyst'],
    rating: 5,
    progress: 100,
    pinned: false,
    favorite: true,
    checklist: [],
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-10T10:00:00Z',
  },
  {
    id: 'itm_11',
    title: 'تنظيف البيانات الذكي في Python (Reusable EDA Template)',
    type: 'snippet',
    folderId: 'fld_python',
    status: 'reference',
    priority: 'high',
    summary: 'دالة سريعة تطبع ملخصاً احترافياً لأي DataFrame: القيم المفقودة، التكرارات، أنواع الأعمدة و Outliers.',
    content: `أستخدم هذا القالب في بداية **كل** مشروع تحليل بيانات جديد لاكتشاف مشاكل الجودة في أقل من ثانية.`,
    code: `import pandas as pd

def quick_eda(df: pd.DataFrame) -> pd.DataFrame:
    report = pd.DataFrame({
        "dtype": df.dtypes.astype(str),
        "non_null": df.notna().sum(),
        "missing_pct": (df.isna().mean() * 100).round(2),
        "unique": df.nunique(),
        "sample": [df[c].dropna().iloc[0] if df[c].notna().any() else None for c in df.columns],
    })
    print(f"Shape: {df.shape[0]:,} rows × {df.shape[1]} cols | Duplicates: {df.duplicated().sum():,}")
    return report.sort_values("missing_pct", ascending=False)`,
    codeLanguage: 'python',
    tags: ['python', 'pandas', 'eda', 'template'],
    rating: 5,
    progress: 100,
    pinned: false,
    favorite: true,
    roadmapId: 'rm_content_2026',
    roadmapNodeId: 'np_churn',
    checklist: [],
    createdAt: '2026-12-11T15:00:00Z',
    updatedAt: '2026-12-19T14:20:00Z',
  },
  {
    id: 'itm_12',
    title: 'تصميم Star Schema نظيف لـ Dashboards سريعة',
    type: 'note',
    folderId: 'fld_powerbi',
    status: 'reviewed',
    priority: 'high',
    summary: 'ملخص قواعد Kimball Data Modeling: فصل Fact Tables عن Dimension Tables وتجنب Many-to-Many.',
    content: `## القواعد الأساسية
1. **Fact Tables**: تحتوي على القياسات الرقمية ومفاتيح الربط (Foreign Keys) — تكون طويلة ورفيعة.
2. **Dimension Tables**: تحتوي على الوصف والسياق (العميل، المنتج، التاريخ) — تكون عريضة وقصيرة.
3. استخدم علاقات **1-to-Many** باتجاه فلترة واحد (Single Direction) قدر الإمكان.
4. لا تخلط مستويات الـ Granularity داخل نفس جدول الحقائق.`,
    tags: ['powerbi', 'modeling', 'star-schema', 'sql'],
    rating: 5,
    progress: 90,
    pinned: false,
    favorite: false,
    roadmapId: 'rm_da_2026',
    roadmapNodeId: 'n_powerbi',
    checklist: [],
    createdAt: '2026-12-09T12:15:00Z',
    updatedAt: '2026-12-15T17:45:00Z',
  },
];

export function createInitialState(): DolaStoreState {
  return {
    version: 1,
    profile: {
      name: 'Dola',
      handle: '@dola.dev',
      role: 'Data Analyst & Developer',
      goalHoursPerWeek: 16,
      streakDays: 14,
      xp: 4820,
    },
    language: 'ar',
    accentTheme: 'cyan',
    folders: INITIAL_FOLDERS,
    items: INITIAL_ITEMS,
    roadmaps: INITIAL_ROADMAPS,
    sync: {
      provider: 'vercel',
      enabled: false,
      autoSync: true,
      supabaseUrl: '',
      supabaseAnonKey: '',
    },
    activityLog: generateHeatmapData(),
    updatedAt: new Date().toISOString(),
  };
}
