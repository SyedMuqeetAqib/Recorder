import { useCallback, useRef, useState } from "react";

type UseMediaRecorderOptions = {
  mimeType?: string;
  timeslice?: number;
  onChunk?: (chunk: Blob) => void;
};

export function useMediaRecorder({
  mimeType = "audio/webm;codecs=opus",
  timeslice = 250,
  onChunk,
}: UseMediaRecorderOptions = {}) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(async () => {
    try {
      if (isRecording) return;

      setError(null);
      setAudioBlob(null);

      // Reset chunks synchronously
      chunksRef.current = [];

      // Cleanup previous URL
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const finalMimeType = MediaRecorder.isTypeSupported(mimeType)
        ? mimeType
        : undefined;

      const recorder = new MediaRecorder(stream, {
        mimeType: finalMimeType,
      });

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
          onChunk?.(event.data);
        }
      };

      recorder.onstart = () => {
        setIsRecording(true);
      };

      recorder.onstop = () => {
        if (!chunksRef.current.length) return;

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType,
        });

        const url = URL.createObjectURL(blob);

        setAudioBlob(blob);
        setAudioUrl(url);
        setIsRecording(false);
      };

      recorder.onerror = () => {
        setError("MediaRecorder error");
      };

      recorder.start(timeslice);

      recorderRef.current = recorder;
      streamRef.current = stream;
    } catch (err: unknown) {
      setError((err as Error).message || "Failed to start recording");
    }
  }, [isRecording, mimeType, timeslice, onChunk, audioUrl]);

  const stop = useCallback(() => {
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());

    recorderRef.current = null;
    streamRef.current = null;
  }, []);

  const clear = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    chunksRef.current = [];
    setAudioBlob(null);
    setAudioUrl(null);
  }, [audioUrl]);

  return {
    start,
    stop,
    clear,
    isRecording,
    audioBlob,
    audioUrl,
    error,
  };
}
