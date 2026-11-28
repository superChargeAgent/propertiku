package com.propertiku.ui.properties

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.model.*
import com.propertiku.data.repository.PropertyRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class PropertiesViewModel @Inject constructor(
    private val repository: PropertyRepository
) : ViewModel() {

    private val _searchQuery = MutableStateFlow("")
    private val _filterStatus = MutableStateFlow<PropertyStatus?>(null)
    private val _filterType = MutableStateFlow<PropertyType?>(null)

    val properties: StateFlow<List<Property>> = combine(
        repository.getAll(),
        _searchQuery,
        _filterStatus,
        _filterType
    ) { all, query, status, type ->
        all.filter { property ->
            val matchesQuery = query.isEmpty() ||
                    property.name.contains(query, ignoreCase = true) ||
                    property.address.contains(query, ignoreCase = true) ||
                    property.city.contains(query, ignoreCase = true)
            val matchesStatus = status == null || property.status == status
            val matchesType = type == null || property.type == type
            matchesQuery && matchesStatus && matchesType
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val selectedProperty: StateFlow<Property?> = MutableStateFlow(null)

    init { viewModelScope.launch { repository.refresh() } }

    fun setSearch(query: String) { _searchQuery.value = query }
    fun setStatusFilter(status: PropertyStatus?) { _filterStatus.value = status }
    fun setTypeFilter(type: PropertyType?) { _filterType.value = type }

    fun getPropertyById(id: String): Flow<Property?> = repository.getById(id)

    fun deleteProperty(id: String) { viewModelScope.launch { repository.delete(id) } }
}
