package com.propertiku.ui.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavController
import com.propertiku.data.model.*
import com.propertiku.navigation.Screen
import com.propertiku.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(
    navController: NavController,
    viewModel: DashboardViewModel = hiltViewModel()
) {
    val stats by viewModel.stats.collectAsState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            "Propertiku",
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            "Property Management",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                },
                actions = {
                    IconButton(onClick = { }) {
                        Icon(Icons.Filled.Notifications, contentDescription = "Notifications")
                    }
                    IconButton(onClick = { navController.navigate(Screen.Profile.route) }) {
                        Icon(Icons.Filled.AccountCircle, contentDescription = "Profile")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface
                )
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item {
                Text(
                    "Overview",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
            }

            // KPI Cards Row 1
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    KpiCard(
                        modifier = Modifier.weight(1f),
                        label = "Total Properties",
                        value = stats.totalProperties.toString(),
                        icon = Icons.Filled.Apartment,
                        iconColor = MaterialTheme.colorScheme.primary,
                        onClick = { navController.navigate(Screen.Properties.route) }
                    )
                    KpiCard(
                        modifier = Modifier.weight(1f),
                        label = "Owners",
                        value = stats.totalOwners.toString(),
                        icon = Icons.Filled.SupervisedUserCircle,
                        iconColor = Color(0xFF8B5CF6),
                        onClick = { navController.navigate(Screen.Owners.route) }
                    )
                }
            }

            // KPI Cards Row 2
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    KpiCard(
                        modifier = Modifier.weight(1f),
                        label = "Active Tenants",
                        value = stats.activeTenants.toString(),
                        icon = Icons.Filled.People,
                        iconColor = Color(0xFF10B981),
                        onClick = { navController.navigate(Screen.Tenants.route) }
                    )
                    KpiCard(
                        modifier = Modifier.weight(1f),
                        label = "Open Issues",
                        value = stats.openMaintenanceRequests.toString(),
                        icon = Icons.Filled.Build,
                        iconColor = Color(0xFFF59E0B),
                        onClick = { navController.navigate(Screen.Maintenance.route) }
                    )
                }
            }

            // KPI Cards Row 3
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    KpiCard(
                        modifier = Modifier.weight(1f),
                        label = "Monthly Revenue",
                        value = "$${"%,.0f".format(stats.monthlyRevenue)}",
                        icon = Icons.Filled.AttachMoney,
                        iconColor = Color(0xFF6366F1),
                        onClick = { navController.navigate(Screen.Payments.route) }
                    )
                    Spacer(modifier = Modifier.weight(1f))
                }
            }

            // Occupancy Overview
            item {
                OccupancyCard(
                    total = stats.totalProperties,
                    occupied = stats.occupiedProperties,
                    available = stats.availableProperties,
                    maintenance = stats.totalProperties - stats.occupiedProperties - stats.availableProperties
                )
            }

            // Alerts row
            if (stats.overduePayments > 0 || stats.urgentMaintenanceRequests > 0) {
                item {
                    Text(
                        "Alerts",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                }
                item {
                    AlertsSection(
                        overduePayments = stats.overduePayments,
                        urgentMaintenance = stats.urgentMaintenanceRequests,
                        navController = navController
                    )
                }
            }

            // Recent Maintenance
            if (stats.recentMaintenanceRequests.isNotEmpty()) {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "Open Maintenance",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold
                        )
                        TextButton(onClick = { navController.navigate(Screen.Maintenance.route) }) {
                            Text("See All")
                        }
                    }
                }
                items(stats.recentMaintenanceRequests) { request ->
                    MaintenanceSummaryCard(request = request, onClick = {
                        navController.navigate(Screen.MaintenanceDetail.createRoute(request.id))
                    })
                }
            }

            // Recent Payments
            if (stats.recentPayments.isNotEmpty()) {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "Recent Payments",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold
                        )
                        TextButton(onClick = { navController.navigate(Screen.Payments.route) }) {
                            Text("See All")
                        }
                    }
                }
                items(stats.recentPayments) { payment ->
                    PaymentSummaryCard(payment = payment)
                }
            }

            item { Spacer(Modifier.height(80.dp)) }
        }
    }
}

