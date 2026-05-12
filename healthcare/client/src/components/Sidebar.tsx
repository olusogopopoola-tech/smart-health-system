import React, { useState } from 'react';
import { useWeb3, UserRole } from '@/contexts/Web3Context';
import { useLocation } from 'wouter';
import { Menu, X, Home, Users, FileText, Settings, BarChart3, MessageSquare, Heart, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <Home className="w-5 h-5" />,
    roles: ['patient', 'doctor', 'nurse', 'admin', 'family', 'institute'],
  },
  {
    label: 'Health Data',
    href: '/dashboard/patient/health-data',
    icon: <Heart className="w-5 h-5" />,
    roles: ['patient'],
  },
  {
    label: 'Family Members',
    href: '/dashboard/patient/family',
    icon: <Users className="w-5 h-5" />,
    roles: ['patient'],
  },
  {
    label: 'Patients',
    href: '/dashboard/doctor/patients',
    icon: <Users className="w-5 h-5" />,
    roles: ['doctor'],
  },
  {
    label: 'Consultations',
    href: '/dashboard/doctor/consultations',
    icon: <MessageSquare className="w-5 h-5" />,
    roles: ['doctor'],
  },
  {
    label: 'Care Management',
    href: '/dashboard/nurse/care',
    icon: <Heart className="w-5 h-5" />,
    roles: ['nurse'],
  },
  {
    label: 'User Management',
    href: '/dashboard/admin/users',
    icon: <Users className="w-5 h-5" />,
    roles: ['admin'],
  },
  {
    label: 'Analytics',
    href: '/dashboard/admin/analytics',
    icon: <BarChart3 className="w-5 h-5" />,
    roles: ['admin'],
  },
  {
    label: 'Family Records',
    href: '/dashboard/family/records',
    icon: <FileText className="w-5 h-5" />,
    roles: ['family'],
  },
  {
    label: 'Research Data',
    href: '/dashboard/institute/research',
    icon: <BarChart3 className="w-5 h-5" />,
    roles: ['institute'],
  },
  {
    label: 'Settings',
    href: '/dashboard/settings',
    icon: <Settings className="w-5 h-5" />,
    roles: ['patient', 'doctor', 'nurse', 'admin', 'family', 'institute'],
  },
];

export const Sidebar: React.FC = () => {
  const { primaryRole } = useWeb3();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(primaryRole as UserRole)
  );

  const isActive = (href: string) => {
    return location === href || location.startsWith(href + '/');
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed bottom-6 right-6 z-40 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700"
      >
        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white border-r border-gray-200 overflow-y-auto transition-transform duration-300 lg:translate-x-0 z-30',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <nav className="p-4 space-y-2">
          {filteredNavItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors',
                isActive(item.href)
                  ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-20 top-16"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
};
