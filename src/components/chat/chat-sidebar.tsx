'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Conversation } from '@/lib/types';
import { placeholderImages } from '@/lib/placeholder-images';

interface ChatSidebarProps {
  conversations: Conversation[];
}

export function ChatSidebar({ conversations }: ChatSidebarProps) {
  const pathname = usePathname();

  return (
    <div className={cn(
        "bg-background border-r h-full w-full md:w-80 lg:w-96 flex-col",
        pathname === '/chat' ? 'flex' : 'hidden md:flex'
        )}>
      <div className="p-3">
        <h2 className="text-xl font-bold font-headline mb-3">Chats</h2>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search messages..." className="pl-8" />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col">
          {conversations.map((convo) => {
            const isActive = pathname === `/chat/${convo.id}`;
            const userImage = placeholderImages.find(p => p.id === convo.userId);
            return (
              <Link key={convo.id} href={`/chat/${convo.id}`} legacyBehavior>
                <a
                  className={cn(
                    'flex items-center gap-3 p-3 mx-2 my-1 rounded-lg transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                >
                  <Avatar>
                    {userImage && <AvatarImage src={userImage.imageUrl} alt={convo.userName} />}
                    <AvatarFallback>{convo.userName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between items-baseline">
                      <p className="font-semibold truncate">
                        {convo.userName}
                      </p>
                      <p
                        className={cn(
                          'text-xs',
                          isActive ? 'text-primary-foreground/70' : 'text-muted-foreground'
                        )}
                      >
                        {convo.lastMessageTime}
                      </p>
                    </div>
                    <p
                      className={cn(
                        'text-sm truncate',
                        isActive
                          ? 'text-primary-foreground/90'
                          : 'text-muted-foreground'
                      )}
                    >
                      {convo.lastMessage}
                    </p>
                  </div>
                </a>
              </Link>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
