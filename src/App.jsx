import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  Globe, 
  Lock, 
  Settings, 
  Download, 
  Key, 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  RotateCw, 
  Home,
  EyeOff,
  Wifi, 
  Terminal,
  Image,
  Trash2
} from 'lucide-react';
import './App.css';

// Mock Data
const VPN_LOCATIONS = [
  { id: 'jp', name: 'Tokyo, Japan', ping: 45, ip: '103.42.19.22', type: 'good' },
  { id: 'us', name: 'New York, USA', ping: 120, ip: '198.51.100.14', type: 'fair' },
  { id: 'ch', name: 'Zurich, Switzerland', ping: 85, ip: '203.0.113.88', type: 'good' },
  { id: 'ru', name: 'Moscow, Russia', ping: 210, ip: '95.108.1.1', type: 'poor' },
  { id: 'sg', name: 'Singapore', ping: 60, ip: '118.200.1.99', type: 'good' }
];

const DOWNLOADS = [
  { id: 1, name: 'arch_linux_iso.torrent', progress: 100, speed: '0 B/s', size: '2.8 GB', status: 'Completed' },
  { id: 2, name: 'encrypted_payload.bin', progress: 68, speed: '4.2 MB/s', size: '1.2 GB', status: 'Downloading' }
];

const PASSWORDS = [
  { id: 1, site: 'github.com', username: 'neo_hacker', lastUsed: '2 hours ago' },
  { id: 2, site: 'protonmail.com', username: 'trinity@proton.me', lastUsed: '1 day ago' },
  { id: 3, site: 'hackthebox.eu', username: 'root_access', lastUsed: '5 days ago' }
];

