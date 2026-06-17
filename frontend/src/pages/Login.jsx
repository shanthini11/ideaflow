import { supabase } from '../lib/supabase'

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;1,400&family=Abril+Fatface&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .login-root { min-height: 100vh; display: flex; font-family: 'DM Sans', sans-serif; background: #0d0d0f; color: #f0ede8; }
  .login-left {
    flex: 1; display: flex; flex-direction: column; justify-content: center;
    padding: 4rem; position: relative; overflow: hidden;
  }
  .login-left-bg {
    position: absolute; inset: 0; z-index: 0;
    background: radial-gradient(ellipse 80% 60% at 20% 30%, rgba(255,160,100,0.15) 0%, transparent 60%),
                radial-gradient(ellipse 60% 50% at 80% 70%, rgba(160,100,255,0.12) 0%, transparent 55%),
                #0d0d0f;
  }
  .login-left-content { position: relative; z-index: 1; }
  .login-logo { font-family: 'Abril Fatface', serif; font-size: 2.5rem; background: linear-gradient(135deg, #ffb07a, #c87aff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; margin-bottom: 1.5rem; }
  .login-tagline { font-family: 'Playfair Display', serif; font-size: clamp(2rem, 4vw, 3.5rem); font-weight: 400; line-height: 1.15; letter-spacing: -1px; margin-bottom: 1.5rem; }
  .login-tagline em { font-style: italic; background: linear-gradient(135deg, #ffb07a, #c87aff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
  .login-sub { font-size: 15px; color: rgba(240,237,232,0.45); font-weight: 300; line-height: 1.7; max-width: 420px; }
  .login-features { margin-top: 3rem; display: flex; flex-direction: column; gap: 14px; }
  .login-feature { display: flex; align-items: center; gap: 12px; font-size: 14px; color: rgba(240,237,232,0.55); font-weight: 300; }
  .login-feature-dot { width: 6px; height: 6px; border-radius: 50%; background: #c87aff; flex-shrink: 0; }

  .login-right {
    width: 440px; flex-shrink: 0; display: flex; flex-direction: column;
    justify-content: center; align-items: center; padding: 4rem 3rem;
    border-left: 1px solid rgba(255,255,255,0.06);
    background: rgba(255,255,255,0.02);
  }
  .login-card { width: 100%; }
  .login-card-title { font-family: 'Playfair Display', serif; font-size: 1.8rem; font-weight: 400; margin-bottom: 8px; }
  .login-card-sub { font-size: 14px; color: rgba(240,237,232,0.4); font-weight: 300; margin-bottom: 2.5rem; line-height: 1.6; }

  .login-google-btn {
    width: 100%; padding: 14px 20px; border-radius: 14px;
    background: #fff; color: #1a1714;
    border: none; cursor: pointer; font-family: 'DM Sans', sans-serif;
    font-size: 15px; font-weight: 500;
    display: flex; align-items: center; justify-content: center; gap: 12px;
    transition: all 0.2s; margin-bottom: 16px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  }
  .login-google-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 30px rgba(0,0,0,0.4); }
  .login-google-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

  .login-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
  .login-divider-line { flex: 1; height: 1px; background: rgba(255,255,255,0.08); }
  .login-divider-text { font-size: 12px; color: rgba(240,237,232,0.25); }

  .login-terms { font-size: 12px; color: rgba(240,237,232,0.25); text-align: center; line-height: 1.6; margin-top: 24px; font-weight: 300; }
`

export default function Login() {
  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    })
  }

  return (
    <>
      <style>{styles}</style>
      <div className="login-root">
        <div className="login-left">
          <div className="login-left-bg" />
          <div className="login-left-content">
            <div className="login-logo">ideaflow</div>
            <h1 className="login-tagline">
              Your voice,<br />your ideas,<br /><em>finally realized.</em>
            </h1>
            <p className="login-sub">
              Record raw voice memos and turn them into structured plans, tasks, and timelines — instantly.
            </p>
            <div className="login-features">
              {[
                'Voice recording + AI transcription',
                'Type-specific structured plans',
                'Idea clustering across memos',
                'Calendar export + task tracking',
                'Visual mood boards per idea',
              ].map((f, i) => (
                <div key={i} className="login-feature">
                  <div className="login-feature-dot" />
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-card">
            <h2 className="login-card-title">Get started</h2>
            <p className="login-card-sub">
              Sign in to save your ideas across devices and access them anywhere.
            </p>

            <button className="login-google-btn" onClick={handleGoogleLogin}>
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            <p className="login-terms">
              By continuing you agree to our terms of service.<br />
              Your ideas are private and only visible to you.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}