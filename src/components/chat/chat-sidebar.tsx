'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Conversation } from '@/lib/types';
import { useUser } from '@/firebase';
import { formatDistanceToNow } from 'date-fns';

interface ChatSidebarProps {
  conversations: Conversation[];
}

export function ChatSidebar({ conversations }: ChatSidebarProps) {
  const pathname = usePathname();
  const { user: currentUser } = useUser();

  return (
    <div
      className={cn(
        'bg-black/20 backdrop-blur-xl border-r border-white/10 h-full w-full md:w-80 lg:w-96 flex-col',
        pathname === '/chat' ? 'flex' : 'hidden md:flex'
      )}
    >
      <div className="p-3">
        <h2 className="text-xl font-bold font-headline mb-3 px-1">Chats</h2>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search messages..."
            className="pl-8 bg-transparent"
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col">
          {conversations.map((convo) => {
            const otherUserId = convo.participants.find(p => p !== currentUser?.uid);
            if (!otherUserId) return null;

            const otherUserDetails = convo.participantDetails[otherUserId];
            const isActive = pathname === `/chat/${otherUserId}`;
            
            const lastMessageTime = convo.lastMessageTimestamp
              ? formatDistanceToNow(convo.lastMessageTimestamp.toDate(), { addSuffix: true })
              : '';


            return (
              <Link
                key={convo.id}
                href={`/chat/${otherUserId}`}
                className={cn(
                  'flex items-center gap-3 p-3 mx-2 my-1 rounded-lg transition-colors',
                  isActive ? 'bg-primary/90' : 'hover:bg-muted/50'
                )}
              >
                <div className='relative'>
                    <Avatar>
                        {otherUserDetails?.photoURL && <AvatarImage src={otherUserDetails.photoURL} alt={otherUserDetails.displayName} />}
                        <AvatarFallback>{otherUserDetails?.displayName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                     <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-background" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="flex justify-between items-baseline">
                    <p className="font-semibold truncate">
                      {otherUserDetails?.displayName}
                    </p>
                    <p
                      className={cn(
                        'text-xs',
                        isActive
                          ? 'text-primary-foreground/70'
                          : 'text-muted-foreground'
                      )}
                    >
                      {lastMessageTime}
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
              </Link>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
