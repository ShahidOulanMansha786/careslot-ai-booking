import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, display, displayItalic, Mark, sans } from './brand';
import {
  CUES,
  FPS,
  HEIGHT,
  INTRO_SECONDS,
  MOBILE,
  OUTRO_SECONDS,
  PHONE_SECONDS,
  SEGMENTS,
  WIDTH,
  type Segment,
} from './timeline';

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const f = (seconds: number) => Math.round(seconds * FPS);

// The recording sits in a rounded window, with the caption on the linen below it
const WIN = { x: 160, y: 44, width: 1600, height: 900 };
const SCALE = WIN.width / WIDTH;

function settle(frame: number, start: number, length = 18) {
  const p = interpolate(frame, [start, start + length], [0, 1], {
    easing: ease,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * 24}px)`,
    filter: `blur(${(1 - p) * 6}px)`,
  };
}

function Intro() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 6, fps, config: { damping: 14, mass: 0.7 } });
  const out = interpolate(frame, [f(INTRO_SECONDS) - 10, f(INTRO_SECONDS)], [1, 0], {
    extrapolateLeft: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        background: COLORS.ivory,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: out,
      }}
    >
      <div style={{ transform: `scale(${pop})` }}>
        <Mark size={132} />
      </div>
      <div
        style={{
          ...settle(frame, 14),
          fontFamily: display,
          fontSize: 64,
          color: COLORS.forestDeep,
          marginTop: 28,
        }}
      >
        CareSlot
      </div>
      <div
        style={{
          ...settle(frame, 26),
          fontFamily: display,
          fontSize: 92,
          color: COLORS.forestDeep,
          marginTop: 20,
        }}
      >
        Book a clinic visit in{' '}
        <span style={{ fontFamily: displayItalic, fontStyle: 'italic' }}>one message.</span>
      </div>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
      <Sequence from={6}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.6} />
      </Sequence>
    </AbsoluteFill>
  );
}

function Caption({ text, length }: { text: string; length: number }) {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [length - 8, length], [1, 0], { extrapolateLeft: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: WIN.y + WIN.height + 30,
        display: 'flex',
        justifyContent: 'center',
        opacity: out,
      }}
    >
      <div
        style={{ ...settle(frame, 4), fontFamily: display, fontSize: 50, color: COLORS.forestDeep }}
      >
        {text}
      </div>
    </div>
  );
}

function Clip({ segment, length }: { segment: Segment; length: number }) {
  const frame = useCurrentFrame();
  let transform = 'none';
  if (segment.zoom) {
    const zin = interpolate(frame, [4, 26], [0, 1], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const zout = interpolate(frame, [length - 16, length], [1, 0], {
      easing: ease,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const p = Math.min(zin, zout);
    const { box, scale } = segment.zoom;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const tx = Math.min(0, Math.max(WIDTH - WIDTH * scale, WIDTH / 2 - cx * scale));
    const ty = Math.min(0, Math.max(HEIGHT - HEIGHT * scale, HEIGHT / 2 - cy * scale));
    transform = `translate(${tx * p}px, ${ty * p}px) scale(${1 + (scale - 1) * p})`;
  }
  const fadeIn = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <div style={{ width: WIDTH, height: HEIGHT, transformOrigin: '0 0', transform }}>
        <OffthreadVideo
          src={staticFile('rec/desktop.mp4')}
          startFrom={f(segment.from)}
          endAt={f(segment.to)}
          muted
          style={{ width: WIDTH, height: HEIGHT }}
        />
      </div>
    </AbsoluteFill>
  );
}

function Main() {
  let start = 0;
  return (
    <AbsoluteFill style={{ background: COLORS.linen }}>
      <div
        style={{
          position: 'absolute',
          left: WIN.x,
          top: WIN.y,
          width: WIN.width,
          height: WIN.height,
          borderRadius: 22,
          overflow: 'hidden',
          background: COLORS.ivory,
          boxShadow: '0 2px 4px rgb(28 36 32 / 0.05), 0 40px 80px -30px rgb(20 52 42 / 0.35)',
        }}
      >
        <div
          style={{
            width: WIDTH,
            height: HEIGHT,
            transform: `scale(${SCALE})`,
            transformOrigin: '0 0',
          }}
        >
          {SEGMENTS.map((segment, i) => {
            const from = start;
            const length = f(segment.to - segment.from);
            start += length;
            return (
              <Sequence key={i} from={from} durationInFrames={length}>
                <Clip segment={segment} length={length} />
              </Sequence>
            );
          })}
        </div>
      </div>
      {(() => {
        let at = 0;
        return SEGMENTS.map((segment, i) => {
          const from = at;
          const length = f(segment.to - segment.from);
          at += length;
          return (
            <Sequence key={`c${i}`} from={from} durationInFrames={length}>
              <Caption text={segment.caption} length={length} />
              {i > 0 && <Audio src={staticFile('sfx/whoosh.wav')} volume={0.22} />}
              {CUES.filter((c) => c.t >= segment.from && c.t < segment.to).map((cue, n) => (
                <Sequence key={n} from={f(cue.t - segment.from)}>
                  <Audio
                    src={staticFile(
                      cue.sound === 'key' ? `sfx/key${(n % 3) + 1}.wav` : `sfx/${cue.sound}.wav`,
                    )}
                    volume={cue.sound === 'key' ? 0.5 : cue.sound === 'click' ? 0.7 : 0.75}
                  />
                </Sequence>
              ))}
            </Sequence>
          );
        });
      })()}
    </AbsoluteFill>
  );
}

function Phone() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame, fps, config: { damping: 18 } });
  return (
    <AbsoluteFill style={{ background: COLORS.linen }}>
      <div style={{ position: 'absolute', left: 200, top: 380, width: 760 }}>
        <div
          style={{
            ...settle(frame, 8),
            fontFamily: display,
            fontSize: 96,
            lineHeight: 1.05,
            color: COLORS.forestDeep,
          }}
        >
          Made for phones,{' '}
          <span style={{ fontFamily: displayItalic, fontStyle: 'italic' }}>too.</span>
        </div>
        <div
          style={{
            ...settle(frame, 18),
            fontFamily: sans,
            fontSize: 34,
            color: COLORS.stone,
            marginTop: 28,
          }}
        >
          Every page fits a small screen, from booking to the chat.
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 1180,
          top: 70,
          width: 430,
          height: 930,
          borderRadius: 64,
          background: COLORS.forestDeep,
          padding: 20,
          boxShadow: '0 50px 90px -40px rgb(20 52 42 / 0.55)',
          transform: `translateY(${(1 - rise) * 140}px)`,
        }}
      >
        <div
          style={{
            width: 390,
            height: 890,
            borderRadius: 46,
            overflow: 'hidden',
            background: COLORS.ivory,
          }}
        >
          <OffthreadVideo
            src={staticFile('rec/mobile.mp4')}
            startFrom={f(MOBILE.from)}
            muted
            style={{ width: 390, height: 844, marginTop: 23 }}
          />
        </div>
      </div>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.4} />
    </AbsoluteFill>
  );
}

function Outro() {
  const frame = useCurrentFrame();
  const line = { fontFamily: sans, fontSize: 34, color: 'rgba(251,249,245,0.78)', marginTop: 14 };
  return (
    <AbsoluteFill
      style={{
        background: COLORS.forestDeep,
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div style={settle(frame, 4)}>
        <Mark size={110} light />
      </div>
      <div
        style={{
          ...settle(frame, 12),
          fontFamily: display,
          fontSize: 96,
          color: '#fbf9f5',
          marginTop: 30,
        }}
      >
        Try it at{' '}
        <span style={{ fontFamily: displayItalic, fontStyle: 'italic' }}>careslot.duckdns.org</span>
      </div>
      <div style={{ ...settle(frame, 22), ...line, marginTop: 36 }}>
        Demo login: demo@careslot.test · Demo@1234
      </div>
      <div style={{ ...settle(frame, 28), ...line }}>
        github.com/ShahidOulanMansha786/careslot-ai-booking
      </div>
      <div
        style={{
          ...settle(frame, 36),
          ...line,
          fontSize: 26,
          color: 'rgba(251,249,245,0.55)',
          marginTop: 48,
        }}
      >
        Next.js · Express · PostgreSQL · Socket.IO · Groq
      </div>
      <Sequence from={4}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.55} />
      </Sequence>
    </AbsoluteFill>
  );
}

export function Demo() {
  const intro = f(INTRO_SECONDS);
  const main = SEGMENTS.reduce((sum, s) => sum + f(s.to - s.from), 0);
  const phone = f(PHONE_SECONDS);
  return (
    <AbsoluteFill style={{ background: COLORS.ivory }}>
      <Sequence durationInFrames={intro}>
        <Intro />
      </Sequence>
      <Sequence from={intro} durationInFrames={main}>
        <Main />
      </Sequence>
      <Sequence from={intro + main} durationInFrames={phone}>
        <Phone />
      </Sequence>
      <Sequence from={intro + main + phone} durationInFrames={f(OUTRO_SECONDS)}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
}

// Same rounding as the scenes above, so the composition ends exactly with the outro
export const DEMO_FRAMES =
  f(INTRO_SECONDS) +
  SEGMENTS.reduce((sum, s) => sum + f(s.to - s.from), 0) +
  f(PHONE_SECONDS) +
  f(OUTRO_SECONDS);
