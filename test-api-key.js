#!/usr/bin/env node

/**
 * Google Maps API Key Test Script
 * This script tests if your Google Maps API key is valid and properly configured
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// Read API key from AndroidManifest.xml
const manifestPath = path.join(__dirname, 'android/app/src/main/AndroidManifest.xml');

function extractApiKey() {
  try {
    const manifestContent = fs.readFileSync(manifestPath, 'utf8');
    const match = manifestContent.match(/android:value="([^"]+)"/);
    if (match && match[1]) {
      return match[1];
    }
    return null;
  } catch (error) {
    console.error('Error reading AndroidManifest.xml:', error.message);
    return null;
  }
}

function testApiKey(apiKey) {
  return new Promise((resolve, reject) => {
    if (!apiKey) {
      reject(new Error('API key not found in AndroidManifest.xml'));
      return;
    }

    // Test with a simple Geocoding API request (this API is commonly enabled)
    // You can also test with Maps SDK, but that requires Android app restrictions
    const testUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=1600+Amphitheatre+Parkway,+Mountain+View,+CA&key=${apiKey}`;

    console.log('Testing API key:', apiKey.substring(0, 20) + '...');
    console.log('Making test request...\n');

    https.get(testUrl, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          
          if (response.status === 'OK') {
            console.log('✅ API Key is VALID and working!');
            console.log('✅ The key can make requests to Google Maps APIs\n');
            resolve({ valid: true, response });
          } else if (response.status === 'REQUEST_DENIED') {
            console.log('❌ API Key is INVALID or has restrictions');
            console.log('Error:', response.error_message || 'Unknown error');
            console.log('\nPossible issues:');
            console.log('1. API key is incorrect');
            console.log('2. Required APIs are not enabled (Maps SDK for Android)');
            console.log('3. API key has restrictions that block this request');
            console.log('4. Billing is not enabled on your Google Cloud project\n');
            reject(new Error(response.error_message || 'API key invalid'));
          } else if (response.status === 'OVER_QUERY_LIMIT') {
            console.log('⚠️  API Key has exceeded quota');
            console.log('Error:', response.error_message || 'Quota exceeded');
            reject(new Error('Quota exceeded'));
          } else {
            console.log('⚠️  Unexpected response:', response.status);
            console.log('Error:', response.error_message || 'Unknown error');
            reject(new Error(response.error_message || 'Unexpected response'));
          }
        } catch (error) {
          console.log('❌ Error parsing response:', error.message);
          reject(error);
        }
      });
    }).on('error', (error) => {
      console.log('❌ Network error:', error.message);
      reject(error);
    });
  });
}

function checkManifestConfig() {
  console.log('Checking AndroidManifest.xml configuration...\n');
  
  try {
    const manifestContent = fs.readFileSync(manifestPath, 'utf8');
    
    // Check if API key meta-data exists
    if (manifestContent.includes('com.google.android.geo.API_KEY')) {
      console.log('✅ API key meta-data tag found in AndroidManifest.xml');
      
      const apiKey = extractApiKey();
      if (apiKey && apiKey.length > 20) {
        console.log('✅ API key is present and looks valid (length:', apiKey.length, 'chars)');
        return apiKey;
      } else {
        console.log('❌ API key is missing or too short');
        return null;
      }
    } else {
      console.log('❌ API key meta-data tag NOT found in AndroidManifest.xml');
      console.log('Expected: <meta-data android:name="com.google.android.geo.API_KEY" .../>');
      return null;
    }
  } catch (error) {
    console.log('❌ Error reading AndroidManifest.xml:', error.message);
    return null;
  }
}

async function main() {
  console.log('='.repeat(50));
  console.log('Google Maps API Key Test');
  console.log('='.repeat(50));
  console.log();

  // Check manifest configuration
  const apiKey = checkManifestConfig();
  console.log();

  if (!apiKey) {
    console.log('Please add your API key to AndroidManifest.xml first.');
    console.log('See GOOGLE_MAPS_API_KEY_SETUP.md for instructions.');
    process.exit(1);
  }

  // Test the API key
  try {
    await testApiKey(apiKey);
    console.log('Next steps:');
    console.log('1. Make sure "Maps SDK for Android" is enabled in Google Cloud Console');
    console.log('2. If using API key restrictions, add your SHA-1 fingerprint');
    console.log('3. Rebuild the app: npm run android');
  } catch (error) {
    console.log('\n❌ API key test failed');
    process.exit(1);
  }
}

main();

