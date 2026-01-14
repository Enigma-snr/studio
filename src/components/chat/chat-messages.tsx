'use client';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { placeholderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/contexts/auth-context';
import { useRef, useEffect } from 'react';
import Image from 'next/image';

interface ChatMessagesProps {
  messages: Message[];
  onImageClick: (imageUrl: string) => void;
}

export function ChatMessages({ messages, onImageClick }: ChatMessagesProps) {
  const { user } = useAuth();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);

  const currentUserImage = placeholderImages.find(p => p.id === 'user-2');
  const otherUserImage = placeholderImages.find(p => p.id === 'user-1');

  return (
    <ScrollArea className="flex-1" ref={scrollAreaRef}>
      <div className="p-4 md:p-6 space-y-4">
        {messages.map((message) => {
          const isSender = message.senderId === user?.uid;
          const userImage = isSender ? currentUserImage : otherUserImage;
          return (
            <div
              key={message.id}
              className={cn(
                'flex items-end gap-2',
                isSender ? 'justify-end' : 'justify-start'
              )}
            >
              {!isSender && (
                 <button onClick={() => userImage?.imageUrl && onImageClick(userImage.imageUrl)}>
                    <Avatar className="h-8 w-8">
                    {userImage && <AvatarImage src={userImage.imageUrl} />}
                    <AvatarFallback>{message.senderName.charAt(0)}</AvatarFallback>
                    </Avatar>
                </button>
              )}
              <div
                className={cn(
                  'max-w-xs md:max-w-md lg:max-w-lg rounded-2xl px-4 py-2 border border-white/10',
                  isSender
                    ? 'bg-primary/80 text-primary-foreground rounded-br-none backdrop-blur-sm'
                    : 'bg-muted/50 rounded-bl-none backdrop-blur-sm',
                  {'p-1': message.imageUrl}
                )}
              >
                {message.text && <p className="text-sm">{message.text}</p>}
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
              </div>
              {isSender && (
                 <button onClick={() => userImage?.imageUrl && onImageClick(userImage.imageUrl)}>
                    <Avatar className="h-8 w-8">
                    {userImage && <AvatarImage src={userImage.imageUrl} />}
                    <AvatarFallback>{user?.displayName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
