import { useEffect, useState } from 'react';
import { addDays, addWeeks, format, isSameDay, startOfWeek } from 'date-fns';
import { useTranslation } from '../i18n';
import { questCategories, useTreasureQuest } from '../hooks/useTreasureQuest';
import { QuestArt, QuestLandscape } from './TreasureQuestArt';
import '../styles/treasure-quest.css';

function Progress({ balance, threshold }: { balance: number; threshold: number }) {
  return <div className="quest-progress" role="progressbar" aria-label="Progress toward treasure"
    aria-valuenow={Math.min(balance, threshold)} aria-valuemax={threshold}>
    <span style={{ width: `${Math.min(100, 100 * balance / threshold)}%` }} />
  </div>;
}

function questStatus(balance: number, threshold: number) {
  const count = Math.floor(balance / threshold);
  if (count > 1) return `${count} treasures unlocked!`;
  if (count === 1) return 'Treasure unlocked!';
  const remaining = threshold - balance;
  return `${remaining} more ${remaining === 1 ? 'star' : 'stars'} to unlock`;
}

export function TreasureQuestCard() {
  const { members, snapshot, error, openChild } = useTreasureQuest();
  const children = members.filter(member => member.role === 'child' && snapshot?.participants.includes(member.id));
  return <section className="quest-widget" aria-label="Treasure Quest">
    <h3 className="dash-sidebar-heading"><QuestArt art="chest" size={24} /> Treasure Quest</h3>
    {error && <p role="status">{error}</p>}
    {!snapshot && !error && <p>Loading Treasure Quest…</p>}
    {snapshot && children.length === 0 && <p>No children enrolled. Open Treasure Quest to choose participants.</p>}
    {snapshot && children.map(member => {
      const balance = snapshot.balances[member.id] ?? 0;
      const threshold = snapshot.starsPerTreasure;
      return <button type="button" className="quest-widget-child" key={member.id} onClick={() => openChild(member.id)}>
        <span className="quest-widget-label"><strong>{member.name}</strong><b>{balance}/{threshold} ★</b></span>
        <Progress balance={balance} threshold={threshold} />
        <span className="quest-widget-status"><QuestArt art={balance >= threshold ? 'open' : 'chest'} size={24} />
          {questStatus(balance, threshold)}</span>
      </button>;
    })}
  </section>;
}

