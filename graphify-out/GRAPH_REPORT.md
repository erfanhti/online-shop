# Graph Report - final-project  (2026-09-19)

## Corpus Check
- 222 files · ~83,097 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1234 nodes · 2588 edges · 80 communities (74 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.78)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fcb7756c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- connectDB.ts
- User.ts
- CartPage.tsx
- dependencies
- DashboardPage.tsx
- panel/layout.tsx
- devDependencies
- compilerOptions
- connectDB
- orderActions.ts
- OrderConfirmationEmail.tsx
- EditProductPage.tsx
- e2p
- validation.ts
- next-cache-components-adoption
- Next Shop Database Guide
- PageSkeleton
- RecentlyViewedSection.tsx
- HomeProductDetail.tsx
- Category.ts
- authAction.ts
- ShippingMethodsPage.tsx
- paginationData
- TabSectionsClient.tsx
- SidebarFiltersSection.tsx
- TrackingPage.tsx
- passwordResetActions.ts
- OrderDetailPage.tsx
- نکست شاپ | Next Shop
- UserOrdersPage.tsx
- replaceNumbers.ts
- profileActions.ts
- payment/verify/route.ts
- CheckoutPage.tsx
- cancelOrder.test.ts
- PageSkeletons.tsx
- homeActions.ts
- Order.ts
- zarinpal.ts
- HeaderClient.tsx
- ActiveFilterChips.tsx
- Product.ts
- Next Shop Coding Style
- checkout/page.tsx
- StatsCounterSection.tsx
- OrdersPage.tsx
- (home)/layout.tsx
- ForgotPasswordPage.tsx
- next-auth.d.ts
- Next Shop Architecture
- BUSINESS-RULES.md — Next Shop Business Rules
- HomePage.tsx
- dashboard/layout.tsx
- PublicInfoPage.tsx
- types/api.ts
- failed/page.tsx
- next.config.ts
- postcss.config.mjs
- SigninPage.tsx
- vitest.config.mts
- UserProfilePage.tsx
- app/layout.tsx
- AGENTS.md — Guide for AI Agents (Codex / Claude / Copilot) on the Next Shop Project
- FavoritesListPage.tsx
- filter/page.tsx
- product/[...productId]/page.tsx
- wallet/page.tsx
- UserDashboardLayout.tsx
- ThemeContext.tsx
- Application Surfaces
- ویژگی‌ها
- edit/[...productId]/page.tsx
- products/page.tsx
- AddressCard
- proxy.ts

