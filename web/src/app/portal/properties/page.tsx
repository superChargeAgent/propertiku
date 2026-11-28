'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Property, Tenant } from '@/types'
import {
  Building2, MapPin, Bed, Bath, Maximize, Calendar, DollarSign,
  CheckCircle, Clock, Wrench
} from 'lucide-react'

const statusColors: Record<string, string> = {
  AVAILABLE:   'bg-emerald-100 text-emerald-700',
  OCCUPIED:    'bg-blue-100 text-blue-700',
  MAINTENANCE: 'bg-amber-100 text-amber-700',
}

export default function PortalPropertiesPage() {
  const supabase = createClient()
  const [property, setProperty] = useState<Property | null>(null)
  const [tenant, setTenant]     = useState<Tenant | null>(null)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return setLoading(false)

      // Get the tenant record for this user
      const { data: tenantData } = await supabase
        .from('tenants')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (tenantData) {
        setTenant(tenantData)
        const { data: propData } = await supabase
          .from('properties')
          .select('*')
          .eq('id', tenantData.property_id)
          .single()
        setProperty(propData)
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>
  }

  if (!tenant || !property) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-gray-400">
        <Building2 className="w-10 h-10 opacity-30" />
        <p className="text-sm">No property linked to your account yet.</p>
        <p className="text-xs text-gray-300">Contact your property manager to get set up.</p>
      </div>
    )
  }

  const leaseDays = Math.ceil(
    (new Date(tenant.lease_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Property</h1>
        <p className="text-gray-500 text-sm mt-1">Your current rental property</p>
      </div>

      {/* Hero card */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {/* Placeholder banner */}
        <div className="h-36 bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
          <Building2 className="w-16 h-16 text-white/40" />
        </div>

        <div className="p-5">
          {/* Name + status */}
          <div className="flex items-start justify-between gap-3 mb-1">
            <h2 className="text-xl font-bold text-gray-900">{property.name}</h2>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${statusColors[property.status]}`}>
              {property.status}
            </span>
          </div>

          {/* Address */}
          <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-4">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>{property.address}, {property.city}, {property.state} {property.zip_code}</span>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <Bed className="w-4 h-4 text-gray-400 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-800">{property.bedrooms}</p>
              <p className="text-xs text-gray-400">Bedrooms</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <Bath className="w-4 h-4 text-gray-400 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-800">{property.bathrooms}</p>
              <p className="text-xs text-gray-400">Bathrooms</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <Maximize className="w-4 h-4 text-gray-400 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-800">{property.square_feet.toLocaleString()}</p>
              <p className="text-xs text-gray-400">sq ft</p>
            </div>
          </div>

          {/* Type + year */}
          <div className="flex gap-2 text-xs text-gray-500">
            <span className="bg-gray-100 px-2.5 py-1 rounded-full">{property.type}</span>
            {property.year_built && (
              <span className="bg-gray-100 px-2.5 py-1 rounded-full">Built {property.year_built}</span>
            )}
          </div>
        </div>
      </div>

      {/* Lease details */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-600" />
          Lease Details
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Unit</p>
            <p className="font-medium text-gray-800">{tenant.unit_number || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Monthly Rent</p>
            <p className="font-medium text-gray-800 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" />
              {tenant.monthly_rent.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Lease Start</p>
            <p className="font-medium text-gray-800">{tenant.lease_start}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Lease End</p>
            <p className="font-medium text-gray-800">{tenant.lease_end}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Security Deposit</p>
            <p className="font-medium text-gray-800">${tenant.security_deposit.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Lease Status</p>
            <p className={`font-medium text-sm flex items-center gap-1 ${
              leaseDays > 60 ? 'text-emerald-600' :
              leaseDays > 0  ? 'text-amber-600' : 'text-red-600'
            }`}>
              {leaseDays > 0
                ? <><CheckCircle className="w-3.5 h-3.5" />{leaseDays}d remaining</>
                : <><Clock className="w-3.5 h-3.5" />Expired</>
              }
            </p>
          </div>
        </div>
      </div>

      {/* Description */}
      {property.description && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-gray-400" />
            About this property
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed">{property.description}</p>
        </div>
      )}
    </div>
  )
}
