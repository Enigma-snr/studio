import AuthGuard from '@/components/auth/auth-guard';
import { ChatSidebar } from '@/components/chat/chat-sidebar';
import { mockConversations } from '@/lib/mock-data';

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="h-[calc(100vh-4rem)] flex bg-grid-zinc-900/20">
        <ChatSidebar conversations={mockConversations} />
        <div className="flex-1 flex flex-col">{children}</div>
      </div>
    </AuthGuard>
  );
}
