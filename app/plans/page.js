import Link from 'next/link';
export const metadata = { title: 'Plans · OopsArena' };
const PLANS = [
  ['Try', 'Free', 'One class. The full voice partner and game, to test it with real students.'],
  ['Teacher', '$9 / month', 'Unlimited classes and games for one teacher. No per-student fee.'],
  ['School', '$7 / teacher / month', 'Five teachers or more, with a shared progress view and a data agreement.'],
];
export default function Plans() {
  return (
    <div className="page">
      <h1>One price per teacher, not per student.</h1>
      <p>Planned pricing. Payments are not switched on; this is the model we want to test with adult language schools.</p>
      {PLANS.map(([name, price, what]) => <div className="card" key={name}><h2>{name}</h2><p className="code small">{price}</p><p>{what}</p></div>)}
      <Link className="btn teal" href="/class">Try the class screen</Link>
    </div>
  );
}
