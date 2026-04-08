"use client";

import { useMemo, useState } from 'react';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export function InvoiceAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [assistantMessages, setAssistantMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hi, I can create invoices for you. Try: "Create an invoice for John Martins for 4500 due on 2026-04-20".',
    },
  ]);
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const lastAssistantMessage = useMemo(() => {
    const reversed = [...assistantMessages].reverse();
    return reversed.find((message) => message.role === 'assistant');
  }, [assistantMessages]);

  const handleAssistantSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedMessage = assistantInput.trim();
    if (!trimmedMessage) {
      return;
    }

    const nextMessages: ChatMessage[] = [...assistantMessages, { role: 'user', content: trimmedMessage }];
    setAssistantMessages(nextMessages);
    setAssistantInput('');
    setAssistantLoading(true);
    setLocalError(null);

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = (await response.json()) as { reply?: string; message?: string };

      if (!response.ok) {
        throw new Error(data.message || 'AI assistant could not process the request.');
      }

      setAssistantMessages((currentMessages) => [
        ...currentMessages,
        { role: 'assistant', content: data.reply || 'No response from assistant.' },
      ]);

    } catch (assistantError) {
      const message = assistantError instanceof Error
        ? assistantError.message
        : 'AI assistant could not process the request.';
      setLocalError(message);
      setAssistantMessages((currentMessages) => [
        ...currentMessages,
        { role: 'assistant', content: message },
      ]);
    } finally {
      setAssistantLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-[22rem] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl md:w-[26rem]">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">AI Invoice Assistant</p>
              <p className="text-xs text-slate-300">Ask me to create invoices in plain English</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full bg-white/10 px-2 py-1 text-xs font-bold text-white hover:bg-white/20"
            >
              Minimize
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto bg-slate-50 p-3">
            <div className="space-y-3">
              {assistantMessages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm font-semibold shadow-sm ${
                    message.role === 'user'
                      ? 'ml-auto rounded-br-md bg-indigo-600 text-white'
                      : 'rounded-bl-md border border-slate-200 bg-white text-black'
                  }`}
                >
                  {message.content}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 bg-white p-3">
            {localError && (
              <p className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {localError}
              </p>
            )}
            <form className="flex gap-2" onSubmit={handleAssistantSubmit}>
              <input
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-black placeholder:font-semibold placeholder:text-slate-500"
                value={assistantInput}
                onChange={(e) => setAssistantInput(e.target.value)}
                placeholder="Create invoice for John Martins 4500 due Friday"
              />
              <button
                type="submit"
                disabled={assistantLoading}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {assistantLoading ? '...' : 'Send'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex items-end gap-3 rounded-full bg-slate-900 px-4 py-3 text-white shadow-2xl transition-transform hover:scale-[1.02]"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500 text-lg shadow-lg">
            AI
          </span>
          <span className="text-left">
            <span className="block text-sm font-bold">Invoice Assistant</span>
            <span className="block text-xs text-slate-300">
              {lastAssistantMessage?.content?.slice(0, 32) ?? 'Click to chat'}
              {lastAssistantMessage?.content && lastAssistantMessage.content.length > 32 ? '...' : ''}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
