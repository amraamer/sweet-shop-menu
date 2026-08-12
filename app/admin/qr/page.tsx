'use client';

import React, { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { generateQR, generateQRSVG } from '@/lib/qr';
import { createClient } from '@/lib/supabase/client';
import { Restaurant } from '@/lib/types';
import {
  QrCode,
  Download,
  Printer,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  Sparkles,
} from 'lucide-react';

export default function AdminQRPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrSvgString, setQrSvgString] = useState<string>('');
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadQRData() {
      try {
        setLoading(true);
        const supabase = createClient();
        const { data: resData } = await supabase
          .from('restaurants')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        const slug = resData?.slug || 'demo-cafe';
        const name = resData?.name || 'Demo Cafe';

        if (resData) {
          setRestaurant(resData);
        } else {
          setRestaurant({
            id: '11111111-1111-1111-1111-111111111111',
            name: name,
            slug: slug,
            logo_url: null,
            cover_image_url: null,
            address: null,
            phone: null,
            currency: 'INR',
            is_active: true,
            created_at: new Date().toISOString(),
          });
        }

        // Base App URL from env or current window location
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL ||
          (typeof window !== 'undefined' ? window.location.origin : 'https://foodmenu-demo.vercel.app');

        const fullUrl = `${baseUrl.replace(/\/$/, '')}/r/${slug}`;
        setTargetUrl(fullUrl);

        // Generate QR code representations
        const pngUrl = await generateQR(fullUrl);
        const svgStr = await generateQRSVG(fullUrl);

        setQrDataUrl(pngUrl);
        setQrSvgString(svgStr);
      } catch (err) {
        console.error('Error generating QR:', err);
      } finally {
        setLoading(false);
      }
    }

    loadQRData();
  }, []);

  const handleCopyLink = () => {
    if (!targetUrl) return;
    navigator.clipboard.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPNG = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${restaurant?.slug || 'menu'}-qr-code.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadSVG = () => {
    if (!qrSvgString) return;
    const blob = new Blob([qrSvgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${restaurant?.slug || 'menu'}-qr-code.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
          <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-2" />
          <p className="text-sm font-medium">Generating high-resolution QR code...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Printable Flyer Header (Hidden on screen, visible when printing) */}
        <div className="hidden print:block text-center p-8 bg-white space-y-6 max-w-lg mx-auto border-2 border-slate-900 rounded-3xl">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold text-slate-900 uppercase tracking-tight">
              {restaurant?.name}
            </h1>
            <p className="text-sm font-semibold text-brand-600">DIGITAL MENU</p>
          </div>

          <div className="p-4 bg-white border-4 border-slate-900 rounded-2xl inline-block shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} alt="QR Code" className="w-64 h-64 mx-auto" />
          </div>

          <div className="space-y-2">
            <p className="text-lg font-bold text-slate-800 flex items-center justify-center gap-1">
              <Sparkles className="w-5 h-5 text-amber-500" /> Scan with Phone Camera to View Live Menu
            </p>
            <p className="text-xs text-slate-500 font-mono">{targetUrl}</p>
          </div>
        </div>

        {/* Screen Header (Hidden when printing) */}
        <div className="print:hidden bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">QR Code Center</h1>
              <p className="text-xs text-slate-500">
                Generate, download, and print table stands for your live menu.
              </p>
            </div>
          </div>
        </div>

        {/* Main Content Grid (Hidden when printing) */}
        <div className="print:hidden grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: QR Card Preview */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col items-center justify-center text-center space-y-6">
            <div className="p-4 bg-slate-900 rounded-3xl shadow-xl border-4 border-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt="Digital Food Menu QR Code"
                className="w-56 h-56 rounded-2xl bg-white p-2"
              />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-900 text-lg">
                {restaurant?.name} Menu QR Code
              </h3>
              <p className="text-xs text-slate-500">
                Scans directly open your mobile-friendly live menu.
              </p>
            </div>

            {/* Target URL Copy Field */}
            <div className="w-full max-w-md bg-slate-50 p-2.5 rounded-2xl border border-slate-200 flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-slate-600 truncate pl-2">{targetUrl}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 transition flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 transition"
                  title="Open live link"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Actions & Download Formats */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">Download & Print Assets</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Use PNG format for social media and website inclusion, SVG for professional high-resolution vector printing, or Print directly for table stand flyers.
              </p>

              <div className="space-y-3 pt-2">
                <button
                  onClick={handleDownloadPNG}
                  className="w-full p-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-sm shadow-md transition flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <Download className="w-5 h-5 text-brand-400 group-hover:scale-110 transition-transform" />
                    <div className="text-left">
                      <p>Download PNG Image</p>
                      <p className="text-[11px] font-normal text-slate-400">High res 400x400 PNG</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">.PNG</span>
                </button>

                <button
                  onClick={handleDownloadSVG}
                  className="w-full p-4 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-2xl font-bold text-sm border border-slate-200 transition flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <Download className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
                    <div className="text-left">
                      <p>Download SVG Vector</p>
                      <p className="text-[11px] font-normal text-slate-500">Scalable vector for print shops</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">.SVG</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="w-full p-4 bg-brand-500 hover:bg-brand-600 text-white rounded-2xl font-bold text-sm shadow-md shadow-brand-500/20 transition flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <Printer className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <div className="text-left">
                      <p>Print Table Stand Flyer</p>
                      <p className="text-[11px] font-normal text-brand-100">Styled table tent flyer layout</p>
                    </div>
                  </div>
                  <span className="text-xs text-brand-100 uppercase font-semibold">Print</span>
                </button>
              </div>
            </div>

            <div className="p-4 bg-brand-50 rounded-2xl border border-brand-100 text-xs text-brand-900 space-y-1">
              <p className="font-bold flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-brand-600" /> Never needs re-printing!
              </p>
              <p className="text-[11px] text-brand-800 leading-snug">
                This QR code points directly to your permanent URL ({restaurant?.slug}). You can add, edit, or hide dishes anytime and your customers will automatically see the live changes instantly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
