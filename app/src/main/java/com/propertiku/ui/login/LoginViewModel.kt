package com.propertiku.ui.login

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.api.SupabaseApiService
import com.propertiku.data.auth.AuthManager
import com.propertiku.data.auth.UserRole
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class LoginUiState(
    val email: String = "",
    val password: String = "",
    val isLoading: Boolean = false,
    val error: String? = null
)

@HiltViewModel
class LoginViewModel @Inject constructor(
    private val authManager: AuthManager,
    private val api: SupabaseApiService
) : ViewModel() {

    private val _uiState = MutableStateFlow(LoginUiState())
    val uiState: StateFlow<LoginUiState> = _uiState

    // Emits once when login succeeds to trigger navigation
    private val _loginSuccess = MutableStateFlow(false)
    val loginSuccess: StateFlow<Boolean> = _loginSuccess

    fun onEmailChange(value: String) {
        _uiState.value = _uiState.value.copy(email = value, error = null)
    }

    fun onPasswordChange(value: String) {
        _uiState.value = _uiState.value.copy(password = value, error = null)
    }

    fun signIn() {
        val email    = _uiState.value.email.trim()
        val password = _uiState.value.password
        if (email.isBlank() || password.isBlank()) {
            _uiState.value = _uiState.value.copy(error = "Email and password are required")
            return
        }
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            val result = authManager.signIn(email, password)
            result.onSuccess { auth ->
                // Fetch the user's profile to get their role
                val userId = auth.user?.id
                if (userId != null) {
                    val profileRes = runCatching { api.getProfile("eq.$userId") }.getOrNull()
                    val profile = profileRes?.body()?.firstOrNull()
                    val role = profile?.role
                        ?.let { runCatching { UserRole.valueOf(it) }.getOrDefault(UserRole.OTHER) }
                        ?: UserRole.OTHER
                    authManager.saveRole(role, profile?.fullName)
                }
                _uiState.value = _uiState.value.copy(isLoading = false)
                _loginSuccess.value = true
            }
            result.onFailure { e ->
                val msg = when {
                    e.message?.contains("400") == true ||
                    e.message?.contains("Invalid login") == true -> "Invalid email or password"
                    e.message?.contains("422") == true -> "Invalid email format"
                    else -> "Sign in failed. Check your connection."
                }
                _uiState.value = _uiState.value.copy(isLoading = false, error = msg)
            }
        }
    }

    fun clearLoginSuccess() {
        _loginSuccess.value = false
    }
}
