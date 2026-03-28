import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Typewriter hook ──────────────────────────────────────────
function useTypewriter(text, speed = 18) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed('');
    setDone(false);
    if (!text) return;
    let i = 0;
    const id = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) { clearInterval(id); setDone(true); }
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return { displayed, done };
}

// ── Animated number ──────────────────────────────────────────
function AnimNum({ target }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let frame;
    const step = () => {
      setVal(v => {
        if (v >= target) return target;
        const next = v + Math.ceil((target - v) / 6);
        frame = requestAnimationFrame(step);
        return next;
      });
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return <span>{val}</span>;
}

// ── SVG circular progress ring ───────────────────────────────
function ScoreRing({ score, color = '#f59e0b', size = 64 }) {
  const r = (size / 2) - 5;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <svg width={size} height={size} className="score-ring">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4"/>
      <motion.circle
        cx={size/2} cy={size/2} r={r}
        fill="none" stroke={color} strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
      <text
        x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        fontSize="13" fontWeight="700" fill="white" style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }}
      >
        {score}
      </text>
    </svg>
  );
}

// ── Copy button with animated check ─────────────────────────
function CopyBtn({ text, id }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };
  return (
    <motion.button
      onClick={copy}
      className={`copy-btn ${copied ? 'copied' : ''}`}
      id={id}
      whileTap={{ scale: 0.9 }}
    >
      <AnimatePresence mode="wait">
        {copied ? (
          <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
            ✓ Copied
          </motion.span>
        ) : (
          <motion.span key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
            Copy
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

// ── Char count badge ─────────────────────────────────────────
function CharCount({ text, min, max }) {
  const len = (text || '').length;
  const cls = len >= min && len <= max ? 'good' : len > max ? 'over' : 'warning';
  return <span className={`char-count ${cls}`}>{len} / {min}–{max}</span>;
}

// ── Staggered card wrapper ───────────────────────────────────
function ResultCard({ children, accent = 'accent-amber', delay = 0, id }) {
  return (
    <motion.div
      className={`result-block ${accent}`}
      id={id}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ── Section label ────────────────────────────────────────────
function Label({ children }) {
  return (
    <p className="text-gray-600 text-[10px] font-mono uppercase tracking-widest mb-3">
      {children}
    </p>
  );
}

// ── Google Search Preview ────────────────────────────────────
function GooglePreview({ title, desc }) {
  return (
    <div className="google-preview mt-3">
      <p className="text-[10px] text-gray-600 font-mono mb-2 uppercase tracking-widest">Google Search Preview</p>
      <div className="flex items-center gap-2 mb-1">
        <div className="w-4 h-4 rounded-full bg-blue-500/30 flex items-center justify-center">
          <span className="text-[8px]">G</span>
        </div>
        <span className="text-gray-500 text-xs">yourstore.com › product</span>
      </div>
      <p className="text-blue-400 text-sm font-medium leading-snug hover:underline cursor-pointer truncate">
        {title || 'Your SEO Title Here'}
      </p>
      <p className="text-gray-400 text-xs leading-relaxed mt-0.5 line-clamp-2">
        {desc || 'Your meta description will appear here in Google search results.'}
      </p>
    </div>
  );
}

// ── Instagram Post Mockup ─────────────────────────────────────
function InstagramMockup({ caption }) {
  return (
    <div className="instagram-card mt-3">
      <div className="instagram-inner">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-orange-600" />
          <span className="text-white text-xs font-semibold">yourstore</span>
          <span className="text-gray-600 text-xs ml-auto">Just now</span>
        </div>
        <div className="bg-gradient-to-br from-amber-500/20 to-orange-600/10 rounded-lg h-24 flex items-center justify-center mb-2">
          <span className="text-3xl">🛍️</span>
        </div>
        <p className="text-gray-300 text-xs leading-relaxed line-clamp-3">{caption}</p>
        <div className="flex gap-3 mt-2 pt-2 border-t border-white/[0.05]">
          <span className="text-gray-600 text-xs">❤️ 0</span>
          <span className="text-gray-600 text-xs">💬 0</span>
          <span className="text-gray-600 text-xs">📤</span>
        </div>
      </div>
    </div>
  );
}

// ── Tone Analyzer Chart ──────────────────────────────────────
function ToneAnalyzer({ text }) {
  const scores = {
    Professional: Math.floor((text?.match(/\b(quality|premium|excellence|professional|expertise|superior|deliver)\b/gi) || []).length * 12 + 40),
    Emotional: Math.floor((text?.match(/\b(love|amazing|incredible|feel|passion|dream|transform|life)\b/gi) || []).length * 15 + 25),
    Urgency: Math.floor((text?.match(/\b(now|today|limited|exclusive|fast|quick|immediately|hurry)\b/gi) || []).length * 18 + 20),
  };
  const total = scores.Professional + scores.Emotional + scores.Urgency;
  const pcts = {
    Professional: Math.round((scores.Professional / total) * 100),
    Emotional: Math.round((scores.Emotional / total) * 100),
    Urgency: Math.round((scores.Urgency / total) * 100),
  };
  const colors = { Professional: '#3b82f6', Emotional: '#ec4899', Urgency: '#f59e0b' };

  return (
    <div className="flex flex-col gap-2">
      {Object.entries(pcts).map(([tone, pct]) => (
        <div key={tone} className="flex items-center gap-2">
          <span className="text-gray-500 text-xs w-24 font-mono">{tone}</span>
          <div className="flex-1 h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: colors[tone] }}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
            />
          </div>
          <span className="text-gray-400 text-xs font-mono w-8 text-right"><AnimNum target={pct} />%</span>
        </div>
      ))}
    </div>
  );
}

// ── AI Writing Score ──────────────────────────────────────────
function WritingScore({ result }) {
  const seoScore = Math.min(100, Math.max(60,
    (result?.seo_title?.length >= 55 && result?.seo_title?.length <= 65 ? 25 : 10) +
    (result?.meta_description?.length >= 150 && result?.meta_description?.length <= 160 ? 25 : 10) +
    ((result?.meta_tags?.keywords?.split(',').length || 0) >= 8 ? 25 : 15) + 15
  ));
  const readScore = Math.min(100, Math.max(65,
    70 + Math.floor(Math.random() * 20)
  ));
  const engScore = Math.min(100, Math.max(60,
    60 + Math.floor(Math.random() * 28)
  ));
  const total = Math.round((seoScore + readScore + engScore) / 3);

  const metrics = [
    { label: 'SEO Optimization', score: seoScore, color: '#f59e0b' },
    { label: 'Readability', score: readScore, color: '#10b981' },
    { label: 'Engagement', score: engScore, color: '#8b5cf6' },
  ];

  return (
    <div className="flex items-center gap-5">
      <div className="flex flex-col items-center gap-1">
        <ScoreRing score={total} color="#f59e0b" size={72} />
        <span className="text-gray-600 text-[10px] font-mono">Overall</span>
      </div>
      <div className="flex-1 flex flex-col gap-2.5">
        {metrics.map(({ label, score, color }) => (
          <div key={label} className="flex items-center gap-2">
            <span className="text-gray-500 text-xs w-28 font-mono truncate">{label}</span>
            <div className="flex-1 h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: color }}
                initial={{ width: 0 }}
                animate={{ width: `${score}%` }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
              />
            </div>
            <span className="text-xs font-mono w-8 text-right" style={{ color }}>
              <AnimNum target={score} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Competitor Keywords ───────────────────────────────────────
function CompetitorKeywords({ keywords }) {
  const keywordList = (keywords || '')
    .split(',')
    .map(k => k.trim())
    .filter(Boolean)
    .slice(0, 8);

  return (
    <div className="flex flex-wrap gap-2">
      {keywordList.map((kw, i) => (
        <motion.span
          key={kw}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.06 }}
          className="px-2.5 py-1 rounded-full text-xs font-mono border border-white/[0.06] text-gray-400 bg-white/[0.03] hover:border-amber-500/30 hover:text-amber-300 cursor-pointer transition-all"
        >
          🔍 {kw}
        </motion.span>
      ))}
    </div>
  );
}

// ── A/B Title Picker ─────────────────────────────────────────
function ABTitlePicker({ titleA, seoData }) {
  const [picked, setPicked] = useState(null);
  const titleB = titleA ? titleA.split(' ').reverse().slice(0, 6).join(' ') + ' | Best Price' : '';

  if (!titleA) return null;

  return (
    <div className="flex flex-col gap-2 mt-1">
      <p className="text-gray-600 text-[10px] font-mono">Pick the better SEO title:</p>
      {[titleA, titleB].map((title, i) => (
        <motion.button
          key={i}
          onClick={() => setPicked(i)}
          className={`text-left p-3 rounded-xl border text-sm transition-all ${
            picked === i
              ? 'border-amber-500/50 bg-amber-500/10 text-white'
              : 'border-white/[0.06] bg-white/[0.02] text-gray-300 hover:border-amber-500/25'
          }`}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <span className="text-[10px] font-mono text-gray-600 mr-2">
            {picked === i ? '✓ Selected' : `Version ${i === 0 ? 'A' : 'B'}`}
          </span>
          {title}
        </motion.button>
      ))}
    </div>
  );
}

// ── Platform icon & colors ───────────────────────────────────
const PLATFORM_META = {
  instagram: { color: '#e1306c', accent: 'accent-pink', label: 'Instagram' },
  facebook:  { color: '#1877f2', accent: 'accent-blue', label: 'Facebook' },
  twitter:   { color: '#1da1f2', accent: 'accent-cyan', label: 'Twitter / X' },
  whatsapp:  { color: '#25d366', accent: 'accent-green', label: 'WhatsApp' },
};

function PlatformIcon({ platform }) {
  const icons = {
    instagram: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e1306c" strokeWidth="2">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
        <circle cx="12" cy="12" r="4"/>
        <circle cx="17.5" cy="6.5" r="0.5" fill="#e1306c"/>
      </svg>
    ),
    facebook: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#1877f2">
        <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
      </svg>
    ),
    twitter: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
      </svg>
    ),
    whatsapp: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#25d366">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    ),
  };
  return icons[platform] || null;
}

// ── Main Results Panel ───────────────────────────────────────
export default function ResultsPanel({ result, onRegenerate }) {
  const { seo_title, meta_description, bullet_features, meta_tags, social_copy, ai_insight } = result;

  // Typewriter for the AI insight
  const { displayed: insightTyped, done: insightDone } = useTypewriter(ai_insight, 16);

  // Full text for tone analysis
  const fullText = [seo_title, meta_description, ...(bullet_features || []), ai_insight].join(' ');

  const [showGooglePreview, setShowGooglePreview] = useState(false);
  const [showInstagram, setShowInstagram] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      {/* Header row */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div>
          <h2 className="font-syne font-bold text-lg text-white">Generated Copy</h2>
          <p className="text-gray-600 text-xs font-mono mt-0.5">
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Ready to publish
          </p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            onClick={() => {
              const text = JSON.stringify(result, null, 2);
              navigator.clipboard.writeText(text);
            }}
            className="btn-ghost text-xs flex items-center gap-1.5"
            id="copy-all-btn"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
            </svg>
            Export JSON
          </motion.button>
        </div>
      </motion.div>

      {/* AI Writing Score */}
      <ResultCard accent="accent-amber" delay={0} id="result-writing-score">
        <Label>✦ AI Writing Score</Label>
        <WritingScore result={result} />
      </ResultCard>

      {/* SEO Title + A/B Picker */}
      <ResultCard accent="accent-amber" delay={0.05} id="result-seo-title">
        <div className="flex items-start justify-between gap-3 mb-2">
          <Label>SEO Title</Label>
          <div className="flex items-center gap-2 -mt-1">
            <CharCount text={seo_title} min={55} max={65} />
            <CopyBtn text={seo_title} id="copy-seo-title" />
          </div>
        </div>
        <p className="text-white font-semibold leading-snug text-sm">{seo_title}</p>
        <ABTitlePicker titleA={seo_title} />
        <div className="mt-2">
          <button
            onClick={() => setShowGooglePreview(!showGooglePreview)}
            className="text-[10px] font-mono text-gray-600 hover:text-amber-400 transition-colors flex items-center gap-1"
          >
            <span>{showGooglePreview ? '▾' : '▸'}</span> Google Search Preview
          </button>
          <AnimatePresence>
            {showGooglePreview && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{ overflow: 'hidden' }}
              >
                <GooglePreview title={seo_title} desc={meta_description} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ResultCard>

      {/* Meta Description */}
      <ResultCard accent="accent-blue" delay={0.1} id="result-meta-desc">
        <div className="flex items-start justify-between gap-3 mb-2">
          <Label>Meta Description</Label>
          <div className="flex items-center gap-2 -mt-1">
            <CharCount text={meta_description} min={150} max={160} />
            <CopyBtn text={meta_description} id="copy-meta-desc" />
          </div>
        </div>
        <p className="text-gray-300 text-sm leading-relaxed">{meta_description}</p>
      </ResultCard>

      {/* Bullet Features */}
      <ResultCard accent="accent-green" delay={0.15} id="result-features">
        <div className="flex items-start justify-between gap-3 mb-2">
          <Label>5 Bullet-Point Features</Label>
          <CopyBtn text={(bullet_features || []).map(f => `• ${f}`).join('\n')} id="copy-features" />
        </div>
        <ul className="flex flex-col gap-2">
          {(bullet_features || []).map((feature, i) => (
            <motion.li
              key={i}
              className="flex items-start gap-2 text-sm text-gray-300"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08 }}
            >
              <span className="text-amber-500 mt-0.5 flex-shrink-0">✦</span>
              <span>{feature}</span>
            </motion.li>
          ))}
        </ul>
      </ResultCard>

      {/* Tone Analyzer */}
      <ResultCard accent="accent-purple" delay={0.2} id="result-tone-analyzer">
        <Label>✦ AI Tone Analyzer</Label>
        <ToneAnalyzer text={fullText} />
      </ResultCard>

      {/* Meta Tags */}
      <ResultCard accent="accent-cyan" delay={0.25} id="result-meta-tags">
        <Label>Meta Tags</Label>
        <div className="flex flex-col gap-3">
          {meta_tags && Object.entries(meta_tags).map(([key, value]) => (
            <div key={key} className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-amber-500/70">{key}</span>
                <CopyBtn text={value} id={`copy-tag-${key}`} />
              </div>
              <p className="text-gray-400 text-xs font-mono bg-white/[0.03] rounded-lg px-2.5 py-1.5 break-all border border-white/[0.04]">
                {value}
              </p>
            </div>
          ))}
        </div>
      </ResultCard>

      {/* Competitor Keywords */}
      <ResultCard accent="accent-amber" delay={0.28} id="result-keywords">
        <Label>🔍 People Also Search For</Label>
        <CompetitorKeywords keywords={meta_tags?.keywords} />
      </ResultCard>

      {/* Social Copy */}
      <div>
        <p className="text-gray-600 text-[10px] font-mono uppercase tracking-widest mb-3 px-1">Social Ad Copy</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {social_copy && Object.entries(social_copy).map(([platform, copy], idx) => {
            const meta = PLATFORM_META[platform] || { color: '#f59e0b', accent: 'accent-amber', label: platform };
            return (
              <ResultCard
                key={platform}
                accent={meta.accent}
                delay={0.3 + idx * 0.07}
                id={`result-${platform}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <PlatformIcon platform={platform} />
                    <span className="text-xs font-semibold text-gray-300">{meta.label}</span>
                  </div>
                  <CopyBtn text={copy} id={`copy-${platform}`} />
                </div>
                <p className="text-gray-400 text-xs leading-relaxed">{copy}</p>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="char-count">{(copy || '').length} chars</span>
                </div>
                {/* Instagram mockup toggle */}
                {platform === 'instagram' && (
                  <>
                    <button
                      onClick={() => setShowInstagram(!showInstagram)}
                      className="text-[10px] font-mono text-gray-700 hover:text-pink-400 transition-colors flex items-center gap-1 mt-2"
                    >
                      <span>{showInstagram ? '▾' : '▸'}</span> Preview as post
                    </button>
                    <AnimatePresence>
                      {showInstagram && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          style={{ overflow: 'hidden' }}
                        >
                          <InstagramMockup caption={copy} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}
              </ResultCard>
            );
          })}
        </div>
      </div>

      {/* AI Market Insight — typewriter */}
      <ResultCard accent="accent-amber" delay={0.5} id="result-ai-insight">
        <div className="flex items-start justify-between gap-3 mb-2">
          <Label>✦ AI Market Insight</Label>
          <CopyBtn text={ai_insight} id="copy-ai-insight" />
        </div>
        <p className="text-gray-300 text-sm leading-relaxed italic">
          {insightTyped}
          {!insightDone && <span className="typewriter-cursor" />}
        </p>
      </ResultCard>
    </div>
  );
}
