'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import { getAiResponse, type Message } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


export function Chat() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    { id: 'init', role: 'assistant', content: "Hello. How are you feeling today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCrisis, setIsCrisis] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const focusInput = () => {
    inputRef.current?.focus();
  }

  useEffect(() => {
    scrollToBottom();
    if (!isLoading) {
      focusInput();
    }
  }, [messages, isLoading]);

  const handleNewChat = () => {
    setMessages([
      { id: 'init', role: 'assistant', content: "Hello. How are you feeling today?" }
    ]);
    setIsCrisis(false);
    focusInput();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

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
        <div className="flex items-center gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Emergency</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Immediate Support Available</AlertDialogTitle>
                <AlertDialogDescription>
                  <p>
                    If you are in a crisis, please reach out for help. Your safety is the most important thing.
                  </p>
                  <p className="font-bold my-2">
                    You can call the Nigerian emergency hotline at 112, or reach out to the Suicide Research and Prevention Initiative (SURPIN) at 08092106463.
                  </p>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogAction>Close</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button onClick={handleNewChat} variant="outline">
            New Chat
          </Button>
        </div>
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
                  <div className="h-10 w-10 border-2 border-primary/50 shrink-0 bg-primary/20 flex items-center justify-center">
                    AI
                  </div>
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
                  <div className="h-10 w-10 border-2 border-accent/50 shrink-0 bg-accent/20 flex items-center justify-center">
                    You
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3 sm:gap-4 justify-start">
                <div className="h-10 w-10 border-2 border-primary/50 shrink-0 bg-primary/20 flex items-center justify-center">
                    AI
                </div>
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
                  Immediate Support Available
                </AlertTitle>
                <AlertDescription>
                  <p>
                    It sounds like you are going through a very difficult time. Your safety is the most important thing. Please reach out for help.
                  </p>
                  <p className="font-bold my-2">
                    You can call the Nigerian emergency hotline at 112, or reach out to the Suicide Research and Prevention Initiative (SURPIN) at 08092106463.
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
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message here..."
            className="flex-1 h-12 text-base"
            disabled={isLoading}
            autoComplete="off"
            aria-label="Chat input"
          />
          <Button type="submit" className="h-12 shrink-0" disabled={isLoading || !input.trim()}>
            Send
          </Button>
        </form>
      </footer>
    </div>
  );
}
