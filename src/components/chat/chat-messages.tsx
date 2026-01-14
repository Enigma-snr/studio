'use client';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { useRef, useEffect } from 'react';
import Image from 'next/image';
import { doc } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';

interface ChatMessagesProps {
  messages: Message[];
  onImageClick: (imageUrl: string) => void;
}

function ChatMessage({ message, onImageClick, isSender }: { message: Message, onImageClick: (url: string) => void, isSender: boolean }) {
    const firestore = useFirestore();
    const userRef = useMemoFirebase(() => (firestore ? doc(firestore, 'users', message.senderId) : null), [firestore, message.senderId]);
    const { data: senderProfile } = useDoc(userRef);

    const timestamp = message.timestamp && message.timestamp instanceof Date
    ? formatDistanceToNow(message.timestamp, { addSuffix: true })
    : (message.timestamp && 'toDate' in message.timestamp) 
    ? formatDistanceToNow(message.timestamp.toDate(), { addSuffix: true })
    : 'sending...';


    return (
        <div
        key={message.id}
        className={cn(
            'flex items-end gap-2',
            isSender ? 'justify-end' : 'justify-start'
        )}
        >
        {!isSender && senderProfile &&(
            <button onClick={() => senderProfile?.photoURL && onImageClick(senderProfile.photoURL)}>
                <Avatar className="h-8 w-8">
                {senderProfile?.photoURL && <AvatarImage src={senderProfile.photoURL} />}
                <AvatarFallback>{message.senderName?.charAt(0)}</AvatarFallback>
                </Avatar>
            </button>
        )}
        <div
            className={cn(
            'max-w-xs md:max-w-md lg:max-w-lg rounded-2xl px-4 py-2 border border-white/10 group relative',
            isSender
                ? 'bg-primary/80 text-primary-foreground rounded-br-none backdrop-blur-md'
                : 'bg-muted/50 rounded-bl-none backdrop-blur-md',
            { 'p-1': message.imageUrl }
            )}
        >
            {message.text && <p className="text-sm break-words">{message.text}</p>}
            {message.imageUrl && (
            <button onClick={() => onImageClick(message.imageUrl!)} className="w-full">
                <Image
                src={message.imageUrl}
                alt="Uploaded image"
                width={250}
                height={250}
                className="rounded-xl object-cover w-full h-auto"
                />
            </button>
            )}
             <div className="text-xs text-right mt-1 opacity-0 group-hover:opacity-70 transition-opacity duration-200 text-foreground/50">
                {timestamp}
            </div>
        </div>
        {isSender && senderProfile && (
             <button onClick={() => senderProfile?.photoURL && onImageClick(senderProfile.photoURL)}>
                <Avatar className="h-8 w-8">
                {senderProfile.photoURL && <AvatarImage src={senderProfile.photoURL} />}
                <AvatarFallback>{senderProfile.displayName?.charAt(0)}</AvatarFallback>
                </Avatar>
            </button>
        )}
        </div>
    );
}


export function ChatMessages({ messages, onImageClick }: ChatMessagesProps) {
  const { user } = useUser();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  return (
    <ScrollArea className="flex-1" ref={scrollAreaRef}>
      <div className="p-4 md:p-6 space-y-4">
        {messages.map((message) => {
          const isSender = message.senderId === user?.uid;
          return (
            <ChatMessage key={message.id} message={message} onImageClick={onImageClick} isSender={isSender} />
          );
        })}
      </div>
    </ScrollArea>
  );
}
