'use client'
import { useEffect, useState, Suspense } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Property, Tenant } from '@/types'
import {
  Building2, MapPin, Phone, Bed, Bath,
  Maximize, Users, ArrowLeft, DollarSign, Calendar
} from 'lucide-react'
import Link from 'next/link'

interface OwnerDetail {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
}

const statusColors: Record<string, string> = {
  AVAILABLE:   'bg-emerald-100 text-emerald-700',
  OCCUPIED:    'bg-blue-100 text-blue-700',
  MAINTENANCE: 'bg-amber-100 text-amber-700',
}

function OwnerDetailContent() {
  const { id } = useParams<{ id: string }>()
  const supabase = createClient()

  const [owner, setOwner]         = useState<OwnerDetail | null>(null)
  const [properties, setProperties] = useState<Property[]>([])
  const [tenants, setTenants]       = useState<Tenant[]>([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    async function load() {
      const [profileRes, propsRes] = await Promise.all([
        supabase.from('profiles').select('id, full_name, phone, avatar_url').eq('id', id).single(),
        supabase.from('properties').select('*').eq('owner_id', id),
      ])

      const ownerData = profileRes.data
      const ownedProps: Property[] = propsRes.data || []

      setOwner(ownerData)
      setProperties(ownedProps)

      if (ownedProps.length > 0) {
        const { data: tenantData } = await supabase
          .from('tenants')
          .select('*')
          .in('property_id', ownedProps.map(p => p.id))
        setTenants(tenantData || [])
      }

      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>
  if (!owner)  return <div className="flex items-center justify-center h-64 text-gray-400">Owner not found.</div>

  const totalRevenue    = properties.reduce((s, p) => s + p.monthly_rent, 0)
  const activeTenants   = tenants.filter(t => t.status === 'ACTIVE').length
  const occupiedProps   = properties.filter(p => p.status === 'OCCUPIED').length

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back */}
      <Link href="/admin/owners" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Owners
      </Link>

      {/* Profile header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-start gap-5">
          <div className="w-20 h-20 rounded-2xl bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-3xl flex-shrink-0">
            {owner.full_name ? owner.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-1">
              <h1 className="text-2xl font-bold text-gray-900">{owner.full_name || 'Unnamed Owner'}</h1>
              <span className="text-xs bg-violet-100 text-violet-700 px-2.5 py-1 rounded-full font-semibold">OWNER</span>
            </div>
            {owner.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                <Phone className="w-4 h-4" />
                <span>{owner.phone}</span>
              </div>
            )}
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 text-blue-600 mb-1">
              <Building2 className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{properties.length}</p>
            <p className="text-xs text-gray-400">Properties</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 text-emerald-600 mb-1">
              <Users className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{activeTenants}</p>
            <p className="text-xs text-gray-400">Active Tenants</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 text-violet-600 mb-1">
              <DollarSign className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</p>
            <p className="text-xs text-gray-400">Monthly Rent</p>
          </div>
        </div>
      </div>

      {/* Properties owned */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-blue-600" />
          Properties ({properties.length})
        </h2>

        {properties.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
            <Building2 className="w-8 h-8 opacity-30 mx-auto mb-2" />
            <p className="text-sm">No properties linked to this owner</p>
            <Link href="/admin/properties" className="text-sm text-blue-600 hover:underline mt-1 inline-block">
              Go to Properties to assign one →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {properties.map(prop => {
              const propTenants = tenants.filter(t => t.property_id === prop.id)
              return (
                <div key={prop.id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{prop.name}</h3>
                      <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{prop.address}, {prop.city}, {prop.state}</span>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ml-2 ${statusColors[prop.status]}`}>
                      {prop.status}
                    </span>
                  </div>

                  {/* Stats row */}
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1"><Bed className="w-3.5 h-3.5" />{prop.bedrooms} bd</span>
                    <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5" />{prop.bathrooms} ba</span>
                    <span className="flex items-center gap-1"><Maximize className="w-3.5 h-3.5" />{prop.square_feet.toLocaleString()} sqft</span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-sm">
                    <span className="font-semibold text-gray-800">${prop.monthly_rent.toLocaleString()}<span className="text-xs text-gray-400 font-normal">/mo</span></span>
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Users className="w-3.5 h-3.5" />
                      {propTenants.length} tenant{propTenants.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Tenant names */}
                  {propTenants.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {propTenants.map(t => (
                        <span key={t.id} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {t.first_name} {t.last_name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Tenant list */}
      {tenants.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            Tenants ({tenants.length})
          </h2>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {tenants.map(t => (
              <div key={t.id} className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm">
                    {t.first_name[0]}{t.last_name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{t.first_name} {t.last_name}</p>
                    <p className="text-xs text-gray-400">{t.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    t.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' :
                    t.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
                  }`}>{t.status}</span>
                  <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5 justify-end">
                    <Calendar className="w-3 h-3" />
                    <span>until {t.lease_end}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function OwnerDetailPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>}>
      <OwnerDetailContent />
    </Suspense>
  )
}
