package com.propertiku.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey

enum class PropertyStatus { AVAILABLE, OCCUPIED, MAINTENANCE }
enum class PropertyType { APARTMENT, HOUSE, CONDO, COMMERCIAL }

@Entity(tableName = "properties")
data class Property(
    @PrimaryKey val id: String,
    val name: String,
    val address: String,
    val city: String,
    val state: String,
    val zipCode: String,
    val type: PropertyType,
    val status: PropertyStatus,
    val bedrooms: Int,
    val bathrooms: Double,
    val squareFeet: Int,
    val monthlyRent: Double,
    val imageUrl: String = "",
    val description: String = "",
    val yearBuilt: Int = 2000
)
