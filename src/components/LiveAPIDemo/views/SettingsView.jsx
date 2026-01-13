import {
  GOAL_OPTIONS,
  LANGUAGE_OPTIONS,
  LEVEL_OPTIONS,
  SPEECH_SPEED_OPTIONS,
} from "../constants";

const SettingsView = ({
  activeModeId,
  activeConfig,
  activeMedia,
  activeModeSettings,
  connected,
  setupJson,
  audioInputDevices,
  videoInputDevices,
  modeLabel,
  onBack,
  onUpdateConfig,
  onUpdateModeSettings,
  onToggleGoal,
  onUpdateMedia,
  onVolumeChange,
}) => {
  if (!activeConfig || !activeMedia) {
    return (
      <div className="settings-view">
        <header className="settings-header">
          <button type="button" className="back-button" onClick={onBack}>
            뒤로
          </button>
        </header>
        <div className="empty-state">모드를 선택해주세요.</div>
      </div>
    );
  }

  const languageValue = activeModeSettings?.language || "영어";
  const speechSpeedValue = Number(
    activeModeSettings?.speechSpeed ?? SPEECH_SPEED_OPTIONS[1].value
  );
  const levelValue = Number(
    activeModeSettings?.level ?? LEVEL_OPTIONS[0].value
  );
  const speechSpeedOption =
    SPEECH_SPEED_OPTIONS[speechSpeedValue] || SPEECH_SPEED_OPTIONS[1];
  const levelOption =
    LEVEL_OPTIONS.find((option) => option.value === levelValue) ||
    LEVEL_OPTIONS[0];
  const selectedGoals = activeModeSettings?.goals || [];

  return (
    <div className="settings-view">
      <header className="settings-header">
        <button type="button" className="back-button" onClick={onBack}>
          뒤로
        </button>
        <div className="settings-title">
          <h2>{modeLabel} 설정</h2>
        </div>
      </header>

      <div className="settings-body">
        <section className="panel mode-panel">
          {activeModeId === "english" ? (
            <>
              <h3>학습 설정</h3>
              <div className="control-group">
                <div className="input-group">
                  <label>언어 설정</label>
                  <select
                    value={languageValue}
                    onChange={(e) =>
                      onUpdateModeSettings({ language: e.target.value })
                    }
                  >
                    {LANGUAGE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="control-group">
                <div className="slider-group">
                  <div className="slider-head">
                    <label>음성 속도</label>
                    <span className="slider-value">
                      {speechSpeedOption.label}
                    </span>
                  </div>
                  <input
                    type="range"
                    className="range-slider"
                    min="0"
                    max="3"
                    step="1"
                    value={speechSpeedValue}
                    onChange={(e) =>
                      onUpdateModeSettings({
                        speechSpeed: Number(e.target.value),
                      })
                    }
                  />
                  <div className="slider-steps">
                    {SPEECH_SPEED_OPTIONS.map((option) => (
                      <span
                        key={option.value}
                        className={
                          option.value === speechSpeedValue ? "active" : ""
                        }
                      >
                        {option.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="control-group">
                <div className="slider-group">
                  <div className="slider-head">
                    <label>학습 난이도</label>
                    <span className="slider-value">{levelOption.label}</span>
                  </div>
                  <input
                    type="range"
                    className="range-slider"
                    min="1"
                    max="6"
                    step="1"
                    value={levelValue}
                    onChange={(e) =>
                      onUpdateModeSettings({
                        level: Number(e.target.value),
                      })
                    }
                  />
                  <div className="slider-steps level-steps">
                    {LEVEL_OPTIONS.map((option) => (
                      <span
                        key={option.value}
                        className={
                          option.value === levelValue ? "active" : ""
                        }
                      >
                        {option.value}
                      </span>
                    ))}
                  </div>
                  <div className="slider-detail">{levelOption.uiDescription}</div>
                </div>
              </div>

              <div className="control-group">
                <div className="slider-head">
                  <label>주요 목적</label>
                </div>
                <div className="goal-options">
                  {GOAL_OPTIONS.map((goal) => (
                    <label key={goal.id} className="goal-item">
                      <input
                        type="checkbox"
                        checked={selectedGoals.includes(goal.id)}
                        onChange={() => onToggleGoal(goal.id)}
                      />
                      <span>{goal.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <h3>설정</h3>
              <div className="control-group dummy-list">
                <div className="dummy-item">dummy 1</div>
                <div className="dummy-item">dummy 2</div>
                <div className="dummy-item">dummy 3</div>
              </div>
            </>
          )}
        </section>

        <section className="panel">
          <h3>Configuration</h3>
          <div className="control-group">
            <h4>Connection Settings</h4>
            <div className="input-group">
              <label>Proxy WebSocket URL:</label>
              <input
                type="text"
                value={activeConfig.proxyUrl}
                onChange={(e) => onUpdateConfig("proxyUrl", e.target.value)}
                placeholder="https://192.168.1.17:8443/ws"
                disabled={connected}
              />
            </div>
            <div className="input-group">
              <label>Project ID:</label>
              <input
                type="text"
                value={activeConfig.projectId}
                onChange={(e) => onUpdateConfig("projectId", e.target.value)}
                disabled={connected}
              />
            </div>
            <div className="input-group">
              <label>Model ID:</label>
              <input
                type="text"
                value={activeConfig.model}
                onChange={(e) => onUpdateConfig("model", e.target.value)}
                disabled={connected}
              />
            </div>
          </div>

          <div className="control-group">
            <h4>Gemini Behavior</h4>
            <div className="input-group">
              <label>System Instructions:</label>
              <textarea
                rows="3"
                value={activeConfig.systemInstructions}
                onChange={(e) =>
                  onUpdateConfig("systemInstructions", e.target.value)
                }
                disabled={connected}
              />
            </div>
            <div className="input-group">
              <label>Voice:</label>
              <select
                value={activeConfig.voice}
                onChange={(e) => onUpdateConfig("voice", e.target.value)}
                disabled={connected}
              >
                <option value="Puck">Puck (Default)</option>
                <option value="Charon">Charon</option>
                <option value="Kore">Kore</option>
                <option value="Fenrir">Fenrir</option>
                <option value="Aoede">Aoede</option>
              </select>
            </div>
            <div className="input-group">
              <label>Temperature: {activeConfig.temperature}</label>
              <input
                type="range"
                min="0.1"
                max="2.0"
                step="0.1"
                value={activeConfig.temperature}
                onChange={(e) =>
                  onUpdateConfig("temperature", parseFloat(e.target.value))
                }
                disabled={connected}
              />
            </div>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={activeConfig.enableProactiveAudio}
                onChange={(e) =>
                  onUpdateConfig("enableProactiveAudio", e.target.checked)
                }
                disabled={connected}
              />
              <label>Enable proactive audio</label>
            </div>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={activeConfig.enableGrounding}
                onChange={(e) =>
                  onUpdateConfig("enableGrounding", e.target.checked)
                }
                disabled={connected}
              />
              <label>Enable Google grounding</label>
            </div>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={activeConfig.enableAffectiveDialog}
                onChange={(e) =>
                  onUpdateConfig("enableAffectiveDialog", e.target.checked)
                }
                disabled={connected}
              />
              <label>Enable affective dialog</label>
            </div>
          </div>

          <div className="control-group">
            <h4>Custom Tools</h4>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={activeConfig.enableAlertTool}
                onChange={(e) =>
                  onUpdateConfig("enableAlertTool", e.target.checked)
                }
                disabled={connected || activeConfig.enableGrounding}
              />
              <label>Show Alert Box</label>
            </div>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={activeConfig.enableCssStyleTool}
                onChange={(e) =>
                  onUpdateConfig("enableCssStyleTool", e.target.checked)
                }
                disabled={connected || activeConfig.enableGrounding}
              />
              <label>Add CSS Style</label>
            </div>
          </div>

          <div className="control-group">
            <h4>Transcription Settings</h4>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={activeConfig.enableInputTranscription}
                onChange={(e) =>
                  onUpdateConfig("enableInputTranscription", e.target.checked)
                }
                disabled={connected}
              />
              <label>Enable input transcription</label>
            </div>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={activeConfig.enableOutputTranscription}
                onChange={(e) =>
                  onUpdateConfig("enableOutputTranscription", e.target.checked)
                }
                disabled={connected}
              />
              <label>Enable output transcription</label>
            </div>
          </div>

          <div className="control-group">
            <h4>Activity Detection Settings</h4>
            <div className="checkbox-group">
              <input
                type="checkbox"
                checked={activeConfig.disableActivityDetection}
                onChange={(e) =>
                  onUpdateConfig("disableActivityDetection", e.target.checked)
                }
                disabled={connected}
              />
              <label>Disable automatic activity detection</label>
            </div>
            <div className="input-group">
              <label>Silence duration (ms):</label>
              <input
                type="number"
                value={activeConfig.silenceDuration}
                onChange={(e) =>
                  onUpdateConfig("silenceDuration", Number(e.target.value))
                }
                min="500"
                max="10000"
                step="100"
                disabled={connected}
              />
            </div>
            <div className="input-group">
              <label>Prefix padding (ms):</label>
              <input
                type="number"
                value={activeConfig.prefixPadding}
                onChange={(e) =>
                  onUpdateConfig("prefixPadding", Number(e.target.value))
                }
                min="0"
                max="2000"
                step="100"
                disabled={connected}
              />
            </div>
            <div className="input-group">
              <label>End of speech sensitivity:</label>
              <select
                value={activeConfig.endSpeechSensitivity}
                onChange={(e) =>
                  onUpdateConfig("endSpeechSensitivity", e.target.value)
                }
                disabled={connected}
              >
                <option value="END_SENSITIVITY_UNSPECIFIED">Default</option>
                <option value="END_SENSITIVITY_HIGH">High</option>
                <option value="END_SENSITIVITY_LOW">Low</option>
              </select>
            </div>
            <div className="input-group">
              <label>Start of speech sensitivity:</label>
              <select
                value={activeConfig.startSpeechSensitivity}
                onChange={(e) =>
                  onUpdateConfig("startSpeechSensitivity", e.target.value)
                }
                disabled={connected}
              >
                <option value="START_SENSITIVITY_UNSPECIFIED">Default</option>
                <option value="START_SENSITIVITY_HIGH">High</option>
                <option value="START_SENSITIVITY_LOW">Low</option>
              </select>
            </div>
          </div>

          {setupJson && (
            <div className="control-group">
              <h4>Setup Message JSON</h4>
              <pre className="setup-json-display">
                {JSON.stringify(setupJson, null, 2)}
              </pre>
            </div>
          )}
        </section>
        <section className="panel">
          <h3>Media</h3>
          <div className="control-group">
            <div className="input-group">
              <label>Microphone:</label>
              <select
                value={activeMedia.selectedMic}
                onChange={(e) =>
                  onUpdateMedia("selectedMic", e.target.value)
                }
              >
                <option value="">Default Microphone</option>
                {audioInputDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Microphone ${device.deviceId}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label>Camera:</label>
              <select
                value={activeMedia.selectedCamera}
                onChange={(e) =>
                  onUpdateMedia("selectedCamera", e.target.value)
                }
              >
                <option value="">Default Camera</option>
                {videoInputDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera ${device.deviceId}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label>Output volume: {activeMedia.volume}%</label>
              <input
                type="range"
                min="0"
                max="100"
                value={activeMedia.volume}
                onChange={onVolumeChange}
              />
            </div>
            <div className="note-text">
              채팅 화면에서 미디어 시작/중지를 조절할 수 있습니다.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsView;
