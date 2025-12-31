import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Alert, ActivityIndicator, Linking } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { NativeModules, PermissionsAndroid, Platform } from 'react-native';

const { LocationModule } = NativeModules;

const MapViewComponent = () => {
  const [location, setLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mapError, setMapError] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        const hasPermission = await LocationModule.hasLocationPermission();
        
        if (!hasPermission) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
              title: 'Location Permission',
              message: 'This app needs access to your location to show nearby places.',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            }
          );

          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            setError('Location permission denied. Please grant location permission to use this app.');
            setLoading(false);
            return;
          }
        }
      }

      fetchLocationAndPlaces();
    } catch (err) {
      setError(err.message || 'Failed to request permission');
      setLoading(false);
    }
  };

  const fetchLocationAndPlaces = async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await LocationModule.getCurrentLocationAndPlaces();
      
      if (result && result.location) {
        setLocation({
          latitude: result.location.latitude,
          longitude: result.location.longitude,
        });

        if (result.places) {
          const placesArray = [];
          for (let i = 0; i < result.places.length; i++) {
            placesArray.push(result.places[i]);
          }
          setPlaces(placesArray);
        }
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch location';
      
      // Only show location disabled error if it's specifically about location services being disabled
      // Don't show it for other errors like permission denied or timeout
      if (errorMessage.includes('Location services are disabled')) {
        setError('Location services are disabled. Please enable location services in your device settings.');
        Alert.alert(
          'Location Services Disabled',
          'Please enable location services in your device settings to use this app.',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Open Settings', 
              onPress: () => {
                if (Platform.OS === 'android') {
                  Linking.openSettings();
                }
              }
            }
          ]
        );
      } else if (errorMessage.includes('permission')) {
        setError('Location permission is required. Please grant location permission to use this app.');
      } else if (errorMessage.includes('Unable to get location') || errorMessage.includes('timeout')) {
        setError('Unable to get your location. Please make sure location services are enabled and try again.');
      } else {
        setError(errorMessage);
        Alert.alert('Error', errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMarkerPress = (place) => {
    setSelectedPlace(place);
    Alert.alert(
      place.name,
      `Distance: ${place.distance.toFixed(2)} km`,
      [{ text: 'OK', onPress: () => setSelectedPlace(null) }]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  if (error) {
    const isLocationDisabled = error.includes('disabled') || error.includes('Location services');
    
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        {isLocationDisabled && (
          <Text style={styles.instructionText}>
            Go to Settings → Location → Turn on Location
          </Text>
        )}
        <View style={styles.buttonContainer}>
          {isLocationDisabled && (
            <Text 
              style={styles.settingsButton} 
              onPress={() => {
                if (Platform.OS === 'android') {
                  Linking.openSettings();
                }
              }}
            >
              Open Settings
            </Text>
          )}
          <Text style={styles.retryText} onPress={fetchLocationAndPlaces}>
            Tap to retry
          </Text>
        </View>
      </View>
    );
  }

  if (!location) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Location not available</Text>
        <Text style={styles.retryText} onPress={fetchLocationAndPlaces}>
          Tap to retry
        </Text>
      </View>
    );
  }

  const handleMapReady = () => {
    console.log('✅ Map loaded successfully');
    console.log('📍 Current location:', location);
    setMapError(null);
    
    // Force map to show region after a small delay
    if (mapRef.current && location) {
      setTimeout(() => {
        mapRef.current?.animateToRegion({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }, 1000);
      }, 500);
    }
  };

  const handleMapError = (error) => {
    console.error('❌ Map error:', error);
    console.error('❌ Error details:', JSON.stringify(error, null, 2));
    const errorMessage = error?.message || error?.nativeEvent?.message || 'Unknown map error';
    
    // Check for API key related errors
    if (errorMessage.includes('API') || errorMessage.includes('key') || errorMessage.includes('authorization') || errorMessage.includes('denied')) {
      setMapError('Google Maps API key error. Please check your API key configuration.');
      Alert.alert(
        'Map API Key Error',
        'There is an issue with your Google Maps API key. Please verify:\n\n' +
        '1. API key is correct in AndroidManifest.xml\n' +
        '2. Maps SDK for Android is enabled in Google Cloud Console\n' +
        '3. API key restrictions allow your app\n' +
        '4. Billing is enabled on your Google Cloud project\n\n' +
        'Run: npm run test-api-key',
        [{ text: 'OK' }]
      );
    } else {
      setMapError(errorMessage);
    }
  };

  // Show map error if it occurs
  if (mapError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Map Error</Text>
        <Text style={styles.errorText}>{mapError}</Text>
        <Text style={styles.instructionText}>
          Please check your Google Maps API key configuration.
        </Text>
        <Text style={styles.retryText} onPress={() => {
          setMapError(null);
          if (mapRef.current) {
            mapRef.current.animateToRegion({
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            });
          }
        }}>
          Tap to retry
        </Text>
      </View>
    );
  }

  // Fallback region (Delhi, India) if location is not available
  const defaultRegion = {
    latitude: 28.6139,
    longitude: 77.2090,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  const mapRegion = location ? {
    latitude: location.latitude,
    longitude: location.longitude,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  } : defaultRegion;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? 'google' : undefined}
        initialRegion={mapRegion}
        showsUserLocation={true}
        showsMyLocationButton={true}
        loadingEnabled={true}
        loadingIndicatorColor="#0066cc"
        mapType="standard"
        onMapReady={handleMapReady}
        onError={handleMapError}
        onMapLoaded={handleMapReady}
        onLayout={() => {
          console.log('🗺️ Map layout rendered');
        }}
      >
        {places.map((place) => (
          <Marker
            key={place.id}
            coordinate={{
              latitude: place.latitude,
              longitude: place.longitude,
            }}
            title={place.name}
            description={`${place.distance.toFixed(2)} km away`}
            onPress={() => handleMarkerPress(place)}
          />
        ))}
      </MapView>
     
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  map: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  debugOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 8,
    borderRadius: 5,
    zIndex: 1000,
  },
  debugText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 10,
  },
  retryText: {
    fontSize: 14,
    color: '#0066cc',
    textDecorationLine: 'underline',
    marginTop: 10,
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  settingsButton: {
    fontSize: 16,
    color: '#fff',
    backgroundColor: '#0066cc',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
    marginBottom: 10,
    fontWeight: 'bold',
  },
});

export default MapViewComponent;

