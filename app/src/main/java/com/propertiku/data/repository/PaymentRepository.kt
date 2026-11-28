package com.propertiku.data.repository

import com.propertiku.data.model.*
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PaymentRepository @Inject constructor() {

    private val _payments = MutableStateFlow(mockPayments())

    fun getAll(): Flow<List<Payment>> = _payments

    fun getByTenant(tenantId: String): Flow<List<Payment>> = _payments.map { list ->
        list.filter { it.tenantId == tenantId }
    }

    fun getByProperty(propertyId: String): Flow<List<Payment>> = _payments.map { list ->
        list.filter { it.propertyId == propertyId }
    }

    fun getByStatus(status: PaymentStatus): Flow<List<Payment>> = _payments.map { list ->
        list.filter { it.status == status }
    }

    fun getMonthlyRevenue(): Flow<Double> = _payments.map { list ->
        list.filter { it.status == PaymentStatus.PAID && it.type == PaymentType.RENT }
            .sumOf { it.amount }
    }

    fun upsert(payment: Payment) {
        _payments.value = _payments.value
            .filterNot { it.id == payment.id } + payment
    }

    private fun mockPayments() = listOf(
        Payment(
            id = "pay1",
            tenantId = "t1",
            propertyId = "p1",
            type = PaymentType.RENT,
            amount = 4500.0,
            dueDate = "2024-11-01",
            paidDate = "2024-11-01",
            status = PaymentStatus.PAID,
            method = PaymentMethod.BANK_TRANSFER,
            transactionId = "TXN-001234"
        ),
        Payment(
            id = "pay2",
            tenantId = "t2",
            propertyId = "p3",
            type = PaymentType.RENT,
            amount = 2800.0,
            dueDate = "2024-11-01",
            paidDate = "2024-11-03",
            status = PaymentStatus.PAID,
            method = PaymentMethod.ONLINE,
            transactionId = "TXN-001235"
        ),
        Payment(
            id = "pay3",
            tenantId = "t3",
            propertyId = "p5",
            type = PaymentType.RENT,
            amount = 8500.0,
            dueDate = "2024-11-01",
            status = PaymentStatus.OVERDUE,
            notes = "Tenant contacted, payment expected by Nov 30"
        ),
        Payment(
            id = "pay4",
            tenantId = "t1",
            propertyId = "p1",
            type = PaymentType.RENT,
            amount = 4500.0,
            dueDate = "2024-12-01",
            status = PaymentStatus.PENDING
        ),
        Payment(
            id = "pay5",
            tenantId = "t2",
            propertyId = "p3",
            type = PaymentType.RENT,
            amount = 2800.0,
            dueDate = "2024-12-01",
            status = PaymentStatus.PENDING
        ),
        Payment(
            id = "pay6",
            tenantId = "t3",
            propertyId = "p5",
            type = PaymentType.LATE_FEE,
            amount = 250.0,
            dueDate = "2024-11-15",
            status = PaymentStatus.PENDING,
            notes = "Late fee applied for November rent"
        ),
        Payment(
            id = "pay7",
            tenantId = "t1",
            propertyId = "p1",
            type = PaymentType.RENT,
            amount = 4500.0,
            dueDate = "2024-10-01",
            paidDate = "2024-10-01",
            status = PaymentStatus.PAID,
            method = PaymentMethod.BANK_TRANSFER,
            transactionId = "TXN-001100"
        ),
        Payment(
            id = "pay8",
            tenantId = "t2",
            propertyId = "p3",
            type = PaymentType.RENT,
            amount = 2800.0,
            dueDate = "2024-10-01",
            paidDate = "2024-10-02",
            status = PaymentStatus.PAID,
            method = PaymentMethod.ONLINE,
            transactionId = "TXN-001101"
        )
    )
}
