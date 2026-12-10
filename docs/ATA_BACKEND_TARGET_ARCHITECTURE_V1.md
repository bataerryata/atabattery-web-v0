# معماری هدف بک‌اند ATA Battery — نسخه پیشنهادی ۱

> وضعیت: پیشنهاد معماری برای بازبینی و تأیید؛ این سند مجوز تغییر کد، migration یا استقرار نیست.
> مبنا: شاخه `feature/backend-database-readiness` و مدل Prisma / قرارداد OpenAPI موجود.
> هدف: تکمیل foundation موجود، نه ساخت بک‌اند موازی.

## ۱. اصول معماری

1. PostgreSQL منبع حقیقت واحد برای کاتالوگ، برندها، قیمت، موجودی، سفارش، استعلام، گارانتی، همکاری و محتوای سایت است.
2. فرانت‌اند عمومی و پنل مدیریت دو رابط جدا هستند، اما از یک REST API نسخه‌بندی‌شده و یک پایگاه داده استفاده می‌کنند.
3. فرانت‌اند اجازه تعیین قیمت نهایی، موجودی قابل فروش، مبلغ ارسال، وضعیت پرداخت یا تأیید سفارش را ندارد؛ سرور همه مقادیر حساس را دوباره محاسبه و اعتبارسنجی می‌کند.
4. داده نامشخص با مقدار ساختگی جایگزین نمی‌شود. قیمت ناموجود یعنی استعلام؛ موجودی UNKNOWN با OUT_OF_STOCK متفاوت است.
5. مدل فروش ترکیبی است: سفارش مستقیم فقط با قیمت و شرایط فروش تأییدشده؛ در غیر این صورت درخواست استعلام.
6. نسخه اول سفارش مهمان دارد و ساخت حساب/OTP برای خرید اجباری نیست.
7. درگاه پرداخت، پیامک و فضای ذخیره‌سازی فایل به صورت adapter قابل تعویض طراحی می‌شوند؛ تا زمان انتخاب و آزمون ارائه‌دهنده، قابلیت مربوطه غیرفعال می‌ماند.
8. تمام تغییرات حساس مدیریتی و گردش موجودی باید قابل ردگیری و ثبت ممیزی باشند.

## ۲. نمای کلان اجزا

```text
Public Website (React)
  ├─ Catalog / Vehicle Selector
  ├─ Guest Cart & Checkout
  ├─ Inquiry / Warranty / Partnership
  └─ Order Tracking
             |
             v
       REST API /api/v1
             |
  ┌──────────┼───────────────────────────────────┐
  |          |             |          |          |
Catalog   Commerce      Support    Admin      Content
Service   Service       Service    Service    Service
  |          |             |          |          |
  └──────────┴─────────────┴──────────┴──────────┘
                         |
                  Domain Services
                         |
          PostgreSQL + Prisma + Audit Log
                         |
      Adapters: SMS / Payment / Object Storage
```

- اجرای اولیه به صورت Modular Monolith در همان Node.js + Express + TypeScript پیشنهاد می‌شود؛ برای مقیاس فعلی از پیچیدگی microservice اجتناب می‌شود.
- هر دامنه پوشه، schema اعتبارسنجی، service و route مستقل دارد؛ تراکنش‌های بین دامنه‌ای در لایه service هماهنگ می‌شوند.
- پنل در مسیر `/admin` و APIهای مدیریتی زیر `/api/v1/admin` قرار می‌گیرند. جداسازی رابط به معنی ساخت سرور و دیتابیس مستقل نیست.

## ۳. مدل دامنه و داده پیشنهادی

### ۳.۱ کاتالوگ و زنجیره تأمین

مدل فعلی `Brand`، `Product`، `ProductSpec`، `ProductImage` و `ProductCompatibility` حفظ و تکمیل شود.

موجودیت‌های پیشنهادی جدید:

| موجودیت | مسئولیت |
|---|---|
| Supplier | شرکت/شخص تأمین‌کننده کالا |
| Manufacturer | شخصیت حقوقی/کارخانه تولیدکننده واقعی |
| ProductSourcing | ارتباط یک محصول با منبع تأمین و تولیدکننده، کد تأمین‌کننده و وضعیت فعال |
| ProductDataEvidence | منبع سندی/کاتالوگ، مرجع، تاریخ بررسی، تأییدکننده و وضعیت تأیید داده |
| ProductSpec | مقدار مشخصه فنی؛ با امکان اتصال به شواهد تأیید در سطح محصول یا مشخصه |

