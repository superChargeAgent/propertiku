package com.propertiku.ui.payments

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavController
import com.propertiku.data.model.*
import com.propertiku.ui.dashboard.Chip

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PaymentsScreen(
    navController: NavController,
    viewModel: PaymentsViewModel = hiltViewModel()
) {
    val payments by viewModel.payments.collectAsState()
    val summary by viewModel.summary.collectAsState()
    var selectedStatus by remember { mutableStateOf<PaymentStatus?>(null) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Payments", fontWeight = FontWeight.Bold) },
                actions = {
                    IconButton(onClick = { }) {
                        Icon(Icons.Filled.Add, contentDescription = "Record Payment")
                    }
                }
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Summary cards
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    PaymentStatCard(
                        modifier = Modifier.weight(1f),
                        label = "Collected",
                        value = "$${"%,.0f".format(summary.totalCollected)}",
                        color = Color(0xFF10B981)
                    )
                    PaymentStatCard(
                        modifier = Modifier.weight(1f),
                        label = "Pending",
                        value = "$${"%,.0f".format(summary.totalPending)}",
                        color = Color(0xFFF59E0B)
                    )
                    PaymentStatCard(
                        modifier = Modifier.weight(1f),
                        label = "Overdue",
                        value = "$${"%,.0f".format(summary.totalOverdue)}",
                        color = Color(0xFFEF4444)
                    )
                }
            }

            // Filter chips
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    item {
                        FilterChip(
                            selected = selectedStatus == null,
                            onClick = { selectedStatus = null; viewModel.setStatusFilter(null) },
                            label = { Text("All") }
                        )
                    }
                    items(PaymentStatus.values()) { status ->
                        FilterChip(
                            selected = selectedStatus == status,
                            onClick = {
                                selectedStatus = if (selectedStatus == status) null else status
                                viewModel.setStatusFilter(selectedStatus)
                            },
                            label = { Text(status.name) }
                        )
                    }
                }
            }

            item {
                Text(
                    "${payments.size} payment${if (payments.size == 1) "" else "s"}",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            items(payments) { payment ->
                PaymentCard(
                    payment = payment,
                    onMarkPaid = { viewModel.markAsPaid(payment) }
                )
            }

            item { Spacer(Modifier.height(72.dp)) }
        }
    }
}

@Composable
fun PaymentStatCard(modifier: Modifier = Modifier, label: String, value: String, color: Color) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(12.dp),
        elevation = CardDefaults.cardElevation(0.dp),
        colors = CardDefaults.cardColors(containerColor = color.copy(alpha = 0.08f))
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(value, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = color)
            Text(label, style = MaterialTheme.typography.labelSmall, color = color.copy(alpha = 0.8f))
        }
    }
}

@Composable
fun PaymentCard(payment: Payment, onMarkPaid: () -> Unit) {
    val statusColor = when (payment.status) {
        PaymentStatus.PAID -> Color(0xFF10B981)
        PaymentStatus.OVERDUE -> Color(0xFFEF4444)
        PaymentStatus.PENDING -> Color(0xFFF59E0B)
        PaymentStatus.PARTIAL -> Color(0xFF6366F1)
        PaymentStatus.CANCELLED -> Color.Gray
    }
    val typeIcon = when (payment.type) {
        PaymentType.RENT -> Icons.Filled.Home
        PaymentType.SECURITY_DEPOSIT -> Icons.Filled.Lock
        PaymentType.LATE_FEE -> Icons.Filled.Warning
        PaymentType.MAINTENANCE -> Icons.Filled.Build
        PaymentType.UTILITY -> Icons.Filled.ElectricBolt
        PaymentType.OTHER -> Icons.Filled.Payments
    }

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(0.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier.size(44.dp).clip(RoundedCornerShape(10.dp))
                        .background(statusColor.copy(alpha = 0.1f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(typeIcon, contentDescription = null, tint = statusColor, modifier = Modifier.size(22.dp))
                }
                Spacer(Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        payment.type.name.replace('_', ' '),
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        "Due: ${payment.dueDate}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    payment.paidDate?.let {
                        Text(
                            "Paid: $it",
                            style = MaterialTheme.typography.labelSmall,
                            color = Color(0xFF10B981)
                        )
                    }
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        "$${"%,.0f".format(payment.amount)}",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    Chip(label = payment.status.name, color = statusColor)
                }
            }

            if (payment.status == PaymentStatus.PENDING || payment.status == PaymentStatus.OVERDUE) {
                Spacer(Modifier.height(10.dp))
                Divider(color = MaterialTheme.colorScheme.outlineVariant)
                Spacer(Modifier.height(10.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedButton(onClick = { }, modifier = Modifier.weight(1f)) {
                        Icon(Icons.Filled.Notifications, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Remind", style = MaterialTheme.typography.labelMedium)
                    }
                    Button(onClick = onMarkPaid, modifier = Modifier.weight(1f)) {
                        Icon(Icons.Filled.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Mark Paid", style = MaterialTheme.typography.labelMedium)
                    }
                }
            }

            if (payment.notes.isNotEmpty()) {
                Spacer(Modifier.height(6.dp))
                Text(
                    payment.notes,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