## God Nodes (most connected - your core abstractions)
1. `connectDB()` - 114 edges
2. `e2p()` - 85 edges
3. `sp()` - 60 edges
4. `isAuthError()` - 29 edges
5. `authOptions` - 28 edges
6. `requireAdmin()` - 28 edges
7. `IProduct` - 27 edges
8. `PageSkeleton()` - 25 edges
9. `ErrorPage()` - 23 edges
10. `paginationData()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `ShippingMethodsPage()` --indirect_call--> `createShippingMethod()`  [INFERRED]
  src/components/templates/adminPanelPages/ShippingMethodsPage.tsx → src/actions/ShippingMethodActions.ts
- `EditShippingMethodModal()` --indirect_call--> `editShippingMethod()`  [INFERRED]
  src/components/modules/modals/EditShippingMethodModal.tsx → src/actions/ShippingMethodActions.ts
- `CategoryPage()` --indirect_call--> `addCategory()`  [INFERRED]
  src/components/templates/adminPanelPages/CategoryPage.tsx → src/actions/categoryActions.ts
- `EditCategoryModal()` --indirect_call--> `editCategory()`  [INFERRED]
  src/components/modules/modals/EditCategoryModal.tsx → src/actions/categoryActions.ts
- `CouponsPage()` --indirect_call--> `createCoupon()`  [INFERRED]
  src/components/templates/adminPanelPages/CouponsPage.tsx → src/actions/couponActions.ts

## Import Cycles
- None detected.

## Communities (80 total, 6 thin omitted)

### Community 0 - "connectDB.ts"
Cohesion: 0.16
Nodes (11): ProductActionState, authOptions, handler, FavoritesPageProps, DashboardContent(), serialize(), walletTransactionSchema, IWishlist (+3 more)

### Community 1 - "User.ts"
Cohesion: 0.17
Nodes (13): AddressActionState, AddressCardProps, AddressFormModal(), AddressFormModalProps, FormFieldProps, initialState, AddressModalState, AddressSection() (+5 more)

### Community 2 - "CartPage.tsx"
Cohesion: 0.21
Nodes (13): addToCart(), CartActionResult, decreaseCartItem(), deleteCartItem(), AddToCartButton(), AddToCartButtonProps, CartPage(), CartPageProps (+5 more)

### Community 3 - "dependencies"
Cohesion: 0.05
Nodes (41): axios, bcryptjs, cloudinary, lucide-react, mongoose, next, next-auth, next-cloudinary (+33 more)

### Community 4 - "DashboardPage.tsx"
Cohesion: 0.06
Nodes (56): CouponsDashboardParams, getCouponsForDashboard(), getDateRange(), getGroupFormat(), getOrdersAnalytics(), getOverviewStats(), getProductsAnalytics(), getUsersAnalytics() (+48 more)

### Community 5 - "panel/layout.tsx"
Cohesion: 0.25
Nodes (5): PanelLayoutProps, NavItem, navItems, PanelAdminLayout(), PanelAdminLayoutProps

### Community 6 - "devDependencies"
Cohesion: 0.06
Nodes (33): babel-plugin-react-compiler, cross-env, mongodb-memory-server, devDependencies, babel-plugin-react-compiler, cross-env, mongodb-memory-server, tailwindcss (+25 more)

### Community 7 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+21 more)

### Community 8 - "connectDB"
Cohesion: 0.06
Nodes (74): addCategory(), CategoryFormErrors, deleteCategory(), editCategory(), CouponFormErrors, createCoupon(), deleteCoupon(), editCoupon() (+66 more)

### Community 9 - "orderActions.ts"
Cohesion: 0.13
Nodes (14): CancelOrderResult, CreateOrderSuccess, CreateOrderValidationError, GetOrdersParams, PopulatedCart, RetryPaymentResult, StockUpdateItem, TrackOrderError (+6 more)

### Community 10 - "OrderConfirmationEmail.tsx"
Cohesion: 0.05
Nodes (45): EmailResult, OrderEmailData, OrderProductInfo, sendResetPasswordEmail(), ShippingAddressInfo, button, container, footer (+37 more)

### Community 11 - "EditProductPage.tsx"
Cohesion: 0.13
Nodes (16): ProductActionState, ImageLink, InputList(), InputListProps, UploadingState, SpecList(), SpecListProps, SpecRow (+8 more)

### Community 12 - "e2p"
Cohesion: 0.11
Nodes (24): ProductsChart(), CartIcon(), StatCard(), StatCardProps, CategoryPage(), OrderDetailPage(), ProductDetailsPage(), ProductDetailsPageProps (+16 more)

### Community 13 - "validation.ts"
Cohesion: 0.08
Nodes (25): AddressInput, AdminWalletInput, CategoryInput, categorySchema, CheckoutInput, CouponInput, couponSchema, EditUserInput (+17 more)

### Community 14 - "next-cache-components-adoption"
Cohesion: 0.06
Nodes (29): dev-only validation sweep, gotchas, the loop, what the build misses, when this shrinks, when to run it, deciding what to do with a blocking read, per-page decisions: removing `instant = false` (+21 more)

### Community 15 - "Next Shop Database Guide"
Cohesion: 0.07
Nodes (27): Adding or Changing a Model, Aggregations, Authentication and authorization, Cart, Cart and Wishlist, Catalog Models, Category, Connection Management (+19 more)

### Community 16 - "PageSkeleton"
Cohesion: 0.17
Nodes (7): DashboardContent(), CartContent(), OrderDetailContent(), AddProductContent(), ProductDetailsContent(), PageSkeleton(), ErrorPage()

### Community 17 - "RecentlyViewedSection.tsx"
Cohesion: 0.29
Nodes (8): RecentlyViewedSection(), SectionHeader(), SectionHeaderProps, TrackProductView(), TrackProductViewProps, addRecentlyViewed(), getRecentlyViewed(), RecentlyViewedProduct

### Community 18 - "HomeProductDetail.tsx"
Cohesion: 0.11
Nodes (17): ShareProductButton(), HomeProduct, HomeProductDetail(), HomeProductDetailProps, ProductReview, RelatedProduct, IImages, ProductImageGallery() (+9 more)

### Community 19 - "Category.ts"
Cohesion: 0.16
Nodes (13): CategoryActionState, InputText(), InputTextProps, InputType, EditCategoryModal(), EditCategoryModalProps, initialState, AddProductPageProps (+5 more)

### Community 20 - "authAction.ts"
Cohesion: 0.14
Nodes (8): AuthFormErrors, SignupActionState, SignupApiResponse, signupHandler(), instant, SignupPage(), api, ApiInstance

### Community 21 - "ShippingMethodsPage.tsx"
Cohesion: 0.25
Nodes (10): ShippingMethodActionState, InputError(), InputErrorProps, EditShippingMethodModal(), EditShippingMethodModalProps, initialState, initialState, ShippingMethodsPageProps (+2 more)

### Community 22 - "paginationData"
Cohesion: 0.12
Nodes (13): AddressContent(), AddressPageProps, FavoritesContent(), CategoryManageContent(), CategoryPageProps, CouponsContent(), CouponsPageProps, OrdersContent() (+5 more)

### Community 23 - "TabSectionsClient.tsx"
Cohesion: 0.20
Nodes (11): ReviewStats, submitReview(), SubmitReviewResult, ProductReview, ProductReviewsSection(), ProductReviewsSectionProps, TabId, TabProduct (+3 more)

### Community 24 - "SidebarFiltersSection.tsx"
Cohesion: 0.16
Nodes (11): PriceFilter(), PriceFilterProps, PriceRange, Category, FilterSection(), FilterSectionProps, FilterAccordion(), FilterAccordionProps (+3 more)

### Community 25 - "TrackingPage.tsx"
Cohesion: 0.16
Nodes (10): TrackOrderResult, TrackOrderSuccess, OrderTimeline(), PAYMENT_STATUS_MAP, PaymentStatus, PaymentStatusBadge(), PaymentStatusBadgeProps, initialState (+2 more)

### Community 26 - "passwordResetActions.ts"
Cohesion: 0.14
Nodes (15): ForgotPasswordFormErrors, resetPassword(), ResetPasswordActionState, ResetPasswordFormErrors, verifyResetToken(), POST(), instant, ResetPassword() (+7 more)

### Community 27 - "OrderDetailPage.tsx"
Cohesion: 0.10
Nodes (17): IStatusHistory, OrderStatusStepper(), OrderStatusStepperProps, StatusStep, STEPS, StepStatus, InfoCardProps, InfoRow() (+9 more)

### Community 28 - "نکست شاپ | Next Shop"
Cohesion: 0.12
Nodes (17): اسکریپت‌ها, تست, تکنولوژی‌ها, راه‌اندازی, ساختار پروژه, فهرست مطالب, متغیرهای محیطی, مجوز (+9 more)

### Community 29 - "UserOrdersPage.tsx"
Cohesion: 0.21
Nodes (10): retryOrderPayment(), FILTER_OPTIONS, OrderStatus, RetryPaymentButton(), RetryPaymentButtonProps, STATUS_MAP, UserOrdersPageProps, IOrder (+2 more)

### Community 30 - "replaceNumbers.ts"
Cohesion: 0.14
Nodes (18): DeleteButton(), DeleteButtonProps, HighlightText(), HighlightTextProps, SearchInput(), StatsCard(), StatsCardProps, ConfirmModal() (+10 more)

### Community 31 - "profileActions.ts"
Cohesion: 0.22
Nodes (16): addAddress(), AddressFormErrors, deleteAddress(), getCurrentUserId(), PasswordFormErrors, ProfileFormErrors, setDefaultAddress(), SimpleActionResult (+8 more)

### Community 32 - "payment/verify/route.ts"
Cohesion: 0.20
Nodes (14): sendOrderConfirmationEmail(), applyStockAndCoupon(), createOrder(), completeWalletChargeTransaction(), GET(), redirect(), GET(), redirect() (+6 more)

### Community 33 - "CheckoutPage.tsx"
Cohesion: 0.22
Nodes (9): CreateOrderResult, CheckoutCart, CheckoutCartItem, CheckoutPageProps, CheckoutUser, Discount, initialState, PaymentMethod (+1 more)

### Community 34 - "cancelOrder.test.ts"
Cohesion: 0.12
Nodes (15): cancelOrder(), decreaseWalletBalance(), increaseWalletBalance(), adminReasons, CancelOrderModal(), CancelOrderModalProps, CancelReason, customerReasons (+7 more)

### Community 35 - "PageSkeletons.tsx"
Cohesion: 0.12
Nodes (5): instant, Order(), OrderPageProps, PageSkeletonProps, PageSkeletonVariant

### Community 36 - "homeActions.ts"
Cohesion: 0.33
Nodes (7): getBestSellingProducts(), getDiscountedProducts(), getHomePageData(), getNewestProducts(), serialize(), HomeContent(), HomePage()

### Community 37 - "Order.ts"
Cohesion: 0.21
Nodes (10): IStatusHistory, OrderTimelineProps, StatusStep, STEPS, StepStatus, OrderPageProps, IOrderProduct, IStatusHistoryEntry (+2 more)

### Community 38 - "zarinpal.ts"
Cohesion: 0.22
Nodes (7): PaymentRequestFailure, PaymentRequestResult, PaymentRequestSuccess, PaymentVerifyFailure, PaymentVerifyResult, PaymentVerifySuccess, ZarinpalResponse

### Community 39 - "HeaderClient.tsx"
Cohesion: 0.17
Nodes (10): UserPanelButton(), UserPanelButtonProps, Header(), HeaderClient(), HeaderClientProps, Category, CategoryDropDownMenu(), HeaderSearch() (+2 more)

### Community 40 - "ActiveFilterChips.tsx"
Cohesion: 0.25
Nodes (7): ActiveFilterChips(), ActiveFilterChipsProps, Category, FILTER_LABELS, FilterKey, FilterLabelFunction, IGNORED_KEYS

### Community 41 - "Product.ts"
Cohesion: 0.13
Nodes (19): MobileFilterSheet(), MobileFilterSheetProps, ProductCard(), ProductCardProps, ProductListItem(), ProductListItemProps, ProductRowProps, SidebarFiltersSection() (+11 more)

### Community 42 - "Next Shop Coding Style"
Cohesion: 0.14
Nodes (14): Data Integrity and Transactions, Forms and Pending UI, Imports, Language and UI Rules, Mongoose and Serialization, Naming and File Organization, Next Shop Coding Style, Numbers, Currency, and Dates (+6 more)

### Community 43 - "checkout/page.tsx"
Cohesion: 0.22
Nodes (7): cleanupPendingOrders(), getMethods(), DashboardContent(), DashboardPageProps, CheckoutContent(), serialize(), ShippingMethodsContent()

### Community 44 - "StatsCounterSection.tsx"
Cohesion: 0.33
Nodes (6): Stat, StatItem(), StatItemProps, STATS, StatsCounterSection(), useCountUp()

### Community 45 - "OrdersPage.tsx"
Cohesion: 0.15
Nodes (13): CouponActionState, EditCouponModal(), EditCouponModalProps, initialState, CouponsPage(), OrderListItem, OrdersPage(), PAYMENT_STATUS_MAP (+5 more)

### Community 46 - "(home)/layout.tsx"
Cohesion: 0.19
Nodes (8): CartShellProps, DynamicCartShell(), HomeLayoutProps, Footer(), CartContextType, CartProvider(), CartProviderProps, getCartCount

### Community 47 - "ForgotPasswordPage.tsx"
Cohesion: 0.38
Nodes (4): ForgotPasswordActionState, requestPasswordReset(), instant, ForgotPasswordPage()

### Community 48 - "next-auth.d.ts"
Cohesion: 0.33
Nodes (5): JWT, next-auth, next-auth/jwt, Session, User

### Community 49 - "Next Shop Architecture"
Cohesion: 0.17
Nodes (12): Adding a Feature, API Routes, App Router and Rendering Boundaries, Authentication and Authorization, Component Organization, Data and Domain Layers, Error Handling and Revalidation, Next Shop Architecture (+4 more)

### Community 50 - "BUSINESS-RULES.md — Next Shop Business Rules"
Cohesion: 0.17
Nodes (12): 10. Product Reviews and Ratings, 11. Data Integrity, 1. Identity and Access, 2. Products, Pricing, and Cart, 3. Checkout and Amount Calculation, 4. Gateway Payments, 5. Wallet Payments, 6. Discount Coupons (+4 more)

### Community 51 - "HomePage.tsx"
Cohesion: 0.18
Nodes (10): ScrollReveal(), ScrollRevealProps, HeroBanner(), HeroBannerProps, HeroSlide, ProductRow(), Category, COLORS (+2 more)

### Community 52 - "dashboard/layout.tsx"
Cohesion: 0.18
Nodes (6): AuthenticatedDashboard(), DashboardLayoutProps, UserDashboardLayout(), LayoutSkeleton(), LayoutSkeletonProps, LayoutSkeletonVariant

### Community 53 - "PublicInfoPage.tsx"
Cohesion: 0.23
Nodes (3): questions, PublicInfoPage(), PublicInfoPageProps

### Community 54 - "types/api.ts"
Cohesion: 0.50
Nodes (3): ApiErrorResponse, ApiResponse, ApiSuccessResponse

### Community 62 - "SigninPage.tsx"
Cohesion: 0.20
Nodes (7): instant, SigninPageProps, SigninActionState, SigninFormErrors, SigninPage(), SigninPageProps, signinSchema

### Community 64 - "UserProfilePage.tsx"
Cohesion: 0.22
Nodes (8): PasswordActionState, ProfileActionState, UsersPageProps, FieldProps, initialPasswordState, initialProfileState, ProfilePageProps, IUser

### Community 65 - "app/layout.tsx"
Cohesion: 0.28
Nodes (5): metadata, Providers(), ProvidersProps, ThemeProvider(), vazir

### Community 66 - "AGENTS.md — Guide for AI Agents (Codex / Claude / Copilot) on the Next Shop Project"
Cohesion: 0.25
Nodes (7): AGENTS.md — Guide for AI Agents (Codex / Claude / Copilot) on the Next Shop Project, Before Every Pull/Commit, Documentation Map, Non-negotiable Rules, Project Overview, Tech Stack (fixed — do not suggest alternatives), Useful Commands

### Community 67 - "FavoritesListPage.tsx"
Cohesion: 0.32
Nodes (6): toggleWishlist(), AddToWishlistButton(), AddToWishlistButtonProps, FavoriteProduct, FavoritesListPage(), FavoritesListPageProps

### Community 68 - "filter/page.tsx"
Cohesion: 0.29
Nodes (6): FilterContent(), FilterPageProps, FilterQuery, FilterSearchParams, serialize(), FilteredProductsPage()

### Community 69 - "product/[...productId]/page.tsx"
Cohesion: 0.29
Nodes (5): ProductDetailsContent(), ProductDetailsPageProps, serialize(), cartSchema, ICartItem

### Community 70 - "wallet/page.tsx"
Cohesion: 0.33
Nodes (4): serialize(), Wallet_PageContent(), IWallet, walletSchema

### Community 71 - "UserDashboardLayout.tsx"
Cohesion: 0.33
Nodes (5): SignOutButton(), DashboardUser, NavItem, navItems, UserDashboardLayoutProps

### Community 72 - "ThemeContext.tsx"
Cohesion: 0.33
Nodes (4): ThemeHandler(), ThemeContext, ThemeContextType, ThemeProps

### Community 74 - "Application Surfaces"
Cohesion: 0.40
Nodes (5): Admin panel: `src/app/panel`, Application Surfaces, Authentication: `src/app/(auth)`, Customer dashboard: `src/app/dashboard`, Storefront: `src/app/(home)`

### Community 75 - "ویژگی‌ها"
Cohesion: 0.40
Nodes (5): داشبورد مشتری, فروشگاه عمومی, قابلیت‌های فنی, ویژگی‌ها, پنل مدیریت

### Community 76 - "edit/[...productId]/page.tsx"
Cohesion: 0.50
Nodes (3): EditProductContent(), serialize(), EditProductPage()

### Community 77 - "products/page.tsx"
Cohesion: 0.50
Nodes (3): ProductsContent(), ProductsQuery, serialize()

## Knowledge Gaps
- **529 isolated node(s):** `nextConfig`, `name`, `version`, `private`, `dev` (+524 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `e2p()` connect `e2p` to `CartPage.tsx`, `DashboardPage.tsx`, `connectDB`, `EditProductPage.tsx`, `RecentlyViewedSection.tsx`, `HomeProductDetail.tsx`, `authAction.ts`, `ShippingMethodsPage.tsx`, `TabSectionsClient.tsx`, `SidebarFiltersSection.tsx`, `TrackingPage.tsx`, `OrderDetailPage.tsx`, `UserOrdersPage.tsx`, `replaceNumbers.ts`, `profileActions.ts`, `CheckoutPage.tsx`, `Order.ts`, `Product.ts`, `StatsCounterSection.tsx`, `OrdersPage.tsx`, `SigninPage.tsx`, `UserProfilePage.tsx`, `AddressCard`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Why does `connectDB()` connect `connectDB` to `connectDB.ts`, `CartPage.tsx`, `DashboardPage.tsx`, `orderActions.ts`, `PageSkeleton`, `paginationData`, `TabSectionsClient.tsx`, `passwordResetActions.ts`, `UserOrdersPage.tsx`, `profileActions.ts`, `payment/verify/route.ts`, `cancelOrder.test.ts`, `homeActions.ts`, `checkout/page.tsx`, `ForgotPasswordPage.tsx`, `dashboard/layout.tsx`, `FavoritesListPage.tsx`, `filter/page.tsx`, `product/[...productId]/page.tsx`, `wallet/page.tsx`, `edit/[...productId]/page.tsx`, `products/page.tsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Why does `sp()` connect `e2p` to `CheckoutPage.tsx`, `CartPage.tsx`, `FavoritesListPage.tsx`, `DashboardPage.tsx`, `HeaderClient.tsx`, `ActiveFilterChips.tsx`, `Product.ts`, `connectDB`, `OrdersPage.tsx`, `RecentlyViewedSection.tsx`, `HomeProductDetail.tsx`, `HomePage.tsx`, `ShippingMethodsPage.tsx`, `SidebarFiltersSection.tsx`, `TrackingPage.tsx`, `OrderDetailPage.tsx`, `UserOrdersPage.tsx`, `replaceNumbers.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `nextConfig`, `name`, `version` to the rest of the system?**
  _529 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
- **Should `DashboardPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05974124809741248 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._