# Seifugha's Treat — Full Auth & Product System Fix

## Current State

- Backend uses `AccessControl.isAdmin()` to guard all product/post write operations
- The admin principal is never registered — `_initializeAccessControlWithSecret` is called with an empty string token, so `isAdmin()` always returns false for every caller
- Result: every product save/edit/delete fails with "Unauthorized: Only admins can create products"
- Images upload successfully (blob-storage auth is separate) but the product record never saves
- Frontend: two-step login (password + Internet Identity) is wired correctly but the backend rejects the authenticated II principal anyway
- The `login` function in `useInternetIdentity.ts` throws "User is already authenticated" error instead of silently succeeding when the user is already signed in
- `getAllReviews` is also admin-gated, so the Reviews tab in the admin dashboard always fails

## Requested Changes (Diff)

### Add
- Backend: `setAdminPrincipal(principal)` — a one-time setup function callable by anyone when no admin is set yet, used to self-register the first authenticated user as admin
- Backend: `getAdminPrincipal()` — query to check if an admin is registered
- Frontend: Auto-call `setAdminPrincipal` after II login if no admin is registered yet (silent, on first use)
- Frontend: Clear "already authenticated" silent handling in `useInternetIdentity` — treat it as success, not error

### Modify
- Backend: Replace `AccessControl.isAdmin()` with a simple stored-principal check (`caller == adminPrincipal`) for all write guards
- Backend: Product type extended with `shopId` and `ownerId` fields to match requested DB schema
- Backend: `getAllReviews` — remove admin-only guard so admin dashboard Reviews tab works
- Frontend: `useInternetIdentity.ts` — when `isAlreadyAuthenticated` at login time, call `handleLoginSuccess` instead of `setErrorMessage`
- Frontend: `useActor.ts` — remove the `_initializeAccessControlWithSecret` call (no longer needed)
- Frontend: Admin dashboard — after II login succeeds, auto-call `setAdminPrincipal` if not yet registered
- Frontend: Admin login page — handle "already authenticated" as success (already partially done, make robust)
- Frontend: Product form — add `shopId` and `ownerId` fields (auto-populated from principal, not shown to user)

### Remove
- Backend: Dependency on `AccessControl.isAdmin()` for product/post write operations (replaced with direct principal check)
- Frontend: `_initializeAccessControlWithSecret` call in `useActor.ts`

## Implementation Plan

1. Regenerate Motoko backend with:
   - Simple admin principal storage (`adminPrincipal: ?Principal`)
   - `setAdminPrincipal()` — callable by anyone if admin not yet set, otherwise only by current admin
   - `isCallerAdmin()` — returns true if caller == adminPrincipal
   - Product type with fields: id, name, description, category, price, imageId, shopId, ownerId, createdAt
   - All write operations guarded by `caller == adminPrincipal` check
   - `getAllReviews` — public (no auth guard)

2. Fix `useInternetIdentity.ts`:
   - In the `login` callback, when the user is already authenticated (non-anonymous + valid delegation), call `handleLoginSuccess()` instead of `setErrorMessage("User is already authenticated")`

3. Fix `useActor.ts`:
   - Remove the `_initializeAccessControlWithSecret` call entirely

4. Fix `AdminLoginPage.tsx`:
   - After II login success, call `actor.setAdminPrincipal()` (silently, only if admin not yet registered)
   - Remove "User is already authenticated" special-case workaround since the hook now handles it correctly

5. Fix `AdminDashboardPage.tsx`:
   - On mount after II identity available, call `actor.setAdminPrincipal()` silently if not yet registered
   - Remove the II banner (since auto-registration handles it)
   - Product form auto-fills `shopId = "default"` and `ownerId = identity.getPrincipal().toText()`

6. Update `backend.d.ts` to reflect new API surface (setAdminPrincipal, getAdminPrincipal, updated Product type)
