import SidebarLayout from '@/components/layout/SidebarLayout'
import { Home, Building2, Wrench, CreditCard, UserCircle } from 'lucide-react'

const portalNav = [
  { href: '/portal',             label: 'My Home',      icon: <Home className="w-4 h-4" /> },
  { href: '/portal/properties',  label: 'My Property',  icon: <Building2 className="w-4 h-4" /> },
  { href: '/portal/maintenance', label: 'Maintenance',  icon: <Wrench className="w-4 h-4" /> },
  { href: '/portal/payments',    label: 'Payments',     icon: <CreditCard className="w-4 h-4" /> },
  { href: '/portal/profile',     label: 'My Profile',   icon: <UserCircle className="w-4 h-4" /> },
]

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarLayout
      navItems={portalNav}
      title="Propertiku"
      subtitle="Tenant Portal"
      accentColor="bg-emerald-600"
    >
      {children}
    </SidebarLayout>
  )
}
