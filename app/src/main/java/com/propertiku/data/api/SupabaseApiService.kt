package com.propertiku.data.api

import retrofit2.Response
import retrofit2.http.*

interface SupabaseApiService {

    // ─── Properties ───────────────────────────────────────────
    @GET("properties")
    suspend fun getProperties(
        @Query("select") select: String = "*",
        @Query("order")  order: String = "created_at.desc"
    ): Response<List<PropertyDto>>

    @GET("properties")
    suspend fun getPropertyById(
        @Query("id") id: String,
        @Query("select") select: String = "*"
    ): Response<List<PropertyDto>>

    @POST("properties")
    suspend fun createProperty(@Body property: Map<String, Any?>): Response<List<PropertyDto>>

    @PATCH("properties")
    suspend fun updateProperty(
        @Query("id") id: String,
        @Body updates: Map<String, Any?>
    ): Response<List<PropertyDto>>

    @DELETE("properties")
    suspend fun deleteProperty(@Query("id") id: String): Response<Unit>

    // ─── Tenants ──────────────────────────────────────────────
    @GET("tenants")
    suspend fun getTenants(
        @Query("select") select: String = "*",
        @Query("order")  order: String = "created_at.desc"
    ): Response<List<TenantDto>>

    @GET("tenants")
    suspend fun getTenantById(
        @Query("id")     id: String,
        @Query("select") select: String = "*"
    ): Response<List<TenantDto>>

    @GET("tenants")
    suspend fun getTenantsByProperty(
        @Query("property_id") propertyId: String,
        @Query("select")      select: String = "*"
    ): Response<List<TenantDto>>

    @POST("tenants")
    suspend fun createTenant(@Body tenant: Map<String, Any?>): Response<List<TenantDto>>

    @PATCH("tenants")
    suspend fun updateTenant(
        @Query("id") id: String,
        @Body updates: Map<String, Any?>
    ): Response<List<TenantDto>>

    // ─── Maintenance ──────────────────────────────────────────
    @GET("maintenance_requests")
    suspend fun getMaintenanceRequests(
        @Query("select") select: String = "*",
        @Query("order")  order: String = "created_at.desc"
    ): Response<List<MaintenanceRequestDto>>

    @GET("maintenance_requests")
    suspend fun getMaintenanceById(
        @Query("id")     id: String,
        @Query("select") select: String = "*"
    ): Response<List<MaintenanceRequestDto>>

    @POST("maintenance_requests")
    suspend fun createMaintenanceRequest(@Body request: Map<String, Any?>): Response<List<MaintenanceRequestDto>>

    @PATCH("maintenance_requests")
    suspend fun updateMaintenanceRequest(
        @Query("id") id: String,
        @Body updates: Map<String, Any?>
    ): Response<List<MaintenanceRequestDto>>

    // ─── Payments ─────────────────────────────────────────────
    @GET("payments")
    suspend fun getPayments(
        @Query("select") select: String = "*",
        @Query("order")  order: String = "due_date.desc"
    ): Response<List<PaymentDto>>

    @GET("payments")
    suspend fun getPaymentsByTenant(
        @Query("tenant_id") tenantId: String,
        @Query("select")    select: String = "*"
    ): Response<List<PaymentDto>>

    @POST("payments")
    suspend fun createPayment(@Body payment: Map<String, Any?>): Response<List<PaymentDto>>

    @PATCH("payments")
    suspend fun updatePayment(
        @Query("id") id: String,
        @Body updates: Map<String, Any?>
    ): Response<List<PaymentDto>>

    // ─── Profiles ─────────────────────────────────────────────
    @GET("profiles")
    suspend fun getProfile(
        @Query("id")     id: String,
        @Query("select") select: String = "*"
    ): Response<List<ProfileDto>>

    @GET("profiles")
    suspend fun getOwners(
        @Query("role")   role: String = "eq.OWNER",
        @Query("select") select: String = "*",
        @Query("order")  order: String = "full_name.asc"
    ): Response<List<ProfileDto>>

    @PATCH("profiles")
    suspend fun updateProfile(
        @Query("id")  id: String,
        @Body updates: UpdateProfileRequest
    ): Response<List<ProfileDto>>
}
