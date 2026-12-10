import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, MapPin, Calendar, Clock, Send, Heart, X, NotebookPen, Flower2 } from "lucide-react";
import { COUPLE, readGuestFromPath } from "./guestLink";

// Apps Script web app that writes RSVPs and wishes to the Google Sheet (see google-apps-script/Code.gs).
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyY4tr9tnZ-8DCTD7ei8kVHYKn_cOyH2jG2lsgirpPj52u13Xhb2BEpHwCtitoqtY-S/exec";

const INVITATION = {
  couple: COUPLE,
  date: {
    displayNumeric: "10 . 01 . 2027",
    displayLong: "Sunday, 10th January 2027",
    upper: "2027 JANUARY 10 SUNDAY",
    countdownTarget: "2027-01-10T10:04:00+05:30",
  },
  time: {
    start: "10:00 AM",
    end: "04:00 PM",
    poruwa: "10:04 AM",
    registration: "9:30 AM",
  },
  venue: {
    name: "Far-Inn Village Hotel",
    city: "Chilaw",
    mapQuery: "Far Inn Village Hotel, Chilaw, Sri Lanka",
    googleMapsLink: "https://maps.app.goo.gl/MZ9cC1hij3T3F8tk7",
  },
} as const;

const MAX_RSVP_GUESTS = 10;
const backgroundMusic = "/ssstik.io_1787238853044.mp3";

const GoldDivider = ({ light = false }: { light?: boolean }) => (
  <div className="mt-4 flex items-center justify-center gap-3" aria-hidden="true">
    <div className={`h-px w-12 bg-gradient-to-r from-transparent ${light ? "to-[#d8b45f]" : "to-[#b98a2f]"}`} />
    <div className={`w-2 h-2 rotate-45 bg-gradient-to-b ${light ? "from-[#f3dfa6] to-[#b98a2f]" : "from-[#d8b45f] to-[#8c6420]"}`} />
    <div className={`h-px w-12 bg-gradient-to-l from-transparent ${light ? "to-[#d8b45f]" : "to-[#b98a2f]"}`} />
  </div>
);

