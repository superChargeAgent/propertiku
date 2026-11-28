import SidebarLayout from '@/components/layout/SidebarLayout'
import { LayoutDashboard, Building2, Users, Wrench, CreditCard, UserCircle } from 'lucide-react'

const ownerNav = [
  { href: '/owner',             label: 'Dashboard',    icon: <LayoutDashboard className="w-4 h-4" /> },
  { href: '/owner/properties',  label: 'My Properties',icon: <Building2 className="w-4 h-4" /> },
  { href: '/owner/tenants',     label: 'Tenants',      icon: <Users className="w-4 h-4" /> },
  { href: '/owner/maintenance', label: 'Maintenance',  icon: <Wrench className="w-4 h-4" /> },
  { href: '/owner/payments',    label: 'Payments',     icon: <CreditCard className="w-4 h-4" /> },
  { href: '/owner/profile',     label: 'My Profile',   icon: <UserCircle className="w-4 h-4" /> },
]

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarLayout
      navItems={ownerNav}
      title="Propertiku"
      subtitle="Owner Portal"
      accentColor="bg-violet-600"
    >
      {children}
    </SidebarLayout>
  )
}
