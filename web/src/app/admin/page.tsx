'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Property, Tenant, MaintenanceRequest, Payment } from '@/types'
import {
  Building2, Users, DollarSign, Wrench, AlertTriangle,
  TrendingUp, TrendingDown, Clock, CheckCircle, XCircle,
  CalendarDays, ChevronRight, Activity, UserCircle2, Phone
} from 'lucide-react'
import Link from 'next/link'

// ─── KPI Card ──────────────────────────────────────────────────
function KpiCard({ label, value, sub, icon, iconBg, trend, href }: {
  label: string; value: string | number; sub?: string
  icon: React.ReactNode; iconBg: string
  trend?: { value: string; up: boolean }; href: string
}) {
  return (
    <Link href={href} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-all block group">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 ${iconBg} rounded-lg flex items-center justify-center`}>{icon}</div>
        {trend && (
          <span className={`flex items-center gap-0.5 text-xs font-medium ${trend.up ? 'text-emerald-600' : 'text-red-500'}`}>
            {trend.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend.value}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-0.5">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 mt-2 transition-colors" />
    </Link>
  )
}

// ─── Section wrapper ───────────────────────────────────────────
function Section({ title, href, linkLabel = 'View all', children }: {
  title: string; href?: string; linkLabel?: string; children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-800">{title}</h2>
        {href && <Link href={href} className="text-sm text-blue-600 hover:underline flex items-center gap-1">{linkLabel} <ChevronRight className="w-3 h-3" /></Link>}
      </div>
      {children}
    </div>
  )
}

interface OwnerSummary {
  id: string
  full_name: string | null
  phone: string | null
  property_count: number
}

export default function AdminDashboard() {
  const supabase = createClient()
  const [properties, setProperties] = useState<Property[]>([])
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [owners, setOwners] = useState<OwnerSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [p, t, m, pay, own] = await Promise.all([
        supabase.from('properties').select('*'),
        supabase.from('tenants').select('*'),
        supabase.from('maintenance_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('payments').select('*').order('due_date', { ascending: false }),
        supabase.from('profiles').select('id, full_name, phone').eq('role', 'OWNER'),
      ])
      const ownedProps = p.data || []
      setProperties(ownedProps)
      setTenants(t.data || [])
      setMaintenance(m.data || [])
      setPayments(pay.data || [])
      setOwners((own.data || []).map((o: any) => ({
        ...o,
        property_count: ownedProps.filter((pr: any) => pr.owner_id === o.id).length
      })))
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <Activity className="w-8 h-8 text-blue-400 animate-pulse mx-auto mb-2" />
        <p className="text-gray-400 text-sm">Loading dashboard…</p>
      </div>
    </div>
  )

  // ─── Computed stats ──────────────────────────────────────────
  const occupied    = properties.filter(p => p.status === 'OCCUPIED')
  const available   = properties.filter(p => p.status === 'AVAILABLE')
  const maintenance_props = properties.filter(p => p.status === 'MAINTENANCE')
  const occupancyRate = properties.length ? Math.round((occupied.length / properties.length) * 100) : 0

  const activeTenants  = tenants.filter(t => t.status === 'ACTIVE')
  const pendingTenants = tenants.filter(t => t.status === 'PENDING')

  const paidPayments    = payments.filter(p => p.status === 'PAID')
  const pendingPayments = payments.filter(p => p.status === 'PENDING')
  const overduePayments = payments.filter(p => p.status === 'OVERDUE')
  const monthlyRevenue  = paidPayments.filter(p => p.type === 'RENT').reduce((s, p) => s + p.amount, 0)
  const pendingRevenue  = pendingPayments.reduce((s, p) => s + p.amount, 0)
  const overdueAmount   = overduePayments.reduce((s, p) => s + p.amount, 0)
  const collectionRate  = payments.length ? Math.round((paidPayments.length / payments.filter(p => p.status !== 'CANCELLED').length) * 100) : 0

  const openMaint    = maintenance.filter(m => m.status === 'OPEN')
  const inProgress   = maintenance.filter(m => m.status === 'IN_PROGRESS')
  const completedMaint = maintenance.filter(m => m.status === 'COMPLETED')
  const urgentMaint  = maintenance.filter(m => m.priority === 'URGENT' && m.status !== 'COMPLETED' && m.status !== 'CANCELLED')

  // Leases expiring within 60 days
  const today = new Date()
  const in60  = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000)
  const expiringLeases = tenants.filter(t => {
    const end = new Date(t.lease_end)
    return end >= today && end <= in60 && t.status === 'ACTIVE'
  })

  // Maintenance by category
  const byCategory = maintenance.reduce((acc: Record<string, number>, r) => {
    if (r.status !== 'COMPLETED' && r.status !== 'CANCELLED') {
      acc[r.category] = (acc[r.category] || 0) + 1
    }
    return acc
  }, {})
  const topCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 5)

  // Recent payments (last 5)
  const recentPayments = [...payments].sort((a, b) => b.due_date.localeCompare(a.due_date)).slice(0, 5)

  const priorityColors: Record<string, string> = { URGENT: 'bg-red-500', HIGH: 'bg-amber-500', MEDIUM: 'bg-blue-500', LOW: 'bg-emerald-500' }
  const statusBadge: Record<string, string> = {
    OPEN: 'text-blue-600 bg-blue-50', IN_PROGRESS: 'text-amber-600 bg-amber-50',
    COMPLETED: 'text-emerald-600 bg-emerald-50', CANCELLED: 'text-gray-500 bg-gray-50'
  }
  const payStatusBadge: Record<string, string> = {
    PAID: 'text-emerald-600 bg-emerald-50', PENDING: 'text-amber-600 bg-amber-50',
    OVERDUE: 'text-red-600 bg-red-50', PARTIAL: 'text-blue-600 bg-blue-50', CANCELLED: 'text-gray-500 bg-gray-50'
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <span className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full font-medium border border-blue-100">
          Admin View
        </span>
      </div>

      {/* ── Row 1: Primary KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Total Properties" value={properties.length}
          sub={`${occupancyRate}% occupancy rate`}
          icon={<Building2 className="w-5 h-5 text-blue-600" />} iconBg="bg-blue-50"
          href="/admin/properties"
        />
        <KpiCard
          label="Owners" value={owners.length}
          sub={`${owners.filter(o => o.property_count > 0).length} with properties`}
          icon={<UserCircle2 className="w-5 h-5 text-violet-600" />} iconBg="bg-violet-50"
          href="/admin/owners"
        />
        <KpiCard
          label="Active Tenants" value={activeTenants.length}
          sub={pendingTenants.length > 0 ? `${pendingTenants.length} pending approval` : `of ${tenants.length} total`}
          icon={<Users className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50"
          href="/admin/tenants"
        />
        <KpiCard
          label="Revenue Collected" value={`$${monthlyRevenue.toLocaleString()}`}
          sub={`${collectionRate}% collection rate`}
          icon={<DollarSign className="w-5 h-5 text-indigo-600" />} iconBg="bg-indigo-50"
          trend={{ value: `$${pendingRevenue.toLocaleString()} pending`, up: true }}
          href="/admin/payments"
        />
        <KpiCard
          label="Open Maintenance" value={openMaint.length + inProgress.length}
          sub={urgentMaint.length > 0 ? `${urgentMaint.length} urgent` : `${completedMaint.length} completed`}
          icon={<Wrench className="w-5 h-5 text-amber-600" />} iconBg="bg-amber-50"
          href="/admin/maintenance"
        />
      </div>

      {/* ── Alerts row ── */}
      {(urgentMaint.length > 0 || overduePayments.length > 0 || expiringLeases.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {urgentMaint.length > 0 && (
            <Link href="/admin/maintenance" className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-xl hover:bg-red-100 transition-colors">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-4 h-4 text-red-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-red-700">{urgentMaint.length} Urgent Issue{urgentMaint.length > 1 ? 's' : ''}</p>
                <p className="text-xs text-red-500">Require immediate attention</p>
              </div>
            </Link>
          )}
          {overduePayments.length > 0 && (
            <Link href="/admin/payments" className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded-xl hover:bg-orange-100 transition-colors">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-4 h-4 text-orange-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-orange-700">${overdueAmount.toLocaleString()} Overdue</p>
                <p className="text-xs text-orange-500">{overduePayments.length} payment{overduePayments.length > 1 ? 's' : ''} past due</p>
              </div>
            </Link>
          )}
          {expiringLeases.length > 0 && (
            <Link href="/admin/tenants" className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors">
              <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <CalendarDays className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-700">{expiringLeases.length} Lease{expiringLeases.length > 1 ? 's' : ''} Expiring</p>
                <p className="text-xs text-amber-500">Within the next 60 days</p>
              </div>
            </Link>
          )}
        </div>
      )}

      {/* ── Row 2: Occupancy + Payment Breakdown ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Occupancy */}
        <Section title="Property Occupancy">
          <div className="space-y-3 mb-4">
            {[
              { status: 'Occupied',    count: occupied.length,          color: 'bg-blue-500',    text: 'text-blue-600' },
              { status: 'Available',   count: available.length,         color: 'bg-emerald-500', text: 'text-emerald-600' },
              { status: 'Maintenance', count: maintenance_props.length, color: 'bg-amber-500',   text: 'text-amber-600' },
            ].map(item => {
              const pct = properties.length ? Math.round((item.count / properties.length) * 100) : 0
              return (
                <div key={item.status}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-600 font-medium">{item.status}</span>
                    <span className={`font-semibold ${item.text}`}>{item.count} units ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className={`${item.color} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="pt-3 border-t border-gray-100 flex justify-between text-xs text-gray-500">
            <span>Total portfolio: <strong className="text-gray-800">{properties.length} properties</strong></span>
            <span>Occupancy: <strong className="text-blue-600">{occupancyRate}%</strong></span>
          </div>
        </Section>

        {/* Payment Breakdown */}
        <Section title="Payment Summary" href="/admin/payments">
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Collected', amount: paidPayments.reduce((s,p)=>s+p.amount,0), count: paidPayments.length, color: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-600', icon: <CheckCircle className="w-4 h-4" /> },
              { label: 'Pending',   amount: pendingRevenue, count: pendingPayments.length, color: 'bg-amber-50 border-amber-200', text: 'text-amber-600', icon: <Clock className="w-4 h-4" /> },
              { label: 'Overdue',   amount: overdueAmount,  count: overduePayments.length, color: 'bg-red-50 border-red-200',    text: 'text-red-600',   icon: <XCircle className="w-4 h-4" /> },
            ].map(item => (
              <div key={item.label} className={`${item.color} border rounded-lg p-3 text-center`}>
                <div className={`flex items-center justify-center gap-1 ${item.text} mb-1`}>{item.icon}<span className="text-xs font-medium">{item.label}</span></div>
                <p className={`text-lg font-bold ${item.text}`}>${item.amount.toLocaleString()}</p>
                <p className="text-xs text-gray-400">{item.count} payment{item.count !== 1 ? 's' : ''}</p>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-gray-100">
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-500">Collection rate</span>
              <span className={`font-semibold ${collectionRate >= 80 ? 'text-emerald-600' : collectionRate >= 60 ? 'text-amber-600' : 'text-red-600'}`}>{collectionRate}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className={`h-2 rounded-full ${collectionRate >= 80 ? 'bg-emerald-500' : collectionRate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${collectionRate}%` }} />
            </div>
          </div>
        </Section>
      </div>

      {/* ── Row 3: Maintenance by category + Expiring Leases ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Maintenance breakdown */}
        <Section title="Maintenance Breakdown" href="/admin/maintenance">
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Open',        count: openMaint.length,    color: 'text-blue-600 bg-blue-50' },
              { label: 'In Progress', count: inProgress.length,   color: 'text-amber-600 bg-amber-50' },
              { label: 'Completed',   count: completedMaint.length, color: 'text-emerald-600 bg-emerald-50' },
            ].map(item => (
              <div key={item.label} className={`${item.color} rounded-lg p-3 text-center`}>
                <p className="text-xl font-bold">{item.count}</p>
                <p className="text-xs font-medium mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
          {topCategories.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Top Open Categories</p>
              {topCategories.map(([cat, count]) => {
                const maxCount = topCategories[0][1]
                const pct = Math.round((count / maxCount) * 100)
                return (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="text-xs text-gray-600 w-28 flex-shrink-0">{cat.replace('_', ' ')}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                      <div className="bg-amber-400 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-gray-700 w-4">{count}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-2">No open requests 🎉</p>
          )}
        </Section>

        {/* Expiring leases */}
        <Section title="Lease Expirations (Next 60 Days)" href="/admin/tenants">
          {expiringLeases.length === 0 ? (
            <div className="text-center py-6">
              <CheckCircle className="w-8 h-8 text-emerald-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No leases expiring soon</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {expiringLeases.map(tenant => {
                const daysLeft = Math.ceil((new Date(tenant.lease_end).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
                const urgency = daysLeft <= 14 ? 'text-red-600 bg-red-50' : daysLeft <= 30 ? 'text-amber-600 bg-amber-50' : 'text-blue-600 bg-blue-50'
                return (
                  <div key={tenant.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                        {tenant.first_name[0]}{tenant.last_name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{tenant.first_name} {tenant.last_name}</p>
                        <p className="text-xs text-gray-400">Ends {tenant.lease_end}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${urgency}`}>{daysLeft}d left</span>
                  </div>
                )
              })}
            </div>
          )}
          <div className="mt-3 pt-3 border-t border-gray-100 flex gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" /> ≤14 days</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> ≤30 days</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400 inline-block" /> ≤60 days</span>
          </div>
        </Section>
      </div>

      {/* ── Row 4: Recent Maintenance + Recent Payments ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Recent open maintenance */}
        <Section title="Recent Open Requests" href="/admin/maintenance">
          {openMaint.length + inProgress.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No open requests 🎉</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {[...openMaint, ...inProgress].slice(0, 6).map(req => (
                <div key={req.id} className="py-3 flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${priorityColors[req.priority]}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{req.title}</p>
                    <p className="text-xs text-gray-400">{req.category.replace('_', ' ')} · {req.created_at.slice(0, 10)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${statusBadge[req.status]}`}>
                    {req.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Recent payments */}
        <Section title="Recent Payments" href="/admin/payments">
          {recentPayments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No payments yet</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentPayments.map(pay => (
                <div key={pay.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{pay.type.replace('_', ' ')}</p>
                    <p className="text-xs text-gray-400">Due {pay.due_date}{pay.paid_date ? ` · Paid ${pay.paid_date}` : ''}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900">${pay.amount.toLocaleString()}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${payStatusBadge[pay.status]}`}>{pay.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      {/* ── Row 5: Owners ── */}
      <Section title="Property Owners" href="/admin/owners" linkLabel={`View all ${owners.length}`}>
        {owners.length === 0 ? (
          <div className="text-center py-6">
            <UserCircle2 className="w-8 h-8 text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No owners registered yet</p>
            <a href="/register" className="text-sm text-blue-600 hover:underline mt-1 inline-block">Invite an owner to register →</a>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {owners.slice(0, 6).map(owner => (
              <Link key={owner.id} href={`/admin/owners/${owner.id}`}
                className="flex items-center justify-between gap-3 py-3 hover:bg-gray-50 -mx-1 px-1 rounded-lg transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-sm flex-shrink-0">
                    {owner.full_name ? owner.full_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : '?'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">{owner.full_name || 'Unnamed Owner'}</p>
                    {owner.phone && (
                      <p className="text-xs text-gray-400 flex items-center gap-1"><Phone className="w-3 h-3" />{owner.phone}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                    {owner.property_count} {owner.property_count === 1 ? 'property' : 'properties'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Section>

    </div>
  )
}
