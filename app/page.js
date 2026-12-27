'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
const Arena = dynamic(() => import('../components/Arena'), { ssr: false });

export default function Home() {
  return (
    <div className="stage">
      <div className="bar"><div><h1>Yesterday&apos;s mistakes, today&apos;s game.</h1>
        <p>Students talk with Pip at home. In class, the mistakes they share become a team game.</p></div></div>
      <Arena scores={[4, 5]} />
      <ol className="steps"><li><b>1. Talk</b> Answer Pip out loud</li><li><b>2. Pool</b> Shared mistakes, no names</li><li><b>3. Play</b> Buzz, fix, smash the Oops</li></ol>
      <div className="bar">
        <Link className="btn" href="/play?demo=1">Play the demo game</Link>
        <Link className="btn teal" href="/class">See the class screen</Link>
        <Link className="btn coral" href="/speak">Talk with Pip</Link>
      </div>
    </div>
  );
}
