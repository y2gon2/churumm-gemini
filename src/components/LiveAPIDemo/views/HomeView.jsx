import { MODE_OPTIONS } from "../constants";

const HomeView = ({ onStartChat, onOpenSettings }) => (
  <div className="home-view">
    <div className="mode-grid">
      {MODE_OPTIONS.map((mode) => (
        <div key={mode.id} className="mode-card">
          <button
            type="button"
            className="mode-main"
            onClick={() => onStartChat(mode.id)}
          >
            <span className="mode-title">{mode.label}</span>
          </button>
          <button
            type="button"
            className="mode-settings"
            onClick={() => onOpenSettings(mode.id)}
            aria-label={`${mode.label} 설정`}
          >
            <span className="mode-divider" aria-hidden="true">
              |
            </span>
            <span className="mode-gear" aria-hidden="true">
              ?
            </span>
          </button>
        </div>
      ))}
    </div>
  </div>
);

export default HomeView;
