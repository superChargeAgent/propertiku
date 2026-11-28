package com.propertiku.ui.dashboard

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.model.*
import com.propertiku.data.repository.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class DashboardStats(
    val totalProperties: Int = 0,
    val occupiedProperties: Int = 0,
    val availableProperties: Int = 0,
    val totalTenants: Int = 0,
    val activeTenants: Int = 0,
    val totalOwners: Int = 0,
    val openMaintenanceRequests: Int = 0,
    val urgentMaintenanceRequests: Int = 0,
    val monthlyRevenue: Double = 0.0,
    val pendingPayments: Int = 0,
    val overduePayments: Int = 0,
    val recentMaintenanceRequests: List<MaintenanceRequest> = emptyList(),
    val recentPayments: List<Payment> = emptyList(),
    val isLoading: Boolean = false
)

@HiltViewModel
class DashboardViewModel @Inject constructor(
    private val propertyRepo: PropertyRepository,
    private val tenantRepo: TenantRepository,
    private val maintenanceRepo: MaintenanceRepository,
    private val paymentRepo: PaymentRepository,
    private val api: com.propertiku.data.api.SupabaseApiService
) : ViewModel() {

    private val _ownersCount = MutableStateFlow(0)

    val stats: StateFlow<DashboardStats> = combine(
        propertyRepo.getAll(),
        tenantRepo.getAll(),
        maintenanceRepo.getAll(),
        paymentRepo.getAll(),
        _ownersCount
    ) { args ->
        @Suppress("UNCHECKED_CAST")
        val properties  = args[0] as List<Property>
        val tenants     = args[1] as List<Tenant>
        val maintenance = args[2] as List<MaintenanceRequest>
        val payments    = args[3] as List<Payment>
        val ownersCount = args[4] as Int
        DashboardStats(
            totalProperties = properties.size,
            occupiedProperties = properties.count { it.status == PropertyStatus.OCCUPIED },
            availableProperties = properties.count { it.status == PropertyStatus.AVAILABLE },
            totalTenants = tenants.size,
            activeTenants = tenants.count { it.status == TenantStatus.ACTIVE },
            totalOwners = ownersCount,
            openMaintenanceRequests = maintenance.count { it.status == MaintenanceStatus.OPEN || it.status == MaintenanceStatus.IN_PROGRESS },
            urgentMaintenanceRequests = maintenance.count { it.priority == MaintenancePriority.URGENT && it.status != MaintenanceStatus.COMPLETED },
            monthlyRevenue = payments.filter { it.status == PaymentStatus.PAID && it.type == PaymentType.RENT }.sumOf { it.amount },
            pendingPayments = payments.count { it.status == PaymentStatus.PENDING },
            overduePayments = payments.count { it.status == PaymentStatus.OVERDUE },
            recentMaintenanceRequests = maintenance
                .filter { it.status != MaintenanceStatus.COMPLETED }
                .sortedByDescending { it.createdAt }
                .take(3),
            recentPayments = payments
                .sortedByDescending { it.dueDate }
                .take(4)
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), DashboardStats(isLoading = true))

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            propertyRepo.refresh()
            tenantRepo.refresh()
            maintenanceRepo.refresh()
            paymentRepo.refresh()
            runCatching {
                val res = api.getOwners()
                _ownersCount.value = res.body()?.size ?: 0
            }
        }
    }
}
