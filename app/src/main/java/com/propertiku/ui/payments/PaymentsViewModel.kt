package com.propertiku.ui.payments

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.propertiku.data.model.*
import com.propertiku.data.repository.PaymentRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.time.LocalDate
import javax.inject.Inject

@HiltViewModel
class PaymentsViewModel @Inject constructor(
    private val repository: PaymentRepository
) : ViewModel() {

    private val _filterStatus = MutableStateFlow<PaymentStatus?>(null)
    private val _filterType = MutableStateFlow<PaymentType?>(null)

    val payments: StateFlow<List<Payment>> = combine(
        repository.getAll(),
        _filterStatus,
        _filterType
    ) { all, status, type ->
        all.filter { payment ->
            val matchesStatus = status == null || payment.status == status
            val matchesType = type == null || payment.type == type
            matchesStatus && matchesType
        }.sortedByDescending { it.dueDate }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val summary: StateFlow<PaymentSummary> = repository.getAll().map { all ->
        PaymentSummary(
            totalCollected = all.filter { it.status == PaymentStatus.PAID }.sumOf { it.amount },
            totalPending = all.filter { it.status == PaymentStatus.PENDING }.sumOf { it.amount },
            totalOverdue = all.filter { it.status == PaymentStatus.OVERDUE }.sumOf { it.amount },
            overdueCount = all.count { it.status == PaymentStatus.OVERDUE }
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), PaymentSummary())

    init {
        viewModelScope.launch { repository.refresh() }
    }

    fun setStatusFilter(status: PaymentStatus?) { _filterStatus.value = status }
    fun setTypeFilter(type: PaymentType?) { _filterType.value = type }

    fun markAsPaid(payment: Payment) {
        viewModelScope.launch {
            repository.upsert(
                payment.copy(
                    status = PaymentStatus.PAID,
                    paidDate = LocalDate.now().toString()
                )
            )
        }
    }
}

data class PaymentSummary(
    val totalCollected: Double = 0.0,
    val totalPending: Double = 0.0,
    val totalOverdue: Double = 0.0,
    val overdueCount: Int = 0
)
