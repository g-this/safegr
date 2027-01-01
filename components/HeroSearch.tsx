'use client';
import { useLang } from './LangProvider';

const WORDS = {
  el: ['γάλα', 'νερό', 'σεισμός'],
  en: ['milk', 'water', 'earthquake'],
};

/** Plain GET search (the home page already reads ?q=). The typing animation is CSS only and hides once the field is used. */
export default function HeroSearch({ tab }: { tab: string }) {
  const { lang } = useLang();
  const en = lang === 'en';
  const words = WORDS[en ? 'en' : 'el'];
  return (
    <form className="hq" action="/" method="get" role="search">
      {tab !== 'product' && <input type="hidden" name="tab" value={tab} />}
      <label className="sr-only" htmlFor="hq-q">{en ? 'Search alerts' : 'Αναζήτηση στις ειδοποιήσεις'}</label>
      <div className="hq-box">
        <span className="hq-g" aria-hidden="true">&gt;</span>
        <input id="hq-q" name="q" type="search" maxLength={80} autoComplete="off" placeholder=" " />
        <span className="hq-ty" aria-hidden="true">
          {words.map((w, i) => (
            <span key={w} className={`hq-${i + 1}`} style={{ '--n': w.length } as React.CSSProperties}>{w}</span>
          ))}
        </span>
        <button className="hq-go" type="submit" aria-label={en ? 'Search' : 'Αναζήτηση'}>→</button>
      </div>
    </form>
  );
}
