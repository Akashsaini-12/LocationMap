# Google Maps API Key Setup

## How to Get Your Google Maps API Key

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/

2. **Create a New Project (or select existing)**
   - Click on the project dropdown at the top
   - Click "New Project"
   - Enter project name (e.g., "LocationMap")
   - Click "Create"

3. **Enable Maps SDK for Android**
   - Go to "APIs & Services" > "Library"
   - Search for "Maps SDK for Android"
   - Click on it and press "Enable"

4. **Create API Key**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "API Key"
   - Copy the generated API key

5. **Restrict API Key (Recommended for Production)**
   - Click on the created API key
   - Under "Application restrictions", select "Android apps"
   - Click "Add an item"
   - Enter your package name: `com.locationmap`
   - Get your SHA-1 certificate fingerprint:
     ```bash
     cd android
     ./gradlew signingReport
     ```
   - Copy the SHA-1 from the debug variant
   - Paste it in the "SHA-1 certificate fingerprint" field
   - Under "API restrictions", select "Restrict key"
   - Select "Maps SDK for Android"
   - Click "Save"

6. **Add API Key to AndroidManifest.xml**
   - Open `android/app/src/main/AndroidManifest.xml`
   - Find the line: `android:value="YOUR_GOOGLE_MAPS_API_KEY"`
   - Replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual API key

## Alternative: Using local.properties (More Secure)

You can also store the API key in `android/local.properties`:

1. Create or edit `android/local.properties`:
   ```
   MAPS_API_KEY=your_actual_api_key_here
   ```

2. Update `android/app/build.gradle` to read from local.properties:
   ```gradle
   def localProperties = new Properties()
   def localPropertiesFile = rootProject.file('local.properties')
   if (localPropertiesFile.exists()) {
       localPropertiesFile.withReader('UTF-8') { reader ->
           localProperties.load(reader)
       }
   }
   def mapsApiKey = localProperties.getProperty('MAPS_API_KEY', 'YOUR_GOOGLE_MAPS_API_KEY')
   ```

3. Update `AndroidManifest.xml` to use the variable:
   ```xml
   <meta-data
       android:name="com.google.android.geo.API_KEY"
       android:value="${mapsApiKey}"/>
   ```

4. Add to `android/app/build.gradle` in the `android` block:
   ```gradle
   defaultConfig {
       // ... existing config ...
       manifestPlaceholders = [mapsApiKey: mapsApiKey]
   }
   ```

## Quick Test

After adding your API key, rebuild the app:
```bash
npm run android
```

The map should now display correctly!

