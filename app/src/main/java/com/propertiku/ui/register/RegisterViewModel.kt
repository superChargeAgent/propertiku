package com.propertiku.ui.register

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.auth.AuthManager
import com.propertiku.data.auth.UserRole
import com.propertiku.data.api.SupabaseApiService
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

enum class RegisterStep { ROLE, DETAILS }

data class RegisterUiState(
    val step: RegisterStep = RegisterStep.ROLE,
    val selectedRole: UserRole? = null,
    val fullName: String = "",
    val phone: String = "",
    val email: String = "",
    val password: String = "",
    val confirmPassword: String = "",
    val isLoading: Boolean = false,
    val error: String? = null
)

@HiltViewModel
class RegisterViewModel @Inject constructor(
    private val authManager: AuthManager,
    private val api: SupabaseApiService
) : ViewModel() {

    private val _uiState = MutableStateFlow(RegisterUiState())
    val uiState: StateFlow<RegisterUiState> = _uiState

    private val _registerSuccess = MutableStateFlow(false)
    val registerSuccess: StateFlow<Boolean> = _registerSuccess

    fun selectRole(role: UserRole) {
        _uiState.value = _uiState.value.copy(selectedRole = role, step = RegisterStep.DETAILS)
    }

    fun goBack() {
        _uiState.value = _uiState.value.copy(step = RegisterStep.ROLE, error = null)
    }

    fun onFullNameChange(v: String)        { _uiState.value = _uiState.value.copy(fullName = v, error = null) }
    fun onPhoneChange(v: String)           { _uiState.value = _uiState.value.copy(phone = v) }
    fun onEmailChange(v: String)           { _uiState.value = _uiState.value.copy(email = v, error = null) }
    fun onPasswordChange(v: String)        { _uiState.value = _uiState.value.copy(password = v, error = null) }
    fun onConfirmPasswordChange(v: String) { _uiState.value = _uiState.value.copy(confirmPassword = v, error = null) }

    fun register() {
        val s = _uiState.value
        when {
            s.fullName.isBlank()         -> { _uiState.value = s.copy(error = "Full name is required"); return }
            s.email.isBlank()            -> { _uiState.value = s.copy(error = "Email is required"); return }
            s.password.length < 8        -> { _uiState.value = s.copy(error = "Password must be at least 8 characters"); return }
            s.password != s.confirmPassword -> { _uiState.value = s.copy(error = "Passwords do not match"); return }
        }

        viewModelScope.launch {
            _uiState.value = s.copy(isLoading = true, error = null)

            // Sign up via auth
            val signUpResult = authManager.signUp(s.email, s.password, s.fullName)
            signUpResult.onFailure { e ->
                val msg = when {
                    e.message?.contains("already registered") == true -> "An account with this email already exists"
                    e.message?.contains("422") == true                -> "Invalid email format"
                    else -> "Registration failed. Please try again."
                }
                _uiState.value = _uiState.value.copy(isLoading = false, error = msg)
                return@launch
            }

            // Save role
            val role = s.selectedRole ?: UserRole.OTHER
            authManager.saveRole(role, s.fullName)

            _uiState.value = _uiState.value.copy(isLoading = false)
            _registerSuccess.value = true
        }
    }

    fun clearSuccess() {
        _registerSuccess.value = false
    }
}
