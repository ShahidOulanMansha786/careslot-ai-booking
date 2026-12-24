import Image from 'next/image';
import { cn } from '@/lib/utils';

interface ClippedPhotoProps {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
  priority?: boolean;
  sizes?: string;
  tilt?: 'left' | 'right';
  className?: string;
}

// A photograph clipped to the sheet with a steel paper clip, captioned in pen.
export function ClippedPhoto(props: ClippedPhotoProps) {
  const { src, alt, caption, width, height, priority, sizes, tilt = 'right', className } = props;
  return (
    <figure
      className={cn(
        'relative bg-white p-2.5 pb-3 shadow-[0_22px_45px_-22px_rgb(10_58_62/0.45),0_2px_6px_rgb(10_58_62/0.08)]',
        tilt === 'right' ? 'rotate-[1.2deg]' : '-rotate-[1.4deg]',
        className,
      )}
    >
      <PaperClip className="absolute -top-7 left-10 z-10 h-20 w-7 text-[#8b98a3]" />
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        sizes={sizes}
        className="h-auto w-full object-cover"
      />
      {caption && (
        <figcaption className="font-hand mt-2 px-1 text-lg leading-snug text-ballpoint">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function PaperClip({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 80" className={className} aria-hidden>
      <path
        d="M9 22V62a7 7 0 0 0 14 0V14a10 10 0 0 0-20 0v50a13 13 0 0 0 26 0V26"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
