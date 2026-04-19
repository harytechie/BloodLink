// Shared donor data used across Map and Emergency pages
export const DONORS = [
  {
    name: "Ravi Kumar",
    blood: "O+",
    lat: 13.0950,
    lng: 80.2750,
    distance: "2.3km",
    status: "Available",
    phone: "9876543210",
    initials: "RK"
  },
  {
    name: "Priya S",
    blood: "A+",
    lat: 13.0780,
    lng: 80.2650,
    distance: "4.1km",
    status: "Available",
    phone: "9876543211",
    initials: "PS"
  },
  {
    name: "Mohamed Ali",
    blood: "B+",
    lat: 13.1020,
    lng: 80.2900,
    distance: "6.5km",
    status: "Unavailable",
    phone: "9876543212",
    initials: "MA"
  },
  {
    name: "Sneha R",
    blood: "AB+",
    lat: 13.0650,
    lng: 80.2580,
    distance: "8.2km",
    status: "Available",
    phone: "9876543213",
    initials: "SR"
  },
  {
    name: "Karthik M",
    blood: "O-",
    lat: 13.0700,
    lng: 80.2820,
    distance: "11km",
    status: "Available",
    phone: "9876543214",
    initials: "KM"
  },
  {
    name: "Divya T",
    blood: "A-",
    lat: 13.0880,
    lng: 80.2700,
    distance: "3.7km",
    status: "Unavailable",
    phone: "9876543215",
    initials: "DT"
  }
]

export const BLOOD_GROUP_COLORS = {
  "O+": "#2e7d32",      // green
  "A+": "#00487d",      // tertiary blue
  "B+": "#d97706",      // orange
  "AB+": "#7c3aed",     // purple
  "O-": "#91000a",      // primary red
  "A-": "#0d9488",      // teal
  "AB-": "#6d28d9",     // violet
  "B-": "#c2410c",      // orange-red
}

// Haversine formula to calculate distance between two lat/lng points in km
export function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