قواعد:
- Brand، Supplier و Manufacturer سه مفهوم مستقل‌اند؛ یکی از روی دیگری استنتاج نمی‌شود.
- محصول به یک Brand متصل است؛ زنجیره تأمین آن می‌تواند در طول زمان تغییر کند و تاریخچه منبع تأمین حفظ شود.
- ProductSourcing باید بتواند برای یک محصول بیش از یک منبع تأمین را ثبت کند، اما منبع اصلی/فعال و تاریخ اعتبار آن مشخص باشد.
- مشخصات حساس مانند ظرفیت، ابعاد، وزن، ولتاژ، نوع قطب و سازگاری خودرو تا زمان تأیید منبع، قابل انتشار عمومی نیستند.
- فعال‌بودن Brand در ویترین از روی وجود محصول ACTIVE با موجودی قابل عرضه و قواعد انتشار محاسبه شود؛ فلگ مستقل و دستی برند نباید موجب نمایش برند فاقد محصول شود.
- حذف برند/تأمین‌کننده‌ای که سابقه سفارش دارد باید به غیرفعال‌سازی/بایگانی محدود شود، نه حذف فیزیکی سوابق.

### ۳.۲ قیمت و موجودی

مدل‌های فعلی `ProductPrice`، `InventoryLocation`، `InventoryBalance`، `InventoryMovement`، `InventoryAdjustment` و `InventoryReservation` حفظ شوند.

قواعد:
- مبلغ در DB به ریال و با integer/bigint ذخیره شود؛ تبدیل به تومان فقط در لایه نمایش و با برچسب روشن انجام شود.
- فقط یک قیمت معتبر و فعال برای محصول در لحظه جاری قابل اعمال باشد؛ بازه‌های قیمت هم‌پوشان با قید دیتابیس یا تراکنش کنترل شوند.
- وضعیت قیمت: Draft/Active/Expired/Archived؛ قیمت فعال باید منبع/ثبت‌کننده و بازه اعتبار داشته باشد.
- موجودی به‌صورت دستی توسط مدیر مجاز اصلاح می‌شود و هر تغییر یک InventoryMovement و AuditLog ایجاد می‌کند.
- قیدهای دیتابیس: quantity >= 0، reservedQuantity >= 0 و reservedQuantity <= quantity.
- موجودی UNKNOWN هرگز به معنی صفر یا ناموجود نیست.
- رزرو موجودی فقط در زمان تبدیل سفارش تأییدشده به مرحله‌ای که شرکت تصمیم گرفته است؛ رزرو باید atomic، idempotent و دارای expiresAt باشد.
- Quote/استعلام موجودی را رزرو نمی‌کند.
- زمان و مدت رزرو باید در تنظیمات عملیاتی تعیین شود و تا آن زمان مقدار پیش‌فرض قطعی تعریف نشود.

### ۳.۳ مشتری مهمان، سبد و سفارش

مدل فعلی `Order.userId` و `Cart.userId` اجباری است و برای سفارش مهمان کافی نیست. پیشنهاد اصلاح:

- Cart بتواند به User یا GuestCartSession متصل باشد؛ یکی از این دو باید دقیقاً مشخص باشد.
- GuestCartSession دارای شناسه تصادفی با entropy کافی، hash توکن در DB، تاریخ انقضا و اطلاعات حداقلی باشد.
- Order بتواند به User یا GuestCustomer متصل شود؛ اطلاعات تماس مهمان در ساختار مستقل ذخیره شود.
- سفارش مهمان شامل نام، موبایل، ایمیل اختیاری، آدرس در صورت نیاز و روش تحویل انتخابی/نیازمند هماهنگی است.
- OrderItem snapshot نام محصول، SKU، مشخصات مؤثر در زمان خرید، تعداد و قیمت توافق‌شده را نگه می‌دارد؛ تغییر بعدی کاتالوگ نباید فاکتور تاریخی را عوض کند.
- شناسه عمومی سفارش و کد رهگیری از ID دیتابیس جدا باشند. کد عمومی غیرقابل حدس تولید شود و دسترسی به اطلاعات حساس با تأیید مالکیت (مثلاً کد رهگیری به‌همراه تأیید شماره موبایل) محافظت شود.
- پاسخ پیگیری عمومی حداقلی باشد؛ نشانی، شماره کامل، اطلاعات پرداخت و یادداشت داخلی هرگز بدون احراز مالکیت برنگردد.
- ایجاد سفارش با Idempotency-Key انجام شود تا ارسال دوباره فرم سفارش تکراری نسازد.
- سفارش چندمحصولی در یک تراکنش ایجاد شود؛ قیمت، موجودی و شرایط فروش برای همه اقلام در سمت سرور بررسی شوند.

