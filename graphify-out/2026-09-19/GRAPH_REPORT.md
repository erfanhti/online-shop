# Graph Report - final-project  (2026-08-18)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 889 nodes · 2048 edges · 52 communities (37 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.78)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `859fbe97`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- connectDB
- e2p
- validation.ts
- sp
- EditProductPage.tsx
- profileActions.ts
- walletActions.ts
- compilerOptions
- UserDashboardLayout.tsx
- (home)/layout.tsx
- orderActions.ts
- OrderConfirmationEmail.tsx
- OrderDetailPage.tsx
- OrdersPage.tsx
- payment/verify/route.ts
- Product.ts
- FilteredProductsPage.tsx
- dependencies
- devDependencies
- authAction.ts
- SidebarFiltersSection.tsx
- HomePage.tsx
- passwordResetActions.ts
- ResetPasswordEmail.tsx
- TrackingPage.tsx
- emailActions.ts
- UserOrdersPage.tsx
- homeActions.ts
- package.json
- CancelOrderModal.tsx
- StatsCounterSection.tsx
- next-auth.d.ts
- ForgotPasswordPage.tsx
- QuickCategories.tsx
- types/api.ts
- bcryptjs
- cloudinary
- mongoose
- next-auth
- next.config.ts
- next-themes
- react
- react-dom
- @react-email/components
- react-hot-toast
- react-multi-date-picker
- uuid
- postcss.config.mjs
- proxy.ts

