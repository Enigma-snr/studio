import { MessageSquare } from 'lucide-react';

export default function ChatPage() {
  return (
    <div className="hidden md:flex flex-col items-center justify-center h-full bg-card border-l">
      <div className="text-center">
        <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground" />
        <h2 className="mt-4 text-2xl font-semibold">Your Messages</h2>
        <p className="mt-2 text-muted-foreground">
          Select a conversation to start chatting.
        </p>
      </div>
    </div>
  );
}
