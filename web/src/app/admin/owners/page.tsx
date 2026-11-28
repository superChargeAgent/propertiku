'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { UserRole } from '@/types'
import { UserCircle2, Building2, Search, Phone, Mail, ChevronRight } from 'lucide-react'
import Link from 'next/link'

interface OwnerProfile {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  role: UserRole
  email?: string
  property_count: number
  properties: { id: string; name: string; city: string; status: string }[]
}

const statusColors: Record<string, string> = {
  AVAILABLE:   'bg-emerald-100 text-emerald-700',
  OCCUPIED:    'bg-blue-100 text-blue-700',
  MAINTENANCE: 'bg-amber-100 text-amber-700',
}

export default function AdminOwnersPage() {
  const supabase = createClient()
  const [owners, setOwners]   = useState<OwnerProfile[]>([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      // Fetch all OWNER profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, phone, avatar_url, role')
        .eq('role', 'OWNER')

      if (!profiles?.length) { setLoading(false); return }

      // Fetch properties for each owner
      const { data: props } = await supabase
        .from('properties')
        .select('id, name, city, status, owner_id')
        .in('owner_id', profiles.map(p => p.id))

      // Fetch emails from auth — we can query profiles joined but emails live in auth.users
      // Use the users page approach: load from profiles only (email not in profiles table)
      const enriched: OwnerProfile[] = profiles.map(p => {
        const owned = (props || []).filter(pr => pr.owner_id === p.id)
        return {
          ...p,
          property_count: owned.length,
          properties: owned.map(pr => ({ id: pr.id, name: pr.name, city: pr.city, status: pr.status }))
        }
      })

      setOwners(enriched)
      setLoading(false)
    }
    load()
  }, [])

  const filtered = owners.filter(o =>
    search === '' ||
    (o.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (o.phone || '').includes(search)
  )

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Owners</h1>
          <p className="text-sm text-gray-500 mt-0.5">{owners.length} registered property owners</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or phone…"
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-gray-400">
          <UserCircle2 className="w-10 h-10 opacity-30 mb-2" />
          <p className="text-sm">{search ? 'No owners match your search' : 'No owners registered yet'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(owner => (
            <Link
              key={owner.id}
              href={`/admin/owners/${owner.id}`}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-blue-200 transition-all group"
            >
              {/* Avatar + name */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-lg flex-shrink-0">
                  {owner.full_name ? owner.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{owner.full_name || 'Unnamed Owner'}</p>
                  <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium">OWNER</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 ml-auto transition-colors flex-shrink-0" />
              </div>

              {/* Contact */}
              {owner.phone && (
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{owner.phone}</span>
                </div>
              )}

              {/* Properties */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                  <Building2 className="w-3.5 h-3.5" />
                  <span className="font-medium">{owner.property_count} {owner.property_count === 1 ? 'property' : 'properties'}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {owner.properties.slice(0, 3).map(p => (
                    <span key={p.id} className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[p.status] || 'bg-gray-100 text-gray-600'}`}>
                      {p.name}
                    </span>
                  ))}
                  {owner.property_count > 3 && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">+{owner.property_count - 3} more</span>
                  )}
                  {owner.property_count === 0 && (
                    <span className="text-xs text-gray-400 italic">No properties linked</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
