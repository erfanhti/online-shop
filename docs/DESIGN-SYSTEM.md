# مشخصات Design System فعلی Next Shop

این سند مشخصات رسمی رابط کاربری موجود را ثبت می‌کند. هدف آن یکپارچه‌سازی معنایی زبان بصری فعلی است، نه redesign، تغییر هویت بصری یا اجرای کامپوننت‌ها.

منبع حقیقت این سند، کد فعلی پروژه و [`UI-INVENTORY.md`](./UI-INVENTORY.md) است. هیچ token یا کامپوننتی در این مرحله پیاده‌سازی نشده است.

> وضعیت Phase 3: زیرساخت tokenها در `src/app/globals.css` اضافه شده است. این تغییر فقط CSS Custom Properties و اتصال Tailwind CSS v4 را ایجاد می‌کند؛ هیچ usage موجود، component، page یا layout مهاجرت داده نشده است.

## 1. اصول طراحی

1. **Persian-first:** تمام متن‌های قابل مشاهده، پیام‌ها، خطاها، labelها و وضعیت‌ها فارسی باشند.
2. **RTL-first:** ساختار سند، فرم، navigation و spacing با `dir="rtl"` طراحی شود؛ فقط نشانه‌های واقعاً جهت‌دار mirror شوند.
3. **Consistent:** نقش‌های بصری یکسان از token و primitive مشترک استفاده کنند.
4. **Accessible:** focus، کنتراست، keyboard navigation، disabled و error state بخشی از قرارداد هر component باشند.
5. **Responsive:** mobile-first و سازگار با سه surface موجود: storefront، dashboard و admin panel.
6. **Reusable:** primitiveها ساده، typed و قابل ترکیب باشند.
7. **Minimal duplication:** کلاس‌های تکراری فقط وقتی استخراج شوند که نقش و رفتار مشترک داشته باشند.
8. **Preserve identity:** sky-blue + gray، گوشه‌های گرد، Vazirmatn، سایه‌های فعلی و زبان بصری موجود حفظ شوند.

## 2. توکن‌های رنگ

رنگ‌های زیر semantic هستند و در این مرحله فقط قرارداد پیشنهادی برای نام‌گذاری‌اند. مقدارها از رنگ‌های موجود در `globals.css` و utilityهای پرتکرار استخراج شده‌اند.

### جدول توکن‌های اصلی

