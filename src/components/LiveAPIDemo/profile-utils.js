import {
  GOAL_OPTIONS,
  LANGUAGE_OPTIONS,
  LEVEL_OPTIONS,
  MODE_OPTIONS,
  SPEECH_SPEED_OPTIONS,
  STORAGE_KEY,
} from "./constants";

export const getDefaultProxyUrl = () => {
  if (typeof window === "undefined") {
    return "ws://localhost:8080";
  }
  return `https://${window.location.hostname}:8443/ws`;
};

const joinWithAnd = (items) => {
  if (!items.length) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
};

export const buildEnglishSystemInstructions = (settings) => {
  const languageOption =
    LANGUAGE_OPTIONS.find((option) => option.value === settings.language) ||
    LANGUAGE_OPTIONS[0];
  const speedValue = Number(
    settings.speechSpeed ?? SPEECH_SPEED_OPTIONS[1].value
  );
  const speedOption =
    SPEECH_SPEED_OPTIONS[speedValue] || SPEECH_SPEED_OPTIONS[1];
  const levelValue = Number(settings.level ?? LEVEL_OPTIONS[0].value);
  const levelOption =
    LEVEL_OPTIONS.find((option) => option.value === levelValue) ||
    LEVEL_OPTIONS[0];
  const persona =
    levelValue <= 4
      ? "a Korean-speaking teacher. Usually you speak Korean except for the asked words or expression"
      : "a native-speaking friend or colleague.";
  const goals = (settings.goals || [])
    .map((goalId) => GOAL_OPTIONS.find((option) => option.id === goalId))
    .filter(Boolean)
    .map((option) => option.system);
  const goalsText = joinWithAnd(goals);
  const goalsSentence = goalsText
    ? `Answer all questions and focus on ${goalsText}.`
    : "Answer all questions and focus on the user's goals.";

  return [
    `You are ${persona} helping the user learn ${languageOption.system}.`,
    levelOption.systemDescription,
    "Be kind and explain clearly.",
    `When speaking ${languageOption.system}, speak ${speedOption.system}.`,
    goalsSentence,
  ]
    .filter(Boolean)
    .join(" ");
};

const getDefaultModeSettings = (modeId) => {
  if (modeId === "english") {
    return {
      language: "영어",
      speechSpeed: 1,
      level: 1,
      goals: [],
    };
  }
  return {};
};

export const createDefaultProfile = (modeId) => {
  const modeSettings = getDefaultModeSettings(modeId);
  const config = {
    proxyUrl: getDefaultProxyUrl(),
    projectId: "project-c4974a03-08aa-46b8-921",
    model: "gemini-live-2.5-flash-native-audio",
    systemInstructions: "You are a helpful assistant. Be concise and friendly.",
    voice: "Puck",
    temperature: 1.0,
    enableProactiveAudio: true,
    enableGrounding: false,
    enableAffectiveDialog: true,
    enableAlertTool: false,
    enableCssStyleTool: true,
    enableInputTranscription: true,
    enableOutputTranscription: true,
    disableActivityDetection: false,
    silenceDuration: 500,
    prefixPadding: 500,
    endSpeechSensitivity: "END_SENSITIVITY_UNSPECIFIED",
    startSpeechSensitivity: "START_SENSITIVITY_UNSPECIFIED",
  };

  if (modeId === "english") {
    config.systemInstructions = buildEnglishSystemInstructions(modeSettings);
  }

  return {
    config,
    media: {
      selectedMic: "",
      selectedCamera: "",
      volume: 80,
    },
    modeSettings,
  };
};

const getLegacyConfig = () => {
  if (typeof window === "undefined") {
    return {};
  }
  const legacy = {};
  const proxyUrl = localStorage.getItem("proxyUrl");
  const projectId = localStorage.getItem("projectId");
  const model = localStorage.getItem("model");
  if (proxyUrl) legacy.proxyUrl = proxyUrl;
  if (projectId) legacy.projectId = projectId;
  if (model) legacy.model = model;
  return legacy;
};

const buildDefaultProfiles = () => {
  const legacyConfig = getLegacyConfig();
  return MODE_OPTIONS.reduce((acc, mode) => {
    const profile = createDefaultProfile(mode.id);
    acc[mode.id] = {
      ...profile,
      config: { ...profile.config, ...legacyConfig },
    };
    return acc;
  }, {});
};

export const loadProfiles = () => {
  const defaults = buildDefaultProfiles();
  if (typeof window === "undefined") {
    return defaults;
  }
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return defaults;
  }
  try {
    const parsed = JSON.parse(stored);
    return MODE_OPTIONS.reduce((acc, mode) => {
      const storedProfile = parsed[mode.id] || {};
      const defaultProfile = createDefaultProfile(mode.id);
      const modeSettings = {
        ...defaultProfile.modeSettings,
        ...(storedProfile.modeSettings || {}),
      };
      const config = {
        ...defaultProfile.config,
        ...(storedProfile.config || {}),
      };
      if (mode.id === "english") {
        config.systemInstructions = buildEnglishSystemInstructions(modeSettings);
      }
      acc[mode.id] = {
        config,
        media: {
          ...defaultProfile.media,
          ...(storedProfile.media || {}),
        },
        modeSettings,
      };
      return acc;
    }, {});
  } catch (error) {
    console.error("Failed to parse stored profiles:", error);
    return defaults;
  }
};

export const getModeLabel = (modeId) => {
  const match = MODE_OPTIONS.find((mode) => mode.id === modeId);
  return match ? match.label : "";
};
