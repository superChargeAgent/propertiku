package com.propertiku.data.repository

import com.propertiku.data.api.SupabaseApiService
import com.propertiku.data.model.*
import kotlinx.coroutines.flow.*
import javax.inject.Inject
import javax.inject.Singleton

private fun com.propertiku.data.api.MaintenanceRequestDto.toModel() = MaintenanceRequest(
    id             = id,
    propertyId     = propertyId,
    tenantId       = tenantId ?: "",
    title          = title,
    description    = description,
    category       = runCatching { MaintenanceCategory.valueOf(category) }.getOrDefault(MaintenanceCategory.OTHER),
    priority       = runCatching { MaintenancePriority.valueOf(priority) }.getOrDefault(MaintenancePriority.MEDIUM),
    status         = runCatching { MaintenanceStatus.valueOf(status) }.getOrDefault(MaintenanceStatus.OPEN),
    createdAt      = createdAt.take(10),
    updatedAt      = updatedAt.take(10),
    scheduledDate  = scheduledDate,
    completedDate  = completedDate,
    assignedTo     = assignedTo,
    estimatedCost  = estimatedCost,
    actualCost     = actualCost
)

@Singleton
class MaintenanceRepository @Inject constructor(
    private val api: SupabaseApiService
) {
    private val _cache = MutableStateFlow<List<MaintenanceRequest>>(emptyList())

    fun getAll(): Flow<List<MaintenanceRequest>> = _cache

    fun getById(id: String): Flow<MaintenanceRequest?> =
        _cache.map { it.firstOrNull { r -> r.id == id } }

    fun getByProperty(propertyId: String): Flow<List<MaintenanceRequest>> =
        _cache.map { it.filter { r -> r.propertyId == propertyId } }

    fun getByStatus(status: MaintenanceStatus): Flow<List<MaintenanceRequest>> =
        _cache.map { it.filter { r -> r.status == status } }

    suspend fun refresh() {
        val response = api.getMaintenanceRequests()
        if (response.isSuccessful) {
            _cache.value = response.body()?.map { it.toModel() } ?: emptyList()
        }
    }

    suspend fun upsert(request: MaintenanceRequest) {
        val existing = _cache.value.firstOrNull { it.id == request.id }
        if (existing != null) {
            val updates = mapOf(
                "status"         to request.status.name,
                "priority"       to request.priority.name,
                "assigned_to"    to request.assignedTo,
                "estimated_cost" to request.estimatedCost,
                "actual_cost"    to request.actualCost,
                "scheduled_date" to request.scheduledDate,
                "completed_date" to request.completedDate
            )
            val response = api.updateMaintenanceRequest("eq.${request.id}", updates)
            if (response.isSuccessful) refresh()
        } else {
            val body = mapOf(
                "property_id"  to request.propertyId,
                "tenant_id"    to request.tenantId,
                "title"        to request.title,
                "description"  to request.description,
                "category"     to request.category.name,
                "priority"     to request.priority.name,
                "status"       to request.status.name
            )
            val response = api.createMaintenanceRequest(body)
            if (response.isSuccessful) refresh()
        }
    }
}
