'use client';

import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { FormLabel } from '../ui/form';
import { Upload } from 'lucide-react';
import { placeholderImages } from '@/lib/placeholder-images';

interface PhotoUploaderProps {
    imageUrl: string;
}

export function PhotoUploader({ imageUrl }: PhotoUploaderProps) {
    const profileImage = placeholderImages.find(img => img.id === 'plumber-1')
    
  return (
    <div className="flex items-center gap-6">
        <FormLabel>Profile Photo</FormLabel>
        <Avatar className="h-20 w-20">
            {profileImage && <AvatarImage src={profileImage.imageUrl} alt="Profile photo" />}
            <AvatarFallback>P</AvatarFallback>
        </Avatar>
        <Button type="button" variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Change Photo
        </Button>
    </div>
  );
}