مدل پیشنهادی:
- GuestCartSession
- GuestCustomer یا فیلدهای snapshot مهمان با ساختار مستقل
- OrderAccessCredential (هش توکن/کد دسترسی، expiry، revoke)
- Order.userId nullable و Cart.userId nullable، همراه قیود تضمین‌کننده اتصال معتبر
- Order tracking code با index یکتا و ذخیره امن؛ کد قابل مشاهده با secret دسترسی یکسان نباشد.

### ۳.۴ وضعیت سفارش

چرخه پیشنهادی:

```text
SUBMITTED
  ├─> PENDING_REVIEW
  │      ├─> AWAITING_CUSTOMER
  │      ├─> AWAITING_PAYMENT
  │      ├─> PROCESSING
  │      ├─> REJECTED
  │      └─> CANCELLED
  ├─> AWAITING_PAYMENT
  │      ├─> PAID
  │      ├─> PAYMENT_FAILED
  │      └─> CANCELLED
  └─> QUOTE_REQUIRED
         └─> QUOTED
                ├─> AWAITING_CUSTOMER
                └─> CONVERTED_TO_ORDER
```

- این نمودار منطق تجاری پیشنهادی است؛ enum فعلی Prisma باید با آن تطبیق داده شود و وضعیت‌های زائد/متناقض حذف یا تعریف مجدد شوند.
- هر تغییر وضعیت فقط از طریق transition service مجاز است؛ تغییر مستقیم status از API ممنوع.
- هر transition شامل from/to، actor، زمان، دلیل و ثبت AuditLog باشد.
- تأیید مستقیم فقط زمانی ممکن است که قیمت، شرایط فروش و موجودی همه اقلام تأییدشده باشند.
- هزینه ارسال در نسخه اول مقدار ثابت ندارد؛ سفارش می‌تواند تا اعلام هزینه ارسال در حالت انتظار تأیید مشتری بماند.
- روش تحویل و محدوده پوشش باید فقط از گزینه‌های واقعی شرکت انتخاب شود؛ تا تعیین آن‌ها API امکان ثبت «نیازمند هماهنگی» را داشته باشد.

### ۳.۵ استعلام و باتری فرسوده

- QuoteRequest مستقل از Order باقی بماند و کد رهگیری یکتا داشته باشد.
- تبدیل استعلام به سفارش باید تاریخچه و اقلام اولیه را حفظ کند و دوباره‌کاری/ثبت دو سفارش جلوگیری شود.
- TradeInRequest فقط به سفارش خرید باتری نو متصل شود؛ در API و دیتابیس باید اتصال به Order برای درخواست پذیرفته‌شده اجباری باشد یا وضعیت اولیه آن فقط به صورت draft وابسته به checkout باشد.
- فیلدهای برند و ظرفیت باتری فرسوده حفظ شوند؛ مبلغ پیشنهادی و نهایی توسط کارشناس تعیین و ثبت شود.
- ثبت سفارش باتری نو بدون trade-in مجاز است؛ trade-in مستقل بدون سفارش نو ممنوع است.

### ۳.۶ گارانتی

- WarrantyRegistration برای ثبت ضمانت معتبر و WarrantyClaim برای درخواست بررسی/رسیدگی حفظ شوند.
- فرم عمومی بتواند با شماره سریال، تاریخ خرید، کد سفارش/فاکتور، اطلاعات تماس و شرح مشکل یک درخواست اولیه ایجاد کند؛ وجود registration فعال نباید شرط ثبت درخواست اولیه باشد.
- درخواست اولیه تا تطبیق سریال/فاکتور توسط کارشناس، وضعیت «در انتظار بررسی» داشته باشد و نباید گارانتی فعال را القا کند.
- دسترسی عمومی به نتیجه با کد رهگیری و تأیید مالکیت انجام شود؛ اطلاعات شخصی/سوابق داخلی محدود بماند.

### ۳.۷ تماس، همکاری و مجله

