import { useEffect, useState, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { supabase } from '../lib/supabase'
import { BLOOD_GROUP_COLORS, haversineDistance } from '../data/donors'

// Fix leaflet default icon paths broken by Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Blood group colors
const bloodColors = {
  'O+': '#16a34a', 'O-': '#91000a',
  'A+': '#00487d', 'A-': '#0d9488',
  'B+': '#ea580c', 'B-': '#7c3aed',
  'AB+': '#9333ea', 'AB-': '#db2777',
}

// Custom pill marker icon
const createIcon = (blood, isAvailable = true) =>
  L.divIcon({
    className: '',
    html: `<div style="
      background:${bloodColors[blood] || '#91000a'};
      color:white;font-weight:900;font-size:10px;font-family:Inter,sans-serif;
      padding:4px 8px;border-radius:12px;white-space:nowrap;
      box-shadow:0 2px 10px rgba(0,0,0,0.35);border:2px solid white;
      opacity:${isAvailable ? 1 : 0.5};">
      ${blood}
    </div>`,
    iconSize: [40, 24],
    iconAnchor: [20, 24],
    popupAnchor: [0, -28],
  })

// User location blue pulse marker
const userIcon = L.divIcon({
  className: '',
  html: '<div class="map-pulse"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
})

// Component to fly map to user position
function FlyToUser({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position) map.flyTo(position, 13, { duration: 1.5 })
  }, [position, map])
  return null
}

const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const DISTANCES = [5, 10, 25, 50]