export function TreasureQuestView({ preferredChild, onBack }: { preferredChild?: string; onBack: () => void }) {
  const { snapshot, members, error, busy, mutate, refresh } = useTreasureQuest();
  const { dateLocale } = useTranslation();
  const [selected, setSelected] = useState(preferredChild);
  const [week, setWeek] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [now, setNow] = useState(() => new Date());
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmClaim, setConfirmClaim] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    const timer = window.setTimeout(() => {
      setUnlocked(false);
      setConfirmClaim(false);
    }, 120_000);
    return () => window.clearTimeout(timer);
  }, [unlocked]);

  const profiles = members.filter(member => member.role === 'child');
  const children = profiles.filter(member => snapshot?.participants.includes(member.id));
  const child = children.find(member => member.id === selected) ?? children[0];
  const parents = members.filter(member => member.role === 'parent' && member.pin);
  const canEdit = parents.length === 0 || unlocked;
  const balance = child ? snapshot?.balances[child.id] ?? 0 : 0;
  const threshold = snapshot?.starsPerTreasure ?? 15;
  const treasure = balance >= threshold;
  const date = (day: Date, pattern: string) => format(day, pattern, { locale: dateLocale });

  async function save(action: Parameters<typeof mutate>[0]) {
    setFormError('');
    try {
      await mutate(action);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save your change.');
    }
  }

  return <div className="quest-page">
    <header className="quest-banner">
      <QuestLandscape />
      <button type="button" className="quest-back" onClick={onBack}>← Dashboard</button>
      <div className="quest-title"><QuestArt art="chest" size={52} /><h1>Treasure Quest</h1></div>
    </header>
    <div className="quest-content">
      <div className="quest-management">
        {!canEdit ? <form onSubmit={event => {
          event.preventDefault();
          const valid = parents.some(parent => parent.pin === pin);
          setPinError(!valid);
          setUnlocked(valid);
          setPin('');
        }}>
          <label>Parent PIN <input type="password" inputMode="numeric" autoComplete="off"
            value={pin} onChange={event => setPin(event.target.value)} required /></label>
          <button>Unlock editing</button>
          {pinError && <span role="alert">That PIN does not match a parent.</span>}
        </form> : <>
          {snapshot && <details>
            <summary>Choose participants</summary>
            {profiles.length === 0 && <p>Add child profiles in Settings → Family.</p>}
            {profiles.map(profile => <label key={profile.id}>
              <input type="checkbox" checked={snapshot.participants.includes(profile.id)} disabled={busy}
                onChange={event => {
                  setConfirmClaim(false);
                  void save({ type: 'participation', memberId: profile.id, enabled: event.target.checked });
                }} />
              {profile.name}
            </label>)}
          </details>}
          {parents.length > 0 && <button type="button" onClick={() => {
            setUnlocked(false);
            setConfirmClaim(false);
          }}>Lock editing</button>}
        </>}
      </div>
      {error && <p role="alert">{error} <button type="button" onClick={() => void refresh()}>Retry</button></p>}
      {formError && <p className="quest-error" role="alert">{formError}</p>}
      {!snapshot && !error && <p role="status">Loading Treasure Quest…</p>}
      {snapshot && !child && <p>Choose which children will have a Treasure Quest chart.</p>}
      {child && snapshot && <>
        <nav className="quest-children" aria-label="Choose a child">
          {children.map(profile => <button type="button" key={profile.id} aria-pressed={child.id === profile.id}
            onClick={() => { setSelected(profile.id); setConfirmClaim(false); setFormError(''); }}>
            <span className="quest-avatar" style={{ borderColor: profile.color }}>
              {/^(https?:|data:image\/|blob:|\/)/.test(profile.avatar)
                ? <img src={profile.avatar} alt="" />
                : (profile.avatar || profile.name.slice(0, 1))}
            </span>
            <span>{profile.name} <b>{snapshot.balances[profile.id] ?? 0} ★</b></span>
          </button>)}
        </nav>
        <section className="quest-treasure" aria-label="Available stars">
          <div className={treasure ? 'quest-chest quest-chest-open' : 'quest-chest'}>
            <QuestArt art={treasure ? 'open' : 'chest'} size={108} />
          </div>
          <div>
            <div className="quest-eyebrow">Available stars</div>
            <div className="quest-balance" aria-live="polite">{balance} / {threshold} <QuestArt art="star" /></div>
            <Progress balance={balance} threshold={threshold} />
            <p className="quest-status">{questStatus(balance, threshold)}</p>
          </div>
          {treasure && canEdit && <div className="quest-claim">
            <button type="button" className="quest-gold" disabled={busy} onClick={() => {
              if (!confirmClaim) { setConfirmClaim(true); return; }
              setConfirmClaim(false);
              void save({ type: 'claim', memberId: child.id });
            }}>{confirmClaim ? `Confirm · spend ${threshold} stars` : 'Claim Treasure'}</button>
            {confirmClaim && <button type="button" onClick={() => setConfirmClaim(false)}>Cancel</button>}
          </div>}
        </section>
        <div className="quest-week">
          <button type="button" aria-label="Previous week" onClick={() => setWeek(addWeeks(week, -1))}>‹</button>
          <h2>{date(week, 'MMM d')} – {date(addDays(week, 6), 'MMM d, yyyy')}</h2>
          <button type="button" aria-label="Next week" onClick={() => setWeek(addWeeks(week, 1))}>›</button>
          <button type="button" onClick={() => setWeek(startOfWeek(new Date(), { weekStartsOn: 1 }))}>This week</button>
        </div>
        <table className="quest-chart" aria-label={`${child.name}'s weekly reward chart`}>
          <thead><tr><th scope="col">Day</th>{questCategories.map(category => <th key={category.id} scope="col">
            <QuestArt art={category.id} /><span>{category.name}</span>
          </th>)}</tr></thead>
          <tbody>{Array.from({ length: 7 }, (_, index) => {
            const day = addDays(week, index);
            const dayKey = format(day, 'yyyy-MM-dd');
            const today = isSameDay(day, now);
            return <tr key={dayKey} className={today ? 'quest-today' : undefined}>
              <th scope="row" aria-current={today ? 'date' : undefined}><span>{date(day, 'EEEE')}</span> <small>{date(day, 'd')}</small></th>
              {questCategories.map(category => {
                const earned = snapshot.awards.some(award => award.memberId === child.id &&
                  award.date === dayKey && award.category === category.id);
                return <td key={category.id}><button type="button" className="quest-star"
                  disabled={!canEdit || busy} aria-pressed={earned}
                  aria-label={`${date(day, 'EEEE')}, ${category.name}`}
                  onClick={() => void save({ type: 'award', memberId: child.id, date: dayKey, category: category.id, earned: !earned })}>
                  <QuestArt art="star" size={28} />
                </button></td>;
              })}
            </tr>;
          })}</tbody>
        </table>
      </>}
    </div>
  </div>;
}
