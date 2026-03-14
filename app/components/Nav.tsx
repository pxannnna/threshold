import Link from "next/link";

export function Nav() {
  return (
    <header className="border-b border-[#e5e2dd] bg-[#FAF8F5]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-xl font-semibold tracking-tight text-[#1C1917]">
          THRESHOLD
        </Link>
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="text-[#1C1917] hover:underline"
          >
            Discover
          </Link>
          <Link
            href="/captions"
            className="text-[#1C1917] hover:underline"
          >
            Captions
          </Link>
          <Link
            href="/route"
            className="text-[#1C1917] hover:underline"
          >
            Safe Route
          </Link>
          <Link
            href="/submit"
            className="rounded bg-[#1C1917] px-4 py-2 text-sm font-medium text-[#FAF8F5] hover:bg-[#2d2a26]"
          >
            Submit Your Show
          </Link>
        </div>
      </nav>
    </header>
  );
}