- ContactInquiry و PartnershipApplication با وضعیت، مسئول پیگیری، یادداشت داخلی و تاریخچه تغییر وضعیت مدیریت شوند.
- محتوای مجله به مدل‌های Article، ArticleCategory، ArticleTag، ArticleRevision و ArticleAuthor نیاز دارد؛ وضعیت Draft/Review/Published/Archived و زمان انتشار/نویسنده/بازبین ثبت شود.
- انتشار فقط با مجوز مشخص و پس از تأیید انجام شود.
- تصاویر و فایل‌ها در Object Storage نگهداری شوند؛ DB فقط metadata و storage key را نگه دارد.

## ۴. نقش‌ها و مجوزهای پنل مدیریت

پیشنهاد RBAC مبتنی بر Permissionهای granular، نه کنترل صرفاً بر اساس نام نقش.

نقش‌های پایه پیشنهادی:
- Super Admin: تنظیمات حساس، نقش‌ها و همه دامنه‌ها.
- Catalog Manager: برند، محصول، مشخصات، تصاویر و سازگاری.
- Inventory Manager: موجودی، ورود/خروج، تعدیل و رزرو.
- Sales/Order Manager: سفارش‌ها، قیمت‌گذاری مجاز، استعلام و ارتباط مشتری.
- Warranty Operator: ثبت و بررسی گارانتی.
- Partnership/CRM Operator: تماس‌ها و درخواست‌های همکاری.
- Content Editor: ایجاد و ویرایش پیش‌نویس مقاله.
- Content Publisher: تأیید و انتشار محتوا.
- Viewer/Auditor: مشاهده گزارش‌ها بدون امکان تغییر.

قواعد امنیتی:
- مجوز در middleware/service سمت سرور کنترل شود؛ پنهان‌کردن دکمه در UI امنیت نیست.
- تفکیک وظایف برای تغییر قیمت، تأیید سفارش، تغییر موجودی و انتشار محتوا در صورت نیاز فعال شود.
- عملیات حساس شامل actor، timestamp، IP، before/after و دلیل باشد.
- حساب مدیر از حساب مشتری جدا از نظر permission باشد؛ مدیر با OTP یا روش امن مورد تأیید شرکت احراز هویت شود. فعال‌سازی روش ورود منوط به فراهم‌شدن provider واقعی است.
- session cookie: HttpOnly, Secure در HTTPS, SameSite مناسب، rotation و revoke.
- CSRF protection برای cookie-based mutations، CORS allowlist، Helmet، schema validation و rate limit برای مسیرهای حساس.
- OTP و session token فقط به صورت hash ذخیره شوند؛ محدودیت تلاش، انقضا، فاصله ارسال مجدد و محدودیت بر اساس IP/شماره اعمال شود.
- secrets فقط در environment/secret manager؛ هرگز در DB قابل مشاهده عمومی یا Git ذخیره نشوند.

## ۵. قرارداد API هدف

تمام مسیرها زیر `/api/v1` و با envelope پاسخ یکنواخت و خطاهای استاندارد تعریف شوند. همه عملیات دارای OpenAPI operationId پایدار، schema درخواست/پاسخ، مجوز و کدهای HTTP باشند.

### ۵.۱ عمومی
- `GET /catalog/brands`
- `GET /catalog/categories`
- `GET /catalog/products`
- `GET /catalog/products/{slug}`
- `GET /catalog/selector/makes`
- `GET /catalog/selector/makes/{makeId}/models`
- `GET /catalog/selector/compatibility`
- `GET /content/articles`
- `GET /content/articles/{slug}`

### ۵.۲ مهمان و خرید
- `POST /guest/carts` — ایجاد سبد مهمان
- `GET /guest/carts/{cartToken}` — بازیابی سبد با token امن
- `POST /guest/carts/{cartToken}/items`
- `PATCH /guest/carts/{cartToken}/items/{itemId}`
- `DELETE /guest/carts/{cartToken}/items/{itemId}`
- `POST /guest/orders` — checkout و ثبت سفارش مهمان
- `GET /guest/orders/{trackingCode}` — وضعیت حداقلی؛ برای اطلاعات شخصی تأیید مالکیت لازم است
- `POST /guest/orders/{trackingCode}/verify` — تأیید مالکیت با روش واقعی انتخاب‌شده
- `POST /quotes`
- `GET /quotes/{referenceCode}` — پاسخ محدود یا احراز مالکیت
- `POST /inquiries`
- `POST /partnerships`
- `POST /warranty/claims` — درخواست اولیه بررسی
- `POST /warranty/lookup` — فقط پس از تعیین روش تأیید مالکیت

