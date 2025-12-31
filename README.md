# Nearby Places Map App

A React Native application that displays nearby places on a map using Android Native MVVM architecture for location and data handling.

## 📋 Project Overview

This project demonstrates a **hybrid architecture** where:
- **React Native** handles the UI layer only (map display, markers, user interactions)
- **Android Native (MVVM)** handles all business logic, location services, and data management

**Key Principle**: No business logic or location handling in React Native - all handled by Android Native MVVM architecture.

## 🏗️ MVVM Architecture Structure

The Android native code follows the **MVVM (Model-View-ViewModel)** pattern with clear separation of concerns. This ensures maintainability, testability, and follows Android best practices.

### Why MVVM?
- **Separation of Concerns**: UI, business logic, and data are clearly separated
- **Testability**: Each layer can be tested independently
- **Maintainability**: Changes in one layer don't affect others
- **Scalability**: Easy to add new features or replace implementations

### MVVM Structure

#### 1. **Repository Layer** (`repository/`) - Data Source
   **Purpose**: Handles all data operations (location, places)
   
   - **LocationRepository.kt**: 
     - Fetches current location using Android `FusedLocationProviderClient`
     - Manages runtime permissions (checks and validates)
     - Handles error states (permission denied, location disabled)
     - Returns `Result<LocationData>` for type-safe error handling
     - **All operations are async** (suspend functions)
   
   - **PlacesRepository.kt**: 
     - Manages nearby places data
     - Currently uses **mock data** (can be easily replaced with API calls)
     - Calculates distances from user location using `Location.distanceBetween()`
     - Returns sorted list of places by distance
     - **All operations are async** (suspend functions)

#### 2. **ViewModel Layer** (`viewmodel/`) - Business Logic
   **Purpose**: Contains business logic, coordinates repositories, manages state
   
   - **LocationViewModel.kt**: 
     - **Business Logic**: Coordinates between LocationRepository and PlacesRepository
     - **State Management**: Manages state flow using StateFlow (Idle, Loading, Success, Error)
     - **Data Coordination**: Fetches location first, then nearby places
     - **Error Handling**: Handles and propagates errors from repositories
     - Exposes data to the Native Module
     - **All operations are asynchronous** (suspend functions, no blocking calls)
     - Uses Kotlin Coroutines for async operations

#### 3. **Native Module** (`LocationModule.kt`) - Bridge Layer
   **Purpose**: Bridge between Android Native (MVVM) and React Native (UI)
   
   - Exposes methods to React Native:
     - `getCurrentLocationAndPlaces()`: Fetches user location and nearby places (async)
     - `hasLocationPermission()`: Checks if location permission is granted
     - `isLocationEnabled()`: Checks if location services are enabled
   - **Handles async operations** using Kotlin Coroutines
   - Converts Kotlin data structures to React Native compatible formats (WritableNativeMap, WritableNativeArray)
   - **No business logic** - only data conversion and method exposure

#### 4. **Data Models** (`data/`) - Model Layer
   **Purpose**: Define data structures used throughout the app
   
   - **LocationData.kt**: 
     - Data class representing user's current location
     - Properties: `latitude: Double`, `longitude: Double`
   
   - **Place.kt**: 
     - Data class representing a nearby place
     - Properties: `id: String`, `name: String`, `latitude: Double`, `longitude: Double`, `distance: Double`
     - Distance is calculated by PlacesRepository

### Architecture Flow Diagram

```
┌─────────────────────────────────────────┐
│   React Native (UI Layer)               │
│   MapView.js                            │
│   - Displays map                        │
│   - Shows markers                       │
│   - Handles user interactions            │
│   ❌ NO business logic                  │
└──────────────┬──────────────────────────┘
               │
               ↓ (Native Module Bridge)
┌──────────────┴──────────────────────────┐
│   Native Module                          │
│   LocationModule.kt                      │
│   - Exposes methods to RN                │
│   - Converts data formats                │
└──────────────┬──────────────────────────┘
               │
               ↓
┌──────────────┴──────────────────────────┐
│   ViewModel Layer                        │
│   LocationViewModel.kt                   │
│   - Business logic                       │
│   - State management                     │
│   - Coordinates repositories             │
└──────────────┬──────────────────────────┘
               │
               ↓
┌──────────────┴──────────────────────────┐
│   Repository Layer                       │
│   ├── LocationRepository.kt              │
│   │   → FusedLocationProviderClient      │
│   │   → Android Location APIs            │
│   └── PlacesRepository.kt               │
│       → Mock data / API calls            │
└──────────────────────────────────────────┘
```

