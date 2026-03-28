export default function LoginScreen({ onLogin }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-amber-600/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10 max-w-md w-full flex flex-col items-center gap-8">
        {/* Logo + title */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 shadow-lg shadow-amber-500/30 mb-6">
            <span className="text-3xl">✦</span>
          </div>
          <h1 className="font-syne font-bold text-4xl text-white tracking-tight">
            AI Product Writer
          </h1>
          <p className="mt-2 text-gray-400 text-base leading-relaxed">
            Generate SEO-optimized product descriptions,<br />
            meta tags & social ad copy — instantly.
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2 justify-center">
          {['✦ SEO Titles', '✦ Meta Tags', '✦ Social Copy', '✦ Bulk CSV', '✦ 8 Languages'].map(f => (
            <span key={f} className="badge text-xs">{f}</span>
          ))}
        </div>

        {/* Login card */}
        <div className="w-full card shadow-2xl shadow-black/50">
          <h2 className="font-syne font-semibold text-white text-xl mb-1">Get started</h2>
          <p className="text-gray-500 text-sm mb-6">Sign in with your Google account to continue</p>

          <button
            onClick={onLogin}
            className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 font-semibold rounded-xl py-3.5 px-6 
                       hover:bg-gray-50 transition-all duration-200 hover:shadow-lg hover:shadow-white/10 active:scale-[0.98]"
            id="google-login-btn"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-gray-600 text-xs mt-4">
            By signing in, you agree to use this tool responsibly.<br/>
            Your data is stored only in your browser.
          </p>
        </div>

        {/* Bottom note */}
        <p className="text-gray-600 text-xs text-center">
          Powered by Claude Sonnet 4 · Firebase Auth · Built for eCommerce
        </p>
      </div>
    </div>
  );
}
