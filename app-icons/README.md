# App icons

Icons ready for a mobile app, made by `node scripts/build-icons.mjs` (do not edit them by hand). The website's
own icons (favicon, home screen, installed app) are built by the same script into `src/app/` and `public/icons/`.

| File | Use |
|---|---|
| `ios-app-store-1024.png` | iOS app icon and App Store listing. Opaque, square corners: iOS rounds them. |
| `android-play-store-512.png` | Google Play listing icon. Opaque: Play rounds the corners. |
| `android-adaptive-foreground-432.png` | Android adaptive icon, foreground layer (108 dp at xxxhdpi). Background colour: `#0a0a0b`. |
| `android-adaptive-monochrome-432.png` | Android 13+ themed icon layer. The phone tints it to match the wallpaper. |

The star sits inside each platform's safe area, so no mask crops it.
