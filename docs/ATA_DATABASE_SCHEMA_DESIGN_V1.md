# طراحی تفصیلی دیتابیس ATA Battery — نسخه ۱

> وضعیت: طرح تفصیلی پیشنهادی بر اساس Schema موجود و تصمیم‌های مصوب معماری؛ هنوز تغییر کد، Prisma Schema، migration یا دیتابیس انجام نشده است.
> مبنای بررسی: شاخه `feature/backend-database-readiness`، فایل `backend/prisma/schema.prisma`، مستندات `backend/docs/stage-1-schema-review.md` و `backend/docs/database-readiness.md`.
> هدف: تکمیل مدل داده موجود و حفظ مسیر توسعه؛ نه جایگزینی بی‌دلیل مدل فعلی.

## ۱. نتیجه بررسی Schema موجود

Schema فعلی یک پایه نسبتاً گسترده دارد و مدل‌های کاتالوگ، قیمت، موجودی، کاربر و نقش، سبد، سفارش، استعلام، باتری فرسوده، پرداخت، سریال و گارانتی، تماس، همکاری، فایل، اعلان، تنظیمات و Audit را پوشش می‌دهد.

اما در وضعیت فعلی، با تصمیم‌های مصوب پروژه چند ناسازگاری مهم دارد:

| حوزه | وضعیت فعلی مشاهده‌شده | اصلاح لازم |
|---|---|---|
| تأمین محصول | مدل مستقل Supplier / Manufacturer / ProductSourcing وجود ندارد | افزودن زنجیره تأمین چندمنبعی و اولویت‌دار |
| شواهد اطلاعات محصول | Product و ProductSpec فاقد رابطه روشن با سند تأیید هستند | ثبت منبع، وضعیت تأیید و مسئول بررسی داده |
| سبد مهمان | Cart.userId اجباری است | پشتیبانی از سبد مهمان و کاربر ثبت‌نام‌شده |
| سفارش مهمان | Order.userId اجباری است | پشتیبانی از سفارش مهمان با snapshot اطلاعات مشتری |
| رهگیری سفارش | orderNumber به‌تنهایی شناسه سفارش است | کد رهگیری محرمانه و تأیید موبایل برای مشاهده جزئیات |
| رزرو موجودی | مدل رزرو به Order وصل است، اما سیاست اجرای آن باید کنترل شود | رزرو فقط بعد از تأیید سفارش؛ هرگز هنگام افزودن به سبد |
| گارانتی اولیه | WarrantyClaim به WarrantyRegistration اجباری وابسته است | درخواست اولیه بررسی مستقل از ثبت گارانتی معتبر |
| باتری فرسوده | TradeInRequest.orderId اختیاری و قابل SetNull است | قید سخت‌گیرانه همراهی با سفارش باتری نو |
| ارسال | مبلغ ارسال nullable است، اما گردش استعلام و توافق ثبت‌شده کافی نیست | مدل هماهنگی و تأیید هزینه/روش تحویل |
| قیود دیتابیس | تعدادی constraint مهم فقط در مستندات پیشنهاد شده‌اند | migrationهای PostgreSQL برای قیود و indexهای لازم |

این موارد به معنی بی‌استفاده بودن مدل فعلی نیستند؛ بخش عمده مدل‌ها حفظ و به‌صورت افزایشی اصلاح می‌شوند.

## ۲. اصول طراحی داده

1. PostgreSQL منبع حقیقت واحد برای داده‌های عملیاتی است.
2. مبلغ‌ها به‌صورت عدد صحیح در ریال ذخیره می‌شوند؛ تبدیل به تومان فقط در لایه نمایش انجام می‌شود.
3. مقدار نامشخص با صفر اشتباه گرفته نمی‌شود؛ به‌خصوص قیمت و موجودی.
4. Brand، Supplier و Manufacturer موجودیت‌های جدا هستند.
5. هر داده فنی قابل انتشار باید منبع و وضعیت تأیید داشته باشد.
6. سفارش مهمان به ساخت User یا ورود مشتری وابسته نیست.
7. کد رهگیری، شناسه عمومی سفارش و مجوز مشاهده جزئیات سه مفهوم جدا هستند.
8. سبد خرید موجودی را رزرو نمی‌کند.
9. سوابق مالی و عملیاتی حذف فیزیکی نمی‌شوند؛ از archive/status استفاده می‌شود.
10. تغییرات حساس با actor، زمان، دلیل و AuditLog قابل ردیابی هستند.