| Token | مقدار فعلی/منبع | Light | Dark | کاربرد فعلی | هدف |
|---|---|---|---|---|---|
| `background` | `--foreground: #e8e8e8`، همچنین `bg-gray-50` | `#e8e8e8` / `gray-50` | `gray-700` | پس‌زمینه body و workspace | زمینه اصلی صفحه |
| `surface` | `bg-white` | `white` | `gray-900` یا `gray-800` | header، card، form | سطح اصلی محتوا |
| `surface-muted` | `bg-gray-50`, `bg-gray-100` | `gray-50` / `gray-100` | `gray-800` | filter، secondary card، drawer header | سطح کم‌تأکید |
| `surface-elevated` | `bg-white` + shadow | `white` | `gray-800` | modal، card برجسته، dropdown | سطح بالاتر از content |
| `foreground` | `--background: #353535`، `text-gray-900` | `gray-900` / `#353535` | `gray-100` / `white` | متن اصلی، heading | متن اصلی |
| `foreground-muted` | `text-gray-500/600` | `gray-600` | `gray-300/400` | metadata، توضیح | متن ثانویه |
| `foreground-subtle` | `text-gray-400/500` | `gray-500` | `gray-400` | placeholder، caption | متن کم‌تأکید |
| `border` | `border-gray-200` | `gray-200` | `gray-700/800` | divider، card، table | مرز استاندارد |
| `border-muted` | `border-gray-100` | `gray-100` | `gray-800` | divider ظریف | مرز کم‌تأکید |
| `primary` | `sky-600`, `sky-700` | `sky-600` | `sky-500/400` | button، link، logo | اقدام اصلی و brand |
| `primary-hover` | `sky-500`, `sky-700` | `sky-500` | `sky-400` | hover button/link | حالت hover |
| `primary-active` | `sky-700`, `sky-800` | `sky-700` | `sky-700/800` | active pagination، pressed | حالت فعال |
| `primary-foreground` | `white` | `white` | `white` | متن روی primary | کنتراست روی brand |
| `secondary` | `gray-100/200`, `sky-50` | `gray-100` / `sky-50` | `gray-700` / `sky-800` | cancel، pagination، utility | اقدام ثانویه |
| `secondary-foreground` | `gray-600/700`, `sky-600` | `gray-700` | `gray-200` / `sky-100` | متن secondary | متن روی secondary |
| `success` | `green-500/600`, `emerald-600` | `green-600` | `green-400` | wallet، success status | عملیات موفق |
| `success-foreground` | `white` یا `green-700` | `white` / `green-700` | `white` / `green-300` | متن success | متن semantic موفقیت |
| `warning` | `amber-50/600`, `yellow-400` | `amber-50` / `amber-600` | `amber-900/20` / `amber-400` | هشدار، rating | وضعیت هشدار |
| `warning-foreground` | `amber-600` | `amber-700` | `amber-300/400` | متن هشدار | متن روی warning |
| `danger` | `red-500/600`, `red-50` | `red-600` / `red-50` | `red-500` / `red-900/20` | delete، cancel، error | عملیات خطرناک/خطا |
| `danger-foreground` | `white` یا `red-700` | `white` / `red-700` | `white` / `red-300` | متن danger | متن روی danger |
| `info` | `sky-50/100`, `sky-900/20` | `sky-50` / `sky-600` | `sky-900/20` / `sky-400` | wallet، اطلاع‌رسانی | اطلاعات غیرخطا |
| `info-foreground` | `sky-700` | `sky-700` | `sky-300/400` | متن info | متن روی info |
| `focus` | `ring-sky-500` | `sky-500` | `sky-400` | input و keyboard focus | نشانگر focus |

### تعارض‌های فعلی و مقدار canonical پیشنهادی

- نقش primary بین `sky-500`, `sky-600`, `sky-700` تقسیم شده است. مقدار canonical برای action اصلی `sky-600`، hover برابر `sky-500` و active برابر `sky-700` پیشنهاد می‌شود، چون همین الگو در header، button و link پرتکرار است.
- نقش background در `body` با `--foreground: #e8e8e8` و در workspace با `gray-50` پیاده شده است. تا زمان migration هر دو حفظ شوند؛ برای primitiveهای جدید `background = gray-50` و برای body فعلی مقدار CSS variable ثبت‌شده باقی بماند.
- سطح dark در بعضی بخش‌ها `gray-700` و در بعضی `gray-800/900` است. canonical پیشنهادی: `gray-900` برای page/header، `gray-800` برای surface، و `gray-700` برای muted/workspace.
- `--background` و `--foreground` نام‌گذاری شهودی ندارند: در CSS، `background` روی color و `foreground` روی background body اثر می‌گذارد. در migration آینده نام semantic جدول بالا مرجع باشد و مقدار فعلی ناگهان تغییر نکند.
- semantic statusها shadeهای متفاوت دارند؛ wrapperهای جدید باید نقش را ثابت کنند و فقط مقدار موجود مناسب هر surface را مصرف کنند.

## 3. تایپوگرافی

فونت اصلی `Vazirmatn` است که در root layout اعمال می‌شود. YekanBakh در public موجود است اما در layout فعلی استفاده نمی‌شود و نباید بدون تصمیم جداگانه وارد hierarchy شود.