### Data Flow Example

1. **User opens app** → React Native `MapView.js` renders
2. **Component mounts** → Calls `LocationModule.getCurrentLocationAndPlaces()`
3. **Native Module** → Creates `LocationViewModel` instance
4. **ViewModel** → Calls `LocationRepository.getCurrentLocation()` (async)
5. **LocationRepository** → Uses `FusedLocationProviderClient` to get location
6. **ViewModel** → Calls `PlacesRepository.getNearbyPlaces(location)` (async)
7. **PlacesRepository** → Returns mock places with calculated distances
8. **ViewModel** → Returns combined result (location + places)
9. **Native Module** → Converts to React Native format
10. **React Native** → Updates map with markers
11. **User taps marker** → Shows Alert with name and distance

## ✨ Key Features

- ✅ **MVVM Architecture**: Clear separation between UI, business logic, and data
- ✅ **Async Operations**: All location and data operations are non-blocking (Kotlin Coroutines)
- ✅ **Error Handling**: Comprehensive error handling for:
  - Permission denied
  - Location services disabled
  - Network errors
  - Timeout scenarios
- ✅ **Runtime Permissions**: Requests location permissions at runtime (Android 6.0+)
- ✅ **Map Display**: Shows user location and nearby places with markers using `react-native-maps`
- ✅ **Interactive Markers**: Tap markers to see place name and distance in Alert dialog
- ✅ **Type Safety**: Uses Kotlin `Result` type for error handling
- ✅ **State Management**: Uses StateFlow for reactive state management

## Project Structure

```
android/app/src/main/java/com/locationmap/
├── data/
│   ├── LocationData.kt
│   └── Place.kt
├── repository/
│   ├── LocationRepository.kt
│   └── PlacesRepository.kt
├── viewmodel/
│   └── LocationViewModel.kt
├── LocationModule.kt
├── LocationPackage.kt
├── MainActivity.kt
└── MainApplication.kt

src/
└── components/
    └── MapView.js
```

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Google Maps API Key**
   - Get your Google Maps API key from [Google Cloud Console](https://console.cloud.google.com/)
   - Enable "Maps SDK for Android" API
   - Open `android/app/src/main/AndroidManifest.xml`
   - Replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual API key
   - See `GOOGLE_MAPS_API_KEY_SETUP.md` for detailed instructions

3. **Run on Android**
   ```bash
   npm run android
   ```

## Permissions

The app requires the following permissions (already configured in `AndroidManifest.xml`):
- `ACCESS_FINE_LOCATION`: For precise location
- `ACCESS_COARSE_LOCATION`: For approximate location
- `INTERNET`: For network requests (if using API for places)

## Dependencies

### React Native
- `react-native-maps`: For map display
- `react-native-safe-area-context`: For safe area handling

### Android Native
- Google Play Services Location: For location services
- Kotlin Coroutines: For async operations
- AndroidX Lifecycle: For ViewModel support

## 📝 Requirements Compliance

This project fully implements all requirements:

### ✅ Architecture Requirements
- [x] Android code follows MVVM pattern
- [x] ViewModel handles business logic & state
- [x] Repository handles location + places data
- [x] React Native handles UI only
- [x] No business or location logic in React Native

### ✅ React Native Requirements
- [x] Display map using `react-native-maps`
- [x] Show markers for nearby places
- [x] Marker tap → show name + distance

### ✅ Android Native Requirements
- [x] Fetch current location using Android APIs
- [x] Handle runtime permissions
- [x] Fetch nearby places (mock data implemented)
- [x] Expose data to RN via Native Module

### ✅ Rules Compliance
- [x] MVVM separation is clear
- [x] Async operations only (no blocking calls)
- [x] Handle error states (permission denied / location off)

See `REQUIREMENTS_CHECKLIST.md` for detailed verification.

## 🚀 Future Enhancements

- Replace mock places data with real API integration (Google Places API, etc.)
- Add caching for places data
- Implement location updates in real-time
- Add search functionality
- Support for iOS native module
- Add unit tests for ViewModel and Repository layers
