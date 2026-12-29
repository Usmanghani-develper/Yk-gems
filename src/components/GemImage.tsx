import { useEffect, useState } from 'react';
import { Gem } from 'lucide-react';

interface GemImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  scale?: number;
  filter?: string;
  title?: string;
  accentColor?: string;
  loading?: 'eager' | 'lazy';
}

export function GemImage({
  src,
  alt,
  className = '',
  objectPosition = '50% 50%',
  scale = 1,
  filter,
  title,
  accentColor = '#2E5CFF',
  loading = 'eager',
}: GemImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-[#070D1A] text-center ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 50% 42%, ${accentColor}28 0%, rgba(2,4,8,0.96) 72%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <Gem className="h-8 w-8 text-[#b89b5e]/80" strokeWidth={1.25} />
        {title && (
          <span className="font-serif text-lg tracking-wide text-[#F5F3EE]/85">
            {title}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover transition-transform duration-700 ease-out ${className}`}
      style={{
        objectPosition,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        filter,
      }}
    />
  );
}