@Composable
fun KpiCard(
    modifier: Modifier = Modifier,
    label: String,
    value: String,
    icon: ImageVector,
    iconColor: Color,
    onClick: () -> Unit
) {
    Card(
        modifier = modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(0.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(iconColor.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, contentDescription = null, tint = iconColor, modifier = Modifier.size(20.dp))
            }
            Spacer(Modifier.height(12.dp))
            Text(value, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
            Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
fun OccupancyCard(total: Int, occupied: Int, available: Int, maintenance: Int) {
    Card(
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(0.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text("Occupancy", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(12.dp))
            if (total > 0) {
                val occupiedFraction = occupied.toFloat() / total
                val availFraction = available.toFloat() / total
                LinearProgressIndicator(
                    progress = { occupiedFraction },
                    modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp)),
                    color = MaterialTheme.colorScheme.primary,
                    trackColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f)
                )
                Spacer(Modifier.height(12.dp))
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceAround
            ) {
                OccupancyLegend("Occupied", occupied, MaterialTheme.colorScheme.primary)
                OccupancyLegend("Available", available, Color(0xFF10B981))
                OccupancyLegend("Maintenance", maintenance, Color(0xFFF59E0B))
            }
        }
    }
}

@Composable
fun OccupancyLegend(label: String, count: Int, color: Color) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(modifier = Modifier.size(10.dp).clip(CircleShape).background(color))
        Spacer(Modifier.height(4.dp))
        Text(count.toString(), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
fun AlertsSection(overduePayments: Int, urgentMaintenance: Int, navController: NavController) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (overduePayments > 0) {
            AlertCard(
                icon = Icons.Filled.Warning,
                color = Color(0xFFEF4444),
                message = "$overduePayments overdue payment${if (overduePayments > 1) "s" else ""} require attention",
                onClick = { navController.navigate(Screen.Payments.route) }
            )
        }
        if (urgentMaintenance > 0) {
            AlertCard(
                icon = Icons.Filled.PriorityHigh,
                color = Color(0xFFF59E0B),
                message = "$urgentMaintenance urgent maintenance request${if (urgentMaintenance > 1) "s" else ""} pending",
                onClick = { navController.navigate(Screen.Maintenance.route) }
            )
        }
    }
}

@Composable
fun AlertCard(icon: ImageVector, color: Color, message: String, onClick: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth().clickable(onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = color.copy(alpha = 0.08f)),
        elevation = CardDefaults.cardElevation(0.dp)
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(icon, contentDescription = null, tint = color, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(10.dp))
            Text(message, style = MaterialTheme.typography.bodySmall, color = color, modifier = Modifier.weight(1f))
            Icon(Icons.Filled.ChevronRight, contentDescription = null, tint = color, modifier = Modifier.size(16.dp))
        }
    }
}

@Composable
fun MaintenanceSummaryCard(request: MaintenanceRequest, onClick: () -> Unit) {
    val priorityColor = when (request.priority) {
        MaintenancePriority.URGENT -> Color(0xFFEF4444)
        MaintenancePriority.HIGH -> Color(0xFFF59E0B)
        MaintenancePriority.MEDIUM -> Color(0xFF3B82F6)
        MaintenancePriority.LOW -> Color(0xFF10B981)
    }
    Card(
        modifier = Modifier.fillMaxWidth().clickable(onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        elevation = CardDefaults.cardElevation(0.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
    ) {
        Row(modifier = Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier.size(8.dp).clip(CircleShape).background(priorityColor)
            )
            Spacer(Modifier.width(10.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(request.title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
                Text(
                    "${request.category.name.replace('_', ' ')} • ${request.status.name.replace('_', ' ')}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Chip(label = request.priority.name, color = priorityColor)
        }
    }
}

@Composable
fun PaymentSummaryCard(payment: Payment) {
    val statusColor = when (payment.status) {
        PaymentStatus.PAID -> Color(0xFF10B981)
        PaymentStatus.OVERDUE -> Color(0xFFEF4444)
        PaymentStatus.PENDING -> Color(0xFFF59E0B)
        else -> Color.Gray
    }
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        elevation = CardDefaults.cardElevation(0.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(statusColor.copy(alpha = 0.1f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    Icons.Filled.Payments, contentDescription = null,
                    tint = statusColor, modifier = Modifier.size(20.dp)
                )
            }
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    payment.type.name.replace('_', ' '),
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Medium
                )
                Text(
                    "Due: ${payment.dueDate}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Column(horizontalAlignment = Alignment.End) {
                Text(
                    "$${"%,.0f".format(payment.amount)}",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold
                )
                Chip(label = payment.status.name, color = statusColor)
            }
        }
    }
}

@Composable
fun Chip(label: String, color: Color) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(50.dp))
            .background(color.copy(alpha = 0.12f))
            .padding(horizontal = 8.dp, vertical = 2.dp)
    ) {
        Text(
            label.replace('_', ' '),
            style = MaterialTheme.typography.labelSmall,
            color = color,
            fontSize = 10.sp
        )
    }
}
