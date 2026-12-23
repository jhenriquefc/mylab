import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  KeyRound,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import "./ProjectAssistant.css";
import { NexoRequestError, friendlyNexoError, readNexoJson, requestNexoReply } from "./nexoClient";

const WHATSAPP_NUMBER = "5511981795210";
const LOCAL_CORE_URL = (import.meta.env.VITE_NEXO_CORE_LOCAL_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const SILENT_AUDIO = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAAAAAA==";
const CORE_VOICE_INTRO = "Olá, eu sou o Nexo, a inteligência do Núcleo Digital. Posso conversar sobre ideias, apresentar nossos projetos e ajudar você a pensar em uma solução digital. Estou pronto. O que você quer explorar primeiro?";

const initialMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Me conte o que você gostaria de criar ou melhorar. Pode ser uma ideia para o trabalho, um projeto pessoal ou algo que ainda está tomando forma. Qual ideia vamos tirar do papel?",
  options: ["Um site ou landing page", "Um sistema", "Uma solução com IA"],
};

const coreIntroMessage = {
  id: "nexo-core-welcome",
  role: "assistant",
  content: CORE_VOICE_INTRO,
  options: ["Conhecer o Núcleo Digital", "Explorar uma ideia", "Ver o que o Nexo sabe fazer"],
};

function formatLatency(milliseconds) {
  if (!Number.isFinite(milliseconds)) return "";
  if (milliseconds < 1000) return `${Math.round(milliseconds)} ms`;
  return `${(milliseconds / 1000).toFixed(1).replace(".", ",")} s`;
}

function waitForSourceBuffer(sourceBuffer) {
  if (!sourceBuffer.updating) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const onUpdateEnd = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("Não foi possível preparar o áudio."));
    };
    const cleanup = () => {
      sourceBuffer.removeEventListener("updateend", onUpdateEnd);
      sourceBuffer.removeEventListener("error", onError);
    };
    sourceBuffer.addEventListener("updateend", onUpdateEnd, { once: true });
    sourceBuffer.addEventListener("error", onError, { once: true });
  });
}

function NexoBotAvatar({ small = false, large = false, active = false, state = "idle" }) {
  return (
    <span
      className={`nexo-bot nexo-bot--${state} ${small ? "nexo-bot--small" : ""} ${large ? "nexo-bot--large" : ""} ${active ? "is-active" : ""}`}
      aria-hidden="true"
    >
      <i className="nexo-antenna" />
      <span className="nexo-head"><span className="nexo-eyes"><b /><b /></span></span>
    </span>
  );
}

