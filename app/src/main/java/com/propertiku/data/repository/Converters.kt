package com.propertiku.data.repository

import androidx.room.TypeConverter
import com.propertiku.data.model.*

class Converters {
    @TypeConverter fun fromPropertyStatus(value: PropertyStatus) = value.name
    @TypeConverter fun toPropertyStatus(value: String) = PropertyStatus.valueOf(value)
    @TypeConverter fun fromPropertyType(value: PropertyType) = value.name
    @TypeConverter fun toPropertyType(value: String) = PropertyType.valueOf(value)
    @TypeConverter fun fromTenantStatus(value: TenantStatus) = value.name
    @TypeConverter fun toTenantStatus(value: String) = TenantStatus.valueOf(value)
    @TypeConverter fun fromMaintenanceStatus(value: MaintenanceStatus) = value.name
    @TypeConverter fun toMaintenanceStatus(value: String) = MaintenanceStatus.valueOf(value)
    @TypeConverter fun fromMaintenancePriority(value: MaintenancePriority) = value.name
    @TypeConverter fun toMaintenancePriority(value: String) = MaintenancePriority.valueOf(value)
    @TypeConverter fun fromMaintenanceCategory(value: MaintenanceCategory) = value.name
    @TypeConverter fun toMaintenanceCategory(value: String) = MaintenanceCategory.valueOf(value)
    @TypeConverter fun fromPaymentStatus(value: PaymentStatus) = value.name
    @TypeConverter fun toPaymentStatus(value: String) = PaymentStatus.valueOf(value)
    @TypeConverter fun fromPaymentType(value: PaymentType) = value.name
    @TypeConverter fun toPaymentType(value: String) = PaymentType.valueOf(value)
    @TypeConverter fun fromPaymentMethod(value: PaymentMethod?) = value?.name
    @TypeConverter fun toPaymentMethod(value: String?) = value?.let { PaymentMethod.valueOf(it) }
    @TypeConverter fun fromStringList(value: List<String>) = value.joinToString(",")
    @TypeConverter fun toStringList(value: String) = if (value.isEmpty()) emptyList() else value.split(",")
}
