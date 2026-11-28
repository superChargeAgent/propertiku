package com.propertiku.data.repository

import com.propertiku.data.api.SupabaseApiService
import com.propertiku.data.model.*
import kotlinx.coroutines.flow.*
import javax.inject.Inject
import javax.inject.Singleton

private fun com.propertiku.data.api.PaymentDto.toModel() = Payment(
    id            = id,
    tenantId      = tenantId,
    propertyId    = propertyId,
    type          = runCatching { PaymentType.valueOf(type) }.getOrDefault(PaymentType.RENT),
    amount        = amount,
    dueDate       = dueDate,
    paidDate      = paidDate,
    status        = runCatching { PaymentStatus.valueOf(status) }.getOrDefault(PaymentStatus.PENDING),
    method        = method?.let { runCatching { PaymentMethod.valueOf(it) }.getOrNull() },
    notes         = notes ?: "",
    transactionId = transactionId
)

@Singleton
class PaymentRepository @Inject constructor(
    private val api: SupabaseApiService
) {
    private val _cache = MutableStateFlow<List<Payment>>(emptyList())

    fun getAll(): Flow<List<Payment>> = _cache

    fun getByTenant(tenantId: String): Flow<List<Payment>> =
        _cache.map { it.filter { p -> p.tenantId == tenantId } }

    fun getByProperty(propertyId: String): Flow<List<Payment>> =
        _cache.map { it.filter { p -> p.propertyId == propertyId } }

    fun getByStatus(status: PaymentStatus): Flow<List<Payment>> =
        _cache.map { it.filter { p -> p.status == status } }

    fun getMonthlyRevenue(): Flow<Double> = _cache.map { list ->
        list.filter { it.status == PaymentStatus.PAID && it.type == PaymentType.RENT }
            .sumOf { it.amount }
    }

    suspend fun refresh() {
        val response = api.getPayments()
        if (response.isSuccessful) {
            _cache.value = response.body()?.map { it.toModel() } ?: emptyList()
        }
    }

    suspend fun upsert(payment: Payment) {
        val updates = mapOf(
            "status"    to payment.status.name,
            "paid_date" to payment.paidDate,
            "method"    to payment.method?.name,
            "notes"     to payment.notes
        )
        val response = api.updatePayment("eq.${payment.id}", updates)
        if (response.isSuccessful) refresh()
    }
}
