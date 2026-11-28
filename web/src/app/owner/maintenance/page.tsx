'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { MaintenanceRequest } from '@/types'

const priorityColors: Record<string, string> = {
  URGENT: 'bg-red-100 text-red-700', HIGH: 'bg-amber-100 text-amber-700',
  MEDIUM: 'bg-blue-100 text-blue-700', LOW: 'bg-emerald-100 text-emerald-700',
}
const statusColors: Record<string, string> = {
  OPEN: 'bg-blue-100 text-blue-700', IN_PROGRESS: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700', CANCELLED: 'bg-gray-100 text-gray-600',
}

export default function OwnerMaintenancePage() {
  const supabase = createClient()
  const [requests, setRequests] = useState<MaintenanceRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('maintenance_requests').select('*').order('created_at', { ascending: false })
      .then(({ data }) => { setRequests(data || []); setLoading(false) })
  }, [])

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('maintenance_requests').update({ status }).eq('id', id)
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: status as MaintenanceRequest['status'] } : r))
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Maintenance</h1>
      <div className="flex gap-3 text-sm text-gray-500">
        <span className="font-medium text-amber-600">{requests.filter(r => r.status === 'OPEN').length} open</span>
        <span>·</span>
        <span className="font-medium text-blue-600">{requests.filter(r => r.status === 'IN_PROGRESS').length} in progress</span>
        <span>·</span>
        <span className="font-medium text-emerald-600">{requests.filter(r => r.status === 'COMPLETED').length} completed</span>
      </div>

      {loading ? <div className="text-center py-16 text-gray-400">Loading…</div> : (
        <div className="space-y-3">
          {requests.map(req => (
            <div key={req.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-semibold text-sm text-gray-900">{req.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[req.priority]}`}>{req.priority}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[req.status]}`}>{req.status.replace('_', ' ')}</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-2 line-clamp-2">{req.description}</p>
                  <div className="flex gap-4 text-xs text-gray-400">
                    <span>{req.category.replace('_', ' ')}</span>
                    <span>{req.created_at.slice(0, 10)}</span>
                    {req.assigned_to && <span>→ {req.assigned_to}</span>}
                    {req.estimated_cost && <span>Est. ${req.estimated_cost.toLocaleString()}</span>}
                  </div>
                </div>
                <select value={req.status} onChange={e => updateStatus(req.id, e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-500 flex-shrink-0">
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>
          ))}
          {requests.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No maintenance requests</p>}
        </div>
      )}
    </div>
  )
}
