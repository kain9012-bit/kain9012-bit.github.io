import React, { useEffect, useState } from 'react';
import { ExternalLink, Wrench } from 'lucide-react';
import { Badge, EmptyState, SecHead } from './Ui';
import { HUB } from './LectureTab';

/** 강의자료실(ai-lecture-hub)의 practices.js 항목 */
export interface Practice {
  id: string;
  tool: 'prep' | 'html' | 'ext' | 'gas' | 'more';
  level: number;
  title: string;
  short: string;
  href: string;
  guide?: boolean;
  need?: string;
}
interface Practices { updated: string; start: string; items: Practice[] }

declare global {
  interface Window { PRACTICES?: Practices }
}

/** 실습 목록도 강의자료실 한 곳에서만 관리한다. 여기서는 그 practices.js 를 읽어 보여줄 뿐이다. */
let cache: Promise<Practices> | null = null;
const loadPractices = () => {
  if (window.PRACTICES) return Promise.resolve(window.PRACTICES);
  if (cache) return cache;
  cache = new Promise<Practices>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `${HUB}practices.js?t=${Date.now()}`;
    s.onload = () => (window.PRACTICES ? resolve(window.PRACTICES) : reject(new Error('empty')));
    s.onerror = () => reject(new Error('load'));
    document.head.appendChild(s);
  });
  cache.catch(() => { cache = null; });
  return cache;
};

const GROUPS: { tool: Practice['tool']; title: string; note: string }[] = [
  { tool: 'prep', title: '먼저 준비', note: 'AI를 붙이는 실습(★4 이상)에만 필요' },
  { tool: 'html', title: 'HTML 웹앱', note: '내 컴퓨터에서 여는 작은 프로그램' },
  { tool: 'ext', title: '크롬 확장 프로그램', note: '지금 보는 웹 화면 위의 도우미 단추' },
  { tool: 'gas', title: '구글 앱스크립트', note: '구글 시트에 붙이는 자동 일꾼' },
  { tool: 'more', title: '더 나아가기', note: '데스크톱 앱 · CLI · 스킬 · MCP · 플러그인 설치' },
];

/** ★ 3.4 → 별 다섯 개 중 채운 만큼 */
const Stars: React.FC<{ v: number }> = ({ v }) => (
  <span className="inline-flex items-center gap-1.5 text-[15px] font-extrabold tabular-nums text-black" aria-label={`난이도 별 다섯 개 중 ${v.toFixed(1)}`}>
    <span aria-hidden="true" className="relative inline-block leading-none tracking-[1px] text-[#d5d9e0]">
      ★★★★★
      <span className="absolute inset-0 overflow-hidden whitespace-nowrap text-[#f08a24]" style={{ width: `${(v / 5) * 100}%` }}>★★★★★</span>
    </span>
    {v.toFixed(1)}
  </span>
);

export const PracticeList: React.FC = () => {
  const [data, setData] = useState<Practices | null>(null);
  const [fail, setFail] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setFail(false);
    loadPractices().then(setData).catch(() => setFail(true));
  }, [retry]);

  const n = data?.items.filter((p) => p.tool !== 'prep' && !p.guide).length ?? 0;

  return (
    <>
      <section className="hero" aria-label="도구 고르기">
        <p className="big nr-title">
          {data ? <>바이브코딩 실습 <em>{n}개</em>, 쉬운 것부터</> : '바이브코딩 실습자료'}
        </p>
        <p className="note">처음이면 도구 고르기부터 보세요. 실습마다 문제 상황 → 요청문 → 따라 하기 → 고쳐 가기 순서입니다.</p>
        <div className="row">
          <a href={HUB + (data?.start ?? 'practices/index.html')} target="_blank" rel="noopener noreferrer" className="go">
            도구 고르기부터 보기 <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {fail ? (
        <section className="sec">
          <EmptyState icon={<Wrench className="w-6 h-6" aria-hidden="true" />} title="실습 목록을 불러오지 못했습니다"
            desc="실습 목록에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.">
            <button type="button" className="btn" onClick={() => setRetry((k) => k + 1)}>다시 시도</button>
          </EmptyState>
        </section>
      ) : !data ? (
        <p role="status" className="py-10 text-[15px] text-[var(--nr-gray)]">실습 목록을 불러오는 중…</p>
      ) : (
        GROUPS.map((g) => {
          const list = data.items.filter((p) => p.tool === g.tool);
          if (!list.length) return null;
          return (
            <section key={g.tool} id={`sec-pr-${g.tool}`} className="sec" aria-labelledby={`h-pr-${g.tool}`}>
              <SecHead id={`h-pr-${g.tool}`} count={list.length} note={g.note}>{g.title}</SecHead>
              <ul className="sec-body grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((p) => (
                  <li key={p.id} className="min-w-0">
                    <article className="tile flex flex-col h-full p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-3 min-h-[26px]">
                        {p.tool === 'prep' ? <Badge tone="amber">API 키</Badge>
                          : p.tool === 'more' ? <Badge tone="green">설치 안내</Badge>
                          : p.guide ? <Badge tone="navy">먼저 보기</Badge> : <Stars v={p.level} />}
                      </div>
                      <h3 className="mt-3 text-[19px] font-extrabold leading-snug text-black">{p.title}</h3>
                      <p className="mt-1 text-[15px] text-[var(--nr-sub)] flex-1">{p.short}</p>
                      {p.need && <p className="mt-2 text-[14px] text-[var(--nr-sub)]"><b className="text-[#33363d]">쓰는 실습</b> {p.need}</p>}
                      <p className="mt-5 pt-4 border-t border-[var(--nr-line)]">
                        <a href={HUB + p.href} target="_blank" rel="noopener noreferrer" className="btn p">
                          실습 열기 <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </a>
                      </p>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}

      <section id="sec-practice-guide" className="sec" aria-labelledby="h-practice-guide">
        <SecHead id="h-practice-guide">이용 안내</SecHead>
        <div className="soft sec-body">
          <ul className="!mt-0">
            <li>실습은 브라우저에서 바로 열림. ← → 키로 넘기기</li>
            <li>실습파일의 이름·연락처·학교명은 모두 가상 데이터</li>
            <li>AI를 붙이는 실습은 각자 발급한 API 키를 쓰고, 크레딧이 듭니다</li>
            <li>연수·수업에 자유롭게 활용하되, 출처(전북특별자치도교육청 박호용) 표기</li>
          </ul>
        </div>
      </section>
    </>
  );
};
