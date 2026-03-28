import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BulkCSV from './BulkCSV';

const TABS = [
  { label: 'Image', icon: '🖼️' },
  { label: 'URL', icon: '🔗' },
  { label: 'Manual', icon: '✏️' },
  { label: 'Bulk CSV', icon: '📊' },
];

const TONES = [
  { label: 'Professional', emoji: '💼' },
  { label: 'Playful', emoji: '🎉' },
  { label: 'Luxury', emoji: '💎' },
  { label: 'Minimalist', emoji: '⬜' },
  { label: 'Urgent', emoji: '⚡' },
];

const LANGUAGES = [
  { label: 'English', flag: '🇺🇸' },
  { label: 'Hindi', flag: '🇮🇳' },
  { label: 'Spanish', flag: '🇪🇸' },
  { label: 'French', flag: '🇫🇷' },
  { label: 'German', flag: '🇩🇪' },
  { label: 'Chinese', flag: '🇨🇳' },
  { label: 'Arabic', flag: '🇸🇦' },
  { label: 'Japanese', flag: '🇯🇵' },
];

export default function InputPanel({ options, setOptions, onGenerate, generating }) {
  const [activeTab, setActiveTab] = useState(0);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [url, setUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [productName, setProductName] = useState('');
  const [details, setDetails] = useState('');
  const fileInputRef = useRef(null);

  const handleImageFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please upload a valid image file.');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleImageFile(file);
  }, [handleImageFile]);

  const handleUrlChange = (val) => {
    setUrl(val);
    try {
      const u = new URL(val);
      setFaviconUrl(`https://www.google.com/s2/favicons?domain=${u.hostname}&sz=32`);
    } catch {
      setFaviconUrl('');
    }
  };

  const handleGenerate = async () => {
    let inputData = {};
    if (activeTab === 0) {
      if (!imageFile && !imagePreview) { alert('Please upload a product image first.'); return; }
      const base64Data = imagePreview.split(',')[1];
      const mediaType = imagePreview.split(';')[0].split(':')[1] || 'image/jpeg';
      inputData = { imageBase64: { data: base64Data, mediaType }, productName: '', details: '' };
    } else if (activeTab === 1) {
      if (!url.trim()) { alert('Please enter a product URL.'); return; }
      inputData = { productName: url, details: `Product URL: ${url}`, imageBase64: null };
    } else if (activeTab === 2) {
      if (!productName.trim()) { alert('Please enter a product name.'); return; }
      inputData = { productName, details, imageBase64: null };
    }
    onGenerate(inputData);
  };

  const detailsRemaining = 1000 - details.length;
  const isOverLimit = details.length > 1000;

  return (
    <div className="flex flex-col gap-5">
      {/* Title */}
      <div>
        <h2 className="font-syne font-bold text-xl text-white">Generate Copy</h2>
        <p className="text-gray-600 text-xs mt-0.5 font-mono">AI-powered ecommerce descriptions</p>
      </div>

      {/* Tone selector — card grid */}
      <div>
        <label className="text-gray-500 text-[10px] mb-2 block font-mono uppercase tracking-widest">Tone</label>
        <div className="grid grid-cols-5 gap-1.5">
          {TONES.map(({ label, emoji }) => (
            <motion.button
              key={label}
              onClick={() => setOptions(o => ({ ...o, tone: label }))}
              className={`tone-card ${options.tone === label ? 'active' : ''}`}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              id={`tone-${label.toLowerCase()}`}
            >
              <div className="text-lg mb-0.5">{emoji}</div>
              <div className="text-[10px] leading-tight">{label}</div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Language selector */}
      <div>
        <label className="text-gray-500 text-[10px] mb-2 block font-mono uppercase tracking-widest">Language</label>
        <div className="grid grid-cols-4 gap-1.5">
          {LANGUAGES.map(({ label, flag }) => (
            <motion.button
              key={label}
              onClick={() => setOptions(o => ({ ...o, language: label }))}
              className={`tone-card ${options.language === label ? 'active' : ''}`}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              id={`lang-${label.toLowerCase()}`}
            >
              <div className="text-base mb-0.5">{flag}</div>
              <div className="text-[10px] leading-tight">{label}</div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Tab nav with sliding indicator */}
      <div className="relative flex gap-1 p-1 bg-black/30 rounded-xl border border-white/[0.05] overflow-x-auto">
        {TABS.map((tab, i) => (
          <button
            key={tab.label}
            onClick={() => setActiveTab(i)}
            className={`tab-button flex-shrink-0 flex items-center gap-1.5 ${activeTab === i ? 'active' : ''}`}
            id={`tab-${tab.label.toLowerCase().replace(/\s/g, '-')}`}
          >
            <span className="text-sm">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {/* Image tab */}
          {activeTab === 0 && (
            <div className="flex flex-col gap-3">
              <div
                className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onClick={() => fileInputRef.current?.click()}
              >
                {imagePreview ? (
                  <div className="flex flex-col items-center gap-3">
                    <motion.img
                      src={imagePreview}
                      alt="Product preview"
                      className="max-h-44 max-w-full rounded-xl object-contain shadow-lg"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    />
                    <button
                      onClick={(e) => { e.stopPropagation(); setImageFile(null); setImagePreview(null); }}
                      className="text-red-400/70 text-xs hover:text-red-400 transition-colors font-mono"
                    >
                      × Remove image
                    </button>
                  </div>
                ) : (
                  <>
                    <motion.div
                      className="text-5xl mb-3"
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      🖼️
                    </motion.div>
                    <p className="text-gray-400 font-medium text-sm">Drag & drop product image</p>
                    <p className="text-gray-700 text-xs mt-1">or click to browse · PNG, JPG, WEBP</p>
                  </>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                onChange={(e) => e.target.files[0] && handleImageFile(e.target.files[0])} />
            </div>
          )}

          {/* URL tab */}
          {activeTab === 1 && (
            <div className="flex flex-col gap-3">
              <label className="text-gray-500 text-[10px] font-mono uppercase tracking-widest">Product URL</label>
              <div className="relative">
                {faviconUrl && (
                  <motion.img
                    src={faviconUrl}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    alt=""
                  />
                )}
                <input
                  type="url"
                  value={url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://example.com/product/awesome-widget"
                  className="input-field"
                  style={{ paddingLeft: faviconUrl ? '2.5rem' : '1rem' }}
                  id="url-input"
                />
              </div>
              <p className="text-gray-700 text-xs font-mono">
                Paste any product page URL — AI will extract key information.
              </p>
            </div>
          )}

          {/* Manual tab */}
          {activeTab === 2 && (
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-gray-500 text-[10px] font-mono uppercase tracking-widest mb-1.5 block">Product Name</label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="e.g. Wireless Noise-Cancelling Headphones Pro"
                  className="input-field"
                  id="product-name-input"
                  maxLength={120}
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-gray-500 text-[10px] font-mono uppercase tracking-widest">Product Details</label>
                  <motion.span
                    className={`font-mono text-[10px] ${isOverLimit ? 'text-red-400' : detailsRemaining < 100 ? 'text-amber-400' : 'text-gray-700'}`}
                    key={details.length}
                    animate={{ scale: [1.1, 1] }}
                    transition={{ duration: 0.15 }}
                  >
                    {details.length} / 1000
                  </motion.span>
                </div>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Describe features, materials, target audience, unique selling points, price range, competitors..."
                  className="input-field resize-none"
                  id="product-details-input"
                  rows={5}
                  maxLength={1000}
                />
              </div>
            </div>
          )}

          {/* Bulk CSV tab */}
          {activeTab === 3 && <BulkCSV options={options} />}
        </motion.div>
      </AnimatePresence>

      {/* Generate button */}
      {activeTab !== 3 && (
        <motion.button
          onClick={handleGenerate}
          disabled={generating}
          className={`btn-primary w-full flex items-center justify-center gap-2.5 py-4 text-base ${!generating ? 'btn-glow' : ''}`}
          id="generate-btn"
          whileHover={!generating ? { scale: 1.02 } : {}}
          whileTap={!generating ? { scale: 0.98 } : {}}
        >
          {generating ? (
            <>
              <motion.div
                className="w-4 h-4 border-2 border-[#06080f] border-t-transparent rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
              />
              <span style={{ position: 'relative', zIndex: 1 }}>Generating magic...</span>
            </>
          ) : (
            <>
              <span style={{ position: 'relative', zIndex: 1 }}>✦</span>
              <span style={{ position: 'relative', zIndex: 1 }}>Generate Copy</span>
            </>
          )}
        </motion.button>
      )}
    </div>
  );
}
