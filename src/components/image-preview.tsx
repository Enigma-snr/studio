'use client';

import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import Image from 'next/image';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';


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
      <DialogContent className="p-0 bg-transparent border-0 w-screen h-screen max-w-none flex items-center justify-center rounded-none">
        <VisuallyHidden>
            <DialogTitle>{altText}</DialogTitle>
            <DialogDescription>
                A larger view of the image: {altText}.
            </DialogDescription>
        </VisuallyHidden>
        {imageUrl && (
          <div className="relative w-full h-full">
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