export default function ProjectAssistant({ openRequest = 0 }) {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    if (openRequest) setIsOpen(true);
  }, [openRequest]);
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [brief, setBrief] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [provider, setProvider] = useState("gemini");
  const [, setAssistantMode] = useState("gemini");
  const [providers, setProviders] = useState({ local: false, gemini: false });
  const [localLocked, setLocalLocked] = useState(false);
  const [accessToken, setAccessToken] = useState("");
  const [showAccessGate, setShowAccessGate] = useState(false);
  const [accessPassword, setAccessPassword] = useState("");
  const [accessError, setAccessError] = useState("");
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [voiceSupport, setVoiceSupport] = useState({ recognition: false, synthesis: false });
  const [voiceProvider, setVoiceProvider] = useState("browser");
  const [localCoreAvailable, setLocalCoreAvailable] = useState(false);
  const [voiceConversationActive, setVoiceConversationActive] = useState(false);
  const [voiceNeedsResume, setVoiceNeedsResume] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [preparingVoiceId, setPreparingVoiceId] = useState("");
  const [speakingId, setSpeakingId] = useState("");
  const [latency, setLatency] = useState({ chat: null, voice: null });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioRef = useRef(null);
  const audioCacheRef = useRef(new Map());
  const temporaryAudioUrlRef = useRef("");
  const pendingSpeechRef = useRef(null);
  const voiceRequestRef = useRef(null);
  const voiceConversationRef = useRef(false);
  const startListeningRef = useRef(null);
  const cancelListeningRef = useRef(false);
  const voiceCoreRef = useRef(null);
  const audioContextRef = useRef(null);
  const audioAnalyserRef = useRef(null);
  const audioSourceNodeRef = useRef(null);
  const audioFrequencyDataRef = useRef(null);
  const visualizerFrameRef = useRef(0);
  const chatRequestRef = useRef(null);
  const failedMessagesRef = useRef(null);
  const sendingRef = useRef(false);
  const speechQueueRef = useRef([]);
  const speechQueueActiveRef = useRef(false);
  const speechQueueVersionRef = useRef(0);
  const processSpeechQueueRef = useRef(null);
  const streamInProgressRef = useRef(false);
  const silenceFrameRef = useRef(0);
  const silenceContextRef = useRef(null);
  const voiceIntroPlayedRef = useRef(false);

  const stopVoiceVisualization = () => {
    if (visualizerFrameRef.current) cancelAnimationFrame(visualizerFrameRef.current);
    visualizerFrameRef.current = 0;
    voiceCoreRef.current?.style.setProperty("--voice-scale", "1");
    voiceCoreRef.current?.style.setProperty("--voice-energy", "0");
  };

  const startVoiceVisualization = () => {
    const analyser = audioAnalyserRef.current;
    const visual = voiceCoreRef.current;
    if (!analyser || !visual) return;

    if (!audioFrequencyDataRef.current || audioFrequencyDataRef.current.length !== analyser.frequencyBinCount) {
      audioFrequencyDataRef.current = new Uint8Array(analyser.frequencyBinCount);
    }

    const update = () => {
      analyser.getByteFrequencyData(audioFrequencyDataRef.current);
      const bins = audioFrequencyDataRef.current;
      const average = bins.reduce((total, value) => total + value, 0) / Math.max(bins.length, 1);
      const energy = Math.min(1, average / 112);
      visual.style.setProperty("--voice-scale", (1 + energy * 0.13).toFixed(3));
      visual.style.setProperty("--voice-energy", energy.toFixed(3));
      visualizerFrameRef.current = requestAnimationFrame(update);
    };

    stopVoiceVisualization();
    update();
  };

  const prepareAudioVisualization = async () => {
    const audio = audioRef.current;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!audio || !AudioContext) return;

    try {
      if (!audioContextRef.current) audioContextRef.current = new AudioContext();
      if (!audioSourceNodeRef.current) {
        const analyser = audioContextRef.current.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.78;
        const source = audioContextRef.current.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(audioContextRef.current.destination);
        audioSourceNodeRef.current = source;
        audioAnalyserRef.current = analyser;
      }
      if (audioContextRef.current.state === "suspended") await audioContextRef.current.resume();
    } catch {
      // The state animations remain available when Web Audio is restricted.
    }
  };

  const stopSilenceDetection = () => {
    if (silenceFrameRef.current) cancelAnimationFrame(silenceFrameRef.current);
    silenceFrameRef.current = 0;
    silenceContextRef.current?.close();
    silenceContextRef.current = null;
    voiceCoreRef.current?.style.setProperty("--voice-scale", "1");
  };

  const startSilenceDetection = (stream, recorder) => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    try {
      stopSilenceDetection();
      const context = new AudioContext();
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.72;
      context.createMediaStreamSource(stream).connect(analyser);
      silenceContextRef.current = context;

      const samples = new Uint8Array(analyser.fftSize);
      const startedAt = performance.now();
      let lastVoiceAt = startedAt;
      let heardVoice = false;

      const monitor = () => {
        if (recorder.state !== "recording") return;
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) {
          const normalized = (sample - 128) / 128;
          sum += normalized * normalized;
        }
        const level = Math.sqrt(sum / samples.length);
        const now = performance.now();
        const energy = Math.min(1, level / 0.12);
        voiceCoreRef.current?.style.setProperty("--voice-scale", (1 + energy * 0.1).toFixed(3));

        if (level > 0.025) {
          heardVoice = true;
          lastVoiceAt = now;
        }

        const silenceComplete = heardVoice && now - lastVoiceAt > 900;
        const noSpeechTimeout = !heardVoice && now - startedAt > 10000;
        if (silenceComplete || noSpeechTimeout) {
          recorder.stop();
          return;
        }
        silenceFrameRef.current = requestAnimationFrame(monitor);
      };

      monitor();
    } catch {
      stopSilenceDetection();
    }
  };

  useEffect(() => {
    const audioCache = audioCacheRef.current;
    const audio = new Audio();
    audio.preload = "auto";
    audio.playsInline = true;
    audioRef.current = audio;
    setAccessToken(window.sessionStorage.getItem("nexo_core_access") || "");
    setVoiceSupport({
      recognition: Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
      synthesis: "speechSynthesis" in window,
      localRecording: Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder),
    });

    return () => {
      recognitionRef.current?.abort();
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      }
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
      window.speechSynthesis?.cancel();
      voiceRequestRef.current?.abort();
      chatRequestRef.current?.abort();
      voiceConversationRef.current = false;
      audioRef.current?.pause();
      stopVoiceVisualization();
      stopSilenceDetection();
      audioContextRef.current?.close();
      if (temporaryAudioUrlRef.current) URL.revokeObjectURL(temporaryAudioUrlRef.current);
      audioCache.forEach((url) => URL.revokeObjectURL(url));
      audioCache.clear();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      window.speechSynthesis?.cancel();
      voiceRequestRef.current?.abort();
      voiceConversationRef.current = false;
      pendingSpeechRef.current = null;
      cancelListeningRef.current = true;
      setIsListening(false);
      setVoiceConversationActive(false);
      setVoiceNeedsResume(false);
      setPreparingVoiceId("");
      setSpeakingId("");
      setIsOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 220);

    const localController = new AbortController();
    let localTimer;
    const canReachLoopback = ["localhost", "127.0.0.1"].includes(window.location.hostname);

    if (canReachLoopback) {
      localTimer = window.setTimeout(() => localController.abort(), 1800);
      fetch(`${LOCAL_CORE_URL}/health`, { signal: localController.signal, cache: "no-store" })
        .then((response) => response.ok ? response.json() : Promise.reject(new Error("offline")))
        .then((data) => {
          if (!data?.ollama) return;
          setLocalCoreAvailable(true);
          setProviders((current) => ({ ...current, local: true }));
          setLocalLocked(true);
          setVoiceProvider("openjarvis");
        })
        .catch(() => setLocalCoreAvailable(false))
        .finally(() => window.clearTimeout(localTimer));
    }

    fetch("/api/chat")
      .then((response) => readNexoJson(response))
      .then((data) => {
        if (!data?.providers) return;
        setProviders((current) => ({ ...data.providers, local: current.local || data.providers.local }));
        setLocalLocked(Boolean(data.localLocked));
        setVoiceProvider((current) => current === "openjarvis" ? current : data.voiceProvider || "browser");
        setProvider((current) => data.providers[current] ? current : data.defaultProvider || "gemini");
      })
      .catch(() => setProviders((current) => ({ local: current.local, gemini: false })));

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
      if (localTimer) window.clearTimeout(localTimer);
      localController.abort();
    };
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, notice]);

  const conversationSummary = useMemo(() => {
    if (brief) return brief;

    return messages
      .filter((message) => message.role === "user")
      .map((message) => `- ${message.content}`)
      .join("\n");
  }, [brief, messages]);

  const whatsappUrl = useMemo(() => {
    const summary = conversationSummary || "Gostaria de conversar sobre uma ideia de projeto digital.";
    const text = [
      "Olá! Organizei uma ideia com o Nexo, assistente do Núcleo Digital:",
      "",
      summary,
      "",
      "Podemos conversar sobre os próximos passos?",
    ].join("\n");

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }, [conversationSummary]);

  const stopSpeaking = ({ clearQueue = true } = {}) => {
    if (clearQueue) {
      speechQueueRef.current = [];
      speechQueueActiveRef.current = false;
      speechQueueVersionRef.current += 1;
    }
    voiceRequestRef.current?.abort();
    voiceRequestRef.current = null;
    audioRef.current?.pause();
    if (audioRef.current) {
      audioRef.current.onplaying = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
    }
    if (temporaryAudioUrlRef.current) {
      URL.revokeObjectURL(temporaryAudioUrlRef.current);
      temporaryAudioUrlRef.current = "";
    }
    window.speechSynthesis?.cancel();
    stopVoiceVisualization();
    setPreparingVoiceId("");
    setSpeakingId("");
  };

  const primeAudioPlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    await prepareAudioVisualization();
    if (audio.dataset.nexoUnlocked === "true") return;

    const previousMuted = audio.muted;
    audio.muted = true;
    audio.src = SILENT_AUDIO;
    try {
      await audio.play();
      audio.pause();
      audio.currentTime = 0;
      audio.dataset.nexoUnlocked = "true";
    } finally {
      audio.muted = previousMuted;
    }
  };

  const endVoiceConversation = ({ clearPending = true } = {}) => {
    voiceConversationRef.current = false;
    streamInProgressRef.current = false;
    setVoiceConversationActive(false);
    setIsLoading(false);
    cancelListeningRef.current = true;
    chatRequestRef.current?.abort();
    chatRequestRef.current = null;
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;
    stopSilenceDetection();
    stopSpeaking();
    setIsListening(false);
    setInput("");
    if (clearPending) {
      pendingSpeechRef.current = null;
      setVoiceNeedsResume(false);
    }
  };

  const resumeVoiceConversation = () => {
    if (!voiceConversationRef.current) return;
    window.setTimeout(() => {
      if (voiceConversationRef.current) startListeningRef.current?.();
    }, 420);
  };

  const speakWithBrowser = (text, id, { resumeAfter = true, onComplete } = {}) => {
    if (!voiceSupport.synthesis) {
      onComplete?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const portugueseVoice = voices.find((voice) => voice.lang === "pt-BR")
      || voices.find((voice) => voice.lang?.startsWith("pt"));

    if (portugueseVoice) utterance.voice = portugueseVoice;
    utterance.lang = "pt-BR";
    utterance.rate = 0.98;
    utterance.pitch = 0.96;
    utterance.onstart = () => {
      setPreparingVoiceId("");
      setSpeakingId(id);
    };
    utterance.onend = () => {
      setSpeakingId("");
      if (resumeAfter) resumeVoiceConversation();
      onComplete?.();
    };
    utterance.onerror = () => {
      setSpeakingId("");
      if (resumeAfter) resumeVoiceConversation();
      onComplete?.();
    };
    window.speechSynthesis.speak(utterance);
  };

  const speakText = async (
    text,
    id,
    { replaceCurrent = true, resumeAfter = true, onComplete } = {},
  ) => {
    const localVoiceReady = voiceProvider === "openjarvis" && localCoreAvailable && accessToken;
    if ((!voiceSupport.synthesis && voiceProvider !== "elevenlabs" && !localVoiceReady) || !text) {
      onComplete?.();
      return;
    }

    let completed = false;
    const complete = () => {
      if (completed) return;
      completed = true;
      onComplete?.();
    };

    if (replaceCurrent && (speakingId === id || preparingVoiceId === id)) {
      stopSpeaking();
      complete();
      return;
    }

    if (replaceCurrent) stopSpeaking();

    if (voiceProvider !== "elevenlabs" && !localVoiceReady) {
      speakWithBrowser(text, id, { resumeAfter, onComplete: complete });
      return;
    }

    const voiceStartedAt = performance.now();
    const cacheKey = `${voiceProvider}:${id}`;
    const controller = new AbortController();
    voiceRequestRef.current = controller;

    const configureAudio = (audio, temporaryUrl = "") => {
      let playbackStarted = false;
      if (temporaryAudioUrlRef.current && temporaryAudioUrlRef.current !== temporaryUrl) {
        URL.revokeObjectURL(temporaryAudioUrlRef.current);
      }
      temporaryAudioUrlRef.current = temporaryUrl;
      audio.onplaying = () => {
        if (playbackStarted) return;
        playbackStarted = true;
        setPreparingVoiceId("");
        setSpeakingId(id);
        startVoiceVisualization();
        setLatency((current) => ({ ...current, voice: performance.now() - voiceStartedAt }));
      };
      audio.onended = () => {
        stopVoiceVisualization();
        if (temporaryUrl) {
          URL.revokeObjectURL(temporaryUrl);
          if (temporaryAudioUrlRef.current === temporaryUrl) temporaryAudioUrlRef.current = "";
        }
        setSpeakingId("");
        if (resumeAfter) resumeVoiceConversation();
        complete();
      };
      audio.onerror = () => {
        stopVoiceVisualization();
        if (temporaryUrl) {
          URL.revokeObjectURL(temporaryUrl);
          if (temporaryAudioUrlRef.current === temporaryUrl) temporaryAudioUrlRef.current = "";
        }
        setPreparingVoiceId("");
        setSpeakingId("");
        if (voiceConversationRef.current) {
          pendingSpeechRef.current = { text, id };
          voiceConversationRef.current = false;
          setVoiceConversationActive(false);
          setVoiceNeedsResume(true);
          setNotice("O áudio foi interrompido. Toque em continuar para retomar a conversa por voz.");
        }
        complete();
      };
    };

    try {
      setPreparingVoiceId(id);
      let audioUrl = audioCacheRef.current.get(cacheKey);

      if (audioUrl) {
        const audio = audioRef.current;
        audio.src = audioUrl;
        configureAudio(audio);
        await audio.play();
        return;
      }

      const response = await fetch(
          localVoiceReady ? `${LOCAL_CORE_URL}/v1/speech/synthesize` : "/api/voice",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(localVoiceReady ? { Authorization: `Bearer ${accessToken}` } : {}),
            },
            body: JSON.stringify({ text: text.slice(0, 700) }),
            signal: controller.signal,
          }
      );

      if (!response.ok) throw new Error("Voz externa indisponível.");

      const canStream = Boolean(
        response.body
        && window.MediaSource
        && window.MediaSource.isTypeSupported("audio/mpeg")
      );

      if (canStream) {
        const mediaSource = new MediaSource();
        const streamingUrl = URL.createObjectURL(mediaSource);
        const audio = audioRef.current;
        audio.src = streamingUrl;
        configureAudio(audio, streamingUrl);
        audio.load();

        await new Promise((resolve, reject) => {
          mediaSource.addEventListener("sourceopen", resolve, { once: true });
          mediaSource.addEventListener("error", () => reject(new Error("Fluxo de áudio indisponível.")), { once: true });
        });

        const sourceBuffer = mediaSource.addSourceBuffer("audio/mpeg");
        const reader = response.body.getReader();
        const chunks = [];
        let playbackPromise = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (controller.signal.aborted) throw new DOMException("Aborted", "AbortError");

          chunks.push(value.slice());
          await waitForSourceBuffer(sourceBuffer);
          sourceBuffer.appendBuffer(value);
          await waitForSourceBuffer(sourceBuffer);

          if (!playbackPromise) playbackPromise = audio.play();
        }

        await waitForSourceBuffer(sourceBuffer);
        if (mediaSource.readyState === "open") mediaSource.endOfStream();
        if (playbackPromise) await playbackPromise;

        audioUrl = URL.createObjectURL(new Blob(chunks, { type: "audio/mpeg" }));
        audioCacheRef.current.set(cacheKey, audioUrl);
        return;
      }

      audioUrl = URL.createObjectURL(await response.blob());
      audioCacheRef.current.set(cacheKey, audioUrl);
      const audio = audioRef.current;
      audio.src = audioUrl;
      configureAudio(audio);
      await audio.play();
    } catch (voiceError) {
      if (voiceError?.name === "AbortError") {
        complete();
        return;
      }
      setPreparingVoiceId("");
      setSpeakingId("");
      if (voiceError?.name === "NotAllowedError") {
        if (audioRef.current) audioRef.current.dataset.nexoUnlocked = "false";
        pendingSpeechRef.current = { text, id };
        voiceConversationRef.current = false;
        setVoiceConversationActive(false);
        setVoiceNeedsResume(true);
        setNotice("O navegador pausou o áudio. Toque em continuar para retomar a conversa por voz.");
        complete();
        return;
      }
      if (voiceSupport.synthesis) {
        setNotice("A voz principal não respondeu agora. O Nexo usou a voz disponível no navegador.");
        speakWithBrowser(text, id, { resumeAfter, onComplete: complete });
      } else {
        complete();
      }
    } finally {
      if (voiceRequestRef.current === controller) voiceRequestRef.current = null;
    }
  };

  const handleSpeakMessage = async (text, id) => {
    if (speakingId === id || preparingVoiceId === id) {
      stopSpeaking();
      return;
    }

    try {
      await primeAudioPlayback();
      speakText(text, id);
    } catch {
      setError("Não consegui liberar o áudio. Verifique a permissão de som do navegador.");
    }
  };

  const processSpeechQueue = () => {
    if (speechQueueActiveRef.current) return;
    const next = speechQueueRef.current.shift();
    if (!next) {
      if (!streamInProgressRef.current && voiceConversationRef.current) resumeVoiceConversation();
      return;
    }

    speechQueueActiveRef.current = true;
    const queueVersion = speechQueueVersionRef.current;
    speakText(next.text, next.id, {
      replaceCurrent: false,
      resumeAfter: false,
      onComplete: () => {
        if (queueVersion !== speechQueueVersionRef.current) return;
        speechQueueActiveRef.current = false;
        processSpeechQueueRef.current?.();
      },
    });
  };
  processSpeechQueueRef.current = processSpeechQueue;

  const enqueueSpeech = (text, id) => {
    if (!text?.trim() || !voiceConversationRef.current) return;
    speechQueueRef.current.push({ text: text.trim(), id });
    processSpeechQueueRef.current?.();
  };

  const streamLocalVoiceReply = async (nextMessages, chatStartedAt) => {
    const useLocalCore = localCoreAvailable;
    const responseId = `assistant-stream-${Date.now()}`;
    const controller = new AbortController();
    chatRequestRef.current = controller;
    streamInProgressRef.current = true;
    let receivedFirstDelta = false;
    let receivedCompletion = false;
    let eventBuffer = "";
    let sentenceIndex = 0;

    setMessages((current) => [
      ...current,
      { id: responseId, role: "assistant", content: "", options: [], ready: false },
    ]);

    try {
      const messagesPayload = nextMessages
        .filter((message) => message.id !== "welcome")
        .map(({ role, content: messageContent }) => ({ role, content: messageContent }));
      const response = await fetch(
        useLocalCore ? `${LOCAL_CORE_URL}/v1/chat/stream` : "/api/nexo-stream",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(useLocalCore ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({
            messages: messagesPayload,
            voiceConversation: true,
            ...(!useLocalCore ? { accessToken } : {}),
          }),
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(28_000)]),
        },
      );

      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({}));
        if ([401, 403].includes(response.status)) {
          window.sessionStorage.removeItem("nexo_core_access");
          setAccessToken("");
          setShowAccessGate(true);
        }
        throw new Error(data.error || "O fluxo de voz do Nexo não iniciou.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        eventBuffer += decoder.decode(value, { stream: true });
        const lines = eventBuffer.split("\n");
        eventBuffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const packet = JSON.parse(line);
          if (packet.event === "delta" && packet.text) {
            if (!receivedFirstDelta) {
              receivedFirstDelta = true;
              setLatency((current) => ({ ...current, chat: performance.now() - chatStartedAt }));
            }
            setMessages((current) => current.map((message) => (
              message.id === responseId
                ? { ...message, content: `${message.content}${packet.text}` }
                : message
            )));
          } else if (packet.event === "sentence" && packet.text) {
            sentenceIndex += 1;
            enqueueSpeech(packet.text, `${responseId}-sentence-${sentenceIndex}`);
          } else if (packet.event === "done") {
            receivedCompletion = true;
            setAssistantMode(packet.mode || "local");
            if (packet.reply) {
              setMessages((current) => current.map((message) => (
                message.id === responseId ? { ...message, content: packet.reply } : message
              )));
            }
          } else if (packet.event === "error") {
            throw new Error(packet.message || "O fluxo de voz foi interrompido.");
          }
        }
      }
      if (!receivedCompletion || !receivedFirstDelta) {
        throw new NexoRequestError("A resposta por voz foi interrompida. Tente novamente.");
      }
    } finally {
      if (chatRequestRef.current === controller) chatRequestRef.current = null;
      streamInProgressRef.current = false;
      processSpeechQueueRef.current?.();
    }
  };

  const sendMessage = async (suggestedText, { retry = false } = {}) => {
    const content = (suggestedText ?? input).trim();
    if ((!content && !retry) || isLoading || sendingRef.current) return;
    if (retry && !failedMessagesRef.current) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: content.slice(0, 700),
    };
    const nextMessages = retry ? failedMessagesRef.current : [...messages, userMessage];
    sendingRef.current = true;
    failedMessagesRef.current = nextMessages;

    setMessages(nextMessages);
    setInput("");
    setError("");
    setNotice("");
    setIsLoading(true);
    const chatStartedAt = performance.now();

    try {
      if (voiceConversationRef.current && provider === "local") {
        await streamLocalVoiceReply(nextMessages, chatStartedAt);
        failedMessagesRef.current = null;
        return;
      }

      const useLocalCore = provider === "local" && localCoreAvailable;
      const controller = new AbortController();
      chatRequestRef.current = controller;
      const data = await requestNexoReply(useLocalCore ? `${LOCAL_CORE_URL}/v1/chat` : "/api/chat", {
          ...(!useLocalCore ? {
            provider,
            accessToken: provider === "local" ? accessToken : undefined,
          } : {}),
          voiceConversation: voiceConversationRef.current,
          messages: nextMessages
            .filter((message) => message.id !== "welcome")
            .map(({ role, content: messageContent }) => ({ role, content: messageContent })),
        }, {
          headers: useLocalCore ? { Authorization: `Bearer ${accessToken}` } : {},
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(25_000)]),
      });

      setLatency((current) => ({ ...current, chat: performance.now() - chatStartedAt }));
      failedMessagesRef.current = null;

      const responseId = `assistant-${Date.now()}`;
      setMessages((current) => [
        ...current,
        {
          id: responseId,
          role: "assistant",
          content: data.reply,
          options: data.options,
          ready: data.ready,
        },
      ]);

      if (data.brief) setBrief(data.brief);
      if (data.mode) setAssistantMode(data.mode);
      if (data.notice) setNotice(data.notice);
      if (voiceConversationRef.current) speakText(data.reply, responseId);
    } catch (requestError) {
      if ([401, 403].includes(requestError.status) && provider === "local") {
        window.sessionStorage.removeItem("nexo_core_access");
        setAccessToken("");
        setShowAccessGate(true);
      }
      if (requestError?.name !== "AbortError") setError(friendlyNexoError(requestError));
    } finally {
      sendingRef.current = false;
      chatRequestRef.current = null;
      setIsLoading(false);
      window.setTimeout(() => processSpeechQueueRef.current?.(), 0);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  const selectProvider = (value) => {
    if (value === provider) return;
    endVoiceConversation();

    if (value === "local" && localLocked && !accessToken) {
      setAccessError("");
      setAccessPassword("");
      setShowAccessGate(true);
      return;
    }

    setProvider(value);
    setAssistantMode(value);
    setNotice("");

    if (value === "local" && messages[0]?.id !== coreIntroMessage.id) {
      voiceIntroPlayedRef.current = false;
      setMessages([coreIntroMessage]);
      setBrief("");
    }
  };

  const unlockNexoCore = async (event) => {
    event.preventDefault();
    if (!accessPassword.trim() || isUnlocking) return;

    setIsUnlocking(true);
    setAccessError("");

    try {
      const response = await fetch(localCoreAvailable ? `${LOCAL_CORE_URL}/v1/auth` : "/api/nexo-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: accessPassword }),
      });
      const data = await readNexoJson(response, "Não foi possível liberar o acesso agora. Tente novamente.");

      window.sessionStorage.setItem("nexo_core_access", data.token);
      setAccessToken(data.token);
      setProvider("local");
      setAssistantMode("local");
      setMessages([{ ...coreIntroMessage, content: data.intro || coreIntroMessage.content }]);
      voiceIntroPlayedRef.current = false;
      setBrief("");
      setNotice("");
      setAccessPassword("");
      setShowAccessGate(false);
      setVoiceNeedsResume(false);
    } catch (unlockError) {
      setAccessError(friendlyNexoError(unlockError));
    } finally {
      setIsUnlocking(false);
    }
  };

  const toggleListening = async () => {
    if (isLoading) return;

    const useLocalTranscription = provider === "local"
      && localCoreAvailable
      && accessToken
      && voiceSupport.localRecording;

    if (useLocalTranscription) {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
        return;
      }

      try {
        cancelListeningRef.current = false;
        setError("");
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        const recorder = new MediaRecorder(stream);
        mediaStreamRef.current = stream;
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunks.push(event.data);
        };
        recorder.onerror = () => {
          stopSilenceDetection();
          setError("Não consegui gravar sua voz. Verifique a permissão do microfone.");
          setIsListening(false);
        };
        recorder.onstop = async () => {
          stopSilenceDetection();
          setIsListening(false);
          mediaRecorderRef.current = null;
          stream.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
          if (cancelListeningRef.current) {
            cancelListeningRef.current = false;
            return;
          }
          if (!chunks.length) return;

          setIsLoading(true);
          try {
            const type = recorder.mimeType || "audio/webm";
            const audio = new Blob(chunks, { type });
            const form = new FormData();
            form.append("audio", audio, type.includes("ogg") ? "nexo.ogg" : "nexo.webm");
            const response = await fetch(`${LOCAL_CORE_URL}/v1/speech/transcribe`, {
              method: "POST",
              headers: { Authorization: `Bearer ${accessToken}` },
              body: form,
            });
            const data = await readNexoJson(response, "Não consegui transcrever o áudio. Tente novamente.");
            setInput(data.text || "");
            setIsLoading(false);
            if (data.text?.trim()) sendMessage(data.text);
          } catch (transcriptionError) {
            setError(friendlyNexoError(transcriptionError));
            setIsLoading(false);
          }
        };

        recorder.start();
        startSilenceDetection(stream, recorder);
        setIsListening(true);
      } catch {
        setError("Não consegui acessar o microfone. Verifique a permissão do navegador.");
        setIsListening(false);
      }
      return;
    }

    if (!voiceSupport.recognition) return;

    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    let finalTranscript = "";
    let latestTranscript = "";

    recognition.lang = "pt-BR";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    cancelListeningRef.current = false;
    recognition.onstart = () => {
      setError("");
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interimTranscript = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const transcript = event.results[index][0].transcript;
        if (event.results[index].isFinal) finalTranscript += transcript;
        else interimTranscript += transcript;
      }
      latestTranscript = `${finalTranscript} ${interimTranscript}`.trim();
      setInput(latestTranscript);
    };

    recognition.onerror = (event) => {
      const expectedSilence = event.error === "no-speech" && voiceConversationRef.current;
      if (event.error !== "aborted" && !expectedSilence) {
        setError("Não consegui captar sua voz. Verifique a permissão do microfone e tente novamente.");
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      if (cancelListeningRef.current) {
        cancelListeningRef.current = false;
        return;
      }
      const spokenText = (finalTranscript || latestTranscript).trim();
      if (spokenText) sendMessage(spokenText);
      else resumeVoiceConversation();
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  useEffect(() => {
    startListeningRef.current = toggleListening;
  });

  const toggleVoiceConversation = async () => {
    if (voiceConversationRef.current) {
      if (!isListening && (speakingId || preparingVoiceId || isLoading)) {
        chatRequestRef.current?.abort();
        chatRequestRef.current = null;
        streamInProgressRef.current = false;
        stopSpeaking();
        setIsLoading(false);
        setNotice("");
        window.setTimeout(() => startListeningRef.current?.(), 120);
        return;
      }
      endVoiceConversation();
      return;
    }

    if (!canListen || isLoading) return;

    try {
      await primeAudioPlayback();
    } catch {
      setError("Não consegui liberar o áudio. Verifique a permissão de som do navegador.");
      return;
    }

    voiceConversationRef.current = true;
    setVoiceConversationActive(true);
    setVoiceNeedsResume(false);
    setNotice("");

    const pendingSpeech = pendingSpeechRef.current;
    pendingSpeechRef.current = null;
    if (pendingSpeech) {
      speakText(pendingSpeech.text, pendingSpeech.id);
    } else if (provider === "local" && !voiceIntroPlayedRef.current) {
      voiceIntroPlayedRef.current = true;
      enqueueSpeech(CORE_VOICE_INTRO, "nexo-core-voice-intro");
    } else {
      window.setTimeout(() => startListeningRef.current?.(), 0);
    }
  };

  const closeAssistant = () => {
    endVoiceConversation();
    setIsOpen(false);
  };

  const toggleAssistant = () => {
    if (isOpen) closeAssistant();
    else setIsOpen(true);
  };

  const canSpeak = voiceSupport.synthesis || voiceProvider === "elevenlabs" || (voiceProvider === "openjarvis" && Boolean(accessToken));
  const canListen = voiceSupport.recognition || (voiceSupport.localRecording && localCoreAvailable && Boolean(accessToken));
  const agentState = isListening
    ? "listening"
    : speakingId
      ? "speaking"
      : isLoading || preparingVoiceId
        ? "thinking"
        : "idle";
  const voiceStatus = isListening
    ? "Ouvindo você"
    : preparingVoiceId
      ? "Preparando a voz"
      : isLoading
      ? "Preparando resposta"
      : speakingId
        ? "Nexo está falando"
        : voiceNeedsResume
          ? "Continuar conversa por voz"
        : voiceConversationActive
          ? "Pode falar"
        : provider === "local" && localCoreAvailable
          ? "Iniciar conversa por voz"
          : "Iniciar conversa por voz";
  const voiceButtonLabel = voiceConversationActive
    ? "Encerrar conversa por voz"
    : voiceNeedsResume
      ? "Continuar conversa por voz"
      : "Iniciar conversa por voz";

  return (
    <div className={`project-assistant ${isOpen ? "project-assistant--open" : ""}`}>
      {isOpen && (
        <section
          className="assistant-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Nexo, assistente de projetos"
        >
          <header className="assistant-header">
            <div className="assistant-identity">
              <NexoBotAvatar active={agentState !== "idle"} state={agentState} />
              <div>
                <strong>{provider === "local" ? "Nexo Core" : "Nexo"}</strong>
                <span role="status"><i /> {voiceConversationActive || voiceNeedsResume ? voiceStatus : isLoading ? "Pensando na sua ideia" : provider === "local" ? "Sessão privada" : "Assistente do Núcleo Digital"}</span>
              </div>
            </div>
            <div className="assistant-header-actions">
              <select
                className="assistant-provider-select"
                value={provider === "local" ? "local" : "nexo"}
                onChange={(event) => selectProvider(event.target.value === "nexo" ? "gemini" : "local")}
                aria-label="Escolher experiência do Nexo"
              >
                <option value="nexo">Nexo</option>
                <option value="local" disabled={!providers.local}>Nexo Core</option>
              </select>
              <button className="assistant-icon-button" type="button" onClick={closeAssistant} aria-label="Fechar Nexo">
                <X size={19} />
              </button>
            </div>
          </header>

          {showAccessGate && (
            <div className="assistant-access-gate" role="dialog" aria-modal="true" aria-label="Desbloquear Nexo Core">
              <div className="assistant-access-heading">
                <span><KeyRound size={18} /></span>
                <div>
                  <strong>Nexo Core</strong>
                  <small>Acesso protegido</small>
                </div>
              </div>
              <p>Digite a chave para iniciar uma sessão privada neste navegador.</p>
              <form onSubmit={unlockNexoCore}>
                <input
                  type="password"
                  value={accessPassword}
                  onChange={(event) => setAccessPassword(event.target.value)}
                  placeholder="Chave de acesso"
                  autoComplete="current-password"
                  autoFocus
                  aria-label="Chave de acesso ao Nexo Core"
                />
                <button type="submit" disabled={!accessPassword.trim() || isUnlocking}>
                  {isUnlocking ? "Validando..." : "Desbloquear"}
                </button>
              </form>
              {accessError && <span className="assistant-access-error">{accessError}</span>}
              <button className="assistant-access-cancel" type="button" onClick={() => setShowAccessGate(false)}>
                Voltar ao Nexo
              </button>
            </div>
          )}

          <div className="assistant-messages" aria-live="polite">
            {messages.length === 1 && messages[0].id === "welcome" && (
              <div className="assistant-welcome">
                <div className="assistant-mascot-stage"><NexoBotAvatar large state={agentState} active={agentState !== "idle"} /></div>
                <strong>Vamos criar algo?</strong>
                <p>Me conte sua ideia. Eu ajudo você a encontrar o próximo passo.</p>
              </div>
            )}
            {messages.map((message) => {
              const isWelcome = messages.length === 1 && message.id === "welcome";
              return (
              <div key={message.id} className={`assistant-message-row assistant-message-row--${message.role}${isWelcome ? " assistant-message-row--welcome" : ""}`}>
                {message.role === "assistant" && !isWelcome && <NexoBotAvatar small state="idle" />}
                <div className="assistant-message-content">
                  {!isWelcome && <div className="assistant-message">{message.content}</div>}
                  {!isWelcome && message.role === "assistant" && canSpeak && (
                    <button
                      type="button"
                      className={`assistant-speak-message ${speakingId === message.id || preparingVoiceId === message.id ? "is-active" : ""}`}
                      onClick={() => handleSpeakMessage(message.content, message.id)}
                      aria-label={speakingId === message.id || preparingVoiceId === message.id ? "Parar leitura" : "Ouvir resposta"}
                    >
                      {speakingId === message.id || preparingVoiceId === message.id ? <VolumeX size={13} /> : <Volume2 size={13} />}
                      <span>{speakingId === message.id || preparingVoiceId === message.id ? "Parar leitura" : "Ouvir resposta"}</span>
                    </button>
                  )}
                  {!voiceConversationActive && message.options?.length > 0 && message.id === messages.at(-1)?.id && !isLoading && (
                    <div className="assistant-options">
                      {message.options.map((option) => (
                        <button key={option} type="button" onClick={() => sendMessage(option)}>
                          {option}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              );
            })}

            {isLoading && (
              <div className="assistant-message-row assistant-message-row--assistant">
                <div className="assistant-typing" aria-label="Nexo está pensando">
                  <span /> <span /> <span />
                </div>
              </div>
            )}

            {notice && <div className="assistant-notice">{notice}</div>}

            {error && (
              <div className="assistant-error">
                <span>{error}</span>
                <button type="button" onClick={() => sendMessage(undefined, { retry: true })}>Tentar novamente</button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="assistant-actions">
            {(brief || messages.at(-1)?.ready) && (
              <a className="assistant-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer">
                Continuar no WhatsApp <ArrowUpRight size={17} />
              </a>
            )}

            <form className="assistant-form" onSubmit={handleSubmit}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    handleSubmit(event);
                  }
                }}
                maxLength={700}
                rows={1}
                placeholder={isListening ? "Ouvindo..." : "Conte um pouco sobre a ideia..."}
                aria-label="Mensagem para o Nexo"
              />
              <button
                ref={voiceCoreRef}
                className={`assistant-mic-button assistant-mic-button--${agentState} ${voiceConversationActive ? "is-active" : ""}`}
                type="button"
                onClick={() => voiceConversationActive ? endVoiceConversation() : toggleVoiceConversation()}
                disabled={(!canListen || isLoading) && !voiceConversationActive}
                aria-label={voiceButtonLabel}
                aria-pressed={voiceConversationActive}
                title={canListen
                  ? `${voiceButtonLabel}${latency.chat ? ` · última resposta em ${formatLatency(latency.chat)}` : ""}`
                  : "Conversa por voz indisponível neste navegador"}
              >
                {voiceConversationActive ? <MicOff size={19} /> : <Mic size={19} />}
              </button>
              <button className="assistant-send-button" type="submit" disabled={!input.trim() || isLoading} aria-label="Enviar mensagem">
                <Send size={18} />
              </button>
            </form>
          </div>
        </section>
      )}

      <button
        className="assistant-launcher"
        type="button"
        onClick={toggleAssistant}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Fechar Nexo" : "Conversar com o Nexo"}
      >
        <NexoBotAvatar large state={agentState} active={agentState !== "idle"} />
        <span className="assistant-launch-copy"><strong>Nexo</strong><small>Seu parceiro de ideias</small></span>
        {isOpen ? <X size={15} /> : <ArrowUpRight size={15} />}
      </button>
    </div>
  );
}
