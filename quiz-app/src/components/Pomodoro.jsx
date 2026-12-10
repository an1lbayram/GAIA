import { useState, useEffect, useRef, useCallback } from 'react';
import { Timer, Play, Pause, RotateCcw, ChevronDown, Settings } from 'lucide-react';
import './Pomodoro.css';

const PRESETS = [
  { label: '25/5', work: 25, shortBreak: 5, longBreak: 20 },
  { label: '40/10', work: 40, shortBreak: 10, longBreak: 30 },
  { label: '90/30', work: 90, shortBreak: 30, longBreak: 60 }
];

const Pomodoro = ({ isOpen, setIsOpen }) => {
  const [presetIdx, setPresetIdx] = useState(0);
  const preset = PRESETS[presetIdx];

  const [timeLeft, setTimeLeft] = useState(preset.work * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('work'); // 'work', 'shortBreak', 'longBreak'
  const [cycleCount, setCycleCount] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  
  const audioCtxRef = useRef(null);

  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtxRef.current;
  };

  const playSound = useCallback((freq, duration, type = 'sine', volume = 0.15) => {
    try {
      const ctx = getAudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      /* silent catch */
    }
  }, []);

  const playStartSound = () => {
    playSound(523, 0.08, 'sine', 0.12);
    setTimeout(() => playSound(659, 0.08, 'sine', 0.12), 80);
    setTimeout(() => playSound(784, 0.12, 'sine', 0.1), 160);
  };

  const playAlarm = useCallback(() => {
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        playSound(980, 0.25, 'square', 0.4);
        setTimeout(() => playSound(760, 0.25, 'square', 0.4), 250);
      }, i * 600);
    }
  }, [playSound]);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (isActive && timeLeft === 0) {
      playAlarm();
      
      const timerId = setTimeout(() => {
        if (mode === 'work') {
          setCycleCount(prev => {
            const nextCycle = prev + 1;
            if (nextCycle % 4 === 0) {
              setMode('longBreak');
              setTimeLeft(preset.longBreak * 60);
            } else {
              setMode('shortBreak');
              setTimeLeft(preset.shortBreak * 60);
            }
            return nextCycle;
          });
        } else {
          setMode('work');
          setTimeLeft(preset.work * 60);
        }
        setIsActive(true);
      }, 0);

      return () => clearTimeout(timerId);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, mode, preset, playAlarm]);

  const toggleTimer = () => {
    if (!isActive) playStartSound();
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setCycleCount(0);
    setMode('work');
    setTimeLeft(preset.work * 60);
  };

  const switchMode = (m) => {
    setMode(m);
    setIsActive(false);
    if (m === 'work') setTimeLeft(preset.work * 60);
    else if (m === 'shortBreak') setTimeLeft(preset.shortBreak * 60);
    else if (m === 'longBreak') setTimeLeft(preset.longBreak * 60);
  };

  const handlePresetSelect = (idx) => {
    setPresetIdx(idx);
    setShowSettings(false);
    setIsActive(false);
    setMode('work');
    setTimeLeft(PRESETS[idx].work * 60);
  };

  const fmt = (s) => {
    const m = Math.floor(s / 60);
    return `${m.toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  };

  const getDuration = () => {
    if (mode === 'work') return preset.work * 60;
    if (mode === 'shortBreak') return preset.shortBreak * 60;
    return preset.longBreak * 60;
  };

  const progress = Math.min(100, Math.max(0, ((getDuration() - timeLeft) / getDuration()) * 100));

  if (!isOpen) return null;

  return (
    <section className={`pomodoro-panel ${mode === 'work' ? 'work' : 'break'}`} aria-label="Pomodoro zamanlayıcısı">
      <div className="pomo-header">
        <div className="pomo-title">
          <Timer size={14} />
          <span>Pomodoro</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className="pomo-minimize" onClick={() => setShowSettings(!showSettings)} aria-label="Ayarlar" aria-expanded={showSettings}>
            <Settings size={16} />
          </button>
          <button type="button" className="pomo-minimize" onClick={() => setIsOpen(false)} aria-label="Küçült">
            <ChevronDown size={16} />
          </button>
        </div>
      </div>

      {showSettings ? (
        <div className="pomo-settings">
          <h4 style={{fontSize: '0.85rem', marginBottom: '8px', color: 'var(--text-secondary)'}}>Zamanlayıcı Süresi</h4>
          <div className="pomo-presets">
            {PRESETS.map((p, idx) => (
              <label key={idx} className="pomo-preset-label">
                <input 
                  type="radio" 
                  name="preset" 
                  checked={presetIdx === idx}
                  onChange={() => handlePresetSelect(idx)}
                />
                <span>{p.label} dk</span>
              </label>
            ))}
          </div>
          <p style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px'}}>* 4. çalışma sonrası 20 dk mola verilir.</p>
        </div>
      ) : (
        <>
          <div className="pomo-tabs">
            <button type="button" className={mode === 'work' ? 'active' : ''} aria-pressed={mode === 'work'} onClick={() => switchMode('work')}>Çalışma</button>
            <button type="button" className={mode === 'shortBreak' || mode === 'longBreak' ? 'active' : ''} aria-pressed={mode === 'shortBreak' || mode === 'longBreak'} onClick={() => switchMode('shortBreak')}>Mola</button>
          </div>

          <div className="pomo-display">
            <svg className="pomo-ring" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
              <circle cx="60" cy="60" r="52" className="ring-bg" />
              <circle cx="60" cy="60" r="52" className="ring-fill" 
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress / 100)}`}
              />
            </svg>
            <span className="pomo-time" role="timer" aria-label={`Kalan süre: ${fmt(timeLeft)}`}>{fmt(timeLeft)}</span>
            <span className="pomo-cycle-text">{cycleCount % 4}/4 Döngü</span>
          </div>

          <div className="pomo-controls">
            <button type="button" onClick={resetTimer} className="pomo-btn" aria-label="Sıfırla" title="Sıfırla">
              <RotateCcw size={16} />
            </button>
            <button type="button" onClick={toggleTimer} className="pomo-btn pomo-play" aria-label={isActive ? 'Duraklat' : 'Başlat'} title={isActive ? 'Duraklat' : 'Başlat'}>
              {isActive ? <Pause size={18} /> : <Play size={18} />}
            </button>
          </div>
        </>
      )}
    </section>
  );
};

export default Pomodoro;
