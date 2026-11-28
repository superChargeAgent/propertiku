package com.propertiku.data.api

import com.google.gson.annotations.SerializedName

// ─── API DTOs (snake_case from Supabase → camelCase in app) ───

data class PropertyDto(
    @SerializedName("id")           val id: String,
    @SerializedName("owner_id")     val ownerId: String?,
    @SerializedName("name")         val name: String,
    @SerializedName("address")      val address: String,
    @SerializedName("city")         val city: String,
    @SerializedName("state")        val state: String,
    @SerializedName("zip_code")     val zipCode: String,
    @SerializedName("type")         val type: String,
    @SerializedName("status")       val status: String,
    @SerializedName("bedrooms")     val bedrooms: Int,
    @SerializedName("bathrooms")    val bathrooms: Double,
    @SerializedName("square_feet")  val squareFeet: Int,
    @SerializedName("monthly_rent") val monthlyRent: Double,
    @SerializedName("description")  val description: String,
    @SerializedName("year_built")   val yearBuilt: Int?,
    @SerializedName("image_url")    val imageUrl: String?
)

data class TenantDto(
    @SerializedName("id")                       val id: String,
    @SerializedName("user_id")                  val userId: String?,
    @SerializedName("property_id")              val propertyId: String,
    @SerializedName("first_name")               val firstName: String,
    @SerializedName("last_name")                val lastName: String,
    @SerializedName("email")                    val email: String,
    @SerializedName("phone")                    val phone: String,
    @SerializedName("unit_number")              val unitNumber: String?,
    @SerializedName("lease_start")              val leaseStart: String,
    @SerializedName("lease_end")                val leaseEnd: String,
    @SerializedName("monthly_rent")             val monthlyRent: Double,
    @SerializedName("security_deposit")         val securityDeposit: Double,
    @SerializedName("status")                   val status: String,
    @SerializedName("emergency_contact_name")   val emergencyContactName: String?,
    @SerializedName("emergency_contact_phone")  val emergencyContactPhone: String?
)

data class MaintenanceRequestDto(
    @SerializedName("id")               val id: String,
    @SerializedName("property_id")      val propertyId: String,
    @SerializedName("tenant_id")        val tenantId: String?,
    @SerializedName("title")            val title: String,
    @SerializedName("description")      val description: String,
    @SerializedName("category")         val category: String,
    @SerializedName("priority")         val priority: String,
    @SerializedName("status")           val status: String,
    @SerializedName("scheduled_date")   val scheduledDate: String?,
    @SerializedName("completed_date")   val completedDate: String?,
    @SerializedName("assigned_to")      val assignedTo: String?,
    @SerializedName("estimated_cost")   val estimatedCost: Double?,
    @SerializedName("actual_cost")      val actualCost: Double?,
    @SerializedName("created_at")       val createdAt: String,
    @SerializedName("updated_at")       val updatedAt: String
)

data class PaymentDto(
    @SerializedName("id")               val id: String,
    @SerializedName("tenant_id")        val tenantId: String,
    @SerializedName("property_id")      val propertyId: String,
    @SerializedName("type")             val type: String,
    @SerializedName("amount")           val amount: Double,
    @SerializedName("due_date")         val dueDate: String,
    @SerializedName("paid_date")        val paidDate: String?,
    @SerializedName("status")           val status: String,
    @SerializedName("method")           val method: String?,
    @SerializedName("notes")            val notes: String?,
    @SerializedName("transaction_id")   val transactionId: String?
)

// ─── Auth DTOs ────────────────────────────────────────────────
data class SignInRequest(
    @SerializedName("email")    val email: String,
    @SerializedName("password") val password: String
)

data class SignUpRequest(
    @SerializedName("email")    val email: String,
    @SerializedName("password") val password: String,
    @SerializedName("data")     val data: Map<String, String> = emptyMap()
)

data class AuthResponse(
    @SerializedName("access_token")  val accessToken: String?,
    @SerializedName("refresh_token") val refreshToken: String?,
    @SerializedName("user")          val user: UserDto?
)

data class UserDto(
    @SerializedName("id")    val id: String,
    @SerializedName("email") val email: String
)

data class ProfileDto(
    @SerializedName("id")         val id: String,
    @SerializedName("full_name")  val fullName: String?,
    @SerializedName("phone")      val phone: String?,
    @SerializedName("role")       val role: String,
    @SerializedName("avatar_url") val avatarUrl: String?
)

data class UpdateProfileRequest(
    @SerializedName("full_name") val fullName: String?,
    @SerializedName("phone")     val phone: String?
)
