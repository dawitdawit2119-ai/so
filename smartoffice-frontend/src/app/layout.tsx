'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Menu, Search, Bell, User, LayoutDashboard, FileText, Folder, 
  Calendar, GitMerge, LifeBuoy, Activity, Settings, Building2, Award,
  Layout, Layers, Send, Share2, History, DollarSign, Lock, ShieldCheck
} from 'lucide-react';
import NotificationDrawer from '@/components/NotificationDrawer';
import UserProfileModal from '@/components/UserProfileModal';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tenantId, setTenantId] = useState('tenant-default');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const storedTenant = localStorage.getItem('tenantId');
    if (storedTenant) {
      setTenantId(storedTenant);
    }
  }, []);

  const handleTenantChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newTenant = e.target.value;
    setTenantId(newTenant);
    localStorage.setItem('tenantId', newTenant);
    window.location.reload();
  };

  const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Records Workspace', href: '/records', icon: FileText },
    { name: 'DMS Documents', href: '/dms', icon: Folder },
    { name: 'Resource Bookings', href: '/bookings', icon: Calendar },
    { name: 'BPMN Workflows', href: '/workflows', icon: GitMerge },
    { name: 'IAM & Identity Hub', href: '/iam', icon: ShieldCheck },
    { name: 'Helpdesk & Support', href: '/helpdesk', icon: LifeBuoy },
    { name: 'Performance & OKRs', href: '/performance', icon: Award },
    { name: 'Server-Driven UI (SDUI)', href: '/sdui', icon: Layout },
    { name: 'Dynamic Schema Studio', href: '/schema-studio', icon: Layers },
    { name: 'CMS & Directives', href: '/cms', icon: Send },
    { name: 'Rent Calculator', href: '/rent-calculator', icon: DollarSign },
    { name: 'Social Media Hub', href: '/social-media', icon: Share2 },
    { name: 'Chronicle Audit Ledger', href: '/chronicle', icon: History },
    { name: 'System Diagnostics', href: '/diagnostics', icon: Activity },
    { name: 'IAM Login & 2FA', href: '/login', icon: Lock },
  ];

  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              tailwind.config = {
                theme: {
                  extend: {
                    colors: {
                      google: {
                        blue: '#1a73e8',
                        blueHover: '#1557b0',
                        blueBg: '#e8f0fe',
                        gray: '#5f6368',
                        lightBg: '#f8f9fa',
                        border: '#dadce0',
                        darkText: '#202124',
                        green: '#1e8e3e',
                        red: '#d93025',
                        yellow: '#f9ab00'
                      }
                    }
                  }
                }
              }
            `,
          }}
        />
      </head>
      <body className="h-screen flex flex-col overflow-hidden bg-[#f8f9fa] text-[#202124]">
        {/* Top Google Header Bar */}
        <header className="h-16 bg-white border-b border-[#dadce0] px-4 flex items-center justify-between z-30 shrink-0 shadow-2xs">
          <div className="flex items-center space-x-3 w-64">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="p-2 hover:bg-[#f8f9fa] rounded-full text-[#5f6368] transition"
              title="Toggle Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-[#1a73e8] flex items-center justify-center text-white font-bold text-lg shadow-sm">
                S
              </div>
              <span className="font-semibold text-lg tracking-tight text-gray-800">
                Smart<span className="font-normal text-[#5f6368]">Office</span>
              </span>
            </Link>
          </div>

          {/* Google Search Bar */}
          <div className="flex-1 max-w-2xl mx-4">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5f6368]" />
              <input
                type="text"
                placeholder="Search records, documents, bookings, workflows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2 bg-[#f8f9fa] border border-transparent rounded-xl text-sm focus:bg-white focus:border-[#1a73e8] focus:shadow-md outline-none transition-all"
              />
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center space-x-3">
            {/* Tenant Selector Dropdown */}
            <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#f8f9fa] border border-[#dadce0] rounded-xl text-xs font-medium hover:border-[#1a73e8] transition">
              <Building2 className="w-3.5 h-3.5 text-[#1a73e8]" />
              <select 
                value={tenantId} 
                onChange={handleTenantChange}
                className="bg-transparent outline-none cursor-pointer text-gray-700 font-semibold"
              >
                <option value="tenant-default">Default Tenant</option>
                <option value="tenant-ethiopia-gov">Ethiopian Gov Org</option>
                <option value="tenant-enterprise">Enterprise Org</option>
              </select>
            </div>

            {/* Notification Bell */}
            <button 
              onClick={() => setNotifOpen(true)}
              className="p-2 hover:bg-[#f8f9fa] rounded-full text-[#5f6368] transition relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="w-2.5 h-2.5 bg-[#d93025] rounded-full absolute top-1.5 right-1.5 border-2 border-white"></span>
            </button>

            {/* User Profile Avatar */}
            <div 
              onClick={() => setProfileOpen(true)}
              className="w-8 h-8 rounded-full bg-[#e8f0fe] border border-blue-200 flex items-center justify-center text-[#1a73e8] font-bold text-sm cursor-pointer hover:shadow-sm transition"
              title="User Profile & ABAC"
            >
              U
            </div>
          </div>
        </header>

        {/* Main Body with Sidebar Drawer */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Navigation Drawer */}
          <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white border-r border-[#dadce0] flex flex-col transition-all duration-200 shrink-0`}>
            <nav className="p-2 space-y-0.5 flex-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium transition ${
                      isActive 
                        ? 'bg-[#e8f0fe] text-[#1a73e8] font-semibold shadow-2xs' 
                        : 'text-gray-600 hover:bg-[#f8f9fa] hover:text-gray-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#1a73e8]' : 'text-[#5f6368]'}`} />
                    {sidebarOpen && <span className="truncate">{item.name}</span>}
                  </Link>
                );
              })}
            </nav>

            <div className="p-3 border-t border-[#dadce0] text-[10px] text-[#5f6368] text-center font-medium">
              {sidebarOpen && <span>SmartOffice Kernel v2.0</span>}
            </div>
          </aside>

          {/* Main Page Content View Area */}
          <main className="flex-1 overflow-y-auto p-6 bg-[#f8f9fa]">
            {children}
          </main>
        </div>

        {/* Slide-over Drawers and Modals */}
        <NotificationDrawer isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
        <UserProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
      </body>
    </html>
  );
}
