package com.propertiku

import android.app.Application
import com.propertiku.data.auth.AuthManager
import dagger.hilt.android.HiltAndroidApp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltAndroidApp
class PropertikuApp : Application() {

    @Inject lateinit var authManager: AuthManager

    override fun onCreate() {
        super.onCreate()
        // Restore cached JWT token so API calls are authenticated on cold start
        CoroutineScope(Dispatchers.IO).launch {
            authManager.loadCachedToken()
        }
    }
}
