'use client';

import { useState, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { notFound, useParams } from 'next/navigation';
import { ArrowLeft, Phone } from 'lucide-react';
import Link from 'next/link';
import { ChatMessages } from '@/components/chat/chat-messages';
import { ChatInput } from '@/components/chat/chat-input';
import type { Message, Provider, User } from '@/lib/types';
import { ImagePreview } from '@/components/image-preview';
import {
  useUser,
  useDoc,
  useFirestore,
  useMemoFirebase,
  addDocumentNonBlocking,
  useCollection,
} from '@/firebase';
import { doc, collection } from 'firebase/firestore';

export default function SingleChatPage() {
  const params = useParams();
  const id = params.id as string; // This is the other user's ID
  const { user: currentUser } = useUser();
  const firestore = useFirestore();

  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  const otherUserRef = useMemoFirebase(
    () => (id && firestore ? doc(firestore, `users/${id}`) : null),
    [id, firestore]
  );
  const { data: otherUser } = useDoc<User>(otherUserRef);

  // Determine the chat session ID by sorting user UIDs
  const chatSessionId = useMemo(() => {
    if (!currentUser || !id) return null;
    return [currentUser.uid, id].sort().join('_');
  }, [currentUser, id]);

  const messagesRef = useMemoFirebase(
    () =>
      chatSessionId && firestore
        ? collection(firestore, `chat_sessions/${chatSessionId}/messages`)
        : null,
    [chatSessionId, firestore]
  );

  // Use the useCollection hook to get real-time messages
  const { data: messages } = useCollection<Message>(messagesRef);

  const providerRef = useMemoFirebase(
    () => (firestore ? doc(firestore, `providers/${id}`) : null),
    [firestore, id]
  );
  const { data: provider } = useDoc<Provider>(providerRef);

  if (!otherUser) {
    return null; // Or a loading skeleton
  }
  
  const handleSendMessage = (text: string, imageUrl?: string) => {
    if (!currentUser || !messagesRef) return;
    if (!text.trim() && !imageUrl) return;

    const newMessage: Omit<Message, 'id'> = {
      text,
      imageUrl,
      senderId: currentUser.uid,
      senderName: currentUser.displayName || 'Me',
      timestamp: new Date(),
    };
    
    addDocumentNonBlocking(messagesRef, newMessage);
  };

  return (
    <>
      <ImagePreview
        imageUrl={previewImageUrl}
        altText="Profile picture"
        onClose={() => setPreviewImageUrl(null)}
      />
      <div className="flex flex-col h-full bg-card/30 backdrop-blur-xl">
        <header className="flex items-center p-3 border-b border-white/10 bg-black/20">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="md:hidden mr-2"
          >
            <Link href="/chat">
              <ArrowLeft />
            </Link>
          </Button>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <button onClick={() => setPreviewImageUrl(otherUser?.photoURL || null)}>
                <Avatar>
                  {otherUser.photoURL && <AvatarImage src={otherUser.photoURL} alt={otherUser.displayName} />}
                  <AvatarFallback>{otherUser.displayName?.charAt(0)}</AvatarFallback>
                </Avatar>
              </button>
              <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white" />
            </div>
            <div>
              <p className="font-semibold">{otherUser.displayName}</p>
              <p className="text-xs text-muted-foreground">Online</p>
            </div>
          </div>
          <div className="ml-auto flex items-center space-x-2">
            {provider?.phoneNumber && (
              <Button asChild variant="ghost" size="icon">
                <a href={`tel:${provider.phoneNumber}`}>
                  <Phone className="h-5 w-5" />
                </a>
              </Button>
            )}
          </div>
        </header>

        <ChatMessages messages={messages || []} onImageClick={setPreviewImageUrl} />

        <ChatInput onSendMessage={handleSendMessage} />
      </div>
    </>
  );
}
