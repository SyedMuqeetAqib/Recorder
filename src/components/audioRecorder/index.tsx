import { useAudioStreaming } from "../../hook/useAudioStreaming";

export const AudioRecorder = () => {
  const {
    start,
    stop,
    isRecording,
    serverMessages,
    connectionState,
    audioUrl,
  } = useAudioStreaming({
    wsUrl: "ws://localhost:3001",
  });
  console.log("🚀 ~ AudioRecorder ~ serverMessages:", serverMessages);

  return (
    <div>
      <p>Status: {connectionState}</p>

      <button onClick={start} disabled={isRecording}>
        Start
      </button>

      <button onClick={stop} disabled={!isRecording}>
        Stop
      </button>
      {audioUrl && <audio controls src={audioUrl} />}

      <pre>
        {serverMessages.map((m, i) => (
          <div key={i}>{JSON.stringify(m)}</div>
        ))}
      </pre>
    </div>
  );
};
