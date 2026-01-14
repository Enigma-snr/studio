'use client';
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Paperclip, SendHorizonal } from 'lucide-react';

interface ChatInputProps {
    onSendMessage: (message: string, imageUrl?: string) => void;
}

export function ChatInput({ onSendMessage }: ChatInputProps) {
    const [inputValue, setInputValue] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                const imageUrl = loadEvent.target?.result as string;
                onSendMessage('', imageUrl);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (inputValue.trim()) {
            onSendMessage(inputValue.trim());
            setInputValue('');
        }
    };

  return (
    <div className="p-3 border-t border-white/10 bg-black/30 backdrop-blur-lg">
        <form className="flex items-center gap-2" onSubmit={handleSubmit}>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileSelect}
          />
          <Button variant="ghost" size="icon" type="button" onClick={() => fileInputRef.current?.click()}>
            <Paperclip className="h-5 w-5" />
          </Button>
          <Input
            autoComplete="off"
            name="message"
            placeholder="Type a message..."
            className="flex-1 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <Button type="submit" size="icon" disabled={!inputValue.trim()}>
            <SendHorizonal className="h-5 w-5" />
          </Button>
        </form>
    </div>
  );
}
