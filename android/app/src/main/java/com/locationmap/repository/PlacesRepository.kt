package com.locationmap.repository

import android.location.Location
import com.locationmap.data.LocationData
import com.locationmap.data.Place
import kotlin.math.*

class PlacesRepository {
    
    suspend fun getNearbyPlaces(userLocation: LocationData): List<Place> {
        // Mock nearby places data
        // In a real app, this would fetch from an API
        val mockPlaces = listOf(
            Place("1", "Coffee Shop", 37.7749, -122.4194, 0.0),
            Place("2", "Restaurant", 37.7849, -122.4094, 0.0),
            Place("3", "Park", 37.7649, -122.4294, 0.0),
            Place("4", "Mall", 37.7949, -122.3994, 0.0),
            Place("5", "Library", 37.7549, -122.4394, 0.0)
        )

        // Calculate distances and return places
        return mockPlaces.map { place ->
            val distance = calculateDistance(
                userLocation.latitude,
                userLocation.longitude,
                place.latitude,
                place.longitude
            )
            place.copy(distance = distance)
        }.sortedBy { it.distance }
    }

    private fun calculateDistance(
        lat1: Double,
        lon1: Double,
        lat2: Double,
        lon2: Double
    ): Double {
        val results = FloatArray(1)
        Location.distanceBetween(lat1, lon1, lat2, lon2, results)
        return results[0].toDouble() / 1000.0 // Convert to kilometers
    }
}