function App() {
  const [url, setUrl] = useState('');
  const [currentUrl, setCurrentUrl] = useState('nexus://home');
  const [isPrivate, setIsPrivate] = useState(false);
  const [adblockEnabled, setAdblockEnabled] = useState(true);
  const [vpnConnected, setVpnConnected] = useState(false);
  const [activeLocation, setActiveLocation] = useState(VPN_LOCATIONS[0]);
  const [activePanel, setActivePanel] = useState(null); // 'settings', 'vpn', 'downloads', 'passwords', 'advanced'
  const [activeTheme, setActiveTheme] = useState('matrix'); // 'matrix', 'cyber', 'midnight', 'blood', 'ocean'
  const [wallpaper, setWallpaper] = useState(localStorage.getItem('nexus_wallpaper') || null);
  
  useEffect(() => {
    if (wallpaper) {
      localStorage.setItem('nexus_wallpaper', wallpaper);
    }
  }, [wallpaper]);

  const handleWallpaperUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setWallpaper(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearWallpaper = () => {
    setWallpaper(null);
    localStorage.removeItem('nexus_wallpaper');
  };

  // Advanced Features State
  const [gpuStatus, setGpuStatus] = useState('Initializing...');
  const [mediaCaps, setMediaCaps] = useState({ av1: 'Checking...', hdr: 'Checking...' });
  const [wasmStatus, setWasmStatus] = useState('Standby');
  const [sandboxEnabled, setSandboxEnabled] = useState(true);

  useEffect(() => {
    // WebGPU Diagnostic
    const checkGpu = async () => {
      if ('gpu' in navigator) {
        try {
          const adapter = await navigator.gpu.requestAdapter();
          if (adapter) {
            setGpuStatus(`Active (${adapter.name || 'Hardware Acceleration'})`);
          } else {
            setGpuStatus('Software Emulation (No Hardware)');
          }
        } catch (e) {
          setGpuStatus('Blocked by Security Policy');
        }
      } else {
        setGpuStatus('Unsupported (Hardware Disabled)');
      }
    };

    // Media Capabilities check
    const checkMedia = async () => {
      if ('mediaCapabilities' in navigator) {
        const av1 = await navigator.mediaCapabilities.decodingInfo({
          type: 'file',
          video: { contentType: 'video/mp4; codecs="av01.0.05M.08"', width: 1920, height: 1080, bitrate: 5000000, framerate: 30 }
        });
        const hdr = window.matchMedia('(dynamic-range: high)').matches;
        setMediaCaps({ 
          av1: av1.supported ? 'Hardware Accelerated' : 'Software Only',
          hdr: hdr ? 'HDR Active' : 'SDR Only'
        });
      }
    };

    checkGpu();
    checkMedia();
    
    // Simulate WASM 64-bit init
    setTimeout(() => setWasmStatus('WASM-64 Engine: Active'), 2000);
  }, []);
  
  const [history, setHistory] = useState(['nexus://home']);
  const [historyIndex, setHistoryIndex] = useState(0);

  const iframeRef = useRef(null);
  const PROXY_URL = import.meta.env.VITE_PROXY_URL || 'http://localhost:3001/proxy?url=';

  const navigateTo = (e, targetUrlInput = null) => {
    e?.preventDefault();
    let targetUrl = targetUrlInput || url;
    
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://') && !targetUrl.startsWith('nexus://')) {
      if (targetUrl.includes('.') && !targetUrl.includes(' ')) {
        targetUrl = 'https://' + targetUrl;
      } else {
        targetUrl = 'https://duckduckgo.com/?q=' + encodeURIComponent(targetUrl);
      }
    }

    const finalUrl = targetUrl.startsWith('nexus://') ? targetUrl : (PROXY_URL + encodeURIComponent(targetUrl) + (vpnConnected ? `&vpn=${activeLocation.id}` : ''));
    
    // Update history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(targetUrl);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);

    setCurrentUrl(finalUrl);
    setUrl(targetUrl);
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const prevUrl = history[prevIndex];
      setHistoryIndex(prevIndex);
      const finalUrl = prevUrl.startsWith('nexus://') ? prevUrl : (PROXY_URL + encodeURIComponent(prevUrl) + (vpnConnected ? `&vpn=${activeLocation.id}` : ''));
      setCurrentUrl(finalUrl);
      setUrl(prevUrl === 'nexus://home' ? '' : prevUrl);
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextUrl = history[nextIndex];
      setHistoryIndex(nextIndex);
      const finalUrl = nextUrl.startsWith('nexus://') ? nextUrl : (PROXY_URL + encodeURIComponent(nextUrl) + (vpnConnected ? `&vpn=${activeLocation.id}` : ''));
      setCurrentUrl(finalUrl);
      setUrl(nextUrl === 'nexus://home' ? '' : nextUrl);
    }
  };

  const handleReload = () => {
    const freshUrl = currentUrl.includes('?') ? `${currentUrl}&t=${Date.now()}` : `${currentUrl}?t=${Date.now()}`;
    setCurrentUrl(freshUrl);
  };

  const handleHome = () => {
    const targetUrl = 'nexus://home';
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(targetUrl);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentUrl(targetUrl);
    setUrl('');
  };

  const togglePanel = (panel) => {
    if (activePanel === panel) setActivePanel(null);
    else setActivePanel(panel);
  };

  const toggleVpn = () => {
    if (!vpnConnected) {
      setActivePanel('vpn');
      setTimeout(() => {
        setVpnConnected(true);
        // Force refresh current page with VPN
        if (currentUrl !== 'nexus://home') {
          const baseUrl = currentUrl.split('&vpn=')[0].split('?t=')[0];
          setCurrentUrl(`${baseUrl}${baseUrl.includes('?') ? '&' : '?'}vpn=${activeLocation.id}`);
        }
      }, 1000);
    } else {
      setVpnConnected(false);
      if (currentUrl !== 'nexus://home') {
        const baseUrl = currentUrl.split('&vpn=')[0].split('?t=')[0];
        setCurrentUrl(baseUrl);
      }
    }
  };

  return (
    <div className={`app-container theme-${activeTheme}`} style={{ 
      backgroundImage: wallpaper ? `url(${wallpaper})` : 'none',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed'
    }}>
      <div className="matrix-overlay"></div>
      
      {/* Header Toolbar */}
      <header className="browser-header">
        <div className="nav-buttons">
          <button className={`icon-btn ${historyIndex <= 0 ? 'disabled' : ''}`} onClick={handleBack} title="Back"><ChevronLeft size={20} /></button>
          <button className={`icon-btn ${historyIndex >= history.length - 1 ? 'disabled' : ''}`} onClick={handleForward} title="Forward"><ChevronRight size={20} /></button>
          <button className="icon-btn" title="Reload" onClick={handleReload}><RotateCw size={18} /></button>
          <button className="icon-btn" title="Home" onClick={handleHome}><Home size={18} /></button>
        </div>

        <form className="address-bar-container" onSubmit={navigateTo}>
          <div className={`security-badge ${isPrivate ? 'private' : ''}`} title="Security Status">
            {isPrivate ? <EyeOff size={16} /> : <Lock size={16} />}
          </div>
          <input 
            type="text" 
            className="url-input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onFocus={(e) => e.target.select()}
            placeholder="Enter URL or search term..."
            autoComplete="off"
            spellCheck="false"
          />
        </form>

        <div className="tools-group">
          {vpnConnected && (
            <div className="status-indicator" title="VPN Active">
              <Wifi size={14} /> VPN: {activeLocation.id.toUpperCase()}
            </div>
          )}
          
          <button 
            className={`icon-btn ${adblockEnabled ? 'active' : 'danger'}`} 
            onClick={() => setAdblockEnabled(!adblockEnabled)}
            title={adblockEnabled ? "Shield Active" : "Shield Disabled"}
          >
            {adblockEnabled ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
          </button>
          
          <button 
            className={`icon-btn ${vpnConnected ? 'active' : ''}`} 
            onClick={toggleVpn}
            title="Nexus VPN"
          >
            <Globe size={18} />
          </button>
          
          <div style={{width: '1px', height: '20px', background: 'var(--border-color)', margin: '0 5px'}}></div>
          
          <button className={`icon-btn ${activePanel === 'downloads' ? 'active' : ''}`} onClick={() => togglePanel('downloads')} title="Downloads">
            <Download size={18} />
          </button>
          
          <button className={`icon-btn ${activePanel === 'passwords' ? 'active' : ''}`} onClick={() => togglePanel('passwords')} title="Password Manager">
            <Key size={18} />
          </button>

          <button className={`icon-btn ${activePanel === 'advanced' ? 'active' : ''}`} onClick={() => togglePanel('advanced')} title="System Diagnostics">
            <Terminal size={18} />
          </button>

          <button className={`icon-btn ${activePanel === 'settings' ? 'active' : ''}`} onClick={() => togglePanel('settings')} title="Settings">
            <Settings size={18} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="browser-content">
        {currentUrl === 'nexus://home' ? (
          <div className="blank-page">
            <h1 className="brand-logo">NEXUS<span>.</span></h1>
            <p className="brand-subtitle">SECURE BROWSER PROTOCOL</p>
            
            <div className="quick-links">
              <div className="quick-link-card" onClick={() => togglePanel('vpn')}>
                <Globe size={32} />
                <span>VPN Control</span>
              </div>
              <div className="quick-link-card" onClick={() => setIsPrivate(!isPrivate)}>
                <EyeOff size={32} />
                <span>{isPrivate ? 'Exit Ghost Mode' : 'Ghost Mode'}</span>
              </div>
              <div className="quick-link-card" onClick={() => togglePanel('settings')}>
                <Terminal size={32} />
                <span>System Config</span>
              </div>
            </div>
          </div>
        ) : (
          <iframe 
            ref={iframeRef}
            src={currentUrl} 
            className={`viewport-iframe ${isPrivate ? 'dark-reader' : ''}`}
            title="Browser Viewport"
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          />
        )}
      </main>

      {/* Side Panels */}
      
      {/* Settings Panel */}
      <div className={`side-panel ${activePanel === 'settings' ? 'open' : ''}`}>
        <div className="panel-header">
          <h2><Settings size={20} /> System Config</h2>
          <button className="close-panel-btn" onClick={() => setActivePanel(null)}><X size={20}/></button>
        </div>
        <div className="panel-content">
          <div className="settings-section">
            <h3>Interface Theme</h3>
            <div className="theme-selector">
              <div 
                className={`theme-swatch matrix ${activeTheme === 'matrix' ? 'active' : ''}`} 
                onClick={() => setActiveTheme('matrix')}
                title="Matrix Green"
              ></div>
              <div 
                className={`theme-swatch cyber ${activeTheme === 'cyber' ? 'active' : ''}`} 
                onClick={() => setActiveTheme('cyber')}
                title="Cyberpunk Gold"
              ></div>
              <div 
                className={`theme-swatch midnight ${activeTheme === 'midnight' ? 'active' : ''}`} 
                onClick={() => setActiveTheme('midnight')}
                title="Midnight Purple"
              ></div>
              <div 
                className={`theme-swatch blood ${activeTheme === 'blood' ? 'active' : ''}`} 
                onClick={() => setActiveTheme('blood')}
                title="Blood Red"
              ></div>
              <div 
                className={`theme-swatch ocean ${activeTheme === 'ocean' ? 'active' : ''}`} 
                onClick={() => setActiveTheme('ocean')}
                title="Ocean Blue"
              ></div>
            </div>
          </div>

          <div className="settings-section">
            <h3>Custom Wallpaper</h3>
            <div className="setting-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '10px' }}>
              <div className="setting-info">
                <span className="setting-label">Personalize Interface</span>
                <span className="setting-desc">Upload a custom image as background</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', width: '100%', marginTop: '5px' }}>
                <label className="icon-btn" style={{ flex: 1, height: '36px', border: '1px solid var(--border-color)', display: 'flex', gap: '8px', fontSize: '0.8rem', cursor: 'pointer' }}>
                  <Image size={16} /> Upload
                  <input type="file" accept="image/*" onChange={handleWallpaperUpload} style={{ display: 'none' }} />
                </label>
                {wallpaper && (
                  <button className="icon-btn danger" onClick={clearWallpaper} style={{ width: '36px', height: '36px' }}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="settings-section">
            <h3>Privacy & Security</h3>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Native Ad Blocker</span>
                <span className="setting-desc">Block trackers and malicious scripts</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={adblockEnabled} onChange={() => setAdblockEnabled(!adblockEnabled)} />
                <span className="toggle-slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Ghost Mode (Incognito)</span>
                <span className="setting-desc">Leave no trace on exit. Forces dark mode.</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={isPrivate} onChange={() => setIsPrivate(!isPrivate)} />
                <span className="toggle-slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Privacy Sandbox</span>
                <span className="setting-desc">Enable Topics & Protected Audience API</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={sandboxEnabled} onChange={() => setSandboxEnabled(!sandboxEnabled)} />
                <span className="toggle-slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Strict Fingerprint Blocking</span>
                <span className="setting-desc">Spoof user-agent and canvas</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div className="settings-section">
            <h3>Extensions</h3>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Chrome Extension Compatibility</span>
                <span className="setting-desc">Enable loading unpacked CRX files</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" defaultChecked />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* VPN Panel */}
      <div className={`side-panel ${activePanel === 'vpn' ? 'open' : ''}`}>
        <div className="panel-header">
          <h2><Globe size={20} /> Nexus VPN</h2>
          <button className="close-panel-btn" onClick={() => setActivePanel(null)}><X size={20}/></button>
        </div>
        <div className="panel-content">
          <div style={{textAlign: 'center', marginBottom: '20px', padding: '20px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px'}}>
            <Shield size={48} color={vpnConnected ? 'var(--accent-color)' : 'var(--text-muted)'} style={{marginBottom: '10px'}} />
            <h3 style={{color: vpnConnected ? 'var(--accent-color)' : 'white'}}>{vpnConnected ? 'SECURE CONNECTION ACTIVE' : 'SYSTEM EXPOSED'}</h3>
            {vpnConnected && <p style={{fontSize: '0.8rem', color: '#aaa', marginTop: '5px'}}>IP: {activeLocation.ip}</p>}
            
            <button 
              onClick={toggleVpn}
              style={{
                marginTop: '15px', 
                width: '100%', 
                padding: '10px', 
                background: vpnConnected ? 'transparent' : 'var(--accent-color)', 
                color: vpnConnected ? 'var(--danger)' : '#000',
                border: vpnConnected ? '1px solid var(--danger)' : 'none',
                fontWeight: 'bold',
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer',
                borderRadius: '4px'
              }}
            >
              {vpnConnected ? 'DISCONNECT' : 'INITIALIZE PROTOCOL'}
            </button>
          </div>

          <div className="vpn-locations">
            <h3 style={{fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '10px'}}>GLOBAL RELAYS</h3>
            {VPN_LOCATIONS.map(loc => (
              <div 
                key={loc.id} 
                className={`location-item ${activeLocation.id === loc.id && vpnConnected ? 'connected' : ''}`}
                onClick={() => {
                  setActiveLocation(loc);
                  if(!vpnConnected) toggleVpn();
                }}
              >
                <div className="loc-left">
                  <Globe size={16} color={activeLocation.id === loc.id && vpnConnected ? 'var(--accent-color)' : '#aaa'} />
                  <span>{loc.name}</span>
                </div>
                <div className={`ping ${loc.type}`}>{loc.ping}ms</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Downloads Panel */}
      <div className={`side-panel ${activePanel === 'downloads' ? 'open' : ''}`}>
        <div className="panel-header">
          <h2><Download size={20} /> Data Transfer</h2>
          <button className="close-panel-btn" onClick={() => setActivePanel(null)}><X size={20}/></button>
        </div>
        <div className="panel-content">
          {DOWNLOADS.map(dl => (
            <div key={dl.id} className="download-item">
              <div className="dl-header">
                <span className="dl-name">{dl.name}</span>
                <span style={{fontSize: '0.8rem', color: dl.progress === 100 ? 'var(--accent-color)' : '#aaa'}}>{dl.progress}%</span>
              </div>
              <div className="dl-progress-bar">
                <div className="dl-progress-fill" style={{width: `${dl.progress}%`}}></div>
              </div>
              <div className="dl-stats">
                <span>{dl.size}</span>
                <span>{dl.progress === 100 ? 'Done' : dl.speed}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Passwords Panel */}
      <div className={`side-panel ${activePanel === 'passwords' ? 'open' : ''}`}>
        <div className="panel-header">
          <h2><Key size={20} /> Vault</h2>
          <button className="close-panel-btn" onClick={() => setActivePanel(null)}><X size={20}/></button>
        </div>
        <div className="panel-content">
          <input 
            type="text" 
            placeholder="Decrypt search..." 
            style={{
              width: '100%', 
              padding: '10px', 
              background: 'rgba(0,0,0,0.5)', 
              border: '1px solid var(--border-color)', 
              color: 'var(--text-main)',
              fontFamily: 'var(--font-mono)',
              marginBottom: '15px',
              borderRadius: '4px'
            }}
          />
          {PASSWORDS.map(pass => (
            <div key={pass.id} className="password-item">
              <div className="pass-info">
                <div className="pass-site"><Globe size={14}/> {pass.site}</div>
                <div style={{fontSize: '0.8rem', color: '#aaa', marginTop: '4px'}}>{pass.username}</div>
              </div>
              <div className="pass-actions">
                <button className="icon-btn" title="Copy Username"><Shield size={14}/></button>
                <button className="icon-btn" title="Copy Password"><Key size={14}/></button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Advanced Diagnostics Panel */}
      <div className={`side-panel ${activePanel === 'advanced' ? 'open' : ''}`}>
        <div className="panel-header">
          <h2><Terminal size={20} /> System Diagnostics</h2>
          <button className="close-panel-btn" onClick={() => setActivePanel(null)}><X size={20}/></button>
        </div>
        <div className="panel-content">
          <div className="settings-section">
            <h3>Graphics Engine</h3>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">WebGPU Protocol</span>
                <span className="setting-desc" style={{color: gpuStatus.includes('Active') ? 'var(--accent-color)' : 'var(--danger)'}}>{gpuStatus}</span>
              </div>
              <ShieldCheck size={16} color="var(--accent-color)" />
            </div>
          </div>

          <div className="settings-section">
            <h3>Media Engine</h3>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">AV1 Hardware Decoding</span>
                <span className="setting-desc">{mediaCaps.av1}</span>
              </div>
            </div>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Dynamic Range (HDR)</span>
                <span className="setting-desc">{mediaCaps.hdr}</span>
              </div>
            </div>
          </div>

          <div className="settings-section">
            <h3>Runtime Engine</h3>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">WebAssembly (WASM)</span>
                <span className="setting-desc">64-bit Memory Model Support</span>
              </div>
              <span style={{fontSize: '0.8rem', color: 'var(--accent-color)'}}>{wasmStatus}</span>
            </div>
          </div>

          <div className="settings-section">
            <h3>PWA Lifecycle</h3>
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Service Worker</span>
                <span className="setting-desc">Active & Intercepting Requests</span>
              </div>
              <div className="status-indicator" style={{fontSize: '0.7rem'}}>ONLINE</div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default App;