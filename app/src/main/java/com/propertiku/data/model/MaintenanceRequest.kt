package com.propertiku.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey

enum class MaintenancePriority { LOW, MEDIUM, HIGH, URGENT }
enum class MaintenanceStatus { OPEN, IN_PROGRESS, COMPLETED, CANCELLED }
enum class MaintenanceCategory { PLUMBING, ELECTRICAL, HVAC, APPLIANCE, STRUCTURAL, PEST_CONTROL, OTHER }

@Entity(tableName = "maintenance_requests")
data class MaintenanceRequest(
    @PrimaryKey val id: String,
    val propertyId: String,
    val tenantId: String,
    val title: String,
    val description: String,
    val category: MaintenanceCategory,
    val priority: MaintenancePriority,
    val status: MaintenanceStatus,
    val createdAt: String,
    val updatedAt: String,
    val scheduledDate: String? = null,
    val completedDate: String? = null,
    val assignedTo: String? = null,
    val estimatedCost: Double? = null,
    val actualCost: Double? = null,
    val imageUrls: List<String> = emptyList()
)
