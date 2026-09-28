# UI Inventory

این سند فقط وضعیت فعلی رابط کاربری را ثبت می‌کند و پیشنهادهای آن به معنی اجرای redesign یا تغییر رفتار برنامه نیست.

## Scope and inspected areas

Inspected the App Router surfaces under `src/app`: storefront (`(home)`), authentication (`(auth)`), customer dashboard, admin panel, global/error routes, and layouts. Inspected `src/components/layout`, `elements`, `modules`, `templates`, `charts`, `skeletons`, `src/app/globals.css`, `next.config.ts`, `postcss.config.mjs`, package configuration, theme/toast contexts, and the existing architecture/coding-style documentation. The inventory is based on source inspection; no application files were changed.

## 1. Current color palette

- **Core brand:** sky blue (`sky-500`, `sky-600`, `sky-700`, `sky-800`) is the primary action, link, focus, icon, and footer family. The logo uses `bg-sky-600`; the footer uses `bg-sky-800`.
- **Neutral surfaces:** white/light gray (`white`, `gray-50`, `gray-100`, `gray-200`) and dark gray/slate (`gray-700`, `gray-800`, `gray-900`) are used for page, card, navigation, and input surfaces.
- **Text:** gray-500/600 for secondary text, gray-700/800/900 for primary light-mode text, gray-200/300/400 for dark-mode text, plus white on dark/brand surfaces.
- **Semantic:** red for destructive/error states, green/emerald for success and positive wallet/order states, amber/yellow for warnings and ratings, and occasional purple/indigo accents in domain-specific states.
- **CSS variables:** `src/app/globals.css` defines `--background: #353535`, `--foreground: #e8e8e8`, `--input-bg: #f4f4f4`, and `--input-text: #353535`; dark mode overrides only the input variables. Most UI colors are still Tailwind utilities rather than tokens.
- **Count/consistency:** roughly 30+ meaningful color families/variants occur, with gray and sky dominating. There are many semantic shades without a central token map.
- **Shared candidate:** `ColorTokens`/theme variables, followed by `Button`, `Badge`, `Alert`, and `Surface` primitives.

## 2. Current typography

- Root layout applies the Vazirmatn font from `src/utils/fonts` and `antialiased`; the document is `lang="fa" dir="rtl"`.
- Common sizes are `text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`, and `text-3xl`, with occasional `text-4xl`, arbitrary `text-[10px]`, and `text-md`.
- Weight hierarchy ranges from medium/semibold labels to bold/black product, dashboard, and brand headings. `tracking-tight` and uppercase Latin subtitle text appear in branding.
- Headings are not fully standardized: page titles, card titles, table headings, and modal headings use different sizes and spacing across templates.
- A second YekanBakh font family exists in `public/fonts`, but the inspected root layout uses Vazirmatn; this is an architectural risk if both are later used inconsistently.
- **Count/consistency:** 8+ size patterns and several weight/line-height combinations.
- **Shared candidate:** `Typography` primitives or documented text classes (`PageTitle`, `SectionTitle`, `Label`, `Caption`, `Body`).

## 3. Current spacing patterns

- Containers commonly use `container mx-auto px-3/4`, with `sm:px-4/6`, `lg:px-8`; dashboard/panel layouts use fixed side navigation plus `p-4` or `md:p-6` content.
- Repeated gaps are `gap-2`, `gap-3`, `gap-4`, `gap-6`, and `gap-8`; vertical stacks use `space-y-2/4/5/6`.
- Controls commonly use `p-2`, `p-3`, `p-4`, `px-3`, `px-4`, `py-2`, and `py-3`; global form controls use `padding: 16px` in CSS, while local classes frequently override it.
- Section and page rhythm is not uniform: storefront sections use `py-4/6/8`, admin pages often use `p-4/md:p-6`, and modal forms use compact `gap-3/4`.
- **Duplicated variants:** approximately 5 container padding families and 6+ control spacing families across `templates`, `modules`, and layouts.
- **Shared candidate:** `PageContainer`, `Stack`, `Inline`, and form-field spacing tokens.

## 4. Current border-radius patterns

- `rounded-xl` is the dominant radius for inputs, cards, buttons, modal content, badges, pagination, and skeleton blocks (about 193 occurrences).
- `rounded-2xl` is common for prominent brand blocks, product/card surfaces, dashboard cards, and icon buttons (about 120 occurrences).
- `rounded-lg` is used for smaller controls and social icons; `rounded-full` is used for pills, avatars, indicators, and circular imagery (about 122 occurrences).
- Less common `rounded-md`, `rounded-3xl`, `rounded-4xl`, side-only rounding, and bare `rounded` create exceptions.
- **Count/consistency:** 10+ radius variants, although three dominate.
- **Shared candidate:** `radius-sm/md/lg/xl/2xl/full` tokens and primitive variants.

