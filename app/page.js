'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
const Arena = dynamic(() => import('../components/Arena'), { ssr: false });

export default function Home() {
  return (
    <div className="stage">
      <div className="bar"><div><h1>Yesterday&apos;s mistakes, today&apos;s game.</h1>
        <p>Students speak at home. The class plays with the mistakes they share.</p></div></div>
      <Arena scores={[4, 5]} />
      <div className="bar">
        <Link className="btn" href="/play">Play the demo game</Link>
        <Link className="btn teal" href="/class">See the class screen</Link>
        <Link className="btn coral" href="/speak">Speak and get checked</Link>
      </div>
    </div>
  );
}