| نقش | اندازه فعلی | line-height پیشنهادی بر اساس UI فعلی | وزن | کاربرد |
|---|---|---|---|---|
| `page-title` | `text-2xl` تا `text-3xl` | `leading-9` تا `leading-10` | bold/black | عنوان صفحه |
| `section-title` | `text-xl` تا `text-2xl` | `leading-8` | bold | عنوان section |
| `card-title` | `text-base` تا `text-lg` | `leading-7` | semibold/bold | عنوان card |
| `body` | `text-base` | `leading-7` | regular | متن اصلی و توضیح |
| `body-sm` | `text-sm` | `leading-6` | regular/medium | metadata و متن فشرده |
| `label` | `text-sm` | `leading-6` | medium/semibold | label فرم |
| `caption` | `text-xs` | `leading-5` | regular/medium | caption، badge، metadata کم‌اهمیت |
| `helper` | `text-xs` تا `text-sm` | `leading-5/6` | regular | راهنما و خطای فیلد |
| `price` | `text-lg` تا `text-2xl` | `leading-8/9` | bold/black | قیمت در card/detail |
| `button-text` | `text-sm` تا `text-base` | `leading-6/7` | bold | button و CTA |
| `navigation` | `text-sm` | `leading-6` | medium | header، sidebar، drawer |

مقدارهای arbitrary مانند `text-[10px]` فقط برای subtitle برند و موارد موجود باقی بمانند؛ به scale عمومی اضافه نشوند.

## 4. سیستم spacing

هدف، کاهش الگوهای پراکنده به یک scale کوچک است، بدون تغییر فعلی در این مرحله.

| Token | مقدار Tailwind فعلی | کاربرد |
|---|---|---|
| `space-1` | `0.25rem` / `gap-1` | فاصله icon و متن، عناصر فشرده |
| `space-2` | `0.5rem` / `gap-2` | inline gap، nav کوچک |
| `space-3` | `0.75rem` / `gap-3` | field gap، button group، card فشرده |
| `space-4` | `1rem` / `p-4`, `gap-4` | padding استاندارد card و page |
| `space-5` | `1.25rem` / `space-y-5` | form section و panel |
| `space-6` | `1.5rem` / `p-6`, `gap-6` | page section و content |
| `space-8` | `2rem` / `gap-8` | sectionهای بزرگ و grid |
| `space-10` | `2.5rem` | فاصله‌های ویژه موجود |

قرارداد کاربردی:

- `page-padding`: موبایل `px-3/4`، از `md` به بعد `px-6` و در containerهای بزرگ `lg:px-8`.
- `section-spacing`: معمولاً `space-6` یا `py-6`; sectionهای hero/promotional می‌توانند `space-8` باشند.
- `card-padding`: پیش‌فرض `p-4`؛ card فشرده `p-3`؛ panel بزرگ `p-5/6`.
- `form-spacing`: بین fieldها `gap-4` یا `space-y-4`؛ بین گروه‌های بزرگ `space-5/6`.
- `field-spacing`: label تا control و error در یک `FormField` مدیریت شود؛ مقدار پایه `gap-2`.
- `button-padding`: کوچک `px-3 py-2`، استاندارد `px-4 py-3`، icon `p-2/2.5`.
- `grid-gap`: gridهای فشرده `gap-3/4` و gridهای section `gap-6/8`.
- `inline-gap`: `gap-2` برای icon/text، `gap-3/4` برای گروه action.

## 5. Border radius

| Token | مقدار موجود | کاربرد canonical |
|---|---|---|
| `radius-sm` | `rounded-md` | کنترل‌های کوچک و موارد استثنایی |
| `radius-md` | `rounded-lg` | social icon، کنترل کوچک، سطح کم‌تأکید |
| `radius-lg` | `rounded-xl` | مقدار پیش‌فرض input، button، card، modal، skeleton |
| `radius-xl` | `rounded-2xl` | brand block، card برجسته، icon button و سطح prominent |
| `radius-pill` | `rounded-full` | badge، chip، avatar، indicator |

`rounded-3xl` و `rounded-4xl` فقط برای موارد بصری خاص موجود مجاز باشند. `rounded-xl` مقدار پیش‌فرض سیستم است و `rounded-2xl` باید معنای برجسته‌بودن داشته باشد.

## 6. Elevation / Shadow

| Token | Utility فعلی | کاربرد |
|---|---|---|
| `elevation-none` | `shadow-none` | dark surface یا عنصر بدون elevation |
| `elevation-subtle` | `shadow-sm` | header و مرز بصری خفیف |
| `elevation-card` | `shadow-md` | card و control برجسته |
| `elevation-elevated` | `shadow-lg` | CTA، pagination، card مهم |
| `elevation-modal` | `shadow-xl`/`shadow-2xl` | drawer، dialog و overlay content |