### ۵.۳ پرداخت
- `POST /payments/orders/{orderId}/initiate`
- `GET /payments/{paymentId}`
- `POST /payments/callback/{provider}`
- پرداخت فقط برای سفارش تأییدشده و مبلغ محاسبه‌شده سرور آغاز شود.
- callback باید امضای provider را بررسی، idempotent پردازش و نتیجه را با داده سمت provider تطبیق دهد.
- تا انتخاب و آزمون درگاه، تمام مسیرهای initiate غیرفعال باشند.

### ۵.۴ مدیریت
- `/admin/brands` و `/admin/suppliers` و `/admin/manufacturers`
- `/admin/products` و `/admin/products/{id}`
- `/admin/products/{id}/evidence` و `/admin/products/{id}/sourcing`
- `/admin/prices`
- `/admin/inventory/balances` و `/admin/inventory/adjustments` و `/admin/inventory/movements`
- `/admin/orders` و `/admin/orders/{id}/transitions`
- `/admin/quotes` و `/admin/quotes/{id}`
- `/admin/inquiries` و `/admin/partnerships`
- `/admin/warranties` و `/admin/warranties/{id}/transitions`
- `/admin/articles` و `/admin/articles/{id}` و `/admin/articles/{id}/publish`
- `/admin/users` و `/admin/roles` و `/admin/permissions`
- `/admin/files` و `/admin/settings` و `/admin/audit-logs`

## ۶. قواعد تراکنش و یکپارچگی

1. ایجاد سفارش، snapshot اقلام و ثبت history در یک DB transaction انجام شود.
2. رزرو موجودی برای همه اقلام سفارش اتمیک باشد؛ اگر یکی از اقلام قابل رزرو نبود، هیچ رزروی نیمه‌کاره باقی نماند.
3. هر عملیات تغییر موجودی با movement و audit متناظر در همان تراکنش ثبت شود.
4. جمع ردیف‌ها، تخفیف، ارسال و مبلغ نهایی در سرور محاسبه شوند؛ client totals فقط برای نمایش هستند.
5. بازه قیمت فعال برای یک محصول نباید overlap داشته باشد.
6. quantity و monetary amount مثبت/غیرمنفی با constraint دیتابیس و validation سرویس کنترل شوند.
7. پرداخت و webhook دارای idempotency key و ذخیره رویداد provider باشند.
8. تبدیل Quote به Order باید atomic و دارای قید جلوگیری از تبدیل تکراری باشد.
9. سریال باتری unique باشد؛ ثبت گارانتی تکراری برای یک سریال ممنوع.
10. حذف داده‌های دارای سابقه مالی/عملیاتی ممنوع؛ از status/archive و retention policy استفاده شود.

## ۷. ساختار پیشنهادی کد بک‌اند

```text
backend/src/
  app.ts
  server.ts
  config/
  middleware/
    auth/
    permissions/
    rate-limit/
    validation/
    error-handler/
  modules/
    catalog/
    brands/
    sourcing/
    inventory/
    guest-cart/
    orders/
    quotes/
    payments/
    warranty/
    inquiries/
    partnerships/
    content/
    files/
    admin/
    audit/
  integrations/
    sms/
    payment/
    object-storage/
  shared/
    db/
    errors/
    http/
    idempotency/
    logging/
    security/
  tests/
```

هر module حداقل شامل route/controller، schema validation، service و repository در صورت نیاز است. منطق تجاری نباید داخل route handler انباشته شود.

## ۸. استقرار، داده و عملیات

- PostgreSQL مدیریت‌شده یا VPS داخل ایران/محیط انتخابی شرکت؛ انتخاب نهایی پس از بررسی دسترسی، پایداری، backup و محدودیت‌های پرداخت انجام شود.
- بک‌اند به عنوان سرویس Node مستقل deploy شود؛ فرانت‌اند می‌تواند روی Netlify یا میزبانی استاتیک باشد، مشروط به دسترسی پایدار و CORS/HTTPS درست.
- فایل‌های محصول و رسانه در object storage سازگار با S3 یا storage انتخابی نگهداری شوند؛ Google Drive شخصی به عنوان storage عملیاتی سایت پیشنهاد نمی‌شود.
- محیط‌های development، staging و production جدا باشند.
- migration فقط از طریق pipeline کنترل‌شده؛ قبل از production backup و آزمون restore الزامی.
- لاگ ساختاریافته، health/readiness، مانیتورینگ خطا و هشدار برای شکست پرداخت/پیامک/backup لازم است.
- اسرار و فایل env هرگز در Git commit نشوند.

