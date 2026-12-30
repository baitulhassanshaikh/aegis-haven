import { useState, useRef } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Link2,
  Image as ImageIcon,
  Upload,
  Loader2,
  X,
  Search,
  EyeOff,
  Info,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';

function prepareImageForScan(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 1024;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const scale = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Could not read image file.'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to load file.'));
    reader.readAsDataURL(file);
  });
}

function getVerdictStyle(verdict) {
  if (verdict === 'HIGH RISK') {
    return {
      card: 'bg-rose-50 border-rose-200',
      badge: 'bg-rose-600 text-white',
      bar: 'bg-rose-600',
      scoreText: 'text-rose-700',
      Icon: ShieldAlert,
      iconColor: 'text-rose-600',
    };
  }
  if (verdict === 'SUSPICIOUS') {
    return {
      card: 'bg-amber-50 border-amber-200',
      badge: 'bg-amber-500 text-white',
      bar: 'bg-amber-500',
      scoreText: 'text-amber-700',
      Icon: AlertTriangle,
      iconColor: 'text-amber-600',
    };
  }
  return {
    card: 'bg-emerald-50 border-emerald-200',
    badge: 'bg-emerald-600 text-white',
    bar: 'bg-emerald-600',
    scoreText: 'text-emerald-700',
    Icon: ShieldCheck,
    iconColor: 'text-emerald-600',
  };
}

