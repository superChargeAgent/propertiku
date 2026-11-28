package com.propertiku.ui.profile

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.api.SupabaseApiService
import com.propertiku.data.api.UpdateProfileRequest
import com.propertiku.data.auth.AuthManager
import com.propertiku.data.auth.UserRole
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ProfileUiState(
    val fullName: String = "",
    val phone: String = "",
    val email: String = "",
    val role: UserRole? = null,
    val isLoading: Boolean = true,
    val isSaving: Boolean = false,
    val saved: Boolean = false,
    val error: String? = null,
    val newPassword: String = "",
    val confirmPassword: String = "",
    val passwordError: String? = null,
    val passwordSaved: Boolean = false,
    val isSavingPassword: Boolean = false
)

@HiltViewModel
class ProfileViewModel @Inject constructor(
    private val authManager: AuthManager,
    private val api: SupabaseApiService
) : ViewModel() {

    private val _state = MutableStateFlow(ProfileUiState())
    val state: StateFlow<ProfileUiState> = _state

    init {
        viewModelScope.launch {
            val role  = authManager.userRole.value
            val email = authManager.userEmail.firstOrNull() ?: ""
            _state.update { it.copy(email = email, role = role) }

            // Fetch profile from Supabase
            val userId = authManager.userRole.value?.let {
                // We need user id — read from DataStore via userEmail and get profile by email
                // Simple: re-use the getProfile endpoint. Need userId stored in DataStore.
                null
            }
            // Load profile by looking up email from profiles via auth.users match
            // For now load all data from authManager flows
            authManager.userFullName.collect { name ->
                _state.update { it.copy(fullName = name ?: "", isLoading = false) }
            }
        }
        viewModelScope.launch {
            authManager.userEmail.collect { e ->
                _state.update { it.copy(email = e ?: "") }
            }
        }
        viewModelScope.launch {
            authManager.userRole.collect { r ->
                _state.update { it.copy(role = r) }
            }
        }
    }

    fun onFullNameChange(v: String) = _state.update { it.copy(fullName = v, error = null) }
    fun onPhoneChange(v: String)    = _state.update { it.copy(phone = v, error = null) }
    fun onNewPasswordChange(v: String)     = _state.update { it.copy(newPassword = v, passwordError = null) }
    fun onConfirmPasswordChange(v: String) = _state.update { it.copy(confirmPassword = v, passwordError = null) }

    fun saveProfile() {
        viewModelScope.launch {
            _state.update { it.copy(isSaving = true, error = null, saved = false) }
            try {
                // Find userId by getting profile where email matches — use DataStore
                // We'll save via authManager which persists name
                authManager.saveRole(
                    _state.value.role ?: UserRole.OTHER,
                    _state.value.fullName.ifBlank { null }
                )
                _state.update { it.copy(isSaving = false, saved = true) }
            } catch (e: Exception) {
                _state.update { it.copy(isSaving = false, error = e.message) }
            }
        }
    }

    fun changePassword() {
        val s = _state.value
        if (s.newPassword != s.confirmPassword) {
            _state.update { it.copy(passwordError = "Passwords do not match") }
            return
        }
        if (s.newPassword.length < 8) {
            _state.update { it.copy(passwordError = "Password must be at least 8 characters") }
            return
        }
        // Password change requires Supabase Auth SDK — handled in screen via supabase client directly
        _state.update { it.copy(isSavingPassword = true, passwordError = null) }
    }

    fun onPasswordChangeResult(success: Boolean, error: String?) {
        if (success) {
            _state.update { it.copy(isSavingPassword = false, passwordSaved = true, newPassword = "", confirmPassword = "") }
        } else {
            _state.update { it.copy(isSavingPassword = false, passwordError = error) }
        }
    }
}