## ۳. مدل هدف دامنه کاتالوگ و تأمین

### ۳.۱ Brand
مدل فعلی Brand حفظ می‌شود. برند تجاری محصول را مشخص می‌کند؛ برای مثال ZIMA یا ASA در صورت وجود محصول فعال و موجودی تأییدشده.

### ۳.۲ Supplier
موجودیت جدید برای شرکت/شخص تأمین‌کننده کالا:
- id، name، slug/code، status
- اطلاعات تماس و یادداشت داخلی در صورت نیاز
- createdAt، updatedAt

### ۳.۳ Manufacturer
موجودیت جدید برای شخصیت حقوقی یا کارخانه تولیدکننده واقعی:
- id، name، status
- اطلاعات شناسایی/تماس در صورت نیاز
- createdAt، updatedAt

Manufacturer نباید از Brand یا Supplier استنتاج شود. اگر تولیدکننده واقعی برای محصول مشخص نیست، رابطه خالی می‌ماند.

### ۳.۴ ProductSourcing
رابطه چندمنبعی بین Product و Supplier، با امکان ثبت Manufacturer مرتبط:
- productId، supplierId، manufacturerId nullable
- supplierProductCode nullable
- priority عددی؛ مقدار کمتر یعنی اولویت بالاتر (قاعده باید در کد یکسان باشد)
- status: ACTIVE / INACTIVE / ARCHIVED
- validFrom، validUntil
- isPreferred یا انتخاب منبع پیش‌فرض از روی priority و بازه اعتبار
- notes و timestamps

قواعد:
- هر محصول می‌تواند چند منبع تأمین داشته باشد.
- منبع اصلی/اولویت‌دار باید از میان منابع فعال و معتبر انتخاب شود.
- سابقه منبع قبلی حفظ شود؛ تغییر تأمین‌کننده نباید سوابق سفارش یا محصول را بازنویسی کند.
- یکتایی و جلوگیری از چند منبع پیش‌فرض هم‌زمان با قید دیتابیس یا تراکنش کنترل شود.
- این مدل برای برنامه‌های تأمین آینده نیز آماده است، اما وجود رکورد تأمین به‌تنهایی موجب نمایش برند یا محصول در سایت نمی‌شود.

### ۳.۵ ProductDataEvidence
موجودیت جدید برای مستندسازی منبع داده:
- id، productId
- fieldKey یا specKey برای مشخص‌کردن داده‌ای که مدرک آن را پشتیبانی می‌کند
- sourceType (مثلاً کاتالوگ رسمی، سند تولیدکننده، تأیید داخلی)
- sourceTitle، sourceReference، sourceUrl nullable
- uploadedFileId nullable برای PDF/تصویر سند
- verificationStatus: UNREVIEWED / VERIFIED / REJECTED / EXPIRED
- verifiedById nullable، verifiedAt nullable
- validFrom/validUntil nullable، note، timestamps

ProductSpec فعلی حفظ می‌شود و به شواهد مرتبط متصل می‌شود. فیلدهای ساختاری Product مانند capacityAh و ابعاد نیز باید با fieldKey متناظر قابل ردیابی باشند. تا وقتی داده VERIFIED نیست، API عمومی نباید آن را به‌عنوان مشخصه قطعی منتشر کند.

## ۴. مدل هدف مشتری، سبد و سفارش مهمان

### ۴.۱ GuestCartSession
مدل جدید برای مالکیت امن سبد مهمان:
- id، tokenHash unique
- expiresAt، lastActivityAt، revokedAt
- createdAt، updatedAt

توکن خام فقط به مشتری داده می‌شود و در دیتابیس فقط hash آن ذخیره می‌شود.

