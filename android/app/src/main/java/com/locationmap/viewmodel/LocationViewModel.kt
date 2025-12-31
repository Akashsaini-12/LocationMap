package com.locationmap.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.locationmap.data.LocationData
import com.locationmap.data.Place
import com.locationmap.repository.LocationRepository
import com.locationmap.repository.PlacesRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class LocationViewModel(application: Application) : AndroidViewModel(application) {
    private val locationRepository = LocationRepository(application)
    private val placesRepository = PlacesRepository()

    private val _locationState = MutableStateFlow<LocationState>(LocationState.Idle)
    val locationState: StateFlow<LocationState> = _locationState

    private val _placesState = MutableStateFlow<List<Place>>(emptyList())
    val placesState: StateFlow<List<Place>> = _placesState

    suspend fun fetchLocationAndPlaces(): Result<Pair<LocationData, List<Place>>> {
        return try {
            _locationState.value = LocationState.Loading

            val locationResult = locationRepository.getCurrentLocation()
            locationResult.fold(
                onSuccess = { location ->
                    _locationState.value = LocationState.Success(location)
                    val places = fetchNearbyPlaces(location)
                    _placesState.value = places
                    Result.success(Pair(location, places))
                },
                onFailure = { error ->
                    val errorMessage = error.message ?: "Unknown error"
                    _locationState.value = LocationState.Error(errorMessage)
                    Result.failure(error)
                }
            )
        } catch (e: Exception) {
            _locationState.value = LocationState.Error(e.message ?: "Unknown error")
            Result.failure(e)
        }
    }

    fun fetchLocationAndPlacesAsync() {
        viewModelScope.launch {
            fetchLocationAndPlaces()
        }
    }

    private suspend fun fetchNearbyPlaces(location: LocationData): List<Place> {
        return try {
            placesRepository.getNearbyPlaces(location)
        } catch (e: Exception) {
            _locationState.value = LocationState.Error("Failed to fetch places: ${e.message}")
            emptyList()
        }
    }

    fun hasLocationPermission(): Boolean {
        return locationRepository.hasLocationPermission()
    }

    fun isLocationEnabled(): Boolean {
        return locationRepository.isLocationEnabled()
    }
}

sealed class LocationState {
    object Idle : LocationState()
    object Loading : LocationState()
    data class Success(val location: LocationData) : LocationState()
    data class Error(val message: String) : LocationState()
}

