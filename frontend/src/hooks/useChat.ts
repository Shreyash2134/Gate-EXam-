import { useState, useEffect, useRef } from 'react';

export type Role = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: Role;
  content: string;
}

export type Persona = 'default' | 'gate_tutor' | 'strict_evaluator' | 'coding_assistant';

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('gate_chat_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [persona, setPersona] = useState<Persona>('gate_tutor');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    localStorage.setItem('gate_chat_history', JSON.stringify(messages));
  }, [messages]);

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  const stopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  };

  const sendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMessage: ChatMessage = { role: 'user', content };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsGenerating(true);
    setError(null);

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          persona,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch response');
      }

      if (!response.body) {
        throw new Error('ReadableStream not supported in this browser.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      
      setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

      let assistantMessage = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          if (buffer.length > 0) {
            const lines = buffer.split(/\\r?\\n/);
            for (const line of lines) {
              if (line.trim() === '') continue;
              if (line.startsWith('data: ')) {
                const dataStr = line.substring(6).trim();
                if (dataStr !== '[DONE]') {
                  try {
                    const data = JSON.parse(dataStr);
                    if (data.text) {
                      assistantMessage += data.text;
                      setMessages((prev) => {
                        const newMsgs = [...prev];
                        newMsgs[newMsgs.length - 1].content = assistantMessage;
                        return newMsgs;
                      });
                    } else if (data.error) {
                      setError(data.error);
                    }
                  } catch {
                    // Ignore
                  }
                }
              }
            }
          }
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        
        const lines = buffer.split(/\\r?\\n/);
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.trim() === '') continue;
          if (line.startsWith('data: ')) {
            const dataStr = line.substring(6).trim();
            if (dataStr === '[DONE]') continue;
            try {
              const data = JSON.parse(dataStr);
              if (data.text) {
                assistantMessage += data.text;
                setMessages((prev) => {
                  const newMsgs = [...prev];
                  newMsgs[newMsgs.length - 1].content = assistantMessage;
                  return newMsgs;
                });
              } else if (data.error) {
                setError(data.error);
              }
            } catch (e) {
              console.error("Error parsing JSON chunk:", dataStr, e);
            }
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        console.log('Generation aborted');
      } else {
        setError(err instanceof Error ? (err.message || 'An error occurred') : 'An error occurred');
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === 'assistant' && !last.content) {
          return prev.slice(0, -1);
        }
        return prev;
      });
    }
  };

  return {
    messages,
    sendMessage,
    isGenerating,
    stopGenerating,
    clearChat,
    persona,
    setPersona,
    error
  };
}
