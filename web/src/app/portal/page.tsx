'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Tenant, Payment, MaintenanceRequest } from '@/types'
import { Home, CreditCard, Wrench, AlertTriangle } from 'lucide-react'

export default function PortalDashboard() {
  const supabase = createClient()
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: tenantData } = await supabase
        .from('tenants').select('*').eq('user_id', user.id).single()

      if (tenantData) {
        setTenant(tenantData)
        const [pay, maint] = await Promise.all([
          supabase.from('payments').select('*').eq('tenant_id', tenantData.id).order('due_date', { ascending: false }).limit(5),
          supabase.from('maintenance_requests').select('*').eq('tenant_id', tenantData.id).order('created_at', { ascending: false }).limit(5),
        ])
        setPayments(pay.data || [])
        setMaintenance(maint.data || [])
      }
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>

  const nextPayment = payments.find(p => p.status === 'PENDING' || p.status === 'OVERDUE')
  const openRequests = maintenance.filter(m => m.status === 'OPEN' || m.status === 'IN_PROGRESS')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {tenant ? `Welcome, ${tenant.first_name}!` : 'Tenant Portal'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">Your rental overview</p>
      </div>

      {/* Lease summary */}
      {tenant && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <Home className="w-6 h-6 text-white/80" />
            <div>
              <p className="font-bold text-lg">{tenant.unit_number ? `Unit ${tenant.unit_number}` : 'Your Rental'}</p>
              <p className="text-white/70 text-sm">Lease ends {tenant.lease_end}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-white/60 text-xs">Monthly Rent</p>
              <p className="text-2xl font-bold">${tenant.monthly_rent.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-white/60 text-xs">Lease Start</p>
              <p className="text-lg font-semibold">{tenant.lease_start}</p>
            </div>
          </div>
        </div>
      )}

      {/* Next payment alert */}
      {nextPayment && (
        <div className={`flex items-start gap-3 p-4 rounded-xl ${
          nextPayment.status === 'OVERDUE' ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'
        }`}>
          <AlertTriangle className={`w-5 h-5 mt-0.5 ${nextPayment.status === 'OVERDUE' ? 'text-red-500' : 'text-amber-500'}`} />
          <div>
            <p className={`font-medium text-sm ${nextPayment.status === 'OVERDUE' ? 'text-red-700' : 'text-amber-700'}`}>
              {nextPayment.status === 'OVERDUE' ? 'Payment overdue!' : 'Payment due soon'}
            </p>
            <p className={`text-xs ${nextPayment.status === 'OVERDUE' ? 'text-red-500' : 'text-amber-500'}`}>
              ${nextPayment.amount.toLocaleString()} due {nextPayment.due_date}
            </p>
          </div>
        </div>
      )}

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <CreditCard className="w-4 h-4 text-blue-600" />
            <p className="text-sm font-medium text-gray-700">Payments</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{payments.filter(p => p.status === 'PAID').length}</p>
          <p className="text-xs text-gray-500">paid this year</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wrench className="w-4 h-4 text-amber-600" />
            <p className="text-sm font-medium text-gray-700">Maintenance</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{openRequests.length}</p>
          <p className="text-xs text-gray-500">open requests</p>
        </div>
      </div>

      {/* Recent activity */}
      {maintenance.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Recent Maintenance</h2>
          <div className="space-y-2">
            {maintenance.slice(0, 3).map(req => {
              const statusColors: Record<string, string> = {
                OPEN: 'text-blue-600 bg-blue-50',
                IN_PROGRESS: 'text-amber-600 bg-amber-50',
                COMPLETED: 'text-emerald-600 bg-emerald-50',
                CANCELLED: 'text-gray-600 bg-gray-50',
              }
              return (
                <div key={req.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{req.title}</p>
                    <p className="text-xs text-gray-400">{req.created_at.slice(0, 10)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[req.status]}`}>
                    {req.status.replace('_', ' ')}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
