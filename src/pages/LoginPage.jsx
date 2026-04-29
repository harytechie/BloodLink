import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Toast from '../components/Toast'

const CREDENTIALS = {
  Donor: { email: 'donor@bloodlink.com', password: 'donor123' },
  Hospital: { email: 'hospital@bloodlink.com', password: 'hosp123' },
  Admin: { email: 'admin@bloodlink.com', password: 'admin123' },
}

export default function LoginPage() {
  const navigate = useNavigate()
  const cardRef = useRef(null)

  const [role, setRole] = useState('Donor')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [loginError, setLoginError] = useState('')
  const [toast, setToast] = useState(false)
  
  useEffect(() => {
    localStorage.removeItem('userRole')
  }, [])

  const validate = () => {
    const errs = {}
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email address'
    if (!password || password.length < 6) errs.password = 'Password must be at least 6 characters'
    return errs
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoginError('')
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    const cred = CREDENTIALS[role]
    if (email === cred.email && password === cred.password) {
      localStorage.setItem('userRole', role)
      setToast(true)
      setTimeout(() => navigate('/map'), 1500)
    } else {
      setLoginError('❌ Invalid credentials. Try again.')
      // Shake animation
      if (cardRef.current) {
        cardRef.current.classList.remove('shake')
        void cardRef.current.offsetWidth // trigger reflow
        cardRef.current.classList.add('shake')
      }
    }
  }

  const tabs = ['Donor', 'Hospital', 'Admin']

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background blobs */}
      <div className="fixed -top-24 -left-24 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(145,0,10,0.05)' }}></div>
      <div className="fixed -bottom-24 -right-24 w-[32rem] h-[32rem] rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(26,26,46,0.05)' }}></div>

      <main className="relative z-10 w-full max-w-7xl px-4 flex flex-col md:flex-row items-center justify-center gap-16">
        {/* Brand */}
        <div className="hidden md:flex flex-col max-w-md">
          <h1 className="text-6xl font-black tracking-tighter text-on-surface leading-none mb-6">
            BloodLink<br />
            <span className="text-primary">Precision.</span>
          </h1>
          <p className="text-on-surface-variant font-medium leading-relaxed">
            The Vital Pulse of clinical donor management. Access the network where seconds save lives and precision defines care.
          </p>
          <div className="mt-12 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-surface-container-highest flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">verified_user</span>
            </div>
            <p className="font-bold tracking-widest uppercase text-secondary text-sm">Secured by PulseCore™</p>
          </div>
          {/* Demo credentials hint */}
          <div className="mt-8 p-4 bg-surface-container-low rounded-xl text-xs space-y-1">
            <p className="font-bold text-on-surface-variant uppercase tracking-widest mb-2">Demo Credentials</p>
            <p><span className="font-bold">Donor:</span> donor@bloodlink.com / donor123</p>
            <p><span className="font-bold">Hospital:</span> hospital@bloodlink.com / hosp123</p>
            <p><span className="font-bold">Admin:</span> admin@bloodlink.com / admin123</p>
          </div>
        </div>

        {/* Login Card */}
        <div className="w-full max-w-md">
          <div
            ref={cardRef}
            className="bg-white/80 backdrop-blur-xl p-8 rounded-xl shadow-2xl flex flex-col gap-8 border border-white/20"
          >
            {/* Mobile logo */}
            <div className="md:hidden flex justify-center mb-2">
              <span className="text-2xl font-black tracking-tighter text-primary">BloodLink</span>
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold tracking-tight text-on-surface">System Entry</h2>
              <p className="text-on-surface-variant">Select your operational role to continue</p>
            </div>

            {/* Role Tabs */}
            <div className="flex p-1 bg-surface-container-high rounded-lg gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRole(tab)}
                  className={`flex-1 py-3 font-bold tracking-wide uppercase text-sm transition-all duration-200 rounded-md ${role === tab
                    ? 'bg-surface-bright text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Form */}
            <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-xs font-black tracking-widest uppercase text-on-surface-variant opacity-70 px-1">Email Identifier</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-14 bg-surface-container-high border-none border-b-2 border-transparent focus:border-primary focus:ring-0 outline-none transition-all px-4 font-medium text-on-surface rounded-lg"
                  placeholder="name@bloodlink.precision"
                  type="email"
                />
                {errors.email && <p className="text-red-600 text-xs font-semibold px-1">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-xs font-black tracking-widest uppercase text-on-surface-variant opacity-70">Security Key</label>
                  <a className="text-xs font-bold text-primary hover:underline" href="#">Forgot?</a>
                </div>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-14 bg-surface-container-high border-none border-b-2 border-transparent focus:border-primary focus:ring-0 outline-none transition-all px-4 font-medium text-on-surface rounded-lg"
                  placeholder="••••••••"
                  type="password"
                />
                {errors.password && <p className="text-red-600 text-xs font-semibold px-1">{errors.password}</p>}
              </div>

              {loginError && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm font-semibold text-center">
                  {loginError}
                </div>
              )}

              <div className="flex items-center gap-3 px-1">
                <input
                  className="w-5 h-5 rounded border-outline-variant text-primary bg-surface-container-high"
                  id="remember"
                  type="checkbox"
                />
                <label className="font-medium text-on-surface-variant text-sm" htmlFor="remember">Keep session active</label>
              </div>

              <button
                type="submit"
                className="cta-gradient text-on-primary h-14 rounded-lg font-bold tracking-widest uppercase shadow-lg shadow-primary/20 transform active:scale-95 transition-all duration-200 mt-2"
              >
                Initialize Session
              </button>
            </form>

            <div className="text-center pt-2">
              <p className="text-on-surface-variant text-sm">
                New to the network?{' '}
                <Link className="text-primary font-bold hover:underline" to="/register">Register Platform</Link>
              </p>
            </div>
          </div>

          {/* Bottom metadata */}
          <div className="mt-8 flex justify-center gap-8 opacity-40">
            <span className="text-xs font-bold tracking-widest uppercase">● Nodes Online: 4,219</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto w-full py-8 px-8 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-surface-container">
        <p className="font-inter text-xs tracking-widest uppercase text-on-surface-variant opacity-60">
          © 2024 BloodLink Precision. All Rights Reserved.
        </p>
        <div className="flex gap-6">
          <a className="font-inter text-xs tracking-widest uppercase text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity" href="#">Clinical Standards</a>
          <a className="font-inter text-xs tracking-widest uppercase text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity" href="#">Privacy Policy</a>
        </div>
      </footer>

      <Toast message="✅ Welcome back! Redirecting..." visible={toast} />
    </div>
  )
}
