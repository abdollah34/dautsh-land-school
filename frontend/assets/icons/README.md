# PWA Icons README

## Current Status
The PWA icon files need to be generated. We have created an icon-base.svg file that can be used to generate all required icon sizes.

## Required Icon Sizes
- 72x72px
- 96x96px  
- 128x128px
- 144x144px
- 152x152px
- 192x192px
- 384x384px
- 512x512px

## How to Generate Icons

### Option 1: Using Online Tools (Recommended)
1. Go to https://favicon.io/favicon-converter/ or similar PWA icon generator
2. Upload the `icon-base.svg` file from this directory
3. Download the generated icon pack
4. Extract and place all PNG files in this directory

### Option 2: Using ImageMagick (if installed)
```bash
cd frontend/assets/icons
magick icon-base.svg -resize 72x72 icon-72x72.png
magick icon-base.svg -resize 96x96 icon-96x96.png
magick icon-base.svg -resize 128x128 icon-128x128.png
magick icon-base.svg -resize 144x144 icon-144x144.png
magick icon-base.svg -resize 152x152 icon-152x152.png
magick icon-base.svg -resize 192x192 icon-192x192.png
magick icon-base.svg -resize 384x384 icon-384x384.png
magick icon-base.svg -resize 512x512 icon-512x512.png
```

### Option 3: Using Any Image Editor
Create PNG files at each required size using the design from icon-base.svg

## PWA Features Now Available
✅ Web App Manifest configured
✅ Service Worker for offline functionality  
✅ Install prompts for desktop and mobile
✅ Add to home screen capability
✅ Standalone app mode
✅ Background sync
✅ Push notifications support

## Testing PWA Features
1. Serve the app over HTTPS or localhost
2. Open in Chrome/Edge/Safari
3. Look for install prompt or use browser menu "Install Dautsh Land School"
4. Test offline functionality
5. Test add to home screen on mobile devices