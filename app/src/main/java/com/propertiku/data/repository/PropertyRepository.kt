package com.propertiku.data.repository

import com.propertiku.data.api.SupabaseApiService
import com.propertiku.data.model.*
import kotlinx.coroutines.flow.*
import javax.inject.Inject
import javax.inject.Singleton

// ─── Mapper ───────────────────────────────────────────────────
private fun com.propertiku.data.api.PropertyDto.toModel() = Property(
    id          = id,
    name        = name,
    address     = address,
    city        = city,
    state       = state,
    zipCode     = zipCode,
    type        = runCatching { PropertyType.valueOf(type) }.getOrDefault(PropertyType.APARTMENT),
    status      = runCatching { PropertyStatus.valueOf(status) }.getOrDefault(PropertyStatus.AVAILABLE),
    bedrooms    = bedrooms,
    bathrooms   = bathrooms,
    squareFeet  = squareFeet,
    monthlyRent = monthlyRent,
    description = description,
    yearBuilt   = yearBuilt ?: 2000,
    imageUrl    = imageUrl ?: ""
)

@Singleton
class PropertyRepository @Inject constructor(
    private val api: SupabaseApiService
) {
    private val _cache = MutableStateFlow<List<Property>>(emptyList())

    fun getAll(): Flow<List<Property>> = _cache

    fun getById(id: String): Flow<Property?> = _cache.map { it.firstOrNull { p -> p.id == id } }

    fun getByStatus(status: PropertyStatus): Flow<List<Property>> =
        _cache.map { it.filter { p -> p.status == status } }

    suspend fun refresh() {
        val response = api.getProperties()
        if (response.isSuccessful) {
            _cache.value = response.body()?.map { it.toModel() } ?: emptyList()
        }
    }

    suspend fun upsert(property: Property) {
        val body = mapOf(
            "name"         to property.name,
            "address"      to property.address,
            "city"         to property.city,
            "state"        to property.state,
            "zip_code"     to property.zipCode,
            "type"         to property.type.name,
            "status"       to property.status.name,
            "bedrooms"     to property.bedrooms,
            "bathrooms"    to property.bathrooms,
            "square_feet"  to property.squareFeet,
            "monthly_rent" to property.monthlyRent,
            "description"  to property.description,
            "year_built"   to property.yearBuilt
        )
        val response = api.createProperty(body)
        if (response.isSuccessful) refresh()
    }

    suspend fun delete(id: String) {
        api.deleteProperty("eq.$id")
        _cache.value = _cache.value.filterNot { it.id == id }
    }
}
