'use client';

import { useState, useMemo, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useParams } from 'next/navigation';
import { ArrowLeft, Phone } from 'lucide-react';
import Link from 'next/link';
import { ChatMessages } from '@/components/chat/chat-messages';
import { ChatInput } from '@/components/chat/chat-input';
import type { Message, Provider, UserProfile } from '@/lib/types';
import { ImagePreview } from '@/components/image-preview';
import {
  useUser,
  useDoc,
  useFirestore,
  useMemoFirebase,
  addDocumentNonBlocking,
  useCollection,
  updateDocumentNonBlocking,
} from '@/firebase';
import { doc, collection, serverTimestamp } from 'firebase/firestore';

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
  const { data: otherUser } = useDoc<UserProfile>(otherUserRef);

  // Determine the chat session ID by sorting user UIDs
  const chatSessionId = useMemo(() => {
    if (!currentUser || !id) return null;
    return [currentUser.uid, id].sort().join('_');
  }, [currentUser, id]);
  
  const chatSessionRef = useMemoFirebase(
    () => chatSessionId && firestore ? doc(firestore, 'chat_sessions', chatSessionId) : null,
    [chatSessionId, firestore]
  );

  const messagesRef = useMemoFirebase(
    () =>
      chatSessionId && firestore
        ? collection(firestore, `chat_sessions/${chatSessionId}/messages`)
        : null,
    [chatSessionId, firestore]
  );

  // Use the useCollection hook to get real-time messages
  const { data: messages } = useCollection<Message>(messagesRef, {orderBy: 'timestamp'});

  const providerRef = useMemoFirebase(
    () => (firestore && otherUser?.role === 'provider' ? doc(firestore, `providers/${id}`) : null),
    [firestore, id, otherUser]
  );
  const { data: provider } = useDoc<Provider>(providerRef);

  if (!otherUser) {
    return null; // Or a loading skeleton
  }
  
  const handleSendMessage = (text: string, imageUrl?: string) => {
    if (!currentUser || !messagesRef || !chatSessionRef) return;
    if (!text.trim() && !imageUrl) return;

    const newMessage: Omit<Message, 'id'> = {
      text,
      imageUrl,
      senderId: currentUser.uid,
      senderName: currentUser.displayName || 'Me',
      timestamp: serverTimestamp(),
    };
    
    addDocumentNonBlocking(messagesRef, newMessage);

    // Update the last message in the chat session for the sidebar
    updateDocumentNonBlocking(chatSessionRef, {
        lastMessage: text || 'Image',
        lastMessageTimestamp: serverTimestamp(),
    })
  };

  return (
    <>
      <ImagePreview
        imageUrl={previewImageUrl}
        altText="Profile picture"
        onClose={() => setPreviewImageUrl(null)}
      />
      <div className="flex flex-col h-full bg-card/50 backdrop-blur-2xl">
        <header className="flex items-center p-3 border-b border-white/10 bg-black/30 backdrop-blur-lg">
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
              <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-background" />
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
