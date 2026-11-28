'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { User, Phone, Mail, Save, CheckCircle, Eye, EyeOff, Home, Calendar, DollarSign } from 'lucide-react'
import { Tenant } from '@/types'

export default function TenantProfilePage() {
  const supabase = createClient()
  const [tenant, setTenant]         = useState<Tenant | null>(null)
  const [email, setEmail]           = useState('')
  const [fullName, setFullName]     = useState('')
  const [phone, setPhone]           = useState('')
  const [newPass, setNewPass]       = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [showPass, setShowPass]     = useState(false)
  const [saving, setSaving]         = useState(false)
  const [savingPass, setSavingPass] = useState(false)
  const [saved, setSaved]           = useState(false)
  const [savedPass, setSavedPass]   = useState(false)
  const [error, setError]           = useState('')
  const [passError, setPassError]   = useState('')
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return setLoading(false)
      setEmail(user.email ?? '')

      const [profRes, tenantRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('tenants').select('*').eq('user_id', user.id).single(),
      ])
      if (profRes.data) {
        setFullName(profRes.data.full_name ?? '')
        setPhone(profRes.data.phone ?? '')
      }
      if (tenantRes.data) setTenant(tenantRes.data)
      setLoading(false)
    }
    load()
  }, [])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true); setError(''); setSaved(false)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error: err } = await supabase.from('profiles')
      .update({ full_name: fullName, phone: phone || null })
      .eq('id', user.id)
    if (err) setError(err.message)
    else setSaved(true)
    setSaving(false)
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPassError(''); setSavedPass(false)
    if (newPass !== confirmPass) { setPassError('Passwords do not match'); return }
    if (newPass.length < 8)      { setPassError('Password must be at least 8 characters'); return }
    setSavingPass(true)
    const { error: err } = await supabase.auth.updateUser({ password: newPass })
    if (err) setPassError(err.message)
    else { setSavedPass(true); setNewPass(''); setConfirmPass('') }
    setSavingPass(false)
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>

  const leaseDays = tenant
    ? Math.ceil((new Date(tenant.lease_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account information</p>
      </div>

      {/* Avatar + role */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-2xl flex-shrink-0">
            {fullName ? fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : (tenant ? `${tenant.first_name[0]}${tenant.last_name[0]}` : '?')}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{fullName || (tenant ? `${tenant.first_name} ${tenant.last_name}` : 'Your Name')}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full font-semibold">TENANT</span>
              <span className="text-xs text-gray-400">{email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lease summary */}
      {tenant && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-5 text-white">
          <div className="flex items-center gap-2 mb-3">
            <Home className="w-4 h-4 text-white/70" />
            <span className="text-sm font-semibold">Current Tenancy</span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-white/60 text-xs">Monthly Rent</p>
              <p className="text-xl font-bold">${tenant.monthly_rent.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-white/60 text-xs">Lease Ends</p>
              <p className="text-sm font-semibold">{tenant.lease_end}</p>
            </div>
            <div>
              <p className="text-white/60 text-xs">Days Left</p>
              <p className={`text-xl font-bold ${leaseDays < 30 ? 'text-red-200' : ''}`}>
                {leaseDays > 0 ? leaseDays : 'Expired'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Profile form */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-blue-600" /> Personal Information
        </h3>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500">
              <Mail className="w-4 h-4" /> {email}
            </div>
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed here. Contact your property manager.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone <span className="text-gray-400 font-normal">(optional)</span></label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                placeholder="+1 555 000 0000"
              />
            </div>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
              <Save className="w-4 h-4" />{saving ? 'Saving…' : 'Save Changes'}
            </button>
            {saved && <span className="flex items-center gap-1 text-emerald-600 text-sm"><CheckCircle className="w-4 h-4" />Saved!</span>}
          </div>
        </form>
      </div>

      {/* Change password */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Eye className="w-4 h-4 text-blue-600" /> Change Password
        </h3>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={newPass}
                onChange={e => setNewPass(e.target.value)}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm pr-10"
                placeholder="Min. 8 characters"
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input
              type={showPass ? 'text' : 'password'}
              value={confirmPass}
              onChange={e => setConfirmPass(e.target.value)}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
            />
          </div>
          {passError && <p className="text-red-600 text-sm">{passError}</p>}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={savingPass}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-900 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
              <Save className="w-4 h-4" />{savingPass ? 'Updating…' : 'Update Password'}
            </button>
            {savedPass && <span className="flex items-center gap-1 text-emerald-600 text-sm"><CheckCircle className="w-4 h-4" />Updated!</span>}
          </div>
        </form>
      </div>
    </div>
  )
}
