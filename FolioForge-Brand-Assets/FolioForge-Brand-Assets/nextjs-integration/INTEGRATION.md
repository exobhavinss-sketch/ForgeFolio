# Integrating the assets into the FolioForge Next.js project

> The Next.js project was not available in this session, so nothing in your repo was modified. These files are drop-in and are written for the **App Router** (Next 13.4+/14/15). Adjust paths if you use `src/`.

## 1. Copy files
```
logo/folioforge-primary.svg         -> public/brand/folioforge-primary.svg
logo/folioforge-primary-light.svg   -> public/brand/folioforge-primary-light.svg
logo/folioforge-icon.svg            -> public/brand/folioforge-icon.svg
favicon/favicon.ico                 -> app/favicon.ico            (replaces old one)
favicon/favicon.svg                 -> app/icon.svg
favicon/apple-touch-icon.png        -> app/apple-icon.png
favicon/icon-192.png, icon-512.png  -> public/icon-192.png, public/icon-512.png
nextjs-integration/site.webmanifest -> public/site.webmanifest
banner/hero-*.webp (+ .png)         -> public/images/hero/
social/*                            -> public/social/
nextjs-integration/components/*     -> components/
```
Delete any old `public/favicon.ico`, `app/favicon.ico` duplicates and old `<link rel="icon">` tags: Next picks up `app/favicon.ico`, `app/icon.svg` and `app/apple-icon.png` automatically.

## 2. Metadata (`app/layout.tsx`)
See `layout-metadata-snippet.tsx`. It adds the manifest, theme colour and Open Graph image.

## 3. Navbar logo
Use `components/Logo.tsx`. It swaps the dark/light logo with CSS (no flash), keeps a fixed aspect ratio, and shows the icon only on very small screens:
```tsx
<Logo className="h-8" />   // 4:1 asset, scales with height
```

## 4. Hero
Use `components/HeroVisual.tsx` inside your existing hero. It uses `<picture>` with art-directed WebP sources (mobile, tablet, desktop, wide), explicit `width`/`height` to avoid layout shift, and `priority` loading. Your headline, CTAs and handlers stay untouched.

## 5. Updating later
Replace the files in `public/brand`, `app/` icons and `public/images/hero` with the same filenames. Bump the `?v=` in `site.webmanifest` icons if browsers cache the old icon. To regenerate: the SVG sources in `logo/` are the master files.
