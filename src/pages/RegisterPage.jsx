import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Toast from '../components/Toast'

export default function RegisterPage() {
  const navigate = useNavigate()
  const mapPreviewRef = useRef(null)
  const leafletPreviewRef = useRef(null)
  const previewMarkerRef = useRef(null)

  const [form, setForm] = useState({
    name: '', age: '', gender: '', blood: '',
    phone: '', email: '', city: '',
    lat: '', lng: '',
    available: true,
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState({ visible: false, message: '' })

  const showToast = (message) => {
    setToast({ visible: true, message })
    setTimeout(() => setToast({ visible: false, message: '' }), 3500)
  }

  // Leaflet preview map (loaded via CDN in index.html)
  const initPreviewMap = (lat, lng) => {
    const L = window.L
    if (!L) return

    if (!leafletPreviewRef.current) {
      const map = L.map('preview-map', { zoomControl: false, attributionControl: false })
      leafletPreviewRef.current = map
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map)
    }

    const map = leafletPreviewRef.current
    map.setView([lat, lng], 15)

    if (previewMarkerRef.current) map.removeLayer(previewMarkerRef.current)

    const icon = window.L.divIcon({
      className: '',
      html: `<span class="material-symbols-outlined" style="color:#91000a;font-size:2rem;font-variation-settings:'FILL' 1">location_on</span>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    })
    previewMarkerRef.current = L.marker([lat, lng], { icon }).addTo(map)
  }

  const handleGPS = () => {
    if (!navigator.geolocation) {
      showToast('❌ Geolocation not supported by your browser')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6)
        const lng = pos.coords.longitude.toFixed(6)
        setForm((f) => ({ ...f, lat, lng }))
        showToast('📍 Location captured!')
        setTimeout(() => initPreviewMap(parseFloat(lat), parseFloat(lng)), 100)
      },
      () => showToast('❌ Location access denied — please enter coordinates manually')
    )
  }

  // Update map preview when lat/lng is typed manually
  useEffect(() => {
    const lat = parseFloat(form.lat)
    const lng = parseFloat(form.lng)
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      const timer = setTimeout(() => initPreviewMap(lat, lng), 500)
      return () => clearTimeout(timer)
    }
  }, [form.lat, form.lng])

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Full name is required'
    const age = parseInt(form.age)
    if (!form.age || isNaN(age) || age < 18 || age > 65) errs.age = 'Age must be between 18 and 65'
    if (!form.gender || form.gender === '') errs.gender = 'Please select a gender'
    if (!form.blood || form.blood === '') errs.blood = 'Please select a blood group'
    const phone = form.phone.replace(/\D/g, '')
    if (!phone || phone.length !== 10) errs.phone = 'Phone must be exactly 10 digits'
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email address'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setLoading(true)

    const { error } = await supabase.from('donors').insert([{
      name: form.name.trim(),
      age: parseInt(form.age),
      gender: form.gender,
      blood_group: form.blood,
      phone: form.phone.replace(/\D/g, ''),
      email: form.email.trim().toLowerCase(),
      city: form.city.trim() || null,
      latitude: form.lat ? parseFloat(form.lat) : null,
      longitude: form.lng ? parseFloat(form.lng) : null,
      is_available: form.available,
    }])

    setLoading(false)

    if (error) {
      if (error.code === '23505') {
        showToast('❌ This email is already registered!')
        setErrors((prev) => ({ ...prev, email: 'Email already in use' }))
      } else {
        showToast('❌ Error: ' + error.message)
      }
      return
    }

    showToast('✅ Registered successfully! Redirecting to login…')
    setTimeout(() => navigate('/login'), 2000)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <Navbar />

      <main className="pt-8 min-h-screen flex items-start justify-center px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left: Image + Info */}
          <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-xl h-64 lg:h-96 group">
              <img
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ease-in-out"
                alt="blood donation laboratory"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDUIWhmFT4O0iTadWPaLpKgMC3DOf3XMzSfmbac0b-Eo0om2KYYfznTT_fWvXc8M_NXtwGnsgyNMCIqA-wPW1qoGy4ahaLrGCfcJ8otHmHVe1FOlg-PzR4zYEJkX0l34JUT7RNwkg6elPi1aDeaugr_t1DQMeaFeQ83wUnsL5K-aA1heiOvT0WqlW_BFmYxtVLT6BEacbTKjSmiY1PUwkYOrGm76PRAnJQrdK5RF-9cfc_7YyTfAavb2dXybR_RkHJ_KGbaLb42BtaN"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6">
                <h1 className="text-4xl font-extrabold tracking-tighter text-white leading-none">JOIN THE<br />VITAL PULSE</h1>
                <p className="text-on-primary-container mt-2 text-sm uppercase tracking-widest font-semibold opacity-90">Every Drop Counts Toward Precision Medicine</p>
              </div>
            </div>
            <div className="bg-surface-container-low p-8 rounded-xl space-y-4">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-primary scale-125">verified</span>
                <div>
                  <p className="font-bold text-on-surface">Verified Network</p>
                  <p className="text-sm text-on-surface-variant">Connect with major regional hospitals and blood banks instantly.</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-primary scale-125">emergency</span>
                <div>
                  <p className="font-bold text-on-surface">Urgent Alerting</p>
                  <p className="text-sm text-on-surface-variant">Receive priority notifications during critical blood shortages.</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-primary scale-125">database</span>
                <div>
                  <p className="font-bold text-on-surface">Live Database</p>
                  <p className="text-sm text-on-surface-variant">Your profile appears instantly on the map for nearby hospitals.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="lg:col-span-7 bg-surface-container-lowest p-8 lg:p-12 rounded-xl shadow-2xl shadow-primary/5">
            <div className="mb-10">
              <h2 className="text-2xl font-bold tracking-tight text-on-surface mb-2">Donor Registration</h2>
              <p className="text-on-surface-variant">Complete your profile to become a life-saving anchor in our community.</p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant">Full Name</label>
                  <input name="name" value={form.name} onChange={handleChange}
                    className="w-full bg-surface-container-high border-none rounded px-4 py-3 outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="Johnathan Doe" type="text" />
                  {errors.name && <p className="text-red-600 text-xs font-semibold">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant">Age</label>
                  <input name="age" value={form.age} onChange={handleChange}
                    className="w-full bg-surface-container-high border-none rounded px-4 py-3 outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="25" type="number" min="18" max="65" />
                  {errors.age && <p className="text-red-600 text-xs font-semibold">{errors.age}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant">Gender</label>
                  <select name="gender" value={form.gender} onChange={handleChange}
                    className="w-full bg-surface-container-high border-none rounded px-4 py-3 outline-none">
                    <option value="">Select Option</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Non-binary</option>
                    <option>Prefer not to say</option>
                  </select>
                  {errors.gender && <p className="text-red-600 text-xs font-semibold">{errors.gender}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant">Blood Group</label>
                  <select name="blood" value={form.blood} onChange={handleChange}
                    className="w-full bg-surface-container-high border-none rounded px-4 py-3 outline-none">
                    <option value="">Select Type</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg}>{bg}</option>
                    ))}
                  </select>
                  {errors.blood && <p className="text-red-600 text-xs font-semibold">{errors.blood}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant">Phone</label>
                  <input name="phone" value={form.phone} onChange={handleChange}
                    className="w-full bg-surface-container-high border-none rounded px-4 py-3 outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="9999999999" type="tel" />
                  {errors.phone && <p className="text-red-600 text-xs font-semibold">{errors.phone}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant">Email</label>
                  <input name="email" value={form.email} onChange={handleChange}
                    className="w-full bg-surface-container-high border-none rounded px-4 py-3 outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="you@email.com" type="email" />
                  {errors.email && <p className="text-red-600 text-xs font-semibold">{errors.email}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant">City</label>
                <input name="city" value={form.city} onChange={handleChange}
                  className="w-full bg-surface-container-high border-none rounded px-4 py-3 outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="Chennai" type="text" />
              </div>

              {/* Location */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-grow space-y-2 w-full">
                    <label className="text-xs uppercase tracking-widest font-bold text-on-surface-variant">Location (Lat / Lng)</label>
                    <div className="flex gap-2">
                      <input name="lat" value={form.lat} onChange={handleChange}
                        className="w-1/2 bg-surface-container-high border-none rounded px-4 py-3 outline-none"
                        placeholder="Latitude" type="text" />
                      <input name="lng" value={form.lng} onChange={handleChange}
                        className="w-1/2 bg-surface-container-high border-none rounded px-4 py-3 outline-none"
                        placeholder="Longitude" type="text" />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleGPS}
                    className="flex items-center justify-center gap-2 bg-secondary-container text-on-secondary-container px-6 py-3 rounded font-bold hover:bg-secondary hover:text-white transition-all shrink-0 w-full md:w-auto"
                  >
                    <span className="material-symbols-outlined text-sm">my_location</span>
                    USE GPS
                  </button>
                </div>

                {/* Map Preview */}
                <div className="h-40 bg-surface-container-high rounded-lg overflow-hidden relative">
                  <div ref={mapPreviewRef} id="preview-map" style={{ width: '100%', height: '100%' }}></div>
                  {!form.lat && !form.lng && (
                    <div className="absolute inset-0 flex items-center justify-center flex-col gap-2 bg-surface-container-high">
                      <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
                      <p className="text-xs text-on-surface-variant font-semibold">Click "USE GPS" or enter coordinates</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Availability Toggle */}
              <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-lg">
                <div>
                  <span className="font-bold text-on-surface block">Available for Donation</span>
                  <span className="text-xs text-on-surface-variant">Turn off if you are currently ineligible or unwell.</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" name="available" checked={form.available} onChange={handleChange} className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-primary to-primary-container text-white py-4 rounded-lg font-black tracking-widest uppercase hover:opacity-90 transition-all shadow-xl shadow-primary/20 active:scale-95 duration-200 disabled:opacity-60 flex items-center justify-center gap-3"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                      </svg>
                      Saving…
                    </>
                  ) : (
                    'Complete Registration'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <Footer />
      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}
