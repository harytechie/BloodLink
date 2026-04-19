import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Toast from '../components/Toast'
import { supabase } from '../lib/supabase'
import { BLOOD_GROUP_COLORS } from '../data/donors'

export default function EmergencyPage() {
  const [form, setForm] = useState({
    patientName: '',
    hospital: '',
    bloodGroup: '',
    units: '',
  })
  const [urgency, setUrgency] = useState('Critical')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [matchedDonors, setMatchedDonors] = useState([])
  const [toast, setToast] = useState({ visible: false, message: '' })
  const [userLat, setUserLat] = useState(null)
  const [userLng, setUserLng] = useState(null)

  const showToast = (message) => {
    setToast({ visible: true, message })
    setTimeout(() => setToast({ visible: false, message: '' }), 3500)
  }

  // Read ?blood= from URL and get user location
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlBlood = params.get('blood')
    if (urlBlood) setForm((f) => ({ ...f, bloodGroup: urlBlood }))

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLat(pos.coords.latitude)
          setUserLng(pos.coords.longitude)
        },
        () => {}
      )
    }
  }, [])

  const validate = () => {
    const errs = {}
    if (!form.patientName.trim()) errs.patientName = 'Patient name is required'
    if (!form.hospital.trim()) errs.hospital = 'Hospital name is required'
    if (!form.bloodGroup || form.bloodGroup === 'Select Type') errs.bloodGroup = 'Blood group is required'
    const u = parseInt(form.units)
    if (!form.units || isNaN(u) || u < 1 || u > 10) errs.units = 'Units must be between 1 and 10'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setLoading(true)

    // Save request to blood_requests table
    const { error: reqError } = await supabase.from('blood_requests').insert([{
      patient_name: form.patientName.trim(),
      hospital: form.hospital.trim(),
      blood_group: form.bloodGroup,
      units: parseInt(form.units),
      urgency,
      latitude: userLat,
      longitude: userLng,
      status: 'pending',
    }])

    if (reqError) {
      setLoading(false)
      showToast('❌ Failed to save request: ' + reqError.message)
      return
    }

    // Fetch matching available donors from DB
    const { data: matches, error: matchError } = await supabase
      .from('donors')
      .select('*')
      .eq('blood_group', form.bloodGroup)
      .eq('is_available', true)
      .limit(5)

    setLoading(false)

    if (matchError) {
      showToast('⚠️ Request saved but could not fetch donors: ' + matchError.message)
    } else {
      setMatchedDonors(matches || [])
    }

    setSubmitted(true)
    showToast('✅ Alert broadcast! Nearest donors have been notified.')
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  const urgencyLevels = ['Low', 'High', 'Critical']

  const bloodOptions = [
    'Select Type', 'O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'
  ]

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow pt-8 pb-12 px-6 lg:px-12 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Form */}
        <div className="lg:col-span-5 space-y-8">
          <header>
            <span className="text-primary font-bold tracking-widest uppercase text-xs">Priority Protocol</span>
            <h1 className="text-5xl font-black tracking-tighter text-on-surface mt-2">Emergency Request</h1>
            <p className="text-on-surface-variant mt-4 max-w-md">
              Immediate mobilization of the BloodLink network. Complete the clinical requirements to alert nearby verified donors.
            </p>
          </header>

          {/* Success Card */}
          {submitted && (
            <div className="bg-green-50 text-green-800 p-4 rounded-xl flex items-start gap-4 border-l-4 border-green-600">
              <span className="material-symbols-outlined text-green-600 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <div>
                <p className="font-bold">Request submitted successfully</p>
                <p className="text-sm opacity-80">
                  {matchedDonors.length > 0
                    ? `${matchedDonors.length} compatible donor(s) found nearby.`
                    : 'No available donors currently match this blood group.'}
                </p>
              </div>
            </div>
          )}

          <section className="bg-surface-container-low p-8 rounded-xl">
            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Patient Name */}
              <div className="space-y-2">
                <label className="block text-xs font-bold tracking-widest uppercase text-on-surface-variant">Patient Name</label>
                <input
                  name="patientName"
                  value={form.patientName}
                  onChange={handleChange}
                  className="w-full bg-surface-container-high border-none rounded-lg p-4 outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="Full Legal Name"
                  type="text"
                />
                {errors.patientName && <p className="text-red-600 text-xs font-semibold">{errors.patientName}</p>}
              </div>

              {/* Hospital */}
              <div className="space-y-2">
                <label className="block text-xs font-bold tracking-widest uppercase text-on-surface-variant">Medical Facility / Hospital</label>
                <input
                  name="hospital"
                  value={form.hospital}
                  onChange={handleChange}
                  className="w-full bg-surface-container-high border-none rounded-lg p-4 outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="Enter hospital name"
                  type="text"
                />
                {errors.hospital && <p className="text-red-600 text-xs font-semibold">{errors.hospital}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Blood Group */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold tracking-widest uppercase text-on-surface-variant">Blood Group</label>
                  <select
                    name="bloodGroup"
                    value={form.bloodGroup}
                    onChange={handleChange}
                    className="w-full bg-surface-container-high border-none rounded-lg p-4 outline-none appearance-none"
                  >
                    {bloodOptions.map((opt) => (
                      <option key={opt} value={opt === 'Select Type' ? '' : opt}>{opt}</option>
                    ))}
                  </select>
                  {errors.bloodGroup && <p className="text-red-600 text-xs font-semibold">{errors.bloodGroup}</p>}
                </div>
                {/* Units */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold tracking-widest uppercase text-on-surface-variant">Units Required</label>
                  <input
                    name="units"
                    value={form.units}
                    onChange={handleChange}
                    className="w-full bg-surface-container-high border-none rounded-lg p-4 outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="1–10"
                    type="number"
                    min="1"
                    max="10"
                  />
                  {errors.units && <p className="text-red-600 text-xs font-semibold">{errors.units}</p>}
                </div>
              </div>

              {/* Urgency */}
              <div className="space-y-4">
                <label className="block text-xs font-bold tracking-widest uppercase text-on-surface-variant">Urgency Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {urgencyLevels.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setUrgency(level)}
                      className={`py-3 rounded-lg font-bold text-xs uppercase transition-all ${
                        urgency === level
                          ? 'bg-primary text-on-primary shadow-lg ring-2 ring-primary ring-offset-2'
                          : 'bg-surface-container-high text-on-surface-variant hover:bg-secondary-container'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-5 rounded-xl bg-gradient-to-r from-primary to-primary-container text-on-primary font-black uppercase tracking-tighter text-lg shadow-xl active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                    Broadcasting…
                  </>
                ) : (
                  'Broadcast Alert'
                )}
              </button>
            </form>
          </section>
        </div>

        {/* Right: Map + Donors */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="relative h-[400px] lg:h-[450px] w-full rounded-2xl overflow-hidden shadow-inner bg-surface-container-highest">
            <img
              className="w-full h-full object-cover grayscale brightness-75"
              alt="Map with donor locations"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCwVDnBseIT4_NsV3D8Pe20yQcJ1JhxBAFW_ju7lSx8lpDGjjkrrUGKc4DBWZQBN7NrO1k187-KTah98xwfOFD9AJelrlSXhYXf-k_DgUGB-fGCfkP6sNG-E_yXADr1xksO9kEz3QfPL4x-eQ8Wwiw7wknOx6FxoZuMXotFdknUy_6OoFH3BDbe_cdAKa6MeayK0KdC4R3lUyHwtkKuTWtfiLXq0nLz6__hRcSQU9ZhWTkFMNpwElYBpgyNOcMENKI6u81ImTtZ7K34"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            <div className="absolute bottom-6 left-6 glass-panel p-4 rounded-xl shadow-2xl flex items-center gap-4">
              <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
              <span className="font-bold text-sm tracking-tight">
                {submitted
                  ? `${matchedDonors.length} Matched Donor(s) Found`
                  : 'Live Donor Network Active'}
              </span>
            </div>
            <Link
              to="/map"
              className="absolute top-4 right-4 bg-white/90 text-primary px-4 py-2 rounded-lg font-bold text-xs hover:bg-white transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">open_in_new</span>
              Open Full Map
            </Link>
          </div>

          {/* Matched / Default Donors */}
          <div className="mt-8 space-y-6">
            <div className="flex justify-between items-end">
              <h2 className="text-2xl font-black tracking-tight text-on-surface">
                {submitted ? 'Matched Donors' : 'Recently Registered'}
              </h2>
              <span className="text-primary font-bold text-xs uppercase tracking-widest flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block"></span>
                Live DB
              </span>
            </div>

            {submitted && matchedDonors.length === 0 ? (
              <div className="text-center py-12 bg-surface-container-low rounded-2xl">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant block mb-3">search_off</span>
                <p className="font-bold text-on-surface-variant">No available donors for <span className="text-primary">{form.bloodGroup}</span></p>
                <Link to="/map" className="text-primary font-bold text-sm hover:underline mt-3 inline-block">Browse all donors on map →</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(submitted ? matchedDonors : []).slice(0, 4).map((donor) => (
                  <div key={donor.id} className="bg-surface-container-highest hover:bg-surface-bright transition-all p-6 rounded-2xl flex justify-between items-start">
                    <div className="flex gap-4">
                      <div className="relative">
                        <div
                          className="w-14 h-14 rounded-full flex items-center justify-center font-black text-white text-lg border-2 border-primary"
                          style={{ backgroundColor: BLOOD_GROUP_COLORS[donor.blood_group] || '#91000a' }}
                        >
                          {donor.name?.charAt(0)}{donor.name?.split(' ')[1]?.charAt(0) || ''}
                        </div>
                        <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-surface"></div>
                      </div>
                      <div>
                        <h3 className="font-bold text-on-surface">{donor.name}</h3>
                        <p className="text-on-surface-variant text-sm flex items-center gap-1">
                          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>location_on</span>
                          {donor.city || 'Location not set'}
                        </p>
                        <a
                          href={`tel:${donor.phone}`}
                          className="inline-flex mt-2 px-3 py-1 rounded-full text-[10px] font-black bg-primary text-on-primary uppercase tracking-widest items-center gap-1"
                        >
                          📞 {donor.phone}
                        </a>
                      </div>
                    </div>
                    <div
                      className="w-12 h-12 flex items-center justify-center rounded-full font-black text-sm text-white shrink-0"
                      style={{ backgroundColor: BLOOD_GROUP_COLORS[donor.blood_group] || '#91000a' }}
                    >
                      {donor.blood_group}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!submitted && (
              <div className="text-center py-8 bg-surface-container-low rounded-2xl">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant block mb-2">campaign</span>
                <p className="text-on-surface-variant font-medium">Fill the form and broadcast your request to see matched donors here.</p>
              </div>
            )}

            <div className="pt-2 text-center">
              <Link to="/map" className="text-primary font-black uppercase text-xs tracking-[0.2em] hover:tracking-[0.3em] transition-all">
                View All Donors on Live Map →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}
