package com.propertiku.data.api

import retrofit2.Response
import retrofit2.http.*

interface SupabaseAuthService {

    @POST("token")
    suspend fun signIn(
        @Query("grant_type") grantType: String = "password",
        @Body body: SignInRequest
    ): Response<AuthResponse>

    @POST("signup")
    suspend fun signUp(@Body body: SignUpRequest): Response<AuthResponse>

    @POST("logout")
    suspend fun signOut(): Response<Unit>

    @POST("token")
    suspend fun refreshToken(
        @Query("grant_type") grantType: String = "refresh_token",
        @Body body: Map<String, String>
    ): Response<AuthResponse>
}
