'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { UserRole } from '@/types'
import { UserCircle2, Building2, Search, Phone, ChevronRight, Plus, X } from 'lucide-react'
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

// ─── Add Owner modal ──────────────────────────────────────────
function AddOwnerModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [fullName, setFullName]   = useState('')
  const [phone, setPhone]         = useState('')
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password || !fullName) { setError('Name, email and password are required'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setSaving(true); setError('')
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, fullName, phone, role: 'OWNER' })
    })
    const json = await res.json()
    if (!res.ok) { setError(json.error ?? 'Failed to create owner'); setSaving(false); return }
    onSaved()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Add Owner</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} required placeholder="Jane Smith"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Phone</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 555 000 0000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Password <span className="text-red-500">*</span></label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Min. 8 characters"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          {error && <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">
              {saving ? 'Creating…' : 'Add Owner'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────
export default function AdminOwnersPage() {
  const supabase = createClient()
  const [owners, setOwners]     = useState<OwnerProfile[]>([])
  const [search, setSearch]     = useState('')
  const [loading, setLoading]   = useState(true)
  const [showAdd, setShowAdd]   = useState(false)

  const load = async () => {
    setLoading(true)
    async function loadInner() {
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
    await loadInner()
  }

  useEffect(() => { load() }, [])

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
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Add Owner
        </button>
      </div>
      {showAdd && <AddOwnerModal onClose={() => setShowAdd(false)} onSaved={() => { setShowAdd(false); load() }} />}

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