## God Nodes (most connected - your core abstractions)
1. `connectDB()` - 117 edges
2. `e2p()` - 86 edges
3. `sp()` - 60 edges
4. `isAuthError()` - 29 edges
5. `requireAdmin()` - 28 edges
6. `authOptions` - 27 edges
7. `ErrorPage()` - 24 edges
8. `compilerOptions` - 17 edges
9. `InputError()` - 16 edges
10. `isMongoDuplicateError()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `AddProduct()` --calls--> `connectDB()`  [EXTRACTED]
  src/app/panel/products/add/page.tsx → src/utils/connectDB.ts
- `EditCouponModal()` --indirect_call--> `editCoupon()`  [INFERRED]
  src/components/modules/modals/EditCouponModal.tsx → src/actions/couponActions.ts
- `EditShippingMethodModal()` --indirect_call--> `editShippingMethod()`  [INFERRED]
  src/components/modules/modals/EditShippingMethodModal.tsx → src/actions/ShippingMethodActions.ts
- `CategoryPage()` --indirect_call--> `addCategory()`  [INFERRED]
  src/components/templates/adminPanelPages/CategoryPage.tsx → src/actions/categoryActions.ts
- `CouponsPage()` --indirect_call--> `createCoupon()`  [INFERRED]
  src/components/templates/adminPanelPages/CouponsPage.tsx → src/actions/couponActions.ts

## Import Cycles
- None detected.

## Communities (52 total, 15 thin omitted)

### Community 0 - "connectDB"
Cohesion: 0.06
Nodes (56): addToCart(), CartActionResult, decreaseCartItem(), deleteCartItem(), cleanupPendingOrders(), getCoupons(), ReviewStats, SubmitReviewResult (+48 more)

### Community 1 - "e2p"
Cohesion: 0.06
Nodes (53): CouponActionState, submitReview(), ShippingMethodActionState, DeleteButton(), DeleteButtonProps, HighlightText(), HighlightTextProps, InputError() (+45 more)

### Community 2 - "validation.ts"
Cohesion: 0.07
Nodes (57): addCategory(), CategoryFormErrors, deleteCategory(), editCategory(), CouponFormErrors, createCoupon(), deleteCoupon(), editCoupon() (+49 more)

### Community 3 - "sp"
Cohesion: 0.08
Nodes (47): getCouponsForDashboard(), getDateRange(), getGroupFormat(), getOrdersAnalytics(), getOverviewStats(), getProductsAnalytics(), getUsersAnalytics(), requireAdmin() (+39 more)

### Community 4 - "EditProductPage.tsx"
Cohesion: 0.08
Nodes (31): CategoryActionState, ProductActionState, AddProduct(), EditProduct(), serialize(), ImageLink, InputList(), InputListProps (+23 more)

### Community 5 - "profileActions.ts"
Cohesion: 0.10
Nodes (27): addAddress(), AddressActionState, AddressFormErrors, deleteAddress(), getCurrentUserId(), PasswordActionState, PasswordFormErrors, ProfileActionState (+19 more)

### Community 6 - "walletActions.ts"
Cohesion: 0.09
Nodes (30): adminAdjustWallet(), AdminWalletActionState, AdminWalletFormErrors, decreaseWalletBalance(), getCurrentUserId(), getMyWalletTransactions(), getOrCreateWallet(), getUserWallet() (+22 more)

### Community 7 - "compilerOptions"
Cohesion: 0.06
Nodes (30): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+22 more)

### Community 8 - "UserDashboardLayout.tsx"
Cohesion: 0.09
Nodes (19): metadata, dynamic, SignOutButton(), ThemeHandler(), NavItem, navItems, PanelAdminLayout(), PanelAdminLayoutProps (+11 more)

### Community 9 - "(home)/layout.tsx"
Cohesion: 0.09
Nodes (21): dynamic, HomeLayout(), HomeLayoutProps, CartIcon(), UserPanelButton(), UserPanelButtonProps, Footer(), Header() (+13 more)

### Community 10 - "orderActions.ts"
Cohesion: 0.11
Nodes (21): CancelOrderResult, CreateOrderResult, CreateOrderSuccess, CreateOrderValidationError, getOrderById(), getOrders(), GetOrdersParams, PopulatedCart (+13 more)

### Community 11 - "OrderConfirmationEmail.tsx"
Cohesion: 0.09
Nodes (22): button, container, footer, header, heading, hr, label, logoText (+14 more)

### Community 12 - "OrderDetailPage.tsx"
Cohesion: 0.10
Nodes (18): updateOrderStatus(), IStatusHistory, OrderStatusStepper(), OrderStatusStepperProps, StatusStep, STEPS, StepStatus, InfoCardProps (+10 more)

### Community 13 - "OrdersPage.tsx"
Cohesion: 0.12
Nodes (19): IStatusHistory, OrderTimeline(), OrderTimelineProps, StatusStep, STEPS, StepStatus, OrderListItem, OrderPageProps (+11 more)

### Community 14 - "payment/verify/route.ts"
Cohesion: 0.19
Nodes (15): validateCoupon(), sendOrderConfirmationEmail(), applyStockAndCoupon(), createOrder(), increaseWalletBalance(), GET(), redirect(), GET() (+7 more)

### Community 15 - "Product.ts"
Cohesion: 0.16
Nodes (15): ProductCard(), ProductCardProps, ProductListItem(), ProductListItemProps, ProductRow(), ProductRowProps, TrackProductView(), TrackProductViewProps (+7 more)

### Community 16 - "FilteredProductsPage.tsx"
Cohesion: 0.13
Nodes (14): Filter(), serialize(), ActiveFilterChips(), ActiveFilterChipsProps, Category, FILTER_LABELS, FilterKey, FilterLabelFunction (+6 more)

### Community 17 - "dependencies"
Cohesion: 0.12
Nodes (17): axios, lucide-react, next, next-cloudinary, dependencies, axios, lucide-react, next (+9 more)

### Community 18 - "devDependencies"
Cohesion: 0.12
Nodes (17): babel-plugin-react-compiler, cross-env, devDependencies, babel-plugin-react-compiler, cross-env, tailwindcss, @tailwindcss/postcss, @types/node (+9 more)

### Community 19 - "authAction.ts"
Cohesion: 0.14
Nodes (8): AuthFormErrors, SignupActionState, SignupApiResponse, signupHandler(), SignupPage(), api, ApiInstance, signupSchema

### Community 20 - "SidebarFiltersSection.tsx"
Cohesion: 0.15
Nodes (12): PriceFilter(), PriceFilterProps, PriceRange, Category, FilterSection(), FilterSectionProps, FilterAccordion(), FilterAccordionProps (+4 more)

### Community 21 - "HomePage.tsx"
Cohesion: 0.22
Nodes (9): ScrollReveal(), ScrollRevealProps, HeroBanner(), HeroBannerProps, HeroSlide, RecentlyViewedSection(), SectionHeader(), SectionHeaderProps (+1 more)

### Community 22 - "passwordResetActions.ts"
Cohesion: 0.22
Nodes (10): ForgotPasswordActionState, ForgotPasswordFormErrors, resetPassword(), ResetPasswordActionState, ResetPasswordFormErrors, verifyResetToken(), ResetPassword(), ResetPasswordPage() (+2 more)

### Community 23 - "ResetPasswordEmail.tsx"
Cohesion: 0.15
Nodes (12): button, container, footer, header, heading, hr, logoText, main (+4 more)

### Community 24 - "TrackingPage.tsx"
Cohesion: 0.21
Nodes (8): trackOrder(), PAYMENT_STATUS_MAP, PaymentStatus, PaymentStatusBadge(), PaymentStatusBadgeProps, OrderResult(), STATUS_MAP, TrackingPage()

### Community 25 - "emailActions.ts"
Cohesion: 0.24
Nodes (9): EmailResult, OrderEmailData, OrderProductInfo, sendResetPasswordEmail(), ShippingAddressInfo, OrderConfirmationEmail(), ResetPasswordEmail(), FROM_EMAIL (+1 more)

### Community 26 - "UserOrdersPage.tsx"
Cohesion: 0.27
Nodes (8): retryOrderPayment(), OrderDetailPage(), FILTER_OPTIONS, RetryPaymentButton(), STATUS_MAP, UserOrdersPage(), mapValueToLabel(), values

### Community 27 - "homeActions.ts"
Cohesion: 0.39
Nodes (7): getBestSellingProducts(), getDiscountedProducts(), getHomePageData(), getNewestProducts(), serialize(), Home(), HomePage()

### Community 28 - "package.json"
Cohesion: 0.25
Nodes (7): name, private, scripts, build, dev, start, version

### Community 29 - "CancelOrderModal.tsx"
Cohesion: 0.33
Nodes (6): cancelOrder(), adminReasons, CancelOrderModal(), CancelOrderModalProps, CancelReason, customerReasons

### Community 30 - "StatsCounterSection.tsx"
Cohesion: 0.33
Nodes (6): Stat, StatItem(), StatItemProps, STATS, StatsCounterSection(), useCountUp()

### Community 31 - "next-auth.d.ts"
Cohesion: 0.33
Nodes (5): JWT, next-auth, next-auth/jwt, Session, User

### Community 33 - "QuickCategories.tsx"
Cohesion: 0.40
Nodes (4): Category, COLORS, QuickCategories(), QuickCategoriesProps

### Community 34 - "types/api.ts"
Cohesion: 0.50
Nodes (3): ApiErrorResponse, ApiResponse, ApiSuccessResponse

## Knowledge Gaps
- **328 isolated node(s):** `CartActionResult`, `ReviewStats`, `SubmitReviewResult`, `ProductActionState`, `AddToCartButtonProps` (+323 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `connectDB()` connect `connectDB` to `ForgotPasswordPage.tsx`, `e2p`, `validation.ts`, `sp`, `EditProductPage.tsx`, `profileActions.ts`, `walletActions.ts`, `orderActions.ts`, `OrderDetailPage.tsx`, `payment/verify/route.ts`, `FilteredProductsPage.tsx`, `passwordResetActions.ts`, `TrackingPage.tsx`, `UserOrdersPage.tsx`, `homeActions.ts`, `CancelOrderModal.tsx`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Why does `e2p()` connect `e2p` to `connectDB`, `sp`, `EditProductPage.tsx`, `profileActions.ts`, `walletActions.ts`, `orderActions.ts`, `OrderDetailPage.tsx`, `OrdersPage.tsx`, `payment/verify/route.ts`, `Product.ts`, `authAction.ts`, `SidebarFiltersSection.tsx`, `HomePage.tsx`, `TrackingPage.tsx`, `UserOrdersPage.tsx`, `StatsCounterSection.tsx`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Why does `sp()` connect `sp` to `connectDB`, `e2p`, `walletActions.ts`, `(home)/layout.tsx`, `orderActions.ts`, `OrderDetailPage.tsx`, `OrdersPage.tsx`, `payment/verify/route.ts`, `Product.ts`, `FilteredProductsPage.tsx`, `SidebarFiltersSection.tsx`, `HomePage.tsx`, `TrackingPage.tsx`, `UserOrdersPage.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `CartActionResult`, `ReviewStats`, `SubmitReviewResult` to the rest of the system?**
  _328 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `connectDB` be split into smaller, more focused modules?**
  _Cohesion score 0.057971014492753624 - nodes in this community are weakly interconnected._
- **Should `e2p` be split into smaller, more focused modules?**
  _Cohesion score 0.05583308845136644 - nodes in this community are weakly interconnected._
- **Should `validation.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06760316066725197 - nodes in this community are weakly interconnected._