export default function ScannerPage() {
  const [tab, setTab] = useState('url');

  // URL state
  const [urlInput, setUrlInput] = useState('');
  const [urlContext, setUrlContext] = useState('');

  // Image state
  const [imagePreview, setImagePreview] = useState(null);
  const [imageName, setImageName] = useState('');
  const [imageContext, setImageContext] = useState('');
  const fileRef = useRef(null);

  // Shared result state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setError('');
    setResult(null);
  };

  const handlePickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('Image must be smaller than 15 MB.');
      return;
    }

    setError('');
    setResult(null);
    try {
      const prepared = await prepareImageForScan(file);
      setImagePreview(prepared);
      setImageName(file.name);
    } catch (err) {
      setError(err.message || 'Could not process this image.');
    }
  };

  const handleScanUrl = async (e, overrideUrl = null) => {
    if (e) e.preventDefault();
    const target = (overrideUrl !== null ? overrideUrl : urlInput).trim();
    if (!target) {
      setError('Please paste a link (URL) to check.');
      return;
    }
    if (overrideUrl !== null) setUrlInput(overrideUrl);

    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'url',
          url: target,
          context: urlContext.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Scan failed (${res.status}).`);
      }
      setResult(data);
    } catch (err) {
      setError(err.message || 'Could not scan this link right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleScanImage = async (e) => {
    e.preventDefault();
    if (!imagePreview) {
      setError('Please upload an image or screenshot first.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'image',
          image_data: imagePreview,
          context: imageContext.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Image scan failed (${res.status}).`);
      }
      setResult(data);
    } catch (err) {
      setError(err.message || 'Could not analyze this image right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError('');
    if (tab === 'url') {
      setUrlInput('');
      setUrlContext('');
    } else {
      setImagePreview(null);
      setImageName('');
      setImageContext('');
    }
  };

  const style = result ? getVerdictStyle(result.verdict) : null;
  const VerdictIcon = style?.Icon;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 py-10 px-4 pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" /> AI Phishing & Deepfake Indicator Check
          </div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
            Suspicious Link & Photo Scanner
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Paste a link or upload a suspicious screenshot/photo to check for phishing traps, fake payment slips, or visual manipulation cues before responding.
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          <button
            type="button"
            onClick={() => switchTab('url')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === 'url'
                ? 'bg-slate-950 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" /> Check Suspicious Link
          </button>
          <button
            type="button"
            onClick={() => switchTab('image')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === 'image'
                ? 'bg-slate-950 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" /> Check Photo / Deepfake
          </button>
        </div>

        {/* Input Card */}
        {tab === 'url' ? (
          <form
            onSubmit={handleScanUrl}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4"
          >
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Paste suspicious link (we do NOT open it) *
              </span>
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="e.g. https://example-verify-otp.xyz/login"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-300 focus:outline-none focus:border-teal-600"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Where did you get it? (Optional)
              </span>
              <input
                type="text"
                value={urlContext}
                onChange={(e) => setUrlContext(e.target.value)}
                placeholder="e.g. Unknown WhatsApp message promising a prize"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-teal-600"
              />
            </label>

            {/* Safe Demo Samples */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] text-slate-500 font-medium">Quick demo:</span>
              <button
                type="button"
                onClick={(e) =>
                  handleScanUrl(e, 'http://easypaisa-reward-verify.xyz/claim-otp')
                }
                disabled={loading}
                className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold hover:bg-rose-100 cursor-pointer disabled:opacity-50"
              >
                Sample Scam Link
              </button>
              <button
                type="button"
                onClick={(e) => handleScanUrl(e, 'https://wikipedia.org')}
                disabled={loading}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
              >
                Sample Safe Link
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-teal-700 hover:bg-teal-600 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing Link...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Scan Link for Phishing
                </>
              )}
            </button>
          </form>
        ) : (
          <form
            onSubmit={handleScanImage}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePickImage}
              className="hidden"
            />

            {!imagePreview ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-300 hover:border-teal-500 hover:bg-teal-50/40 rounded-2xl p-10 text-center transition cursor-pointer"
              >
                <Upload className="w-8 h-8 text-teal-600 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-800">
                  Click to upload a photo or screenshot
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  JPG, PNG, or WebP • Checks AI/deepfake artifacts, edits, and scam clues
                </p>
              </button>
            ) : (
              <div className="relative rounded-2xl border border-slate-200 bg-slate-100 p-3 flex flex-col sm:flex-row items-center gap-4">
                <img
                  src={imagePreview}
                  alt="Selected for scan"
                  className="w-36 h-36 object-cover rounded-xl border border-slate-300 bg-white"
                />
                <div className="flex-1 text-center sm:text-left">
                  <p className="text-xs font-bold text-slate-800 break-all">{imageName}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Ready for real-time visual inspection. Not saved to our database.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="mt-2.5 text-xs font-semibold text-teal-700 underline cursor-pointer"
                  >
                    Choose a different image
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setImageName('');
                    setResult(null);
                  }}
                  title="Remove image"
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                What seems suspicious about this image? (Optional)
              </span>
              <input
                type="text"
                value={imageContext}
                onChange={(e) => setImageContext(e.target.value)}
                placeholder="e.g. Stranger sent this edited photo / payment slip screenshot"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-teal-600"
              />
            </label>

            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-800">
              <EyeOff className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Youth Privacy Notice:</strong> Do not upload intimate or private personal photos. Use this tool only for suspicious screenshots, payment slips, or manipulated images you want to evaluate.
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || !imagePreview}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-teal-700 hover:bg-teal-600 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Inspecting Image...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Analyze Photo / Screenshot
                </>
              )}
            </button>
          </form>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Result Card */}
        {result && style && (
          <div className={`mt-6 rounded-2xl border p-6 shadow-sm space-y-5 ${style.card}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white border border-black/5 flex items-center justify-center shadow-xs">
                  <VerdictIcon className={`w-6 h-6 ${style.iconColor}`} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${style.badge}`}>
                      {result.verdict}
                    </span>
                    <span className="text-[11px] font-medium text-slate-600">
                      Confidence: {result.confidence}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 break-all">
                    {tab === 'url' ? result.target : imageName || 'Uploaded image'}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wide">
                  Risk Score
                </p>
                <p className={`text-3xl font-extrabold leading-none mt-0.5 ${style.scoreText}`}>
                  {result.risk_score}%
                </p>
              </div>
            </div>

            {/* Risk Meter */}
            <div className="w-full h-3 bg-white/80 rounded-full overflow-hidden border border-black/5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                style={{ width: `${Math.max(4, result.risk_score)}%` }}
              />
            </div>

            {/* Summary */}
            <div className="bg-white/80 rounded-xl p-4 border border-black/5">
              <p className="text-xs font-bold text-slate-800 mb-1">Assessment Summary</p>
              <p className="text-sm text-slate-700 leading-relaxed">{result.summary}</p>
            </div>

            {/* Indicators */}
            {Array.isArray(result.indicators) && result.indicators.length > 0 && (
              <div>
                <p className="text-xs font-bold text-slate-800 mb-2">Detected Signals</p>
                <ul className="space-y-1.5">
                  {result.indicators.map((item, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-slate-700 bg-white/75 rounded-lg px-3 py-2 border border-black/5 flex items-start gap-2"
                    >
                      <span className="font-bold text-slate-400">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recommended Action */}
            <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase text-teal-300 tracking-wide">
                  Recommended Action
                </p>
                <p className="text-xs text-slate-100 mt-1 leading-relaxed">
                  {result.recommended_action}
                </p>
              </div>
              {result.risk_score >= 50 && (
                <a
                  href="/report"
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
                >
                  Report Safely <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {/* Honesty Footer + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-600 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0" />
                {result.ai_used
                  ? 'Automated indicator check — verify critical decisions independently.'
                  : 'AI review was unavailable; result is based on passive URL structure checks only.'}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Scan Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}