package com.propertiku.navigation

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.ui.graphics.vector.ImageVector

sealed class Screen(val route: String) {
    // Auth destinations
    data object Loading  : Screen("loading")
    data object Login    : Screen("login")
    data object Register : Screen("register")

    // Bottom Nav destinations
    data object Dashboard  : Screen("dashboard")
    data object Properties : Screen("properties")
    data object Owners     : Screen("owners")
    data object Tenants    : Screen("tenants")
    data object Maintenance: Screen("maintenance")
    data object Payments   : Screen("payments")

    // Detail destinations
    data object PropertyDetail : Screen("property/{propertyId}") {
        fun createRoute(propertyId: String) = "property/$propertyId"
    }
    data object TenantDetail : Screen("tenant/{tenantId}") {
        fun createRoute(tenantId: String) = "tenant/$tenantId"
    }
    data object OwnerDetail : Screen("owner/{ownerId}") {
        fun createRoute(ownerId: String) = "owner/$ownerId"
    }
    data object MaintenanceDetail : Screen("maintenance/{requestId}") {
        fun createRoute(requestId: String) = "maintenance/$requestId"
    }
    data object AddProperty : Screen("add_property")
    data object AddTenant : Screen("add_tenant")
    data object AddMaintenanceRequest : Screen("add_maintenance")
    data object AddPayment : Screen("add_payment")
    data object Profile : Screen("profile")
}

data class BottomNavItem(
    val screen: Screen,
    val label: String,
    val icon: ImageVector
)

val bottomNavItems = listOf(
    BottomNavItem(Screen.Dashboard,   "Dashboard",   Icons.Filled.Home),
    BottomNavItem(Screen.Properties,  "Properties",  Icons.Filled.Apartment),
    BottomNavItem(Screen.Owners,      "Owners",      Icons.Filled.SupervisedUserCircle),
    BottomNavItem(Screen.Tenants,     "Tenants",     Icons.Filled.People),
    BottomNavItem(Screen.Maintenance, "Maintenance", Icons.Filled.Build),
    BottomNavItem(Screen.Payments,    "Payments",    Icons.Filled.Payments)
)
