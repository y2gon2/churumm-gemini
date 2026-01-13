export const MODE_OPTIONS = [
  { id: "english", label: "영어 학습" },
  { id: "curious", label: "궁금한 것" },
  { id: "camera", label: "카메라로 물어보기" },
  { id: "casual", label: "일상 대화" },
];

export const STORAGE_KEY = "geminiProfiles";

export const LANGUAGE_OPTIONS = [
  { value: "영어", label: "영어", system: "English" },
  { value: "일본어", label: "일본어", system: "Japanese" },
  { value: "중국어", label: "중국어", system: "Chinese" },
  { value: "스페인어", label: "스페인어", system: "Spanish" },
];

export const SPEECH_SPEED_OPTIONS = [
  { value: 0, label: "조금 빠름", system: "slightly faster than normal" },
  { value: 1, label: "보통", system: "at a normal pace" },
  { value: 2, label: "조금 느림", system: "slightly slowly" },
  { value: 3, label: "느림", system: "very slowly" },
];

export const LEVEL_OPTIONS = [
  {
    value: 1,
    label: "1단계 - beginner",
    uiDescription:
      "초등 저학년 수준의 내용과 해당 내용을 한국인 선생님이 알려주는 방식",
    systemDescription: "Teach content suitable for lower elementary students.",
  },
  {
    value: 2,
    label: "2단계 - basic",
    uiDescription:
      "초등 고학년 ~ 중1 수준의 내용과 해당 내용을 한국인 선생님이 알려주는 방식",
    systemDescription:
      "Teach content suitable for upper elementary to middle school level.",
  },
  {
    value: 3,
    label: "3단계 - middle",
    uiDescription:
      "중 2 ~ 고1 수준의 내용과 해당 내용을 한국인 선생님이 알려주는 방식",
    systemDescription:
      "Teach content suitable for middle school year 2 to high school year 1 level.",
  },
  {
    value: 4,
    label: "4단계 - high",
    uiDescription:
      "고 2 ~ 해당 언어 비전공 대학생 수준의 내용과 해당 내용을 한국인 선생님이 알려주는 방식",
    systemDescription:
      "Teach content suitable for high school year 2 to non-major college student level.",
  },
  {
    value: 5,
    label: "5단계 - university",
    uiDescription:
      "고 2 ~ 해당 언어 비전공 대학생 수준의 내용과 해당 내용을 원어민 친구 또는 동료가 알려주는 방식",
    systemDescription:
      "Teach content suitable for high school year 2 to non-major college student level.",
  },
  {
    value: 6,
    label: "6단계 - expert",
    uiDescription:
      "해당 언어 전공 대학생 수준의 내용과 해당 내용을 원어민 친구 또는 동료가 알려주는 방식",
    systemDescription:
      "Teach content suitable for language major college level.",
  },
];

export const GOAL_OPTIONS = [
  { id: "conversation", label: "회화", system: "conversation" },
  { id: "vocabulary", label: "단어", system: "vocabulary" },
  { id: "grammar", label: "문법", system: "grammar" },
];
