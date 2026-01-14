'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { notFound, useParams } from 'next/navigation';
import { ArrowLeft, Phone, Video } from 'lucide-react';
import Link from 'next/link';
import { ChatMessages } from '@/components/chat/chat-messages';
import { ChatInput } from '@/components/chat/chat-input';
import { mockConversations } from '@/lib/mock-data';
import { placeholderImages } from '@/lib/placeholder-images';
import type { Message } from '@/lib/types';
import { useAuth } from '@/contexts/auth-context';

export default function SingleChatPage() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useAuth();
  const conversation = mockConversations.find(
    (c) => c.id === id
  );

  if (!conversation) {
    notFound();
  }

  const [messages, setMessages] = useState<Message[]>(conversation.messages);

  const userImage = placeholderImages.find(p => p.id === conversation.userId);

  const handleSendMessage = (text: string, imageUrl?: string) => {
    if (!user) return;
    if (!text && !imageUrl) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      text,
      imageUrl,
      senderId: user.uid,
      senderName: user.displayName || 'Me',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([...messages, newMessage]);
  };

  return (
    <div className="flex flex-col h-full bg-card">
      <header className="flex items-center p-3 border-b">
        <Button asChild variant="ghost" size="icon" className="md:hidden mr-2">
            <Link href="/chat">
                <ArrowLeft />
            </Link>
        </Button>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Avatar>
              {userImage && <AvatarImage src={userImage.imageUrl} alt={conversation.userName} />}
              <AvatarFallback>{conversation.userName.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white" />
          </div>
          <div>
            <p className="font-semibold">{conversation.userName}</p>
            <p className="text-xs text-muted-foreground">Online</p>
          </div>
        </div>
        <div className="ml-auto flex items-center space-x-2">
          <Button variant="ghost" size="icon">
            <Phone className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Video className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <ChatMessages messages={messages} />

      <ChatInput onSendMessage={handleSendMessage} />
    </div>
  );
}
