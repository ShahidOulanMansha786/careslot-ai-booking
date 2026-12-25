import Image from 'next/image';
import { cn } from '@/lib/utils';

interface ArchPhotoProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  sizes?: string;
  /** Opens the arch once on load, the page's one entrance moment */
  reveal?: boolean;
  className?: string;
  children?: React.ReactNode;
}

// A photograph framed in the clinic's arch
export function ArchPhoto(props: ArchPhotoProps) {
  const { src, alt, width, height, priority, sizes, reveal, className, children } = props;
  return (
    <figure className={cn('relative', className)}>
      <div
        className={cn(
          'arch h-full overflow-hidden bg-linen shadow-lift',
          reveal && 'motion-safe:animate-[arch-open_1100ms_cubic-bezier(.16,1,.3,1)_both]',
        )}
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          sizes={sizes}
          className="h-full w-full object-cover"
        />
      </div>
      {children}
    </figure>
  );
}
