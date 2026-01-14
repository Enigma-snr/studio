'use client';

import { Dialog, DialogContent } from '@/components/ui/dialog';
import Image from 'next/image';

interface ImagePreviewProps {
  imageUrl: string | null;
  altText: string;
  onClose: () => void;
}

export function ImagePreview({
  imageUrl,
  altText,
  onClose,
}: ImagePreviewProps) {
  return (
    <Dialog open={!!imageUrl} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-0 bg-transparent border-0 w-auto max-w-[90vw] h-auto max-h-[90vh] flex items-center justify-center">
        {imageUrl && (
          <div className="relative w-full h-full max-w-[90vw] max-h-[90vh] aspect-auto">
            <Image
              src={imageUrl}
              alt={altText}
              fill
              className="object-contain"
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
