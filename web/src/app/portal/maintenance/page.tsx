'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { MaintenanceRequest } from '@/types'
import { Plus } from 'lucide-react'

const priorityColors: Record<string, string> = {
  URGENT: 'bg-red-100 text-red-700',
  HIGH: 'bg-amber-100 text-amber-700',
  MEDIUM: 'bg-blue-100 text-blue-700',
  LOW: 'bg-emerald-100 text-emerald-700',
}
const statusColors: Record<string, string> = {
  OPEN: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-gray-100 text-gray-600',
}

export default function PortalMaintenancePage() {
  const supabase = createClient()
  const [requests, setRequests] = useState<MaintenanceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', category: 'OTHER', priority: 'MEDIUM' })
  const [tenantId, setTenantId] = useState<string | null>(null)
  const [propertyId, setPropertyId] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: tenant } = await supabase.from('tenants').select('id,property_id').eq('user_id', user.id).single()
      if (!tenant) return
      setTenantId(tenant.id)
      setPropertyId(tenant.property_id)
      const { data } = await supabase.from('maintenance_requests').select('*').eq('tenant_id', tenant.id).order('created_at', { ascending: false })
      setRequests(data || [])
      setLoading(false)
    }
    load()
  }, [])

  const submitRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tenantId || !propertyId) return
    const { data } = await supabase.from('maintenance_requests').insert({
      ...form, tenant_id: tenantId, property_id: propertyId, status: 'OPEN'
    }).select().single()
    if (data) {
      setRequests(prev => [data as MaintenanceRequest, ...prev])
      setForm({ title: '', description: '', category: 'OTHER', priority: 'MEDIUM' })
      setShowForm(false)
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Maintenance</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> New Request
        </button>
      </div>

      {showForm && (
        <form onSubmit={submitRequest} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h2 className="font-semibold text-gray-800">Submit a Request</h2>
          <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
            placeholder="Issue title" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          <textarea required value={form.description} onChange={e => setForm({...form, description: e.target.value})}
            placeholder="Describe the issue in detail..." rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
              {['PLUMBING','ELECTRICAL','HVAC','APPLIANCE','STRUCTURAL','PEST_CONTROL','OTHER'].map(c => (
                <option key={c} value={c}>{c.replace('_', ' ')}</option>
              ))}
            </select>
            <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
              {['LOW','MEDIUM','HIGH','URGENT'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Submit</button>
            <button type="button" onClick={() => setShowForm(false)} className="border border-gray-300 px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {requests.map(req => (
          <div key={req.id} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm text-gray-900 mb-1">{req.title}</p>
                <p className="text-xs text-gray-500 mb-2">{req.description}</p>
                <div className="flex gap-2 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[req.priority]}`}>{req.priority}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[req.status]}`}>{req.status.replace('_', ' ')}</span>
                  <span className="text-xs text-gray-400">{req.category.replace('_', ' ')}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 flex-shrink-0">{req.created_at.slice(0, 10)}</p>
            </div>
            {req.assigned_to && (
              <p className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-100">Assigned to: {req.assigned_to}</p>
            )}
          </div>
        ))}
        {requests.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No maintenance requests</p>}
      </div>
    </div>
  )
}
