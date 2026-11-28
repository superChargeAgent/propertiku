package com.propertiku.ui.owners

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.api.ProfileDto
import com.propertiku.data.api.SupabaseApiService
import com.propertiku.data.model.*
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class OwnerDetailState(
    val profile: ProfileDto? = null,
    val properties: List<Property> = emptyList(),
    val tenants: List<Tenant> = emptyList(),
    val isLoading: Boolean = true
)

@HiltViewModel
class OwnerDetailViewModel @Inject constructor(
    private val api: SupabaseApiService,
    savedStateHandle: SavedStateHandle
) : ViewModel() {

    private val ownerId: String = savedStateHandle["ownerId"] ?: ""

    private val _state = MutableStateFlow(OwnerDetailState())
    val state: StateFlow<OwnerDetailState> = _state

    init { load() }

    private fun load() {
        viewModelScope.launch {
            try {
                val profileRes = api.getProfile("eq.$ownerId")
                val propsRes   = api.getProperties()
                val ownedProps = (propsRes.body() ?: emptyList())
                    .filter { it.ownerId == ownerId }
                    .map { dto ->
                        Property(
                            id          = dto.id,
                            name        = dto.name,
                            address     = dto.address,
                            city        = dto.city,
                            state       = dto.state,
                            zipCode     = dto.zipCode,
                            type        = runCatching { PropertyType.valueOf(dto.type) }.getOrDefault(PropertyType.APARTMENT),
                            status      = runCatching { PropertyStatus.valueOf(dto.status) }.getOrDefault(PropertyStatus.AVAILABLE),
                            bedrooms    = dto.bedrooms,
                            bathrooms   = dto.bathrooms,
                            squareFeet  = dto.squareFeet,
                            monthlyRent = dto.monthlyRent,
                            description = dto.description,
                            yearBuilt   = dto.yearBuilt ?: 2000,
                            imageUrl    = dto.imageUrl ?: ""
                        )
                    }

                val tenants = ownedProps.flatMap { prop ->
                    val res = api.getTenantsByProperty("eq.${prop.id}")
                    (res.body() ?: emptyList()).map { dto ->
                        Tenant(
                            id                    = dto.id,
                            firstName             = dto.firstName,
                            lastName              = dto.lastName,
                            email                 = dto.email,
                            phone                 = dto.phone,
                            propertyId            = dto.propertyId,
                            unitNumber            = dto.unitNumber ?: "",
                            leaseStart            = dto.leaseStart,
                            leaseEnd              = dto.leaseEnd,
                            monthlyRent           = dto.monthlyRent,
                            securityDeposit       = dto.securityDeposit,
                            status                = runCatching { TenantStatus.valueOf(dto.status) }.getOrDefault(TenantStatus.PENDING),
                            emergencyContactName  = dto.emergencyContactName ?: "",
                            emergencyContactPhone = dto.emergencyContactPhone ?: ""
                        )
                    }
                }

                _state.value = OwnerDetailState(
                    profile    = profileRes.body()?.firstOrNull(),
                    properties = ownedProps,
                    tenants    = tenants,
                    isLoading  = false
                )
            } catch (_: Exception) {
                _state.value = _state.value.copy(isLoading = false)
            }
        }
    }
}
