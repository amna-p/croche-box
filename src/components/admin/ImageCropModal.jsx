"use client";

import { useState, useEffect, useRef } from "react";
import { X, ZoomIn, ZoomOut, Check, Move } from "lucide-react";

export default function ImageCropModal({
  file,
  aspectRatio, // e.g. 1 for 1:1, 3 / 4 for 3:4
  aspectLabel, // e.g. "1:1" or "3:4"
  queuePosition, // e.g. "1 of 3" or null
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const frameRef = useRef(null);
  const imgRef = useRef(null);
  const dragStartRef = useRef(null);

  const [imgSrc, setImgSrc] = useState("");
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [frameSize, setFrameSize] = useState({ width: 320, height: 320 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [processing, setProcessing] = useState(false);

  // Sync dialog open/close
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (file) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [file]);

  // Create object URL for selected file
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const rafId = requestAnimationFrame(() => {
      setImgSrc(url);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setNaturalSize({ width: 0, height: 0 });
    });
    return () => {
      cancelAnimationFrame(rafId);
      URL.revokeObjectURL(url);
    };
  }, [file]);

  // Track crop frame pixel dimensions on resize
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [file]);

  if (!file) return null;

  // Base scale covers the crop frame (100% width / cover)
  const baseScale =
    naturalSize.width > 0 && naturalSize.height > 0
      ? Math.max(
          frameSize.width / naturalSize.width,
          frameSize.height / naturalSize.height
        )
      : 1;

  const displayScale = baseScale * zoom;
  const displayWidth = naturalSize.width * displayScale;
  const displayHeight = naturalSize.height * displayScale;

  const clampOffset = (nextX, nextY, z = zoom) => {
    const scale = baseScale * z;
    const w = naturalSize.width * scale;
    const h = naturalSize.height * scale;
    const maxX = Math.max(0, (w - frameSize.width) / 2);
    const maxY = Math.max(0, (h - frameSize.height) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, nextX)),
      y: Math.min(maxY, Math.max(-maxY, nextY)),
    };
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    setOffset(
      clampOffset(
        dragStartRef.current.startX + dx,
        dragStartRef.current.startY + dy
      )
    );
  };

  const handlePointerUp = (e) => {
    if (dragStartRef.current) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      dragStartRef.current = null;
    }
  };

  const handleZoomChange = (nextZoom) => {
    const clampedZoom = Math.min(3, Math.max(1, nextZoom));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  };

  const handleCropConfirm = async () => {
    const img = imgRef.current;
    if (!img || naturalSize.width === 0) return;
    setProcessing(true);

    try {
      // Map frame viewport back to natural image coordinates
      const srcWidth = frameSize.width / displayScale;
      const srcHeight = frameSize.height / displayScale;
      const srcCenterX = naturalSize.width / 2 - offset.x / displayScale;
      const srcCenterY = naturalSize.height / 2 - offset.y / displayScale;
      const sx = Math.max(0, srcCenterX - srcWidth / 2);
      const sy = Math.max(0, srcCenterY - srcHeight / 2);

      // Output high-res canvas (1400px on longest side) before <150KB WebP compression
      const outMax = 1400;
      const outWidth =
        aspectRatio >= 1 ? outMax : Math.round(outMax * aspectRatio);
      const outHeight =
        aspectRatio >= 1 ? Math.round(outMax / aspectRatio) : outMax;

      const canvas = document.createElement("canvas");
      canvas.width = outWidth;
      canvas.height = outHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        img,
        sx,
        sy,
        Math.min(srcWidth, naturalSize.width - sx),
        Math.min(srcHeight, naturalSize.height - sy),
        0,
        0,
        outWidth,
        outHeight
      );

      const blob = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/webp", 0.92)
      );
      if (!blob) throw new Error("Failed to crop image");

      const baseName = file.name.replace(/\.[^.]+$/, "");
      const croppedFile = new File([blob], `${baseName}.webp`, {
        type: "image/webp",
      });
      await onConfirm(croppedFile);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onCancel}
      aria-labelledby="crop-modal-title"
      className="m-auto w-[calc(100%-1rem)] sm:max-w-lg max-h-[94dvh] overflow-y-auto overscroll-contain rounded-3xl bg-[#FAF6EC] border border-[#ECE2CB] p-4 sm:p-6 shadow-2xl text-[#28231E] backdrop:bg-[#28231E]/55 backdrop:backdrop-blur-xs"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#ECE2CB] pb-3">
          <div>
            <h2
              id="crop-modal-title"
              className="font-serif text-lg sm:text-xl text-[#28231E]"
            >
              Crop Image ({aspectLabel})
            </h2>
            <p className="text-[11px] text-[#6B6457]">
              {queuePosition ? `Photo ${queuePosition} · ` : ""}Drag to adjust,
              pinch/slide to zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel crop"
            className="w-10 h-10 rounded-full hover:bg-[#F3EACB] flex items-center justify-center text-[#6B6457]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 100%-Width Preset Crop Frame */}
        <div className="w-full max-w-[360px] mx-auto">
          <div
            ref={frameRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ aspectRatio: String(aspectRatio), touchAction: "none" }}
            className="relative w-full overflow-hidden rounded-2xl bg-[#28231E] border-2 border-[#7E876F] cursor-grab active:cursor-grabbing select-none"
          >
            {imgSrc && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={imgRef}
                src={imgSrc}
                alt="Crop preview"
                draggable={false}
                onLoad={(e) => {
                  const target = e.currentTarget;
                  setNaturalSize({
                    width: target.naturalWidth,
                    height: target.naturalHeight,
                  });
                }}
                style={{
                  width: displayWidth ? `${displayWidth}px` : "100%",
                  height: displayHeight ? `${displayHeight}px` : "100%",
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
                className="absolute left-1/2 top-1/2 max-w-none pointer-events-none"
              />
            )}

            {/* Rule-of-thirds subtle grid overlay */}
            <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-white/20" />
              <div className="border-r border-white/20" />
              <div />
            </div>

            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 pointer-events-none px-2.5 py-1 rounded-full bg-[#28231E]/70 text-[#FAF7EE] text-[10px] font-medium inline-flex items-center gap-1 whitespace-nowrap">
              <Move className="w-3 h-3" />
              <span>Drag to position</span>
            </div>
          </div>
        </div>

        {/* Mobile-friendly Zoom Controls */}
        <div className="flex items-center gap-2 sm:gap-3 bg-[#FAF7EE] rounded-2xl px-3 py-2 border border-[#ECE2CB]">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => handleZoomChange(zoom - 0.15)}
            className="w-11 h-11 shrink-0 rounded-xl hover:bg-[#F3EACB] flex items-center justify-center text-[#544D42]"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <input
            type="range"
            aria-label="Zoom level"
            min="1"
            max="3"
            step="0.02"
            value={zoom}
            onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
            className="flex-1 accent-[#7D856F] h-2 cursor-pointer"
          />
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => handleZoomChange(zoom + 0.15)}
            className="w-11 h-11 shrink-0 rounded-xl hover:bg-[#F3EACB] flex items-center justify-center text-[#544D42]"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={processing}
            className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-full border border-[#DFD3BA] hover:bg-[#F3EACB] text-xs font-medium text-[#544D42] transition-colors"
          >
            Skip / Cancel
          </button>
          <button
            type="button"
            onClick={handleCropConfirm}
            disabled={processing || naturalSize.width === 0}
            className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-full bg-[#7D856F] hover:bg-[#6A725D] text-[#FDFCF7] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            <span>{processing ? "Cropping..." : "Crop & Stage"}</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
