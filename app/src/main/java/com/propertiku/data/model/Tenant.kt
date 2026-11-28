package com.propertiku.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey

enum class TenantStatus { ACTIVE, INACTIVE, PENDING }

@Entity(tableName = "tenants")
data class Tenant(
    @PrimaryKey val id: String,
    val firstName: String,
    val lastName: String,
    val email: String,
    val phone: String,
    val propertyId: String,
    val unitNumber: String = "",
    val leaseStart: String,
    val leaseEnd: String,
    val monthlyRent: Double,
    val securityDeposit: Double,
    val status: TenantStatus,
    val avatarUrl: String = "",
    val emergencyContactName: String = "",
    val emergencyContactPhone: String = ""
) {
    val fullName: String get() = "$firstName $lastName"
}
