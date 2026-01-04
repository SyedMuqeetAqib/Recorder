import { useCallback, useEffect, useRef, useState } from "react";

export type WSState = "idle" | "connecting" | "open" | "closed" | "error";

export function useWebSocket(wsUrl: string) {
  const wsRef = useRef<WebSocket | null>(null);

  const [state, setState] = useState<WSState>("idle");
  const [messages, setMessages] = useState<unknown[]>([]);
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(() => {
    if (wsRef.current) return;

    setState("connecting");

    const ws = new WebSocket(wsUrl);
    ws.binaryType = "arraybuffer";

    ws.onopen = () => setState("open");

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setMessages((prev) => [...prev, data]);
      } catch {
        // ignore non-json
      }
    };

    ws.onerror = () => {
      setState("error");
      setError("WebSocket error");
    };

    ws.onclose = () => {
      setState("closed");
      wsRef.current = null;
    };

    wsRef.current = ws;
  }, [wsUrl]);

  const sendBinary = useCallback((data: Blob) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(data);
    }
  }, []);

  const sendJson = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  useEffect(() => {
    return () => disconnect();
  }, [disconnect]);

  return {
    connect,
    disconnect,
    sendBinary,
    sendJson,
    messages,
    state,
    error,
  };
}
