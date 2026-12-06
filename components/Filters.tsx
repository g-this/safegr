'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useLang } from './LangProvider';
import { HEALTH_CATEGORY, NOMOI, TAXONOMY, type Named, type Tab } from '@/lib/nomoi';
import type { Key } from '@/lib/i18n';

interface State { tab: Tab; nomos: string; cat: string; sub: string; q: string }
type Props = State & { subs: Named[] };

const TABS: { id: Tab; label: Key }[] = [
  { id: 'product', label: 'tabProducts' },
  { id: 'import', label: 'tabImports' },
  { id: 'health', label: 'tabHealth' },
  { id: 'water', label: 'tabWater' },
];

export default function Filters({ subs, ...state }: Props) {
  const router = useRouter();
  const { lang, t } = useLang();
  const [text, setText] = useState(state.q);

  const nomoi = useMemo(() => [...NOMOI].sort((a, b) => a[lang].localeCompare(b[lang], lang)), [lang]);
  const cats = TAXONOMY.filter((c) => c.domain === (state.tab === 'water' ? 'water' : 'product') && (state.tab === 'health' ? c.el === HEALTH_CATEGORY : c.el !== HEALTH_CATEGORY));

  const go = (patch: Partial<State>) => {
    const next = { ...state, ...patch };
    const p = new URLSearchParams();
    if (next.tab !== 'product') p.set('tab', next.tab);
    (['nomos', 'cat', 'sub', 'q'] as const).forEach((k) => { if (next[k]) p.set(k, next[k]); });
    const qs = p.toString();
    router.push(qs ? `/?${qs}` : '/', { scroll: false });
  };

  const submit = (e: FormEvent) => { e.preventDefault(); go({ q: text.trim() }); };

  return (
    <section className="filters">
      <div className="tabs" role="tablist">
        {TABS.map(({ id, label }) => (
          <button key={id} type="button" role="tab" aria-selected={state.tab === id}
            onClick={() => { setText(''); go({ tab: id, cat: '', sub: '', q: '' }); }}>
            {t(label)}
          </button>
        ))}
      </div>

      {state.tab === 'import' || state.tab === 'health' ? (
        <p className="hint">{t(state.tab === 'health' ? 'healthNote' : 'importsNote')}</p>
      ) : (
        <>
          <label className="field">
            <span>{t('nomos')}</span>
            <select value={state.nomos} onChange={(e) => go({ nomos: e.target.value })}>
              <option value="">{t('allNomoi')}</option>
              {nomoi.map((n) => <option key={n.el} value={n.el}>{n[lang]}</option>)}
            </select>
          </label>
          {state.nomos && <p className="hint">{t(state.tab === 'product' ? 'nationwideNote' : 'waterNote')}</p>}
        </>
      )}

      <form className="search" role="search" onSubmit={submit}>
        <input type="search" aria-label={t('searchLabel')} placeholder={t('searchPlaceholder')}
          value={text} onChange={(e) => setText(e.target.value)} maxLength={80} />
        <button type="submit" className="btn">{t('searchBtn')}</button>
      </form>

      {cats.length > 1 && (
        <div className="pills" role="group" aria-label={t('categories')}>
          <button type="button" aria-pressed={!state.cat} onClick={() => go({ cat: '', sub: '' })}>{t('all')}</button>
          {cats.map((c) => (
            <button key={c.el} type="button" aria-pressed={state.cat === c.el} onClick={() => go({ cat: c.el, sub: '' })}>
              <span aria-hidden="true">{c.icon} </span>{c[lang]}
            </button>
          ))}
        </div>
      )}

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
