package com.locationmap

import com.facebook.react.bridge.*
import com.locationmap.data.LocationData
import com.locationmap.data.Place
import com.locationmap.viewmodel.LocationViewModel
import kotlinx.coroutines.*

class LocationModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    private val coroutineScope = CoroutineScope(Dispatchers.Main + SupervisorJob())

    override fun getName(): String {
        return "LocationModule"
    }

    @ReactMethod
    fun getCurrentLocationAndPlaces(promise: Promise) {
        val activity = reactApplicationContext.currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "Activity is null")
            return
        }

        val viewModel = LocationViewModel(activity.application)
        
        coroutineScope.launch {
            try {
                val result = viewModel.fetchLocationAndPlaces()
                
                result.fold(
                    onSuccess = { (location, places) ->
                        val resultMap = WritableNativeMap().apply {
                            putMap("location", createLocationMap(location))
                            putArray("places", createPlacesArray(places))
                        }
                        promise.resolve(resultMap)
                    },
                    onFailure = { error ->
                        promise.reject("LOCATION_ERROR", error.message ?: "Unknown error")
                    }
                )
            } catch (e: Exception) {
                promise.reject("EXCEPTION", e.message ?: "Unknown error")
            }
        }
    }

    @ReactMethod
    fun hasLocationPermission(promise: Promise) {
        val activity = reactApplicationContext.currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "Activity is null")
            return
        }

        val viewModel = LocationViewModel(activity.application)
        promise.resolve(viewModel.hasLocationPermission())
    }

    @ReactMethod
    fun isLocationEnabled(promise: Promise) {
        val activity = reactApplicationContext.currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "Activity is null")
            return
        }

        val viewModel = LocationViewModel(activity.application)
        promise.resolve(viewModel.isLocationEnabled())
    }

    private fun createLocationMap(location: LocationData): WritableNativeMap {
        return WritableNativeMap().apply {
            putDouble("latitude", location.latitude)
            putDouble("longitude", location.longitude)
        }
    }

    private fun createPlacesArray(places: List<Place>): WritableNativeArray {
        val array = WritableNativeArray()
        places.forEach { place ->
            val placeMap = WritableNativeMap().apply {
                putString("id", place.id)
                putString("name", place.name)
                putDouble("latitude", place.latitude)
                putDouble("longitude", place.longitude)
                putDouble("distance", place.distance)
            }
            array.pushMap(placeMap)
        }
        return array
    }

    override fun onCatalystInstanceDestroy() {
        super.onCatalystInstanceDestroy()
        coroutineScope.cancel()
    }
}

