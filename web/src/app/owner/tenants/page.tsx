'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Tenant } from '@/types'
import { Mail, Phone, Plus } from 'lucide-react'

const statusColors: Record<string, string> = {
  ACTIVE: 'bg-emerald-100 text-emerald-700',
  INACTIVE: 'bg-gray-100 text-gray-600',
  PENDING: 'bg-amber-100 text-amber-700',
}

export default function OwnerTenantsPage() {
  const supabase = createClient()
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('tenants').select('*').order('created_at', { ascending: false })
      .then(({ data }) => { setTenants(data || []); setLoading(false) })
  }, [])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tenants</h1>
          <p className="text-sm text-gray-500 mt-0.5">{tenants.filter(t => t.status === 'ACTIVE').length} active</p>
        </div>
        <button className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          <Plus className="w-4 h-4" /> Add Tenant
        </button>
      </div>

      {loading ? <div className="text-center py-16 text-gray-400">Loading…</div> : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tenant</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Contact</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Lease Period</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Rent</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tenants.map(tenant => (
                <tr key={tenant.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-violet-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {tenant.first_name[0]}{tenant.last_name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{tenant.first_name} {tenant.last_name}</p>
                        {tenant.unit_number && <p className="text-xs text-gray-400">Unit {tenant.unit_number}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="flex items-center gap-1 text-xs text-gray-500"><Mail className="w-3 h-3" />{tenant.email}</p>
                    <p className="flex items-center gap-1 text-xs text-gray-500 mt-0.5"><Phone className="w-3 h-3" />{tenant.phone}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-xs text-gray-500">
                    {tenant.lease_start} → {tenant.lease_end}
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-900">${tenant.monthly_rent.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[tenant.status]}`}>
                      {tenant.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tenants.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No tenants yet</p>}
        </div>
      )}
    </div>
  )
}
