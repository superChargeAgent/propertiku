'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Property, Tenant, MaintenanceRequest, Payment } from '@/types'
import { Building2, Users, DollarSign, Wrench, TrendingUp, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

function KpiCard({ label, value, icon, color, href }: {
  label: string; value: string | number; icon: React.ReactNode; color: string; href: string
}) {
  return (
    <Link href={href} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow block">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center`}>{icon}</div>
      </div>
    </Link>
  )
}

export default function AdminDashboard() {
  const supabase = createClient()
  const [properties, setProperties] = useState<Property[]>([])
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [p, t, m, pay] = await Promise.all([
        supabase.from('properties').select('*'),
        supabase.from('tenants').select('*'),
        supabase.from('maintenance_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('payments').select('*').order('due_date', { ascending: false }),
      ])
      setProperties(p.data || [])
      setTenants(t.data || [])
      setMaintenance(m.data || [])
      setPayments(pay.data || [])
      setLoading(false)
    }
    load()
  }, [])

  const monthlyRevenue = payments
    .filter(p => p.status === 'PAID' && p.type === 'RENT')
    .reduce((sum, p) => sum + p.amount, 0)

  const overduePayments = payments.filter(p => p.status === 'OVERDUE')
  const openMaintenance = maintenance.filter(m => m.status === 'OPEN' || m.status === 'IN_PROGRESS')

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading dashboard…</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of your portfolio</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Properties" value={properties.length} href="/admin/properties"
          icon={<Building2 className="w-5 h-5 text-blue-600" />} color="bg-blue-50" />
        <KpiCard label="Active Tenants" value={tenants.filter(t => t.status === 'ACTIVE').length} href="/admin/tenants"
          icon={<Users className="w-5 h-5 text-emerald-600" />} color="bg-emerald-50" />
        <KpiCard label="Monthly Revenue" value={`$${monthlyRevenue.toLocaleString()}`} href="/admin/payments"
          icon={<DollarSign className="w-5 h-5 text-violet-600" />} color="bg-violet-50" />
        <KpiCard label="Open Issues" value={openMaintenance.length} href="/admin/maintenance"
          icon={<Wrench className="w-5 h-5 text-amber-600" />} color="bg-amber-50" />
      </div>

      {/* Occupancy + Alerts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Occupancy */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Occupancy</h2>
          {(['OCCUPIED', 'AVAILABLE', 'MAINTENANCE'] as const).map(status => {
            const count = properties.filter(p => p.status === status).length
            const pct = properties.length ? Math.round((count / properties.length) * 100) : 0
            const colors: Record<string, string> = { OCCUPIED: 'bg-blue-500', AVAILABLE: 'bg-emerald-500', MAINTENANCE: 'bg-amber-500' }
            return (
              <div key={status} className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{status.charAt(0) + status.slice(1).toLowerCase()}</span>
                  <span className="font-medium">{count} ({pct}%)</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className={`${colors[status]} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>

        {/* Alerts */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Alerts</h2>
          {overduePayments.length === 0 && openMaintenance.filter(m => m.priority === 'URGENT').length === 0 ? (
            <p className="text-sm text-gray-400">No active alerts 🎉</p>
          ) : (
            <div className="space-y-3">
              {overduePayments.length > 0 && (
                <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-red-700">{overduePayments.length} overdue payment{overduePayments.length > 1 ? 's' : ''}</p>
                    <p className="text-xs text-red-500">Total: ${overduePayments.reduce((s, p) => s + p.amount, 0).toLocaleString()}</p>
                  </div>
                </div>
              )}
              {openMaintenance.filter(m => m.priority === 'URGENT').length > 0 && (
                <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm font-medium text-amber-700">
                    {openMaintenance.filter(m => m.priority === 'URGENT').length} urgent maintenance request{openMaintenance.filter(m => m.priority === 'URGENT').length > 1 ? 's' : ''}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recent Maintenance */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Recent Maintenance</h2>
          <Link href="/admin/maintenance" className="text-sm text-blue-600 hover:underline">View all</Link>
        </div>
        {openMaintenance.slice(0, 5).length === 0 ? (
          <p className="text-sm text-gray-400">No open requests</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {openMaintenance.slice(0, 5).map(req => {
              const priorityColors: Record<string, string> = { URGENT: 'bg-red-500', HIGH: 'bg-amber-500', MEDIUM: 'bg-blue-500', LOW: 'bg-emerald-500' }
              const statusColors: Record<string, string> = { OPEN: 'text-blue-600 bg-blue-50', IN_PROGRESS: 'text-amber-600 bg-amber-50', COMPLETED: 'text-emerald-600 bg-emerald-50', CANCELLED: 'text-gray-600 bg-gray-50' }
              return (
                <div key={req.id} className="py-3 flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${priorityColors[req.priority]}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{req.title}</p>
                    <p className="text-xs text-gray-500">{req.category.replace('_', ' ')} • {req.created_at.slice(0, 10)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[req.status]}`}>
                    {req.status.replace('_', ' ')}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