## ۹. برنامه پیاده‌سازی مرحله‌ای

| مرحله | خروجی | معیار عبور |
|---|---|---|
| ۰. تثبیت قرارداد | بازبینی این سند، رفع تعارض‌های OpenAPI و مدل | تأیید معماری و دامنه نسخه اول |
| ۱. مدل و دیتابیس | تکمیل Prisma، constraints، migration اولیه | Prisma validate، migration روی DB آزمایشی، تست قیود |
| ۲. زیرساخت API | config، middleware، error handling، logging، health | build/typecheck و تست API پایه |
| ۳. کاتالوگ و داده | برند، تأمین‌کننده، محصول، شواهد، قیمت و موجودی | API واقعی کاتالوگ و تست قواعد انتشار |
| ۴. خرید مهمان | سبد مهمان، checkout، سفارش، رهگیری | تست سفارش چندقلمی، idempotency و کنترل مالکیت |
| ۵. عملیات شرکت | استعلام، trade-in، تماس، همکاری، گارانتی | گردش وضعیت و ثبت پایدار/ممیزی |
| ۶. پنل مدیریت | RBAC و ماژول‌های مدیریتی | آزمون مجوز هر نقش و audit |
| ۷. پرداخت و اعلان | adapterهای provider | sandbox و آزمون callback/idempotency؛ سپس تأیید فعال‌سازی |
| ۸. اتصال فرانت‌اند | جایگزینی تدریجی localStorage preview با API | تست end-to-end و حفظ UI/موشن فعلی |
| ۹. انتشار | staging، backup/restore، production | چک‌لیست عملیاتی و تأیید کاربر |

## ۱۰. تصمیم‌های باز برای تأیید پیش از migration

این موارد از منابع فعلی قابل تعیین قطعی نیستند و باید با مالک کسب‌وکار نهایی شوند:
1. روش احراز مالکیت سفارش مهمان: کد رهگیری به‌تنهایی فقط وضعیت حداقلی را نشان دهد یا برای نمایش جزئیات، کد پیامکی/تأیید تلفن نیز لازم باشد؟
2. مدت اعتبار سبد مهمان و مدت رزرو موجودی؛ پیشنهاد اولیه: سبد بدون رزرو موجودی، رزرو فقط پس از تأیید سفارش و با مدت قابل تنظیم.
3. نقش‌های واقعی کارکنان و اینکه چه کسی قیمت را ثبت و چه کسی سفارش را تأیید می‌کند.
4. آیا برای محصول، یک تأمین‌کننده فعال در هر زمان کافی است یا لازم است چند منبع موازی و اولویت‌دار داشته باشیم؟ مدل پیشنهادی چند منبع با یک منبع پیش‌فرض فعال است.
5. فیلدهای الزامی و روش‌های تحویل/ارسال واقعی شرکت؛ تا تعیین، ارسال نیازمند هماهنگی باقی می‌ماند.
6. آیا فرم گارانتی باید قبل از تطبیق سریال/فاکتور درخواست اولیه بسازد؟ پیشنهاد: بله، با وضعیت «در انتظار بررسی» و بدون ادعای اعتبار گارانتی.
7. روش واقعی ورود مدیران و ارائه‌دهنده پیامک؛ تا انتخاب و آزمون، OTP عملیاتی فرض نمی‌شود.
8. محل میزبانی PostgreSQL، بک‌اند و object storage، سیاست backup و محل نگهداری داده.

## ۱۱. محدودیت و وضعیت اعتبارسنجی

- این سند یک طرح معماری است، نه پیاده‌سازی.
- مدل Prisma موجود هنوز طبق مستندات شاخه، اعتبارسنجی موفق CLI و migration آزمایشی ندارد.
- قرارداد OpenAPI باید با مسیرهای پیشنهادی مهمان و مدیریت بازنویسی و با validator واقعی بررسی شود.
- هیچ ادعایی درباره امنیت production، درگاه، پیامک یا سفارش عملیاتی تا اجرای تست‌ها مجاز نیست.
- تا تأیید این سند، هیچ تغییر کدی انجام نمی‌شود.
