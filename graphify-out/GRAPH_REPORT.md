# Graph Report - final-project  (2026-10-10)

## Corpus Check
- 249 files · ~94,211 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .ttf 5, .woff2 5, (none) 1)

## Summary
- 1274 nodes · 3665 edges · 75 communities (71 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- recharts dashboardActions ts completeTimeSeries
- ref crypto passwordResetActions ts
- homeActions ts getBestSellingProducts getDiscountedProducts
- categoryActions ts addCategoryInternal CategoryFormErrors
- uuid addProduct editProduct
- validateCoupon orderActions ts applyStockAndCoupon
- submitReview ShareProductButton tsx ShareProductButton
- walletActions ts AdminWalletFormErrors getCurrentUserId
- validation ts AddressInput AdminWalletInput
- addCategory CategoryActionState editCategory
- react hot toast cartActions
- closeTicket getTicketForUser sendTicketMessage
- OrderConfirmationEmail tsx button container
- zod productActions ts deleteProduct
- address page tsx Address
- orders orderId page tsx
- next config ts nextConfig
- dependencies axios bcryptjs
- next auth cleanupPendingOrders ts
- adminAdjustWallet AdminWalletActionState ForgotPassword
- mongoose wishlistActions ts ProductActionState
- ref node path ref
- products page tsx Products
- tsconfig json compilerOptions allowJs
- package json name overrides
- ref node crypto ticketActions
- ref react date object
- ActiveFilterChips tsx ActiveFilterChips ActiveFilterChipsProps
- ProductCard tsx ProductCard ProductCardProps
- cleanupPendingOrders getMethods Dashboard
- SignOutButton tsx SignOutButton ThemeHandler
- rc slider react error
- retryOrderPayment CancelOrderModal tsx adminReasons
- profile page tsx Dashboard
- next themes src app
- react email components ResetPasswordEmail
- TrackOrderResult TrackOrderSuccess tracking page
- createShippingMethod editShippingMethod ShippingMethodActionState
- getAdminTickets getAdminUsers getSessionUser
- notificationActions ts getNotifications getUserId
- completeWalletChargeTransaction wallet verify route
- users page tsx Users
- Project Agent Instructions Development
- lucide react about page
- AuthenticatedDashboard DashboardLayout panel layout
- panel orders page tsx
- Notification ts INotification notificationSchema
- devDependencies babel plugin react
- resend emailActions ts EmailResult
- authAction ts AuthFormErrors SignupActionState
- categories route ts CategoryNode
- signin page tsx instant
- DashboardStatCard tsx StatCard StatCardProps
- FilterAccordion tsx FilterAccordion FilterAccordionProps
- react dom editUser UserActionState
- home layout tsx CartShell
- CategoryCombobox tsx CategoryCombobox CategoryComboboxItem
- OrderTimeline tsx IStatusHistory OrderTimelineProps
- CreateOrderResult CheckoutPage tsx CheckoutCart
- UserDashboardPage tsx DashboardOrder DashboardUser
- axios lib api ts
- dashboard page tsx Dashboard
- Application Architecture Business Rules
- OrderStatusStepper tsx IStatusHistory OrderStatusStepper
- Ticket ts ITicket ITicketHistoryEntry
- scripts build dev
- verifyResetToken token page tsx
- next auth d ts
- favorites page tsx Favorites
- toggleWishlist AddToWishlistButton tsx AddToWishlistButton
- types api ts ApiErrorResponse
- failed page tsx PaymentFailed
- TicketMessage ts ITicketMessage ticketMessageSchema
- postcss config mjs config
- OrderEmailData OrderConfirmationEmailProps

## God Nodes (most connected - your core abstractions)
1. `connectDB()` - 129 edges
2. `next` - 121 edges
3. `react` - 114 edges
4. `e2p()` - 92 edges
5. `lucide-react` - 88 edges
6. `PageSkeleton()` - 66 edges
7. `sp()` - 62 edges
8. `ErrorPage()` - 55 edges
9. `next-auth` - 42 edges
10. `useActionToast()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Apartment Property Image` --conceptually_related_to--> `Storefront Dashboard Admin Surfaces`  [INFERRED]
  public/images/apartment.png → README.md
- `Field Property Image` --conceptually_related_to--> `Storefront Dashboard Admin Surfaces`  [INFERRED]
  public/images/field.png → README.md
- `Store Property Image` --conceptually_related_to--> `Storefront Dashboard Admin Surfaces`  [INFERRED]
  public/images/store.png → README.md
- `Villa Property Image` --conceptually_related_to--> `Storefront Dashboard Admin Surfaces`  [INFERRED]
  public/images/villa.png → README.md
- `TrackingPage()` --indirect_call--> `trackOrder()`  [INFERRED]
  src/components/templates/mainPages/TrackingPage.tsx → src/actions/orderActions.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Application Architecture and Data Integrity** — docs_architecture, docs_database, docs_business_rules, server_components_server_actions, mongodb_mongoose_data_model, payment_stock_coupon_consistency [EXTRACTED 1.00]
- **Cache Components Adoption Workflow** — agents_skills_next_cache_components_adoption_skill, agents_skills_next_cache_components_adoption_references_dev_only_validations, agents_skills_next_cache_components_adoption_references_per_page_decisions, cache_components, suspense_streaming [EXTRACTED 1.00]

## Communities (75 total, 4 thin omitted)

### Community 0 - "recharts dashboardActions ts completeTimeSeries"
Cohesion: 0.07
Nodes (65): recharts, completeTimeSeries(), CouponsDashboardParams, getCouponsForDashboard(), getDateRange(), getExpectedLabels(), getGroupFormat(), getOrdersAnalytics() (+57 more)

### Community 1 - "ref crypto passwordResetActions ts"
Cohesion: 0.06
Nodes (47): ForgotPasswordActionState, ForgotPasswordFormErrors, requestPasswordReset(), requestPasswordResetInternal(), resetPassword(), ResetPasswordActionState, ResetPasswordFormErrors, resetPasswordInternal() (+39 more)

### Community 2 - "homeActions ts getBestSellingProducts getDiscountedProducts"
Cohesion: 0.09
Nodes (31): getBestSellingProducts(), getDiscountedProducts(), getHomePageData(), getNewestProducts(), serialize(), Home(), HomeContent(), ScrollReveal() (+23 more)

### Community 3 - "categoryActions ts addCategoryInternal CategoryFormErrors"
Cohesion: 0.16
Nodes (30): addCategoryInternal(), CategoryFormErrors, deleteCategory(), editCategoryInternal(), CouponFormErrors, createCouponInternal(), deleteCoupon(), editCouponInternal() (+22 more)

### Community 4 - "uuid addProduct editProduct"
Cohesion: 0.11
Nodes (26): uuid, addProduct(), editProduct(), ProductActionState, AddProduct(), AddProductContent(), EditProduct(), EditProductContent() (+18 more)

### Community 5 - "validateCoupon orderActions ts applyStockAndCoupon"
Cohesion: 0.11
Nodes (27): validateCoupon(), applyStockAndCoupon(), cancelOrder(), CancelOrderResult, createOrder(), createOrderInternal(), CreateOrderSuccess, CreateOrderValidationError (+19 more)

### Community 6 - "submitReview ShareProductButton tsx ShareProductButton"
Cohesion: 0.12
Nodes (25): submitReview(), ShareProductButton(), HomeProduct, HomeProductDetail(), HomeProductDetailProps, ProductReview, RelatedProduct, IImages (+17 more)

### Community 7 - "walletActions ts AdminWalletFormErrors getCurrentUserId"
Cohesion: 0.10
Nodes (26): AdminWalletFormErrors, getCurrentUserId(), getMyWalletTransactions(), getOrCreateWallet(), GetUserWalletResult, requestWalletCharge(), requestWalletChargeInternal(), serialize() (+18 more)

### Community 8 - "validation ts AddressInput AdminWalletInput"
Cohesion: 0.07
Nodes (27): AddressInput, AdminWalletInput, adminWalletSchema, CategoryInput, CheckoutInput, CouponInput, couponSchema, EditUserInput (+19 more)

### Community 9 - "addCategory CategoryActionState editCategory"
Cohesion: 0.15
Nodes (22): addCategory(), CategoryActionState, editCategory(), CategoryManage(), CategoryManageContent(), EditCategoryModal(), EditCategoryModalProps, initialState (+14 more)

### Community 10 - "react hot toast cartActions"
Cohesion: 0.16
Nodes (17): react-hot-toast, addToCart(), CartActionResult, decreaseCartItem(), deleteCartItem(), AddToCartButton(), AddToCartButtonProps, CartPage() (+9 more)

### Community 11 - "closeTicket getTicketForUser sendTicketMessage"
Cohesion: 0.16
Nodes (20): closeTicket(), getTicketForUser(), sendTicketMessage(), updateTicketAdmin(), UserTicketDetailPage(), UserTicketDetailPageContent(), UserTicketDetailPageProps, AdminTicketDetailPage() (+12 more)

### Community 12 - "OrderConfirmationEmail tsx button container"
Cohesion: 0.09
Nodes (22): button, container, footer, header, heading, hr, label, logoText (+14 more)

### Community 13 - "zod productActions ts deleteProduct"
Cohesion: 0.16
Nodes (15): zod, deleteProduct(), ProductFormErrors, deleteAddress(), deleteShippingMethod(), ShippingMethodFormErrors, deleteUser(), editUserInternal() (+7 more)

### Community 14 - "address page tsx Address"
Cohesion: 0.15
Nodes (18): Address(), AddressContent(), AddressPageProps, CategoryNode, Filter(), FilterContent(), FilterPageProps, FilterQuery (+10 more)

### Community 15 - "orders orderId page tsx"
Cohesion: 0.13
Nodes (19): OrderDetail(), OrderDetailContent(), InfoCard(), InfoCardProps, InfoRow(), InfoRowProps, OrderDetail, OrderDetailPage() (+11 more)

### Community 16 - "next config ts nextConfig"
Cohesion: 0.14
Nodes (12): nextConfig, next, CartIcon(), UserPanelButton(), UserPanelButtonProps, HeaderClient(), HeaderClientProps, Category (+4 more)

### Community 17 - "dependencies axios bcryptjs"
Cohesion: 0.10
Nodes (21): dependencies, axios, bcryptjs, cloudinary, lucide-react, mongoose, next, next-auth (+13 more)

### Community 18 - "next auth cleanupPendingOrders ts"
Cohesion: 0.18
Nodes (11): next-auth, ReviewStats, SubmitReviewResult, authOptions, handler, GET(), instant, DashboardLayoutProps (+3 more)

### Community 19 - "adminAdjustWallet AdminWalletActionState ForgotPassword"
Cohesion: 0.18
Nodes (16): adminAdjustWallet(), AdminWalletActionState, ForgotPassword(), InputError(), InputErrorProps, EditUserWalletModal(), EditUserWalletModalProps, initialState (+8 more)

### Community 20 - "mongoose wishlistActions ts ProductActionState"
Cohesion: 0.16
Nodes (13): mongoose, ProductActionState, ProductDetailsContent(), ProductDetailsPage(), ProductDetailsPageProps, serialize(), cartSchema, ICartItem (+5 more)

### Community 21 - "ref node path ref"
Cohesion: 0.11
Nodes (13): vitest, instant, Order(), OrderContent(), OrderPageProps, couponModel, productModel, couponModel (+5 more)

### Community 22 - "products page tsx Products"
Cohesion: 0.16
Nodes (15): Products(), ProductsContent(), ProductsQuery, serialize(), DeleteButton(), DeleteButtonProps, HighlightText(), HighlightTextProps (+7 more)

### Community 23 - "tsconfig json compilerOptions allowJs"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 24 - "package json name overrides"
Cohesion: 0.11
Nodes (18): name, overrides, private, version, babel-plugin-react-compiler, bcryptjs, cloudinary, cross-env (+10 more)

### Community 25 - "ref node crypto ticketActions"
Cohesion: 0.18
Nodes (14): adminTicketUpdateSchema, createActionId(), createTicket(), createTicketNumber(), getUserTickets(), messageSchema, notifyAdmins(), TicketActionState (+6 more)

### Community 26 - "ref react date object"
Cohesion: 0.20
Nodes (14): react-multi-date-picker, CouponActionState, createCoupon(), editCoupon(), EditCouponModal(), EditCouponModalProps, initialState, CouponsPage() (+6 more)

### Community 27 - "ActiveFilterChips tsx ActiveFilterChips ActiveFilterChipsProps"
Cohesion: 0.15
Nodes (14): ActiveFilterChips(), ActiveFilterChipsProps, Category, FILTER_LABELS, FilterKey, FilterLabelFunction, IGNORED_KEYS, MobileFilterSheet() (+6 more)

### Community 28 - "ProductCard tsx ProductCard ProductCardProps"
Cohesion: 0.18
Nodes (13): ProductCard(), ProductCardProps, ProductListItemProps, ProductRow(), ProductRowProps, ProductSpecsTableProps, RelatedProduct, RelatedProductsProps (+5 more)

### Community 29 - "cleanupPendingOrders getMethods Dashboard"
Cohesion: 0.24
Nodes (13): cleanupPendingOrders(), getMethods(), Dashboard(), DashboardContent(), Cart_Page(), CartContent(), Checkout(), CheckoutContent() (+5 more)

### Community 30 - "SignOutButton tsx SignOutButton ThemeHandler"
Cohesion: 0.22
Nodes (12): SignOutButton(), ThemeHandler(), NavItem, navItems, PanelAdminLayout(), PanelAdminLayoutProps, DashboardUser, NavItem (+4 more)

### Community 31 - "rc slider react error"
Cohesion: 0.15
Nodes (9): rc-slider, react, GlobalError(), PriceFilter(), PriceFilterProps, PriceRange, Category, FilterSection() (+1 more)

### Community 32 - "retryOrderPayment CancelOrderModal tsx adminReasons"
Cohesion: 0.17
Nodes (14): retryOrderPayment(), adminReasons, CancelOrderModal(), CancelOrderModalProps, CancelReason, customerReasons, FILTER_OPTIONS, OrderStatus (+6 more)

### Community 33 - "profile page tsx Dashboard"
Cohesion: 0.33
Nodes (14): Dashboard(), DashboardContent(), Block(), CartSkeleton(), DashboardSkeleton(), DetailSkeleton(), FormSkeleton(), HomeSkeleton() (+6 more)

### Community 34 - "next themes src app"
Cohesion: 0.19
Nodes (10): next-themes, metadata, RootLayout(), Providers(), ProvidersProps, ThemeContextBridge(), ThemeContextType, ThemeProps (+2 more)

### Community 35 - "react email components ResetPasswordEmail"
Cohesion: 0.13
Nodes (14): @react-email/components, button, container, footer, header, heading, hr, logoText (+6 more)

### Community 36 - "TrackOrderResult TrackOrderSuccess tracking page"
Cohesion: 0.19
Nodes (12): TrackOrderResult, TrackOrderSuccess, Tracking(), OrderTimeline(), PAYMENT_STATUS_MAP, PaymentStatus, PaymentStatusBadge(), PaymentStatusBadgeProps (+4 more)

### Community 37 - "createShippingMethod editShippingMethod ShippingMethodActionState"
Cohesion: 0.24
Nodes (12): createShippingMethod(), editShippingMethod(), ShippingMethodActionState, ConfirmModal(), EditShippingMethodModal(), EditShippingMethodModalProps, initialState, initialState (+4 more)

### Community 38 - "getAdminTickets getAdminUsers getSessionUser"
Cohesion: 0.21
Nodes (12): getAdminTickets(), getAdminUsers(), getSessionUser(), serialize(), AdminTicketsPage(), AdminTicketsPageContent(), AdminTicketsPageProps, statusLabels (+4 more)

### Community 39 - "notificationActions ts getNotifications getUserId"
Cohesion: 0.32
Nodes (11): getNotifications(), getUserId(), markAllNotificationsRead(), markNotificationRead(), serialize(), NotificationsPage(), NotificationsPageContent(), NotificationList() (+3 more)

### Community 40 - "completeWalletChargeTransaction wallet verify route"
Cohesion: 0.19
Nodes (11): completeWalletChargeTransaction(), GET(), redirect(), PaymentRequestFailure, PaymentRequestResult, PaymentRequestSuccess, PaymentVerifyFailure, PaymentVerifyResult (+3 more)

### Community 41 - "users page tsx Users"
Cohesion: 0.23
Nodes (11): Users(), UsersContent(), UsersPageProps, UsersQuery, UsersSearchParams, SearchInput(), SearchInputProps, UsersPage() (+3 more)

### Community 42 - "Project Agent Instructions Development"
Cohesion: 0.17
Nodes (11): Project Agent Instructions, Development-Only Validations, Per-Page Cache Decisions, Cache Components Adoption, Cache Components, Storefront Dashboard Admin Surfaces, Apartment Property Image, Field Property Image (+3 more)

### Community 43 - "lucide react about page"
Cohesion: 0.31
Nodes (8): lucide-react, AboutPage(), ContactPage(), FaqPage(), questions, ServicesPage(), PublicInfoPage(), PublicInfoPageProps

### Community 44 - "AuthenticatedDashboard DashboardLayout panel layout"
Cohesion: 0.24
Nodes (11): AuthenticatedDashboard(), DashboardLayout(), PanelLayout(), PanelLayoutProps, PanelLayoutWithSuspense(), LayoutSkeleton(), LayoutSkeletonProps, LayoutSkeletonVariant (+3 more)

### Community 45 - "panel orders page tsx"
Cohesion: 0.19
Nodes (11): Orders(), OrdersContent(), OrdersPageProps, OrderListItem, OrderPageProps, OrdersPage(), PAYMENT_STATUS_MAP, PaymentStatus (+3 more)

### Community 46 - "Notification ts INotification notificationSchema"
Cohesion: 0.21
Nodes (10): INotification, notificationSchema, NotificationType, createNotification(), CreateNotificationInput, globalForNotificationBus, Listener, NotificationBus (+2 more)

### Community 47 - "devDependencies babel plugin react"
Cohesion: 0.17
Nodes (12): devDependencies, babel-plugin-react-compiler, cross-env, mongodb-memory-server, tailwindcss, @tailwindcss/postcss, @types/node, @types/react (+4 more)

### Community 48 - "resend emailActions ts EmailResult"
Cohesion: 0.23
Nodes (10): resend, EmailResult, OrderProductInfo, sendOrderConfirmationEmail(), sendResetPasswordEmail(), ShippingAddressInfo, OrderConfirmationEmail(), ResetPasswordEmail() (+2 more)

### Community 49 - "authAction ts AuthFormErrors SignupActionState"
Cohesion: 0.24
Nodes (9): AuthFormErrors, SignupActionState, SignupApiResponse, signupHandler(), signupHandlerInternal(), instant, Signup(), SignupPage() (+1 more)

### Community 50 - "categories route ts CategoryNode"
Cohesion: 0.24
Nodes (8): CategoryNode, GET(), getCategories(), ProductDetails(), ProductDetailsContent(), ProductDetailsPage(), ProductDetailsPageProps, categorySchema

### Community 51 - "signin page tsx instant"
Cohesion: 0.20
Nodes (9): instant, Signin(), SigninPageProps, SigninActionState, SigninFormErrors, SigninPage(), SigninPageProps, ThemeContext (+1 more)

### Community 52 - "DashboardStatCard tsx StatCard StatCardProps"
Cohesion: 0.20
Nodes (8): StatCard(), StatCardProps, Pagination(), PaginationProps, TPages, FavoriteProduct, FavoritesListPageProps, Numeric

### Community 53 - "FilterAccordion tsx FilterAccordion FilterAccordionProps"
Cohesion: 0.23
Nodes (10): FilterAccordion(), FilterAccordionProps, buildCategoryTree(), Category, CategoryFilterTree(), CategoryFilterTreeProps, CategoryTreeNode, FilterCounts (+2 more)

### Community 54 - "react dom editUser UserActionState"
Cohesion: 0.22
Nodes (9): react-dom, editUser(), UserActionState, ConfirmModalProps, EditUserModal(), EditUserModalProps, initialState, actionConfig (+1 more)

### Community 55 - "home layout tsx CartShell"
Cohesion: 0.33
Nodes (9): CartShell(), CartShellProps, DynamicCartShell(), HomeLayout(), HomeLayoutProps, Footer(), Header(), CartProvider() (+1 more)

### Community 56 - "CategoryCombobox tsx CategoryCombobox CategoryComboboxItem"
Cohesion: 0.27
Nodes (9): CategoryCombobox(), CategoryComboboxItem, CategoryComboboxProps, CategoryOption, flattenCategories(), getHierarchicalCategories(), InputText(), InputTextProps (+1 more)

### Community 57 - "OrderTimeline tsx IStatusHistory OrderTimelineProps"
Cohesion: 0.24
Nodes (9): IStatusHistory, OrderTimelineProps, StatusStep, STEPS, StepStatus, IOrderProduct, IStatusHistoryEntry, orderSchema (+1 more)

### Community 58 - "CreateOrderResult CheckoutPage tsx CheckoutCart"
Cohesion: 0.22
Nodes (9): CreateOrderResult, CheckoutCart, CheckoutCartItem, CheckoutPageProps, CheckoutUser, Discount, initialState, PaymentMethod (+1 more)

### Community 59 - "UserDashboardPage tsx DashboardOrder DashboardUser"
Cohesion: 0.25
Nodes (8): DashboardOrder, DashboardUser, OrderStatus, StatCard(), StatCardProps, STATUS_MAP, UserDashboardPage(), UserDashboardPageProps

### Community 60 - "axios lib api ts"
Cohesion: 0.25
Nodes (3): axios, api, ApiInstance

### Community 61 - "dashboard page tsx Dashboard"
Cohesion: 0.32
Nodes (6): Dashboard(), DashboardContent(), serialize(), addressSchema, UserGender, userSchema

### Community 62 - "Application Architecture Business Rules"
Cohesion: 0.29
Nodes (6): Application Architecture, Business Rules, Coding Style, Database Guide, MongoDB Mongoose Data Model, Server Components and Server Actions

### Community 63 - "OrderStatusStepper tsx IStatusHistory OrderStatusStepper"
Cohesion: 0.29
Nodes (6): IStatusHistory, OrderStatusStepper(), OrderStatusStepperProps, StatusStep, STEPS, StepStatus

### Community 64 - "Ticket ts ITicket ITicketHistoryEntry"
Cohesion: 0.29
Nodes (6): ITicket, ITicketHistoryEntry, TicketHistoryAction, TicketPriority, ticketSchema, TicketStatus

### Community 65 - "scripts build dev"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, test:watch

### Community 66 - "verifyResetToken token page tsx"
Cohesion: 0.47
Nodes (5): verifyResetToken(), instant, ResetPassword(), ResetPasswordRoute(), ResetPasswordRouteProps

### Community 67 - "next auth d ts"
Cohesion: 0.33
Nodes (5): JWT, next-auth, next-auth/jwt, Session, User

### Community 68 - "favorites page tsx Favorites"
Cohesion: 0.60
Nodes (4): Favorites(), FavoritesContent(), FavoritesPageProps, FavoritesListPage()

### Community 69 - "toggleWishlist AddToWishlistButton tsx AddToWishlistButton"
Cohesion: 0.67
Nodes (3): toggleWishlist(), AddToWishlistButton(), AddToWishlistButtonProps

### Community 70 - "types api ts ApiErrorResponse"
Cohesion: 0.50
Nodes (3): ApiErrorResponse, ApiResponse, ApiSuccessResponse

## Knowledge Gaps
- **21 isolated node(s):** `cloudinary`, `next-cloudinary`, `react-is`, `@tailwindcss/postcss`, `@types/node` (+16 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 491 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next config ts nextConfig` to `recharts dashboardActions ts completeTimeSeries`, `ref crypto passwordResetActions ts`, `homeActions ts getBestSellingProducts getDiscountedProducts`, `categoryActions ts addCategoryInternal CategoryFormErrors`, `uuid addProduct editProduct`, `validateCoupon orderActions ts applyStockAndCoupon`, `submitReview ShareProductButton tsx ShareProductButton`, `walletActions ts AdminWalletFormErrors getCurrentUserId`, `addCategory CategoryActionState editCategory`, `react hot toast cartActions`, `closeTicket getTicketForUser sendTicketMessage`, `zod productActions ts deleteProduct`, `address page tsx Address`, `orders orderId page tsx`, `next auth cleanupPendingOrders ts`, `adminAdjustWallet AdminWalletActionState ForgotPassword`, `mongoose wishlistActions ts ProductActionState`, `ref node path ref`, `products page tsx Products`, `package json name overrides`, `ref node crypto ticketActions`, `ref react date object`, `ActiveFilterChips tsx ActiveFilterChips ActiveFilterChipsProps`, `ProductCard tsx ProductCard ProductCardProps`, `cleanupPendingOrders getMethods Dashboard`, `SignOutButton tsx SignOutButton ThemeHandler`, `rc slider react error`, `retryOrderPayment CancelOrderModal tsx adminReasons`, `profile page tsx Dashboard`, `next themes src app`, `TrackOrderResult TrackOrderSuccess tracking page`, `createShippingMethod editShippingMethod ShippingMethodActionState`, `getAdminTickets getAdminUsers getSessionUser`, `notificationActions ts getNotifications getUserId`, `completeWalletChargeTransaction wallet verify route`, `users page tsx Users`, `AuthenticatedDashboard DashboardLayout panel layout`, `panel orders page tsx`, `authAction ts AuthFormErrors SignupActionState`, `categories route ts CategoryNode`, `signin page tsx instant`, `DashboardStatCard tsx StatCard StatCardProps`, `FilterAccordion tsx FilterAccordion FilterAccordionProps`, `react dom editUser UserActionState`, `home layout tsx CartShell`, `CreateOrderResult CheckoutPage tsx CheckoutCart`, `UserDashboardPage tsx DashboardOrder DashboardUser`, `dashboard page tsx Dashboard`, `verifyResetToken token page tsx`, `favorites page tsx Favorites`, `failed page tsx PaymentFailed`?**
  _High betweenness centrality (0.194) - this node is a cross-community bridge._
- **What connects `cloudinary`, `next-cloudinary`, `react-is` to the rest of the system?**
  _21 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `recharts dashboardActions ts completeTimeSeries` be split into smaller, more focused modules?**
  _Cohesion score 0.06848425835767608 - nodes in this community are weakly interconnected._
- **Why does `react` connect `rc slider react error` to `recharts dashboardActions ts completeTimeSeries`, `ref crypto passwordResetActions ts`, `homeActions ts getBestSellingProducts getDiscountedProducts`, `uuid addProduct editProduct`, `submitReview ShareProductButton tsx ShareProductButton`, `walletActions ts AdminWalletFormErrors getCurrentUserId`, `addCategory CategoryActionState editCategory`, `react hot toast cartActions`, `closeTicket getTicketForUser sendTicketMessage`, `address page tsx Address`, `orders orderId page tsx`, `next config ts nextConfig`, `next auth cleanupPendingOrders ts`, `adminAdjustWallet AdminWalletActionState ForgotPassword`, `mongoose wishlistActions ts ProductActionState`, `ref node path ref`, `products page tsx Products`, `package json name overrides`, `ref node crypto ticketActions`, `ref react date object`, `ActiveFilterChips tsx ActiveFilterChips ActiveFilterChipsProps`, `cleanupPendingOrders getMethods Dashboard`, `SignOutButton tsx SignOutButton ThemeHandler`, `retryOrderPayment CancelOrderModal tsx adminReasons`, `profile page tsx Dashboard`, `next themes src app`, `TrackOrderResult TrackOrderSuccess tracking page`, `createShippingMethod editShippingMethod ShippingMethodActionState`, `getAdminTickets getAdminUsers getSessionUser`, `notificationActions ts getNotifications getUserId`, `users page tsx Users`, `lucide react about page`, `AuthenticatedDashboard DashboardLayout panel layout`, `panel orders page tsx`, `authAction ts AuthFormErrors SignupActionState`, `categories route ts CategoryNode`, `signin page tsx instant`, `DashboardStatCard tsx StatCard StatCardProps`, `FilterAccordion tsx FilterAccordion FilterAccordionProps`, `react dom editUser UserActionState`, `home layout tsx CartShell`, `CategoryCombobox tsx CategoryCombobox CategoryComboboxItem`, `CreateOrderResult CheckoutPage tsx CheckoutCart`, `dashboard page tsx Dashboard`, `OrderStatusStepper tsx IStatusHistory OrderStatusStepper`, `verifyResetToken token page tsx`, `favorites page tsx Favorites`, `toggleWishlist AddToWishlistButton tsx AddToWishlistButton`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Should `ref crypto passwordResetActions ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06453634085213032 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide react about page` to `recharts dashboardActions ts completeTimeSeries`, `ref crypto passwordResetActions ts`, `homeActions ts getBestSellingProducts getDiscountedProducts`, `uuid addProduct editProduct`, `submitReview ShareProductButton tsx ShareProductButton`, `walletActions ts AdminWalletFormErrors getCurrentUserId`, `addCategory CategoryActionState editCategory`, `react hot toast cartActions`, `closeTicket getTicketForUser sendTicketMessage`, `orders orderId page tsx`, `next config ts nextConfig`, `adminAdjustWallet AdminWalletActionState ForgotPassword`, `products page tsx Products`, `package json name overrides`, `ref node crypto ticketActions`, `ref react date object`, `ActiveFilterChips tsx ActiveFilterChips ActiveFilterChipsProps`, `ProductCard tsx ProductCard ProductCardProps`, `SignOutButton tsx SignOutButton ThemeHandler`, `rc slider react error`, `retryOrderPayment CancelOrderModal tsx adminReasons`, `TrackOrderResult TrackOrderSuccess tracking page`, `createShippingMethod editShippingMethod ShippingMethodActionState`, `getAdminTickets getAdminUsers getSessionUser`, `notificationActions ts getNotifications getUserId`, `users page tsx Users`, `panel orders page tsx`, `DashboardStatCard tsx StatCard StatCardProps`, `FilterAccordion tsx FilterAccordion FilterAccordionProps`, `react dom editUser UserActionState`, `home layout tsx CartShell`, `CategoryCombobox tsx CategoryCombobox CategoryComboboxItem`, `OrderTimeline tsx IStatusHistory OrderTimelineProps`, `CreateOrderResult CheckoutPage tsx CheckoutCart`, `UserDashboardPage tsx DashboardOrder DashboardUser`, `OrderStatusStepper tsx IStatusHistory OrderStatusStepper`, `toggleWishlist AddToWishlistButton tsx AddToWishlistButton`, `failed page tsx PaymentFailed`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `homeActions ts getBestSellingProducts getDiscountedProducts` be split into smaller, more focused modules?**
  _Cohesion score 0.0859465737514518 - nodes in this community are weakly interconnected._