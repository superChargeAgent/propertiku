'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Payment } from '@/types'
import { CheckCircle, Clock, AlertTriangle } from 'lucide-react'

const statusIcons: Record<string, React.ReactNode> = {
  PAID: <CheckCircle className="w-4 h-4 text-emerald-500" />,
  PENDING: <Clock className="w-4 h-4 text-amber-500" />,
  OVERDUE: <AlertTriangle className="w-4 h-4 text-red-500" />,
}
const statusColors: Record<string, string> = {
  PAID: 'bg-emerald-50 text-emerald-700',
  PENDING: 'bg-amber-50 text-amber-700',
  OVERDUE: 'bg-red-50 text-red-700',
  PARTIAL: 'bg-blue-50 text-blue-700',
  CANCELLED: 'bg-gray-50 text-gray-600',
}

export default function PortalPaymentsPage() {
  const supabase = createClient()
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: tenant } = await supabase.from('tenants').select('id').eq('user_id', user.id).single()
      if (!tenant) return
      const { data } = await supabase.from('payments').select('*').eq('tenant_id', tenant.id).order('due_date', { ascending: false })
      setPayments(data || [])
      setLoading(false)
    }
    load()
  }, [])

  const totalPaid = payments.filter(p => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)
  const totalOwed = payments.filter(p => p.status === 'PENDING' || p.status === 'OVERDUE').reduce((s, p) => s + p.amount, 0)

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">My Payments</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-emerald-50 rounded-xl p-4 text-center">
          <p className="text-xl font-bold text-emerald-700">${totalPaid.toLocaleString()}</p>
          <p className="text-xs text-emerald-600 mt-0.5">Total Paid</p>
        </div>
        <div className="bg-amber-50 rounded-xl p-4 text-center">
          <p className="text-xl font-bold text-amber-700">${totalOwed.toLocaleString()}</p>
          <p className="text-xs text-amber-600 mt-0.5">Amount Due</p>
        </div>
      </div>

      <div className="space-y-3">
        {payments.map(payment => (
          <div key={payment.id} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {statusIcons[payment.status]}
                <div>
                  <p className="font-medium text-sm text-gray-900">{payment.type.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-400">Due: {payment.due_date}{payment.paid_date ? ` · Paid: ${payment.paid_date}` : ''}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900">${payment.amount.toLocaleString()}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[payment.status]}`}>
                  {payment.status}
                </span>
              </div>
            </div>
            {payment.notes && <p className="text-xs text-gray-400 mt-2 pl-7">{payment.notes}</p>}
          </div>
        ))}
        {payments.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No payment history</p>}
      </div>
    </div>
  )
}
