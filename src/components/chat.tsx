'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import { getAiResponse, type Message } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Phone } from 'lucide-react';

export function Chat() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    { id: 'init', role: 'assistant', content: "Hello. How are you feeling today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCrisis, setIsCrisis] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleNewChat = () => {
    setMessages([
      { id: 'init', role: 'assistant', content: "Hello. How are you feeling today?" }
    ]);
    setIsCrisis(false);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading || isCrisis) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const chatHistory = [...messages, userMessage];
      const result = await getAiResponse(chatHistory);

      if (result.error) {
        toast({
            variant: "destructive",
            title: "An error occurred",
            description: result.error,
        });
        setMessages(prev => prev.slice(0, -1));
      } else if (result.response) {
        const assistantMessage: Message = {
          id: Date.now().toString() + '-ai',
          role: 'assistant',
          content: result.response,
        };
        setMessages(prev => [...prev, assistantMessage]);
        if (result.crisis) {
          setIsCrisis(true);
        }
      }
    } catch (error) {
        toast({
            variant: "destructive",
            title: "An error occurred",
            description: "Could not get a response from the AI. Please try again.",
        });
        setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-background font-body">
      <header className="flex items-center justify-between p-4 border-b shrink-0">
        <h1 className="text-2xl font-headline text-foreground tracking-tight">AI Mental Health Support</h1>
        <Button onClick={handleNewChat} variant="outline">
          New Chat
        </Button>
      </header>
      
      <main className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-4 md:p-6 space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex items-start gap-3 sm:gap-4',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.role === 'assistant' && (
                  <Avatar className="h-10 w-10 border-2 border-primary/50 shrink-0 rounded-none">
                    <AvatarFallback className="bg-primary/20 rounded-none">
                      AI
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-[80%] sm:max-w-md lg:max-w-xl p-3 sm:p-4 text-base leading-relaxed',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground border'
                      : 'bg-card text-card-foreground border'
                  )}
                >
                  <p>{message.content}</p>
                </div>
                {message.role === 'user' && (
                  <Avatar className="h-10 w-10 border-2 border-accent/50 shrink-0 rounded-none">
                    <AvatarFallback className="bg-accent/20 rounded-none">
                      You
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3 sm:gap-4 justify-start">
                <Avatar className="h-10 w-10 border-2 border-primary/50 shrink-0 rounded-none">
                  <AvatarFallback className="bg-primary/20 rounded-none">
                    AI
                  </AvatarFallback>
                </Avatar>
                <div className="max-w-md lg:max-w-xl p-4 bg-card text-card-foreground border">
                    <div className="flex items-center space-x-2">
                        <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse"></span>
                    </div>
                </div>
              </div>
            )}
            {isCrisis && (
              <Alert variant="destructive" className="max-w-xl mx-auto">
                <AlertTitle className="flex items-center gap-2">
                  <Phone />
                  Immediate Support Available
                </AlertTitle>
                <AlertDescription>
                  <p>
                    It sounds like you are going through a difficult time. Please reach out for help.
                  </p>
                  <p className="font-bold my-2">
                    You can connect with people who can support you by calling or texting 988 anytime in the US and Canada. In the UK, you can call 111.
                  </p>
                  <p>
                    This chat has been paused. Please start a new chat when you feel ready.
                  </p>
                </AlertDescription>
              </Alert>
            )}
             <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </main>
      
      <footer className="p-4 border-t bg-background shrink-0">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 sm:gap-4 max-w-4xl mx-auto">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message here..."
            className="flex-1 h-12 text-base"
            disabled={isLoading || isCrisis}
            autoComplete="off"
            aria-label="Chat input"
          />
          <Button type="submit" className="h-12 shrink-0" disabled={isLoading || !input.trim() || isCrisis}>
            Send
          </Button>
        </form>
      </footer>
    </div>
  );
}
