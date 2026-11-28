'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Property, Tenant, MaintenanceRequest, Payment } from '@/types'
import { Building2, Users, DollarSign, Wrench } from 'lucide-react'
import Link from 'next/link'

export default function OwnerDashboard() {
  const supabase = createClient()
  const [properties, setProperties] = useState<Property[]>([])
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      // RLS automatically filters to only this owner's data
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
    .reduce((s, p) => s + p.amount, 0)
  const overdueCount = payments.filter(p => p.status === 'OVERDUE').length
  const openMaintenance = maintenance.filter(m => m.status === 'OPEN' || m.status === 'IN_PROGRESS')

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Portfolio</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of your properties</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Properties', value: properties.length, icon: <Building2 className="w-5 h-5 text-violet-600" />, bg: 'bg-violet-50', href: '/owner/properties' },
          { label: 'Tenants', value: tenants.filter(t => t.status === 'ACTIVE').length, icon: <Users className="w-5 h-5 text-blue-600" />, bg: 'bg-blue-50', href: '/owner/tenants' },
          { label: 'Monthly Revenue', value: `$${monthlyRevenue.toLocaleString()}`, icon: <DollarSign className="w-5 h-5 text-emerald-600" />, bg: 'bg-emerald-50', href: '/owner/payments' },
          { label: 'Open Issues', value: openMaintenance.length, icon: <Wrench className="w-5 h-5 text-amber-600" />, bg: 'bg-amber-50', href: '/owner/maintenance' },
        ].map(item => (
          <Link key={item.label} href={item.href}
            className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow block">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">{item.label}</p>
                <p className="text-2xl font-bold text-gray-900">{item.value}</p>
              </div>
              <div className={`w-10 h-10 ${item.bg} rounded-lg flex items-center justify-center`}>{item.icon}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Occupancy */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-800 mb-4">Occupancy</h2>
        {(['OCCUPIED', 'AVAILABLE', 'MAINTENANCE'] as const).map(status => {
          const count = properties.filter(p => p.status === status).length
          const pct = properties.length ? Math.round((count / properties.length) * 100) : 0
          const colors: Record<string, string> = { OCCUPIED: 'bg-violet-500', AVAILABLE: 'bg-emerald-500', MAINTENANCE: 'bg-amber-500' }
          return (
            <div key={status} className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">{status.charAt(0) + status.slice(1).toLowerCase()}</span>
                <span className="font-medium">{count} ({pct}%)</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className={`${colors[status]} h-2 rounded-full`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Overdue alert */}
      {overdueCount > 0 && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
          <DollarSign className="w-5 h-5 text-red-500" />
          <div>
            <p className="font-medium text-sm text-red-700">{overdueCount} overdue payment{overdueCount > 1 ? 's' : ''}</p>
            <p className="text-xs text-red-500">Total: ${payments.filter(p => p.status === 'OVERDUE').reduce((s, p) => s + p.amount, 0).toLocaleString()}</p>
          </div>
          <Link href="/owner/payments" className="ml-auto text-xs text-red-600 font-medium hover:underline">View →</Link>
        </div>
      )}

      {/* Recent open maintenance */}
      {openMaintenance.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">Open Maintenance</h2>
            <Link href="/owner/maintenance" className="text-sm text-violet-600 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-gray-100">
            {openMaintenance.slice(0, 4).map(req => {
              const pc: Record<string, string> = { URGENT: 'bg-red-500', HIGH: 'bg-amber-500', MEDIUM: 'bg-blue-500', LOW: 'bg-emerald-500' }
              return (
                <div key={req.id} className="py-2.5 flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${pc[req.priority]}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{req.title}</p>
                    <p className="text-xs text-gray-400">{req.category.replace('_', ' ')} · {req.created_at.slice(0, 10)}</p>
                  </div>
                  <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{req.status.replace('_', ' ')}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