## 5. Current shadow patterns

- `shadow-sm` appears on the storefront header and light structural surfaces.
- `shadow-md` appears on theme/icon controls and cards; `shadow-lg` is common for primary buttons, pagination, and emphasized cards.
- `shadow-xl`/`shadow-2xl` are used on drawers, modals, and elevated admin/dashboard surfaces.
- Dark mode often uses `shadow-none`, but this is not consistent across all components.
- **Count/consistency:** 7+ shadow levels/semantic forms, with no documented elevation scale.
- **Shared candidate:** `Elevation` tokens and a `Surface`/`Modal` elevation contract.

## 6. Button patterns and all variations

Observed in `HeaderClient`, `UserPanelButton`, `CartIcon`, product purchase actions, filter controls, dashboard/panel templates, admin modules, modals, `DeleteButton`, `SignOutButton`, and `Pagination`:

- **Primary brand:** sky background, white text, rounded-xl, bold text, hover shade, often `active:scale-95` and `shadow-lg`.
- **Secondary/neutral:** gray-100/200 light surface or gray-700 dark surface with gray text; commonly used for cancel, filters, and utility actions.
- **Outline/segmented:** border plus transparent/gray surface; used for tabs, wallet add/deduct selection, and some admin controls.
- **Destructive:** red-500/600 backgrounds or red text/borders; delete, cancel order, and destructive confirmations use multiple compositions.
- **Success:** green-500/600 backgrounds and green text/borders for wallet/order operations.
- **Icon-only:** square/compact `p-2` or `p-2.5`, often rounded-xl/2xl, used for theme, menu, close, cart, favorite, edit, and delete.
- **Link-like:** text-only hover-color links in navigation and cards.
- **Pagination:** dedicated sky previous/next buttons and white/gray page buttons.
- **Pending/disabled:** opacity, gray background, `cursor-not-allowed`, and either a spinner or changed Persian label; implementation differs by component.
- **Count/consistency:** at least 8 visual roles and many local class combinations; no canonical Button component exists.
- **Shared recommendation:** `Button` with `variant: primary | secondary | outline | destructive | success | ghost`, `size: sm | md | lg | icon`, and loading/disabled states.

## 7. Input/form patterns

- Global `input`, `textarea`, and `select` styles in `globals.css` set 16px padding, `--input-bg`, `--input-text`, no border, no outline, `rounded-[12px]`, and a transition.
- Local forms frequently override these with `w-full`, `p-3`, `rounded-xl`, `border`, `focus:ring-1 focus:ring-sky-500`, and dark background utilities.
- Admin-specific primitives exist in `adminPanel/InputText`, `InputList`, `SpecList`, `SearchInput`, `FilterSection`, and `CategoryCombobox`.
- Authentication, profile, address, checkout, coupon, shipping, product, and modal forms each have locally composed labels, fields, errors, and submit rows.
- `InputError` is shared in many action forms, but field label/help/error spacing is not universal.
- Selects and textareas vary in padding, border visibility, dark-mode class, and focus treatment.
- **Count/consistency:** 1 global baseline plus at least 4 local field recipes and multiple specialized admin controls.
- **Shared recommendation:** `FormField`, `Label`, `Input`, `Textarea`, `Select`, `InputError`, and `FormActions`; preserve specialized combobox/list controls above these primitives.

## 8. Card patterns

- Product cards: `ProductCard`, `ProductListItem`, and `ProductRow` use image areas, pricing, rating/stock metadata, wishlist/cart actions, and rounded white/dark surfaces.
- Generic content cards: dashboard summaries, wallet balance, address cards, trust badges, chart sections, and order sections use white/gray-800 surfaces with rounded-xl/2xl and varying shadows.
- Admin cards/tables: `DashboardStatCard`, `StatsCard`, filters, and form wrappers use compact padding, borders, and dark variants.
- **Count/consistency:** 3 broad card families plus many page-local cards; product card behavior is duplicated across grid/list/row forms.
- **Shared recommendation:** `Card`, `ProductCard`, `StatCard`, and `Panel` with composable header/body/footer slots.

## 9. Badge patterns

