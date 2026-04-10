export default function Footer() {
  return (
    <footer className="mt-16 border-t border-black/10 bg-black text-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-8 text-center text-sm md:flex-row md:px-8 md:text-left">
        <p>Copyright {new Date().getFullYear()} S Square Realty. All rights reserved.</p>
        <p className="text-gold-300">Curated homes. Serious investments. Trusted advisors.</p>
      </div>
    </footer>
  )
}
