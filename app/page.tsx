import React from 'react';
import Link from 'next/link';
import {
  QrCode,
  Smartphone,
  Zap,
  Sparkles,
  ShieldCheck,
  Store,
  ArrowLeft,
  ExternalLink,
  Award,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-brand-500 selection:text-white">
      {/* Header Navigation */}
      <header className="max-w-6xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-brand-500 text-white rounded-2xl shadow-lg shadow-brand-500/30">
            <Award className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xl tracking-tight text-white">جولد - Gold</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
              حلويات شرقية وغربية
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/r/gold"
            className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white px-4 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 transition"
          >
            <span>تصفح المنيو</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/admin/login"
            className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-extrabold rounded-xl shadow-md shadow-brand-500/20 transition flex items-center gap-1.5"
          >
            <span>لوحة التحكم</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-12 md:py-20 flex-1 flex flex-col justify-center space-y-16">
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-brand-300">
            <Sparkles className="w-3.5 h-3.5 fill-brand-400" />
            <span>جولد - Gold للحلويات الشرقية والغربية وتورتات المناسبات</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
            أرقى الحلويات الشرقية والغربية في منيو إلكتروني واحد
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
            تصفح قائمة أصناف جولد - Gold بالصور والأسعار والأوزان المتعددة (قطعة، ربع كيلو، نص كيلو، كيلو) مع تحديث لحظي للتوافر والعروض.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/r/gold"
              className="w-full sm:w-auto px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-brand-500/25 transition flex items-center justify-center gap-2 group"
            >
              <span>عرض المنيو الإلكتروني</span>
              <Smartphone className="w-4 h-4 group-hover:scale-110 transition-transform" />
            </Link>

            <Link
              href="/admin/login"
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold text-sm rounded-2xl transition flex items-center justify-center gap-2"
            >
              <Store className="w-4 h-4 text-brand-400" />
              <span>دخول إدارة المحل</span>
            </Link>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800/80 space-y-3">
            <div className="p-3 bg-brand-500/10 text-brand-400 rounded-2xl w-fit border border-brand-500/20">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">أوزان وأسعار مرنة</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              عرض فوري لأسعار القطعة والربع كيلو والنص كيلو والكيلو مع إبراز العروض والخصومات بوضوح.
            </p>
          </div>

          <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800/80 space-y-3">
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl w-fit border border-amber-500/20">
              <QrCode className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">باركود QR دائم</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              اطبع رمز QR مرة واحدة على الطاولات والعلب، وأي تعديل في الأسعار أو الأصناف يظهر فورًا للعملاء.
            </p>
          </div>

          <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800/80 space-y-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl w-fit border border-emerald-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">إدارة آمنة وسريعة</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              لوحة تحكم محمية لإدارة الأقسام والصور وحالة التوافر اليومية بكل سهولة من الهاتف أو الكمبيوتر.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <p>جولد - Gold للحلويات الشرقية والغربية • المنيو الإلكتروني</p>
      </footer>
    </div>
  );
}
