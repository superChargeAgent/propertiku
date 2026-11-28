export type PropertyStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE'
export type PropertyType = 'APARTMENT' | 'HOUSE' | 'CONDO' | 'COMMERCIAL'
export type TenantStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING'
export type MaintenancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type MaintenanceStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
export type MaintenanceCategory = 'PLUMBING' | 'ELECTRICAL' | 'HVAC' | 'APPLIANCE' | 'STRUCTURAL' | 'PEST_CONTROL' | 'OTHER'
export type PaymentStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'PARTIAL' | 'CANCELLED'
export type PaymentType = 'RENT' | 'SECURITY_DEPOSIT' | 'LATE_FEE' | 'MAINTENANCE' | 'UTILITY' | 'OTHER'
export type UserRole = 'ADMIN' | 'OWNER' | 'TENANT' | 'OTHER'

export interface Property {
  id: string
  owner_id?: string
  name: string
  address: string
  city: string
  state: string
  zip_code: string
  type: PropertyType
  status: PropertyStatus
  bedrooms: number
  bathrooms: number
  square_feet: number
  monthly_rent: number
  description: string
  year_built?: number
  image_url?: string
  created_at: string
}

export interface Tenant {
  id: string
  user_id?: string
  property_id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  unit_number?: string
  lease_start: string
  lease_end: string
  monthly_rent: number
  security_deposit: number
  status: TenantStatus
  emergency_contact_name?: string
  emergency_contact_phone?: string
  created_at: string
}

export interface MaintenanceRequest {
  id: string
  property_id: string
  tenant_id?: string
  title: string
  description: string
  category: MaintenanceCategory
  priority: MaintenancePriority
  status: MaintenanceStatus
  scheduled_date?: string
  completed_date?: string
  assigned_to?: string
  estimated_cost?: number
  actual_cost?: number
  created_at: string
  updated_at: string
}

export interface Payment {
  id: string
  tenant_id: string
  property_id: string
  type: PaymentType
  amount: number
  due_date: string
  paid_date?: string
  status: PaymentStatus
  method?: string
  notes?: string
  transaction_id?: string
  created_at: string
}

export interface Profile {
  id: string
  full_name?: string
  phone?: string
  avatar_url?: string
  role: UserRole
}
