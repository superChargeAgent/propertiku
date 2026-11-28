package com.propertiku.ui.maintenance

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.model.*
import com.propertiku.data.repository.MaintenanceRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class MaintenanceViewModel @Inject constructor(
    private val repository: MaintenanceRepository
) : ViewModel() {

    private val _filterStatus = MutableStateFlow<MaintenanceStatus?>(null)
    private val _filterPriority = MutableStateFlow<MaintenancePriority?>(null)
    private val _searchQuery = MutableStateFlow("")

    val requests: StateFlow<List<MaintenanceRequest>> = combine(
        repository.getAll(),
        _searchQuery,
        _filterStatus,
        _filterPriority
    ) { all, query, status, priority ->
        all.filter { req ->
            val matchesQuery = query.isEmpty() || req.title.contains(query, ignoreCase = true)
            val matchesStatus = status == null || req.status == status
            val matchesPriority = priority == null || req.priority == priority
            matchesQuery && matchesStatus && matchesPriority
        }.sortedWith(
            compareBy<MaintenanceRequest> { it.priority.ordinal }.thenByDescending { it.createdAt }
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    init { viewModelScope.launch { repository.refresh() } }

    fun setSearch(query: String) { _searchQuery.value = query }
    fun setStatusFilter(status: MaintenanceStatus?) { _filterStatus.value = status }
    fun setPriorityFilter(priority: MaintenancePriority?) { _filterPriority.value = priority }
    fun getById(id: String): Flow<MaintenanceRequest?> = repository.getById(id)
    fun updateStatus(request: MaintenanceRequest, status: MaintenanceStatus) {
        viewModelScope.launch { repository.upsert(request.copy(status = status)) }
    }
}