در این مرحله shadow جدیدی تعریف نمی‌شود. `shadow-sky` و `shadow-red` فقط به‌عنوان semantic exception برای وضعیت‌های موجود ثبت شوند، نه elevation عمومی.

## 7. Breakpoint و Container

Breakpoints فعلی Tailwind حفظ می‌شوند:

| نام semantic | Breakpoint | رفتار فعلی |
|---|---:|---|
| `mobile` | کمتر از `sm` | layout عمودی، drawer، grid فشرده |
| `small` | `sm` | افزایش padding و دو/چندستونه‌شدن بعضی gridها |
| `tablet` | `md` | search desktop، split layout، sidebar mobile/desktop transition |
| `desktop` | `lg` | navigation کامل و gridهای اصلی |
| `large-desktop` | `xl` | grid/widthهای بزرگ و موقعیت‌یابی ویژه موجود |

Container قراردادشده:

- storefront عمومی: `container mx-auto w-full min-w-0` با `px-3/4` و افزایش تدریجی تا `lg:px-8`.
- dashboard/admin: content با `p-4` و `md:p-6` کنار sidebar ثابت.
- عرض reading content باید محدود بماند و از `max-w-7xl` در footer و containerهای بزرگ فعلی استفاده شود.
- عرض drawer فعلی surface-specific است و نباید بدون بررسی responsive به یک مقدار واحد تحمیل شود.

## 8. قرارداد کامپوننت‌ها

این‌ها API پیشنهادی آینده هستند و هنوز پیاده‌سازی نشده‌اند.

### Button

`variant`: `primary | secondary | outline | destructive | success | ghost | icon`

`size`: `sm | md | lg`

Props رفتاری: `loading`, `disabled`, `type`, `fullWidth`, `startIcon`, `endIcon`.

- `primary`: sky + white، action اصلی.
- `secondary`: gray/sky muted، action کم‌تأکید.
- `outline`: border و surface شفاف.
- `destructive`: red برای حذف/لغو.
- `success`: green برای عملیات مثبت.
- `ghost`: بدون surface، مناسب navigation/utility.
- `icon`: square، برای icon-only؛ label دسترسی الزامی.

### Input

`variant`: `default | error | disabled`; `size`: `sm | md | lg`.

قرارداد شامل `label`, `description`, `error`, `required`, `leadingIcon`, `trailingIcon`, `disabled` و `aria-describedby` است. `Input`, `Textarea`, `Select` و `Combobox` باید primitiveهای جدا اما هم‌زبان باشند.

### Card

`variant`: `default | interactive | elevated | compact`.

ساختار اختیاری `CardHeader`, `CardBody`, `CardFooter` داشته باشد. `interactive` فقط وقتی hover/focus و قابل کلیک است استفاده شود.

### Badge

`variant`: `default | success | warning | danger | info | neutral`.

`PaymentStatusBadge` و statusهای domain-specific باید wrapper بمانند و mapping خود را به این semantic variantها انجام دهند.

### Dialog

`size`: `sm | md | lg | xl`; نواحی `DialogHeader`, `DialogBody`, `DialogFooter`.

قرارداد شامل overlay، close button، keyboard escape، focus management، scroll داخلی و z-index واحد است. تفاوت فرم/تأیید باید در child domain component بماند.

### Skeleton

`variant`: `text | rectangle | circle | card`; props شامل `width`, `height`, `className`, `aria-hidden`.

`LayoutSkeleton` و `PageSkeletons` باید compositionهای surface-specific باقی بمانند.

### EmptyState

Props: `icon`, `title`, `description`, `action`, `className`.

برای chart، wrapper موجود `EmptyChart` باقی بماند؛ EmptyState نباید منطق domain را بداند.

## 9. Dark mode

### جدول semantic light/dark

