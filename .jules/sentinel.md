## 2025-03-23 - Broken Access Control in Next.js Server Actions
**Vulnerability:** The Next.js Server Actions `addProduct` and `deleteProduct` in `app/admin/actions.ts` did not verify the caller's authorization or authentication status.
**Learning:** Next.js Server Actions (`use server`) are exposed as public API endpoints effectively. UI-level protections (like conditionally rendering the AdminPanel) do not prevent direct requests to these server endpoints.
**Prevention:** Always implement authentication and authorization checks at the beginning of Server Actions when they perform sensitive operations.
