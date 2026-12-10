import React, { useEffect, useState } from 'react';
import { Link2, Copy, Check, MessageSquareText, Sparkles } from 'lucide-react';
import {
  COUPLE,
  PREFIXES,
  type Prefix,
  buildDisplayName,
  buildGreeting,
  buildGuestLink,
  buildInvitationMessage,
} from './guestLink';

type Generated = { displayName: string; link: string; message: string };

// navigator.clipboard needs HTTPS (or localhost); fall back to execCommand elsewhere.
const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  }
};

export default function Admin() {
  const [prefix, setPrefix] = useState<Prefix>('Mr.');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Invitation Links · ${COUPLE.bride} & ${COUPLE.groom}`;
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  const previewName = buildDisplayName(prefix, guestName);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = buildDisplayName(prefix, guestName);
    if (!displayName) return;
    const link = buildGuestLink(window.location.origin, displayName);
    setGenerated({ displayName, link, message: buildInvitationMessage(displayName, link) });
  };

  // Editing the form after generating means the old link no longer matches: require a fresh one.
  const onPrefixChange = (value: Prefix) => {
    setPrefix(value);
    setGenerated(null);
  };
  const onNameChange = (value: string) => {
    setGuestName(value);
    setGenerated(null);
  };

  const handleCopy = async (kind: 'link' | 'message') => {
    if (!generated) return;
    const ok = await copyText(kind === 'link' ? generated.link : generated.message);
    setToast(ok ? (kind === 'link' ? 'Link copied!' : 'Message copied!') : 'Copy failed. Please copy manually.');
  };

  const fieldClass =
    'w-full rounded-[10px] border border-[#b98a2f]/45 bg-[#fcf8ee] px-4 py-3 text-[#5a4a33] placeholder:text-[#b9a888] focus:border-[#8c6420] focus:outline-none focus:ring-1 focus:ring-[#b98a2f]/40 transition-colors';
  const labelClass = 'text-[0.9rem] font-semibold text-[#8c6420]';
  const copyButtonClass =
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div
      className="h-[100dvh] overflow-y-auto px-4 py-12"
      style={{ background: 'rgba(237, 223, 184, 0.4)', fontFamily: "'Abhaya Libre', Arial, sans-serif" }}
    >
      <div className="mx-auto max-w-xl rounded-[28px] bg-gradient-to-b from-[#e7cf8c] via-[#b98a2f] to-[#8c6420] p-[1.5px] shadow-[0_40px_80px_-40px_rgba(120,86,30,0.6)]">
        <div className="rounded-[26.5px] bg-[#fcf8ee] p-6 md:p-10">
          <h1
            className="flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[0.34em] text-[#8c6420]"
            style={{ fontFamily: "'Montserrat', Arial, sans-serif" }}
          >
            <Link2 className="h-5 w-5 text-[#b98a2f]" />
            Invitation Link Generator
          </h1>
          <p className="mt-2 mb-8 text-center text-[#8a7a60]">
            {COUPLE.bride} &amp; {COUPLE.groom}
          </p>

          <form onSubmit={handleGenerate} className="space-y-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="prefix" className={labelClass}>
                Select Prefix
              </label>
              <select
                id="prefix"
                value={prefix}
                onChange={(e) => onPrefixChange(e.target.value as Prefix)}
                className={fieldClass}
              >
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="guest-name" className={labelClass}>
                Guest Name
              </label>
              <input
                id="guest-name"
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => onNameChange(e.target.value)}
                className={fieldClass}
                autoComplete="off"
                required
              />
            </div>

            {previewName && (
              <div className="rounded-2xl border border-dashed border-[#b98a2f]/45 bg-[#b98a2f]/[0.06] px-5 py-4 text-center">
                <p className="text-[0.75rem] uppercase tracking-[0.3em] text-[#b98a2f]" style={{ fontFamily: "'Montserrat', Arial, sans-serif" }}>
                  Preview
                </p>
                <p className="mt-1 text-xl font-bold text-[#8c6420]">{buildGreeting(previewName)}</p>
                <p className="mt-1 text-[0.95rem] text-[#8a7a60]">
                  We cordially invite <span className="font-semibold text-[#8c6420]">{previewName}</span> to celebrate
                  our special day with us.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={!previewName}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-br from-[#b98a2f] to-[#8c6420] py-4 text-[1.02rem] font-bold text-[#fdf8ec] shadow-[0_14px_30px_-12px_rgba(120,86,30,0.6)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              <Sparkles className="h-4 w-4" />
              Generate Link
            </button>
          </form>

          <div className="mt-8 space-y-4">
            {generated && (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className={labelClass}>Generated Link</span>
                  <a
                    href={generated.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all rounded-[10px] border border-[#b98a2f]/45 bg-white/70 px-4 py-3 font-mono text-[0.85rem] text-[#8c6420] underline-offset-4 hover:underline"
                  >
                    {generated.link}
                  </a>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className={labelClass}>Message</span>
                  <pre
                    className="whitespace-pre-wrap break-words rounded-2xl border border-[#b98a2f]/35 bg-white/70 p-5 text-[0.95rem] leading-[1.8] text-[#5a4a33]"
                    style={{ fontFamily: 'inherit' }}
                  >
                    {generated.message}
                  </pre>
                </div>
              </>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={!generated}
                onClick={() => handleCopy('link')}
                className={`${copyButtonClass} border border-[#b98a2f]/50 text-[#8c6420] enabled:hover:bg-[#b98a2f]/10`}
              >
                <Copy className="h-4 w-4" />
                Copy Link Only
              </button>
              <button
                type="button"
                disabled={!generated}
                onClick={() => handleCopy('message')}
                className={`${copyButtonClass} bg-gradient-to-br from-[#b98a2f] to-[#8c6420] text-[#fdf8ec] shadow-[0_10px_20px_-12px_rgba(120,86,30,0.7)] enabled:hover:-translate-y-0.5`}
              >
                <MessageSquareText className="h-4 w-4" />
                Copy Full Message
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-8 left-1/2 z-50 -translate-x-1/2 transition-all duration-300 ${
          toast ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        {toast && (
          <span className="inline-flex items-center gap-2 rounded-full bg-[#3a2a14] px-5 py-2.5 text-sm font-semibold text-[#f3dfa6] shadow-lg">
            <Check className="h-4 w-4" />
            {toast}
          </span>
        )}
      </div>
    </div>
  );
}
