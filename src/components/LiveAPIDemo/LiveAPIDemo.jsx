import { useEffect, useRef, useState } from "react";
import { GeminiLiveAPI, MultimodalLiveResponseType } from "../../utils/gemini-api";
import {
  AudioPlayer,
  AudioStreamer,
  ScreenCapture,
  VideoStreamer,
} from "../../utils/media-utils";
import { AddCSSStyleTool, ShowAlertTool } from "../../utils/tools";

import { STORAGE_KEY } from "./constants";
import {
  buildEnglishSystemInstructions,
  createDefaultProfile,
  getModeLabel,
  loadProfiles,
} from "./profile-utils";
import HomeView from "./views/HomeView";
import SettingsView from "./views/SettingsView";
import ChatView from "./views/ChatView";

import "./styles/base.css";
import "./styles/home.css";
import "./styles/settings.css";
import "./styles/chat.css";
import "./styles/media.css";

const FONT_SIZE_STEPS = [
  "0.80rem",
  "0.98rem",
  "1.08rem",
  "1.20rem",
  "1.50rem",
];
const FONT_SIZE_LABELS = ["1단계", "2단계", "3단계", "4단계", "5단계"];
const FONT_FAMILY_OPTIONS = [
  {
    label: "Space Grotesk",
    value: "\"Space Grotesk\", \"Trebuchet MS\", sans-serif",
  },
  {
    label: "Noto Sans KR",
    value: "\"Noto Sans KR\", \"Malgun Gothic\", sans-serif",
  },
  {
    label: "Nanum Gothic",
    value: "\"Nanum Gothic\", sans-serif",
  },
  {
    label: "Serif",
    value: "Georgia, \"Times New Roman\", serif",
  },
  {
    label: "Monospace",
    value: "\"Courier New\", monospace",
  },
];
const DEFAULT_DISPLAY_SETTINGS = {
  backgroundColor: "#f6f2e9",
  assistantBubbleColor: "#ffffff",
  userBubbleColor: "#0f766e",
  fontSizeLevel: 3,
  fontFamily: "\"Space Grotesk\", \"Trebuchet MS\", sans-serif",
};

