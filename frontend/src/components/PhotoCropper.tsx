import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Camera, Check, ImagePlus, Move, X, ZoomIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface PhotoCropResult {
  file: File;
  crop_x: number;
  crop_y: number;
  crop_size: number;
}

export interface PhotoCropperProps {
  onConfirm: (result: PhotoCropResult) => void;
  onCancel: () => void;
  /** Optional translator override. Defaults to useAuth().t. */
  t?: (bn: string, en: string) => string;
  /** Label for the confirm button, when the parent wants its own wording. */
  confirmLabel?: string;
}

export const PROFILE_PHOTO_MAX_BYTES = 2 * 1024 * 1024;
export const PROFILE_PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp';
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Upload a cropped profile photo to the backend contract:
 * POST /api/v1/profile/me/photo (multipart: file, crop_x, crop_y, crop_size).
 * Crop values are in original image pixels. Returns the updated profile.
 * Throws an Error carrying the backend detail string when available.
 */
export async function uploadProfilePhoto<T = unknown>(result: PhotoCropResult): Promise<T> {
  const form = new FormData();
  form.append('file', result.file);
  form.append('crop_x', String(Math.round(result.crop_x)));
  form.append('crop_y', String(Math.round(result.crop_y)));
  form.append('crop_size', String(Math.round(result.crop_size)));
  const res = await fetch('/api/v1/profile/me/photo', {
    method: 'POST',
    credentials: 'include',
    body: form,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail =
      data && typeof data.detail === 'string' && data.detail
        ? data.detail
        : 'Photo upload failed.';
    throw new Error(detail);
  }
  return data as T;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

interface NaturalSize {
  width: number;
  height: number;
}

export const PhotoCropper: React.FC<PhotoCropperProps> = ({
  onConfirm,
  onCancel,
  t: tProp,
  confirmLabel,
}) => {
  const auth = useAuth();
  const t = tProp || auth.t;
  const isRtl = auth.isRtl;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const [file, setFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string>('');
  const [natural, setNatural] = useState<NaturalSize | null>(null);
  const [error, setError] = useState<string>('');
  // Crop state is kept in original image pixels at all times, so the values
  // sent to the backend never depend on how large the preview is on screen.
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropSize, setCropSize] = useState(0);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportPx, setViewportPx] = useState(320);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; cropX: number; cropY: number } | null>(null);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    const measure = () => {
      const width = node.clientWidth;
      if (width > 0) setViewportPx(width);
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [natural]);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const maxCropSize = natural ? Math.min(natural.width, natural.height) : 0;
  const minCropSize = natural ? Math.max(16, Math.round(maxCropSize / 6)) : 16;
  const maxZoom = maxCropSize > 0 ? maxCropSize / minCropSize : 1;
  const zoom = cropSize > 0 ? maxCropSize / cropSize : 1;
  // Display scale: screen pixels per original image pixel inside the square.
  const scale = cropSize > 0 ? viewportPx / cropSize : 1;

  const clampCrop = useCallback(
    (x: number, y: number, size: number, size2: NaturalSize | null) => {
      if (!size2) return { x: 0, y: 0, size: 0 };
      const maxSize = Math.min(size2.width, size2.height);
      const minSize = Math.max(16, Math.round(maxSize / 6));
      const nextSize = clamp(size, Math.min(minSize, maxSize), maxSize);
      return {
        size: nextSize,
        x: clamp(x, 0, Math.max(0, size2.width - nextSize)),
        y: clamp(y, 0, Math.max(0, size2.height - nextSize)),
      };
    },
    []
  );

  const handleFile = (selected: File | null) => {
    setError('');
    if (!selected) return;
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError(
        t(
          'শুধু JPG, PNG বা WebP ছবি দেওয়া যাবে।',
          'Only JPG, PNG or WebP images are allowed.'
        )
      );
      return;
    }
    if (selected.size > PROFILE_PHOTO_MAX_BYTES) {
      setError(
        t(
          'ছবির আকার ২ MB এর বেশি হতে পারবে না। ছোট ছবি বেছে নিন।',
          'The photo must be 2 MB or smaller. Please choose a smaller image.'
        )
      );
      return;
    }
    const url = URL.createObjectURL(selected);
    const probe = new Image();
    probe.onload = () => {
      const size = { width: probe.naturalWidth, height: probe.naturalHeight };
      if (!size.width || !size.height) {
        URL.revokeObjectURL(url);
        setError(t('এই ছবিটি পড়া যায়নি। অন্য ছবি বেছে নিন।', 'This image could not be read. Please choose another.'));
        return;
      }
      const initialSize = Math.min(size.width, size.height);
      setFile(selected);
      setObjectUrl(url);
      setNatural(size);
      setCropSize(initialSize);
      setCropX(Math.round((size.width - initialSize) / 2));
      setCropY(Math.round((size.height - initialSize) / 2));
    };
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      setError(t('এই ছবিটি পড়া যায়নি। অন্য ছবি বেছে নিন।', 'This image could not be read. Please choose another.'));
    };
    probe.src = url;
  };

  const applyZoom = (nextZoom: number) => {
    if (!natural) return;
    const centerX = cropX + cropSize / 2;
    const centerY = cropY + cropSize / 2;
    const nextSize = maxCropSize / clamp(nextZoom, 1, maxZoom);
    const next = clampCrop(centerX - nextSize / 2, centerY - nextSize / 2, nextSize, natural);
    setCropSize(next.size);
    setCropX(next.x);
    setCropY(next.y);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!natural) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      cropX,
      cropY,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !natural) return;
    // Dragging the photo one way moves the crop window the other way.
    // Screen movement is converted back to original pixels with the scale.
    const next = clampCrop(
      drag.cropX - (event.clientX - drag.startX) / scale,
      drag.cropY - (event.clientY - drag.startY) / scale,
      cropSize,
      natural
    );
    setCropX(next.x);
    setCropY(next.y);
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  };

  const handleConfirm = () => {
    if (!file || !natural) return;
    const size = clamp(Math.round(cropSize), 1, maxCropSize);
    onConfirm({
      file,
      crop_x: clamp(Math.round(cropX), 0, Math.max(0, natural.width - size)),
      crop_y: clamp(Math.round(cropY), 0, Math.max(0, natural.height - size)),
      crop_size: size,
    });
  };

  const previewPx = 96;
  const previewScale = cropSize > 0 ? previewPx / cropSize : 1;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-[#006A4E]/25 bg-[#F4F0E6] dark:bg-slate-900 dark:border-slate-700 p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white font-bangla">
            {t('প্রোফাইল ছবি', 'Profile photo')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-bangla">
            {t(
              'JPG, PNG বা WebP, সর্বোচ্চ ২ MB। ছবিটি বর্গাকার (১:১) করে কাটা হবে।',
              'JPG, PNG or WebP, up to 2 MB. The photo will be cropped to a square (1:1).'
            )}
          </p>
        </div>
        <Camera className="w-5 h-5 shrink-0 text-[#006A4E] dark:text-emerald-400" aria-hidden="true" />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-[#F42A41]/40 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-[#B3122A] dark:text-rose-300 font-bangla">
          {error}
        </p>
      )}

      {!natural || !objectUrl ? (
        <div className="space-y-3">
          <label
            htmlFor={`${uid}-file`}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#006A4E]/40 bg-white dark:bg-slate-950 px-4 py-8 text-center transition-colors hover:border-[#006A4E] focus-within:border-[#006A4E]"
          >
            <ImagePlus className="w-8 h-8 text-[#006A4E] dark:text-emerald-400" aria-hidden="true" />
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 font-bangla">
              {t('ছবি বেছে নিন', 'Choose a photo')}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bangla">
              {t('আপনার ডিভাইস থেকে একটি ছবি নিন', 'Pick an image from your device')}
            </span>
            <input
              id={`${uid}-file`}
              type="file"
              accept={PROFILE_PHOTO_ACCEPT}
              className="sr-only"
              onChange={(event) => {
                handleFile(event.target.files?.[0] || null);
                event.target.value = '';
              }}
            />
          </label>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 font-bangla"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              {t('বাতিল করুন', 'Cancel')}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-start">
            <div className="mx-auto w-full max-w-[340px] shrink-0">
              <div
                ref={viewportRef}
                role="img"
                aria-label={t(
                  'কাটার জায়গা। ছবিটি টেনে সরান, অথবা নিচের স্লাইডার ব্যবহার করুন।',
                  'Crop area. Drag the photo to move it, or use the sliders below.'
                )}
                className="relative aspect-square w-full overflow-hidden rounded-2xl bg-slate-900 touch-none select-none cursor-grab active:cursor-grabbing"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              >
                <img
                  src={objectUrl}
                  alt=""
                  draggable={false}
                  className="absolute max-w-none pointer-events-none"
                  style={{
                    width: natural.width * scale,
                    height: natural.height * scale,
                    left: -cropX * scale,
                    top: -cropY * scale,
                  }}
                />
                <div className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-inset ring-white/70" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3" aria-hidden="true">
                  {Array.from({ length: 9 }).map((_, index) => (
                    <div key={index} className="border-white/25 [&:not(:nth-child(3n))]:border-e [&:nth-child(-n+6)]:border-b" />
                  ))}
                </div>
              </div>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-bangla">
                <Move className="w-3.5 h-3.5" aria-hidden="true" />
                {t('ছবিটি টেনে ঠিক জায়গায় বসান', 'Drag the photo into place')}
              </p>
            </div>

            <div className="flex sm:flex-col items-center gap-3">
              <div className="text-center">
                <div
                  className="relative overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ring-2 ring-[#006A4E]/30"
                  style={{ width: previewPx, height: previewPx }}
                  aria-hidden="true"
                >
                  <img
                    src={objectUrl}
                    alt=""
                    draggable={false}
                    className="absolute max-w-none"
                    style={{
                      width: natural.width * previewScale,
                      height: natural.height * previewScale,
                      left: -cropX * previewScale,
                      top: -cropY * previewScale,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 font-bangla">
                  {t('এভাবেই দেখাবে', 'Preview')}
                </p>
              </div>
              <label
                htmlFor={`${uid}-replace`}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 font-bangla"
              >
                {t('অন্য ছবি নিন', 'Choose another')}
                <input
                  id={`${uid}-replace`}
                  type="file"
                  accept={PROFILE_PHOTO_ACCEPT}
                  className="sr-only"
                  onChange={(event) => {
                    handleFile(event.target.files?.[0] || null);
                    event.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor={`${uid}-zoom`} className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">
                <ZoomIn className="w-3.5 h-3.5 text-[#006A4E] dark:text-emerald-400" aria-hidden="true" />
                {t('জুম', 'Zoom')}
              </label>
              <input
                id={`${uid}-zoom`}
                type="range"
                min={1}
                max={maxZoom}
                step={0.01}
                value={clamp(zoom, 1, maxZoom)}
                onChange={(event) => applyZoom(Number(event.target.value))}
                className="w-full accent-[#006A4E]"
                aria-valuetext={`${Math.round(clamp(zoom, 1, maxZoom) * 100)}%`}
              />
            </div>
            <div>
              <label htmlFor={`${uid}-x`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">
                {t('ডানে বা বামে সরান', 'Move left or right')}
              </label>
              <input
                id={`${uid}-x`}
                type="range"
                min={0}
                max={Math.max(0, natural.width - cropSize)}
                step={1}
                value={clamp(cropX, 0, Math.max(0, natural.width - cropSize))}
                disabled={natural.width - cropSize <= 0}
                onChange={(event) => setCropX(Number(event.target.value))}
                className="w-full accent-[#006A4E] disabled:opacity-40"
              />
            </div>
            <div>
              <label htmlFor={`${uid}-y`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 font-bangla">
                {t('উপরে বা নিচে সরান', 'Move up or down')}
              </label>
              <input
                id={`${uid}-y`}
                type="range"
                min={0}
                max={Math.max(0, natural.height - cropSize)}
                step={1}
                value={clamp(cropY, 0, Math.max(0, natural.height - cropSize))}
                disabled={natural.height - cropSize <= 0}
                onChange={(event) => setCropY(Number(event.target.value))}
                className="w-full accent-[#006A4E] disabled:opacity-40"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 font-bangla"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              {t('বাতিল করুন', 'Cancel')}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#006A4E] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#00573F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006A4E] focus-visible:ring-offset-2 font-bangla"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              {confirmLabel || t('এই ছবিটি ব্যবহার করুন', 'Use this photo')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoCropper;