### ۴.۲ Cart و CartItem
Cart فعلی حفظ و اصلاح شود:
- userId nullable
- guestCartSessionId nullable
- قید دیتابیس: دقیقاً یکی از userId یا guestCartSessionId باید مقدار داشته باشد.
- CartItem همچنان به Cart و Product متصل است.
- quantity باید مثبت باشد و روی (cartId, productId) یکتا بماند.

**قانون مهم:** CartItem هیچ رزرو موجودی ایجاد نمی‌کند و نباید مقدار reservedQuantity را تغییر دهد. موجودی و قیمت هنگام checkout مجدداً از سرور خوانده و اعتبارسنجی می‌شوند.

### ۴.۳ GuestCustomer
مدل جدید برای snapshot اطلاعات خریدار مهمان:
- id، fullName، phone، email nullable
- اطلاعات تماس و زمان ایجاد
- رابطه یک‌به‌چند با سفارش‌ها در صورت نیاز به سفارش‌های متعدد همان شماره، بدون اجبار به ساخت User

اطلاعات سفارش باید snapshot مستقل باشد؛ تغییر اطلاعات مشتری در آینده نباید رسید سفارش قبلی را تغییر دهد.

### ۴.۴ Order
مدل فعلی Order حفظ و اصلاح شود:
- userId nullable
- guestCustomerId nullable
- قید دیتابیس: دقیقاً یکی از userId یا guestCustomerId باید مالک سفارش باشد.
- orderNumber شناسه نمایشی/داخلی سفارش باقی بماند؛ نباید به‌تنهایی مجوز مشاهده جزئیات باشد.
- total/subtotal/discount و snapshot اقلام در زمان سفارش حفظ شوند.
- shippingAmount nullable باقی بماند تا قبل از اعلام هزینه، عدد ساختگی درج نشود.
- ایجاد سفارش چندقلمی در یک تراکنش انجام شود.
- Idempotency-Key برای جلوگیری از ثبت سفارش تکراری ذخیره و یکتا شود.

### ۴.۵ رهگیری سفارش و تأیید موبایل
دو مفهوم امنیتی مستقل لازم است:

**OrderTrackingCredential**
- orderId
- trackingCodeHash unique
- createdAt، expiresAt یا revokedAt در صورت نیاز
- کد رهگیری تصادفی با entropy کافی تولید شود؛ hash آن ذخیره شود و کد خام فقط هنگام ایجاد سفارش به مشتری نمایش داده شود.

**OrderAccessChallenge / OrderAccessSession**
- Challenge به orderId و شماره موبایل مقصد متصل باشد.
- codeHash، expiresAt، attempts، maxAttempts، consumedAt و request metadata داشته باشد.
- پس از تأیید موفق موبایل، یک دسترسی کوتاه‌مدت و محدود برای مشاهده جزئیات همان سفارش ایجاد شود؛ token آن نیز فقط به‌صورت hash ذخیره شود.
- محدودیت تلاش، انقضا، فاصله ارسال مجدد و rate limit الزامی است.
- کد رهگیری به‌تنهایی فقط وضعیت حداقلی و غیرحساس را نشان می‌دهد.
- provider پیامک هنوز انتخاب نشده است؛ ارسال از طریق adapter انجام می‌شود و تا اتصال provider واقعی فعال نمی‌شود.

این سازوکار برای تأیید موبایل سفارش مهمان است و تصمیم باز ورود مدیران را تعیین نمی‌کند.

## ۵. مدل موجودی و رزرو

مدل‌های InventoryLocation، InventoryBalance، InventoryMovement، InventoryAdjustment و InventoryReservation حفظ شوند.

اصلاحات و قواعد:
1. افزودن به سبد هیچ رزروی ایجاد نمی‌کند.
2. رزرو فقط پس از تأیید سفارش و در نقطه عملیاتی مشخص انجام می‌شود.
3. رزرو تمام اقلام یک سفارش باید در یک تراکنش اتمیک انجام شود.
4. در صورت شکست رزرو یک قلم، رزرو سایر اقلام نیز rollback شود.
5. رزرو باید expiresAt، وضعیت، مقدار و مرجع سفارش داشته باشد.
6. آزادسازی و مصرف رزرو باید idempotent باشد.
7. quantity و reservedQuantity نباید منفی شوند و reservedQuantity نباید از quantity بیشتر شود.
8. هر تغییر موجودی باید InventoryMovement و AuditLog متناظر داشته باشد.

