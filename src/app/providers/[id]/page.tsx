'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mockProviders } from '@/lib/mock-data';
import { notFound, useParams } from 'next/navigation';
import { MessageSquare, Star, MapPin, CheckCircle, Phone } from 'lucide-react';
import Link from 'next/link';
import { placeholderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { useState } from 'react';
import { ImagePreview } from '@/components/image-preview';

export default function ProviderProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const provider = mockProviders.find((p) => p.id === id);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);


  if (!provider) {
    notFound();
  }

  const profileImage = placeholderImages.find(img => img.id === provider.id);

  return (
    <>
      <ImagePreview 
        imageUrl={previewImageUrl} 
        altText="Profile picture"
        onClose={() => setPreviewImageUrl(null)} 
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card className="overflow-hidden">
            <CardHeader className="p-0 relative h-48 bg-muted">
              {profileImage && (
                <button onClick={() => setPreviewImageUrl(profileImage.imageUrl)} className="w-full h-full">
                  <Image
                    src={profileImage.imageUrl}
                    alt={`${provider.name}'s cover photo`}
                    fill
                    className="object-cover"
                    data-ai-hint="office background"
                  />
                </button>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-6 left-6">
                 <button onClick={() => setPreviewImageUrl(profileImage?.imageUrl || null)}>
                    <Avatar className="h-24 w-24 border-4 border-card">
                      {profileImage && <AvatarImage src={profileImage.imageUrl} alt={provider.name} />}
                      <AvatarFallback>{provider.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                 </button>
              </div>
            </CardHeader>
            <CardContent className="pt-16">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h1 className="text-3xl font-bold font-headline">{provider.name}</h1>
                  <p className="text-lg text-muted-foreground">{provider.category}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 text-accent fill-accent" />
                      <span className="font-semibold">{provider.rating.toFixed(1)}</span>
                      <span className="text-sm text-muted-foreground">({provider.reviews} reviews)</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="w-5 h-5" />
                      <span className="text-sm">{provider.location}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4 sm:mt-0 sm:ml-4 flex-shrink-0">
                  {provider.phoneNumber && (
                    <Button asChild size="lg" variant="outline">
                      <a href={`tel:${provider.phoneNumber}`}>
                        <Phone className="mr-2 h-5 w-5" /> Call
                      </a>
                    </Button>
                  )}
                  <Button asChild size="lg">
                    <Link href={`/chat/${provider.id}`}>
                      <MessageSquare className="mr-2 h-5 w-5" /> Chat
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="mt-8 space-y-6">
                <div>
                  <h2 className="text-xl font-semibold font-headline border-b pb-2 mb-4">About Me</h2>
                  <p className="text-foreground/80 leading-relaxed">{provider.bio}</p>
                </div>

                <div>
                  <h2 className="text-xl font-semibold font-headline border-b pb-2 mb-4">Specialties</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                    {provider.specialties.map((specialty) => (
                      <li key={specialty} className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-primary" />
                        <span>{specialty}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
