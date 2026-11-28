package com.propertiku.data.repository

import com.propertiku.data.model.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class TenantRepository @Inject constructor() {

    private val _tenants = MutableStateFlow(mockTenants())

    fun getAll(): Flow<List<Tenant>> = _tenants

    fun getById(id: String): Flow<Tenant?> = _tenants.map { list ->
        list.firstOrNull { it.id == id }
    }

    fun getByProperty(propertyId: String): Flow<List<Tenant>> = _tenants.map { list ->
        list.filter { it.propertyId == propertyId }
    }

    fun upsert(tenant: Tenant) {
        _tenants.value = _tenants.value
            .filterNot { it.id == tenant.id } + tenant
    }

    fun delete(id: String) {
        _tenants.value = _tenants.value.filterNot { it.id == id }
    }

    private fun mockTenants() = listOf(
        Tenant(
            id = "t1",
            firstName = "James",
            lastName = "Carter",
            email = "james.carter@email.com",
            phone = "+1 (310) 555-0101",
            propertyId = "p1",
            leaseStart = "2024-01-01",
            leaseEnd = "2024-12-31",
            monthlyRent = 4500.0,
            securityDeposit = 9000.0,
            status = TenantStatus.ACTIVE,
            emergencyContactName = "Sarah Carter",
            emergencyContactPhone = "+1 (310) 555-0102"
        ),
        Tenant(
            id = "t2",
            firstName = "Priya",
            lastName = "Sharma",
            email = "priya.sharma@email.com",
            phone = "+1 (415) 555-0201",
            propertyId = "p3",
            unitNumber = "12",
            leaseStart = "2024-03-01",
            leaseEnd = "2025-02-28",
            monthlyRent = 2800.0,
            securityDeposit = 5600.0,
            status = TenantStatus.ACTIVE
        ),
        Tenant(
            id = "t3",
            firstName = "Marcus",
            lastName = "Johnson",
            email = "marcus.j@email.com",
            phone = "+1 (213) 555-0301",
            propertyId = "p5",
            leaseStart = "2023-06-01",
            leaseEnd = "2025-05-31",
            monthlyRent = 8500.0,
            securityDeposit = 17000.0,
            status = TenantStatus.ACTIVE
        ),
        Tenant(
            id = "t4",
            firstName = "Aisha",
            lastName = "Williams",
            email = "aisha.w@email.com",
            phone = "+1 (562) 555-0401",
            propertyId = "p4",
            unitNumber = "5",
            leaseStart = "2023-11-01",
            leaseEnd = "2024-10-31",
            monthlyRent = 1900.0,
            securityDeposit = 3800.0,
            status = TenantStatus.INACTIVE
        )
    )
}