export default function MapPage() {
  const [searchParams] = useSearchParams()
  const [donors, setDonors] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [userPos, setUserPos] = useState([13.0827, 80.2707]) // Chennai default
  const [selectedBlood, setSelectedBlood] = useState(searchParams.get('blood') || 'All')
  const [selectedDist, setSelectedDist] = useState(50)
  const [availOnly, setAvailOnly] = useState(false)

  // Fetch donors from Supabase
  const fetchDonors = async () => {
    setLoading(true)
    setError(null)
    const { data, error: err } = await supabase
      .from('donors')
      .select('*')
      .not('latitude', 'is', null)
      .not('longitude', 'is', null)

    if (err) {
      setError('Failed to load donors: ' + err.message)
      setLoading(false)
      return
    }
    setDonors(data || [])
    setFiltered(data || [])
    setLoading(false)
  }

  // Get user position
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
        () => {} // silently fall back to default
      )
    }
    fetchDonors()
  }, [])

  // Real-time subscription: auto-add new donors
  useEffect(() => {
    const channel = supabase
      .channel('donors-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'donors' },
        (payload) => {
          if (payload.new.latitude && payload.new.longitude) {
            setDonors((prev) => [...prev, payload.new])
          }
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  // Apply filters whenever deps change
  useEffect(() => {
    let result = [...donors]

    if (selectedBlood !== 'All') {
      result = result.filter((d) => d.blood_group === selectedBlood)
    }

    if (availOnly) {
      result = result.filter((d) => d.is_available)
    }

    result = result.filter((d) => {
      const dist = haversineDistance(
        userPos[0], userPos[1],
        d.latitude, d.longitude
      )
      return dist <= selectedDist
    })

    setFiltered(result)
  }, [donors, selectedBlood, selectedDist, availOnly, userPos])

  const calcDist = (d) =>
    haversineDistance(userPos[0], userPos[1], d.latitude, d.longitude).toFixed(1)

  return (
    <div className="bg-surface text-on-surface font-body h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-surface flex justify-between items-center w-full px-8 py-4 z-50 flex-shrink-0 border-b border-outline-variant/10">
        <Link to="/" className="text-2xl font-black tracking-tighter text-red-900 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>water_drop</span>
          BloodLink
        </Link>
        <nav className="hidden md:flex items-center gap-8 font-inter tracking-tight font-bold">
          <Link className="text-on-surface-variant hover:text-red-700 transition-colors" to="/">Find Donors</Link>
          <Link className="text-on-surface-variant hover:text-red-700 transition-colors" to="/emergency">Emergency</Link>
          <Link className="text-on-surface-variant hover:text-red-700 transition-colors" to="/register">Register</Link>
          <Link className="text-on-surface-variant hover:text-red-700 transition-colors" to="/map">Map</Link>
          {localStorage.getItem('userRole') === 'Admin' && (
            <Link className="text-on-surface-variant hover:text-red-700 transition-colors" to="/blood-demand">Blood Demand</Link>
          )}
        </nav>
        <div className="flex items-center gap-4">
          <button onClick={fetchDonors} title="Refresh donors" className="p-2 rounded-full hover:bg-surface-container-high transition-all">
            <span className="material-symbols-outlined text-on-surface-variant">refresh</span>
          </button>
          <Link to="/login" className="p-2 rounded-full hover:bg-surface-container-high transition-all">
            <span className="material-symbols-outlined text-on-surface-variant">account_circle</span>
          </Link>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <aside className="w-80 flex-shrink-0 flex flex-col bg-surface-container-highest shadow-2xl z-40 overflow-hidden">
          <div className="px-6 pt-6 mb-4">
            <h2 className="font-inter text-sm tracking-wide uppercase font-semibold text-red-900">Donor Dashboard</h2>
            <div className="flex items-center gap-2 mt-1">
              {loading ? (
                <span className="text-xs text-on-surface-variant italic">Loading donors…</span>
              ) : error ? (
                <span className="text-xs text-red-600 font-semibold">{error}</span>
              ) : (
                <span className="text-xs font-bold text-primary">{filtered.length} donors found near you</span>
              )}
              {/* Real-time indicator */}
              <span className="ml-auto flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block"></span>
                <span className="text-[9px] uppercase tracking-widest text-green-600 font-bold">Live</span>
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 custom-scrollbar space-y-6">
            {/* Blood Group Filter */}
            <section>
              <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-3">Blood Group</label>
              <div className="blood-grid">
                {BLOOD_GROUPS.map((bg) => (
                  <button
                    key={bg}
                    onClick={() => setSelectedBlood(bg)}
                    className={`p-2 text-xs font-bold rounded-lg transition-all ${
                      selectedBlood === bg
                        ? 'bg-primary text-on-primary'
                        : 'border border-outline-variant hover:bg-surface-container-high'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
            </section>

            {/* Distance Filter */}
            <section>
              <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-3">
                Distance: <span className="text-primary">{selectedDist}km</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {DISTANCES.map((d) => (
                  <button
                    key={d}
                    onClick={() => setSelectedDist(d)}
                    className={`px-3 py-1 text-xs rounded-full transition-all ${
                      selectedDist === d
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low border border-outline-variant hover:bg-surface-container-high'
                    }`}
                  >
                    {d}km
                  </button>
                ))}
              </div>
            </section>

            {/* Availability Toggle */}
            <section>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Available Only</span>
                <div
                  onClick={() => setAvailOnly(!availOnly)}
                  className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${availOnly ? 'bg-primary' : 'bg-surface-container-high'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all shadow ${availOnly ? 'left-5' : 'left-0.5'}`}></div>
                </div>
              </label>
            </section>

            {/* Donor List */}
            <section>
              <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-3">
                Matched Donors ({filtered.length})
              </label>
              <div className="space-y-2">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-12 bg-surface-container-low rounded-xl animate-pulse"></div>
                  ))
                ) : filtered.length === 0 ? (
                  <p className="text-xs text-on-surface-variant italic text-center py-4">No donors match your filters</p>
                ) : (
                  filtered.slice(0, 8).map((donor) => (
                    <div key={donor.id} className="flex items-center gap-3 p-2 rounded-xl bg-surface-container-low">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0"
                        style={{ backgroundColor: bloodColors[donor.blood_group] || '#91000a' }}
                      >
                        {donor.name?.charAt(0)}{donor.name?.split(' ')[1]?.charAt(0) || ''}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">{donor.name}</p>
                        <p className="text-[9px] text-on-surface-variant">
                          {donor.blood_group} • {calcDist(donor)}km away
                        </p>
                      </div>
                      <span
                        className="text-[9px] font-bold"
                        style={{ color: donor.is_available ? '#16a34a' : '#dc2626' }}
                      >
                        {donor.is_available ? '●' : '○'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          <div className="p-6 flex-shrink-0 border-t border-outline-variant/10">
            <div className="text-[10px] uppercase tracking-widest text-on-surface-variant text-center mb-3 font-bold">
              {donors.length} total registered donors
            </div>
          </div>
        </aside>

        {/* Map */}
        <section className="flex-1 relative">
          {typeof window !== 'undefined' && (
            <MapContainer
              center={userPos}
              zoom={13}
              style={{ width: '100%', height: '100%', zIndex: 0 }}
              zoomControl={false}
            >
              <TileLayer
                attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* Fly to user when position updates */}
              <FlyToUser position={userPos} />

              {/* User location marker */}
              <Marker position={userPos} icon={userIcon}>
                <Popup>
                  <strong>📍 You are here</strong>
                </Popup>
              </Marker>

              {/* Donor markers */}
              {filtered.map((donor) => (
                <Marker
                  key={donor.id}
                  position={[donor.latitude, donor.longitude]}
                  icon={createIcon(donor.blood_group, donor.is_available)}
                >
                  <Popup maxWidth={240}>
                    <div style={{ fontFamily: 'Inter,sans-serif', minWidth: '200px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '50%',
                          background: bloodColors[donor.blood_group] || '#91000a',
                          color: 'white', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontWeight: '900', fontSize: '12px'
                        }}>
                          {donor.name?.charAt(0)}{donor.name?.split(' ')[1]?.charAt(0) || ''}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: '800', fontSize: '14px' }}>{donor.name}</div>
                          <div style={{ fontSize: '11px', color: '#666' }}>
                            🩸 {donor.blood_group} &nbsp;|&nbsp; 📍 {calcDist(donor)}km
                          </div>
                        </div>
                      </div>
                      {donor.city && <div style={{ fontSize: '12px', marginBottom: '4px' }}>🏙 {donor.city}</div>}
                      <div style={{ fontSize: '12px', marginBottom: '8px' }}>
                        <span style={{
                          display: 'inline-block', padding: '2px 8px', borderRadius: '99px',
                          background: donor.is_available ? '#dcfce7' : '#fee2e2',
                          color: donor.is_available ? '#16a34a' : '#dc2626',
                          fontWeight: '700', fontSize: '11px'
                        }}>
                          {donor.is_available ? '✅ Available' : '❌ Unavailable'}
                        </span>
                      </div>
                      <a
                        href={`tel:${donor.phone}`}
                        style={{
                          display: 'block', textAlign: 'center', background: '#91000a',
                          color: 'white', padding: '8px', borderRadius: '8px',
                          fontWeight: '700', fontSize: '12px', textDecoration: 'none'
                        }}
                      >
                        📞 Call {donor.phone}
                      </a>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}

          {/* Error overlay */}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-30">
              <div className="bg-white p-6 rounded-xl shadow-2xl text-center max-w-sm">
                <span className="material-symbols-outlined text-red-600 text-4xl block mb-2">error</span>
                <p className="font-bold text-red-700 mb-4">{error}</p>
                <button onClick={fetchDonors} className="bg-primary text-white px-6 py-2 rounded-lg font-bold hover:bg-primary-container transition-all">
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Summary card */}
          <div className="absolute top-4 right-4 z-30 w-64">
            <div className="bg-white/85 backdrop-blur-xl p-4 rounded-2xl shadow-2xl border border-white/30">
              <div className="flex justify-between items-center mb-3">
                <span className="font-black text-sm tracking-tight">Nearby Donors</span>
                <span className="bg-primary text-white text-[9px] font-black px-2 py-0.5 rounded-full">
                  {filtered.filter((d) => d.is_available).length} Available
                </span>
              </div>
              {filtered.slice(0, 3).map((donor) => (
                <div key={donor.id} className="flex items-center gap-2 py-1.5 border-b border-outline-variant/10 last:border-0">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-black shrink-0"
                    style={{ backgroundColor: bloodColors[donor.blood_group] || '#91000a' }}
                  >
                    {donor.blood_group}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold truncate">{donor.name}</p>
                    <p className="text-[8px] text-on-surface-variant">{calcDist(donor)}km</p>
                  </div>
                  <span style={{ color: donor.is_available ? '#16a34a' : '#dc2626', fontSize: '10px', fontWeight: 900 }}>
                    {donor.is_available ? '●' : '○'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Zoom controls */}
          <div className="absolute bottom-12 right-4 flex flex-col gap-2 z-30">
            <button className="w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center hover:bg-gray-50 transition-colors font-bold text-lg">+</button>
            <button className="w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center hover:bg-gray-50 transition-colors font-bold text-lg">−</button>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-surface-container-low w-full px-8 flex items-center justify-between py-3 z-50 border-t border-outline-variant/10 flex-shrink-0">
        <span className="font-bold text-red-900 font-inter text-xs tracking-widest uppercase">BloodLink Precision</span>
        <div className="flex gap-6 font-inter text-[10px] tracking-widest uppercase">
          <Link className="text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity" to="/register">Register as Donor</Link>
          <Link className="text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity" to="/emergency">Emergency Request</Link>
        </div>
      </footer>
    </div>
  )
}
