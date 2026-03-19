# Testing the authentication flow

Use this checklist to verify signup, login, dashboard, and logout.

## Prerequisites

- Dev server running: `npm run dev`
- Supabase project configured (`.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- Email auth enabled in Supabase (Dashboard → Authentication → Providers → Email)

---

## 1. Sign up

1. Open **http://localhost:3000**
2. Click **Log in** in the navbar, then **Create an account** (or go to **http://localhost:3000/signup**).
3. Fill in:
   - Full name  
   - Username (letters, numbers, underscores only)  
   - Email  
   - Password (min 6 characters)  
   - Confirm password  
4. Click **Sign up**.
5. You should see an alert to check your email (if Supabase email confirmation is on) and be redirected to `/login`.

**Note:** If **Confirm email** is disabled in Supabase (Authentication → Providers → Email), the user is created and can log in immediately without confirming.

---

## 2. Log in

1. On **http://localhost:3000/login**, enter the same **email** and **password**.
2. Click **Log in**.
3. You should be redirected to **http://localhost:3000/dashboard**.

---

## 3. Dashboard (protected)

1. While logged in, the navbar should show **Dashboard** and **Log out** instead of **Log in**.
2. Open **Dashboard** (or go to **http://localhost:3000/dashboard**).
3. You should see “Your dashboard” and the placeholder text. If you were not logged in, you would be redirected to `/login?redirectTo=/dashboard`.

---

## 4. Log out

1. Click **Log out** in the navbar.
2. You should be sent to the homepage and the navbar should show **Log in** again.
3. Visiting **http://localhost:3000/dashboard** should redirect you to login.

---

## 5. Reset password (optional)

1. On **http://localhost:3000/login**, click **Forgot password?** (or go to **http://localhost:3000/reset-password**).
2. Enter your email and click **Send reset link**.
3. Check the inbox (and Supabase → Authentication → Users for the magic link if using inbucket/local).
4. Use the link to set a new password; you should land on `/login` and can sign in with the new password.

---

## Quick reference

| Action   | URL                  |
|----------|----------------------|
| Home     | `/`                  |
| Log in   | `/login`             |
| Sign up  | `/signup`            |
| Reset PW | `/reset-password`    |
| Dashboard| `/dashboard` (auth)  |
