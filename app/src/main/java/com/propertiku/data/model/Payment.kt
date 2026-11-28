package com.propertiku.data.model

import androidx.room.Entity
import androidx.room.PrimaryKey

enum class PaymentStatus { PENDING, PAID, OVERDUE, PARTIAL, CANCELLED }
enum class PaymentType { RENT, SECURITY_DEPOSIT, LATE_FEE, MAINTENANCE, UTILITY, OTHER }
enum class PaymentMethod { BANK_TRANSFER, CREDIT_CARD, CASH, CHECK, ONLINE }

@Entity(tableName = "payments")
data class Payment(
    @PrimaryKey val id: String,
    val tenantId: String,
    val propertyId: String,
    val type: PaymentType,
    val amount: Double,
    val dueDate: String,
    val paidDate: String? = null,
    val status: PaymentStatus,
    val method: PaymentMethod? = null,
    val notes: String = "",
    val receiptUrl: String? = null,
    val transactionId: String? = null
)