| Token | Light | Dark |
|---|---|---|
| `background` | `gray-50` / مقدار فعلی body `#e8e8e8` | `gray-700` |
| `surface` | `white` | `gray-900` |
| `surface-muted` | `gray-50/100` | `gray-800` |
| `surface-elevated` | `white` | `gray-800` |
| `foreground` | `gray-900/#353535` | `gray-100/white` |
| `foreground-muted` | `gray-600` | `gray-300/400` |
| `foreground-subtle` | `gray-500` | `gray-400` |
| `border` | `gray-200` | `gray-700/800` |
| `border-muted` | `gray-100` | `gray-800` |
| `primary` | `sky-600` | `sky-500/400` |
| `primary-hover` | `sky-500` | `sky-400` |
| `primary-active` | `sky-700` | `sky-700/800` |
| `secondary` | `gray-100` / `sky-50` | `gray-700` / `sky-800` |
| `success` | `green-600` | `green-400` |
| `warning` | `amber-50/600` | `amber-900/20` / `amber-400` |
| `danger` | `red-50/600` | `red-900/20` / `red-500` |
| `info` | `sky-50/100` | `sky-900/20` |
| `focus` | `sky-500` | `sky-400` |

تعارض‌های مهم فعلی:

- `body` با `dark:bg-gray-700!` override می‌شود، اما surfaceهای header و card معمولاً `dark:bg-gray-900/800` هستند.
- inputها هم از CSS variable (`--input-bg: #1e2939`) و هم از classهایی مانند `dark:bg-gray-700!` استفاده می‌کنند.
- footer در light با `sky-800` و در dark با `gray-800` است؛ این تفاوت فعلاً بخشی از هویت surface footer محسوب می‌شود و نباید خودکار حذف شود.
- متن dark بین gray-200، gray-300 و gray-400 توزیع شده است؛ متن اصلی `gray-200/100` و متن ثانویه `gray-300/400` canonical پیشنهادی است.

## 10. قواعد RTL

- root باید `lang="fa" dir="rtl"` داشته باشد؛ componentهای داخلی فقط در صورت نیاز `dir` محلی تعیین کنند.
- alignment متنی پیش‌فرض right باشد؛ متن‌های مرکزی و labelهای خاص صریحاً تعیین شوند.
- برای فاصله از `gap`, flex و utilityهای منطقی استفاده شود؛ hard-coded `left/right` فقط برای positioning واقعی مجاز است.
- iconهای معنایی مثل cart، heart، close و store mirror نمی‌شوند.
- iconهای جهت‌دار مثل chevron، previous/next، arrow و timeline باید با direction بررسی شوند، نه اینکه همه iconها کورکورانه mirror شوند.
- drawerهای اصلی از سمت راست باز می‌شوند و overlay کل viewport را می‌پوشاند.
- sidebar و navigation با ترتیب محتوای RTL و active indicator سمت مناسب surface پیاده شوند.
- table header، cell و numeric content باید alignment مشخص داشته باشند؛ اعداد مالی با helperهای موجود (`e2p`, `sp`) نمایش داده شوند.
- فرم‌ها label و error را در راستای RTL نگه دارند؛ inputهای عددی/کد در صورت نیاز alignment اختصاصی داشته باشند.
- pagination ترتیب Persian قبلی/بعدی و icon جهت‌دار قابل فهم داشته باشد.
- breadcrumbs باید از separator جهت‌دار استفاده کند؛ separator صرفاً تزئینی نباید معنا را تغییر دهد.

## 11. الزامات دسترسی

- همه عناصر تعاملی باید keyboard-accessible و برای icon-only دارای accessible name باشند.
- focus state باید واضح و از خانواده `ring-sky-500` باشد؛ focus نباید فقط با رنگ hover نشان داده شود.
- رنگ به‌تنهایی نباید تنها نشانه status باشد؛ متن، icon یا label نیز ارائه شود.
- متن و background باید کنتراست قابل قبول داشته باشند؛ ترکیب‌های کم‌کنتراست gray-400 روی gray-700 باید بازبینی شوند.
- disabled باید هم visual state و هم `disabled`/`aria-disabled` صحیح داشته باشد؛ صرفاً opacity کافی نیست.
- loading باید وضعیت را برای screen reader قابل درک کند و از submit دوباره جلوگیری نماید.
- modal باید focus را مدیریت کند، با Escape بسته شود مگر عملیات حساس نیازمند تصمیم باشد، و heading قابل دسترس داشته باشد.
- خطاهای فرم باید کنار field قرار گیرند و با `aria-describedby` مرتبط شوند؛ `InputError` primitive پایه باقی بماند.
- drawer و sidebar باید focus و keyboard close قابل استفاده داشته باشند.
- animation و transition نباید مانع فهم محتوا شوند؛ در آینده `prefers-reduced-motion` بررسی شود.

