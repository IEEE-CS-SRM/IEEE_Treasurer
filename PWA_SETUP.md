# PWA Setup for IEEE Treasurer Panel

This app is now configured as a Progressive Web App (PWA) that can be installed on iPhone and Android devices.

## Features Implemented

### ✅ Core PWA Features
- **Web App Manifest** (`/public/manifest.json`)
  - App name, description, icons
  - Standalone display mode
  - Theme colors
  - App shortcuts

- **Service Worker** (`/public/sw.js`)
  - Offline functionality
  - Network-first caching strategy
  - Automatic cache management

- **Install Prompt**
  - Automatic install prompt for Android
  - iOS installation instructions
  - Smart detection of already-installed apps

- **Mobile Optimizations**
  - Safe area insets for notched devices
  - Prevents pull-to-refresh
  - Proper viewport configuration
  - Standalone mode support

### 📱 Installation Instructions

#### For Android Users:
1. Visit the site in Chrome
2. A prompt will appear asking to "Install App"
3. Tap "Install" to add to home screen
4. Or use the menu (⋮) → "Add to Home Screen"

#### For iPhone/iPad Users:
1. Open the site in Safari
2. Tap the Share button (square with arrow)
3. Scroll down and tap "Add to Home Screen"
4. Customize the name if desired
5. Tap "Add"

### 🎨 Icon Optimization (Optional)

The current icon (`/public/ieee-symbol.jpg`) is 1280x720 (not square). For best results, consider creating square icons:

**Recommended sizes:**
- 192x192 (Android)
- 512x512 (Android)
- 180x180 (iOS)
- 1024x1024 (iOS)

**To optimize:**
1. Create square versions of the IEEE symbol
2. Replace `/public/ieee-symbol.jpg` with square versions
3. Update `manifest.json` if using different filenames

### 🔧 Technical Details

**Service Worker:**
- Caches static assets on install
- Uses network-first strategy for dynamic content
- Falls back to cache when offline
- Automatically updates when new version is deployed

**Manifest:**
- Display mode: `standalone` (no browser UI)
- Theme color: `#080808` (matches app theme)
- Orientation: `portrait-primary`
- Shortcuts: Dashboard and Lanyard Tracker

**Meta Tags:**
- Apple-specific tags for iOS
- Android-specific tags
- Proper viewport configuration
- Theme color for status bar

### 🚀 Testing

**On Android:**
1. Open Chrome DevTools
2. Go to Application tab
3. Check "Service Workers" section
4. Check "Manifest" section
5. Use "Add to Home Screen" in Application tab

**On iOS:**
1. Open Safari
2. Test "Add to Home Screen" functionality
3. Verify standalone mode works
4. Check safe area insets on notched devices

### 📝 Notes

- Service worker is registered automatically on page load
- Install prompt appears after 3 seconds (if not dismissed)
- Prompt is dismissed permanently if user clicks "Later"
- App detects if already installed and hides prompt

### 🔄 Updates

When you deploy updates:
- Service worker automatically updates
- Old cache is cleared
- New version is served on next visit
- Users get fresh content without manual refresh
