import { useRef, useState } from "react";
import { filterSavedDiagrams, firstMeaningfulLine, formatSavedAt } from "../utils/storage.js";

export default function SavedDiagrams({
  diagrams,
  onLoad,
  onDelete,
  onExportLibrary,
  onImportLibrary,
}) {
  const fileInputRef = useRef(null);
  const [query, setQuery] = useState("");
  const filtered = filterSavedDiagrams(diagrams, query);

  return (
    <section className="panel controls-panel">
      <div className="panel-header">
        <div>
          <p className="panel-kicker">03 / YOUR COLLECTION</p>
          <h2>Saved diagrams library</h2>
          <p>
            Pick up right where you left off. Saved on this device.
          </p>
        </div>
        <div className="library-actions">
          <button
            className="button secondary compact-button"
            type="button"
            title="Export all saved diagrams as JSON"
            onClick={onExportLibrary}
          >
            Export library
          </button>
          <button
            className="button secondary compact-button"
            type="button"
            title="Import diagrams from JSON file"
            onClick={() => fileInputRef.current?.click()}
          >
            Import library
          </button>
          <input
            type="file"
            ref={fileInputRef}
            accept=".json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportLibrary(file);
                e.target.value = "";
              }
            }}
          />
        </div>
      </div>

      {diagrams.length > 0 && (
        <label className="field library-search">
          <span>Search your library</span>
          <input
            type="text"
            placeholder="Search by name or source"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      )}
      <div className="saved-diagrams-list" aria-live="polite">
        {diagrams.length === 0 ? (
          <p className="empty-library">
            No named diagrams yet. Save one with a custom name to build your
            personal diagram library.
          </p>
        ) : filtered.length === 0 ? (
          <p className="empty-library">No diagrams match your search.</p>
        ) : (
          filtered.map((diagram) => (
            <article key={diagram.id} className="saved-diagram-card">
              <div className="saved-diagram-head">
                <div>
                  <strong>{diagram.name}</strong>
                  <span>{formatSavedAt(diagram.savedAt)}</span>
                </div>
                <div className="saved-diagram-actions">
                  <button
                    type="button"
                    className="button secondary compact-button"
                    onClick={() => onLoad(diagram)}
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    className="button secondary compact-button"
                    onClick={() => onDelete(diagram)}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="saved-diagram-source">
                {firstMeaningfulLine(diagram.source)}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
