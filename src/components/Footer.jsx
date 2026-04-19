export default function Footer() {
  return (
    <footer className="bg-surface-container-low w-full px-8 py-12 flex flex-col md:flex-row justify-between items-center border-t border-outline-variant/10">
      <div className="flex flex-col gap-2 mb-4 md:mb-0">
        <span className="font-bold text-red-900 text-lg">BloodLink Precision</span>
        <p className="font-inter text-xs tracking-widest uppercase text-on-surface-variant opacity-60">
          © 2024 BloodLink Precision. All Rights Reserved.
        </p>
      </div>
      <div className="flex flex-wrap gap-6">
        <a className="font-inter text-xs tracking-widest uppercase text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity" href="#">Privacy Policy</a>
        <a className="font-inter text-xs tracking-widest uppercase text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity" href="#">Terms of Service</a>
        <a className="font-inter text-xs tracking-widest uppercase text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity" href="#">Donor Guidelines</a>
        <a className="font-inter text-xs tracking-widest uppercase text-on-surface-variant opacity-60 hover:opacity-100 transition-opacity" href="#">Clinical Standards</a>
      </div>
    </footer>
  )
}
