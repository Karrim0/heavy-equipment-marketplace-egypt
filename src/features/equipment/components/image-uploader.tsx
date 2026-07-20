"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, X } from "lucide-react";

const MAX_IMAGES = 10;
const MAX_SIZE = 8 * 1024 * 1024;
const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);

type Preview = { file: File; url: string };

export function ImageUploader({ remainingSlots = MAX_IMAGES }: { remainingSlots?: number }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const previewsRef = useRef<Preview[]>([]);
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => { previewsRef.current = previews; }, [previews]);
  useEffect(() => () => previewsRef.current.forEach((preview: Preview) => URL.revokeObjectURL(preview.url)), []);

  function syncInput(next: Preview[]) {
    if (!inputRef.current) return;
    const transfer = new DataTransfer();
    next.forEach((preview) => transfer.items.add(preview.file));
    inputRef.current.files = transfer.files;
  }

  function addFiles(files: File[]) {
    setMessage("");
    const valid = files.filter((file) => {
      if (!allowed.has(file.type)) { setMessage("الصور المسموحة JPG أو PNG أو WebP فقط"); return false; }
      if (file.size > MAX_SIZE) { setMessage("حجم الصورة الواحدة لازم يكون أقل من 8 ميجابايت"); return false; }
      return true;
    });
    const slots = Math.max(0, remainingSlots - previews.length);
    const accepted = valid.slice(0, slots);
    if (valid.length > slots) setMessage(`تقدر تضيف ${remainingSlots} صور فقط في الإعلان`);
    const next = [...previews, ...accepted.map((file) => ({ file, url: URL.createObjectURL(file) }))];
    setPreviews(next);
    syncInput(next);
  }

  function remove(index: number) {
    URL.revokeObjectURL(previews[index].url);
    const next = previews.filter((_preview: Preview, itemIndex: number) => itemIndex !== index);
    setPreviews(next);
    syncInput(next);
  }

  return (
    <div className="grid gap-3">
      <input ref={inputRef} className="sr-only" type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple onChange={(event: ChangeEvent<HTMLInputElement>) => addFiles(Array.from(event.target.files ?? []))} />
      <input ref={cameraRef} className="sr-only" type="file" accept="image/*" capture="environment" onChange={(event: ChangeEvent<HTMLInputElement>) => { addFiles(Array.from(event.target.files ?? [])); if (cameraRef.current) cameraRef.current.value = ""; }} />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event: DragEvent<HTMLButtonElement>) => event.preventDefault()}
        onDrop={(event: DragEvent<HTMLButtonElement>) => { event.preventDefault(); addFiles(Array.from(event.dataTransfer.files)); }}
        className="grid min-h-40 place-items-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-amber-500 hover:bg-amber-50"
      >
        <span className="grid gap-2 place-items-center">
          <ImagePlus className="size-8 text-amber-600" />
          <strong>اسحب الصور هنا أو اضغط للاختيار</strong>
          <span className="text-sm text-slate-500">حتى {remainingSlots} صور، 8MB للصورة — أول صورة ستكون الغلاف</span>
        </span>
      </button>
      <button type="button" onClick={() => cameraRef.current?.click()} className="w-fit rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-black hover:bg-slate-50">التقاط صورة بالموبايل</button>
      {message ? <p className="text-sm font-bold text-red-700">{message}</p> : null}
      {previews.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {previews.map((preview: Preview, index: number) => (
            <div key={`${preview.file.name}-${index}`} className="relative aspect-square overflow-hidden rounded-xl border bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview.url} alt={`معاينة ${index + 1}`} className="h-full w-full object-cover" />
              <button type="button" onClick={() => remove(index)} className="absolute left-2 top-2 grid size-8 place-items-center rounded-full bg-slate-950/80 text-white" aria-label="حذف الصورة"><X className="size-4" /></button>
              {index === 0 ? <span className="absolute bottom-2 right-2 rounded-lg bg-amber-400 px-2 py-1 text-xs font-black">الغلاف</span> : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
