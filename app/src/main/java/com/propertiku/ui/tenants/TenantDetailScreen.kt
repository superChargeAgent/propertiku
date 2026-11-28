package com.propertiku.ui.tenants

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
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
import com.propertiku.data.model.TenantStatus
import com.propertiku.ui.dashboard.Chip
import com.propertiku.ui.properties.SectionCard

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TenantDetailScreen(
    tenantId: String,
    navController: NavController,
    viewModel: TenantsViewModel = hiltViewModel()
) {
    val tenant by viewModel.getTenantById(tenantId).collectAsState(initial = null)

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(tenant?.fullName ?: "Tenant Detail", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Icon(Icons.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    IconButton(onClick = { }) {
                        Icon(Icons.Filled.Edit, contentDescription = "Edit")
                    }
                }
            )
        }
    ) { padding ->
        tenant?.let { t ->
            val statusColor = when (t.status) {
                TenantStatus.ACTIVE -> Color(0xFF10B981)
                TenantStatus.INACTIVE -> Color.Gray
                TenantStatus.PENDING -> Color(0xFFF59E0B)
            }
            val initials = "${t.firstName.firstOrNull() ?: ""}${t.lastName.firstOrNull() ?: ""}"

            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                item {
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        elevation = CardDefaults.cardElevation(0.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(20.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Box(
                                modifier = Modifier.size(72.dp).clip(CircleShape)
                                    .background(MaterialTheme.colorScheme.primary),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(initials, style = MaterialTheme.typography.headlineMedium,
                                    color = MaterialTheme.colorScheme.onPrimary, fontWeight = FontWeight.Bold)
                            }
                            Spacer(Modifier.height(12.dp))
                            Text(t.fullName, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                            Spacer(Modifier.height(4.dp))
                            Chip(label = t.status.name, color = statusColor)
                        }
                    }
                }

                item {
                    SectionCard(title = "Contact Information") {
                        ContactRow(icon = Icons.Filled.Email, label = "Email", value = t.email)
                        Spacer(Modifier.height(8.dp))
                        ContactRow(icon = Icons.Filled.Phone, label = "Phone", value = t.phone)
                        if (t.emergencyContactName.isNotEmpty()) {
                            Spacer(Modifier.height(8.dp))
                            ContactRow(icon = Icons.Filled.ContactPhone, label = "Emergency: ${t.emergencyContactName}", value = t.emergencyContactPhone)
                        }
                    }
                }

                item {
                    SectionCard(title = "Lease Information") {
                        LeaseRow("Lease Start", t.leaseStart)
                        Spacer(Modifier.height(8.dp))
                        LeaseRow("Lease End", t.leaseEnd)
                        Spacer(Modifier.height(8.dp))
                        LeaseRow("Monthly Rent", "$${"%,.0f".format(t.monthlyRent)}")
                        Spacer(Modifier.height(8.dp))
                        LeaseRow("Security Deposit", "$${"%,.0f".format(t.securityDeposit)}")
                        if (t.unitNumber.isNotEmpty()) {
                            Spacer(Modifier.height(8.dp))
                            LeaseRow("Unit Number", t.unitNumber)
                        }
                    }
                }

                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedButton(onClick = { }, modifier = Modifier.weight(1f)) {
                            Icon(Icons.Filled.Payments, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Payments")
                        }
                        Button(onClick = { }, modifier = Modifier.weight(1f)) {
                            Icon(Icons.Filled.Message, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Contact")
                        }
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
fun ContactRow(icon: androidx.compose.ui.graphics.vector.ImageVector, label: String, value: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, contentDescription = null, modifier = Modifier.size(18.dp), tint = MaterialTheme.colorScheme.primary)
        Spacer(Modifier.width(10.dp))
        Column {
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, style = MaterialTheme.typography.bodyMedium)
        }
    }
}

@Composable
fun LeaseRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(value, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
    }
}
