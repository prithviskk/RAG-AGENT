// Step 5 - Chat UI: frontend page using the AI SDK's useChat hook
'use client';

import { useChat } from '@ai-sdk/react';
import { useState } from 'react';

const binaryRows = Array.from({ length: 30 }, (_, i) => {
  const base = i % 2 === 0 ? '01011010' : '10100101';
  return `${base} ${base} ${base} ${base} ${base} ${base} ${base} ${base} ${base} ${base}`;
});

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status } = useChat();
  const isLoading = status === 'submitted' || status === 'streaming';

  return (
    <main className="min-h-dvh px-4 py-5 sm:px-8">
      <div className="matrix-rain" aria-hidden="true">
        {binaryRows.map((chunk, index) => (
          <pre
            key={`row-${index}`}
            className="matrix-row"
            style={{
              top: `${(index / (binaryRows.length - 1)) * 100}%`,
              animationName: index % 2 === 0 ? 'matrix-slide-right' : 'matrix-slide-left',
              animationDuration: `${14 + (index % 5) * 2}s`,
              animationDelay: `${(index % 6) * -1.4}s`,
            }}
          >
            {chunk}
          </pre>
        ))}
      </div>
      <section className="pixel-panel mx-auto flex h-[calc(100dvh-2.5rem)] w-full max-w-4xl flex-col overflow-hidden">
        <header className="relative z-10 border-b-2 border-border bg-[rgba(2,14,3,0.72)] px-4 py-3 sm:px-6 sm:py-4">
          <p className="pixel-title text-xs text-primary sm:text-sm">University Management Info System</p>
          <h1 className="mt-2 text-xl text-foreground sm:text-2xl">Knowledge Terminal</h1>
          <p className="mt-1 text-base text-muted-foreground sm:text-lg">
            Retrieval-backed answers in a retro pixel console.
          </p>
        </header>

        <div className="relative z-10 flex-1 space-y-3 overflow-y-auto bg-[rgba(1,10,2,0.72)] px-3 py-4 sm:px-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="pixel-title text-sm text-primary sm:text-base">Awaiting Input</p>
              <p className="mt-2 text-base text-muted-foreground sm:text-lg">
                Type a query to start the console session.
              </p>
            </div>
          ) : (
            messages.map(message => {
              const isUser = message.role === 'user';
              return (
                <article
                  key={message.id}
                  className={`max-w-[88%] border-2 px-3 py-2 text-lg leading-relaxed sm:px-4 ${
                    isUser
                      ? 'ml-auto border-primary bg-[rgba(0,55,0,0.55)] text-primary'
                      : 'border-border bg-[rgba(5,32,7,0.55)] text-foreground'
                  }`}
                >
                  <div className="pixel-title mb-1 text-[10px] text-muted-foreground sm:text-xs">
                    {isUser ? 'User' : 'System'}
                  </div>
                  {message.parts.map((part, index) => {
                    switch (part.type) {
                      case 'text':
                        return (
                          <p key={`${message.id}-text-${index}`} className="whitespace-pre-wrap">
                            {part.text}
                          </p>
                        );
                      case 'tool-addResource':
                      case 'tool-getInformation':
                        return (
                          <div
                            key={`${message.id}-tool-${index}`}
                            className="mt-2 space-y-1 border border-border bg-[rgba(2,14,3,0.7)] p-2"
                          >
                            <p className="text-sm text-muted-foreground">
                              tool {part.state === 'output-available' ? 'complete' : 'running'}: {part.type}
                            </p>
                            <pre className="overflow-x-auto text-sm text-primary">
                              {JSON.stringify(part.input, null, 2)}
                            </pre>
                          </div>
                        );
                      default:
                        return null;
                    }
                  })}
                </article>
              );
            })
          )}
        </div>

        <form
          className="relative z-10 border-t-2 border-border bg-[rgba(2,14,3,0.74)] p-3 sm:p-4"
          onSubmit={e => {
            e.preventDefault();
            if (!input.trim()) return;
            sendMessage({ text: input });
            setInput('');
          }}
        >
          <div className="flex gap-2">
            <input
              className="flex-1 border-2 border-border bg-[rgba(1,9,2,0.85)] px-3 py-2 text-lg text-primary outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
              value={input}
              placeholder="> Enter command or question..."
              onChange={e => setInput(e.currentTarget.value)}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="pixel-title border-2 border-primary bg-[rgba(0,80,0,0.6)] px-3 py-2 text-[10px] text-primary transition-opacity hover:opacity-90 disabled:opacity-40 sm:text-xs"
            >
              {isLoading ? 'Sending' : 'Transmit'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
