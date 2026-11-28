'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Payment } from '@/types'
import { CheckCircle, Bell } from 'lucide-react'

const statusColors: Record<string, string> = {
  PAID: 'bg-emerald-100 text-emerald-700',
  PENDING: 'bg-amber-100 text-amber-700',
  OVERDUE: 'bg-red-100 text-red-700',
  PARTIAL: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-gray-100 text-gray-600',
}

export default function AdminPaymentsPage() {
  const supabase = createClient()
  const [payments, setPayments] = useState<Payment[]>([])
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('payments').select('*').order('due_date', { ascending: false })
      .then(({ data }) => { setPayments(data || []); setLoading(false) })
  }, [])

  const markAsPaid = async (id: string) => {
    const today = new Date().toISOString().slice(0, 10)
    await supabase.from('payments').update({ status: 'PAID', paid_date: today }).eq('id', id)
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'PAID' as const, paid_date: today } : p))
  }

  const filtered = payments.filter(p => statusFilter === 'all' || p.status === statusFilter)

  const totalCollected = payments.filter(p => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)
  const totalPending = payments.filter(p => p.status === 'PENDING').reduce((s, p) => s + p.amount, 0)
  const totalOverdue = payments.filter(p => p.status === 'OVERDUE').reduce((s, p) => s + p.amount, 0)

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Payments</h1>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Collected', value: totalCollected, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Pending', value: totalPending, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Overdue', value: totalOverdue, color: 'text-red-600', bg: 'bg-red-50' },
        ].map(item => (
          <div key={item.label} className={`${item.bg} rounded-xl p-4 text-center`}>
            <p className={`text-xl font-bold ${item.color}`}>${item.value.toLocaleString()}</p>
            <p className={`text-xs ${item.color} opacity-80 mt-0.5`}>{item.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'PENDING', 'PAID', 'OVERDUE'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden sm:table-cell">Due Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Amount</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(payment => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{payment.type.replace('_', ' ')}</td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{payment.due_date}</td>
                  <td className="px-4 py-3 font-bold text-gray-900">${payment.amount.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[payment.status]}`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {(payment.status === 'PENDING' || payment.status === 'OVERDUE') && (
                      <div className="flex gap-2">
                        <button onClick={() => markAsPaid(payment.id)}
                          className="flex items-center gap-1 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg transition-colors">
                          <CheckCircle className="w-3 h-3" /> Paid
                        </button>
                        <button className="flex items-center gap-1 text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 px-2 py-1 rounded-lg transition-colors">
                          <Bell className="w-3 h-3" /> Remind
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No payments found</p>}
        </div>
      )}
    </div>
  )
}
