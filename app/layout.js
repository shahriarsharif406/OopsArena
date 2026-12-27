import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './globals.css';
import Link from 'next/link';

export const metadata = { title: 'OopsArena', description: "Yesterday's mistakes, today's game." };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/" className="brand">Oops<b>Arena</b></Link>
          <nav><Link href="/speak">Speak</Link><Link href="/class">Class</Link><Link href="/play">Play</Link><Link href="/plans">Plans</Link></nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
