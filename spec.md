# Seifugha's Treat

## Current State

The app is a food business website (Seifugha's Treat) with a product catalog, WhatsApp ordering, customer reviews, admin posts, and a password-protected admin dashboard.

**Root cause of the product save failure:**
The backend `createProduct`, `updateProduct`, and `deleteProduct` functions require the caller to be a registered admin via the ICP access control system (Internet Identity-based). However, the admin dashboard uses only a simple session-password ("Monzimor") and never authenticates via Internet Identity. This means all backend write calls are made with an **anonymous principal**, which fails the `isAdmin()` check and causes the backend to trap with "Unauthorized: Only admins can create products" -- surfaced as a generic "Failed" error in the UI.

The image upload succeeds (blob storage doesn't enforce auth), but the product record never saves.

The `submitReview` function also requires `hasPermission(#user)`, which similarly traps for anonymous callers -- so customer reviews also fail.

## Requested Changes (Diff)

### Add
- Internet Identity login step in the admin dashboard flow: after entering the password, the admin is prompted to also sign in with Internet Identity to get an authenticated actor. This is the only way backend write calls can succeed.
- A helper banner/prompt in the admin dashboard if the actor is still anonymous (not II-authenticated), explaining that II login is required to save products.
- `useUploadBlob` hook in the frontend to handle image upload via blob-storage and return the blob ID, which is then linked to the product `imageId` field.
- Image display using the blob-storage HTTP URL in product cards and detail pages (falling back to placeholder if no imageId).
- `getProductImageUrl` utility function that constructs the blob URL from imageId.
- Reviews: allow anonymous callers to submit reviews (lower the permission requirement to `#guest` level, or remove the auth requirement for submitReview).

### Modify
- Backend `submitReview`: remove the `hasPermission(#user)` guard so anonymous/any user can submit reviews.
- Admin dashboard: add an Internet Identity login button alongside (or after) the password gate. Once both password AND II are authenticated, write operations work.
- `handleSaveProduct`: wire up image upload -- if `formData.imageFile` exists, upload the blob first, get the blob ID, then include it in the product data before calling `createProduct`/`updateProduct`.
- Product card and detail page: show the actual uploaded image using the blob HTTP URL when `imageId` is set, instead of always using a placeholder.
- Error messages: catch specific error strings from the backend and show them clearly instead of the generic "Failed to save product".

### Remove
- Nothing removed.

## Implementation Plan

1. **Backend**: Update `submitReview` to allow anonymous callers (remove `hasPermission(#user)` guard or set to `#guest`). Keep all other admin guards. Regenerate backend.
2. **Frontend - useQueries.ts**: Add `useUploadBlob` mutation hook that uploads a file to blob-storage and returns the blob ID.
3. **Frontend - lib/imageUtils.ts**: Add `getProductImageUrl(imageId)` that returns the blob HTTP URL for a given imageId.
4. **Frontend - AdminDashboardPage.tsx**: 
   - Add II login section: if actor is anonymous, show a "Sign in with Internet Identity" button + explanation. Product save is blocked until II-authenticated.
   - In `handleSaveProduct`: if `formData.imageFile` exists, call the blob upload mutation first, get the blob ID, assign to `productData.imageId`.
   - Show specific error messages from backend trap strings.
5. **Frontend - ProductCard.tsx + ProductDetailPage.tsx**: Use `getProductImageUrl(imageId)` when imageId is non-empty, else fall back to placeholder.
6. **Frontend - ProductDetailPage.tsx**: Fix submitReview to work for any visitor (no II required).
