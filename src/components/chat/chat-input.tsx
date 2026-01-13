'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Paperclip, SendHorizonal } from 'lucide-react';

export function ChatInput() {
  return (
    <div className="p-3 border-t bg-background">
        <form className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Paperclip className="h-5 w-5" />
          </Button>
          <Input
            autoComplete="off"
            name="message"
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button type="submit" size="icon">
            <SendHorizonal className="h-5 w-5" />
          </Button>
        </form>
    </div>
  );
}
