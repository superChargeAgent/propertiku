package com.propertiku.data.repository

import com.propertiku.data.model.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PropertyRepository @Inject constructor() {

    private val _properties = MutableStateFlow(mockProperties())

    fun getAll(): Flow<List<Property>> = _properties

    fun getById(id: String): Flow<Property?> = _properties.map { list ->
        list.firstOrNull { it.id == id }
    }

    fun getByStatus(status: PropertyStatus): Flow<List<Property>> = _properties.map { list ->
        list.filter { it.status == status }
    }

    fun upsert(property: Property) {
        _properties.value = _properties.value
            .filterNot { it.id == property.id } + property
    }

    fun delete(id: String) {
        _properties.value = _properties.value.filterNot { it.id == id }
    }

    private fun mockProperties() = listOf(
        Property(
            id = "p1",
            name = "Sunset Villa",
            address = "123 Sunset Blvd",
            city = "Los Angeles",
            state = "CA",
            zipCode = "90028",
            type = PropertyType.HOUSE,
            status = PropertyStatus.OCCUPIED,
            bedrooms = 4,
            bathrooms = 3.0,
            squareFeet = 2400,
            monthlyRent = 4500.0,
            description = "Spacious villa with stunning sunset views and modern amenities.",
            yearBuilt = 2015
        ),
        Property(
            id = "p2",
            name = "Downtown Loft 4B",
            address = "456 Main St, Unit 4B",
            city = "San Francisco",
            state = "CA",
            zipCode = "94105",
            type = PropertyType.APARTMENT,
            status = PropertyStatus.AVAILABLE,
            bedrooms = 2,
            bathrooms = 2.0,
            squareFeet = 1100,
            monthlyRent = 3200.0,
            description = "Modern loft in the heart of downtown with city views.",
            yearBuilt = 2018
        ),
        Property(
            id = "p3",
            name = "Garden Condo 12",
            address = "789 Park Ave, Unit 12",
            city = "San Diego",
            state = "CA",
            zipCode = "92101",
            type = PropertyType.CONDO,
            status = PropertyStatus.OCCUPIED,
            bedrooms = 3,
            bathrooms = 2.0,
            squareFeet = 1600,
            monthlyRent = 2800.0,
            description = "Beautiful condo with private garden and pool access.",
            yearBuilt = 2010
        ),
        Property(
            id = "p4",
            name = "Harbor View Suite",
            address = "321 Harbor Dr, Suite 5",
            city = "Long Beach",
            state = "CA",
            zipCode = "90802",
            type = PropertyType.APARTMENT,
            status = PropertyStatus.MAINTENANCE,
            bedrooms = 1,
            bathrooms = 1.0,
            squareFeet = 750,
            monthlyRent = 1900.0,
            description = "Cozy studio with harbor views, currently under renovation.",
            yearBuilt = 2005
        ),
        Property(
            id = "p5",
            name = "Wilshire Commercial",
            address = "1000 Wilshire Blvd",
            city = "Los Angeles",
            state = "CA",
            zipCode = "90017",
            type = PropertyType.COMMERCIAL,
            status = PropertyStatus.OCCUPIED,
            bedrooms = 0,
            bathrooms = 2.0,
            squareFeet = 3500,
            monthlyRent = 8500.0,
            description = "Prime commercial space on Wilshire Boulevard.",
            yearBuilt = 2000
        )
    )
}
