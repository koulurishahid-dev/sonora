import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen w-full bg-[#07070A] text-[#F8FAFC] flex flex-col items-center justify-center px-6 text-center">
      <div className="max-w-md space-y-5">
        <p className="text-xs font-mono uppercase tracking-[0.25em] text-[#C4B5FD]">
          404 • Track Not Found
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          NAA PAATALU <span className="text-[#A78BFA]">(నా పాటలు)</span>
        </h1>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          The page or melody you are looking for does not exist in your sanctuary.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#A78BFA] text-[#07070A] font-bold text-sm hover:bg-[#C4B5FD] transition-colors"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
