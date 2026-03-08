# Seifugha's Treat

## Current State

The app is a food business website (Seifugha's Treat) with:
- A product catalog (Cakes, Tiger Nut Juice, Small Chops, Snacks) stored persistently in the Motoko backend
- Product detail pages with customer reviews
- An admin dashboard at `/admin` (password-protected via `useAdminAuth`) for managing products and reviews
- Motoko backend with `Map`-based persistent storage for products and reviews
- No posts/announcements feature exists anywhere in the backend or frontend

The current issue: the user wants an admin "posts" (announcements/updates) feature so that:
- Admin can write and publish posts (text content, optional image, author, date)
- Posts are stored permanently in the backend (survive page refresh, logout, new visitors)
- All public users see admin posts in a dedicated section (Updates/News)
- Only admin can create, edit, and delete posts

## Requested Changes (Diff)

### Add
- Backend: `Post` type with fields: `id`, `title`, `content`, `imageId`, `author`, `createdAt`, `updatedAt`
- Backend: `posts` Map for persistent storage
- Backend: `createPost(post)` — admin-only
- Backend: `updatePost(post)` — admin-only
- Backend: `deletePost(postId)` — admin-only
- Backend: `getAllPosts()` — public query, returns posts sorted newest-first
- Backend: `getPost(postId)` — public query
- Frontend: Posts tab in admin dashboard (create, edit, delete posts with title, content, optional image)
- Frontend: "Updates" section on HomePage below the products grid, showing all admin posts as cards (title, content excerpt, date, author)
- Frontend: `useAllPosts`, `useCreatePost`, `useUpdatePost`, `useDeletePost` hooks in `useQueries.ts`

### Modify
- `main.mo` — add Post type, posts map, and CRUD functions
- `backend.d.ts` — add Post interface and new function signatures
- `useQueries.ts` — add post query and mutation hooks
- `AdminDashboardPage.tsx` — add Posts tab with full CRUD UI
- `HomePage.tsx` — add Updates/News section displaying all posts

### Remove
- Nothing removed

## Implementation Plan

1. Update `main.mo` with Post type and all CRUD endpoints
2. Regenerate `backend.d.ts` with Post interface and new functions
3. Add post hooks to `useQueries.ts`
4. Add Posts tab to `AdminDashboardPage.tsx`
5. Add Updates section to `HomePage.tsx`
