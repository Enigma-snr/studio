'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { notFound, useParams } from 'next/navigation';
import {
  MessageSquare,
  Star,
  MapPin,
  CheckCircle,
  Phone,
  Volume2,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { ImagePreview } from '@/components/image-preview';
import {
  useDoc,
  useFirestore,
  useMemoFirebase,
  useUser,
  setDocumentNonBlocking,
} from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Provider } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { generateSpeech } from '@/ai/flows/text-to-speech';
import { AudioPlayer } from '@/components/audio-player';

export default function ProviderProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const { user: currentUser } = useUser();
  const router = useRouter();

  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);

  const firestore = useFirestore();
  const providerRef = useMemoFirebase(
    () => (firestore && id ? doc(firestore, `providers/${id}`) : null),
    [firestore, id]
  );
  const { data: provider, isLoading } = useDoc<Provider>(providerRef);

  const handleChat = async () => {
    if (!currentUser || !provider) return;

    const chatSessionId = [currentUser.uid, provider.id].sort().join('_');
    const chatSessionRef = doc(firestore, 'chat_sessions', chatSessionId);

    // Create a chat session if it doesn't exist. Non-blocking to allow immediate navigation.
    setDocumentNonBlocking(
      chatSessionRef,
      {
        id: chatSessionId,
        participants: [currentUser.uid, provider.id],
        participantDetails: {
          [currentUser.uid]: {
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
          },
          [provider.id]: {
            displayName: provider.name,
            photoURL: provider.photoURL,
          },
        },
        lastMessage: 'Chat started!',
        lastMessageTimestamp: new Date(),
      },
      { merge: true }
    );

    router.push(`/chat/${provider.id}`);
  };

  const handleReadAloud = async () => {
    if (!provider) return;
    setIsGeneratingSpeech(true);
    setAudioDataUri(null);
    try {
      const textToRead = `
        Provider name: ${provider.name}.
        Category: ${provider.category}.
        About: ${provider.bio}.
        Specialties include: ${provider.specialties.join(', ')}.
      `;
      const { media } = await generateSpeech(textToRead);
      setAudioDataUri(media);
    } catch (error) {
      console.error('Failed to generate speech:', error);
    } finally {
      setIsGeneratingSpeech(false);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>; // TODO: Add skeleton
  }

  if (!provider) {
    notFound();
  }

  return (
    <>
      {audioDataUri && (
        <AudioPlayer
          src={audioDataUri}
          onClose={() => setAudioDataUri(null)}
        />
      )}
      <ImagePreview
        imageUrl={previewImageUrl}
        altText="Profile picture"
        onClose={() => setPreviewImageUrl(null)}
      />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card className="overflow-hidden bg-card/50 backdrop-blur-2xl border-white/10">
            <CardHeader className="p-0 relative h-48 bg-muted">
              {provider.photoURL && (
                <button
                  onClick={() => setPreviewImageUrl(provider.photoURL)}
                  className="w-full h-full"
                >
                  <Image
                    src={provider.photoURL}
                    alt={`${provider.name}'s cover photo`}
                    fill
                    className="object-cover"
                    data-ai-hint="office background"
                  />
                </button>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-6 left-6">
                <button onClick={() => setPreviewImageUrl(provider.photoURL)}>
                  <Avatar className="h-24 w-24 border-4 border-card">
                    {provider.photoURL && (
                      <AvatarImage
                        src={provider.photoURL}
                        alt={provider.name}
                      />
                    )}
                    <AvatarFallback>{provider.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </button>
              </div>
            </CardHeader>
            <CardContent className="pt-16">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h1 className="text-3xl font-bold font-headline">
                    {provider.name}
                  </h1>
                  <p className="text-lg text-muted-foreground">
                    {provider.category}
                  </p>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 text-accent fill-accent" />
                      <span className="font-semibold">
                        {provider.rating.toFixed(1)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        ({provider.reviews} reviews)
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="w-5 h-5" />
                      <span className="text-sm">{provider.location}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4 sm:mt-0 sm:ml-4 flex-shrink-0">
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={handleReadAloud}
                    disabled={isGeneratingSpeech}
                  >
                    {isGeneratingSpeech ? (
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                      <Volume2 className="mr-2 h-5 w-5" />
                    )}
                    Read Aloud
                  </Button>
                  {provider.phoneNumber && (
                    <Button asChild size="lg" variant="outline">
                      <a href={`tel:${provider.phoneNumber}`}>
                        <Phone className="mr-2 h-5 w-5" /> Call
                      </a>
                    </Button>
                  )}
                  <Button size="lg" onClick={handleChat}>
                    <MessageSquare className="mr-2 h-5 w-5" /> Chat
                  </Button>
                </div>
              </div>

              <div className="mt-8 space-y-6">
                <div>
                  <h2 className="text-xl font-semibold font-headline border-b pb-2 mb-4">
                    About Me
                  </h2>
                  <p className="text-foreground/80 leading-relaxed">
                    {provider.bio}
                  </p>
                </div>

                <div>
                  <h2 className="text-xl font-semibold font-headline border-b pb-2 mb-4">
                    Specialties
                  </h2>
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
