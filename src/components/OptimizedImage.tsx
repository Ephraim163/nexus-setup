import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
  lazy?: boolean;
  placeholder?: 'blur' | 'empty';
  quality?: number;
}

export default function OptimizedImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  lazy = true,
  placeholder = 'blur',
  quality = 85,
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [isInView, setIsInView] = useState(priority);
  const [imageSrc, setImageSrc] = useState(priority ? src : '');
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (priority) return; // Skip intersection observer for priority images

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          setImageSrc(src);
          observer.disconnect();
        }
      },
      {
        rootMargin: '50px', // Start loading 50px before the image comes into view
        threshold: 0.1,
      }
    );

    if (imageRef.current) {
      observer.observe(imageRef.current);
    }

    return () => observer.disconnect();
  }, [src, priority]);

  const handleLoadComplete = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    console.error(`Failed to load image: ${src}`);
    setIsLoading(false);
  };

  // Generate a simple blur placeholder
  const generateBlurDataURL = () => {
    // Check if we're in the browser environment
    if (typeof document === 'undefined') return '';
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    
    canvas.width = 40;
    canvas.height = 40;
    
    // Create a simple pattern
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, 40, 40);
    
    // Add some noise
    for (let i = 0; i < 100; i++) {
      ctx.fillStyle = `rgba(209, 213, 219, ${Math.random() * 0.3})`;
      ctx.fillRect(
        Math.random() * 40,
        Math.random() * 40,
        Math.random() * 4 + 1,
        Math.random() * 4 + 1
      );
    }
    
    return canvas.toDataURL();
  };

  if (!isInView) {
    return (
      <div 
        ref={imageRef}
        className={`relative overflow-hidden bg-gray-200 animate-pulse ${className}`}
        style={{ width, height }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300" />
      </div>
    );
  }

  return (
    <div ref={imageRef} className={`relative overflow-hidden ${className}`}>
      <Image
        src={imageSrc}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        sizes={sizes}
        className={`
          duration-700 ease-in-out transition-all
          ${isLoading ? 'scale-110 blur-2xl grayscale' : 'scale-100 blur-0 grayscale-0'}
        `}
        onLoadingComplete={handleLoadComplete}
        onError={handleError}
        quality={quality}
        placeholder={placeholder}
        blurDataURL={placeholder === 'blur' ? generateBlurDataURL() : undefined}
        loading={lazy && !priority ? 'lazy' : 'eager'}
      />
      
      {/* Loading skeleton */}
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse rounded" />
      )}
      
      {/* Error state */}
      {!isLoading && !imageSrc && (
        <div className="absolute inset-0 bg-red-100 flex items-center justify-center">
          <div className="text-red-600 text-sm">Failed to load image</div>
        </div>
      )}
    </div>
  );
}
