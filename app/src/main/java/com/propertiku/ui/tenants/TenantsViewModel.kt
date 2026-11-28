package com.propertiku.ui.tenants

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.model.*
import com.propertiku.data.repository.TenantRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class TenantsViewModel @Inject constructor(
    private val repository: TenantRepository
) : ViewModel() {

    private val _searchQuery = MutableStateFlow("")
    private val _filterStatus = MutableStateFlow<TenantStatus?>(null)

    val tenants: StateFlow<List<Tenant>> = combine(
        repository.getAll(),
        _searchQuery,
        _filterStatus
    ) { all, query, status ->
        all.filter { tenant ->
            val matchesQuery = query.isEmpty() ||
                    tenant.fullName.contains(query, ignoreCase = true) ||
                    tenant.email.contains(query, ignoreCase = true)
            val matchesStatus = status == null || tenant.status == status
            matchesQuery && matchesStatus
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    init { viewModelScope.launch { repository.refresh() } }

    fun setSearch(query: String) { _searchQuery.value = query }
    fun setStatusFilter(status: TenantStatus?) { _filterStatus.value = status }
    fun getTenantById(id: String): Flow<Tenant?> = repository.getById(id)
}
