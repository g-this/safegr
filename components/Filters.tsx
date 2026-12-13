'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useLang } from './LangProvider';
import { CYBER_CATEGORY, HEALTH_CATEGORY, NOMOI, TAXONOMY, type Named, type Tab } from '@/lib/nomoi';
import type { Key } from '@/lib/i18n';

interface State { tab: Tab; scope: string; nomos: string; cat: string; sub: string; q: string }
type Props = State & { subs: Named[] };

export default function Filters({ subs, ...state }: Props) {
  const router = useRouter();
  const { lang, t } = useLang();
  const [text, setText] = useState(state.q);

  const nomoi = useMemo(() => [...NOMOI].sort((a, b) => a[lang].localeCompare(b[lang], lang)), [lang]);
  const cats = state.tab === 'service' ? [] : TAXONOMY.filter((c) => c.domain === (state.tab === 'water' ? 'water' : state.tab === 'hazard' ? 'hazard' : 'product') && (state.tab === 'health' ? c.el === HEALTH_CATEGORY : state.tab === 'cyber' ? c.el === CYBER_CATEGORY : c.el !== HEALTH_CATEGORY && c.el !== CYBER_CATEGORY));

  const go = (patch: Partial<State>) => {
    const next = { ...state, ...patch };
    const p = new URLSearchParams();
    if (next.tab !== 'product') p.set('tab', next.tab);
    (['scope', 'nomos', 'cat', 'sub', 'q'] as const).forEach((k) => { if (next[k] && !(k === 'scope' && next[k] === 'gr')) p.set(k, next[k]); });
    const qs = p.toString();
    router.push(qs ? `/?${qs}` : '/', { scroll: false });
  };

  const submit = (e: FormEvent) => { e.preventDefault(); go({ q: text.trim() }); };

  return (
    <section className="filters">
      {state.tab === 'import' || state.tab === 'health' || state.tab === 'hazard' || state.tab === 'service' ? (
        <p className="hint">{t(state.tab === 'health' ? 'healthNote' : state.tab === 'hazard' ? 'hazardNote' : state.tab === 'service' ? 'serviceNote' : 'importsNote')}</p>
      ) : state.tab === 'product' || state.tab === 'cyber' ? (
        <>
          <div className="pills pills-scope" role="group" aria-label={t(state.tab === 'cyber' ? 'tabCyber' : 'tabProducts')}>
            {([['gr', 'scopeGr'], ['eu', state.tab === 'cyber' ? 'scopeWorld' : 'scopeEu']] as const).map(([v, k]) => (
              <button key={v} type="button" aria-pressed={state.scope === v} onClick={() => go({ scope: v })}>{t(k)}</button>
            ))}
          </div>
          {state.tab === 'cyber' && <p className="hint">{t('cyberNote')}</p>}
        </>
      ) : (
        <>
          <label className="field">
            <span>{t('nomos')}</span>
            <select value={state.nomos} onChange={(e) => go({ nomos: e.target.value })}>
              <option value="">{t('allNomoi')}</option>
              {nomoi.map((n) => <option key={n.el} value={n.el}>{n[lang]}</option>)}
            </select>
          </label>
          {state.nomos && <p className="hint">{t('waterNote')}</p>}
        </>
      )}

      {state.tab !== 'hazard' && (
      <form className="search" role="search" onSubmit={submit}>
        <input type="search" aria-label={t('searchLabel')} placeholder={t(state.tab === 'water' && state.sub === 'Παραλίες' ? 'searchBeach' : 'searchPlaceholder')}
          value={text} onChange={(e) => setText(e.target.value)} maxLength={80} />
        <button type="submit" className="btn">{t('searchBtn')}</button>
      </form>
      )}

      {cats.length > 1 && (
        <div className="pills" role="group" aria-label={t('categories')}>
          <button type="button" aria-pressed={!state.cat} onClick={() => go({ cat: '', sub: '' })}>{t('all')}</button>
          {cats.map((c) => (
            <button key={c.el} type="button" className="icon-pill" aria-label={c[lang]} title={c[lang]} aria-pressed={state.cat === c.el} onClick={() => go({ cat: c.el, sub: '' })}>
              <span aria-hidden="true">{c.icon}</span>
            </button>
          ))}
        </div>
      )}

      {state.cat && <p className="hint">{cats.find((c) => c.el === state.cat)?.[lang]}</p>}

      {subs.length > 0 && (
        <div className="pills pills-sub" role="group" aria-label={t('subcategories')}>
          <button type="button" aria-pressed={!state.sub} onClick={() => go({ sub: '' })}>{t('all')}</button>
          {subs.map((s) => (
            <button key={s.el} type="button" aria-pressed={state.sub === s.el} onClick={() => go({ sub: s.el })}>
              {s[lang] || s.el}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
