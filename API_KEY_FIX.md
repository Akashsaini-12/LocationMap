# Google Maps API Key Fix Guide

## Problem Found
Your API key test failed with error: "Google has disabled the use of APIs from this API project"

## Solution Steps

### Step 1: Check Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (or create a new one)
3. Check if the project is active (not disabled)

### Step 2: Enable Billing (Required)
1. Go to **Billing** in the left menu
2. Link a billing account to your project
3. **Note**: Google Maps requires billing to be enabled (but you get $200 free credit monthly)

### Step 3: Enable Required APIs
1. Go to **APIs & Services** > **Library**
2. Search and enable these APIs:
   - ✅ **Maps SDK for Android** (REQUIRED)
   - ✅ **Geocoding API** (optional, for address lookup)
   - ✅ **Places API** (optional, if you want to use Places API)

### Step 4: Create/Verify API Key
1. Go to **APIs & Services** > **Credentials**
2. If you don't have an API key, click **Create Credentials** > **API Key**
3. If you have an API key, click on it to edit
4. Copy the API key

### Step 5: Update AndroidManifest.xml
1. Open `android/app/src/main/AndroidManifest.xml`
2. Find the line with `com.google.android.geo.API_KEY`
3. Replace the value with your new API key:
   ```xml
   <meta-data
       android:name="com.google.android.geo.API_KEY"
       android:value="YOUR_NEW_API_KEY_HERE"/>
   ```

### Step 6: Get SHA-1 Fingerprint (If using restrictions)
If you want to restrict your API key to your app only:

1. Run this command:
   ```bash
   cd android
   ./gradlew signingReport
   ```

2. Look for the SHA-1 fingerprint under `Variant: debug`
3. Copy the SHA-1 value

4. In Google Cloud Console, edit your API key:
   - Under **Application restrictions**, select **Android apps**
   - Click **Add an item**
   - Enter package name: `com.locationmap`
   - Paste your SHA-1 fingerprint
   - Under **API restrictions**, select **Restrict key**
   - Select **Maps SDK for Android**
   - Click **Save**

### Step 7: Test the API Key
Run the test script again:
```bash
node test-api-key.js
```

### Step 8: Rebuild the App
After updating the API key:
```bash
npm run android
```

## Quick Checklist
- [ ] Project is active in Google Cloud Console
- [ ] Billing is enabled
- [ ] Maps SDK for Android is enabled
- [ ] API key is created and copied
- [ ] API key is updated in AndroidManifest.xml
- [ ] Test script passes
- [ ] App is rebuilt

## Common Issues

### "API key not valid"
- Make sure you copied the entire key
- Check for extra spaces
- Verify the key in Google Cloud Console

### "This API project is not authorized"
- Enable billing
- Enable Maps SDK for Android
- Wait a few minutes after enabling (propagation delay)

### "Map still not showing after fixing"
- Clean and rebuild: `cd android && ./gradlew clean && cd .. && npm run android`
- Check device/emulator logs: `adb logcat | grep -i "maps\|api\|key"`
- Verify SHA-1 if using restrictions

## Need Help?
Check the logs when running the app:
```bash
adb logcat | grep -i "maps\|google\|api"
```

