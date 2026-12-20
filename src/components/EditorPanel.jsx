import { useRef } from "react";
import { firstMeaningfulLine } from "../utils/storage.js";

export default function EditorPanel({
  source,
  onSourceChange,
  diagramName,
  onDiagramNameChange,
  onSaveNamedDiagram,
  history,
  onHistorySelect,
  onSaveHistory,
  onClearHistory,
  presets,
  onSelectPreset,
  onResetDemo,
  onCopySource,
  onImportSource,
  onDownloadSource,
}) {
  const fileInputRef = useRef(null);

  return (
    <section className="panel editor-panel" id="editor">
      <div className="panel-header">
        <div>
          <p className="panel-kicker">01 / CREATE</p>
          <h2>Diagram source</h2>
          <p>Write your ideas in Mermaid. See them come to life.</p>
        </div>
        <span className="language-badge">MERMAID</span>
      </div>

      <div className="management-bar">
        <label className="field management-name-field">
          <span>Current diagram name</span>
          <input
            type="text"
            maxLength={60}
            placeholder="Architecture overview"
            value={diagramName}
            onChange={(e) => onDiagramNameChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onSaveNamedDiagram();
              }
            }}
          />
        </label>

        <div className="management-actions">
          <button
            className="button primary compact-button"
            type="button"
            onClick={onSaveNamedDiagram}
          >
            Save named diagram
          </button>

          <label className="field compact">
            <span>Recent diagrams</span>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value !== "") {
                  onHistorySelect(Number(e.target.value));
                  e.target.value = "";
                }
              }}
            >
              <option value="">
                {history.length
                  ? `Recent diagrams (${history.length})`
                  : "No saved history yet"}
              </option>
              {history.map((entry, index) => (
                <option key={index} value={index}>
                  {firstMeaningfulLine(entry.source).slice(0, 50) ||
                    `Diagram ${index + 1}`}
                </option>
              ))}
            </select>
          </label>

          <button
            className="button secondary compact-button"
            type="button"
            onClick={onSaveHistory}
          >
            Save snapshot
          </button>
          <button
            className="button secondary compact-button"
            type="button"
            onClick={onClearHistory}
          >
            Clear history
          </button>
        </div>
      </div>

      <p className="history-meta management-meta">
        {history.length
          ? `Stored locally in this browser. Keeping the latest ${history.length} diagrams.`
          : "History is empty until you render or save a diagram."}
      </p>

      <div className="quick-start">
        <span>Start with</span>
        {presets.slice(0, 4).map((preset) => (
          <button key={preset.id} type="button" onClick={() => onSelectPreset(preset)}>
            {preset.title}
          </button>
        ))}
        <a href="#preview">Jump to preview ↓</a>
      </div>

      <label className="field editor-field">
        <span className="editor-label"><span>Source code</span><span>{source.trim() ? source.trimEnd().split("\n").length : 0} lines</span></span>
        <textarea
          spellCheck={false}
          aria-label="Mermaid diagram source"
          value={source}
          onChange={(e) => onSourceChange(e.target.value)}
        />
      </label>

      <div className="preset-bar">
        <label className="field preset-select-field">
          <span>Built-in samples</span>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) {
                const preset = presets.find((p) => p.id === e.target.value);
                if (preset) onSelectPreset(preset);
                e.target.value = "";
              }
            }}
          >
            <option value="">Load a sample diagram…</option>
            {presets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.title} — {preset.description}
              </option>
            ))}
          </select>
        </label>

        <button
          className="button secondary compact-button icon-button"
          type="button"
          title="Reset to default demo"
          aria-label="Reset to default demo"
          onClick={onResetDemo}
        >
          ↺
        </button>

        <button
          className="button secondary compact-button icon-button"
          type="button"
          title="Copy source to clipboard"
          aria-label="Copy source to clipboard"
          onClick={onCopySource}
        >
          📋
        </button>
      </div>
      <div className="source-actions">
        <button className="text-button" type="button" onClick={() => fileInputRef.current?.click()}>
          ↑ Open .mmd
        </button>
        <button className="text-button" type="button" onClick={onDownloadSource}>
          ↓ Download .mmd
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".mmd,.mermaid,.txt,text/plain"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onImportSource(file);
            event.target.value = "";
          }}
        />
        <span>Changes saved locally</span>
      </div>
    </section>
  );
}
