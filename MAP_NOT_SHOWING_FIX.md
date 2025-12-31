# Map नहीं दिख रहा - Fix Guide

## Problem
Map component load हो रहा है (onMapReady fire हो रहा है) लेकिन map tiles screen पर नहीं दिख रहे - blank beige screen दिख रहा है।

## Main Issue
**Google Maps API Key invalid है** - यही main problem है। Map component load हो जाता है लेकिन tiles fetch नहीं हो पाते क्योंकि API key काम नहीं कर रहा।

## Changes Made

### 1. MapView Component Improvements
- ✅ Added `provider="google"` for Android
- ✅ Added explicit width/height styles
- ✅ Added better error handling
- ✅ Added debug overlay (development mode में)
- ✅ Added loading indicator
- ✅ Fixed region handling

### 2. Test Scripts
- ✅ `test-api-key.js` - API key test करने के लिए
- ✅ `check-map-logs.sh` - Android logs check करने के लिए

## Fix Steps

### Step 1: API Key Fix (MOST IMPORTANT)
```bash
# Test your API key
npm run test-api-key
```

अगर test fail होता है:
1. [Google Cloud Console](https://console.cloud.google.com/) में जाएं
2. **Billing enable** करें (required)
3. **Maps SDK for Android** enable करें
4. नया API key बनाएं
5. `AndroidManifest.xml` में update करें

Detailed instructions: `API_KEY_FIX.md` देखें

### Step 2: Check Android Logs
```bash
# Run the log checker
./check-map-logs.sh

# Or manually check
adb logcat | grep -i "maps\|google\|api"
```

Look for errors like:
- "API key not valid"
- "Authorization failed"
- "This API project is not authorized"

### Step 3: Rebuild App
```bash
# Clean build
cd android
./gradlew clean
cd ..

# Rebuild
npm run android
```

## Debugging

### Development Mode में
App में top-left corner पर debug info दिखेगा:
- Location coordinates
- Number of places
- Status messages

### Console Logs
Check Metro bundler console for:
- `✅ Map loaded successfully`
- `🗺️ Map layout rendered`
- `❌ Map error:` (अगर कोई error है)

### Android Logs
```bash
# Live logs
adb logcat | grep -i "maps\|google\|api\|mapview"

# All errors
adb logcat *:E
```

## Common Issues & Solutions

### 1. Blank Map (Current Issue)
**Cause**: Invalid API key
**Fix**: 
- Test API key: `npm run test-api-key`
- Fix API key in Google Cloud Console
- Update `AndroidManifest.xml`

### 2. Map Loads but No Tiles
**Cause**: API key restrictions or billing not enabled
**Fix**: 
- Enable billing in Google Cloud Console
- Check API key restrictions
- Wait 5-10 minutes after enabling (propagation delay)

### 3. "Map loaded successfully" but Blank Screen
**Cause**: API key invalid but component still loads
**Fix**: 
- Check Android logs for API errors
- Verify API key in `AndroidManifest.xml`
- Test API key with test script

### 4. Map Shows but Wrong Location
**Cause**: Location permission or GPS issue
**Fix**: 
- Check location permissions
- Enable GPS on device
- Check location in debug overlay

## Quick Test Commands

```bash
# Test API key
npm run test-api-key

# Check logs
./check-map-logs.sh

# Clean and rebuild
cd android && ./gradlew clean && cd .. && npm run android

# Check if device connected
adb devices
```

## Next Steps

1. ✅ **First**: Fix API key (most important)
2. ✅ Rebuild app
3. ✅ Check logs if still not working
4. ✅ Verify location permissions
5. ✅ Check debug overlay for status

## Files Changed
- `src/components/MapView.js` - Improved error handling and debugging
- `test-api-key.js` - API key validation script
- `check-map-logs.sh` - Log checking script
- `API_KEY_FIX.md` - Detailed API key fix guide

## Still Not Working?

1. Check if device/emulator has internet connection
2. Verify Google Play Services is installed (Android)
3. Check if Maps SDK is enabled in Google Cloud Console
4. Verify billing is enabled
5. Wait 10-15 minutes after enabling APIs (propagation delay)
6. Check Android logs for specific errors

