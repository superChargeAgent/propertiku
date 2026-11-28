package com.propertiku.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.navArgument
import com.propertiku.ui.dashboard.DashboardScreen
import com.propertiku.ui.login.LoginScreen
import com.propertiku.ui.maintenance.MaintenanceDetailScreen
import com.propertiku.ui.maintenance.MaintenanceScreen
import com.propertiku.ui.owners.OwnerDetailScreen
import com.propertiku.ui.owners.OwnersScreen
import com.propertiku.ui.payments.PaymentsScreen
import com.propertiku.ui.profile.ProfileScreen
import com.propertiku.ui.properties.AddPropertyScreen
import com.propertiku.ui.properties.PropertyDetailScreen
import com.propertiku.ui.properties.PropertiesScreen
import com.propertiku.ui.register.RegisterScreen
import com.propertiku.ui.tenants.AddTenantScreen
import com.propertiku.ui.tenants.TenantDetailScreen
import com.propertiku.ui.tenants.TenantsScreen

@Composable
fun PropertikuNavGraph(
    navController: NavHostController,
    startDestination: String,
    modifier: androidx.compose.ui.Modifier = androidx.compose.ui.Modifier
) {
    NavHost(
        navController = navController,
        startDestination = startDestination,
        modifier = modifier
    ) {
        // ── Auth ──────────────────────────────────────────────
        composable(Screen.Login.route) {
            LoginScreen(
                onLoginSuccess = {
                    navController.navigate(Screen.Dashboard.route) {
                        popUpTo(Screen.Login.route) { inclusive = true }
                    }
                },
                navController = navController
            )
        }
        composable(Screen.Register.route) {
            RegisterScreen(navController = navController)
        }

        // ── Main app ──────────────────────────────────────────
        composable(Screen.Dashboard.route) {
            DashboardScreen(navController = navController)
        }
        composable(Screen.Properties.route) {
            PropertiesScreen(navController = navController)
        }
        composable(
            route = Screen.PropertyDetail.route,
            arguments = listOf(navArgument("propertyId") { type = NavType.StringType })
        ) { backStack ->
            PropertyDetailScreen(
                propertyId = backStack.arguments?.getString("propertyId") ?: "",
                navController = navController
            )
        }
        composable(Screen.AddProperty.route) {
            AddPropertyScreen(navController = navController)
        }

        // ── Owners ────────────────────────────────────────────
        composable(Screen.Owners.route) {
            OwnersScreen(navController = navController)
        }
        composable(
            route = Screen.OwnerDetail.route,
            arguments = listOf(navArgument("ownerId") { type = NavType.StringType })
        ) { backStack ->
            OwnerDetailScreen(
                ownerId = backStack.arguments?.getString("ownerId") ?: "",
                navController = navController
            )
        }

        // ── Tenants ───────────────────────────────────────────
        composable(Screen.Tenants.route) {
            TenantsScreen(navController = navController)
        }
        composable(
            route = Screen.TenantDetail.route,
            arguments = listOf(navArgument("tenantId") { type = NavType.StringType })
        ) { backStack ->
            TenantDetailScreen(
                tenantId = backStack.arguments?.getString("tenantId") ?: "",
                navController = navController
            )
        }
        composable(Screen.AddTenant.route) {
            AddTenantScreen(navController = navController)
        }

        // ── Maintenance ───────────────────────────────────────
        composable(Screen.Maintenance.route) {
            MaintenanceScreen(navController = navController)
        }
        composable(
            route = Screen.MaintenanceDetail.route,
            arguments = listOf(navArgument("requestId") { type = NavType.StringType })
        ) { backStack ->
            MaintenanceDetailScreen(
                requestId = backStack.arguments?.getString("requestId") ?: "",
                navController = navController
            )
        }

        // ── Payments ──────────────────────────────────────────
        composable(Screen.Payments.route) {
            PaymentsScreen(navController = navController)
        }

        // ── Profile ───────────────────────────────────────────
        composable(Screen.Profile.route) {
            ProfileScreen(navController = navController)
        }
    }
}