## 12. قواعد migration

1. در code جدید از semantic token استفاده شود، نه مجموعه‌ای از raw color utilityها.
2. buttonهای با role و behavior یکسان از `Button` استفاده کنند؛ buttonهای خاص domain-only باقی بمانند.
3. fieldهای تکراری از `FormField`, `Input`, `Select`, `Textarea` و `InputError` استفاده کنند.
4. surfaceهای هم‌نقش از `Card` استفاده کنند؛ cardهای product، chart و stat wrapper تخصصی خود را حفظ کنند.
5. statusهای معنایی از `Badge` استفاده کنند؛ mapping domain در wrapper بماند.
6. modalهای جدید از shell مشترک `Dialog` استفاده کنند؛ منطق action و form داخل domain component باشد.
7. skeleton primitive مشترک باشد؛ shape و تعداد placeholderها page-specific بماند.
8. token migration باید تدریجی و قابل بازبینی باشد؛ هم‌زمان business logic، Server Action، API، routing، auth، caching یا rendering boundary تغییر نکند.
9. abstraction فقط وقتی انجام شود که حداقل دو مصرف واقعی با role مشترک وجود داشته باشد.
10. `PaymentStatusBadge`, `ProductCard`, `OrderStatusStepper`, `ChartSection` و کنترل‌های تخصصی admin domain component باقی بمانند؛ generic کردن آن‌ها ممنوع است مگر نیاز واقعی ایجاد شود.

## 13. لایه‌های کامپوننت

### 1. Design primitives

کوچک‌ترین عناصر بدون دانش domain: `Button`, `Input`, `Badge`, `Card`, `Dialog`, `Skeleton`, `Spinner`, `Label`, `Table` و tokenهای typography/color/spacing.

### 2. UI components

ترکیب‌های reusable با رفتار عمومی: `Pagination`, `DataToolbar`, `MobileDrawer`, `Sidebar`, `FormField`, `EmptyState`, `ErrorState`, `StatCard` و `OrderSummary` عمومی.

### 3. Domain components

عناصر دارای معنای فروشگاه: `ProductCard`, `PaymentStatusBadge`, `ProductGallery`, `CartItem`, `OrderTimeline`, `WalletSummary`, `OrderStatusStepper`, `CategoryCombobox` و admin form controls.

### 4. Layout components

ساختار surface: `Header`, `Footer`, `UserDashboardLayout`, `PanelLayout` و layoutهای route. این لایه navigation، responsive shell و slotهای content را مالک است.

### 5. Page components

templateها و page compositionها در `src/components/templates` و `src/app`؛ مسئول orchestration سطح صفحه هستند، نه تعریف دوباره primitiveهای عمومی.

## Decisions

