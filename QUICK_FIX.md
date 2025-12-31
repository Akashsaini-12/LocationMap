# Quick Fix - Map नहीं दिख रहा

## Current Status ✅
- ✅ Location working (28.5038, 77.0846)
- ✅ Places loaded (5 places)
- ❌ Map tiles not showing (blank screen)
- ❌ API Key invalid

## Problem
**Google Maps API Key invalid है** - इसी वजह से map tiles load नहीं हो रहे।

## Solution (5 Steps)

### Step 1: Google Cloud Console में जाएं
👉 https://console.cloud.google.com/

### Step 2: Project Select करें या नया बनाएं
- Top पर project dropdown से project select करें
- अगर नहीं है तो "New Project" बनाएं

### Step 3: Billing Enable करें (IMPORTANT!)
1. Left menu से **"Billing"** click करें
2. Billing account link करें
3. **Note**: $200/month free credit मिलता है, तो worry न करें

### Step 4: Maps SDK Enable करें
1. Left menu से **"APIs & Services"** > **"Library"** जाएं
2. Search box में **"Maps SDK for Android"** type करें
3. Click करें और **"Enable"** button press करें

### Step 5: API Key बनाएं/Update करें
1. **"APIs & Services"** > **"Credentials"** जाएं
2. अगर API key है तो click करें, नहीं तो **"Create Credentials"** > **"API Key"**
3. API key copy करें
4. `android/app/src/main/AndroidManifest.xml` में line 18 पर paste करें:
   ```xml
   <meta-data
       android:name="com.google.android.geo.API_KEY"
       android:value="YOUR_NEW_API_KEY_HERE"/>
   ```

### Step 6: Test करें
```bash
npm run test-api-key
```

### Step 7: App Rebuild करें
```bash
cd android
./gradlew clean
cd ..
npm run android
```

## Important Notes
- APIs enable करने के बाद 5-10 minutes wait करें (propagation delay)
- API key restrictions use कर रहे हैं तो SHA-1 fingerprint add करें
- Billing enable करना **required** है (लेकिन free credit मिलता है)

## SHA-1 Fingerprint (अगर restrictions use कर रहे हैं)
```bash
cd android
./gradlew signingReport
```
Debug variant का SHA-1 copy करें और Google Cloud Console में API key restrictions में add करें।

## Still Not Working?
1. Wait 10 minutes after enabling APIs
2. Check logs: `./check-map-logs.sh`
3. Verify API key in AndroidManifest.xml
4. Make sure Maps SDK for Android is enabled
5. Check billing is enabled