- `PaymentStatusBadge` is a domain-specific status badge for payment/order state.
- Stock, category, role, order status, coupon status, review/rating, and filter chips use inline rounded-full or rounded-xl text/background combinations.
- `ActiveFilterChips` is a reusable chip group but is separate from status badges.
- **Count/consistency:** at least 2 shared/domain badge components plus 6+ inline semantic badge recipes; status color meanings are not centralized.
- **Shared recommendation:** `Badge` with semantic variants and `FilterChip`; keep `PaymentStatusBadge` as a domain wrapper.

## 10. Modal/dialog patterns

- Shared modal modules include `ConfirmModal`, `CancelOrderModal`, `EditCategoryModal`, `EditCouponModal`, `EditShippingMethodModal`, `EditUserModal`, `EditUserWalletModal`, `AddressFormModal`, and an order-status confirmation flow.
- Most use a fixed full-screen wrapper, centered content, `p-4`, overlay, rounded-xl/2xl content, close icon, form body, and cancel/submit footer.
- Z-index values are inconsistent (`z-50`, `z-999`, `z-1000`); overlay opacity, blur, max width, and scroll behavior vary.
- Some modals use portals and some are rendered in component flow; action toast handling is mostly shared through `useActionToast`, while direct event handlers also call `toast`.
- **Count/consistency:** 8+ modal implementations with 2–3 shell variants.
- **Shared recommendation:** `Dialog`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogFooter`, and `ConfirmDialog`.

## 11. Table patterns

- Admin tables appear in products, orders, users, coupons, categories, and shipping methods; dashboard order/history views have separate table/list treatments.
- Tables use responsive overflow or switch to cards/list-like layouts at smaller widths in some pages, but not through a shared table primitive.
- Header backgrounds, row borders, cell padding, hover states, and status presentation vary by template.
- **Count/consistency:** 6+ admin table contexts and at least 2 responsive strategies.
- **Shared recommendation:** `Table`, `TableHeader`, `TableRow`, `TableCell`, plus `ResponsiveDataList` for mobile transformations.

## 12. Pagination patterns

- `src/components/modules/Pagination.tsx` is the main shared pagination component.
- It renders Persian previous/next labels, numbered buttons, ellipses, disabled opacity, sky active state, and preserves current query parameters.
- Other lists may rely on page-local filter/search controls and do not always expose the same pagination shell.
- **Count/consistency:** 1 shared implementation, with possible page-level variations around its placement and surrounding controls.
- **Shared recommendation:** retain `Pagination`, but make it part of a `DataToolbar`/`ListFooter` pattern if layout consistency is desired.

## 13. Loading/skeleton patterns

- `LayoutSkeleton` has store, dashboard, and panel variants; it models header/sidebar/workspace structure.
- `PageSkeletons` has home, list, detail, form, cart, checkout, dashboard, and table variants.
- Skeleton blocks consistently use `animate-pulse`, rounded-xl, and gray-200/dark gray surfaces, but heights and layouts are page-specific.
- Suspense boundaries exist at storefront, dashboard, and panel layouts; individual pages also use page skeletons.
- **Count/consistency:** 2 skeleton systems and 11+ layout/page variants; visual primitive is consistent but composition is not.
- **Shared recommendation:** `Skeleton` plus composable `PageSkeleton`, `TableSkeleton`, `CardGridSkeleton`, and `WorkspaceSkeleton`.

## 14. Empty-state patterns

- Empty results occur in product lists/filter results, cart, favorites, orders, addresses, wallet/history, tables, charts, and search.
- Some use centered icon/title/action compositions; others render inline text, an empty table body, or `EmptyChart`.
- There is no universal empty-state component or consistent illustration/icon, spacing, or CTA treatment.
- **Count/consistency:** at least 8 domain-specific empty variants.
- **Shared recommendation:** `EmptyState` with `icon`, `title`, `description`, and optional action; retain `EmptyChart` as a chart-specific wrapper.

## 15. Error-state patterns

- `ErrorPage` is reused by many server pages for Persian data-loading failures.
- Global `src/app/error.tsx`, `global-error.tsx`, and `not-found.tsx` provide route-level fallbacks.
- Form/action failures are shown through `InputError`, modal/action toasts, inline messages, or page-local conditional blocks.
- Technical errors are appropriately separated from user-facing Persian messages, but visual presentation is not unified.
- **Count/consistency:** 1 shared page error plus 4+ inline/action error treatments.
- **Shared recommendation:** `ErrorState`, `FieldError`, and `ActionFeedback`; keep route-level error boundaries separate.

## 16. Toast/notification patterns

- Root `src/app/layout.tsx` mounts a global `react-hot-toast` `Toaster`.
- `useActionToast` deduplicates `useActionState` notifications with `actionId` in session storage and uses `toast.success`/`toast.error`.
- Direct event-handler toasts also occur in favorites, address, order, status-stepper, confirm, cancel, and other client modules.
- Durations vary, commonly 1500, 2000, 2500, 3500, and 5000ms; position/theme/default styling is not explicitly centralized in the inspected root `Toaster`.
- **Count/consistency:** 2 delivery mechanisms and multiple duration conventions.
- **Shared recommendation:** retain `useActionToast`; centralize toaster options and define `Notification` semantic wrappers without changing action behavior.

## 17. Header/navigation patterns

- Storefront `Header`/`HeaderClient`: sticky, two-row desktop header, logo, search, theme/user/cart controls, category menu, and mobile drawer with overlay.
- Dashboard and panel layouts each have their own fixed header/sidebar/navigation system in `UserDashboardLayout` and `PanelLayout`.
- Desktop/mobile breakpoints differ by surface: storefront navigation changes around `lg`, dashboard/panel sidebars around `md`.
- Mobile drawers share the general pattern of fixed right sidebar, black translucent overlay, close control, scrollable links, and slide transition, but are implemented separately.
- **Count/consistency:** 3 major navigation shells and 2 duplicated drawer patterns.
- **Shared recommendation:** `AppHeader`, `Sidebar`, `MobileDrawer`, `NavItem`, and surface-specific navigation configuration.

## 18. Footer patterns

- `src/components/layout/Footer.tsx` is storefront-only and uses a dark sky/gray surface, four-column desktop grid, brand block, quick links, support links, social icon buttons, and a bottom copyright row.
- It collapses to one column on small screens and uses sky/gray contrast with right-border section headings.
- No dashboard/admin footer equivalent was found; those surfaces use full-height workspace layouts.
- **Count/consistency:** 1 shared footer with responsive variants.
- **Shared recommendation:** retain `Footer`; extract `FooterSection` and `SocialIconButton` only if future pages need them.

## 19. Product UI patterns

- Home page combines `HeroBanner`, `QuickCategories`, `SectionHeader`, product cards, recently viewed, statistics/trust sections, and promotional elements.
- Listing/filter UI combines sidebar filters, top filters, active chips, mobile filter sheet, category combobox, price slider/filter, and product grid/list variants.
- Product detail combines gallery, title/price/stock, purchase actions, tabs, specs table, reviews, share, wishlist, related products, and trust badges.
- Cart/checkout use item rows, quantity controls, summary cards, address/shipping/payment sections, and action buttons.
- Product prices and displayed numbers follow the shared `e2p`/`sp` rule in most inspected components, while visual price emphasis varies between cards and detail pages.
- **Count/consistency:** 4+ product presentation modes and several repeated purchase/action controls.
- **Shared recommendation:** `ProductCard`, `ProductRow`, `Price`, `QuantityControl`, `ProductGallery`, `FilterPanel`, and `OrderSummary`.

## 20. Dashboard UI patterns

- `UserDashboardLayout` provides a fixed workspace header, sidebar/mobile drawer, and content area.
- Dashboard pages cover overview stats, orders, favorites, profile, addresses, and wallet; they use cards, tables/lists, forms, modals, timelines, status badges, and pagination.
- Wallet UI has a distinct sky info panel, transaction/status colors, and add/charge interaction; profile/address forms use rounded cards and modal editing.
- Dashboard loading is represented by `LayoutSkeleton` and `PageSkeletons` variants.
- **Count/consistency:** 1 shell plus 6 domain page families; cards and forms are locally composed.
- **Shared recommendation:** `WorkspaceLayout`, `DashboardNav`, `StatCard`, `DataTable`, `Timeline`, `WalletSummary`, and shared form primitives.

## 21. Admin UI patterns

- `PanelLayout` provides the admin fixed header/sidebar/mobile drawer shell.
- Admin pages cover dashboard charts/stats, products, categories, orders, users, coupons, and shipping methods.
- Repeated patterns include filters/search, tables, CRUD modals, product forms, status stepper, stats cards, chart cards, pagination, destructive confirmation, and semantic state colors.
- Admin uses more compact controls and denser data presentation than the storefront/dashboard, but still shares the same sky/gray/rounded language.
- **Count/consistency:** 1 shell, 7+ data-management pages, 5+ CRUD modal forms, and several table/filter recipes.
- **Shared recommendation:** `AdminLayout`, `DataToolbar`, `DataTable`, `FilterPanel`, `CrudDialog`, `StatCard`, `ChartCard`, `StatusStepper`.

## 22. Dark-mode patterns

- `next-themes` applies the `dark` class; Tailwind v4 custom variant is defined in `globals.css`.
- Dark colors are mostly `gray-700/800/900`, `sky-800/900/950`, with gray-200/300/400 text and occasional translucent semantic backgrounds.
- Root body uses `dark:bg-gray-700!`; `globals.css` changes input variables only. Components must therefore supply their own dark variants, and many do.
- Header, footer, drawers, cards, forms, skeletons, charts, badges, and buttons generally include dark variants, but coverage and exact shade pairs differ.
- Some controls use important modifiers such as `dark:bg-gray-700!`, while others depend on global input CSS; this can create specificity surprises.
- **Count/consistency:** 1 theme mechanism and many local dark pairings; no formal light/dark token table.
- **Architectural concern:** introduce semantic theme tokens before broad UI refactoring, but do not change current colors during inventory/design-system work.

## 23. Responsive patterns

- Tailwind mobile-first breakpoints used are mainly `sm`, `md`, `lg`, and occasional `xl`.
- Storefront: desktop search/navigation appears at `md`/`lg`; mobile search is moved below the first header row; mobile navigation is a right drawer.
- Dashboard/admin: sidebars are hidden on small screens and replaced by drawers; content padding expands at `md`.
- Product grids commonly move from two columns to three/four/five columns; forms and detail views switch from stacked to split grids at `md`/`lg`.
- Tables use a mix of horizontal overflow, reduced density, and page-local responsive alternatives; behavior is not uniform.
- Some fixed widths use arbitrary utilities such as `w-70`/`w-xl`, and fixed headers/drawers require careful viewport and overflow testing.
- **Count/consistency:** 3 surface-specific responsive systems and at least 2 table strategies.
- **Shared recommendation:** document container/grid breakpoints and provide responsive primitives for `Drawer`, `DataTable`, `ProductGrid`, and `WorkspaceLayout`.

## Main duplicated or inconsistent patterns

1. Buttons are the largest duplication: primary, neutral, outline, destructive, success, icon, and pending states are repeated inline across storefront, dashboard, panel, and modals.
2. Inputs have a global baseline but many local overrides, especially in admin forms and modals; borders, padding, focus rings, and dark backgrounds vary.
3. Modal shells are near-duplicates with inconsistent z-index, overlay, max-width, scroll, and footer spacing.
4. Card, table, status badge, and empty-state styling is mostly page-local, producing similar surfaces with different radius, padding, border, and shadow choices.
5. Toast delivery is split between deduplicated `useActionToast` and direct `react-hot-toast` calls, with inconsistent durations.
6. Dashboard and admin mobile drawers duplicate storefront drawer behavior but use different shell components and breakpoints.
7. Color and elevation values are repeated as raw Tailwind utilities rather than semantic tokens; dark-mode shades are paired locally.
8. Typography and container spacing have recognizable conventions but no shared primitives, so page-title, section-title, field-label, and content-width treatment drifts.

## Recommended Design System

This hierarchy is a future structure only. It is not implemented by this audit.

```text
src/components/ui/
├── Button
├── IconButton
├── LinkButton
├── Input
├── Textarea
├── Select
├── Checkbox
├── FormField
├── Label
├── InputError
├── Card
├── Surface
├── Badge
├── FilterChip
├── Alert
├── EmptyState
├── ErrorState
├── Skeleton
├── Spinner
├── Dialog
│   ├── DialogOverlay
│   ├── DialogContent
│   ├── DialogHeader
│   └── DialogFooter
├── Table
│   ├── TableHeader
│   ├── TableRow
│   └── TableCell
├── Pagination
├── DataToolbar
├── Tabs
├── Drawer
├── Sidebar
├── AppHeader
├── FooterSection
├── Price
├── QuantityControl
├── ProductCard
├── ProductRow
├── StatCard
├── ChartCard
└── Timeline

src/components/layout/
├── StorefrontLayout
├── DashboardLayout
└── AdminLayout

src/components/modules/
├── storefront/
├── dashboard/
└── admin/
```

Recommended implementation order, after a separate approval to change UI code: first document semantic color/type/spacing/radius/elevation tokens; then extract low-risk primitives (`Button`, form controls, `Card`, `Badge`, `Skeleton`); then unify dialog/table/navigation shells; finally migrate domain components without changing business logic, routing, server/client boundaries, or visual identity.
