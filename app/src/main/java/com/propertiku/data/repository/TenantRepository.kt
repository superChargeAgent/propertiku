package com.propertiku.data.repository

import com.propertiku.data.api.SupabaseApiService
import com.propertiku.data.model.*
import kotlinx.coroutines.flow.*
import javax.inject.Inject
import javax.inject.Singleton

private fun com.propertiku.data.api.TenantDto.toModel() = Tenant(
    id                    = id,
    firstName             = firstName,
    lastName              = lastName,
    email                 = email,
    phone                 = phone,
    propertyId            = propertyId,
    unitNumber            = unitNumber ?: "",
    leaseStart            = leaseStart,
    leaseEnd              = leaseEnd,
    monthlyRent           = monthlyRent,
    securityDeposit       = securityDeposit,
    status                = runCatching { TenantStatus.valueOf(status) }.getOrDefault(TenantStatus.PENDING),
    emergencyContactName  = emergencyContactName ?: "",
    emergencyContactPhone = emergencyContactPhone ?: ""
)

@Singleton
class TenantRepository @Inject constructor(
    private val api: SupabaseApiService
) {
    private val _cache = MutableStateFlow<List<Tenant>>(emptyList())

    fun getAll(): Flow<List<Tenant>> = _cache

    fun getById(id: String): Flow<Tenant?> = _cache.map { it.firstOrNull { t -> t.id == id } }

    fun getByProperty(propertyId: String): Flow<List<Tenant>> =
        _cache.map { it.filter { t -> t.propertyId == propertyId } }

    suspend fun refresh() {
        val response = api.getTenants()
        if (response.isSuccessful) {
            _cache.value = response.body()?.map { it.toModel() } ?: emptyList()
        }
    }

    suspend fun upsert(tenant: Tenant) {
        val body = mapOf(
            "property_id"              to tenant.propertyId,
            "first_name"               to tenant.firstName,
            "last_name"                to tenant.lastName,
            "email"                    to tenant.email,
            "phone"                    to tenant.phone,
            "unit_number"              to tenant.unitNumber,
            "lease_start"              to tenant.leaseStart,
            "lease_end"                to tenant.leaseEnd,
            "monthly_rent"             to tenant.monthlyRent,
            "security_deposit"         to tenant.securityDeposit,
            "status"                   to tenant.status.name,
            "emergency_contact_name"   to tenant.emergencyContactName,
            "emergency_contact_phone"  to tenant.emergencyContactPhone
        )
        val response = api.createTenant(body)
        if (response.isSuccessful) refresh()
    }

    suspend fun delete(id: String) {
        _cache.value = _cache.value.filterNot { it.id == id }
    }
}