const LiveAPIDemo = () => {
  const [view, setView] = useState("home");
  const [activeModeId, setActiveModeId] = useState(null);
  const [mediaOpen, setMediaOpen] = useState(false);

  // Connection State
  const [connected, setConnected] = useState(false);
  const [debugInfo, setDebugInfo] = useState("Ready to connect...");
  const [setupJson, setSetupJson] = useState(null);

  // Profiles
  const [profiles, setProfiles] = useState(() => loadProfiles());

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  }, [profiles]);

  const activeProfile =
    activeModeId && profiles[activeModeId]
      ? profiles[activeModeId]
      : activeModeId
        ? createDefaultProfile(activeModeId)
        : null;
  const activeConfig = activeProfile ? activeProfile.config : null;
  const activeMedia = activeProfile ? activeProfile.media : null;
  const activeModeSettings = activeProfile ? activeProfile.modeSettings : null;
  const isCameraMode = activeModeId === "camera";
  const [displaySettings, setDisplaySettings] = useState(
    DEFAULT_DISPLAY_SETTINGS
  );

  // Media State
  const [audioStreaming, setAudioStreaming] = useState(false);
  const [videoStreaming, setVideoStreaming] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [audioInputDevices, setAudioInputDevices] = useState([]);
  const [videoInputDevices, setVideoInputDevices] = useState([]);

  // Chat State
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");

  // Refs
  const clientRef = useRef(null);
  const audioStreamerRef = useRef(null);
  const videoStreamerRef = useRef(null);
  const screenCaptureRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const videoPreviewRef = useRef(null);
  const videoStreamRef = useRef(null);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    const getDevices = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        setAudioInputDevices(
          devices.filter((device) => device.kind === "audioinput")
        );
        setVideoInputDevices(
          devices.filter((device) => device.kind === "videoinput")
        );
      } catch (error) {
        console.error("Error enumerating devices:", error);
      }
    };
    getDevices();
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  useEffect(() => {
    if (videoPreviewRef.current && videoStreamRef.current) {
      if (videoPreviewRef.current.srcObject !== videoStreamRef.current) {
        videoPreviewRef.current.srcObject = videoStreamRef.current;
      }
    }
  }, [activeModeId, mediaOpen, screenSharing, videoStreaming]);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  const updateActiveConfig = (key, value) => {
    if (!activeModeId) return;
    setProfiles((prev) => {
      const current = prev[activeModeId] || createDefaultProfile(activeModeId);
      return {
        ...prev,
        [activeModeId]: {
          ...current,
          config: { ...current.config, [key]: value },
        },
      };
    });
  };

  const updateActiveMedia = (key, value) => {
    if (!activeModeId) return;
    setProfiles((prev) => {
      const current = prev[activeModeId] || createDefaultProfile(activeModeId);
      return {
        ...prev,
        [activeModeId]: {
          ...current,
          media: { ...current.media, [key]: value },
        },
      };
    });
  };

  const updateActiveModeSettings = (updates) => {
    if (!activeModeId) return;
    setProfiles((prev) => {
      const current = prev[activeModeId] || createDefaultProfile(activeModeId);
      const nextModeSettings = {
        ...current.modeSettings,
        ...updates,
      };
      let nextConfig = current.config;
      if (activeModeId === "english") {
        nextConfig = {
          ...nextConfig,
          systemInstructions: buildEnglishSystemInstructions(nextModeSettings),
        };
      }
      return {
        ...prev,
        [activeModeId]: {
          ...current,
          config: nextConfig,
          modeSettings: nextModeSettings,
        },
      };
    });
  };

  const toggleGoal = (goalId) => {
    if (!activeModeSettings) return;
    const currentGoals = activeModeSettings.goals || [];
    const nextGoals = currentGoals.includes(goalId)
      ? currentGoals.filter((goal) => goal !== goalId)
      : [...currentGoals, goalId];
    updateActiveModeSettings({ goals: nextGoals });
  };

  const updateDisplaySetting = (key, value) => {
    setDisplaySettings((prev) => ({ ...prev, [key]: value }));
  };

  const addMessage = (text, type, mode = "add", isFinished = false) => {
    setChatMessages((prev) => {
      if (
        mode !== "add" &&
        prev.length > 0 &&
        prev[prev.length - 1].type === type &&
        !prev[prev.length - 1].isFinished
      ) {
        const newMessages = [...prev];
        const target = { ...newMessages[newMessages.length - 1] };
        newMessages[newMessages.length - 1] = target;

        if (mode === "append") {
          target.text += text;
        } else if (mode === "replace") {
          if (text && text.trim().length > 0) {
            target.text = text;
          }
        }

        if (isFinished) {
          target.isFinished = true;
        }
        return newMessages;
      }

      if ((!text || text.trim().length === 0) && !isFinished) return prev;

      return [...prev, { text: text || "", type, isFinished }];
    });
  };

  const handleMessage = (message) => {
    setDebugInfo(`Message: ${message.type}`);

    switch (message.type) {
      case MultimodalLiveResponseType.TEXT:
        addMessage(message.data, "assistant");
        break;
      case MultimodalLiveResponseType.AUDIO:
        if (audioPlayerRef.current) {
          audioPlayerRef.current.play(message.data);
        }
        break;
      case MultimodalLiveResponseType.INPUT_TRANSCRIPTION:
        addMessage(
          message.data.text,
          "user-transcript",
          "append",
          message.data.finished
        );
        break;
      case MultimodalLiveResponseType.OUTPUT_TRANSCRIPTION:
        addMessage(
          message.data.text,
          "assistant",
          "append",
          message.data.finished
        );
        break;
      case MultimodalLiveResponseType.SETUP_COMPLETE:
        addMessage("Ready!", "system");
        if (clientRef.current && clientRef.current.lastSetupMessage) {
          setSetupJson(clientRef.current.lastSetupMessage);
        }
        break;
      case MultimodalLiveResponseType.TOOL_CALL: {
        const functionCalls = message.data.functionCalls;
        functionCalls.forEach((functionCall) => {
          const { name, args } = functionCall;
          console.log(
            `Calling function ${name} with parameters: ${JSON.stringify(args)}`
          );
          clientRef.current.callFunction(name, args);
        });
        break;
      }
      case MultimodalLiveResponseType.TURN_COMPLETE:
        setDebugInfo("Turn complete");
        break;
      case MultimodalLiveResponseType.INTERRUPTED:
        addMessage("[Interrupted]", "system");
        if (audioPlayerRef.current) {
          audioPlayerRef.current.interrupt();
        }
        break;
      default:
        break;
    }
  };

  const attachVideoPreview = (stream) => {
    if (videoPreviewRef.current) {
      videoPreviewRef.current.srcObject = stream || null;
    }
  };

  const cleanupConnection = () => {
    if (audioStreamerRef.current) {
      audioStreamerRef.current.stop();
      audioStreamerRef.current = null;
    }
    if (videoStreamerRef.current) {
      videoStreamerRef.current.stop();
      videoStreamerRef.current = null;
    }
    if (screenCaptureRef.current) {
      screenCaptureRef.current.stop();
      screenCaptureRef.current = null;
    }
    if (audioPlayerRef.current) {
      audioPlayerRef.current.destroy();
      audioPlayerRef.current = null;
    }

    setConnected(false);
    setAudioStreaming(false);
    setVideoStreaming(false);
    setScreenSharing(false);
    videoStreamRef.current = null;
    attachVideoPreview(null);
  };

  const disconnect = () => {
    if (clientRef.current) {
      clientRef.current.disconnect();
      clientRef.current = null;
    }
    cleanupConnection();
    setDebugInfo("Disconnected");
  };

  const connectWithProfile = async (profile, options = {}) => {
    if (!profile) return;

    if (!profile.config.proxyUrl && !profile.config.projectId) {
      alert("Please provide either a Proxy URL and Project ID");
      return;
    }

    try {
      setConnected(false);
      setDebugInfo("Connecting...");

      clientRef.current = new GeminiLiveAPI(
        profile.config.proxyUrl,
        profile.config.projectId,
        profile.config.model
      );

      clientRef.current.systemInstructions =
        profile.config.systemInstructions;
      clientRef.current.inputAudioTranscription =
        profile.config.enableInputTranscription;
      clientRef.current.outputAudioTranscription =
        profile.config.enableOutputTranscription;
      clientRef.current.googleGrounding = profile.config.enableGrounding;
      clientRef.current.enableAffectiveDialog =
        profile.config.enableAffectiveDialog;
      clientRef.current.responseModalities = ["AUDIO"];
      clientRef.current.voiceName = profile.config.voice;
      clientRef.current.temperature = parseFloat(profile.config.temperature);
      clientRef.current.proactivity = {
        proactiveAudio: profile.config.enableProactiveAudio,
      };
      clientRef.current.automaticActivityDetection = {
        disabled: profile.config.disableActivityDetection,
        silence_duration_ms: parseInt(profile.config.silenceDuration, 10),
        prefix_padding_ms: parseInt(profile.config.prefixPadding, 10),
        end_of_speech_sensitivity: profile.config.endSpeechSensitivity,
        start_of_speech_sensitivity: profile.config.startSpeechSensitivity,
      };

      if (!profile.config.enableGrounding) {
        if (profile.config.enableAlertTool) {
          clientRef.current.addFunction(new ShowAlertTool());
        }
        if (profile.config.enableCssStyleTool) {
          clientRef.current.addFunction(new AddCSSStyleTool());
        }
      }

      clientRef.current.onReceiveResponse = handleMessage;
      clientRef.current.onErrorMessage = (error) => {
        console.error("Error:", error);
        setDebugInfo("Error: " + error);
      };
      clientRef.current.onConnectionStarted = () => {
        setConnected(true);
      };
      clientRef.current.onClose = () => {
        cleanupConnection();
        clientRef.current = null;
        setDebugInfo("Disconnected");
      };

      await clientRef.current.connect();

      audioStreamerRef.current = new AudioStreamer(clientRef.current);
      videoStreamerRef.current = new VideoStreamer(clientRef.current);
      screenCaptureRef.current = new ScreenCapture(clientRef.current);
      audioPlayerRef.current = new AudioPlayer();
      await audioPlayerRef.current.init();
      audioPlayerRef.current.setVolume((profile.media.volume || 0) / 100);

      setDebugInfo("Connected successfully");

      if (options.autoStartAudio) {
        await startAudio(profile.media.selectedMic);
      }
      if (options.autoStartVideo) {
        await startVideo(profile.media.selectedCamera);
      }
    } catch (error) {
      console.error("Connection failed:", error);
      setDebugInfo("Error: " + error.message);
      clientRef.current = null;
      cleanupConnection();
    }
  };

  const startAudio = async (deviceIdOverride) => {
    if (!clientRef.current) {
      addMessage("[Connect to Gemini first]", "system");
      return;
    }
    try {
      if (!audioStreamerRef.current) {
        audioStreamerRef.current = new AudioStreamer(clientRef.current);
      }

      const deviceId = deviceIdOverride ?? activeMedia?.selectedMic ?? "";
      await audioStreamerRef.current.start(deviceId);
      setAudioStreaming(true);
      addMessage("[Microphone on]", "system");
    } catch (error) {
      addMessage("[Audio error: " + error.message + "]", "system");
    }
  };

  const toggleAudio = async () => {
    if (audioStreaming) {
      if (audioStreamerRef.current) audioStreamerRef.current.stop();
      setAudioStreaming(false);
      addMessage("[Microphone off]", "system");
      return;
    }
    await startAudio();
  };

  const startVideo = async (deviceIdOverride) => {
    if (!clientRef.current) {
      addMessage("[Connect to Gemini first]", "system");
      return;
    }

    try {
      if (!videoStreamerRef.current) {
        videoStreamerRef.current = new VideoStreamer(clientRef.current);
      }

      const deviceId = deviceIdOverride ?? activeMedia?.selectedCamera ?? "";
      const video = await videoStreamerRef.current.start({ deviceId });
      setVideoStreaming(true);
      videoStreamRef.current = video.srcObject;
      attachVideoPreview(video.srcObject);
      addMessage("[Camera on]", "system");
    } catch (error) {
      addMessage("[Video error: " + error.message + "]", "system");
    }
  };

  const stopVideo = () => {
    if (videoStreamerRef.current) videoStreamerRef.current.stop();
    setVideoStreaming(false);
    videoStreamRef.current = null;
    attachVideoPreview(null);
    addMessage("[Camera off]", "system");
  };

  const toggleVideo = async (deviceIdOverride) => {
    if (videoStreaming) {
      stopVideo();
      return;
    }

    await startVideo(deviceIdOverride);
  };

  const toggleScreen = async () => {
    if (!clientRef.current) {
      addMessage("[Connect to Gemini first]", "system");
      return;
    }

    if (!screenSharing) {
      try {
        if (!screenCaptureRef.current) {
          screenCaptureRef.current = new ScreenCapture(clientRef.current);
        }

        const video = await screenCaptureRef.current.start();
        setScreenSharing(true);
        videoStreamRef.current = video.srcObject;
        attachVideoPreview(video.srcObject);
        addMessage("[Screen sharing on]", "system");
      } catch (error) {
        addMessage("[Screen share error: " + error.message + "]", "system");
      }
    } else {
      if (screenCaptureRef.current) screenCaptureRef.current.stop();
      setScreenSharing(false);
      if (!videoStreaming) {
        videoStreamRef.current = null;
        attachVideoPreview(null);
      }
      addMessage("[Screen sharing off]", "system");
    }
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;

    if (clientRef.current) {
      addMessage(chatInput, "user");
      clientRef.current.sendTextMessage(chatInput);
      setChatInput("");
    } else {
      addMessage("[Connect to Gemini first]", "system");
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = Number(e.target.value);
    updateActiveMedia("volume", newVolume);
    if (audioPlayerRef.current) {
      audioPlayerRef.current.setVolume(newVolume / 100);
    }
  };

  const handleStartChat = async (modeId) => {
    const profile = profiles[modeId] || createDefaultProfile(modeId);
    const autoStartVideo = modeId === "camera";
    setActiveModeId(modeId);
    setView("chat");
    setChatMessages([]);
    setChatInput("");
    setSetupJson(null);
    setMediaOpen(false);
    disconnect();
    await connectWithProfile(profile, { autoStartAudio: true, autoStartVideo });
  };

  const handleOpenSettings = (modeId) => {
    setActiveModeId(modeId);
    setView("settings");
  };

  const handleBackFromChat = () => {
    disconnect();
    setMediaOpen(false);
    setView("home");
    setChatMessages([]);
    setChatInput("");
  };

  const openMediaOverlay = () => {
    setMediaOpen(true);
  };

  const closeMediaOverlay = () => {
    setMediaOpen(false);
  };

  const modeLabel = getModeLabel(activeModeId);
  const fontSizeIndex = Math.max(0, displaySettings.fontSizeLevel - 1);
  const fontSizeValue = FONT_SIZE_STEPS[fontSizeIndex] || FONT_SIZE_STEPS[2];
  const fontSizeLabel = FONT_SIZE_LABELS[fontSizeIndex] || FONT_SIZE_LABELS[2];
  const displayStyles = {
    "--chat-background": displaySettings.backgroundColor,
    "--assistant-bubble-bg": displaySettings.assistantBubbleColor,
    "--user-bubble-bg": displaySettings.userBubbleColor,
    "--chat-font-size": fontSizeValue,
    "--chat-font-family": displaySettings.fontFamily,
  };

  return (
    <div className={`live-api-demo view-${view}`} style={displayStyles}>
      {view === "home" && (
        <HomeView
          onStartChat={handleStartChat}
          onOpenSettings={handleOpenSettings}
        />
      )}
      {view === "settings" && (
        <SettingsView
          activeModeId={activeModeId}
          activeConfig={activeConfig}
          activeMedia={activeMedia}
          activeModeSettings={activeModeSettings}
          connected={connected}
          setupJson={setupJson}
          audioInputDevices={audioInputDevices}
          videoInputDevices={videoInputDevices}
          modeLabel={modeLabel}
          onBack={() => setView("home")}
          onUpdateConfig={updateActiveConfig}
          onUpdateModeSettings={updateActiveModeSettings}
          onToggleGoal={toggleGoal}
          onUpdateMedia={updateActiveMedia}
          onVolumeChange={handleVolumeChange}
        />
      )}
      {view === "chat" && (
        <ChatView
          modeLabel={modeLabel}
          isCameraMode={isCameraMode}
          connected={connected}
          chatMessages={chatMessages}
          chatInput={chatInput}
          onChatInputChange={setChatInput}
          onSendMessage={sendMessage}
          onBack={handleBackFromChat}
          onOpenMediaOverlay={openMediaOverlay}
          onCloseMediaOverlay={closeMediaOverlay}
          mediaOpen={mediaOpen}
          debugInfo={debugInfo}
          displaySettings={displaySettings}
          fontSizeLabel={fontSizeLabel}
          fontSizeLevel={displaySettings.fontSizeLevel}
          fontFamilyOptions={FONT_FAMILY_OPTIONS}
          onUpdateDisplaySetting={updateDisplaySetting}
          chatContainerRef={chatContainerRef}
          videoPreviewRef={videoPreviewRef}
          activeMedia={activeMedia}
          audioInputDevices={audioInputDevices}
          videoInputDevices={videoInputDevices}
          audioStreaming={audioStreaming}
          videoStreaming={videoStreaming}
          screenSharing={screenSharing}
          onToggleAudio={toggleAudio}
          onToggleVideo={toggleVideo}
          onToggleScreen={toggleScreen}
          onUpdateMedia={updateActiveMedia}
          onVolumeChange={handleVolumeChange}
        />
      )}
    </div>
  );
};

export default LiveAPIDemo;
