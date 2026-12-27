'use client';

import React, { useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface ImageUploadProps {
  value?: string | null;
  onChange: (url: string) => void;
  onRemove?: () => void;
  bucketName?: string;
  label?: string;
}

export default function ImageUpload({
  value,
  onChange,
  onRemove,
  bucketName = 'menu-images',
  label = 'رفع صورة',
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!file.type.startsWith('image/')) {
      setError('يرجى اختيار ملف صورة صالح (PNG, JPG, WEBP).');
      return;
    }

    const MAX_SIZE = 2 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setError('يجب أن يكون حجم الصورة أقل من 2 ميجابايت.');
      return;
    }

    try {
      setUploading(true);
      const supabase = createClient();

      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `items/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath);

      if (data?.publicUrl) {
        onChange(data.publicUrl);
      }
    } catch (err: unknown) {
      console.error('Error uploading image:', err);
      const message = err instanceof Error ? err.message : 'فشل رفع الصورة إلى Supabase Storage.';
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full space-y-2">
      {label && <label className="block text-xs font-bold text-slate-700">{label}</label>}

      {value ? (
        <div className="relative aspect-video w-full max-h-48 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="معاينة الصورة"
            className="h-full w-full object-cover rounded-xl"
          />
          <button
            type="button"
            onClick={() => {
              if (onRemove) onRemove();
              else onChange('');
            }}
            className="absolute top-2 end-2 p-1.5 rounded-full bg-slate-900/70 text-white hover:bg-red-600 transition shadow-md"
            title="حذف الصورة"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100/80 hover:border-brand-400 transition-colors p-4 group">
          <div className="flex flex-col items-center justify-center pt-2 pb-3 text-center">
            {uploading ? (
              <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-2" />
            ) : (
              <div className="p-3 bg-brand-50 rounded-full text-brand-500 mb-2 group-hover:scale-110 transition-transform">
                <Upload className="w-5 h-5" />
              </div>
            )}
            <p className="text-sm font-medium text-slate-700">
              {uploading ? 'جاري رفع الصورة...' : 'اضغط لاختيار صورة'}
            </p>
            <p className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP (بحد أقصى 2MB)</p>
          </div>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
      )}

      {error && (
        <p className="text-xs text-red-500 font-medium flex items-center gap-1 mt-1">
          <X className="w-3 h-3" /> {error}
        </p>
      )}
    </div>
  );
}
