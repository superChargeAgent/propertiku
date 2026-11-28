'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Payment } from '@/types'
import { CheckCircle } from 'lucide-react'

const statusColors: Record<string, string> = {
  PAID: 'bg-emerald-100 text-emerald-700',
  PENDING: 'bg-amber-100 text-amber-700',
  OVERDUE: 'bg-red-100 text-red-700',
  PARTIAL: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-gray-100 text-gray-600',
}

export default function OwnerPaymentsPage() {
  const supabase = createClient()
  const [payments, setPayments] = useState<Payment[]>([])
  const [filter, setFilter] = useState('all')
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

  const filtered = payments.filter(p => filter === 'all' || p.status === filter)
  const collected = payments.filter(p => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)
  const pending = payments.filter(p => p.status === 'PENDING').reduce((s, p) => s + p.amount, 0)
  const overdue = payments.filter(p => p.status === 'OVERDUE').reduce((s, p) => s + p.amount, 0)

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Payments</h1>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-emerald-50 rounded-xl p-4 text-center">
          <p className="text-xl font-bold text-emerald-700">${collected.toLocaleString()}</p>
          <p className="text-xs text-emerald-600 mt-0.5">Collected</p>
        </div>
        <div className="bg-amber-50 rounded-xl p-4 text-center">
          <p className="text-xl font-bold text-amber-700">${pending.toLocaleString()}</p>
          <p className="text-xs text-amber-600 mt-0.5">Pending</p>
        </div>
        <div className="bg-red-50 rounded-xl p-4 text-center">
          <p className="text-xl font-bold text-red-700">${overdue.toLocaleString()}</p>
          <p className="text-xs text-red-600 mt-0.5">Overdue</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all', 'PENDING', 'PAID', 'OVERDUE'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === s ? 'bg-violet-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {loading ? <div className="text-center py-16 text-gray-400">Loading…</div> : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden sm:table-cell">Due</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Amount</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{p.type.replace('_', ' ')}</td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{p.due_date}</td>
                  <td className="px-4 py-3 font-bold">${p.amount.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[p.status]}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    {(p.status === 'PENDING' || p.status === 'OVERDUE') && (
                      <button onClick={() => markAsPaid(p.id)}
                        className="flex items-center gap-1 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-2 py-1 rounded-lg">
                        <CheckCircle className="w-3 h-3" /> Mark Paid
                      </button>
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