**نکته طراحی درباره UNKNOWN:** در مدل فعلی quantity مقدار پیش‌فرض صفر دارد و status می‌تواند UNKNOWN باشد. برای جلوگیری از تفسیر اشتباه، پیشنهاد می‌شود در مدل نهایی quantity برای وضعیت UNKNOWN nullable باشد؛ اگر این تغییر به پیچیدگی عملیاتی ناموجه منجر شد، حداقل باید constraint و قرارداد API تضمین کنند که quantity=0 همراه status=UNKNOWN هرگز به معنی موجودی صفر/ناموجود تلقی نشود. انتخاب نهایی پیش از migration باید با نمونه داده و API هماهنگ شود.

## ۶. قیمت و مبلغ‌ها

ProductPrice حفظ شود:
- amount از نوع BigInt و currency=IRR
- amount نباید منفی باشد.
- بازه validFrom/validUntil باید معتبر باشد.
- بازه‌های قیمت ACTIVE یک محصول نباید overlap داشته باشند؛ PostgreSQL exclusion constraint روی بازه زمانی یا راهکار transaction-safe لازم است.
- تاریخچه قیمت حفظ شود و قیمت قبلی overwrite نشود.
- مبلغ ارسال تا توافق مشتری nullable باقی بماند.
- مجموع نهایی در سرور محاسبه شود، نه از داده ارسالی مرورگر.

## ۷. ارسال و تحویل

پیشنهاد افزودن OrderDelivery:
- orderId unique
- methodCode nullable تا تعیین روش‌های واقعی شرکت
- status مانند PENDING_COORDINATION / QUOTED / AWAITING_CUSTOMER / ACCEPTED / IN_DELIVERY / DELIVERED / CANCELLED
- quotedFee nullable
- customerAcceptedAt nullable
- delivery notes و timestamps

در صورت نیاز به تاریخچه چندمرحله‌ای، OrderDeliveryEvent برای تغییر وضعیت، مبلغ اعلام‌شده، actor و زمان اضافه شود.

تا زمان تعیین روش‌های واقعی شرکت:
- methodCode اجباری نیست.
- هزینه ارسال nullable است.
- سفارش می‌تواند در انتظار هماهنگی یا تأیید مشتری بماند.
- هیچ هزینه یا روش ارسال فرضی در API عمومی قرار نمی‌گیرد.

## ۸. باتری فرسوده (Trade-in)

TradeInRequest فعلی حفظ شود اما رابطه آن با Order باید اجباری شود:
- orderId غیر nullable و unique
- onDelete باید از SetNull به Restrict تغییر کند.
- درخواست باتری فرسوده فقط در فرایند checkout سفارش باتری نو ایجاد شود.
- کارشناس مبلغ پیشنهادی/نهایی و وضعیت را ثبت کند.
- وجود TradeInRequest بدون Order معتبر در دیتابیس مجاز نباشد.
- در سفارش بدون باتری فرسوده، هیچ TradeInRequest لازم نیست.

## ۹. گارانتی

WarrantyRegistration و WarrantyClaim فعلی حفظ شوند، اما فرایند اولیه از claim معتبر جدا شود.

### WarrantyReviewRequest جدید
برای فرم عمومی اولیه:
- customerName، customerPhone
- batteryBrand/model nullable
- serialNumber nullable
- purchaseDate nullable
- orderOrInvoiceCode nullable
- description
- trackingCodeHash یا referenceCode یکتا
- status: NEW / IN_REVIEW / NEEDS_INFORMATION / ACCEPTED_FOR_CLAIM / REJECTED
- assignedToId nullable و timestamps

این درخواست می‌تواند قبل از وجود WarrantyRegistration ثبت شود و فقط وضعیت «در انتظار بررسی» داشته باشد.

پس از تطبیق سریال، فاکتور و شرایط واقعی، کارشناس می‌تواند WarrantyClaim معتبر را به WarrantyRegistration مرتبط کند. ثبت اولیه نباید وضعیت ACTIVE ایجاد کند یا اعتبار گارانتی را تضمین کند.

