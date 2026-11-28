package com.propertiku.ui.maintenance

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavController
import com.propertiku.data.model.*
import com.propertiku.ui.dashboard.Chip
import com.propertiku.ui.properties.SectionCard

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MaintenanceDetailScreen(
    requestId: String,
    navController: NavController,
    viewModel: MaintenanceViewModel = hiltViewModel()
) {
    val request by viewModel.getById(requestId).collectAsState(initial = null)
    var showStatusDialog by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Maintenance Detail", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Icon(Icons.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    IconButton(onClick = { showStatusDialog = true }) {
                        Icon(Icons.Filled.Update, contentDescription = "Update Status")
                    }
                }
            )
        }
    ) { padding ->
        request?.let { req ->
            val priorityColor = when (req.priority) {
                MaintenancePriority.URGENT -> Color(0xFFEF4444)
                MaintenancePriority.HIGH -> Color(0xFFF59E0B)
                MaintenancePriority.MEDIUM -> Color(0xFF3B82F6)
                MaintenancePriority.LOW -> Color(0xFF10B981)
            }
            val statusColor = when (req.status) {
                MaintenanceStatus.OPEN -> Color(0xFF3B82F6)
                MaintenanceStatus.IN_PROGRESS -> Color(0xFFF59E0B)
                MaintenanceStatus.COMPLETED -> Color(0xFF10B981)
                MaintenanceStatus.CANCELLED -> Color.Gray
            }

            if (showStatusDialog) {
                AlertDialog(
                    onDismissRequest = { showStatusDialog = false },
                    title = { Text("Update Status") },
                    text = {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            MaintenanceStatus.values().forEach { status ->
                                OutlinedButton(
                                    onClick = {
                                        viewModel.updateStatus(req, status)
                                        showStatusDialog = false
                                    },
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(status.name.replace('_', ' '))
                                }
                            }
                        }
                    },
                    confirmButton = {},
                    dismissButton = {
                        TextButton(onClick = { showStatusDialog = false }) { Text("Cancel") }
                    }
                )
            }

            LazyColumn(
                modifier = Modifier.fillMaxSize().padding(padding),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                item {
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        elevation = CardDefaults.cardElevation(0.dp),
                        colors = CardDefaults.cardColors(containerColor = priorityColor.copy(alpha = 0.08f)),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(20.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.Top
                            ) {
                                Text(
                                    req.title,
                                    style = MaterialTheme.typography.headlineSmall,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.weight(1f)
                                )
                                Chip(label = req.priority.name, color = priorityColor)
                            }
                            Spacer(Modifier.height(8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Chip(label = req.status.name.replace('_', ' '), color = statusColor)
                                Chip(label = req.category.name.replace('_', ' '), color = MaterialTheme.colorScheme.primary)
                            }
                        }
                    }
                }

                item {
                    SectionCard(title = "Description") {
                        Text(req.description, style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }

                item {
                    SectionCard(title = "Timeline") {
                        TimelineRow("Created", req.createdAt, Icons.Filled.Add)
                        req.scheduledDate?.let { Spacer(Modifier.height(8.dp)); TimelineRow("Scheduled", it, Icons.Filled.CalendarToday) }
                        req.completedDate?.let { Spacer(Modifier.height(8.dp)); TimelineRow("Completed", it, Icons.Filled.CheckCircle) }
                    }
                }

                item {
                    SectionCard(title = "Cost Estimate") {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Column {
                                Text("Estimated", style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(
                                    req.estimatedCost?.let { "$${"%,.0f".format(it)}" } ?: "N/A",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text("Actual", style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(
                                    req.actualCost?.let { "$${"%,.0f".format(it)}" } ?: "N/A",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }

                req.assignedTo?.let { assignee ->
                    item {
                        SectionCard(title = "Assigned To") {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Filled.Engineering, contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary)
                                Spacer(Modifier.width(10.dp))
                                Text(assignee, style = MaterialTheme.typography.bodyMedium)
                            }
                        }
                    }
                }

                item {
                    Button(
                        onClick = { showStatusDialog = true },
                        modifier = Modifier.fillMaxWidth().height(52.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Filled.Update, contentDescription = null)
                        Spacer(Modifier.width(8.dp))
                        Text("Update Status", fontWeight = FontWeight.SemiBold)
                    }
                }

                item { Spacer(Modifier.height(80.dp)) }
            }
        } ?: Box(modifier = Modifier.fillMaxSize().padding(padding), contentAlignment = Alignment.Center) {
            CircularProgressIndicator()
        }
    }
}

@Composable
fun TimelineRow(label: String, date: String, icon: androidx.compose.ui.graphics.vector.ImageVector) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, contentDescription = null, modifier = Modifier.size(18.dp), tint = MaterialTheme.colorScheme.primary)
        Spacer(Modifier.width(10.dp))
        Column {
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(date, style = MaterialTheme.typography.bodyMedium)
        }
    }
}
