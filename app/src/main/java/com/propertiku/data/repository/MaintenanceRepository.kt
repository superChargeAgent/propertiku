package com.propertiku.data.repository

import com.propertiku.data.model.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class MaintenanceRepository @Inject constructor() {

    private val _requests = MutableStateFlow(mockRequests())

    fun getAll(): Flow<List<MaintenanceRequest>> = _requests

    fun getById(id: String): Flow<MaintenanceRequest?> = _requests.map { list ->
        list.firstOrNull { it.id == id }
    }

    fun getByProperty(propertyId: String): Flow<List<MaintenanceRequest>> = _requests.map { list ->
        list.filter { it.propertyId == propertyId }
    }

    fun getByStatus(status: MaintenanceStatus): Flow<List<MaintenanceRequest>> = _requests.map { list ->
        list.filter { it.status == status }
    }

    fun upsert(request: MaintenanceRequest) {
        _requests.value = _requests.value
            .filterNot { it.id == request.id } + request
    }

    private fun mockRequests() = listOf(
        MaintenanceRequest(
            id = "m1",
            propertyId = "p1",
            tenantId = "t1",
            title = "Leaking Kitchen Faucet",
            description = "The kitchen faucet has been dripping continuously for 3 days. Water waste is significant.",
            category = MaintenanceCategory.PLUMBING,
            priority = MaintenancePriority.MEDIUM,
            status = MaintenanceStatus.IN_PROGRESS,
            createdAt = "2024-11-20",
            updatedAt = "2024-11-22",
            scheduledDate = "2024-11-25",
            assignedTo = "Mike's Plumbing Co.",
            estimatedCost = 150.0
        ),
        MaintenanceRequest(
            id = "m2",
            propertyId = "p3",
            tenantId = "t2",
            title = "AC Unit Not Cooling",
            description = "The air conditioning unit stopped cooling properly. Inside temperature reaching 85°F.",
            category = MaintenanceCategory.HVAC,
            priority = MaintenancePriority.HIGH,
            status = MaintenanceStatus.OPEN,
            createdAt = "2024-11-24",
            updatedAt = "2024-11-24",
            estimatedCost = 400.0
        ),
        MaintenanceRequest(
            id = "m3",
            propertyId = "p4",
            tenantId = "t4",
            title = "Electrical Outlet Sparking",
            description = "Bathroom outlet is sparking when plugging in devices. Potentially hazardous.",
            category = MaintenanceCategory.ELECTRICAL,
            priority = MaintenancePriority.URGENT,
            status = MaintenanceStatus.IN_PROGRESS,
            createdAt = "2024-11-23",
            updatedAt = "2024-11-23",
            scheduledDate = "2024-11-24",
            assignedTo = "Quick Electric LLC",
            estimatedCost = 200.0
        ),
        MaintenanceRequest(
            id = "m4",
            propertyId = "p1",
            tenantId = "t1",
            title = "Broken Garage Door Spring",
            description = "The garage door spring snapped. Door cannot be opened or closed manually.",
            category = MaintenanceCategory.STRUCTURAL,
            priority = MaintenancePriority.HIGH,
            status = MaintenanceStatus.COMPLETED,
            createdAt = "2024-11-10",
            updatedAt = "2024-11-15",
            completedDate = "2024-11-15",
            assignedTo = "Pro Garage Services",
            estimatedCost = 350.0,
            actualCost = 320.0
        ),
        MaintenanceRequest(
            id = "m5",
            propertyId = "p5",
            tenantId = "t3",
            title = "Pest Control - Rodents",
            description = "Evidence of rodent activity in the storage room. Droppings found near HVAC unit.",
            category = MaintenanceCategory.PEST_CONTROL,
            priority = MaintenancePriority.HIGH,
            status = MaintenanceStatus.OPEN,
            createdAt = "2024-11-26",
            updatedAt = "2024-11-26",
            estimatedCost = 500.0
        )
    )
}
