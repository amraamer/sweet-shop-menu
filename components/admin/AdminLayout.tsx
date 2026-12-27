'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Store,
  FolderTree,
  CakeSlice,
  QrCode,
  LogOut,
  ExternalLink,
  Menu as MenuIcon,
  X,
  User,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [shopSlug, setShopSlug] = useState<string>('gold');

  useEffect(() => {
    async function checkUserAndShop() {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (!data?.user) {
        router.replace('/admin/login');
        return;
      }
      if (data.user.email) {
        setUserEmail(data.user.email);
      }

      const { data: resData } = await supabase
        .from('restaurants')
        .select('slug')
        .eq('owner_id', data.user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (resData?.slug) {
        setShopSlug(resData.slug);
      }
    }
    checkUserAndShop();
  }, [router]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  const navItems = [
    { label: 'لوحة التحكم', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'بيانات المحل', href: '/admin/restaurant', icon: Store },
    { label: 'الأقسام', href: '/admin/categories', icon: FolderTree },
    { label: 'الأصناف والأسعار', href: '/admin/items', icon: CakeSlice },
    { label: 'رمز QR والطباعة', href: '/admin/qr', icon: QrCode },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 border-e border-slate-800 p-4 justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2 pt-2">
            <div className="p-2 bg-brand-500 rounded-xl text-white">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-white text-base leading-tight">جولد - Gold</h2>
              <p className="text-[11px] text-slate-400 font-medium">إدارة المنيو الإلكتروني</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition',
                    isActive
                      ? 'bg-brand-500 text-white shadow-brand-500/20 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-3">
          <Link
            href={`/r/${shopSlug}`}
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-brand-400 transition"
          >
            <span>معاينة المنيو المباشر</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          {userEmail && (
            <div className="flex items-center gap-2 px-3 py-1 text-xs text-slate-400">
              <User className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
              <span dir="ltr" className="truncate">{userEmail}</span>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-950/40 transition"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Topbar for Mobile */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <QrCode className="w-6 h-6 text-brand-500" />
          <span className="font-extrabold text-base">إدارة جولد - Gold</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-slate-400 hover:text-white"
          aria-label="القائمة"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 p-4 space-y-3 z-30">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition',
                  isActive ? 'bg-brand-500 text-white' : 'text-slate-400 hover:bg-slate-800'
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}

          <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
            <Link
              href={`/r/${shopSlug}`}
              target="_blank"
              className="text-xs font-semibold text-brand-400 flex items-center gap-1"
            >
              معاينة المنيو <ExternalLink className="w-3 h-3" />
            </Link>

            <button
              onClick={handleLogout}
              className="text-xs font-semibold text-red-400 flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" /> خروج
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="max-w-5xl mx-auto">{children}</div>
      </div>
    </div>
  );
}
