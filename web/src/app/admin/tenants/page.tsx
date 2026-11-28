'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Tenant, TenantStatus } from '@/types'
import { Plus, Search, Mail, Phone, X, Pencil, Trash2 } from 'lucide-react'

const statusColors: Record<string, string> = {
  ACTIVE:   'bg-emerald-100 text-emerald-700',
  INACTIVE: 'bg-gray-100 text-gray-600',
  PENDING:  'bg-amber-100 text-amber-700',
}

const STATUSES: TenantStatus[] = ['ACTIVE', 'PENDING', 'INACTIVE']

interface PropertyStub { id: string; name: string; city: string }

const emptyForm = {
  property_id: '', first_name: '', last_name: '', email: '', phone: '',
  unit_number: '', lease_start: '', lease_end: '',
  monthly_rent: 0, security_deposit: 0,
  status: 'PENDING' as TenantStatus,
  emergency_contact_name: '', emergency_contact_phone: ''
}

// ─── Slide-over modal ─────────────────────────────────────────
function TenantModal({
  mode, initial, properties, onClose, onSaved
}: {
  mode: 'add' | 'edit'
  initial: typeof emptyForm & { id?: string }
  properties: PropertyStub[]
  onClose: () => void
  onSaved: () => void
}) {
  const supabase = createClient()
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.first_name || !form.last_name || !form.email || !form.property_id || !form.lease_start || !form.lease_end) {
      setError('Please fill in all required fields'); return
    }
    setSaving(true); setError('')
    const payload = {
      property_id: form.property_id,
      first_name: form.first_name, last_name: form.last_name,
      email: form.email, phone: form.phone,
      unit_number: form.unit_number || null,
      lease_start: form.lease_start, lease_end: form.lease_end,
      monthly_rent: Number(form.monthly_rent),
      security_deposit: Number(form.security_deposit),
      status: form.status,
      emergency_contact_name: form.emergency_contact_name || null,
      emergency_contact_phone: form.emergency_contact_phone || null,
    }
    const { error: err } = mode === 'add'
      ? await supabase.from('tenants').insert(payload)
      : await supabase.from('tenants').update(payload).eq('id', form.id!)
    if (err) { setError(err.message); setSaving(false); return }
    onSaved()
  }

  const field = (label: string, key: string, type = 'text', required = false) => (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      <input type={type} value={(form as any)[key] ?? ''} onChange={e => set(key, e.target.value)} required={required}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-lg bg-white h-full overflow-y-auto shadow-xl flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-lg font-semibold text-gray-900">{mode === 'add' ? 'Add Tenant' : 'Edit Tenant'}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4 flex-1">
          {/* Property */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Property<span className="text-red-500 ml-0.5">*</span></label>
            <select value={form.property_id} onChange={e => set('property_id', e.target.value)} required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select a property…</option>
              {properties.map(p => <option key={p.id} value={p.id}>{p.name} — {p.city}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {field('First Name', 'first_name', 'text', true)}
            {field('Last Name', 'last_name', 'text', true)}
          </div>
          {field('Email', 'email', 'email', true)}
          <div className="grid grid-cols-2 gap-3">
            {field('Phone', 'phone', 'tel')}
            {field('Unit Number', 'unit_number')}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {field('Lease Start', 'lease_start', 'date', true)}
            {field('Lease End', 'lease_end', 'date', true)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {field('Monthly Rent ($)', 'monthly_rent', 'number', true)}
            {field('Security Deposit ($)', 'security_deposit', 'number')}
          </div>
          {/* Status */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
            <select value={form.status} onChange={e => set('status', e.target.value as TenantStatus)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide pt-1">Emergency Contact</p>
          <div className="grid grid-cols-2 gap-3">
            {field('Name', 'emergency_contact_name')}
            {field('Phone', 'emergency_contact_phone', 'tel')}
          </div>
          {error && <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
        </form>
        <div className="p-5 border-t border-gray-200 sticky bottom-0 bg-white flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
          <button onClick={handleSubmit as any} disabled={saving}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">
            {saving ? 'Saving…' : mode === 'add' ? 'Add Tenant' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────
export default function AdminTenantsPage() {
  const supabase = createClient()
  const [tenants, setTenants]       = useState<Tenant[]>([])
  const [properties, setProperties] = useState<PropertyStub[]>([])
  const [search, setSearch]         = useState('')
  const [loading, setLoading]       = useState(true)
  const [modal, setModal]           = useState<'add' | 'edit' | null>(null)
  const [editing, setEditing]       = useState<Tenant | null>(null)
  const [deleting, setDeleting]     = useState<Tenant | null>(null)

  const load = async () => {
    const [tenantRes, propRes] = await Promise.all([
      supabase.from('tenants').select('*').order('created_at', { ascending: false }),
      supabase.from('properties').select('id, name, city'),
    ])
    setTenants(tenantRes.data || [])
    setProperties(propRes.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (t: Tenant) => {
    await supabase.from('tenants').delete().eq('id', t.id)
    setTenants(prev => prev.filter(x => x.id !== t.id))
    setDeleting(null)
  }

  const filtered = tenants.filter(t =>
    `${t.first_name} ${t.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
    t.email.toLowerCase().includes(search.toLowerCase())
  )

  const propName = (id: string) => properties.find(p => p.id === id)?.name ?? '—'

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tenants</h1>
          <p className="text-sm text-gray-500 mt-0.5">{tenants.filter(t => t.status === 'ACTIVE').length} active</p>
        </div>
        <button onClick={() => { setEditing(null); setModal('add') }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Add Tenant
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tenants..."
          className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tenant</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Contact</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Property</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Lease</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Rent</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(tenant => (
                <tr key={tenant.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {tenant.first_name[0]}{tenant.last_name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{tenant.first_name} {tenant.last_name}</p>
                        <p className="text-xs text-gray-500 md:hidden">{tenant.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="space-y-0.5">
                      <p className="flex items-center gap-1 text-xs text-gray-500"><Mail className="w-3 h-3" />{tenant.email}</p>
                      <p className="flex items-center gap-1 text-xs text-gray-500"><Phone className="w-3 h-3" />{tenant.phone}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-xs text-gray-500">{propName(tenant.property_id)}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-xs text-gray-500">{tenant.lease_start} → {tenant.lease_end}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">${tenant.monthly_rent.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[tenant.status]}`}>{tenant.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => { setEditing(tenant); setModal('edit') }}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleting(tenant)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-center py-8 text-gray-400 text-sm">{search ? 'No tenants match your search' : 'No tenants yet — add one!'}</p>
          )}
        </div>
      )}

      {/* Add / Edit modal */}
      {modal && (
        <TenantModal
          mode={modal}
          initial={editing ? {
            id: editing.id,
            property_id: editing.property_id,
            first_name: editing.first_name, last_name: editing.last_name,
            email: editing.email, phone: editing.phone,
            unit_number: editing.unit_number ?? '',
            lease_start: editing.lease_start, lease_end: editing.lease_end,
            monthly_rent: editing.monthly_rent, security_deposit: editing.security_deposit,
            status: editing.status,
            emergency_contact_name: editing.emergency_contact_name ?? '',
            emergency_contact_phone: editing.emergency_contact_phone ?? '',
          } : emptyForm}
          properties={properties}
          onClose={() => { setModal(null); setEditing(null) }}
          onSaved={() => { setModal(null); setEditing(null); load() }}
        />
      )}

      {/* Delete confirmation */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setDeleting(null)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Remove Tenant?</h3>
            <p className="text-sm text-gray-500 mb-5">
              <strong>{deleting.first_name} {deleting.last_name}</strong> will be removed. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleting(null)} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
              <button onClick={() => handleDelete(deleting)} className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
