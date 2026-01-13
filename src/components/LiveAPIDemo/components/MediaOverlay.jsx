const MediaOverlay = ({
  open,
  onClose,
  displaySettings,
  fontSizeLabel,
  fontSizeLevel,
  fontFamilyOptions,
  onUpdateDisplaySetting,
  activeMedia,
  audioInputDevices,
  videoInputDevices,
  audioStreaming,
  videoStreaming,
  screenSharing,
  connected,
  onToggleAudio,
  onToggleVideo,
  onToggleScreen,
  onUpdateMedia,
  onVolumeChange,
  videoPreviewRef,
  isCameraMode,
}) => {
  if (!open) return null;

  return (
    <div className="media-overlay" onClick={onClose}>
      <div
        className="chat-setting-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="media-header">
          <h3>채팅 설정</h3>
          <button type="button" className="media-close" onClick={onClose}>
            닫기
          </button>
        </div>
        <div className="media-content">
          <div className="control-group">
            <h4>화면 설정</h4>
            <div className="input-group">
              <label>배경색</label>
              <input
                type="color"
                value={displaySettings.backgroundColor}
                onChange={(e) =>
                  onUpdateDisplaySetting("backgroundColor", e.target.value)
                }
              />
            </div>
            <div className="input-group">
              <label>AI 글 상자 색</label>
              <input
                type="color"
                value={displaySettings.assistantBubbleColor}
                onChange={(e) =>
                  onUpdateDisplaySetting("assistantBubbleColor", e.target.value)
                }
              />
            </div>
            <div className="input-group">
              <label>내 글 상자 색</label>
              <input
                type="color"
                value={displaySettings.userBubbleColor}
                onChange={(e) =>
                  onUpdateDisplaySetting("userBubbleColor", e.target.value)
                }
              />
            </div>
            <div className="slider-group">
              <div className="slider-head">
                <label>글자 크기</label>
                <span className="slider-value">{fontSizeLabel}</span>
              </div>
              <input
                type="range"
                className="range-slider"
                min="1"
                max="5"
                step="1"
                value={fontSizeLevel}
                onChange={(e) =>
                  onUpdateDisplaySetting(
                    "fontSizeLevel",
                    Number(e.target.value)
                  )
                }
              />
              <div className="slider-steps level-steps">
                {[1, 2, 3, 4, 5].map((step) => (
                  <span
                    key={step}
                    className={step === fontSizeLevel ? "active" : ""}
                  >
                    {step}
                  </span>
                ))}
              </div>
            </div>
            <div className="input-group">
              <label>글자 폰트</label>
              <select
                value={displaySettings.fontFamily}
                onChange={(e) =>
                  onUpdateDisplaySetting("fontFamily", e.target.value)
                }
              >
                {fontFamilyOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="control-group">
            <h4>미디어 설정</h4>
            <div className="input-group">
              <label>Microphone:</label>
              <select
                value={activeMedia?.selectedMic || ""}
                onChange={(e) => onUpdateMedia("selectedMic", e.target.value)}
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
                value={activeMedia?.selectedCamera || ""}
                onChange={(e) => onUpdateMedia("selectedCamera", e.target.value)}
              >
                <option value="">Default Camera</option>
                {videoInputDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera ${device.deviceId}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="button-group-vertical">
              <button
                type="button"
                onClick={onToggleAudio}
                className={audioStreaming ? "active" : ""}
                disabled={!connected}
              >
                {audioStreaming ? "Stop Audio" : "Start Audio"}
              </button>
              <button
                type="button"
                onClick={onToggleVideo}
                className={videoStreaming ? "active" : ""}
                disabled={!connected}
              >
                {videoStreaming ? "Stop Video" : "Start Video"}
              </button>
              <button
                type="button"
                onClick={onToggleScreen}
                className={screenSharing ? "active" : ""}
                disabled={!connected}
              >
                {screenSharing ? "Stop Sharing" : "Share Screen"}
              </button>
            </div>

            <div className="input-group">
              <label>Output volume: {activeMedia?.volume ?? 0}%</label>
              <input
                type="range"
                min="0"
                max="100"
                value={activeMedia?.volume ?? 0}
                onChange={onVolumeChange}
              />
            </div>

            {!isCameraMode && (
              <video
                ref={videoPreviewRef}
                autoPlay
                playsInline
                muted
                className="video-preview"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaOverlay;
