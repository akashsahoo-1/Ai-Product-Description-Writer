function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function HistorySidebar({ history, onLoad, onClear, onClose }) {
  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className="fixed right-0 top-0 h-full w-full max-w-sm z-50 bg-[#0d1117] border-l border-gray-800 flex flex-col shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <div>
            <h3 className="font-syne font-bold text-white">Generation History</h3>
            <p className="text-gray-500 text-xs mt-0.5">{history.length} / 10 saved</p>
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClear}
                className="btn-ghost text-xs text-red-400 border-red-900/40 hover:border-red-500/50 hover:text-red-300"
                id="clear-history-btn"
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="btn-ghost w-8 h-8 p-0 flex items-center justify-center"
              id="close-history-btn"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 opacity-50">
              <span className="text-4xl">🗂️</span>
              <p className="text-gray-500 text-sm text-center">No history yet.<br/>Generate some copy to see it here.</p>
            </div>
          ) : (
            history.map((entry) => (
              <button
                key={entry.id}
                onClick={() => onLoad(entry)}
                className="history-item text-left w-full group"
                id={`history-item-${entry.id}`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <p className="text-white text-sm font-medium leading-snug group-hover:text-amber-400 transition-colors line-clamp-1">
                    {entry.result?.seo_title || entry.input?.productName || 'Generated copy'}
                  </p>
                  <span className="badge flex-shrink-0">{entry.options?.tone}</span>
                </div>
                <p className="text-gray-600 text-xs font-mono line-clamp-1 mb-1.5">
                  {entry.result?.meta_description || 'No description'}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 text-xs font-mono">{formatDate(entry.timestamp)}</span>
                  <span className="text-amber-500 text-xs opacity-0 group-hover:opacity-100 transition-opacity">Load →</span>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>
    </>
  );
}
