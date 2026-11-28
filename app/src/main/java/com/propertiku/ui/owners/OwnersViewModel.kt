package com.propertiku.ui.owners

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.api.ProfileDto
import com.propertiku.data.api.SupabaseApiService
import com.propertiku.data.repository.PropertyRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class OwnerSummary(
    val id: String,
    val fullName: String?,
    val phone: String?,
    val propertyCount: Int,
    val propertyNames: List<String>
)

@HiltViewModel
class OwnersViewModel @Inject constructor(
    private val api: SupabaseApiService,
    private val propertyRepo: PropertyRepository
) : ViewModel() {

    private val _owners = MutableStateFlow<List<OwnerSummary>>(emptyList())
    val owners: StateFlow<List<OwnerSummary>> = _owners

    private val _isLoading = MutableStateFlow(true)
    val isLoading: StateFlow<Boolean> = _isLoading

    init { load() }

    fun load() {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                propertyRepo.refresh()
                val ownersRes  = api.getOwners()
                val propsRes   = api.getProperties()
                val properties = propsRes.body() ?: emptyList()
                _owners.value  = (ownersRes.body() ?: emptyList()).map { p ->
                    val owned = properties.filter { it.ownerId == p.id }
                    OwnerSummary(
                        id            = p.id,
                        fullName      = p.fullName,
                        phone         = p.phone,
                        propertyCount = owned.size,
                        propertyNames = owned.map { it.name }
                    )
                }
            } catch (_: Exception) {}
            _isLoading.value = false
        }
    }
}
