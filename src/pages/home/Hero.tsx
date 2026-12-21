import { useEffect, useRef, useState } from "react";
import { PiArrowDown, PiArrowUpRight, PiGithubLogo, PiLinkedinLogo, PiInstagramLogo, PiPauseFill, PiPlayFill } from "react-icons/pi";
import { Link } from "react-router-dom";
import { profile } from "@/data/portfolio";
import { MARK } from "@/lib/avnMark";
import { wrap } from "@/lib/wrap";

const networks = [
  ["GitHub", PiGithubLogo], ["LinkedIn", PiLinkedinLogo], ["Instagram", PiInstagramLogo],
] as const;

function JakartaTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" });
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const timer = setInterval(tick, 10000);
    return () => clearInterval(timer);
  }, []);
  return <span className="tabular-nums">Jakarta{time && `, ${time}`}</span>;
}

function Soundscape() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const toggle = async () => {
    const track = audio.current;
    if (!track) return;
    if (!track.paused) return track.pause();
    setFailed(false);
    try {
      track.volume = 0.55;
      await track.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
    }
  };
  return (
    <div className="sound">
      <audio ref={audio} loop preload="none" src="/shore.mp3" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" onClick={toggle} className="glass" aria-pressed={playing} aria-label="Ambient sound">
        {playing ? <PiPauseFill /> : <PiPlayFill />}
        <span>{failed ? "Retry sound" : "Ambience"}</span>
        <span className="wave" aria-hidden="true">
          {[6, 12, 19, 10, 15, 7, 12, 5].map((height, i) => <i key={i} style={{ height, animationDelay: `${-i * .23}s` }} />)}
        </span>
      </button>
    </div>
  );
}

/** The pen writes the mark at one steady speed, so a share of the trace is a share of the time. */
const WRITE = { delay: 0.45, duration: 1.6 };
const TRACE_W = MARK.t * 4;

// Where the pen finishes each of the five strokes, as a share of the trace.
// The trace runs past both terminals by t, so the end strokes are longer.
const STROKE_ENDS = (() => {
  const pts = MARK.spine;
  const lengths = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  lengths[0] += MARK.t;
  lengths[lengths.length - 1] += MARK.t;
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let run = 0;
  return lengths.map((length) => (run += length) / total);
})();

// Λ is strokes 1–2, V is 2–3, and N is 3–5: each initial lights as its letter closes.
const LIGHT_AT = [STROKE_ENDS[1], STROKE_ENDS[2], STROKE_ENDS[4]].map((share) => WRITE.delay + share * WRITE.duration);
const WAVE_AT = WRITE.delay + WRITE.duration;

function Lockup({ name }: { name: string }) {
  const words = name.split(" ");
  return (
    <h1 id="identity" className="lockup" aria-label={name}>
      <svg viewBox={`${MARK.box.x} ${MARK.box.y} ${MARK.box.w} ${MARK.box.h}`} aria-hidden="true" className="lockup-mark">
        <mask id="hero-pen" maskUnits="userSpaceOnUse">
          <path d={MARK.trace} pathLength={1} className="avn-trace" fill="none" stroke="#fff" strokeWidth={TRACE_W}
            style={{ strokeDasharray: "1 2", animation: `avn-draw ${WRITE.duration}s linear ${WRITE.delay}s both` }} />
        </mask>
        <path d={MARK.zig} mask="url(#hero-pen)" fill="currentColor" />
        <path d={MARK.wave} pathLength={1} className="avn-wave" fill="none" stroke="currentColor" strokeWidth={MARK.waveT}
          style={{ strokeDasharray: "1 2", animation: `avn-draw .8s var(--ease-out-quint) ${WAVE_AT}s both` }} />
      </svg>
      <span aria-hidden="true" className="lockup-name">
        {words.map((word, i) => (
          <span key={word}>
            <span className="initial" style={{ animationDelay: `${LIGHT_AT[i] ?? WAVE_AT}s` }}>{word[0]}</span>
            {word.slice(1)}
          </span>
        ))}
      </span>
    </h1>
  );
}

function Water() {
  return (
    <svg className="water" viewBox="0 0 2560 1500" fill="none" strokeLinecap="round">
      {Array.from({ length: 56 }, (_, i) => {
        const y = 1142 + (i * 59) % 318;
        const x = 1660 - (y - 1142) * .23 + (i * 137) % 238;
        return <path key={i} d={`M${x} ${y}h${10 + i * 19 % 64}`} strokeWidth={1 + i % 3}
          style={{ animationDelay: `${-i * .37}s`, animationDuration: `${2.1 + i % 5 * .42}s` }} />;
      })}
    </svg>
  );
}

