import type { Provider } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Star, MapPin } from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';
import { placeholderImages } from '@/lib/placeholder-images';

interface ProviderCardProps {
  provider: Provider;
}

export function ProviderCard({ provider }: ProviderCardProps) {
  const profileImage = placeholderImages.find(img => img.id === provider.id);

  return (
    <Card className="flex flex-col h-full transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1">
      <CardHeader className="flex-row gap-4 items-center">
        <Avatar className="h-16 w-16 border-2 border-primary/20">
          {profileImage && <AvatarImage src={profileImage.imageUrl} alt={provider.name} />}
          <AvatarFallback>{provider.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h3 className="font-bold text-lg">{provider.name}</h3>
          <p className="text-sm text-muted-foreground">{provider.category}</p>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="font-semibold">{provider.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({provider.reviews} reviews)</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{provider.location}</span>
          </div>
        </div>
        <div>
            <p className="text-sm text-muted-foreground line-clamp-2">{provider.bio}</p>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={`/providers/${provider.id}`}>View Profile</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
