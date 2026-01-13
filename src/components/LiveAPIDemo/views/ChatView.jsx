import MediaOverlay from "../components/MediaOverlay";

const ChatView = ({
  modeLabel,
  isCameraMode,
  connected,
  chatMessages,
  chatInput,
  onChatInputChange,
  onSendMessage,
  onBack,
  onOpenMediaOverlay,
  onCloseMediaOverlay,
  mediaOpen,
  debugInfo,
  displaySettings,
  fontSizeLabel,
  fontSizeLevel,
  fontFamilyOptions,
  onUpdateDisplaySetting,
  chatContainerRef,
  videoPreviewRef,
  activeMedia,
  audioInputDevices,
  videoInputDevices,
  audioStreaming,
  videoStreaming,
  screenSharing,
  onToggleAudio,
  onToggleVideo,
  onToggleScreen,
  onUpdateMedia,
  onVolumeChange,
}) => (
  <div className={`chat-view ${isCameraMode ? "camera-mode" : ""}`}>
    <header className="chat-header">
      <button type="button" className="back-button" onClick={onBack}>
        뒤로
      </button>
      <div className="chat-title">{modeLabel}</div>
      <div className="connection-status">
        <span
          className={`status-dot ${connected ? "online" : "offline"}`}
          aria-hidden="true"
        />
        <span className="status-text">
          {connected ? "접속됨" : "접속 불가"}
        </span>
        <button
          type="button"
          className="media-toggle"
          onClick={onOpenMediaOverlay}
          aria-label="Media 설정"
        >
          <svg className="media-icon" viewBox="0 0 24 24" aria-hidden="true">
            <line
              x1="4"
              y1="6"
              x2="20"
              y2="6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <line
              x1="4"
              y1="12"
              x2="20"
              y2="12"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <line
              x1="4"
              y1="18"
              x2="20"
              y2="18"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="9" cy="6" r="2" fill="currentColor" />
            <circle cx="15" cy="12" r="2" fill="currentColor" />
            <circle cx="12" cy="18" r="2" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>

    <div className="chat-body" ref={chatContainerRef}>
      <div className="chat-container">
        {chatMessages.length === 0 && (
          <div className="empty-chat">Connect to Gemini to start chatting</div>
        )}
        {chatMessages.map((msg, index) => (
          <div key={index} className={`message ${msg.type}`}>
            {msg.text}
          </div>
        ))}
      </div>
    </div>

    <div className={`chat-input-bar ${isCameraMode ? "camera" : ""}`}>
      {isCameraMode ? (
        <div className="camera-input-layout">
          <div className="camera-preview">
            <video
              ref={videoPreviewRef}
              autoPlay
              playsInline
              muted
              className="video-preview"
            />
          </div>
          <div className="camera-message">
            <div className="camera-input-row">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => onChatInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onSendMessage();
                  }
                }}
                placeholder="Type a message..."
              />
              <button type="button" className="send-button" onClick={onSendMessage}>
                Send
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="chat-input-row">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => onChatInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onSendMessage();
              }
            }}
            placeholder="Type a message..."
          />
          <button type="button" className="send-button" onClick={onSendMessage}>
            Send
          </button>
        </div>
      )}
    </div>

    <MediaOverlay
      open={mediaOpen}
      onClose={onCloseMediaOverlay}
      displaySettings={displaySettings}
      fontSizeLabel={fontSizeLabel}
      fontSizeLevel={fontSizeLevel}
      fontFamilyOptions={fontFamilyOptions}
      onUpdateDisplaySetting={onUpdateDisplaySetting}
      activeMedia={activeMedia}
      audioInputDevices={audioInputDevices}
      videoInputDevices={videoInputDevices}
      audioStreaming={audioStreaming}
      videoStreaming={videoStreaming}
      screenSharing={screenSharing}
      connected={connected}
      onToggleAudio={onToggleAudio}
      onToggleVideo={onToggleVideo}
      onToggleScreen={onToggleScreen}
      onUpdateMedia={onUpdateMedia}
      onVolumeChange={onVolumeChange}
      videoPreviewRef={videoPreviewRef}
      isCameraMode={isCameraMode}
    />

    <div className="debug-info">{debugInfo}</div>
  </div>
);

export default ChatView;
