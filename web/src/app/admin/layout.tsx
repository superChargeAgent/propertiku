import SidebarLayout from '@/components/layout/SidebarLayout'
import { LayoutDashboard, Building2, Users, Wrench, CreditCard, UserCog, UserCircle2 } from 'lucide-react'

const adminNav = [
  { href: '/admin',            label: 'Dashboard',   icon: <LayoutDashboard className="w-4 h-4" /> },
  { href: '/admin/properties', label: 'Properties',  icon: <Building2 className="w-4 h-4" /> },
  { href: '/admin/owners',     label: 'Owners',       icon: <UserCircle2 className="w-4 h-4" /> },
  { href: '/admin/tenants',    label: 'Tenants',      icon: <Users className="w-4 h-4" /> },
  { href: '/admin/maintenance',label: 'Maintenance',  icon: <Wrench className="w-4 h-4" /> },
  { href: '/admin/payments',   label: 'Payments',     icon: <CreditCard className="w-4 h-4" /> },
  { href: '/admin/users',      label: 'Users',        icon: <UserCog className="w-4 h-4" /> },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarLayout
      navItems={adminNav}
      title="Propertiku"
      subtitle="Admin Portal"
      accentColor="bg-blue-600"
    >
      {children}
    </SidebarLayout>
  )
}
