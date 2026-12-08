import React from 'react';
import history from '../data/lecture-history.json';
import type { Lecture } from '../types';
import { Badge } from './Ui';

interface Item {
  date: string; end: string | null; time: string | null; hours: number | null;
  title: string; topic: string | null; org: string | null; audience: string | null;
}
export const HISTORY_COUNT = history.items.length;
const items = (history.items as Item[]).slice().sort((a, b) => b.date.localeCompare(a.date));

const WEEK = '일월화수목금토';
const num = (raw: string) => raw.split('.').map((v) => parseInt(v, 10));
const todayN = () => { const n = new Date(); return n.getFullYear() * 10000 + (n.getMonth() + 1) * 100 + n.getDate(); };
const isDone = (raw: string) => { const [y, m, d] = num(raw); return y * 10000 + m * 100 + d < todayN(); };
/** 2026.09.14 ~ 2026.09.15 → 9. 14.(월)~15.(화) */
const day = (it: Item) => {
  const [y, m, d] = num(it.date);
  const a = `${m}. ${d}.(${WEEK[new Date(y, m - 1, d).getDay()]})`;
  if (!it.end) return a;
  const [y2, m2, d2] = num(it.end);
  const w2 = WEEK[new Date(y2, m2 - 1, d2).getDay()];
  return m2 === m ? `${a}~${d2}.(${w2})` : `${a}~${m2}. ${d2}.(${w2})`;
};
const hrs = (h: number | null) => (h == null ? '-' : `${Number.isInteger(h) ? h : h.toFixed(1)}시간`);

/** 강의 이력 — 자료가 없는 출강까지 모두. 강의안이 있는 강의는 위 카드로 연결 */
export const LectureHistory: React.FC<{ lectures: Lecture[] | null; onGo: (id: string) => void }> = ({ lectures, onGo }) => {
  const byDate = new Map((lectures ?? []).map((l) => [l.date, l.id]));
  // 같은 연수의 다른 회차(예: 1회차만 날짜가 맞는 경우)도 같은 자료로 연결
  const base = (s: string) => s.split(' — ')[0];
  const byTitle = new Map<string, string>();
  items.forEach((i) => { const id = byDate.get(i.date); if (id) byTitle.set(base(i.title), id); });
  const total = items.length;
  const done = items.filter((i) => isDone(i.date)).length;
  const hours = items.reduce((s, i) => s + (i.hours ?? 0), 0);
  const years = [...new Set(items.map((i) => i.date.slice(0, 4)))];

  return (
    <section id="sec-lecture-history" className="sec !mt-0" aria-labelledby="h-lecture-history">
      <h2 id="h-lecture-history" className="sr-only">강의 이력</h2>
      <p className="hist-basis">{history.basis} 기준</p>

      <div className="sec-body">
        <ul className="hist-stats">
          <li><b className="tabular-nums">{total}</b><span>강의</span></li>
          <li><b className="tabular-nums">{done}</b><span>완료</span></li>
          <li><b className="tabular-nums">{total - done}</b><span>예정</span></li>
          <li><b className="tabular-nums">{Math.round(hours * 10) / 10}</b><span>강의시간(h)</span></li>
        </ul>

        {years.map((y) => {
          const rows = items.filter((i) => i.date.startsWith(y));
          const h = rows.reduce((s, i) => s + (i.hours ?? 0), 0);
          return (
            <div key={y} className="hist-year">
              <h4><b>{y}년</b> <span className="tabular-nums">{rows.length}건 · {Math.round(h * 10) / 10}시간</span></h4>
              <ul className="hist-list">
                {rows.map((it, k) => {
                  const ok = isDone(it.date);
                  const lec = byDate.get(it.date) ?? byTitle.get(base(it.title));
                  return (
                    <li key={k} className={ok ? '' : 'next'}>
                      <span className="d tabular-nums">{day(it)}</span>
                      <span className="t">
                        <b>{it.title}</b>
                        {it.topic && <small>{it.topic}</small>}
                      </span>
                      <span className="o">{it.org}<small>{it.audience}</small></span>
                      <span className="h tabular-nums">{hrs(it.hours)}</span>
                      <span className="s">
                        <Badge tone={ok ? 'slate' : 'navy'}>{ok ? '완료' : '예정'}</Badge>
                        {lec && <button type="button" className="hist-go" onClick={() => onGo(lec)}>자료</button>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        <p className="hist-note">시간 합계에서 시간 기록이 없는 2건(종료 시각 미기재, 부스 운영) 제외</p>
      </div>
    </section>
  );
};
