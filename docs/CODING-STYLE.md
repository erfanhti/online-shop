# Next Shop Coding Style

These conventions describe the current TypeScript, React, Next.js, and UI patterns in the repository. Preserve the quality of the file being edited and do not broaden an unrelated change.

## Language and UI Rules

- All user-facing text must be Persian: labels, placeholders, validation messages, toast messages, empty states, and error messages.
- Code, identifiers, filenames, and new comments should be English.
- The application is RTL and Persian: use `dir="rtl"`, `lang="fa"`, and the configured Vazirmatn font.
- Use dark-mode variants for UI colors and states with Tailwind's `dark:` classes.
- Prefer RTL-aware spacing (`pr-`, `pl-`, flex, and gap) over hard-coded left/right positioning except where absolute positioning genuinely requires it.

## TypeScript

- All application files are TypeScript and must remain fully typed.
- New files must be fully typed.
- When editing a file, define explicit props and state types and fix resulting type errors rather than weakening the types.
- Never return `any` from a new Server Action.
- Reuse types from `src/types` or model exports when they already exist.
- Prefer `interface` for object-shaped public props and action states when that matches nearby code.
- Use `import type` for type-only imports.

The preferred implementation direction is:

```text
utilities → Mongoose models → Zod schemas → Server Actions → components/pages
```

## Mongoose and Serialization

Mongoose model interfaces must not extend `Document`:

```ts
interface IProduct {
  name: string;
}

const Product = models.Product || model<IProduct>("Product", productSchema);
```

Use `HydratedDocument<T>` only where a hydrated document is actually required.

Anything returned by Mongoose and passed to a Client Component must be serialized:

```ts
const serialize = (data: unknown) => JSON.parse(JSON.stringify(data));
```

After serialization, ObjectIds are strings and Dates are ISO strings. Client prop types must reflect that runtime shape; for example, a serialized `createdAt` should be typed as `string`, not `Date`.

When using a Mongoose session with `create`, use the array form:

```ts
await Model.create([document], { session });
```

## Server Actions

Every action file begins with `"use server"`, followed by imports at the top of the file. Do not place imports between executable statements in a Server Action file.

Every exported function in a `"use server"` module is a remotely invokable entry point. Do not treat an export as private merely because current callers are internal. Authenticate, authorize, and validate at the action boundary. Keep reusable implementation-only code in a separate server module marked with `import "server-only"`; financial and fulfillment logic belongs in `src/services/` and must not be exported as Server Actions.

Actions should:

- derive regular-user identity from `getServerSession(authOptions)`;
- use `await requireAdmin()` for admin actions;
- validate all untrusted input with the appropriate Zod schema inside the action;
- return a named, precise result type;
- use `revalidatePath` after successful mutations;
- serialize nested database data before returning it to client code;
- use `runTransaction` for related writes involving money, orders, inventory, or coupons.

Typical result types are:

```ts
interface SimpleActionResult {
  success: boolean;
  message: string;
}
```

Form actions used with `useActionState` have the shape:

```tsx
const [state, formAction, isPending] = useActionState(someAction, initialState);

<form action={formAction}>
  <input name="field" />
  <InputError error={state.errors?.field} />
  <button disabled={isPending}>{isPending ? "..." : "ثبت"}</button>
</form>;
```

Use `error.flatten().fieldErrors` for flat forms and `error.format()` where nested form errors are required, as in checkout.

## Validation and Error Handling

- Server-side validation is authoritative; client-side checks are only for user experience.
- Keep validation schemas in `src/lib/validation.ts` unless a domain-specific schema clearly belongs elsewhere.
- Use `isAuthError`, `isMongoDuplicateError`, and `isInsufficientBalanceError` from `src/utils/errorHelpers.ts` instead of fragile manual `instanceof` checks for known application errors.
- Return Persian messages for expected failures.
- Log technical details on the server, but do not expose stack traces, database errors, or provider responses to users.
- Preserve a known error when the caller needs to distinguish authentication or business failure from an unexpected error.

## Forms and Pending UI

- Use `useActionState` for form-based Server Actions.
- Disable submit controls while an action is pending.
- Display field-level errors with the shared `InputError` component where possible.
- Keep modal open/close and local input state in Client Components.
- Use `react-hot-toast` for operation results and keep toast text Persian.

## Optimistic Updates

- Use optimistic UI only when the operation can be safely rolled back.
- For cart counts and favorites, keep the previous value, apply the optimistic value, and restore it if the action fails.
- For append-only review lists, `useOptimistic` is appropriate when the surrounding component already follows that pattern.
- Do not optimistically represent irreversible payment, stock, coupon, or wallet mutations as completed before the server confirms them.

## Numbers, Currency, and Dates

Use the shared helpers in `src/utils/replaceNumbers.ts`:

- `e2p` converts English digits to Persian digits.
- `sp` formats a number with thousands separators and Persian digits.

Never render a raw displayed number such as `{price}`. Use `{e2p(price)}` or `{sp(price)}` as appropriate. Do not replace these helpers with ad-hoc `toLocaleString` calls.

For dates, format with the Persian locale and normalize the resulting digits when necessary:

```ts
e2p(new Date(value).toLocaleDateString("fa-IR"));
```

Dates are the exception to the general number-formatting rule because they require locale-aware date formatting.

## Naming and File Organization

```text
src/components/templates/<domain>Pages/<Name>Page.tsx  full page
src/components/modules/<domain>/<Name>.tsx              composite section
src/components/elements/<Name>.tsx                     reusable UI atom
src/actions/<domain>Actions.ts                          Server Actions
src/utils/<name>.ts                                    pure helper
```

Use PascalCase for React components and types, camelCase for functions and variables, and descriptive domain names for actions. Existing files may use historical names such as `ShippingMethodActions.ts`; preserve local conventions unless renaming is part of the requested change.

## Imports

Keep imports at the top of the file. The usual order is:

1. external packages (`react`, `next`, `mongoose`, etc.);
2. internal components;
3. actions;
4. utilities and libraries;
5. type-only imports.

Use the `@/` alias for internal source imports. Avoid circular dependencies, especially between actions and components.

## Styling and Components

- Prefer existing shared components before creating another button, error, modal, pagination control, or price display.
- Keep templates responsible for page composition, modules responsible for composite domain UI, and elements responsible for small reusable controls.
- Use Tailwind utility classes consistently with RTL and dark mode support.
- Extract repeated complex class strings or interactions into a component rather than copying them across pages.
- Keep client components focused on interaction; database queries and authorization belong on the server.

## Data Integrity and Transactions

Use `runTransaction` for operations that must succeed or fail together, including:

- wallet deduction plus order payment;
- order fulfillment plus stock and coupon updates;
- cancellation plus refund, stock restoration, and coupon restoration;
- gateway or wallet callback claim plus finalization.

Payment callbacks must be safe to retry. Use conditional updates and claim states such as `verifying` so a repeated callback cannot charge a wallet, consume a coupon, or reduce stock twice.

## Verification

The project defines Vitest scripts but no lint script. Run the test suite with:

```bash
npm test
npm run test:watch
```

Test files live in `tests/`. `vitest.config.mts` maps `server-only` to `tests/server-only.ts` so server-only modules can be imported in unit tests. For TypeScript verification, run:

```bash
npx tsc --noEmit
```

For a production-level verification, run:

```bash
npm run build
```

Add focused tests for behavior changes, and run the full suite when practical. Do not treat type-checking as a replacement for behavior tests.

Do not introduce a replacement framework, ORM, form library, or styling system without an explicit request; the repository's current stack is intentional.
