import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function HomePage() {
  const [bloodGroup, setBloodGroup] = useState('')
  const [city, setCity] = useState('')
  const navigate = useNavigate()

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (bloodGroup) params.set('blood', bloodGroup)
    if (city) params.set('city', city)
    navigate('/map?' + params.toString())
  }

  const handleGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        sessionStorage.setItem('userLat', pos.coords.latitude)
        sessionStorage.setItem('userLng', pos.coords.longitude)
        setCity('My Location')
      },
      () => alert('Unable to retrieve your location. Please enter city manually.')
    )
  }

  return (
    <div className="bg-surface text-on-surface font-body selection:bg-primary-fixed min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative hero-gradient min-h-[870px] flex items-center overflow-hidden">
          <div className="absolute inset-0 opacity-10 mix-blend-overlay pointer-events-none">
            <div className="w-full h-full" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')" }}></div>
          </div>
          <div className="container mx-auto px-8 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-2xl">
              <h1 className="text-6xl md:text-7xl font-extrabold text-white leading-tight tracking-tighter mb-6">
                Find Blood Donors Near You —{' '}
                <span className="text-primary-fixed">Instantly</span>
              </h1>
              <p className="text-xl text-on-primary-container font-light leading-relaxed mb-10 opacity-90">
                Bridging the gap between life-saving generosity and urgent medical needs with real-time precision and AI-driven matching.
              </p>

              {/* Search Bar */}
              <div className="glass-card p-2 rounded-xl shadow-2xl flex flex-col md:flex-row gap-2">
                <div className="flex-1 min-w-[140px] bg-surface-container-high rounded-lg p-3 flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">bloodtype</span>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="bg-transparent border-none focus:ring-0 text-on-surface font-bold w-full appearance-none cursor-pointer"
                  >
                    <option value="">Select Blood Group</option>
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div className="flex-[1.5] bg-surface-container-high rounded-lg p-3 flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">location_on</span>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="bg-transparent border-none focus:ring-0 text-on-surface w-full outline-none"
                    placeholder="Enter City"
                    type="text"
                  />
                  <button onClick={handleGPS} className="text-primary hover:text-primary-container p-1 rounded-md transition-all" title="Use My Location">
                    <span className="material-symbols-outlined">my_location</span>
                  </button>
                </div>
                <button
                  onClick={handleSearch}
                  className="bg-primary text-on-primary px-8 py-4 rounded-lg font-bold hover:bg-primary-container transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>Search</span>
                  <span className="material-symbols-outlined">search</span>
                </button>
              </div>

              {/* CTA Buttons */}
              <div className="flex gap-4 mt-6">
                <Link
                  to="/register"
                  className="bg-white/20 text-white px-6 py-3 rounded-lg font-bold hover:bg-white/30 transition-all border border-white/30"
                >
                  Register as Donor
                </Link>
                <Link
                  to="/emergency"
                  className="bg-white text-primary px-6 py-3 rounded-lg font-bold hover:bg-primary-fixed transition-all"
                >
                  Request Blood
                </Link>
              </div>
            </div>

            {/* Hero Image Card */}
            <div className="hidden lg:block relative">
              <div className="bg-surface-container-lowest p-4 rounded-xl shadow-2xl rotate-3 transform translate-x-12 translate-y-8">
                <img
                  alt="topographic map interface with glowing red donor indicators"
                  className="rounded-lg w-full h-[400px] object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnm87gVx0IZba2nuL-DopEGmim5YUz7Uha07NhbH5MH7rwTmNJmuyhGbDxn2hRqyp57W4WUu_aL9OQmSKhbUSojXNorwG3A9jWbd4rsrxvl9arr_cvfhE03HX0bXyMDXqM4_qOx9G9ZizJpftBg6_iG6vqNr5L-RDZ4JXc7fAVOVHbPPYzFPPEnKOijHMgH5NX9lRyu8pvlAlAMWM1IdBQuj3iwqsSfHNivvrrX1qzqYaHNp_mqwvwN42ikADasoV-s1t_AWDCz6t4"
                />
                <div className="mt-4 flex justify-between items-center px-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary-container"></div>
                    <div>
                      <p className="font-bold text-sm">Active Donor Radar</p>
                      <p className="text-xs text-on-surface-variant">12 Available nearby</p>
                    </div>
                  </div>
                  <span className="bg-primary px-3 py-1 rounded-full text-[10px] font-black text-on-primary uppercase tracking-widest">Live</span>
                </div>
              </div>
              <div className="absolute -bottom-8 -left-8 bg-surface-bright p-6 rounded-xl shadow-xl -rotate-2 border border-outline-variant/10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-on-primary">
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-primary">4.2k</p>
                    <p className="text-xs uppercase tracking-tighter font-bold text-secondary">Donations This Week</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-surface">
          <div className="container mx-auto px-8">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
              <div className="max-w-xl">
                <h2 className="text-4xl font-black tracking-tighter text-on-surface mb-4">Engineered for Urgent Impact</h2>
                <p className="text-lg text-on-surface-variant leading-relaxed">
                  We combine medical standards with cutting-edge technology to ensure that life-saving resources are never more than a click away.
                </p>
              </div>
              <div className="h-px flex-1 bg-surface-container-highest mx-12 hidden lg:block"></div>
              <div className="flex items-center gap-2 text-primary font-bold tracking-widest uppercase text-sm">
                <span>Core Protocol</span>
                <span className="material-symbols-outlined">bolt</span>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {/* AI Matching */}
              <div className="bg-surface-container-low p-10 rounded-2xl hover:bg-surface-bright transition-all duration-300 group">
                <div className="w-14 h-14 bg-surface-container-highest rounded-xl flex items-center justify-center mb-8 group-hover:bg-primary group-hover:text-on-primary transition-colors">
                  <span className="material-symbols-outlined text-3xl">psychology</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 tracking-tight">AI Matching</h3>
                <p className="text-on-surface-variant leading-relaxed mb-6">
                  Our proprietary algorithm predicts supply and demand shifts, connecting donors with hospitals before a crisis occurs.
                </p>
                <Link to="/map" className="inline-flex items-center gap-2 text-primary font-bold group-hover:gap-4 transition-all">
                  Learn more <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </div>
              {/* Live Map */}
              <div className="bg-surface-container-low p-10 rounded-2xl hover:bg-surface-bright transition-all duration-300 group">
                <div className="w-14 h-14 bg-surface-container-highest rounded-xl flex items-center justify-center mb-8 group-hover:bg-primary group-hover:text-on-primary transition-colors">
                  <span className="material-symbols-outlined text-3xl">map</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 tracking-tight">Live Map</h3>
                <p className="text-on-surface-variant leading-relaxed mb-6">
                  A real-time geographical interface showing donor density, blood bank stock levels, and active emergency calls across the city.
                </p>
                <Link to="/map" className="inline-flex items-center gap-2 text-primary font-bold group-hover:gap-4 transition-all">
                  View map <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </div>
              {/* Emergency Alert */}
              <div className="bg-primary p-10 rounded-2xl shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4">
                  <span className="material-symbols-outlined text-primary-fixed opacity-30 text-8xl" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
                </div>
                <div className="w-14 h-14 bg-primary-container rounded-xl flex items-center justify-center mb-8 relative z-10">
                  <span className="material-symbols-outlined text-on-primary-container text-3xl">campaign</span>
                </div>
                <h3 className="text-2xl font-bold mb-4 tracking-tight text-on-primary relative z-10">Emergency Alert</h3>
                <p className="text-primary-fixed leading-relaxed mb-6 relative z-10">
                  Instantly broadcast critical requests to all compatible donors within a 5km radius during life-threatening shortages.
                </p>
                <Link to="/emergency" className="inline-flex items-center gap-2 text-on-primary font-bold group-hover:gap-4 transition-all relative z-10">
                  Set alerts <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Blood Type Cards Section */}
        <section className="py-24 bg-surface-container-low overflow-hidden">
          <div className="container mx-auto px-8 grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="bg-surface-bright p-6 rounded-xl border border-outline-variant/10">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase mb-4 inline-block text-white" style={{ backgroundColor: '#2e7d32' }}>Success</span>
                    <h4 className="text-3xl font-black text-on-surface">O+</h4>
                    <p className="text-xs text-secondary font-bold uppercase tracking-widest mt-2">Critical Match</p>
                  </div>
                  <div className="bg-surface-bright p-6 rounded-xl border border-outline-variant/10">
                    <span className="bg-tertiary text-white px-3 py-1 rounded-full text-[10px] font-black uppercase mb-4 inline-block">Rare</span>
                    <h4 className="text-3xl font-black text-on-surface">AB-</h4>
                    <p className="text-xs text-secondary font-bold uppercase tracking-widest mt-2">Urgent Need</p>
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="bg-surface-bright p-6 rounded-xl border border-outline-variant/10">
                    <span className="bg-primary text-white px-3 py-1 rounded-full text-[10px] font-black uppercase mb-4 inline-block">Universal</span>
                    <h4 className="text-3xl font-black text-on-surface">O-</h4>
                    <p className="text-xs text-secondary font-bold uppercase tracking-widest mt-2">Always High Demand</p>
                  </div>
                  <div className="bg-surface-bright p-6 rounded-xl border border-outline-variant/10">
                    <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase mb-4 inline-block text-white" style={{ backgroundColor: '#ed6c02' }}>Stable</span>
                    <h4 className="text-3xl font-black text-on-surface">A+</h4>
                    <p className="text-xs text-secondary font-bold uppercase tracking-widest mt-2">Routine Update</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <span className="text-primary font-black uppercase tracking-[0.3em] text-xs mb-4 block">The Donor Inventory</span>
              <h2 className="text-5xl font-black tracking-tighter text-on-surface mb-8">Precision Tracking for Every Blood Type</h2>
              <p className="text-lg text-on-surface-variant leading-relaxed mb-8">
                Our real-time dashboard provides a clinical breakdown of regional supplies. We don't just find donors; we orchestrate a strategic response to medical shortages.
              </p>
              <Link
                to="/map"
                className="bg-on-surface text-surface px-10 py-4 rounded-lg font-bold hover:bg-primary transition-all inline-block"
              >
                View Full Statistics
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Mobile FAB */}
      <div className="fixed bottom-8 right-8 z-50 md:hidden">
        <Link to="/emergency" className="bg-primary text-on-primary w-14 h-14 rounded-full shadow-2xl flex items-center justify-center active:scale-95 transition-transform">
          <span className="material-symbols-outlined text-3xl">emergency</span>
        </Link>
      </div>
    </div>
  )
}