function FloatingPetals() {
  const [isLowPowerMode, setIsLowPowerMode] = useState(false);
  const [petals, setPetals] = useState<
    Array<{ id: number; x: number; size: number; rotation: number; duration: number; delay: number; color: string; drift: number }>
  >([]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    setIsLowPowerMode(reduceMotion || isMobile);
    if (reduceMotion) return;

    const colors = ["#e7cf8c", "#a2c5a0", "#c5a059", "#d4af37", "#584625"];
    setPetals(
      Array.from({ length: isMobile ? 10 : 18 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: Math.random() * 7 + 7,
        rotation: Math.random() * 360,
        duration: Math.random() * 11 + 16,
        delay: Math.random() * 20,
        color: colors[Math.floor(Math.random() * colors.length)],
        drift: Math.random() * 24 - 12,
      })),
    );
  }, []);

  return (
    <div className={`pointer-events-none fixed inset-0 overflow-hidden z-40 ${isLowPowerMode ? "opacity-70" : ""}`}>
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          className="absolute drop-shadow-[0_2px_10px_rgba(27,67,50,0.3)]"
          style={{ color: petal.color }}
          initial={{ x: `${petal.x}vw`, y: "-10vh", rotate: petal.rotation, opacity: 0 }}
          animate={{
            y: "110vh",
            x: `${petal.x + petal.drift}vw`,
            rotate: petal.rotation + (isLowPowerMode ? 360 : 720),
            opacity: [0, 0.9, 0.8, 0],
          }}
          transition={{
            duration: isLowPowerMode ? petal.duration * 1.2 : petal.duration,
            repeat: Infinity,
            delay: petal.delay,
            ease: "linear",
          }}
        >
          <svg width={petal.size} height={petal.size} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12,2C12,2 10,6 10,10C10,14 12,22 12,22C12,22 14,14 14,10C14,6 12,2 12,2Z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

function CountdownTimer() {
  const targetDate = new Date(INVITATION.date.countdownTarget).getTime();
  const [timeLeft, setTimeLeft] = useState(targetDate - Date.now());

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(targetDate - Date.now()), 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const stats = [
    { label: "Days", value: Math.floor(timeLeft / 86_400_000) },
    { label: "Hours", value: Math.floor((timeLeft % 86_400_000) / 3_600_000) },
    { label: "Minutes", value: Math.floor((timeLeft % 3_600_000) / 60_000) },
    { label: "Seconds", value: Math.floor((timeLeft % 60_000) / 1000) },
  ];

  return (
    <div className="mx-auto mt-8 grid w-full max-w-lg grid-cols-4 gap-2.5 sm:gap-4">
      {stats.map((stat, i) => {
        const value = Math.max(0, stat.value).toString().padStart(2, "0");
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.6 }}
            className="flex aspect-[3/4] flex-col items-center justify-center rounded-2xl px-1 bg-[#fcf8ee] border border-[#b98a2f]/40 shadow-[0_14px_30px_-22px_rgba(120,86,30,0.55),inset_0_1px_0_rgba(255,255,255,0.7)]"
          >
            <div className="relative flex h-[1.35em] items-center justify-center overflow-hidden text-[clamp(1.7rem,6.5vw,3.1rem)]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={value}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.35 }}
                  className="countdown-number block tabular-nums leading-[1.2] font-semibold text-[#8c6420]"
                >
                  {value}
                </motion.span>
              </AnimatePresence>
            </div>
            <span className="my-2 h-px w-7 bg-[#d8b45f]" aria-hidden="true" />
            <span className="label-latin text-[0.6rem] sm:text-[0.68rem] uppercase tracking-[0.15em] font-semibold text-[#8a7a60]">
              {stat.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

const INTRO_VIDEO = "/gemini_generated_video_aa2e39e8.mp4";
const INTRO_POSTER = "/envelope-poster.jpg";

function EnvelopeIntro({
  guestName,
  onStart,
  onOpen,
}: {
  guestName: string | null;
  onStart: () => void;
  onOpen: () => void;
}) {
  const [started, setStarted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const finished = useRef(false);
  const fallback = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(fallback.current), []);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    clearTimeout(fallback.current);
    onOpen();
  };

  const open = () => {
    if (started) return;
    setStarted(true);
    onStart();
    const video = videoRef.current;
    // If the video cannot play (or stalls), still open the invitation.
    fallback.current = window.setTimeout(finish, 9000);
    if (!video) return finish();
    video.play().catch(finish);
  };

  return (
    <motion.div
      key="envelope-stage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.9 } }}
      className="fixed inset-0 z-[100] cursor-pointer select-none overflow-hidden bg-[#f3e9dc]"
      onClick={open}
      role="button"
      tabIndex={0}
      aria-label="Open the invitation"
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && open()}
    >
      <video
        ref={videoRef}
        src={INTRO_VIDEO}
        poster={INTRO_POSTER}
        muted
        playsInline
        preload="auto"
        onEnded={finish}
        className="absolute inset-0 h-full w-full object-cover"
      />

      <motion.div
        animate={{ opacity: started ? 0 : 1, y: started ? 10 : 0 }}
        transition={{ duration: 0.5 }}
        className="pointer-events-none absolute inset-x-0 bottom-[9%] z-10 flex flex-col items-center px-6 text-center"
      >
        <p className="script-name px-3 text-3xl md:text-4xl leading-[1.3] text-[#b98a2f]">
          {guestName ? `Dear ${guestName}` : "You are invited"}
        </p>
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          className="label-latin mt-5 text-[0.65rem] uppercase tracking-[0.4em] text-[#8a7a60]"
        >
          Tap the seal to open
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

export default function WeddingInvitation() {
  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasAttemptedAutoplay, setHasAttemptedAutoplay] = useState(false);
  const [guestName] = useState(() => readGuestFromPath(window.location.pathname));

  const [rsvpForm, setRsvpForm] = useState({ name: guestName ?? "", attending: true, guestCount: 1 });
  const [rsvpStatus, setRsvpStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [rsvpError, setRsvpError] = useState("");

  const audioRef = useRef<HTMLAudioElement>(null);

  const submitToGoogleSheet = async (payload: Record<string, string>) => {
    if (!GOOGLE_SCRIPT_URL) throw new Error("RSVP is not connected yet. Please try again later.");

    const response = await fetch(GOOGLE_SCRIPT_URL, { method: "POST", body: new URLSearchParams(payload) });
    if (!response.ok) throw new Error("Could not send your reply. Please try again.");

    const result = await response.json().catch(() => ({ ok: true }));
    if (result && result.ok === false) throw new Error(result.error || "Could not send your reply. Please try again.");
  };

  const updateRsvp = (patch: Partial<typeof rsvpForm>) => {
    setRsvpStatus("idle");
    setRsvpForm((prev) => ({ ...prev, ...patch }));
  };

  const handleRsvpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!rsvpForm.name.trim()) {
      setRsvpError("Please enter your name.");
      setRsvpStatus("error");
      return;
    }

    setRsvpStatus("sending");
    try {
      await submitToGoogleSheet({
        action: "rsvp",
        name: rsvpForm.name.trim(),
        attending: rsvpForm.attending ? "yes" : "no",
        guests: rsvpForm.attending ? String(rsvpForm.guestCount) : "0",
        message: "",
        invitedAs: guestName ?? "",
      });
      setRsvpStatus("success");
      setRsvpForm({ name: guestName ?? "", attending: true, guestCount: 1 });
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : "Could not send your reply. Please try again.");
      setRsvpStatus("error");
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play().catch(() => {});
    setIsPlaying(!isPlaying);
  };

  const startMusic = () => {
    if (audioRef.current && !isPlaying) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  useEffect(() => {
    if (isOpened && !isPlaying && !hasAttemptedAutoplay && audioRef.current) {
      setHasAttemptedAutoplay(true);
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          const playOnInteraction = () => {
            audioRef.current
              ?.play()
              .then(() => {
                setIsPlaying(true);
                window.removeEventListener("click", playOnInteraction);
              })
              .catch(() => {});
          };
          window.addEventListener("click", playOnInteraction);
        });
    }
  }, [isOpened, isPlaying, hasAttemptedAutoplay]);


  return (
    <main
      className={`dl-manel-bold h-[100dvh] w-full bg-white transition-all duration-1000 ${
        isOpened ? "overflow-y-auto overflow-x-hidden" : "overflow-hidden flex items-center justify-center"
      } relative scroll-smooth`}
    >
      <FloatingPetals />

      <AnimatePresence mode="wait">
        {!isOpened ? (
          <EnvelopeIntro
            key="envelope"
            guestName={guestName}
            onStart={startMusic}
            onOpen={() => {
              setIsOpened(true);
            }}
          />
        ) : (
          <motion.div
            key="website-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="website-shell relative z-20 w-full"
          >
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => setIsOpened(false)}
              aria-label="Close invitation"
              title="Close"
              className="fixed top-6 right-6 z-50 grid h-10 w-10 place-items-center bg-white/85 backdrop-blur-md rounded-full shadow-lg border border-[#b98a2f]/30 text-[#8c6420] hover:bg-[#b98a2f] hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </motion.button>

            {/* Hero */}
            <section className="w-full relative flex items-center justify-center overflow-hidden min-h-[100dvh] px-6 pt-28 md:pt-24 pb-[42vw] md:pb-[230px] bg-[radial-gradient(ellipse_at_top,#fffaf0_0%,#f6ead2_55%,#ead7b0_100%)]">
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] max-w-[140vw] rounded-full bg-[#fffdf7] blur-3xl opacity-80"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.18]"
                style={{ backgroundImage: "radial-gradient(#b98a2f 0.8px, transparent 0.8px)", backgroundSize: "22px 22px" }}
                aria-hidden="true"
              />
              <div className="pointer-events-none absolute inset-3 md:inset-6 border border-[#b98a2f]/35" aria-hidden="true" />
              <div className="pointer-events-none absolute inset-[18px] md:inset-[30px] border border-[#b98a2f]/15" aria-hidden="true" />

              <motion.img
                src="/hero-procession.webp"
                alt=""
                aria-hidden="true"
                draggable={false}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 1.2 }}
                className="pointer-events-none select-none absolute bottom-0 left-1/2 -translate-x-1/2 z-0 w-[115vw] md:w-[760px] drop-shadow-[0_-6px_16px_rgba(120,86,30,0.25)]"
              />

              {["left-[14%] top-[22%]", "right-[16%] top-[30%]", "left-[20%] bottom-[24%]", "right-[12%] bottom-[30%]", "left-1/2 top-[11%]"].map(
                (position, i) => (
                  <motion.div
                    key={position}
                    animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.8, 1.1, 0.8] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.6, ease: "easeInOut" }}
                    className={`pointer-events-none absolute ${position}`}
                    aria-hidden="true"
                  >
                    <Sparkles className="h-4 w-4 text-[#c9a24c]" />
                  </motion.div>
                ),
              )}

              <div className="pointer-events-none absolute inset-x-6 top-[18px] md:top-[30px] z-0 flex justify-center" aria-hidden="true">
                <div className="relative w-full max-w-[440px]">
                  {["left-0 -translate-x-[38%]", "right-0 translate-x-[38%] -scale-x-100"].map((position, i) => (
                    <motion.img
                      key={position}
                      src="/hero-shields.webp"
                      alt=""
                      draggable={false}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + i * 0.15, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                      className={`select-none absolute top-0 w-[72%] max-w-[330px] drop-shadow-[0_14px_24px_rgba(120,86,30,0.35)] ${position}`}
                    />
                  ))}
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full max-w-[440px]"
              >
                <div className="relative rounded-t-full border border-[#b98a2f]/60 p-2.5 md:p-3">
                  <div className="rounded-t-full border border-[#b98a2f]/30 bg-[#fffcf5] px-6 pt-20 pb-12 md:pt-16 md:pb-10 text-center shadow-[0_40px_80px_-50px_rgba(120,86,30,0.6)]">
                    <span className="label-latin block text-[0.62rem] uppercase tracking-[0.4em] text-[#b98a2f]">The Wedding Of</span>

                    <motion.h1
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.9 }}
                      className="script-name mt-5 px-2 text-6xl sm:text-7xl leading-[1.3] bg-gradient-to-b from-[#d8b45f] via-[#b98a2f] to-[#8c6420] bg-clip-text text-transparent"
                    >
                      {INVITATION.couple.bride}
                    </motion.h1>

                    <div className="my-2 flex items-center justify-center gap-4" aria-hidden="true">
                      <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#b98a2f]" />
                      <Heart className="h-4 w-4 text-[#b98a2f] fill-[#b98a2f]" />
                      <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#b98a2f]" />
                    </div>

                    <motion.h1
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5, duration: 0.9 }}
                      className="script-name px-2 text-6xl sm:text-7xl leading-[1.3] bg-gradient-to-b from-[#d8b45f] via-[#b98a2f] to-[#8c6420] bg-clip-text text-transparent"
                    >
                      {INVITATION.couple.groom}
                    </motion.h1>

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.8, duration: 0.9 }}
                      className="mt-8 flex flex-col items-center"
                    >
                      <span className="label-latin pl-[0.45em] text-xs md:text-sm uppercase tracking-[0.45em] text-[#b98a2f]">
                        Sunday
                      </span>
                      <div className="mt-3 grid w-full max-w-[300px] md:max-w-[360px] grid-cols-[1fr_auto_1fr] items-center">
                        <span className="label-latin border-y border-[#b98a2f]/50 py-2 pr-3 text-right text-[0.78rem] md:text-base uppercase tracking-[0.22em] text-[#8c6420]">
                          January
                        </span>
                        <span className="countdown-number border-x border-[#b98a2f]/60 px-4 md:px-5 text-5xl md:text-6xl leading-none bg-gradient-to-b from-[#d8b45f] via-[#b98a2f] to-[#8c6420] bg-clip-text text-transparent">
                          10
                        </span>
                        <span className="label-latin border-y border-[#b98a2f]/50 py-2 pl-3 text-left text-[0.78rem] md:text-base uppercase tracking-[0.22em] text-[#8c6420]">
                          2027
                        </span>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </section>

            {/* Invitation card */}
            <section
              id="details"
              className="relative pt-8 md:pt-20 pb-12 md:pb-32 w-full flex flex-col items-center overflow-hidden"
              style={{ backgroundImage: 'url("/vintage_paper.png")', backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}
            >
              <div className="max-w-[1100px] w-full flex flex-col items-center text-center relative z-20 px-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center mb-16 space-y-6 w-full"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="relative z-20 mx-auto mt-4 flex justify-center"
                  >
                    <div
                      className="pointer-events-none absolute left-1/2 bottom-6 -translate-x-1/2 w-[260px] h-[260px] md:w-[340px] md:h-[340px] rounded-full bg-[radial-gradient(circle,rgba(216,180,95,0.45)_0%,rgba(216,180,95,0.12)_55%,transparent_72%)]"
                      aria-hidden="true"
                    />
                    <img
                      src="/Traditional_Wedding_Couple_Portrait-removebg-preview.png"
                      alt={`${INVITATION.couple.bride} and ${INVITATION.couple.groom}`}
                      className="relative h-72 md:h-96 w-auto object-contain [mask-image:linear-gradient(to_bottom,black_82%,transparent)]"
                    />
                  </motion.div>

                  <div className="relative z-10 w-full max-w-[600px] mx-auto -mt-24 md:-mt-32 rounded-[160px_160px_28px_28px] p-[1.5px] bg-gradient-to-b from-[#e7cf8c] via-[#b98a2f] to-[#8c6420] shadow-[0_40px_80px_-40px_rgba(120,86,30,0.6)]">
                    <div className="relative rounded-[158px_158px_26.5px_26.5px] bg-[#fcf8ee]/95 px-6 pt-36 pb-12 md:px-14 md:pt-48 md:pb-14 flex flex-col items-center leading-relaxed">
                      <div className="pointer-events-none absolute inset-2.5 rounded-[148px_148px_20px_20px] border border-[#b98a2f]/25" aria-hidden="true" />
                      <div className="pointer-events-none absolute bottom-5 left-5 h-7 w-7 border-b border-l border-[#b98a2f]/50 rounded-bl-lg" aria-hidden="true" />
                      <div className="pointer-events-none absolute bottom-5 right-5 h-7 w-7 border-b border-r border-[#b98a2f]/50 rounded-br-lg" aria-hidden="true" />

                      {[
                        <div key="names" className="flex flex-col items-center">
                          <h2 className="script-name px-2 text-[3rem] md:text-[3.8rem] leading-[1.25] bg-gradient-to-b from-[#d8b45f] via-[#b98a2f] to-[#8c6420] bg-clip-text text-transparent">
                            {INVITATION.couple.bride}
                          </h2>
                          <span className="script-name text-3xl text-[#b98a2f]">&amp;</span>
                          <h2 className="script-name px-2 text-[3rem] md:text-[3.8rem] leading-[1.25] bg-gradient-to-b from-[#d8b45f] via-[#b98a2f] to-[#8c6420] bg-clip-text text-transparent">
                            {INVITATION.couple.groom}
                          </h2>
                          <GoldDivider />
                        </div>,

                        <div key="families" className="label-latin mt-8 text-[0.72rem] md:text-[0.8rem] uppercase tracking-[0.28em] leading-[2.1] text-[#6b5a40]">
                          Together with their families
                          <br />
                          {guestName ? "request the pleasure of the presence of" : "request the pleasure of your presence"}
                        </div>,

                        guestName ? (
                          <div
                            key="guest"
                            className="mt-6 w-full rounded-2xl border border-dashed border-[#b98a2f]/45 bg-[#b98a2f]/[0.06] px-5 py-5 md:px-8"
                          >
                            <p className="script-name text-[2.1rem] md:text-[2.6rem] leading-[1.3] text-[#8c6420] break-words">{guestName}</p>
                          </div>
                        ) : (
                          <React.Fragment key="guest" />
                        ),

                        <div key="celebrate" className="label-latin mt-6 text-[0.72rem] md:text-[0.8rem] uppercase tracking-[0.28em] text-[#6b5a40]">
                          to celebrate our wedding
                        </div>,
                      ].map((block, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 14 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.12, duration: 0.7 }}
                          className="relative w-full flex justify-center"
                        >
                          {block}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Date / time / venue summary */}
                <div className="relative w-full flex flex-col items-center justify-center my-8 md:my-12 mb-12 md:mb-24">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="mb-8 md:mb-10 text-center"
                  >
                    <span className="mb-2 label-latin block text-[0.66rem] uppercase tracking-[0.34em] text-[#b98a2f]">Programme</span>
                    <h2 className="script-name px-2 leading-[1.3] text-[#8c6420] text-[clamp(2.2rem,6vw,3.2rem)]">The Celebration</h2>
                    <GoldDivider />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9 }}
                    className="relative z-20 w-full max-w-[560px] rounded-[28px] p-[1.5px] bg-gradient-to-b from-[#e7cf8c] via-[#b98a2f] to-[#8c6420] shadow-[0_40px_80px_-40px_rgba(120,86,30,0.6)]"
                  >
                    <div className="relative rounded-[26.5px] bg-[#fcf8ee] px-6 py-10 md:px-12 md:py-12 text-center">
                      <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#b98a2f]/25" aria-hidden="true" />
                      <div className="pointer-events-none absolute top-5 left-5 h-7 w-7 border-t border-l border-[#b98a2f]/50 rounded-tl-lg" aria-hidden="true" />
                      <div className="pointer-events-none absolute top-5 right-5 h-7 w-7 border-t border-r border-[#b98a2f]/50 rounded-tr-lg" aria-hidden="true" />
                      <div className="pointer-events-none absolute bottom-5 left-5 h-7 w-7 border-b border-l border-[#b98a2f]/50 rounded-bl-lg" aria-hidden="true" />
                      <div className="pointer-events-none absolute bottom-5 right-5 h-7 w-7 border-b border-r border-[#b98a2f]/50 rounded-br-lg" aria-hidden="true" />

                      <div className="relative flex flex-col items-center">
                        {[
                          { icon: Calendar, label: "Date", value: INVITATION.date.displayLong },
                          { icon: NotebookPen, label: "Registration", value: INVITATION.time.registration },
                          { icon: Flower2, label: "Poruwa Ceremony", value: INVITATION.time.poruwa },
                        ].map((item, i) => (
                          <React.Fragment key={item.label}>
                            {i > 0 && (
                              <div className="my-6 flex items-center justify-center gap-3" aria-hidden="true">
                                <div className="h-px w-14 bg-gradient-to-r from-transparent to-[#b98a2f]/60" />
                                <div className="w-1.5 h-1.5 rotate-45 bg-[#b98a2f]/70" />
                                <div className="h-px w-14 bg-gradient-to-l from-transparent to-[#b98a2f]/60" />
                              </div>
                            )}
                            <motion.div
                              initial={{ opacity: 0, y: 12 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={{ once: true }}
                              transition={{ delay: 0.15 + i * 0.12, duration: 0.6 }}
                              className="flex flex-col items-center"
                            >
                              <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-[#e7cf8c] via-[#b98a2f] to-[#8c6420] shadow-[0_8px_18px_-8px_rgba(120,86,30,0.7)] ring-4 ring-[#b98a2f]/10">
                                <item.icon className="h-5 w-5 text-[#fdf8ec]" />
                              </div>
                              <span className="label-latin text-[0.6rem] uppercase tracking-[0.34em] text-[#b98a2f]">{item.label}</span>
                              <span className="mt-1.5 text-[1.1rem] md:text-[1.25rem] font-bold leading-snug text-[#8c6420]">{item.value}</span>
                            </motion.div>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* Pre-shoot moment */}
            <section id="moment" className="relative overflow-hidden bg-[#fcf8ee] py-14 md:py-24 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9 }}
                className="relative z-10 px-6"
              >
                <h2
                  className="whitespace-nowrap leading-[1.4] text-[#6b4a2b] text-[clamp(1.55rem,7vw,3.4rem)]"
                  style={{ fontFamily: '"Pinyon Script", cursive' }}
                >
                  A Moment to Remember
                </h2>
                <div className="mt-2 flex items-center justify-center gap-3" aria-hidden="true">
                  <div className="h-px w-20 md:w-32 bg-gradient-to-r from-transparent to-[#6b4a2b]/70" />
                  <Heart className="h-4 w-4 text-[#6b4a2b] fill-[#6b4a2b]" />
                  <div className="h-px w-20 md:w-32 bg-gradient-to-l from-transparent to-[#6b4a2b]/70" />
                </div>
                <p className="mt-3 italic text-[1.05rem] md:text-[1.25rem] text-[#6b4a2b]">
                  One beautiful moment, a lifetime of memories.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 1.03 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2 }}
                className="relative mx-auto -mt-2 w-full max-w-[1100px]"
              >
                <img
                  src="/preshoot.webp"
                  alt={`${INVITATION.couple.bride} and ${INVITATION.couple.groom}`}
                  loading="lazy"
                  className="block aspect-[5/4] md:aspect-[3/2] w-full object-cover object-[40%_50%]"
                  style={{
                    maskImage: "linear-gradient(to bottom, transparent 0%, #000 14%, #000 84%, transparent 100%)",
                    WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 14%, #000 84%, transparent 100%)",
                  }}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: 0.2 }}
                className="relative z-10 -mt-4 px-6"
              >
                <p className="script-name px-2 leading-[1.3] text-[#6b4a2b] text-[clamp(2.6rem,9vw,4rem)]">
                  {INVITATION.couple.bride} &amp; {INVITATION.couple.groom}
                </p>
                <div className="mt-1 flex items-center justify-center gap-3" aria-hidden="true">
                  <div className="h-px w-20 md:w-32 bg-gradient-to-r from-transparent to-[#6b4a2b]/70" />
                  <Heart className="h-4 w-4 text-[#6b4a2b] fill-[#6b4a2b]" />
                  <div className="h-px w-20 md:w-32 bg-gradient-to-l from-transparent to-[#6b4a2b]/70" />
                </div>
              </motion.div>
            </section>

            {/* Countdown */}
            <section
              id="countdown"
              className="relative overflow-hidden px-6 py-12 md:py-20 text-center"
              style={{
                backgroundImage: 'url("/ChatGPT%20Image%20Jul%2021,%202026,%2006_25_22%20PM.png")',
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9 }}
                className="relative mx-auto max-w-2xl"
              >
                <span className="mb-2 label-latin block text-[0.66rem] uppercase tracking-[0.34em] text-[#b98a2f]">Countdown</span>
                <h2 className="script-name px-2 text-[#8c6420] text-[clamp(2.2rem,6vw,3.2rem)] leading-[1.3]">Until we say “I do”</h2>
                <GoldDivider />
                <CountdownTimer />
                <p className="mt-6 text-[1rem] text-[#8a7a60]">{INVITATION.date.displayLong}</p>
              </motion.div>
            </section>

            {/* Venue */}
            <section
              id="venue"
              className="relative py-12 md:py-20 flex flex-col items-center overflow-hidden"
              style={{
                backgroundImage: 'url("/vintage_paper%20-%20Copy.png")',
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            >
              <div className="w-full max-w-5xl px-6 relative z-10">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="mb-10 md:mb-14 text-center"
                >
                  <span className="mb-2 label-latin block text-[0.66rem] uppercase tracking-[0.34em] text-[#b98a2f]">Location</span>
                  <h2 className="script-name px-2 leading-[1.3] text-[#8c6420] text-[clamp(2.2rem,6vw,3.2rem)]">The Venue</h2>
                  <GoldDivider />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9 }}
                  className="grid items-stretch gap-5 sm:gap-8 md:grid-cols-[0.85fr_1.15fr]"
                >
                  <div className="flex flex-col justify-center">
                    <div className="flex flex-col items-center gap-4 px-8 py-10 text-center bg-[#fcf8ee] border border-[#b98a2f]/35 rounded-[120px_120px_18px_18px] shadow-[0_16px_36px_-26px_rgba(120,86,30,0.45)]">
                      <div className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#e7cf8c] via-[#b98a2f] to-[#8c6420] shadow-[0_8px_18px_-8px_rgba(120,86,30,0.7)] ring-4 ring-[#b98a2f]/10">
                        <MapPin className="h-7 w-7 text-[#fdf8ec]" />
                      </div>
                      <span className="label-latin text-[0.62rem] uppercase tracking-[0.3em] text-[#b98a2f]">Venue</span>
                      <h3 className="font-bold text-[#8c6420] text-[1.5rem] leading-[1.3]">{INVITATION.venue.name}</h3>
                      <p className="text-[1rem] text-[#8a7a60]">{INVITATION.venue.city}, Sri Lanka</p>
                      <div className="h-px w-12 bg-[#b98a2f]/50" aria-hidden="true" />
                      <p className="text-[1rem] text-[#6b5a40]">{INVITATION.date.displayLong}</p>
                      <p className="text-[1rem] text-[#6b5a40]">
                        {INVITATION.time.start} – {INVITATION.time.end}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="relative min-h-[300px] flex-1 overflow-hidden rounded-[18px] border border-[#b98a2f]/40 shadow-[0_28px_56px_-34px_rgba(120,86,30,0.5)]">
                      <iframe
                        title={`Map of ${INVITATION.venue.name}`}
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(INVITATION.venue.mapQuery)}&z=15&hl=en&output=embed`}
                        className="absolute inset-0 h-full w-full border-0 [filter:grayscale(0.2)_saturate(0.9)]"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                      />
                    </div>
                    <a
                      href={INVITATION.venue.googleMapsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 self-center rounded-full px-7 py-3 text-[1rem] font-semibold text-[#fdf8ec] bg-gradient-to-br from-[#b98a2f] to-[#8c6420] shadow-[0_14px_26px_-14px_rgba(120,86,30,0.7)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
                    >
                      <MapPin className="h-4 w-4" />
                      Get Directions
                    </a>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* RSVP */}
            <section
              id="rsvp"
              className="relative overflow-hidden px-6 py-14 md:py-24"
              style={{
                backgroundImage: 'url("/ChatGPT%20Image%20Jul%2021,%202026,%2006_25_22%20PM%20-%20Copy.png")',
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9 }}
                viewport={{ once: true }}
                className="mx-auto max-w-xl text-center"
              >
                <span className="label-latin mb-2 block text-[0.66rem] uppercase tracking-[0.34em] text-[#b98a2f]">RSVP</span>
                <h2 className="script-name px-2 leading-[1.3] text-[#8c6420] text-[clamp(2.2rem,6vw,3.2rem)]">Kindly Reply</h2>
                <GoldDivider />
                <p className="mx-auto mb-9 mt-5 max-w-[44ch] leading-[1.85] text-[#8a7a60]">
                  Your presence would mean the world to us. Please let us know if you can join us.
                </p>

                <div className="relative mt-6 rounded-[124px_124px_26px_26px] p-[1.5px] bg-gradient-to-b from-[#e7cf8c] via-[#b98a2f] to-[#8c6420] shadow-[0_40px_80px_-40px_rgba(120,86,30,0.6)]">
                  <div
                    className="absolute left-1/2 -top-6 z-10 -translate-x-1/2 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-[#e7cf8c] via-[#b98a2f] to-[#8c6420] shadow-[0_8px_20px_-6px_rgba(120,86,30,0.7)] ring-4 ring-[#fcf8ee]"
                    aria-hidden="true"
                  >
                    <Heart className="h-5 w-5 text-[#fdf8ec] fill-[#fdf8ec]" />
                  </div>

                  <form
                    className="relative rounded-[122px_122px_24px_24px] px-6 pb-10 pt-16 sm:px-12 sm:pt-20 text-left bg-[#fcf8ee]/95 backdrop-blur-sm"
                    onSubmit={handleRsvpSubmit}
                  >
                    <div className="pointer-events-none absolute inset-2.5 rounded-[112px_112px_18px_18px] border border-[#b98a2f]/25" aria-hidden="true" />
                    <div className="pointer-events-none absolute bottom-5 left-5 h-8 w-8 border-b border-l border-[#b98a2f]/50 rounded-bl-lg" aria-hidden="true" />
                    <div className="pointer-events-none absolute bottom-5 right-5 h-8 w-8 border-b border-r border-[#b98a2f]/50 rounded-br-lg" aria-hidden="true" />

                    <div className="relative mb-5 flex flex-col gap-1.5">
                      <label htmlFor="rsvp-name" className="text-[0.95rem] font-semibold text-[#8c6420]">
                        Full Name
                      </label>
                      <input
                        id="rsvp-name"
                        type="text"
                        placeholder="Your name"
                        value={rsvpForm.name}
                        onChange={(e) => updateRsvp({ name: e.target.value })}
                        className="w-full px-4 py-3 rounded-[10px] bg-[#fcf8ee] border border-[#b98a2f]/45 text-[#5a4a33] placeholder:text-[#b9a888] focus:outline-none focus:border-[#8c6420] focus:ring-1 focus:ring-[#b98a2f]/40 transition-colors"
                        required
                      />
                    </div>

                    <div className="mb-5">
                      <p className="mb-2.5 text-[0.95rem] font-semibold text-[#8c6420]">Will you attend?</p>
                      <div className="flex gap-3">
                        {[
                          { value: true, label: "Joyfully accept" },
                          { value: false, label: "Regretfully decline" },
                        ].map((option) => {
                          const selected = rsvpForm.attending === option.value;
                          return (
                            <button
                              key={option.label}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => updateRsvp({ attending: option.value })}
                              className={`flex-1 px-3 py-3.5 text-center rounded-[10px] border font-semibold transition-colors ${
                                selected
                                  ? "bg-gradient-to-br from-[#b98a2f] to-[#8c6420] border-transparent text-[#fdf8ec] shadow-[0_10px_20px_-12px_rgba(120,86,30,0.7)]"
                                  : "bg-transparent border-[#b98a2f]/45 text-[#8a7a60] hover:bg-[#b98a2f]/10"
                              }`}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {rsvpForm.attending && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mb-5 overflow-hidden"
                        >
                          <p className="mb-2.5 text-[0.95rem] font-semibold text-[#8c6420]">Number of guests</p>
                          <div className="flex items-center justify-center gap-6">
                            <button
                              type="button"
                              aria-label="Decrease guest count"
                              disabled={rsvpForm.guestCount <= 1}
                              onClick={() => updateRsvp({ guestCount: Math.max(1, rsvpForm.guestCount - 1) })}
                              className="grid h-11 w-11 place-items-center rounded-full text-xl bg-[#b98a2f]/10 text-[#8c6420] border border-[#b98a2f]/50 transition-all hover:opacity-80 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              −
                            </button>
                            <span className="countdown-number min-w-[3rem] text-center leading-none text-[2.6rem] text-[#8c6420]">
                              {rsvpForm.guestCount}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase guest count"
                              disabled={rsvpForm.guestCount >= MAX_RSVP_GUESTS}
                              onClick={() => updateRsvp({ guestCount: Math.min(MAX_RSVP_GUESTS, rsvpForm.guestCount + 1) })}
                              className="grid h-11 w-11 place-items-center rounded-full text-xl bg-[#b98a2f]/10 text-[#8c6420] border border-[#b98a2f]/50 transition-all hover:opacity-80 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mb-6" />

                    {(rsvpStatus === "success" || rsvpStatus === "error") && (
                      <p
                        role="status"
                        className={`mb-4 text-center font-semibold ${rsvpStatus === "success" ? "text-emerald-700" : "text-red-600"}`}
                      >
                        {rsvpStatus === "success" ? "Thank you! Your reply has been sent." : rsvpError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpStatus === "sending"}
                      className="relative z-10 inline-flex w-full items-center justify-center gap-2.5 rounded-full py-4 text-[1.05rem] font-bold text-[#fdf8ec] bg-gradient-to-br from-[#b98a2f] to-[#8c6420] shadow-[0_14px_30px_-12px_rgba(120,86,30,0.6)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {rsvpStatus === "sending" ? "Sending..." : "Send Reply"}
                    </button>
                  </form>
                </div>
              </motion.div>
            </section>

            <footer className="relative w-full overflow-hidden bg-[linear-gradient(180deg,#3a2a14_0%,#2a1e0e_100%)] px-6 pt-16 pb-10 md:pt-24 md:pb-12 text-center">
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#d8b45f] to-transparent" aria-hidden="true" />
              <div
                className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-[520px] h-[260px] rounded-b-full bg-[#d8b45f]/10 blur-3xl"
                aria-hidden="true"
              />

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1 }}
                className="relative mx-auto max-w-xl"
              >
                <span className="label-latin mb-3 block text-[0.66rem] uppercase tracking-[0.34em] text-[#d8b45f]/80">With Love</span>
                <h2 className="script-name px-2 text-[clamp(2.6rem,7vw,3.8rem)] leading-[1.3] bg-gradient-to-b from-[#f3dfa6] via-[#d8b45f] to-[#b98a2f] bg-clip-text text-transparent">
                  Thank You
                </h2>
                <GoldDivider light />

                <p className="mx-auto mt-6 max-w-[42ch] leading-[1.9] text-[#e9dcc0]/80">
                  Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.
                </p>

                <div className="mx-auto mt-10 inline-flex flex-col items-center rounded-[90px_90px_18px_18px] border border-[#d8b45f]/35 bg-[#d8b45f]/[0.06] px-10 pt-8 pb-6">
                  <p className="script-name flex items-center text-[2rem] md:text-[2.4rem] text-[#f3dfa6] leading-tight">
                    {INVITATION.couple.bride}
                    <motion.span
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                      className="mx-3 inline-flex"
                      aria-label="and"
                    >
                      <Heart className="w-5 h-5 md:w-6 md:h-6 text-[#d8b45f] fill-[#d8b45f]" />
                    </motion.span>
                    {INVITATION.couple.groom}
                  </p>
                  <span className="my-3 h-px w-10 bg-[#d8b45f]/60" aria-hidden="true" />
                  <p className="countdown-number tracking-[0.3em] text-sm text-[#d8b45f]">{INVITATION.date.displayNumeric}</p>
                </div>
              </motion.div>

              <div className="relative mx-auto mt-14 max-w-xl border-t border-[#d8b45f]/20 pt-6 space-y-2">
                <p className="label-latin inline-flex items-center gap-1.5 text-[0.65rem] tracking-[0.3em] uppercase text-[#e9dcc0]/50">
                  © 2027 · Made with
                  <Heart className="w-3 h-3 text-[#d8b45f] fill-[#d8b45f]" aria-label="love" />
                </p>
                <p className="label-latin text-[0.65rem] tracking-[0.15em] text-[#e9dcc0]/50">
                  Want a wedding website like this? Create yours with{" "}
                  <a
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#d8b45f] hover:text-[#f3dfa6] underline underline-offset-4 transition-colors"
                    href="https://wa.me/94707819074"
                  >
                    invitemint
                  </a>
                </p>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      <audio ref={audioRef} src={backgroundMusic} loop />

      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={toggleMusic}
        aria-label={isPlaying ? "Pause music" : "Play music"}
        className="fixed bottom-6 right-6 z-[60] bg-white text-[#d4af37] p-3 rounded-full shadow-lg hover:bg-[#d4af37]/10 transition-colors"
      >
        {isPlaying ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        )}
      </motion.button>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            .dl-manel-bold,
            .dl-manel-bold * {
              font-family: 'Abhaya Libre', Arial, sans-serif !important;
            }
            input, textarea, button {
              font-family: 'Abhaya Libre', Arial, sans-serif !important;
            }
            .dl-manel-bold .countdown-number {
              font-family: 'Playfair Display', Georgia, serif !important;
            }
            .dl-manel-bold .label-latin {
              font-family: 'Montserrat', Arial, sans-serif !important;
            }
            .dl-manel-bold .script-name,
            .dl-manel-bold .script-name * {
              font-family: 'Great Vibes', 'Playball', cursive !important;
              font-weight: 400 !important;
            }
            ::-webkit-scrollbar { width: 8px; }
            ::-webkit-scrollbar-track { background: #ccbaa233; }
            ::-webkit-scrollbar-thumb { background: #d4af3766; border-radius: 10px; }
          `,
        }}
      />
    </main>
  );
}
