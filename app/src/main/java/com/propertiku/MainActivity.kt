package com.propertiku

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.propertiku.data.auth.AuthManager
import com.propertiku.data.auth.UserRole
import com.propertiku.navigation.PropertikuNavGraph
import com.propertiku.navigation.Screen
import com.propertiku.navigation.bottomNavItems
import com.propertiku.ui.theme.PropertikuTheme
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject lateinit var authManager: AuthManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            PropertikuTheme {
                PropertikuMainContent(authManager = authManager)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PropertikuMainContent(authManager: AuthManager) {
    val navController      = rememberNavController()
    val isLoggedIn         by authManager.isLoggedIn.collectAsState(initial = null)
    val userEmail          by authManager.userEmail.collectAsState(initial = null)
    val userFullName       by authManager.userFullName.collectAsState(initial = null)
    val userRole           by authManager.userRole.collectAsState()
    val currentBackStack   by navController.currentBackStackEntryAsState()
    val currentDestination  = currentBackStack?.destination
    val coroutineScope      = rememberCoroutineScope()
    var showProfileMenu     by remember { mutableStateOf(false) }

    // Show nothing while determining auth state
    if (isLoggedIn == null) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator()
        }
        return
    }

    val startDestination = if (isLoggedIn == true) Screen.Dashboard.route else Screen.Login.route

    // Determine which tabs to show based on role
    val visibleNavItems = remember(userRole) {
        bottomNavItems.filter { item ->
            when (item.screen) {
                Screen.Owners  -> userRole == UserRole.ADMIN
                Screen.Tenants -> userRole == UserRole.ADMIN || userRole == UserRole.OWNER
                else -> true
            }
        }
    }

    val visibleNavRoutes  = visibleNavItems.map { it.screen.route }
    val showBottomBar     = currentDestination?.route in visibleNavRoutes

    val displayName = userFullName ?: userEmail ?: "Account"

    Scaffold(
        topBar = {
            if (showBottomBar) {
                TopAppBar(
                    title = {
                        Text(
                            text = when (currentDestination?.route) {
                                Screen.Dashboard.route   -> "Dashboard"
                                Screen.Properties.route  -> "Properties"
                                Screen.Tenants.route     -> "Tenants"
                                Screen.Maintenance.route -> "Maintenance"
                                Screen.Payments.route    -> "Payments"
                                else -> "Propertiku"
                            },
                            fontWeight = FontWeight.SemiBold
                        )
                    },
                    actions = {
                        // Role badge chip
                        if (userRole != null) {
                            SuggestionChip(
                                onClick = {},
                                label = {
                                    Text(
                                        userRole!!.name,
                                        style = MaterialTheme.typography.labelSmall
                                    )
                                }
                            )
                        }
                        // Profile / sign-out menu
                        IconButton(onClick = { showProfileMenu = true }) {
                            Icon(Icons.Default.AccountCircle, contentDescription = "Account")
                        }
                        DropdownMenu(
                            expanded = showProfileMenu,
                            onDismissRequest = { showProfileMenu = false }
                        ) {
                            DropdownMenuItem(
                                text = { Text(displayName, style = MaterialTheme.typography.bodySmall) },
                                onClick = { showProfileMenu = false },
                                enabled = false
                            )
                            HorizontalDivider()
                            DropdownMenuItem(
                                text = { Text("Sign Out") },
                                leadingIcon = {
                                    Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null)
                                },
                                onClick = {
                                    showProfileMenu = false
                                    coroutineScope.launch {
                                        authManager.signOut()
                                        navController.navigate(Screen.Login.route) {
                                            popUpTo(0) { inclusive = true }
                                        }
                                    }
                                }
                            )
                        }
                    }
                )
            }
        },
        bottomBar = {
            if (showBottomBar) {
                NavigationBar {
                    visibleNavItems.forEach { item ->
                        val selected = currentDestination?.route == item.screen.route
                        NavigationBarItem(
                            selected = selected,
                            onClick = {
                                navController.navigate(item.screen.route) {
                                    popUpTo(navController.graph.findStartDestination().id) {
                                        saveState = true
                                    }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(item.icon, contentDescription = item.label) },
                            label = {
                                Text(
                                    item.label,
                                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal
                                )
                            }
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        PropertikuNavGraph(
            navController = navController,
            startDestination = startDestination,
            modifier = Modifier.padding(innerPadding)
        )
    }
}
