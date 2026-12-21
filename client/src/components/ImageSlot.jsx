import { useState } from 'react';
import MountainScene from './MountainScene';
import { buildSrcSet, optimizeImage } from '../utils/image';

export default function ImageSlot({ src, alt = '', variant, className = '', imgClassName = '', priority = false, sizes = '(min-width:1024px) 50vw, 100vw' }) {
  const [failed, setFailed] = useState(false);
  const showImg = src && !failed;
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      {showImg ? (
        <img
          src={optimizeImage(src, 1200)}
          srcSet={buildSrcSet(src)}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <MountainScene variant={variant} className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}
