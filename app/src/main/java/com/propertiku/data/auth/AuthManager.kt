package com.propertiku.data.auth

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.propertiku.BuildConfig
import com.propertiku.data.api.AuthResponse
import com.propertiku.data.api.SignInRequest
import com.propertiku.data.api.SignUpRequest
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.firstOrNull
import kotlinx.coroutines.flow.map
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.*
import javax.inject.Inject
import javax.inject.Singleton

enum class UserRole { ADMIN, OWNER, TENANT, OTHER }

private val Context.dataStore by preferencesDataStore("propertiku_auth")

private interface AuthApi {
    @POST("token")
    suspend fun signIn(
        @Query("grant_type") grantType: String = "password",
        @Body body: SignInRequest
    ): retrofit2.Response<AuthResponse>

    @POST("signup")
    suspend fun signUp(@Body body: SignUpRequest): retrofit2.Response<AuthResponse>

    @POST("logout")
    suspend fun signOut(
        @Header("Authorization") bearer: String
    ): retrofit2.Response<Unit>
}

@Singleton
class AuthManager @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val ACCESS_TOKEN  = stringPreferencesKey("access_token")
    private val REFRESH_TOKEN = stringPreferencesKey("refresh_token")
    private val USER_ID       = stringPreferencesKey("user_id")
    private val USER_EMAIL    = stringPreferencesKey("user_email")

    private val authApi: AuthApi = Retrofit.Builder()
        .baseUrl("${BuildConfig.SUPABASE_URL}/auth/v1/")
        .client(
            OkHttpClient.Builder()
                .addInterceptor { chain ->
                    chain.proceed(
                        chain.request().newBuilder()
                            .addHeader("apikey", BuildConfig.SUPABASE_ANON_KEY)
                            .build()
                    )
                }
                .addInterceptor(HttpLoggingInterceptor().apply {
                    level = HttpLoggingInterceptor.Level.BODY
                })
                .build()
        )
        .addConverterFactory(GsonConverterFactory.create())
        .build()
        .create(AuthApi::class.java)

    // ─── Token access (synchronous, for OkHttp interceptor) ──
    private var cachedToken: String? = null

    fun getAccessToken(): String? = cachedToken

    val isLoggedIn: Flow<Boolean> = context.dataStore.data.map { prefs ->
        prefs[ACCESS_TOKEN] != null
    }

    val userEmail: Flow<String?> = context.dataStore.data.map { prefs ->
        prefs[USER_EMAIL]
    }

    // ─── Sign In ──────────────────────────────────────────────
    suspend fun signIn(email: String, password: String): Result<AuthResponse> {
        return try {
            val response = authApi.signIn(body = SignInRequest(email, password))
            if (response.isSuccessful) {
                val auth = response.body()!!
                saveTokens(auth)
                Result.success(auth)
            } else {
                Result.failure(Exception("Sign in failed: ${response.code()} ${response.errorBody()?.string()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ─── Sign Up ──────────────────────────────────────────────
    suspend fun signUp(email: String, password: String, fullName: String): Result<AuthResponse> {
        return try {
            val response = authApi.signUp(SignUpRequest(email, password, mapOf("full_name" to fullName)))
            if (response.isSuccessful) {
                val auth = response.body()!!
                saveTokens(auth)
                Result.success(auth)
            } else {
                Result.failure(Exception("Sign up failed: ${response.code()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ─── Sign Out ─────────────────────────────────────────────
    suspend fun signOut() {
        cachedToken?.let { token ->
            runCatching { authApi.signOut("Bearer $token") }
        }
        clearTokens()
    }

    // ─── Persist tokens ───────────────────────────────────────
    private suspend fun saveTokens(auth: AuthResponse) {
        cachedToken = auth.accessToken
        context.dataStore.edit { prefs ->
            auth.accessToken?.let  { prefs[ACCESS_TOKEN]  = it }
            auth.refreshToken?.let { prefs[REFRESH_TOKEN] = it }
            auth.user?.id?.let     { prefs[USER_ID]       = it }
            auth.user?.email?.let  { prefs[USER_EMAIL]    = it }
        }
    }

    private suspend fun clearTokens() {
        cachedToken = null
        context.dataStore.edit { it.clear() }
    }

    suspend fun loadCachedToken() {
        cachedToken = context.dataStore.data.firstOrNull()?.get(ACCESS_TOKEN)
    }
}