## ۱۰. نقش‌ها و حساب مدیران

مدل‌های Role، Permission، UserRole و RolePermission فعلی برای RBAC تفکیک‌شده حفظ شوند.

- مجوزها granular و در سمت سرور اعمال شوند.
- انتساب نقش‌ها به کارکنان بر اساس ساختار واقعی شرکت هنگام پیاده‌سازی انجام شود.
- روش ورود مدیران هنوز تصمیم‌گیری نشده است؛ بنابراین در این مرحله مدل یا provider خاصی برای admin OTP قطعی نمی‌شود.
- مدل User فعلی برای کاربران/کارکنان وجود دارد، اما تصمیم جداسازی کامل AdminIdentity از مشتریان باید همراه تصمیم نهایی ورود مدیران گرفته شود.
- User.phone فعلی اجباری و unique است؛ این الزام باید در صورت نیاز به حساب‌های مدیریتی با ایمیل/نام کاربری یا چند روش ورود، دوباره ارزیابی شود. فعلاً تغییر آن بدون تصمیم احراز هویت توصیه نمی‌شود.

## ۱۱. سایر مدل‌های موجود که فعلاً حفظ می‌شوند

- Category، VehicleMake، VehicleModel و ProductCompatibility
- ProductImage، ProductWarranty
- QuoteRequest و QuoteRequestItem
- PaymentAttempt، PaymentTransaction و PaymentWebhookEvent
- BatterySerial
- ContactInquiry و PartnershipApplication
- UploadedFile، NotificationLog، SystemSetting، AuditLog و AdminNote

تکمیل قرارداد API و پنل مدیریت باید با مدل‌های فوق هم‌راستا شود. وجود مدل در دیتابیس به‌تنهایی به معنی عملیاتی بودن endpoint نیست.

## ۱۲. قیود و indexهای الزامی PostgreSQL

قیود زیر باید در migration SQL بازبینی‌شده اعمال و در تست دیتابیس اثبات شوند:

- inventory quantity >= 0 در صورت non-null بودن
- reserved_quantity >= 0 و reserved_quantity <= quantity
- CartItem.quantity > 0
- OrderItem.quantity > 0
- QuoteRequestItem.quantity > 0
- InventoryReservation.quantity > 0
- ProductPrice.amount >= 0
- Order subtotal/discount/total و PaymentAttempt.amount و PaymentTransaction.amount غیرمنفی
- validUntil > validFrom در قیمت و منابع تأمین
- قید exactly-one owner برای Cart و Order
- قید TradeInRequest.orderId NOT NULL
- جلوگیری از هم‌پوشانی بازه قیمت فعال برای هر محصول
- بررسی یکتایی بازه‌های nullable در ProductCompatibility؛ PostgreSQL در unique معمولی چند مقدار NULL را می‌پذیرد.
- سیاست idempotency برای PaymentWebhookEvent: eventId nullable است؛ unique(provider,eventId) به‌تنهایی همه حالت‌های تکرار provider را حل نمی‌کند.
- یکتایی کدهای رهگیری پس از hash و یکتایی token hashها
- indexهای lookup برای order status/date، guest phone، tracking credential، challenge expiry، sourcing priority/status و evidence verificationStatus

## ۱۳. ترتیب پیشنهادی migration

Migrationها باید کوچک، قابل بازبینی و قابل rollback طراحی شوند:

1. **Baseline review:** تثبیت نسخه Prisma، اجرای validate/format در محیط دارای dependencies و تأیید وضعیت واقعی migration history؛ هیچ دیتابیس production فرض نمی‌شود.
2. **Catalog sourcing:** ایجاد Supplier، Manufacturer، ProductSourcing، ProductDataEvidence و روابط/قیودشان.
3. **Guest commerce:** ایجاد GuestCartSession، GuestCustomer، OrderTrackingCredential و مدل‌های challenge/session دسترسی مهمان؛ سپس nullable کردن owner fields با داده سازگار و check constraint.
4. **Delivery and trade-in:** ایجاد OrderDelivery/Event در صورت تصویب جزئیات و سخت‌کردن رابطه TradeInRequest با Order.
5. **Warranty intake:** افزودن WarrantyReviewRequest و نگه‌داشتن WarrantyClaim برای رسیدگی معتبر.
6. **Integrity constraints:** افزودن check/exclusion constraints، indexها و idempotency.
7. **Backfill (فقط اگر داده واقعی موجود باشد):** تبدیل داده‌های قبلی با اسکریپت کنترل‌شده؛ داده ساختگی یا seed محصول واقعی وارد نشود.

