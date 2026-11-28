'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { UserRole } from '@/types'

interface PropertyStub { id: string; name: string; city: string; owner_id: string | null }
import {
  Plus, Search, UserCog, Building2, Mail, Shield,
  Eye, EyeOff, X, Check, Pencil, Trash2, ChevronDown
} from 'lucide-react'

interface UserProfile {
  id: string
  full_name: string | null
  phone: string | null
  role: UserRole
  created_at: string
  email?: string
  linked_property?: string | null
}

const roleBadge: Record<UserRole, string> = {
  ADMIN:  'bg-blue-100 text-blue-700',
  OWNER:  'bg-violet-100 text-violet-700',
  TENANT: 'bg-emerald-100 text-emerald-700',
  OTHER:  'bg-gray-100 text-gray-600',
}

const roleOptions: UserRole[] = ['ADMIN', 'OWNER', 'TENANT', 'OTHER']

// ─── Add / Edit User Modal ──────────────────────────────────────
function UserModal({
  mode, user, properties, onClose, onSave
}: {
  mode: 'add' | 'edit'
  user?: UserProfile
  properties: PropertyStub[]
  onClose: () => void
  onSave: (data: {
    email: string; password: string; fullName: string
    phone: string; role: UserRole; propertyId: string
  }) => Promise<string | null>
}) {
  const [email, setEmail]         = useState(user?.email || '')
  const [password, setPassword]   = useState('')
  const [fullName, setFullName]   = useState(user?.full_name || '')
  const [phone, setPhone]         = useState(user?.phone || '')
  const [role, setRole]           = useState<UserRole>(user?.role || 'TENANT')
  const [propertyId, setPropertyId] = useState(user?.linked_property || '')
  const [showPass, setShowPass]   = useState(false)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'add' && !password) { setError('Password is required'); return }
    setSaving(true)
    setError('')
    const err = await onSave({ email, password, fullName, phone, role, propertyId })
    if (err) { setError(err); setSaving(false) }
    else onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">{mode === 'add' ? 'Add New User' : 'Edit User'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input value={fullName} onChange={e => setFullName(e.target.value)} required
              placeholder="e.g. James Carter"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              placeholder="user@local.com" disabled={mode === 'edit'}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {mode === 'add' ? 'Password' : 'New Password'} {mode === 'edit' && <span className="text-gray-400 font-normal">(leave blank to keep current)</span>}
            </label>
            <div className="relative">
              <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                placeholder={mode === 'add' ? 'Min 6 characters' : 'Enter new password'}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10" />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input value={phone} onChange={e => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <div className="relative">
              <select value={role} onChange={e => setRole(e.target.value as UserRole)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none pr-8">
                {roleOptions.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Link to property — relevant for OWNER and TENANT */}
          {(role === 'OWNER' || role === 'TENANT') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Link to Property {role === 'OWNER' ? '(as Owner)' : '(as Tenant)'}
              </label>
              <div className="relative">
                <select value={propertyId} onChange={e => setPropertyId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none pr-8">
                  <option value="">— No property linked —</option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.city})</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              {role === 'OWNER' && <p className="text-xs text-gray-400 mt-1">The user will be set as owner_id of this property.</p>}
              {role === 'TENANT' && <p className="text-xs text-gray-400 mt-1">A tenant record will be created linking this user to the property.</p>}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-3 py-2">{error}</div>
          )}

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2">
              {saving ? 'Saving…' : <><Check className="w-4 h-4" /> {mode === 'add' ? 'Create User' : 'Save Changes'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────
export default function AdminUsersPage() {
  const supabase = createClient()
  const [users, setUsers]           = useState<UserProfile[]>([])
  const [properties, setProperties] = useState<PropertyStub[]>([])
  const [search, setSearch]         = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [loading, setLoading]       = useState(true)
  const [modal, setModal]           = useState<'add' | 'edit' | null>(null)
  const [editing, setEditing]       = useState<UserProfile | undefined>()
  const [deleting, setDeleting]     = useState<string | null>(null)

  const load = async () => {
    const [profilesRes, propsRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('properties').select('id, name, city, owner_id'),
    ])
    // Annotate profiles with their linked property
    const props = propsRes.data || []
    const profiles = (profilesRes.data || []).map((p: UserProfile) => ({
      ...p,
      linked_property: props.find((pr: any) => pr.owner_id === p.id)?.id || null
    }))
    setUsers(profiles)
    setProperties(propsRes.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSave = async (data: {
    email: string; password: string; fullName: string
    phone: string; role: UserRole; propertyId: string
  }): Promise<string | null> => {
    if (modal === 'add') {
      // Create user via service role (needs server-side) — use signUp for now
      const { data: authData, error: signUpErr } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: { data: { full_name: data.fullName } }
      })
      if (signUpErr) return signUpErr.message
      const userId = authData.user?.id
      if (!userId) return 'Failed to create user'

      // Update profile with role, name, phone
      await supabase.from('profiles').upsert({
        id: userId, full_name: data.fullName, phone: data.phone, role: data.role
      })

      // Link to property
      if (data.propertyId) {
        if (data.role === 'OWNER') {
          await supabase.from('properties').update({ owner_id: userId }).eq('id', data.propertyId)
        }
      }
    } else if (modal === 'edit' && editing) {
      // Update profile
      await supabase.from('profiles').update({
        full_name: data.fullName, phone: data.phone, role: data.role
      }).eq('id', editing.id)

      // Update property link
      if (data.role === 'OWNER' && data.propertyId) {
        // Clear old ownership first
        await supabase.from('properties').update({ owner_id: null }).eq('owner_id', editing.id)
        await supabase.from('properties').update({ owner_id: editing.id }).eq('id', data.propertyId)
      } else if (!data.propertyId) {
        await supabase.from('properties').update({ owner_id: null }).eq('owner_id', editing.id)
      }
    }

    await load()
    return null
  }

  const handleDelete = async (userId: string) => {
    // Clear ownership
    await supabase.from('properties').update({ owner_id: null }).eq('owner_id', userId)
    // Delete profile (cascades from auth.users not available via anon — just clear the profile)
    await supabase.from('profiles').delete().eq('id', userId)
    setUsers(prev => prev.filter(u => u.id !== userId))
    setDeleting(null)
  }

  const filtered = users.filter(u =>
    (roleFilter === 'all' || u.role === roleFilter) &&
    (search === '' ||
      (u.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase()))
  )

  const roleCounts = roleOptions.reduce((acc, r) => {
    acc[r] = users.filter(u => u.role === r).length
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-sm text-gray-500 mt-0.5">{users.length} total accounts</p>
        </div>
        <button onClick={() => { setEditing(undefined); setModal('add') }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Role summary chips */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setRoleFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${roleFilter === 'all' ? 'bg-gray-800 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          All <span className="ml-1 text-xs opacity-70">{users.length}</span>
        </button>
        {roleOptions.map(r => (
          <button key={r} onClick={() => setRoleFilter(r === roleFilter ? 'all' : r)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${roleFilter === r ? 'bg-gray-800 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {r} <span className="ml-1 text-xs opacity-70">{roleCounts[r]}</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email…"
          className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
      </div>

      {/* Users table */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">User</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Role</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Phone</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Linked Property</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Joined</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(user => {
                const initials = (user.full_name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                const linkedProp = properties.find(p => p.owner_id === user.id || p.id === user.linked_property)
                return (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-violet-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 truncate">{user.full_name || '—'}</p>
                          <p className="text-xs text-gray-400 flex items-center gap-1 truncate">
                            <Mail className="w-3 h-3 flex-shrink-0" />
                            {user.email || user.id.slice(0, 8) + '…'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${roleBadge[user.role]}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-sm hidden md:table-cell">
                      {user.phone || <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {linkedProp ? (
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <span className="text-sm text-gray-700 truncate max-w-[140px]">{linkedProp.name}</span>
                        </div>
                      ) : (
                        <span className="text-gray-300 text-sm">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 hidden lg:table-cell">
                      {user.created_at.slice(0, 10)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditing(user); setModal('edit') }}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit user">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleting(user.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete user">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <UserCog className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">No users found</p>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modal && (
        <UserModal
          mode={modal}
          user={editing}
          properties={properties}
          onClose={() => { setModal(null); setEditing(undefined) }}
          onSave={handleSave}
        />
      )}

      {/* Delete confirmation */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDeleting(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <h3 className="font-bold text-gray-900 mb-2">Delete user?</h3>
            <p className="text-sm text-gray-500 mb-5">This will remove the user's profile. Their auth account must be deleted separately in Supabase Auth.</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleting(null)}
                className="flex-1 border border-gray-300 text-gray-600 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleting)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg text-sm font-semibold">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