1. **Sky-blue foundation:** چون `sky-600/700` پرتکرارترین accent برند، action و navigation است.
2. **Gray surface hierarchy:** چون white، gray-50، gray-800 و gray-900 در هر سه surface فعلی حضور دارند.
3. **Vazirmatn به‌عنوان font اصلی:** چون root layout آن را فعال کرده است؛ YekanBakh بدون تصمیم محصول وارد سیستم نمی‌شود.
4. **`rounded-xl` به‌عنوان radius پیش‌فرض:** چون پرتکرارترین radius برای input، card، button و modal است.
5. **`rounded-2xl` برای prominence:** چون در logo، brand block و سطوح برجسته فعلی دیده می‌شود.
6. **`sky-600` به‌عنوان primary canonical:** برای کاهش تعارض sky-500/600/700، با hover و active جداگانه.
7. **semantic status tokens:** چون statusهای فعلی رنگ دارند اما shadeهای آن‌ها در صفحه‌ها متفاوت است.
8. **حفظ دو خانواده skeleton:** primitive مشترک می‌شود اما compositionهای store/workspace/page مستقل می‌مانند.
9. **domain wrapperها generic نمی‌شوند:** چون `ProductCard` و `PaymentStatusBadge` منطق و معنای اختصاصی دارند.
10. **dark mode بازطراحی نمی‌شود:** فقط نام‌گذاری semantic و canonical mapping مستند می‌شود.
11. **responsive breakpointهای فعلی حفظ می‌شوند:** چون رفتار storefront با dashboard/admin از نظر transition متفاوت است.
12. **migration مرحله‌ای:** primitiveهای کم‌ریسک پیش از modal/table/layout مهاجرت می‌کنند تا visual regression قابل کنترل باشد.

## Open Questions

1. آیا مقدار body background از `#e8e8e8` به `gray-50` semantic منتقل شود یا همان مقدار فعلی دقیقاً حفظ شود؟
2. آیا YekanBakh باید حذف، مستندسازی یا برای surface خاصی فعال شود؟
3. مقدار نهایی dark surface برای page بین `gray-700` و `gray-900` کدام باشد؟ این تصمیم روی کل workspace اثر دارد.
4. آیا footer باید در dark mode همچنان `gray-800` باشد یا به خانواده sky برند وفادار بماند؟
5. آیا statusهای مالی/سفارشی نیازمند رنگ‌های semantic سخت‌گیرانه‌تری هستند که با statusهای عمومی تفاوت داشته باشند؟
6. آیا tableهای موبایل باید به‌صورت واحد به `ResponsiveDataList` تبدیل شوند یا تفاوت فعلی هر domain حفظ شود؟
7. برای modalهای حساس، رفتار Escape و click روی overlay باید uniform باشد یا هر domain اختیار جدا داشته باشد؟
8. آیا `Toaster` باید position، duration و theme سراسری داشته باشد یا durationهای domain-specific حفظ شوند؟
9. آیا tokenها در CSS variables تعریف شوند یا ابتدا به‌صورت TypeScript/Tailwind class contract مستند بمانند؟
10. سطح دسترسی و کنتراست ترکیب‌های فعلی باید با audit بصری/ابزار accessibility در مرورگر تأیید شود.

## Token Implementation Status

### محل پیاده‌سازی

- `src/app/globals.css` محل فعلی token infrastructure است.
- خانواده‌های پیاده‌سازی‌شده شامل color، typography، spacing، radius و elevation هستند.
- `@theme inline` برای Tailwind CSS v4 به tokenهای semantic متصل شده است.
- مقادیر light و dark با CSS Custom Properties در `:root` و `html.dark` تعریف شده‌اند.

### قواعد حفظ ظاهر

- utilityهای موجود مانند `bg-sky-600`, `text-gray-900`, `rounded-xl`, `shadow-md` و `p-4` تغییر نکرده‌اند.
- هیچ component یا page به tokenهای جدید migrate نشده است.
- مقدارهای فعلی `--background`, `--foreground`, `--input-bg` و `--input-text` حفظ شده‌اند.
- `#e8e8e8` همچنان به‌عنوان مقدار فعلی background body ثبت شده و `gray-50` نقش مستقل `surface-muted` دارد.
- dark mode فقط mapping semantic دریافت کرده و redesign نشده است.

### Token namespace

برای جلوگیری از برخورد با themeهای فعلی، CSS variableهای داخلی با پیشوند `--ds-` تعریف شده‌اند؛ نمونه:

```css
--ds-primary
--ds-surface
--ds-space-4
--ds-radius-lg
--ds-elevation-card
```

اتصال Tailwind v4 از نام‌های `--color-*`, `--spacing-*`, `--radius-*` و `--shadow-*` در `@theme inline` استفاده می‌کند. این اتصال امکان استفادهٔ آینده از utilityهای semantic را فراهم می‌کند، اما تا زمان migration نباید جایگزین utilityهای موجود شود.
