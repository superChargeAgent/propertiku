'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Building2, User, Phone, Mail, Save, CheckCircle, Eye, EyeOff } from 'lucide-react'
import { Property } from '@/types'

interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  role: string
}

export default function OwnerProfilePage() {
  const supabase = createClient()
  const [profile, setProfile]       = useState<Profile | null>(null)
  const [properties, setProperties] = useState<Property[]>([])
  const [email, setEmail]           = useState('')
  const [fullName, setFullName]     = useState('')
  const [phone, setPhone]           = useState('')
  const [currentPass, setCurrentPass] = useState('')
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

      const [profRes, propsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('properties').select('*').eq('owner_id', user.id),
      ])
      if (profRes.data) {
        setProfile(profRes.data)
        setFullName(profRes.data.full_name ?? '')
        setPhone(profRes.data.phone ?? '')
      }
      setProperties(propsRes.data || [])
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
    else { setSavedPass(true); setNewPass(''); setConfirmPass(''); setCurrentPass('') }
    setSavingPass(false)
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading…</div>

  const statusColors: Record<string, string> = {
    AVAILABLE: 'bg-emerald-100 text-emerald-700',
    OCCUPIED: 'bg-blue-100 text-blue-700',
    MAINTENANCE: 'bg-amber-100 text-amber-700',
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account information</p>
      </div>

      {/* Avatar + role */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-2xl flex-shrink-0">
            {fullName ? fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?'}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{fullName || 'Your Name'}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-violet-100 text-violet-700 px-2.5 py-0.5 rounded-full font-semibold">OWNER</span>
              <span className="text-xs text-gray-400">{email}</span>
            </div>
          </div>
        </div>
      </div>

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
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500">
              <Mail className="w-4 h-4" /> {email}
            </div>
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed here. Contact an admin.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone <span className="text-gray-400 font-normal">(optional)</span></label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                placeholder="+1 555 000 0000"
              />
            </div>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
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
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm pr-10"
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
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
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

      {/* My properties summary */}
      {properties.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-600" /> My Properties ({properties.length})
          </h3>
          <div className="space-y-2">
            {properties.map(p => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{p.name}</p>
                  <p className="text-xs text-gray-400">{p.city}, {p.state}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[p.status]}`}>{p.status}</span>
                  <span className="text-sm font-semibold text-gray-700">${p.monthly_rent.toLocaleString()}/mo</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
