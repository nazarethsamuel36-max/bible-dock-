'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function LandingPage() {
  const [copiedDock, setCopiedDock] = useState<boolean>(false);
  const [copiedOverlay, setCopiedOverlay] = useState<boolean>(false);
  const [showOfflineModal, setShowOfflineModal] = useState<boolean>(false);

  const copyToClipboard = (text: string, setCopiedState: (v: boolean) => void) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedState(true);
      setTimeout(() => setCopiedState(false), 2000);
    });
  };

  // Allow body to scroll on landing page (overrides the app-wide overflow:hidden)
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const prevHeight   = document.body.style.height;
    document.body.style.overflow = 'auto';
    document.body.style.height   = 'auto';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.height   = prevHeight;
    };
  }, []);

  const [domain, setDomain] = useState<string>('https://hindienglishbible-dock.vercel.app');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDomain(window.location.origin);
    }
  }, []);

  const dockUrl = `${domain}/dock`;
  const overlayUrl = `${domain}/presentation`;

  return (
    <div style={{
      minHeight: '100vh',
      background: '#111113',
      padding: '40px 20px 60px',
      fontFamily: "'Noto Sans', 'Noto Serif', sans-serif",
      position: 'relative',
    }}>
      {/* Top-Right Offline Download Button */}
      <button
        type="button"
        onClick={() => setShowOfflineModal(true)}
        title="Download for Offline Use"
        aria-label="Download for Offline Use"
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 50,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 14px',
          borderRadius: '999px',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          background: 'rgba(20, 20, 24, 0.85)',
          color: '#f3f4f6',
          cursor: 'pointer',
          fontSize: '13px',
          fontWeight: 600,
          backdropFilter: 'blur(8px)',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>Offline</span>
      </button>
      <div style={{
        maxWidth: '900px',
        width: '100%',
        margin: '0 auto',
        textAlign: 'center',
      }}>
        <h1 style={{
          fontSize: '48px',
          fontWeight: 800,
          color: '#fff',
          marginBottom: '12px',
          letterSpacing: '-0.02em',
          fontFamily: "'Noto Serif', 'Noto Sans', serif",
        }}>
          Bible Dock
        </h1>
        <p style={{
          fontSize: '18px',
          color: '#a0aec0',
          marginBottom: '48px',
          fontWeight: 400
        }}>
          Bible Presentation & Controller Hub
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px',
          marginBottom: '48px'
        }}>
          {/* Dock Card */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '32px',
            backdropFilter: 'blur(10px)'
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 700,
              color: '#fff',
              marginBottom: '12px'
            }}>
              Dock Controller
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#a0aec0',
              lineHeight: 1.6,
              marginBottom: '24px'
            }}>
              Search verses, read chapters, and send scripture straight to your screen.
            </p>
            <div style={{
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px'
            }}>
              <span style={{
                fontSize: '13px',
                color: '#e2e8f0',
                fontFamily: 'monospace',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {dockUrl}
              </span>
              <button
                onClick={() => copyToClipboard(dockUrl, setCopiedDock)}
                style={{
                  padding: '6px 12px',
                  background: copiedDock ? '#48bb78' : 'rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {copiedDock ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <Link
              href="/dock"
              style={{
                display: 'block',
                padding: '12px 24px',
                background: '#48bb78',
                color: '#fff',
                textDecoration: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '14px',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#38a169'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#48bb78'}
            >
              Open Dock
            </Link>
          </div>

          {/* Presentation Card */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '32px',
            backdropFilter: 'blur(10px)'
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 700,
              color: '#fff',
              marginBottom: '12px'
            }}>
              OBS Overlay Display
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#a0aec0',
              lineHeight: 1.6,
              marginBottom: '24px'
            }}>
              Show verses on your projector screen or add this link as a transparent OBS browser source.
            </p>
            <div style={{
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px'
            }}>
              <span style={{
                fontSize: '13px',
                color: '#e2e8f0',
                fontFamily: 'monospace',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {overlayUrl}
              </span>
              <button
                onClick={() => copyToClipboard(overlayUrl, setCopiedOverlay)}
                style={{
                  padding: '6px 12px',
                  background: copiedOverlay ? '#48bb78' : 'rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {copiedOverlay ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <Link
              href="/presentation"
              style={{
                display: 'block',
                padding: '12px 24px',
                background: '#48bb78',
                color: '#fff',
                textDecoration: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '14px',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#38a169'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#48bb78'}
            >
              Open Presentation
            </Link>
          </div>
        </div>

      </div>

      {/* Offline Download & Setup Modal */}
      {showOfflineModal && (
        <div
          onClick={() => setShowOfflineModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.72)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 100,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '540px',
              background: '#18181b',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '16px',
              padding: '24px',
              color: '#f3f4f6',
              textAlign: 'left',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0 }}>Run Offline (No Internet)</h2>
              <button
                type="button"
                onClick={() => setShowOfflineModal(false)}
                aria-label="Close"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#a1a1aa',
                  fontSize: '24px',
                  cursor: 'pointer',
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '14px', color: '#d4d4d8', lineHeight: 1.6 }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <strong style={{ color: '#fff' }}>1. Download &amp; Extract</strong>
                  <a
                    href="https://github.com/nazarethsamuel36-max/WMBmessages/releases/download/v1.0.0/WMB-Bible-Offline.zip"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '6px 12px',
                      background: '#3182ce',
                      color: '#fff',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      fontSize: '12px',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Download ZIP (~100 MB)
                  </a>
                </div>
                <p style={{ margin: 0 }}>
                  Downloads both <strong>Hindi-English Bible</strong> and <strong>WMB Messages</strong> in one folder. Extract it anywhere (Desktop, D: drive, or USB stick).
                </p>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <strong style={{ color: '#fff', display: 'block', marginBottom: '6px' }}>2. Start Offline Server</strong>
                <p style={{ margin: 0 }}>
                  Double-click <strong>Start-WMB-Offline.bat</strong>. It starts WMB (<code>http://localhost:4173</code>) and Bible Dock (<code>http://localhost:4174</code>) automatically. Keep that window open while presenting.
                </p>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <strong style={{ color: '#fff', display: 'block', marginBottom: '6px' }}>3. Connect OBS</strong>
                <p style={{ margin: 0 }}>
                  Open <code>http://localhost:4174</code> and use the <strong>Copy</strong> buttons to paste <code>/dock</code> and <code>/presentation</code> into OBS.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

