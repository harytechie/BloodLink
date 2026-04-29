import { Link, useLocation } from 'react-router-dom'

const navLinks = [
  { label: 'Find Donors', to: '/' },
  { label: 'Emergency', to: '/emergency' },
  { label: 'Register', to: '/register' },
  { label: 'Map', to: '/map' },
  { label: 'Blood Demand', to: '/blood-demand' },
]

export default function Navbar() {
  const location = useLocation()
  const userRole = localStorage.getItem('userRole')

  const filteredLinks = navLinks.filter(link => {
    if (link.label === 'Blood Demand') {
      return userRole === 'Admin'
    }
    return true
  })

  return (
    <header className="bg-surface z-50 relative">
      <nav className="flex justify-between items-center w-full px-8 py-4 max-w-full mx-auto">
        <Link to="/" className="text-2xl font-black tracking-tighter text-red-900 no-underline">
          BloodLink
        </Link>
        <div className="hidden md:flex items-center space-x-8 font-inter tracking-tight font-bold">
          {filteredLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={
                location.pathname === link.to
                  ? 'text-red-900 border-b-2 border-red-900 hover:text-red-700 transition-colors'
                  : 'text-on-surface-variant hover:text-red-700 transition-colors'
              }
            >
              {link.label}
            </Link>
          ))}
        </div>    
        <div className="flex items-center space-x-4">
          <button className="p-2 text-on-surface-variant hover:text-red-700 transition-colors">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <Link to="/login" className="p-2 text-on-surface-variant hover:text-red-700 transition-colors">
            <span className="material-symbols-outlined">account_circle</span>
          </Link>
        </div>
      </nav>
    </header>
  )
}