هر migration باید ابتدا روی دیتابیس disposable/staging اجرا شود؛ SQL تولیدشده بازبینی و backup/restore آزموده شود. تا انتخاب میزبانی، هیچ production database ایجاد نمی‌شود.

## ۱۴. آزمون‌های پذیرش دیتابیس

- Cart مهمان بدون User قابل ایجاد است؛ Cart با هر دو owner یا بدون owner رد می‌شود.
- Order مهمان بدون User قابل ثبت است؛ Order با هر دو owner یا بدون owner رد می‌شود.
- کد رهگیری به‌تنهایی اطلاعات شخصی را افشا نمی‌کند.
- جزئیات سفارش فقط پس از تأیید موبایل قابل دریافت است.
- افزودن به سبد reservedQuantity را تغییر نمی‌دهد.
- رزرو چندقلمی اتمیک است و در خطای یک قلم rollback می‌شود.
- UNKNOWN به‌عنوان OUT_OF_STOCK نمایش داده نمی‌شود.
- دو قیمت ACTIVE هم‌پوشان برای یک محصول پذیرفته نمی‌شوند.
- چند Supplier برای یک Product ثبت می‌شوند و اولویت معتبر تعیین‌کننده منبع منتخب است.
- داده فنی بدون evidence تأییدشده از API عمومی منتشر نمی‌شود.
- TradeInRequest بدون Order رد می‌شود.
- WarrantyReviewRequest بدون WarrantyRegistration ثبت می‌شود و وضعیت آن pending review است.
- مبلغ/روش ارسال تا توافق nullable می‌ماند.
- تکرار درخواست سفارش و webhook به رکورد/پرداخت تکراری منجر نمی‌شود.

## ۱۵. موارد باز و وابستگی‌ها

1. **روش ورود مدیران:** تصمیم باز؛ طراحی نهایی AdminIdentity و روش ورود تا روشن‌شدن سیاست ورود متوقف می‌ماند.
2. **ارائه‌دهنده پیامک:** برای تأیید موبایل سفارش مهمان لازم است؛ انتخاب و آزمون provider در مرحله زیرساخت.
3. **میزبانی PostgreSQL و Object Storage:** پیش از خرید مقایسه می‌شود؛ معماری به provider خاصی قفل نمی‌شود.
4. **مدت اعتبار سبد و challenge دسترسی سفارش:** مقدارهای دقیق باید در تنظیمات عملیاتی تعیین شوند؛ مقادیر قطعی در این سند جعل نشده‌اند.
5. **روش‌های واقعی ارسال و محدوده پوشش:** تا دریافت اطلاعات شرکت، ارسال نیازمند هماهنگی است.
6. **داده‌های محصول و شواهد رسمی:** ورود کاتالوگ واقعی بعد از دریافت/بررسی اسناد رسمی انجام می‌شود.
7. **ساختار واقعی کارکنان و دسترسی‌ها:** نام نقش‌های پایه قابل تنظیم است؛ انتساب واقعی و تفکیک وظایف با مالک کسب‌وکار نهایی می‌شود.

## ۱۶. وضعیت اعتبارسنجی و مجوز اجرا

- این سند بر اساس بررسی ایستای فایل‌های موجود نوشته شده است.
- طبق مستند موجود، Prisma CLI validation قبلاً به‌دلیل timeout دریافت package کامل نشده بود؛ بنابراین اعتبارسنجی اجرایی موفق ادعا نمی‌شود.
- هیچ migration یا PostgreSQL database در این مرحله ایجاد یا اجرا نشده است.
- این سند طرح هدف برای بازبینی است؛ اجرای تغییر Schema و migration نیازمند تأیید صریح مرحله پیاده‌سازی است.
