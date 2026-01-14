'use client';

import AuthGuard from '@/components/auth/auth-guard';
import { ChatSidebar } from '@/components/chat/chat-sidebar';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useUser();
  const firestore = useFirestore();

  const chatSessionsRef = useMemoFirebase(
    () => (firestore ? collection(firestore, 'chat_sessions') : null),
    [firestore]
  );
  
  const userChatsQuery = useMemoFirebase(
    () =>
      user && chatSessionsRef
        ? query(chatSessionsRef, where('participants', 'array-contains', user.uid))
        : null,
    [user, chatSessionsRef]
  );

  const { data: conversations } = useCollection(userChatsQuery);

  return (
    <AuthGuard>
      <div className="h-[calc(100vh-4rem)] flex bg-grid-zinc-900/20">
        <ChatSidebar conversations={conversations || []} />
        <div className="flex-1 flex flex-col">{children}</div>
      </div>
    </AuthGuard>
  );
}
