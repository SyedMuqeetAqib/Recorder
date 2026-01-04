import { useCallback } from "react";
import { useMediaRecorder } from "./useMediaRecorder";
import { useWebSocket } from "./useWebsocket";

type Options = {
  wsUrl: string;
};

export function useAudioStreaming({ wsUrl }: Options) {
  const ws = useWebSocket(wsUrl);

  const recorder = useMediaRecorder({
    onChunk: (chunk) => {
      ws.sendBinary(chunk);
    },
  });

  const start = useCallback(async () => {
    ws.connect();
    ws.sendJson({ type: "start" });
    await recorder.start();
  }, [ws, recorder]);

  const stop = useCallback(() => {
    recorder.stop();
    ws.sendJson({ type: "stop" });
    ws.disconnect();
  }, [ws, recorder]);

  return {
    start,
    stop,
    isRecording: recorder.isRecording,
    serverMessages: ws.messages,
    connectionState: ws.state,
    error: recorder.error || ws.error,
    audioBlob: recorder.audioBlob,
    audioUrl: recorder.audioUrl,
  };
}
