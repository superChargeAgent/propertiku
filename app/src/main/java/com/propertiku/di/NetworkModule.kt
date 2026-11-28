package com.propertiku.di

import com.propertiku.data.api.SupabaseApiService
import com.propertiku.data.api.SupabaseClient
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {

    @Provides
    @Singleton
    fun provideSupabaseApiService(client: SupabaseClient): SupabaseApiService =
        client.create()
}