function Landscape() {
  return (
    <div className="landscape" aria-hidden="true">
      <div className="panorama">
        <div className="moonrise" />
        <div className="moonlight" />
        <svg className="stars" viewBox="0 0 2560 1500">
          {Array.from({ length: 48 }, (_, i) => (
            <circle key={i} cx={(i * 937) % 2560} cy={50 + (i * 173) % 525} r={i % 3 + 1}
              style={{ animationDelay: `${-i * .41}s` }} />
          ))}
        </svg>
        <div className="meteor" />
        <div className="meteor distant" />
        <div className="mountains" />
        <Water />
        <div className="mist" />
        <svg viewBox="0 0 2560 1500" className="flight">
          {[[1455, 560], [1510, 591], [1550, 510], [1530, 540], [1640, 570], [1590, 625]].map(([x, y], i) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${0.65 + i * 0.08})`}>
              <path d="M-19 -8 Q-5 -8 0 0 Q5 -10 20 -11 Q7 -7 0 5 Q-8 -5 -19 -8" style={{ animationDelay: `${-i * .16}s` }} />
            </g>
          ))}
        </svg>
        <div className="shoreline">
          <svg className="scarf" viewBox="0 0 2560 1500">
            <path fill="currentColor" d="M1919 893L1948 890Q1983 906 2015 899Q2044 896 2063 920Q2035 904 2000 912Q1976 918 1919 902Z" />
            <path fill="currentColor" d="M1942 897Q1998 870 2030 894Q2000 882 1942 897Z" />
          </svg>
        </div>
        <svg className="embers" viewBox="0 0 2560 1500">
          {Array.from({ length: 24 }, (_, i) => (
            <circle key={i} cx={1660 + i * 197 % 830} cy={1030 + i * 79 % 375} r={1.5 + i % 3}
              style={{ animationDelay: `${-i * .68}s` }} />
          ))}
        </svg>
      </div>
    </div>
  );
}

export function Hero() {
  const { bio, contact } = profile;
  const hero = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let inView = true;
    let initialized = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      if (!initialized) {
        initialized = true;
        try { setPaused(localStorage.getItem("summit-motion") === "paused"); } catch { /* Storage is optional. */ }
      }
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(hero.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function toggleMotion() {
    setPaused(!paused);
    try { localStorage.setItem("summit-motion", paused ? "playing" : "paused"); } catch { /* Keep the in-memory setting. */ }
  }

  const motionLabel = paused ? "Play landscape animation" : "Pause landscape animation";
  return (
    <section ref={hero} className="summit" data-still={paused || !visible} aria-labelledby="identity">
      <Landscape />
      <div className={`${wrap} horizon`}>
        <div className="hero-text">
          <div className="byline">
            <span className="avatar"><img src="/assets/profile.webp" alt="" width="720" height="1080" /></span>
            <div><p>Software Engineer</p><JakartaTime /></div>
          </div>
          <Lockup name={bio.name} />
          <p className="specialty">
            At <strong>Pupuk Indonesia</strong>, I build the{" "}
            <em className="accent" style={{ animationDelay: `${WAVE_AT + 0.45}s` }}>AI platform</em> business teams use to
            create their own agents, and the maps and logistics systems behind fertilizer distribution.
          </p>
          <div className="hero-links">
            <a href="#work" className="glass luminous">View work <PiArrowDown /></a>
            <Link to="/about" className="glass">About me <PiArrowUpRight /></Link>
          </div>
        </div>
        <div className="basecamp">
          <div className="networks glass">
            {networks.map(([name, Icon]) => {
              const channel = contact.socials.find(item => item.name === name);
              return channel && <a key={name} href={channel.url} aria-label={name} title={name}><Icon size={22} /></a>;
            })}
          </div>
          <div className="scene-controls">
            <button className="glass motion-switch" type="button" aria-label={motionLabel} title={motionLabel} onClick={toggleMotion}>
              {paused ? <PiPlayFill /> : <PiPauseFill />}
            </button>
            <Soundscape />
          </div>
        </div>
      </div>
    </section>
  );
}
