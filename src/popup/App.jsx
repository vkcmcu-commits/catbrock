import { useState, useEffect, useCallback } from 'react'

const DEFAULT_SITES = [
  "youtube.com", "twitter.com", "x.com", "instagram.com",
  "facebook.com", "tiktok.com", "reddit.com", "linkedin.com"
]

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;900&family=Space+Mono:wght@400;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: 'Nunito', sans-serif;
    background: #0f0720;
    color: #fff;
    width: 380px;
    min-height: 500px;
    overflow-x: hidden;
  }

  .app {
    background: linear-gradient(160deg, #1a0a2e 0%, #0f0720 100%);
    min-height: 500px;
    padding: 0;
    position: relative;
    overflow: hidden;
  }

  .bg-glow {
    position: absolute;
    border-radius: 50%;
    filter: blur(60px);
    pointer-events: none;
    z-index: 0;
  }
  .bg-glow-1 { width: 200px; height: 200px; background: rgba(255, 80, 180, 0.15); top: -60px; right: -60px; }
  .bg-glow-2 { width: 150px; height: 150px; background: rgba(100, 60, 220, 0.2); bottom: 40px; left: -40px; }

  .content { position: relative; z-index: 1; padding: 20px; }

  /* Header */
  .header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .header-icon { font-size: 32px; animation: headBob 2s ease-in-out infinite; }
  @keyframes headBob {
    0%,100% { transform: rotate(-8deg); }
    50% { transform: rotate(8deg); }
  }
  .header-text h1 { font-size: 20px; font-weight: 900; color: #fff; }
  .header-text p { font-size: 11px; color: rgba(255,255,255,0.45); font-weight: 600; letter-spacing: 1px; text-transform: uppercase; }

  .version-badge {
    margin-left: auto;
    background: rgba(255,110,199,0.15);
    border: 1px solid rgba(255,110,199,0.3);
    color: #ff6ec7;
    font-size: 10px;
    font-weight: 700;
    font-family: 'Space Mono', monospace;
    padding: 3px 8px;
    border-radius: 99px;
  }

  /* Status Card */
  .status-card {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px;
    padding: 18px;
    margin-bottom: 16px;
  }

  .status-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 14px;
  }
  .status-label { font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,0.4); }

  .status-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 99px;
  }
  .status-pill.tracking { background: rgba(80,220,120,0.12); color: #50dc78; border: 1px solid rgba(80,220,120,0.25); }
  .status-pill.break { background: rgba(255,110,199,0.12); color: #ff6ec7; border: 1px solid rgba(255,110,199,0.25); }
  .status-pill.idle { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.4); border: 1px solid rgba(255,255,255,0.1); }
  .status-dot { width: 7px; height: 7px; border-radius: 50%; }
  .status-pill.tracking .status-dot { background: #50dc78; box-shadow: 0 0 8px #50dc78; }
  .status-pill.break .status-dot { background: #ff6ec7; box-shadow: 0 0 8px #ff6ec7; animation: pulse 1s infinite; }
  .status-pill.idle .status-dot { background: rgba(255,255,255,0.3); }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

  .progress-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 8px;
  }
  .progress-time { font-size: 28px; font-weight: 900; font-family: 'Space Mono', monospace; color: #fff; }
  .progress-limit { font-size: 12px; color: rgba(255,255,255,0.35); }

  .progress-track {
    width: 100%;
    height: 8px;
    background: rgba(255,255,255,0.07);
    border-radius: 99px;
    overflow: hidden;
    margin-bottom: 10px;
  }
  .progress-fill {
    height: 100%;
    border-radius: 99px;
    transition: width 1s linear;
  }
  .progress-fill.normal { background: linear-gradient(90deg, #a78bfa, #ff6ec7); box-shadow: 0 0 10px rgba(167,139,250,0.4); }
  .progress-fill.warning { background: linear-gradient(90deg, #fb923c, #ef4444); box-shadow: 0 0 10px rgba(251,146,60,0.4); }

  .progress-sub { font-size: 11px; color: rgba(255,255,255,0.3); }

  .reset-btn {
    margin-top: 12px;
    width: 100%;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    color: rgba(255,255,255,0.5);
    font-family: 'Nunito', sans-serif;
    font-size: 12px;
    font-weight: 700;
    padding: 8px;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .reset-btn:hover { background: rgba(255,80,100,0.1); border-color: rgba(255,80,100,0.3); color: #ff6b8a; }

  /* Break status */
  .break-card {
    background: linear-gradient(135deg, rgba(255,110,199,0.1), rgba(167,139,250,0.1));
    border: 1px solid rgba(255,110,199,0.2);
    border-radius: 20px;
    padding: 18px;
    margin-bottom: 16px;
    text-align: center;
  }
  .break-cat { font-size: 48px; display: block; margin-bottom: 8px; animation: catBounce 1s infinite; }
  @keyframes catBounce { 0%,100% { transform: rotate(-8deg) scale(1); } 50% { transform: rotate(8deg) scale(1.05); } }
  .break-title { font-size: 16px; font-weight: 900; color: #fff; margin-bottom: 4px; }
  .break-countdown { font-size: 40px; font-weight: 900; font-family: 'Space Mono', monospace; color: #ff6ec7; text-shadow: 0 0 30px rgba(255,110,199,0.5); }
  .break-sub { font-size: 11px; color: rgba(255,255,255,0.35); margin-top: 4px; }

  /* Settings */
  .settings-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 20px;
    padding: 18px;
    margin-bottom: 16px;
  }
  .settings-title {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: rgba(255,255,255,0.4);
    margin-bottom: 14px;
  }

  .setting-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }
  .setting-row:last-child { margin-bottom: 0; }
  .setting-label { font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.8); }
  .setting-desc { font-size: 11px; color: rgba(255,255,255,0.35); }

  .slider-group { display: flex; align-items: center; gap: 10px; }
  .slider-value {
    font-family: 'Space Mono', monospace;
    font-size: 14px;
    font-weight: 700;
    color: #a78bfa;
    min-width: 44px;
    text-align: right;
  }

  input[type="range"] {
    -webkit-appearance: none;
    width: 110px;
    height: 5px;
    border-radius: 99px;
    background: rgba(255,255,255,0.1);
    outline: none;
    cursor: pointer;
  }
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 16px; height: 16px;
    border-radius: 50%;
    background: linear-gradient(135deg, #a78bfa, #ff6ec7);
    cursor: pointer;
    box-shadow: 0 0 10px rgba(167,139,250,0.5);
  }

  input[type="number"] {
    -webkit-appearance: none;
    -moz-appearance: textfield;
  }
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  input[type="number"]:focus {
    outline: none;
    border-color: rgba(167,139,250,0.6) !important;
    box-shadow: 0 0 8px rgba(167,139,250,0.3);
  }

  /* Sites */
  .sites-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 20px;
    padding: 18px;
    margin-bottom: 16px;
  }
  .sites-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .sites-title {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: rgba(255,255,255,0.4);
  }

  .site-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 12px;
  }
  .site-tag {
    display: flex;
    align-items: center;
    gap: 5px;
    background: rgba(167,139,250,0.1);
    border: 1px solid rgba(167,139,250,0.2);
    color: #c4b5fd;
    font-size: 11px;
    font-weight: 700;
    padding: 4px 8px 4px 10px;
    border-radius: 99px;
    font-family: 'Space Mono', monospace;
  }
  .site-tag button {
    background: none;
    border: none;
    cursor: pointer;
    color: rgba(167,139,250,0.5);
    font-size: 13px;
    line-height: 1;
    padding: 0;
    transition: color 0.15s;
  }
  .site-tag button:hover { color: #ef4444; }

  .add-site-row { display: flex; gap: 8px; }
  .add-site-input {
    flex: 1;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px;
    padding: 8px 12px;
    color: #fff;
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    outline: none;
    transition: border-color 0.2s;
  }
  .add-site-input::placeholder { color: rgba(255,255,255,0.2); }
  .add-site-input:focus { border-color: rgba(167,139,250,0.5); }
  .add-site-btn {
    background: linear-gradient(135deg, #a78bfa, #ff6ec7);
    border: none;
    color: white;
    font-family: 'Nunito', sans-serif;
    font-size: 13px;
    font-weight: 900;
    padding: 8px 14px;
    border-radius: 10px;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.1s;
  }
  .add-site-btn:hover { opacity: 0.85; }
  .add-site-btn:active { transform: scale(0.96); }

  .save-btn {
    width: 100%;
    background: linear-gradient(135deg, #a78bfa, #ff6ec7);
    border: none;
    color: white;
    font-family: 'Nunito', sans-serif;
    font-size: 14px;
    font-weight: 900;
    padding: 13px;
    border-radius: 14px;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.1s;
    box-shadow: 0 8px 24px rgba(167,139,250,0.3);
    letter-spacing: 0.5px;
  }
  .save-btn:hover { opacity: 0.9; }
  .save-btn:active { transform: scale(0.98); }
  .save-btn:disabled { opacity: 0.4; cursor: default; }

  .saved-toast {
    text-align: center;
    color: #50dc78;
    font-size: 12px;
    font-weight: 700;
    margin-top: 8px;
    animation: fadeIn 0.3s;
  }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }

  .footer {
    text-align: center;
    padding: 4px 0 8px;
    color: rgba(255,255,255,0.15);
    font-size: 10px;
  }
`

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0')
  const s = (secs % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function App() {
  const [settings, setSettings] = useState({ usageLimit: 30, breakTime: 5, targetSites: DEFAULT_SITES })
  const [state, setState] = useState({ elapsedSeconds: 0, isOnBreak: false, breakEndTime: null })
  const [newSite, setNewSite] = useState('')
  const [saved, setSaved] = useState(false)
  const [breakRemaining, setBreakRemaining] = useState(0)
  const [activeOnTarget, setActiveOnTarget] = useState(false)

  // Load from storage
  useEffect(() => {
    chrome.storage.local.get(['settings', 'state'], (data) => {
      if (data.settings) setSettings(data.settings)
      if (data.state) {
        setState(data.state)
        if (data.state.isOnBreak && data.state.breakEndTime) {
          setBreakRemaining(Math.max(0, Math.ceil((data.state.breakEndTime - Date.now()) / 1000)))
        }
      }
    })

    // Check if current tab is a target site
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0]
      if (tab?.url) {
        chrome.storage.local.get(['settings'], ({ settings: s }) => {
          const sites = s?.targetSites || DEFAULT_SITES
          const hostname = (() => { try { return new URL(tab.url).hostname.replace('www.', '') } catch { return '' } })()
          setActiveOnTarget(sites.some(site => hostname.includes(site.replace('www.', ''))))
        })
      }
    })
  }, [])

  // Countdown for break
  useEffect(() => {
    if (!state.isOnBreak) return
    const iv = setInterval(() => {
      const rem = Math.max(0, Math.ceil((state.breakEndTime - Date.now()) / 1000))
      setBreakRemaining(rem)
      // Refresh state
      chrome.storage.local.get(['state'], (data) => {
        if (data.state && !data.state.isOnBreak) {
          setState(data.state)
        }
      })
    }, 1000)
    return () => clearInterval(iv)
  }, [state.isOnBreak, state.breakEndTime])

  // Poll timer
  useEffect(() => {
    const iv = setInterval(() => {
      chrome.storage.local.get(['state'], (data) => {
        if (data.state) setState(data.state)
      })
    }, 2000)
    return () => clearInterval(iv)
  }, [])

  const handleSave = () => {
    chrome.runtime.sendMessage({ action: 'SAVE_SETTINGS', settings }, () => {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  const handleReset = () => {
    chrome.runtime.sendMessage({ action: 'RESET_TIMER' }, () => {
      setState({ elapsedSeconds: 0, isOnBreak: false, breakEndTime: null })
      setBreakRemaining(0)
    })
  }

  const addSite = () => {
    const site = newSite.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
    if (!site || settings.targetSites.includes(site)) { setNewSite(''); return }
    setSettings(s => ({ ...s, targetSites: [...s.targetSites, site] }))
    setNewSite('')
  }

  const removeSite = (site) => {
    setSettings(s => ({ ...s, targetSites: s.targetSites.filter(x => x !== site) }))
  }

  const limitSeconds = settings.usageLimit * 60
  const progress = Math.min((state.elapsedSeconds / limitSeconds) * 100, 100)
  const isWarning = progress > 75

  const getStatusInfo = () => {
    if (state.isOnBreak) return { cls: 'break', label: 'On Break 🐱' }
    if (activeOnTarget) return { cls: 'tracking', label: 'Tracking' }
    return { cls: 'idle', label: 'Idle' }
  }
  const statusInfo = getStatusInfo()

  return (
    <>
      <style>{STYLES}</style>
      <div className="app">
        <div className="bg-glow bg-glow-1" />
        <div className="bg-glow bg-glow-2" />
        <div className="content">

          {/* Header */}
          <div className="header">
            <span className="header-icon">🐱</span>
            <div className="header-text">
              <h1>CatBlock</h1>
              <p>Cute Break Enforcer</p>
            </div>
            <span className="version-badge">v1.1.4</span>
          </div>

          {/* Break Active */}
          {state.isOnBreak ? (
            <div className="break-card">
              <span className="break-cat">😺</span>
              <div className="break-title">Break Time, Hooman!</div>
              <div className="break-countdown">{formatTime(breakRemaining)}</div>
              <div className="break-sub">Resuming in {formatTime(breakRemaining)}</div>
            </div>
          ) : (
            /* Status / Timer Card */
            <div className="status-card">
              <div className="status-header">
                <span className="status-label">Session Timer</span>
                <div className={`status-pill ${statusInfo.cls}`}>
                  <div className="status-dot" />
                  {statusInfo.label}
                </div>
              </div>

              <div className="progress-row">
                <span className="progress-time">{formatTime(state.elapsedSeconds)}</span>
                <span className="progress-limit">/ {settings.usageLimit} min</span>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${isWarning ? 'warning' : 'normal'}`}
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="progress-sub">
                {isWarning
                  ? `⚠️ Almost at your limit — ${Math.ceil((limitSeconds - state.elapsedSeconds) / 60)} min left`
                  : activeOnTarget
                    ? `⏱️ Active on a tracked site`
                    : `💤 Tracking paused (not on a target site)`}
              </div>

              <button className="reset-btn" onClick={handleReset}>↺ Reset Timer</button>
            </div>
          )}

          {/* Settings */}
          <div className="settings-card">
            <div className="settings-title">⚙️ Settings</div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Usage Limit</div>
                <div className="setting-desc">Minutes before cat appears</div>
              </div>
              <div className="slider-group">
                <input
                  type="number" min={5} max={120}
                  value={settings.usageLimit}
                  onChange={e => {
                    const val = Math.max(5, Math.min(120, Number(e.target.value) || 5))
                    setSettings(s => ({ ...s, usageLimit: val }))
                  }}
                  style={{ width: '50px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(167,139,250,0.3)', borderRadius: '8px', color: '#fff', padding: '6px', fontFamily: 'Space Mono, monospace', textAlign: 'center' }}
                />
                <span className="slider-value">min</span>
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Break Time</div>
                <div className="setting-desc">Minutes cat stays on screen</div>
              </div>
              <div className="slider-group">
                <input
                  type="number" min={1} max={60}
                  value={settings.breakTime}
                  onChange={e => {
                    const val = Math.max(1, Math.min(60, Number(e.target.value) || 1))
                    setSettings(s => ({ ...s, breakTime: val }))
                  }}
                  style={{ width: '50px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(167,139,250,0.3)', borderRadius: '8px', color: '#fff', padding: '6px', fontFamily: 'Space Mono, monospace', textAlign: 'center' }}
                />
                <span className="slider-value">min</span>
              </div>
            </div>
          </div>

          {/* Target Sites */}
          <div className="sites-card">
            <div className="sites-header">
              <span className="sites-title">🎯 Tracked Sites</span>
            </div>
            <div className="site-tags">
              {settings.targetSites.map(site => (
                <div className="site-tag" key={site}>
                  {site}
                  <button onClick={() => removeSite(site)}>×</button>
                </div>
              ))}
            </div>
            <div className="add-site-row">
              <input
                className="add-site-input"
                placeholder="e.g. twitch.tv"
                value={newSite}
                onChange={e => setNewSite(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSite()}
              />
              <button className="add-site-btn" onClick={addSite}>+ Add</button>
            </div>
          </div>

          <button className="save-btn" onClick={handleSave}>Save Settings 🐾</button>
          {saved && <div className="saved-toast">✓ Settings saved!</div>}

          <div className="footer">No data collected · Free forever · Made with 🐱</div>
        </div>
      </div>
    </>
  )
}
