'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Property, PropertyStatus, PropertyType } from '@/types'
import { Plus, Search, Building2, Bed, Bath, Pencil, Trash2, X } from 'lucide-react'

const statusColors: Record<string, string> = {
  OCCUPIED:    'bg-emerald-100 text-emerald-700',
  AVAILABLE:   'bg-blue-100 text-blue-700',
  MAINTENANCE: 'bg-amber-100 text-amber-700',
}

const TYPES:    PropertyType[]   = ['APARTMENT','HOUSE','CONDO','COMMERCIAL']
const STATUSES: PropertyStatus[] = ['AVAILABLE','OCCUPIED','MAINTENANCE']

const emptyForm = {
  name: '', address: '', city: '', state: '', zip_code: '',
  type: 'APARTMENT' as PropertyType, status: 'AVAILABLE' as PropertyStatus,
  bedrooms: 1, bathrooms: 1, square_feet: 500, monthly_rent: 0,
  description: '', year_built: new Date().getFullYear(), image_url: ''
}

// ─── Slide-over modal ─────────────────────────────────────────
function PropertyModal({
  mode, initial, ownerId, onClose, onSaved
}: {
  mode: 'add' | 'edit'
  initial: typeof emptyForm & { id?: string }
  ownerId: string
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
    if (!form.name || !form.address || !form.city || !form.state || !form.zip_code) {
      setError('Please fill in all required fields'); return
    }
    setSaving(true); setError('')
    const payload = {
      name: form.name, address: form.address, city: form.city,
      state: form.state, zip_code: form.zip_code,
      type: form.type, status: form.status,
      bedrooms: Number(form.bedrooms), bathrooms: Number(form.bathrooms),
      square_feet: Number(form.square_feet), monthly_rent: Number(form.monthly_rent),
      description: form.description,
      year_built: form.year_built ? Number(form.year_built) : null,
      image_url: form.image_url || null,
      ...(mode === 'add' ? { owner_id: ownerId } : {})
    }
    const { error: err } = mode === 'add'
      ? await supabase.from('properties').insert(payload)
      : await supabase.from('properties').update(payload).eq('id', form.id!)
    if (err) { setError(err.message); setSaving(false); return }
    onSaved()
  }

  const field = (label: string, key: string, type = 'text', required = false) => (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      <input type={type} value={(form as any)[key] ?? ''} onChange={e => set(key, e.target.value)} required={required}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-lg bg-white h-full overflow-y-auto shadow-xl flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-lg font-semibold text-gray-900">{mode === 'add' ? 'Add Property' : 'Edit Property'}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4 flex-1">
          {field('Property Name', 'name', 'text', true)}
          {field('Street Address', 'address', 'text', true)}
          <div className="grid grid-cols-2 gap-3">
            {field('City', 'city', 'text', true)}
            {field('State', 'state', 'text', true)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {field('ZIP Code', 'zip_code', 'text', true)}
            {field('Year Built', 'year_built', 'number')}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {field('Bedrooms', 'bedrooms', 'number')}
            {field('Bathrooms', 'bathrooms', 'number')}
            {field('Sq Ft', 'square_feet', 'number')}
          </div>
          {field('Monthly Rent ($)', 'monthly_rent', 'number', true)}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none" />
          </div>
          {error && <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
        </form>
        <div className="p-5 border-t border-gray-200 sticky bottom-0 bg-white flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
          <button onClick={handleSubmit as any} disabled={saving}
            className="flex-1 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">
            {saving ? 'Saving…' : mode === 'add' ? 'Add Property' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────
export default function OwnerPropertiesPage() {
  const supabase = createClient()
  const [properties, setProperties] = useState<Property[]>([])
  const [ownerId, setOwnerId]       = useState<string>('')
  const [search, setSearch]         = useState('')
  const [loading, setLoading]       = useState(true)
  const [modal, setModal]           = useState<'add' | 'edit' | null>(null)
  const [editing, setEditing]       = useState<Property | null>(null)
  const [deleting, setDeleting]     = useState<Property | null>(null)

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return setLoading(false)
    setOwnerId(user.id)
    const { data } = await supabase
      .from('properties').select('*')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })
    setProperties(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (id: string, status: Property['status']) => {
    await supabase.from('properties').update({ status }).eq('id', id)
    setProperties(prev => prev.map(p => p.id === id ? { ...p, status } : p))
  }

  const handleDelete = async (p: Property) => {
    await supabase.from('properties').delete().eq('id', p.id)
    setProperties(prev => prev.filter(x => x.id !== p.id))
    setDeleting(null)
  }

  const filtered = properties.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.city.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Properties</h1>
          <p className="text-sm text-gray-500 mt-0.5">{properties.length} total</p>
        </div>
        <button onClick={() => { setEditing(null); setModal('add') }}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Add Property
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search properties..."
          className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm" />
      </div>

      {loading ? <div className="text-center py-16 text-gray-400">Loading…</div> : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Building2 className="w-10 h-10 opacity-30 mx-auto mb-2" />
          <p className="text-sm">{search ? 'No properties match your search' : 'No properties yet — add your first one!'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(property => (
            <div key={property.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-violet-50 rounded-lg flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{property.name}</p>
                    <p className="text-xs text-gray-500">{property.city}, {property.state}</p>
                  </div>
                </div>
                {/* Inline status selector */}
                <select value={property.status}
                  onChange={e => updateStatus(property.id, e.target.value as Property['status'])}
                  className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer ${statusColors[property.status]}`}>
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                </select>
              </div>
              <p className="text-xs text-gray-400 mb-3 truncate">{property.address}</p>
              <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                <span className="flex items-center gap-1"><Bed className="w-3.5 h-3.5" />{property.bedrooms} bd</span>
                <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5" />{property.bathrooms} ba</span>
                <span>{property.square_feet.toLocaleString()} sqft</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className="font-bold text-violet-600">${property.monthly_rent.toLocaleString()}<span className="text-xs font-normal text-gray-400">/mo</span></span>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(property); setModal('edit') }}
                    className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeleting(property)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit modal */}
      {modal && (
        <PropertyModal
          mode={modal}
          ownerId={ownerId}
          initial={editing ? {
            id: editing.id, name: editing.name, address: editing.address,
            city: editing.city, state: editing.state, zip_code: editing.zip_code,
            type: editing.type, status: editing.status, bedrooms: editing.bedrooms,
            bathrooms: editing.bathrooms, square_feet: editing.square_feet,
            monthly_rent: editing.monthly_rent, description: editing.description,
            year_built: editing.year_built ?? new Date().getFullYear(), image_url: editing.image_url ?? ''
          } : emptyForm}
          onClose={() => { setModal(null); setEditing(null) }}
          onSaved={() => { setModal(null); setEditing(null); load() }}
        />
      )}

      {/* Delete confirmation */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setDeleting(null)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Delete Property?</h3>
            <p className="text-sm text-gray-500 mb-5">
              <strong>{deleting.name}</strong> will be permanently deleted. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleting(null)} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
              <button onClick={() => handleDelete(deleting)} className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
