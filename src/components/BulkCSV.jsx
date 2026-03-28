import { useState, useCallback } from 'react';
import { generateProductCopy } from '../claudeApi';

const CSV_COLUMNS = ['product_name', 'details', 'tone'];

function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) throw new Error('CSV must have a header row and at least one data row.');
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
  return lines.slice(1).filter(l => l.trim()).map((line, idx) => {
    const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const row = {};
    headers.forEach((h, i) => { row[h] = values[i] || ''; });
    if (!row.product_name) throw new Error(`Row ${idx + 2}: missing product_name`);
    return row;
  });
}

function exportToCSV(rows) {
  const keys = ['product_name', 'seo_title', 'meta_description', 'bullet_features',
                 'keywords', 'instagram', 'facebook', 'twitter', 'whatsapp', 'ai_insight'];
  const header = keys.join(',');
  const body = rows.map(r => {
    const res = r.result || {};
    return [
      `"${r.product_name || ''}"`,
      `"${res.seo_title || ''}"`,
      `"${res.meta_description || ''}"`,
      `"${(res.bullet_features || []).join(' | ')}"`,
      `"${res.meta_tags?.keywords || ''}"`,
      `"${res.social_copy?.instagram || ''}"`,
      `"${res.social_copy?.facebook || ''}"`,
      `"${res.social_copy?.twitter || ''}"`,
      `"${res.social_copy?.whatsapp || ''}"`,
      `"${res.ai_insight || ''}"`,
    ].join(',');
  });
  const csv = [header, ...body].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bulk_results_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function BulkCSV({ options }) {
  const [rows, setRows] = useState([]);
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | parsing | running | done | error
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [parseError, setParseError] = useState(null);

  const handleFile = useCallback((file) => {
    if (!file || !file.name.endsWith('.csv')) {
      setParseError('Please upload a CSV file.');
      return;
    }
    setParseError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = parseCSV(e.target.result);
        setRows(parsed);
        setResults([]);
        setStatus('idle');
        setProgress(0);
      } catch (err) {
        setParseError(err.message);
        setRows([]);
      }
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const runBulk = async () => {
    if (rows.length === 0) return;
    setStatus('running');
    setResults([]);
    let done = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      try {
        const result = await generateProductCopy({
          productName: row.product_name,
          details: row.details || '',
          tone: row.tone || options.tone,
          language: options.language,
          imageBase64: null,
        });
        done = [...done, { ...row, result, error: null }];
      } catch (e) {
        done = [...done, { ...row, result: null, error: e.message }];
      }
      setResults([...done]);
      setProgress(Math.round(((i + 1) / rows.length) * 100));
    }
    setStatus('done');
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Drop zone */}
      <div
        className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => document.getElementById('csv-file-input')?.click()}
      >
        <div className="text-3xl mb-2">📊</div>
        <p className="text-gray-400 font-medium text-sm">Drag & drop CSV file</p>
        <p className="text-gray-600 text-xs mt-1">Columns: product_name, details, tone</p>
        <input
          id="csv-file-input"
          type="file"
          accept=".csv"
          className="hidden"
          onChange={e => handleFile(e.target.files[0])}
        />
      </div>

      {parseError && (
        <p className="text-red-400 text-xs font-mono">{parseError}</p>
      )}

      {/* Template download */}
      <button
        className="btn-ghost text-xs flex items-center gap-1.5"
        onClick={() => {
          const csv = 'product_name,details,tone\n"Wireless Earbuds Pro","40hr battery, noise cancellation, IPX5 waterproof","Professional"\n"Bamboo Cutting Board","Eco-friendly, 18x12 inches, juice groove","Luxury"';
          const blob = new Blob([csv], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url; a.download = 'template.csv'; a.click();
          URL.revokeObjectURL(url);
        }}
        id="csv-template-btn"
      >
        ↓ Download CSV template
      </button>

      {rows.length > 0 && (
        <div className="flex items-center justify-between p-3 bg-amber-500/5 rounded-lg border border-amber-500/20">
          <span className="text-amber-400 text-sm font-mono">{rows.length} rows loaded</span>
          <button
            onClick={runBulk}
            disabled={status === 'running'}
            className="btn-primary text-sm py-2 px-4 flex items-center gap-2"
            id="run-bulk-btn"
          >
            {status === 'running' ? (
              <><div className="w-3 h-3 border border-[#06080f] border-t-transparent rounded-full animate-spin" /> Processing...</>
            ) : '✦ Run All'}
          </button>
        </div>
      )}

      {/* Progress */}
      {status === 'running' && (
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs text-gray-500 font-mono">
            <span>Processing bulk...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Results table */}
      {results.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 text-sm">{results.filter(r => r.result).length}/{results.length} succeeded</span>
            {status === 'done' && (
              <button
                onClick={() => exportToCSV(results.filter(r => r.result))}
                className="btn-primary text-xs py-2 px-3"
                id="export-csv-btn"
              >
                ↓ Export CSV
              </button>
            )}
          </div>
          <div className="overflow-x-auto rounded-lg border border-gray-800">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900/60">
                  <th className="text-left p-2 text-gray-500">#</th>
                  <th className="text-left p-2 text-gray-500">Product</th>
                  <th className="text-left p-2 text-gray-500">SEO Title</th>
                  <th className="text-left p-2 text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} className="border-b border-gray-800/50 hover:bg-gray-900/30">
                    <td className="p-2 text-gray-600">{i + 1}</td>
                    <td className="p-2 text-gray-300 max-w-[120px] truncate">{r.product_name}</td>
                    <td className="p-2 text-gray-400 max-w-[180px] truncate">{r.result?.seo_title || '—'}</td>
                    <td className="p-2">
                      {r.result ? (
                        <span className="text-green-400">✓ Done</span>
                      ) : (
                        <span className="text-red-400" title={r.error}>✗ Failed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
