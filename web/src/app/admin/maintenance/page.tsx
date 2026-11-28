'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { MaintenanceRequest } from '@/types'
import { Plus, Search } from 'lucide-react'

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

export default function AdminMaintenancePage() {
  const supabase = createClient()
  const [requests, setRequests] = useState<MaintenanceRequest[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('maintenance_requests').select('*').order('created_at', { ascending: false })
      .then(({ data }) => { setRequests(data || []); setLoading(false) })
  }, [])

  const filtered = requests.filter(r =>
    (statusFilter === 'all' || r.status === statusFilter) &&
    (r.title.toLowerCase().includes(search.toLowerCase()) || r.description.toLowerCase().includes(search.toLowerCase()))
  )

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('maintenance_requests').update({ status }).eq('id', id)
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: status as MaintenanceRequest['status'] } : r))
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Maintenance</h1>
          <p className="text-sm text-gray-500 mt-0.5">{requests.filter(r => r.status === 'OPEN' || r.status === 'IN_PROGRESS').length} open</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> New Request
        </button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search requests..."
            className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="all">All Status</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(req => (
            <div key={req.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-semibold text-gray-900 text-sm">{req.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[req.priority]}`}>{req.priority}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[req.status]}`}>{req.status.replace('_', ' ')}</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-2 line-clamp-2">{req.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span>{req.category.replace('_', ' ')}</span>
                    <span>{req.created_at.slice(0, 10)}</span>
                    {req.assigned_to && <span>→ {req.assigned_to}</span>}
                    {req.estimated_cost && <span>Est. ${req.estimated_cost.toLocaleString()}</span>}
                  </div>
                </div>
                <select
                  value={req.status}
                  onChange={e => updateStatus(req.id, e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-shrink-0">
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No requests found</p>}
        </div>
      )}
    </div>
  )
}
