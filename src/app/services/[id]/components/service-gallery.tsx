"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

type ServiceGalleryProps = {
  images: string[];
  serviceName: string;
};

// CHANGED: new gallery for "Multiple Service Images".
// It shows one featured image, prev/next controls, and clickable thumbnails.
// When the backend only sends the old single `image`, the page passes one item
// and this component simply renders the featured image without thumbnails.
export function ServiceGallery({ images, serviceName }: ServiceGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Keep the index valid if the images prop changes (e.g. after a refresh).
  const currentIndex = Math.min(
    Math.max(activeIndex, 0),
    Math.max(images.length - 1, 0),
  );
  const activeImage = images[currentIndex];

  if (!activeImage) {
    return (
      <div className="flex aspect-[16/9] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-[#D9D8C8] bg-white/60 text-center sm:aspect-[16/8]">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-[#EAEDE5] text-[#526B5A]">
          <ImageOff className="size-6" />
        </div>
        <p className="text-sm font-medium text-[#777A6D]">
          No images available for this service.
        </p>
      </div>
    );
  }

  const showPrevious = () => {
    setActiveIndex((current) =>
      current <= 0 ? images.length - 1 : current - 1,
    );
  };

  const showNext = () => {
    setActiveIndex((current) =>
      current >= images.length - 1 ? 0 : current + 1,
    );
  };

  return (
    <div className="space-y-3">
      <div className="group relative aspect-[16/9] overflow-hidden rounded-3xl border border-[#E5E2D5] bg-[#EAEDE5] shadow-sm sm:aspect-[16/8]">
        <Image
          src={activeImage}
          alt={`${serviceName || "Service"} image ${currentIndex + 1}`}
          fill
          priority
          sizes="(min-width: 1024px) 1100px, 100vw"
          className="object-cover"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1f2f26]/55 via-transparent to-transparent" />

        {images.length > 1 && (
          <>
            <div className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#344B3D] shadow-sm backdrop-blur">
              {currentIndex + 1} / {images.length}
            </div>

            <div className="absolute bottom-4 right-4 flex items-center gap-2">
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Show previous image"
                className="flex size-10 items-center justify-center rounded-full bg-white/95 text-[#344B3D] shadow-sm backdrop-blur transition-colors hover:bg-white"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Show next image"
                className="flex size-10 items-center justify-center rounded-full bg-white/95 text-[#344B3D] shadow-sm backdrop-blur transition-colors hover:bg-white"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-current={index === currentIndex}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition-all ${
                index === currentIndex
                  ? "border-[#B89A62] ring-2 ring-[#B89A62]/20"
                  : "border-transparent opacity-80 hover:border-[#B89A62]/40 hover:opacity-100"
              }`}
            >
              <Image
                src={image}
                alt={`${serviceName || "Service"} thumbnail ${index + 1}`}
                fill
                loading="lazy"
                sizes="140px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
