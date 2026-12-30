const { useState, useEffect, useMemo, useRef } = React;

    // ============================================================================
    // 실시간 검도 전광판 (흰색/빨강 클래식 방송 스타일 · 개인전 / 단체전 지원)
    // ============================================================================
    function KendoScoreboard({ match, tournamentTitle, defaultMode = 'INDIVIDUAL', onClose, onSaveResult }) {
      const [mode, setMode] = useState(defaultMode); // 'INDIVIDUAL' | 'TEAM'
      const [sec, setSec] = useState(180);
      const [running, setRunning] = useState(false);
      const [akaTeam, setAkaTeam] = useState(match.akaTeam || '청운검도관');
      const [shiroTeam, setShiroTeam] = useState(match.shiroTeam || '상대검도관');
      const [akaPts, setAkaPts] = useState(match.akaPts || []);
      const [shiroPts, setShiroPts] = useState(match.shiroPts || []);
      const [akaHansoku, setAkaHansoku] = useState(match.akaHansoku || 0);
      const [shiroHansoku, setShiroHansoku] = useState(match.shiroHansoku || 0);
      const [nextAka, setNextAka] = useState(match.nextAka || '');
      const [nextShiro, setNextShiro] = useState(match.nextShiro || '');
      const [events, setEvents] = useState(match.events || []);

      // 단체전 상태 (선봉~주장 5인)
      const [teamPosIdx, setTeamPosIdx] = useState(0);
      const [teamBoard, setTeamBoard] = useState(() =>
        TEAM_POSITIONS.map((pos, i) => ({
          pos,
          akaName: i === 0 ? match.aka : '',
          shiroName: i === 0 ? match.shiro : '',
          akaPts: [],
          shiroPts: [],
          akaHansoku: 0,
          shiroHansoku: 0
        }))
      );

      const fmt = (s) =>
        `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

      const addEvent = (text) => {
        setEvents((prev) => [{ time: fmt(sec), text }, ...prev]);
      };

      useEffect(() => {
        if (!running) return;
        const id = setInterval(() => {
          setSec((s) => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(id);
      }, [running]);

      const curTeam = teamBoard[teamPosIdx];
      const curAkaPts = mode === 'INDIVIDUAL' ? akaPts : curTeam.akaPts;
      const curShiroPts = mode === 'INDIVIDUAL' ? shiroPts : curTeam.shiroPts;
      const curAkaHansoku = mode === 'INDIVIDUAL' ? akaHansoku : curTeam.akaHansoku;
      const curShiroHansoku = mode === 'INDIVIDUAL' ? shiroHansoku : curTeam.shiroHansoku;

      const score = (side, code, label) => {
        setRunning(false);
        if (mode === 'INDIVIDUAL') {
          if (side === 'aka') {
            if (akaPts.length < 2) setAkaPts((p) => [...p, code]);
            addEvent(`홍 ${match.aka} - ${label}`);
          } else {
            if (shiroPts.length < 2) setShiroPts((p) => [...p, code]);
            addEvent(`백 ${match.shiro} - ${label}`);
          }
        } else {
          setTeamBoard((prev) =>
            prev.map((row, idx) => {
              if (idx !== teamPosIdx) return row;
              if (side === 'aka' && row.akaPts.length < 2) {
                return { ...row, akaPts: [...row.akaPts, code] };
              }
              if (side === 'shiro' && row.shiroPts.length < 2) {
                return { ...row, shiroPts: [...row.shiroPts, code] };
              }
              return row;
            })
          );
          addEvent(`[${curTeam.pos}] ${side === 'aka' ? '홍' : '백'} ${label}`);
        }
      };

      const hansoku = (side) => {
        setRunning(false);
        if (mode === 'INDIVIDUAL') {
          if (side === 'aka') {
            const next = akaHansoku + 1;
            setAkaHansoku(next);
            addEvent(`홍 ${match.aka} 반칙 ${next}회`);
            if (next % 2 === 0 && shiroPts.length < 2) setShiroPts((p) => [...p, '반']);
          } else {
            const next = shiroHansoku + 1;
            setShiroHansoku(next);
            addEvent(`백 ${match.shiro} 반칙 ${next}회`);
            if (next % 2 === 0 && akaPts.length < 2) setAkaPts((p) => [...p, '반']);
          }
        } else {
          setTeamBoard((prev) =>
            prev.map((row, idx) => {
              if (idx !== teamPosIdx) return row;
              if (side === 'aka') {
                const next = row.akaHansoku + 1;
                return {
                  ...row,
                  akaHansoku: next,
                  shiroPts: next % 2 === 0 && row.shiroPts.length < 2 ? [...row.shiroPts, '반'] : row.shiroPts
                };
              }
              const next = row.shiroHansoku + 1;
              return {
                ...row,
                shiroHansoku: next,
                akaPts: next % 2 === 0 && row.akaPts.length < 2 ? [...row.akaPts, '반'] : row.akaPts
              };
            })
          );
        }
      };

      const teamSummary = useMemo(() => {
        let akaWins = 0;
        let shiroWins = 0;
        let akaTotalPts = 0;
        let shiroTotalPts = 0;
        teamBoard.forEach((r) => {
          akaTotalPts += r.akaPts.length;
          shiroTotalPts += r.shiroPts.length;
          if (r.akaPts.length > r.shiroPts.length) akaWins += 1;
          else if (r.shiroPts.length > r.akaPts.length) shiroWins += 1;
        });
        return { akaWins, shiroWins, akaTotalPts, shiroTotalPts };
      }, [teamBoard]);

      const getWinner = () => {
        if (mode === 'INDIVIDUAL') {
          if (akaPts.length > shiroPts.length) return match.aka;
          if (shiroPts.length > akaPts.length) return match.shiro;
          return '';
        }
        if (teamSummary.akaWins > teamSummary.shiroWins) return match.aka;
        if (teamSummary.shiroWins > teamSummary.akaWins) return match.shiro;
        if (teamSummary.akaTotalPts > teamSummary.shiroTotalPts) return match.aka;
        if (teamSummary.shiroTotalPts > teamSummary.akaTotalPts) return match.shiro;
        return '';
      };

      const resetCurrent = () => {
        setRunning(false);
        setSec(180);
        if (mode === 'INDIVIDUAL') {
          setAkaPts([]);
          setShiroPts([]);
          setAkaHansoku(0);
          setShiroHansoku(0);
        } else {
          setTeamBoard((prev) =>
            prev.map((row, idx) =>
              idx === teamPosIdx ? { ...row, akaPts: [], shiroPts: [], akaHansoku: 0, shiroHansoku: 0 } : row
            )
          );
        }
      };

      const ptBtn = 'py-2 px-2 rounded bg-[#172A5A] hover:bg-[#0C1433] text-white font-bold text-xs shadow';

      return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black p-3 sm:p-6 flex flex-col items-center justify-center">
          <div className="w-full max-w-5xl space-y-4">
            {/* 상단 컨트롤 바 */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-white">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> 대진표로 돌아가기
              </button>
              <div className="flex gap-1 bg-white/10 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('INDIVIDUAL')}
                  className={`px-3 py-1 rounded text-xs font-bold ${mode === 'INDIVIDUAL' ? 'bg-white text-black' : 'text-white/75'}`}
                >
                  개인전 전광판
                </button>
                <button
                  type="button"
                  onClick={() => setMode('TEAM')}
                  className={`px-3 py-1 rounded text-xs font-bold ${mode === 'TEAM' ? 'bg-white text-black' : 'text-white/75'}`}
                >
                  단체전 전광판
                </button>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  className="px-3 py-1.5 rounded-lg bg-[#E60023] hover:bg-[#C4001E] text-white text-xs font-bold"
                >
                  {running ? '일시정지' : '타이머 시작'}
                </button>
                <button
                  type="button"
                  onClick={resetCurrent}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold"
                >
                  초기화
                </button>
              </div>
            </div>

            {/* 실제 전광판 프레임 (흰색/빨강 클래식 양식) */}
            <div className="border-4 border-[#111] bg-black shadow-2xl select-none font-serif-kr">
              {/* 상단 헤더 + 타이머 */}
              <div className="flex items-stretch border-b-4 border-black">
                <div className="flex-1 bg-white text-[#111] font-extrabold text-xl sm:text-3xl tracking-tight px-4 py-2.5 flex items-center justify-center text-center">
                  {tournamentTitle || '검도대회 전광판'}
                  {mode === 'TEAM' ? ` (${curTeam.pos})` : ''}
                </div>
                <div className="w-32 sm:w-44 bg-[#D90429] text-white font-black italic text-3xl sm:text-5xl flex items-center justify-center tracking-wider font-sans">
                  {fmt(sec)}
                </div>
              </div>

              {/* 메인 홍/백 선수 및 소속 영역 */}
              <div className="grid grid-cols-2 border-b-4 border-black">
                {/* 홍 (좌측 진한 빨강) */}
                <div className="bg-[#C00018] text-white p-6 sm:p-10 flex flex-col items-center justify-center gap-4 border-r-2 border-black">
                  <input
                    type="text"
                    value={akaTeam}
                    onChange={(e) => setAkaTeam(e.target.value)}
                    aria-label="홍 소속"
                    className="bg-transparent text-center font-extrabold text-2xl sm:text-4xl tracking-wide w-full focus:outline-none border-b border-transparent focus:border-white/50"
                  />
                  <div className="font-black text-2xl sm:text-4xl tracking-wide text-white">
                    {mode === 'INDIVIDUAL' ? match.aka : curTeam.akaName || match.aka}
                  </div>
                </div>
                {/* 백 (우측 흰색) */}
                <div className="bg-white text-[#111] p-6 sm:p-10 flex flex-col items-center justify-center gap-4 border-l-2 border-black">
                  <input
                    type="text"
                    value={shiroTeam}
                    onChange={(e) => setShiroTeam(e.target.value)}
                    aria-label="백 소속"
                    className="bg-transparent text-center font-extrabold text-2xl sm:text-4xl tracking-wide w-full focus:outline-none border-b border-transparent focus:border-black/30"
                  />
                  <div className="font-black text-2xl sm:text-4xl tracking-wide text-black">
                    {mode === 'INDIVIDUAL' ? match.shiro : curTeam.shiroName || match.shiro}
                  </div>
                </div>
              </div>

              {/* 득점/반칙 6칸 (좌측 홍 3칸 / 우측 백 3칸) */}
              <div className="grid grid-cols-6 bg-[#F8FAFC] border-b-4 border-black h-24 sm:h-32">
                {[0, 1].map((i) => (
                  <div key={`a-${i}`} className="border-r-2 border-black/30 flex items-center justify-center text-3xl sm:text-5xl font-black text-[#C00018]">
                    {curAkaPts[i] || ''}
                  </div>
                ))}
                <div className="border-r-4 border-black flex items-center justify-center text-2xl sm:text-4xl font-black text-[#C00018]">
                  {'▲'.repeat(curAkaHansoku)}
                </div>
                <div className="border-r-2 border-black/30 flex items-center justify-center text-2xl sm:text-4xl font-black text-[#111]">
                  {'▲'.repeat(curShiroHansoku)}
                </div>
                {[0, 1].map((i) => (
                  <div key={`s-${i}`} className={`flex items-center justify-center text-3xl sm:text-5xl font-black text-[#111] ${i === 0 ? 'border-r-2 border-black/30' : ''}`}>
                    {curShiroPts[i] || ''}
                  </div>
                ))}
              </div>

              {/* 하단 다음경기 바 */}
              <div className="grid grid-cols-12 bg-[#EFECE6] text-[#1F2937] font-bold text-base sm:text-xl">
                <div className="col-span-3 sm:col-span-2 px-3 py-2 border-r-2 border-black/25 flex items-center justify-center">
                  다음경기
                </div>
                <div className="col-span-4 sm:col-span-5 px-3 py-2 border-r-2 border-black/25 flex items-center justify-center">
                  <input
                    type="text"
                    placeholder="홍 다음 선수"
                    value={nextAka}
                    onChange={(e) => setNextAka(e.target.value)}
                    className="bg-transparent text-center w-full focus:outline-none placeholder:text-[#1F2937]/40"
                  />
                </div>
                <div className="col-span-5 sm:col-span-5 px-3 py-2 flex items-center justify-center">
                  <input
                    type="text"
                    placeholder="백 다음 선수"
                    value={nextShiro}
                    onChange={(e) => setNextShiro(e.target.value)}
                    className="bg-transparent text-center w-full focus:outline-none placeholder:text-[#1F2937]/40"
                  />
                </div>
              </div>
            </div>

            {/* 단체전 순번 선택 & 요약표 */}
            {mode === 'TEAM' && (
              <div className="p-3 rounded-xl bg-white/10 text-white space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-white">
                    단체전 스코어: 홍 {teamSummary.akaWins}승({teamSummary.akaTotalPts}본) : 백 {teamSummary.shiroWins}승({teamSummary.shiroTotalPts}본)
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {teamBoard.map((row, idx) => (
                      <button
                        key={row.pos}
                        type="button"
                        onClick={() => setTeamPosIdx(idx)}
                        className={`px-2.5 py-1 rounded font-bold ${teamPosIdx === idx ? 'bg-white text-black' : 'bg-white/15 text-white'}`}
                      >
                        {row.pos} ({row.akaPts.length}:{row.shiroPts.length})
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 하단 득점 입력 조작 패널 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-[#2A0B10] border border-[#C00018]/60 space-y-2">
                <div className="text-xs font-bold text-white text-center">홍 (赤) 득점 입력</div>
                <div className="grid grid-cols-5 gap-1.5">
                  <button type="button" className={ptBtn} onClick={() => score('aka', '머', '머리')}>머리</button>
                  <button type="button" className={ptBtn} onClick={() => score('aka', '손', '손목')}>손목</button>
                  <button type="button" className={ptBtn} onClick={() => score('aka', '허', '허리')}>허리</button>
                  <button type="button" className={ptBtn} onClick={() => score('aka', '찌', '찌름')}>찌름</button>
                  <button type="button" className="py-2 px-2 rounded bg-[#C00018] text-white font-bold text-xs" onClick={() => hansoku('aka')}>반칙</button>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#1F2937] border border-white/40 space-y-2">
                <div className="text-xs font-bold text-white text-center">백 (白) 득점 입력</div>
                <div className="grid grid-cols-5 gap-1.5">
                  <button type="button" className={ptBtn} onClick={() => score('shiro', '머', '머리')}>머리</button>
                  <button type="button" className={ptBtn} onClick={() => score('shiro', '손', '손목')}>손목</button>
                  <button type="button" className={ptBtn} onClick={() => score('shiro', '허', '허리')}>허리</button>
                  <button type="button" className={ptBtn} onClick={() => score('shiro', '찌', '찌름')}>찌름</button>
                  <button type="button" className="py-2 px-2 rounded bg-[#C00018] text-white font-bold text-xs" onClick={() => hansoku('shiro')}>반칙</button>
                </div>
              </div>
            </div>

            <div className="flex justify-center pt-1">
              <button
                type="button"
                disabled={!getWinner()}
                onClick={() =>
                  onSaveResult({
                    akaPts: mode === 'INDIVIDUAL' ? akaPts : Array(teamSummary.akaWins).fill('승'),
                    shiroPts: mode === 'INDIVIDUAL' ? shiroPts : Array(teamSummary.shiroWins).fill('승'),
                    akaHansoku,
                    shiroHansoku,
                    events,
                    winner: getWinner()
                  })
                }
                className="px-6 py-2.5 rounded-xl bg-[#27AE60] hover:bg-[#219150] disabled:opacity-40 text-white font-bold text-sm shadow"
              >
                경기 결과 대진표에 반영하기
              </button>
            </div>
          </div>
        </div>
      );
    }

    // ============================================================================
    // 운영위원용 메뉴 (대회 만들기 + 자동 토너먼트 대진표 + 전광판 연동)
    // ============================================================================
    const LucideIcon = ({ name, className = 'w-4 h-4' }) => {
      const ref = useRef(null);

      useEffect(() => {
        if (!ref.current || !window.lucide) return;
        const iconName = name
          .replace(/([A-Z])/g, '-$1')
          .replace(/^-/, '')
          .toLowerCase();
        ref.current.innerHTML = `<i data-lucide="${iconName}" class="${className}"></i>`;
        window.lucide.createIcons({ root: ref.current });
      }, [name, className]);

      return <span ref={ref} className="inline-flex items-center justify-center shrink-0" />;
    };

    const Swords = (p) => <LucideIcon name="Swords" {...p} />;
    const Shield = (p) => <LucideIcon name="Shield" {...p} />;
    const Trophy = (p) => <LucideIcon name="Trophy" {...p} />;
    const CalendarIcon = (p) => <LucideIcon name="Calendar" {...p} />;
    const Award = (p) => <LucideIcon name="Award" {...p} />;
    const User = (p) => <LucideIcon name="User" {...p} />;
    const UserCog = (p) => <LucideIcon name="UserCog" {...p} />;
    const LogOut = (p) => <LucideIcon name="LogOut" {...p} />;
    const Plus = (p) => <LucideIcon name="Plus" {...p} />;
    const Trash2 = (p) => <LucideIcon name="Trash2" {...p} />;
    const Edit3 = (p) => <LucideIcon name="Edit3" {...p} />;
    const AlertCircle = (p) => <LucideIcon name="AlertCircle" {...p} />;
    const CheckCircle2 = (p) => <LucideIcon name="CheckCircle2" {...p} />;
    const XCircle = (p) => <LucideIcon name="XCircle" {...p} />;
    const ChevronLeft = (p) => <LucideIcon name="ChevronLeft" {...p} />;
    const ChevronRight = (p) => <LucideIcon name="ChevronRight" {...p} />;
    const X = (p) => <LucideIcon name="X" {...p} />;
    const MapPin = (p) => <LucideIcon name="MapPin" {...p} />;
    const Download = (p) => <LucideIcon name="Download" {...p} />;
    const Upload = (p) => <LucideIcon name="Upload" {...p} />;
    const PackageCheck = (p) => <LucideIcon name="PackageCheck" {...p} />;
    const CheckSquare = (p) => <LucideIcon name="CheckSquare" {...p} />;
    const Square = (p) => <LucideIcon name="Square" {...p} />;
    const Cake = (p) => <LucideIcon name="Cake" {...p} />;
    const RefreshCw = (p) => <LucideIcon name="RefreshCw" {...p} />;
    const BookOpen = (p) => <LucideIcon name="BookOpen" {...p} />;
    const Users = (p) => <LucideIcon name="Users" {...p} />;
    const Megaphone = (p) => <LucideIcon name="Megaphone" {...p} />;
    const Target = (p) => <LucideIcon name="Target" {...p} />;
    const ClipboardList = (p) => <LucideIcon name="ClipboardList" {...p} />;

    // ============================================================================
    // 상수 및 도메인 헬퍼
    // ============================================================================
    const USERS_KEY = 'kumrok_users_v3';
    const SESSION_KEY = 'kumrok_session_v3';
    const DATA_PREFIX = 'kumrok_data_v3_';
    const DOJOS_KEY = 'kumrok_dojos_v1';

    const FIELD = 'w-full px-3 py-2 rounded-xl bg-white border border-[#0C1433]/15 text-sm';
    const TECHNIQUES = ['머리', '손목', '허리', '찌름', '반칙'];
    const TACTIC_TAGS = ['선제공격', '받아치기/응수기', '연속기', '물러나며 치기'];
    const REFLECTION_TAGS = [
      '#기본기',
      '#연격',
      '#대련',
      '#본국검법',
      '#조선세법',
      '#승단준비'
    ];
    const RANKS = ['무급', '초단', '2단', '3단', '4단', '5단', '6단', '7단', '8단'];
    const RECORD_NATURES = ['공식 대회', '자체 평가전', '교류전·연습경기'];
    const TEAM_POSITIONS = ['선봉', '2위', '중견', '부장', '주장'];

    const createEmptyTeamMembers = () =>
      TEAM_POSITIONS.map((pos) => ({
        pos,
        myName: '',
        oppName: '',
        myPoints: [],
        oppPoints: [],
        result: 'DRAW'
      }));

    const KENDO_QUOTES = [
      {
        idiom: '氣劍體一致(기검체일치)',
        meaning: '기세와 검과 몸이 하나가 되어야 바른 타격이 이루어진다.'
      },
      {
        idiom: '交劍知愛(교검지애)',
        meaning: '칼을 맞대며 서로를 이해하고 존중한다.'
      },
      {
        idiom: '不動心(부동심)',
        meaning: '어떤 상황에서도 흔들리지 않는 평정심을 유지하라.'
      },
      {
        idiom: '守破離(수파리)',
        meaning: '기본을 지키고, 익힌 뒤 깨뜨려 나만의 검을 세운다.'
      },
      {
        idiom: '殘心(잔심)',
        meaning: '타격 후에도 기세와 자세를 흐트러뜨리지 않는 여운을 남겨라.'
      }
    ];

    const todayStr = () => {
      const n = new Date();
      return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
    };

    const getCurrentMonthDate = (day) => {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(Math.min(28, Math.max(1, day))).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    const getStartOfWeekStr = () => {
      const now = new Date();
      const dayOfWeek = now.getDay();
      const diffToMonday = (dayOfWeek + 6) % 7;
      const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
      const y = monday.getFullYear();
      const m = String(monday.getMonth() + 1).padStart(2, '0');
      const d = String(monday.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    const DEFAULT_DOJOS = [
      {
        id: 'dojo-chungwoon',
        name: '청운검도관',
        region: '경기 고양시 일산서구',
        intro: '기본기와 예의를 중시하는 정통 검도 수련장입니다.',
        inviteCode: 'CHW309',
        members: [
          { id: 'guest@kumrok.kr', name: '이도현', rank: '3단', monthAttendance: 18 },
          { id: 'm-park', name: '박진우', rank: '4단', monthAttendance: 21 },
          { id: 'm-jung', name: '정성훈', rank: '2단', monthAttendance: 15 },
          { id: 'm-oh', name: '오상민', rank: '초단', monthAttendance: 12 }
        ],
        notices: [
          {
            id: 'n-1',
            title: '신년 합동 연무 안내',
            body: '다음 주 토요일 오전 9시 본관 마루에서 합동 연무가 진행됩니다.',
            date: getCurrentMonthDate(20)
          }
        ],
        feed: [
          {
            id: 'f-1',
            author: '박진우',
            rank: '4단',
            text: '오늘 퇴격머리 타이밍이 조금씩 살아나고 있습니다.',
            date: getCurrentMonthDate(15)
          },
          {
            id: 'f-2',
            author: '정성훈',
            rank: '2단',
            text: '호구 착용 후 발놀림 30분 더 연습했어요.',
            date: getCurrentMonthDate(16)
          }
        ]
      }
    ];

    const generateInviteCode = () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 6; i += 1) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      return code;
    };

    const SCHEDULE_PACKING_TEMPLATES = {
      '공식 대회': [
        '호구 세트(면·갑·갑상·호완)',
        '예비 죽도 2자루 이상',
        '면수건(여분)',
        '도복·하카마',
        '명찰·등판',
        '신분증'
      ],
      '승단 심사': [
        '정남염 도복·하카마',
        '호구 세트',
        '규정 무게 죽도',
        '목검(대도·소도)',
        '단증 사본·신분증'
      ],
      '합동 훈련/전지훈련': [
        '호구 세트',
        '예비 죽도',
        '여벌 도복·하카마',
        '세면도구·수건',
        '상비약'
      ],
      '장비 점검': [
        '죽도 사포·동백기름',
        '선혁·중결혁·면끈 여분',
        '호구 건조제'
      ]
    };

    const createPackingChecklist = (category, checkedCount = 0) => {
      const items =
        SCHEDULE_PACKING_TEMPLATES[category] || SCHEDULE_PACKING_TEMPLATES['공식 대회'];
      return items.map((label, idx) => ({
        id: `chk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        checked: idx < checkedCount
      }));
    };

    const normalizeScheduleChecklist = (schedule) => {
      if (Array.isArray(schedule.checklist) && schedule.checklist.length > 0) {
        return schedule.checklist;
      }
      return createPackingChecklist(schedule.category, 0);
    };

    const getChecklistSummary = (schedule) => {
      const list = normalizeScheduleChecklist(schedule);
      const total = list.length;
      const checked = list.filter((item) => item.checked).length;
      const percent = total > 0 ? Math.round((checked / total) * 100) : 0;
      return { total, checked, percent, isComplete: total > 0 && checked === total };
    };

    const parseBirthDateParts = (birthDateStr) => {
      if (!birthDateStr || typeof birthDateStr !== 'string') return null;
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDateStr.trim());
      if (!match) return null;
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      if (month < 1 || month > 12 || day < 1 || day > 31) return null;
      const dateObj = new Date(year, month - 1, day);
      if (
        dateObj.getFullYear() !== year ||
        dateObj.getMonth() !== month - 1 ||
        dateObj.getDate() !== day
      ) {
        return null;
      }
      return { year, month, day };
    };

    const calculateAgeInfo = (birthDateStr) => {
      const parts = parseBirthDateParts(birthDateStr);
      if (!parts) return { internationalAge: null, koreanAge: null };
      const today = new Date();
      const tYear = today.getFullYear();
      const tMonth = today.getMonth() + 1;
      const tDay = today.getDate();

      let internationalAge = tYear - parts.year;
      if (tMonth < parts.month || (tMonth === parts.month && tDay < parts.day)) {
        internationalAge -= 1;
      }
      const koreanAge = tYear - parts.year + 1;
      return {
        internationalAge: Math.max(0, internationalAge),
        koreanAge: Math.max(1, koreanAge)
      };
    };

    const isBirthdayToday = (birthDateStr) => {
      const parts = parseBirthDateParts(birthDateStr);
      if (!parts) return false;
      const today = new Date();
      return parts.month === today.getMonth() + 1 && parts.day === today.getDate();
    };

    const getGearGuideText = (category) => {
      if (category === 'SHINAI') return '보통 3~6개월 정도 사용합니다.';
      if (category === 'BOGU') return '보통 2년 정도 사용합니다.';
      return '보통 1~2년 정도 사용합니다.';
    };

    const GUEST_USER_ID = 'guest@kumrok.kr';

    const DEFAULT_GUEST_PROFILE = {
      id: GUEST_USER_ID,
      password: '1234',
      name: '이도현',
      birthDate: '2000-05-12',
      age: '26',
      team: '청운검도관',
      dojoId: 'dojo-chungwoon',
      rank: '3단',
      stance: '중단',
      specialty: '퇴격머리 · 빠른 손목'
    };

    const createInitialPlayerData = () => ({
      records: [
        {
          id: 'rec-1',
          nature: '공식 대회',
          title: '제28회 경기도지사기 검도대회 결승',
          date: getCurrentMonthDate(5),
          division: '개인전',
          opponentName: '박진우',
          result: 'WIN',
          myPoints: ['손목', '머리'],
          oppPoints: ['머리'],
          tactics: ['받아치기/응수기', '연속기'],
          rivalNote: '초반 머리 페인트에 반응이 빠르니 손목 노리기.',
          memo: '초반 손목 선취 후 퇴격머리 적중.'
        },
        {
          id: 'rec-2',
          nature: '자체 평가전',
          title: '청운검도관 월례 평가전',
          date: getCurrentMonthDate(14),
          division: '개인전',
          opponentName: '정성훈',
          result: 'WIN',
          myPoints: ['머리', '찌름'],
          oppPoints: [],
          tactics: ['선제공격'],
          rivalNote: '중단 중심이 높을 때 찌름 견제 유효.',
          memo: '중심 선점 유지.'
        },
        {
          id: 'rec-3',
          nature: '교류전·연습경기',
          title: '실업 교류전',
          date: getCurrentMonthDate(16),
          division: '개인전',
          opponentName: '오상민',
          result: 'LOSS',
          myPoints: [],
          oppPoints: ['허리'],
          tactics: ['물러나며 치기'],
          rivalNote: '전진 압박 시 허리 열림 주의.',
          memo: '허리 방어 보완 필요.'
        }
      ],
      gears: [
        {
          id: 'g-shinai-1',
          category: 'SHINAI',
          name: '고토형 특선 진죽 죽도',
          material: '진죽',
          size: '39',
          weight: 518,
          purchaseDate: '2026-11-01',
          price: 85000,
          status: '시합용'
        },
        {
          id: 'g-shinai-2',
          category: 'SHINAI',
          name: '밸런스 계죽 죽도',
          material: '계죽',
          size: '39',
          weight: 512,
          purchaseDate: '2026-09-12',
          price: 42000,
          status: '연습용'
        },
        {
          id: 'g-bogu-1',
          category: 'BOGU',
          part: '세트',
          name: '수제 1.5푼 지자시 호구 세트',
          spec: '1.5푼 / 사슴가죽',
          purchaseDate: '2025-05-20',
          price: 1450000,
          status: '주력 사용',
          repairMemo: '호완 손바닥 가죽 보수 완료'
        },
        {
          id: 'g-wear-1',
          category: 'WEAR',
          wearType: '상의',
          name: '이중직 정남염 수제 검도복',
          fabric: '정남염',
          size: '4호',
          color: '정남색',
          purchaseDate: '2026-04-02',
          price: 165000,
          status: '시합용'
        }
      ],
      promotions: [
        {
          id: 'p-1',
          targetRank: '초단',
          date: '2022-05-14',
          location: '경기도검도회 수련원',
          passed: true,
          opponent: '김민수',
          memo: '기본기 및 검도의 본 합격.'
        },
        {
          id: 'p-2',
          targetRank: '3단',
          date: '2025-11-08',
          location: '대한검도회 중앙연수원',
          passed: true,
          opponent: '장현우',
          memo: '실기 대련 및 본국검법 통과.'
        }
      ],
      schedules: [
        {
          id: 's-1',
          date: getCurrentMonthDate(28),
          category: '공식 대회',
          title: '회장기 전국검도대회',
          location: '충북 음성체육관',
          memo: '계량 08:30 시작',
          checklist: createPackingChecklist('공식 대회', 4)
        },
        {
          id: 's-2',
          date: getCurrentMonthDate(18),
          category: '합동 훈련/전지훈련',
          title: '도장 합동연무',
          location: '청운검도관',
          memo: '호구 및 예비 죽도 지참',
          checklist: createPackingChecklist('합동 훈련/전지훈련', 2)
        }
      ],
      reflections: [
        {
          id: 'ref-1',
          date: todayStr(),
          tags: ['#기본기', '#대련'],
          teaching: '타격 직후 잔심을 흐트러뜨리지 말고 시선을 상대 중심에 두어라.',
          body: '머리 연격의 호흡은 좋아졌으나, 물러날 때 발뒤꿈치가 뜨는 습관을 줄여야 한다.'
        },
        {
          id: 'ref-2',
          date: getCurrentMonthDate(11),
          tags: ['#본국검법', '#승단준비'],
          teaching: '목검 교차 시 팔 힘보다 허리와 단전의 연결을 우선하라.',
          body: '1~3본 동선은 안정적이었고, 4본 전환 속도를 조금 더 정제할 필요가 있다.'
        }
      ],
      rivalNotes: {
        박진우: '초반 머리 페인트에 반응이 빠르니 손목 노리기.',
        정성훈: '중단 중심이 높을 때 찌름 견제 유효.',
        오상민: '전진 압박 시 허리 열림 주의.'
      },
      attendance: [],
      tournaments: []
    });

    const emptyData = () => ({
      records: [], gears: [], promotions: [], schedules: [],
      reflections: [], rivalNotes: {}, attendance: [], tournaments: []
    });
    const baseData = (id) => (id === GUEST_USER_ID ? createInitialPlayerData() : emptyData());

    function ConfirmButton({ onConfirm, className, children }) {
      const [ask, setAsk] = useState(false);
      useEffect(() => { if (!ask) return; const t = setTimeout(() => setAsk(false), 4000); return () => clearTimeout(t); }, [ask]);
      return <button type="button" className={className} onClick={() => (ask ? (setAsk(false), onConfirm()) : setAsk(true))}>{ask ? '한 번 더 누르기' : children}</button>;
    }

    // ============================================================================
    // 운영위원용 메뉴 (대회 만들기 + 자동 토너먼트 대진표 + 전광판 연동)
    // ============================================================================
    function buildBracket(players) {
      const clean = players.map((p) => p.trim()).filter(Boolean);
      const size = Math.pow(2, Math.ceil(Math.log2(Math.max(2, clean.length))));
      const padded = [...clean];
      while (padded.length < size) padded.push('부전승');
      const rounds = [];
      const firstRound = [];
      for (let i = 0; i < size; i += 2) {
        const aka = padded[i];
        const shiro = padded[i + 1];
        const autoWinner = shiro === '부전승' ? aka : aka === '부전승' ? shiro : '';
        firstRound.push({
          id: `r0-m${i / 2}`,
          aka,
          shiro,
          winner: autoWinner,
          akaPts: [],
          shiroPts: [],
          events: []
        });
      }
      rounds.push(firstRound);
      let count = firstRound.length;
      let rIdx = 1;
      while (count > 1) {
        count /= 2;
        const round = [];
        for (let i = 0; i < count; i += 1) {
          const prevA = rounds[rIdx - 1][i * 2];
          const prevB = rounds[rIdx - 1][i * 2 + 1];
          round.push({
            id: `r${rIdx}-m${i}`,
            aka: prevA.winner || '대기',
            shiro: prevB.winner || '대기',
            winner: '',
            akaPts: [],
            shiroPts: [],
            events: []
          });
        }
        rounds.push(round);
        rIdx += 1;
      }
      return rounds;
    }

    function AdminPanel({ data, setData, notify }) {
      const [title, setTitle] = useState('');
      const [division, setDivision] = useState('개인전');
      const [playersText, setPlayersText] = useState('이도현\n박진우\n정성훈\n오상민');
      const [activeTourId, setActiveTourId] = useState('');
      const [scoring, setScoring] = useState(null);

      const tournaments = data.tournaments || [];
      const activeTour = tournaments.find((t) => t.id === activeTourId) || tournaments[0] || null;

      const createTournament = (e) => {
        e.preventDefault();
        const names = playersText.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
        if (!title.trim() || names.length < 2) {
          notify(division === '단체전' ? '대회 이름과 최소 2팀 이상을 입력해 주세요.' : '대회 이름과 최소 2명 이상의 선수를 입력해 주세요.');
          return;
        }
        const tour = {
          id: `tour-${Date.now()}`,
          title: title.trim(),
          division,
          date: todayStr(),
          rounds: buildBracket(names)
        };
        setData((prev) => ({ ...prev, tournaments: [tour, ...(prev.tournaments || [])] }));
        setActiveTourId(tour.id);
        setTitle('');
        notify(`'${tour.title}' (${division}) 대진표가 생성되었습니다.`);
      };

      const saveMatchResult = (result) => {
        if (!scoring || !activeTour) return;
        const { rIdx, mIdx } = scoring;
        setData((prev) => ({
          ...prev,
          tournaments: (prev.tournaments || []).map((t) => {
            if (t.id !== activeTour.id) return t;
            const rounds = t.rounds.map((r) => r.map((m) => ({ ...m })));
            rounds[rIdx][mIdx] = { ...rounds[rIdx][mIdx], ...result };
            if (rounds[rIdx + 1]) {
              const nextMatch = rounds[rIdx + 1][Math.floor(mIdx / 2)];
              if (mIdx % 2 === 0) nextMatch.aka = result.winner;
              else nextMatch.shiro = result.winner;
            }
            return { ...t, rounds };
          })
        }));
        setScoring(null);
        notify(`승자 '${result.winner}'가 다음 라운드로 진출했습니다.`);
      };

      const deleteTour = (id) => {
        setData((prev) => ({
          ...prev,
          tournaments: (prev.tournaments || []).filter((t) => t.id !== id)
        }));
        notify('대회가 삭제되었습니다.');
      };

      return (
        <div className="space-y-6">
          {scoring && activeTour && (
            <KendoScoreboard
              match={activeTour.rounds[scoring.rIdx][scoring.mIdx]}
              tournamentTitle={activeTour.title}
              defaultMode={activeTour.division === '단체전' ? 'TEAM' : 'INDIVIDUAL'}
              onClose={() => setScoring(null)}
              onSaveResult={saveMatchResult}
            />
          )}

          <div className="border-b border-[#0C1433]/10 pb-4">
            <h1 className="font-serif-kr text-2xl font-bold text-[#0C1433]/60">운영위원용 · 대회·대진표·전광판</h1>
            <p className="text-xs text-[#0C1433]/50 mt-1">
              대회를 생성하면 토너먼트 대진표가 자동으로 만들어지며, 각 경기를 눌러 실시간 검도 전광판(개인전·단체전)을 실행할 수 있습니다.
            </p>
          </div>

          <form
            onSubmit={createTournament}
            className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-3"
          >
            <h2 className="font-serif-kr text-lg font-bold">새 대회 만들기</h2>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F5EBD7]">
              {['개인전', '단체전'].map((div) => (
                <button
                  key={div}
                  type="button"
                  onClick={() => {
                    setDivision(div);
                    setPlayersText(div === '단체전' ? '청운검도관\n한밭검도관\n포천검도관\n서울검도관' : '이도현\n박진우\n정성훈\n오상민');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition ${
                    division === div ? 'bg-[#172A5A] text-white' : 'text-[#0C1433]/70'
                  }`}
                >
                  {div}
                </button>
              ))}
            </div>
            <input
              type="text"
              className={FIELD}
              placeholder={division === '단체전' ? '대회 이름 (예: 제1회 전국 단체전 대회)' : '대회 이름 (예: 제1회 청운검도관 자체 토너먼트)'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              rows={3}
              className={FIELD}
              placeholder={division === '단체전' ? '참가 팀 이름 (줄바꿈 또는 쉼표로 구분)' : '참가 선수 이름 (줄바꿈 또는 쉼표로 구분)'}
              value={playersText}
              onChange={(e) => setPlayersText(e.target.value)}
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#172A5A] hover:bg-[#0C1433] text-white text-xs font-bold"
            >
              대회 실행 및 대진표 생성
            </button>
          </form>

          {tournaments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tournaments.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTourId(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                    activeTour?.id === t.id
                      ? 'bg-[#172A5A] text-[#E8AC3A]'
                      : 'bg-white border border-[#0C1433]/10'
                  }`}
                >
                  [{t.division || '개인전'}] {t.title} ({t.date})
                </button>
              ))}
            </div>
          )}

          {activeTour && (
            <div className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-4 overflow-x-auto">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif-kr text-lg font-bold">{activeTour.title} 대진표</h2>
                <ConfirmButton
                  onConfirm={() => deleteTour(activeTour.id)}
                  className="text-xs text-[#D9362B] underline"
                >
                  대회 삭제
                </ConfirmButton>
              </div>
              <div className="flex gap-6 min-w-max pb-2">
                {activeTour.rounds.map((round, rIdx) => {
                  const roundName =
                    rIdx === activeTour.rounds.length - 1
                      ? '결승'
                      : rIdx === activeTour.rounds.length - 2
                      ? '준결승'
                      : `${round.length * 2}강`;
                  return (
                    <div key={rIdx} className="w-60 space-y-3">
                      <div className="text-center text-xs font-bold py-1.5 rounded-lg bg-[#F5EBD7] text-[#172A5A]">
                        {roundName}
                      </div>
                      <div className="flex flex-col justify-around gap-4">
                        {round.map((m, mIdx) => {
                          const canPlay =
                            m.aka && m.shiro && m.aka !== '대기' && m.shiro !== '대기' && m.aka !== '부전승' && m.shiro !== '부전승';
                          return (
                            <div
                              key={m.id}
                              className="p-3 rounded-xl bg-[#FBF8F2] border border-[#0C1433]/15 space-y-2 text-xs"
                            >
                              <div className={`flex justify-between ${m.winner === m.aka ? 'font-black text-[#D9362B]' : ''}`}>
                                <span>赤 {m.aka}</span>
                                <span>{m.akaPts?.length || 0}</span>
                              </div>
                              <div className={`flex justify-between ${m.winner === m.shiro ? 'font-black text-[#172A5A]' : ''}`}>
                                <span>白 {m.shiro}</span>
                                <span>{m.shiroPts?.length || 0}</span>
                              </div>
                              <button
                                type="button"
                                disabled={!canPlay}
                                onClick={() => setScoring({ rIdx, mIdx })}
                                className="w-full py-1.5 rounded-lg bg-[#B56E40] hover:bg-[#8C4E27] disabled:opacity-40 text-white font-bold text-[11px]"
                              >
                                {m.winner ? '스코어보드 다시 보기' : '스코어보드 실행'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    function Training({ data, setData }) {
      const [count, setCount] = useState('100');
      const [left, setLeft] = useState(180);
      const [endAt, setEndAt] = useState(0);
      const [todo, setTodo] = useState('');
      const audio = useRef(null);
      const unlock = () => {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC && !audio.current) audio.current = new AC();
        audio.current?.resume();
      };
      const beep = () => {
        const a = audio.current; if (!a) return;
        [0, 0.45, 0.9].forEach((t) => {
          const o = a.createOscillator(), g = a.createGain();
          o.frequency.value = 880; g.gain.value = 0.4;
          o.connect(g); g.connect(a.destination);
          o.start(a.currentTime + t); o.stop(a.currentTime + t + (t > 0.8 ? 0.9 : 0.3));
        });
      };
      const [cond, setCond] = useState({ score: '3', memo: '' });
      useEffect(() => {
        if (!endAt) return;
        const t = setInterval(() => {
          const n = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
          setLeft(n); if (!n) { setEndAt(0); beep(); }
        }, 250);
        return () => clearInterval(t);
      }, [endAt]);
      const swings = data.swings || [], todos = data.todos || [], conds = data.conds || [];
      const days = new Set([...(data.attendance || []).map((x) => x.date), ...swings.map((x) => x.date)]);
      const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const d = new Date(); if (!days.has(key(d))) d.setDate(d.getDate() - 1);
      let streak = 0; while (days.has(key(d))) { streak += 1; d.setDate(d.getDate() - 1); }
      const total = swings.reduce((a, x) => a + x.count, 0);
      const cost = (data.gears || []).reduce((a, g) => a + (Number(g.price) || 0), 0);
      const put = (k, v) => setData((p) => ({ ...p, [k]: v }));
      const card = 'p-5 rounded-2xl bg-white border border-[#0C1433]/10 space-y-2 text-xs';
      const btn = 'px-3 py-2 rounded-xl bg-[#172A5A] text-white font-bold';
      const title = 'font-serif-kr text-base font-bold';
      return (
        <div className="grid md:grid-cols-2 gap-4">
          <div className={card}><h2 className={title}>내 기록 요약</h2>
            <p>연속 수련 {streak}일 · 누적 {days.size}일</p><p>누적 타수 {total}회</p><p>장비에 쓴 금액 {cost.toLocaleString()}원</p></div>
          <div className={card}><h2 className={title}>대련 타이머</h2>
            <p className="text-4xl font-black">{left === 0 ? '그만!' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</p>
            <div className="flex flex-wrap gap-2">
              {[3, 4, 5].map((m) => <button key={m} type="button" className="px-3 py-2 rounded-xl bg-[#F5EBD7]" onClick={() => { setEndAt(0); setLeft(m * 60); }}>{m}분</button>)}
              <button type="button" className={btn} onClick={() => { unlock(); setEndAt(endAt || !left ? 0 : Date.now() + left * 1000); }}>{endAt ? '멈춤' : '시작'}</button>
              <button type="button" className="underline" onClick={() => { unlock(); beep(); }}>소리 시험</button>
            </div></div>
          <div className={card}><h2 className={title}>머리치기·휘두르기 카운터</h2>
            <div className="flex gap-2"><input type="number" min="1" className={FIELD} value={count} onChange={(e) => setCount(e.target.value)} />
              <button type="button" className={btn + ' shrink-0'} onClick={() => Number(count) > 0 && put('swings', [{ id: Date.now(), date: todayStr(), count: Number(count) }, ...swings])}>기록</button></div>
            {swings.slice(0, 5).map((x) => <p key={x.id}>{x.date} · {x.count}회 <button type="button" className="underline" onClick={() => put('swings', swings.filter((y) => y.id !== x.id))}>취소</button></p>)}</div>
          <div className={card}><h2 className={title}>연습 과제</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (todo.trim()) { put('todos', [...todos, { id: Date.now(), text: todo.trim(), done: false }]); setTodo(''); } }}>
              <input className={FIELD} placeholder="예: 손목 치고 잔심" value={todo} onChange={(e) => setTodo(e.target.value)} /><button className={btn + ' shrink-0'}>추가</button></form>
            {todos.map((t) => <div key={t.id} className="flex justify-between gap-2">
              <label><input type="checkbox" checked={t.done} onChange={() => put('todos', todos.map((x) => x.id === t.id ? { ...x, done: !x.done } : x))} /> {t.text}</label>
              <ConfirmButton className="underline" onConfirm={() => put('todos', todos.filter((x) => x.id !== t.id))}>삭제</ConfirmButton></div>)}</div>
          <div className={card + ' md:col-span-2'}><h2 className={title}>몸 상태 일지</h2>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); put('conds', [{ id: Date.now(), date: todayStr(), ...cond }, ...conds]); setCond({ score: '3', memo: '' }); }}>
              <select className="rounded-xl border px-2" value={cond.score} onChange={(e) => setCond({ ...cond, score: e.target.value })}>
                {['5', '4', '3', '2', '1'].map((n) => <option key={n} value={n}>컨디션 {n}</option>)}</select>
              <input className={FIELD} placeholder="아픈 곳, 수면 등" value={cond.memo} onChange={(e) => setCond({ ...cond, memo: e.target.value })} /><button className={btn + ' shrink-0'}>저장</button></form>
            {conds.slice(0, 7).map((c) => <p key={c.id}>{c.date} · {c.score}/5 {c.memo}</p>)}</div>
        </div>
      );
    }

    const KATA = ['실기', '학과', '본국검법', '조선세법', ...[1, 2, 3, 4, 5, 6, 7].map((n) => `검도의 본 대도 ${n}본`), ...[1, 2, 3].map((n) => `검도의 본 소도 ${n}본`)];

    const daedo = (n) => [1, 2, 3, 4, 5, 6, 7].slice(0, n).map((i) => `검도의 본 대도 ${i}본`);
    const sodo = [1, 2, 3].map((i) => `검도의 본 소도 ${i}본`);
    const DEFAULT_REQS = Object.fromEntries(RANKS.slice(1).map((rank, i) =>
      [rank, ['실기', '학과', '본국검법', ...daedo(i === 0 ? 5 : 7), ...(i >= 2 ? sodo : [])]]));

    const MOVES = ['머리', '손목', '허리', '받아치기'];
    const BEATS = { 머리: '손목', 손목: '허리', 허리: '받아치기', 받아치기: '머리' };
    const RIVALS = [['강무진', '머리', 2], ['서하람', '손목', 1], ['윤태산', '받아치기', 3], ['한바람', '허리', 1],
      ['백도경', '머리', 3], ['차은결', '손목', 2], ['류청명', '받아치기', 2]].map(([name, fav, level]) => ({ name, fav, level }));

    function VirtualPlayers({ data, setData }) {
      const [f, setF] = useState({ name: '', fav: '머리', level: 2 });
      const custom = data.vplayers || [];
      const add = (e) => {
        e.preventDefault();
        const name = f.name.trim();
        if (!name || [...RIVALS, ...custom].some((x) => x.name === name)) return;
        setData((p) => ({ ...p, vplayers: [{ ...f, name, level: Number(f.level) }, ...custom] }));
        setF({ ...f, name: '' });
      };
      return (
        <div className="space-y-3">
          <h1 className="font-serif-kr text-2xl font-bold">가상 선수</h1>
          <form onSubmit={add} className="grid grid-cols-2 gap-2">
            <input className={FIELD} placeholder="새 선수 이름" maxLength={12} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <select className={FIELD} value={f.fav} onChange={(e) => setF({ ...f, fav: e.target.value })}>{MOVES.map((m) => <option key={m} value={m}>주특기 {m}</option>)}</select>
            <select className={FIELD} value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>{[1, 2, 3].map((n) => <option key={n} value={n}>실력 {'★'.repeat(n)}</option>)}</select>
            <button className="rounded-xl bg-[#172A5A] text-white text-xs font-bold">선수 만들기</button>
          </form>
          {[...custom, ...RIVALS].map((x) => (
            <div key={x.name} className="p-3 rounded-xl bg-white border border-[#0C1433]/10 text-xs flex justify-between">
              <span><b>{x.name}</b> · 주특기 {x.fav} · {'★'.repeat(x.level)}</span>
              {custom.includes(x) && <ConfirmButton className="underline" onConfirm={() => setData((p) => ({ ...p, vplayers: custom.filter((y) => y !== x) }))}>삭제</ConfirmButton>}
            </div>
          ))}
        </div>
      );
    }

    const TELLS = { 머리: '칼끝이 슬며시 올라갑니다', 손목: '칼끝이 당신의 오른 손목을 훑습니다', 허리: '몸을 낮추며 옆으로 파고들 틈을 봅니다', 받아치기: '칼을 중단에 둔 채 당신이 들어오길 기다립니다' };
    const STEPS = ['상대가 오른발을 밀며 거리를 좁힙니다.', '상대가 왼쪽으로 돌며 중심을 뺏으려 합니다.', '칼끝이 부딪힙니다. 탁!', '상대가 “야앗!” 기합을 넣습니다.', '당신은 발끝으로 거리를 잽니다.'];
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const ROUNDS = ['8강', '준결승', '결승'];
    const bout = (pool, round) => ({ pool, round, my: 0, opp: 0, left: 1200, next: 25, tell: null, cool: 0, over: '', log: [`${ROUNDS[round]} 상대는 ${pool[round].name}. 심판: “시작!”`] });
    const say = (g, line) => ({ ...g, log: [line, ...g.log].slice(0, 8) });

    function score(g, mine, line) {
      const n = say({ ...g, my: g.my + (mine ? 1 : 0), opp: g.opp + (mine ? 0 : 1), tell: null, next: 30, cool: 10 }, line);
      const sudden = g.left <= 0;
      if (n.my === 2 || (sudden && n.my > n.opp)) return { ...n, over: 'win' };
      if (n.opp === 2 || (sudden && n.opp > n.my)) return { ...n, over: 'lose' };
      return n;
    }

    function tick(g) {
      if (!g || g.over) return g;
      const o = g.pool[g.round];
      let n = { ...g, left: g.left - 1, cool: Math.max(0, g.cool - 1) };
      if (n.left === 0) {
        if (n.team || n.my !== n.opp) return say({ ...n, tell: null, over: n.my === n.opp ? 'draw' : n.my > n.opp ? 'win' : 'lose' }, '심판: “그만!” 시간이 끝났습니다.');
        n = say(n, '동점! 먼저 한 판을 따는 연장전입니다.');
      }
      if (n.tell) {
        const t = { ...n.tell, time: n.tell.time - 1 };
        if (t.time > 0) return { ...n, tell: t };
        if (t.move !== '받아치기' && Math.random() < 0.25 + o.level * 0.15) return score(n, false, `${o.name}의 ${t.move}! 한 판을 내줬습니다.`);
        return say({ ...n, tell: null, next: 25 }, `${o.name}이(가) 자세를 거두고 물러섭니다.`);
      }
      if (n.next > 0) {
        n.next -= 1;
        return n.next === 15 ? say(n, pick(STEPS)) : n;
      }
      const move = Math.random() < 0.3 + o.level * 0.1 ? o.fav : pick(MOVES);
      return say({ ...n, tell: { move, time: 24 - o.level * 4 } }, `⚠ ${o.name}: ${TELLS[move]}.`);
    }

    function act(g, move) {
      if (!g || g.over || g.cool) return g;
      const o = g.pool[g.round];
      if (move === '물러서기') return say({ ...g, tell: null, next: 20, cool: 12 }, '당신은 뒤로 물러나 거리를 벌립니다.');
      const intent = g.tell?.move;
      const chance = !intent ? (move === '받아치기' ? 0 : 0.2) : BEATS[move] === intent ? 0.85 : BEATS[intent] === move ? 0.05 : 0.3;
      if (Math.random() < chance + (intent ? g.bonus || 0 : 0)) return score(g, true, `당신의 ${move}! 깃발이 올라갑니다. 한 판!`);
      if (intent && BEATS[intent] === move) return score(g, false, `당신이 ${move}로 들어갔지만 ${o.name}의 ${intent}에 당했습니다.`);
      return say({ ...g, cool: 10 }, `당신의 ${move}, 얕았습니다. 칼을 다시 겨눕니다.`);
    }

    const twist = (name) => {
      const c = name.charCodeAt(name.length - 1) - 0xAC00;
      if (c < 0 || c > 11171) return name + 'ㅋ';
      const base = c - (c % 28), next = { 4: 16, 16: 4, 21: 4, 8: 16 }[c % 28] ?? 4;
      return name.slice(0, -1) + String.fromCharCode(0xAC00 + base + next);
    };
    const STATS = ['속도', '힘', '기술', '체력'];
    const myPlayer = (me, data) => data.myPlayer || { name: twist(me.name), 속도: 70, 힘: 70, 기술: 70, 체력: 70 };

    function MyPlayer({ me, data, setData }) {
      const c = myPlayer(me, data);
      const sum = STATS.reduce((a, k) => a + c[k], 0);
      const put = (v) => setData((p) => ({ ...p, myPlayer: { ...c, ...v } }));
      return (
        <div className="p-4 rounded-2xl bg-[#172A5A] text-white space-y-2 text-xs">
          <p className="text-[#E8AC3A] font-bold">내 선수 · OVR {Math.round(sum / 4)} · {me.rank}</p>
          <input className="bg-transparent border-b border-[#E8AC3A] text-2xl font-black w-full" aria-label="선수 이름" maxLength={12} value={c.name} onChange={(e) => put({ name: e.target.value })} />
          <p>남은 능력치 {300 - sum}</p>
          {STATS.map((k) => (
            <div key={k} className="flex items-center gap-2"><span className="w-10">{k}</span><span className="w-8 font-bold">{c[k]}</span>
              <button type="button" className="px-3 rounded bg-white/20" onClick={() => c[k] > 40 && put({ [k]: c[k] - 5 })}>−</button>
              <button type="button" className="px-3 rounded bg-white/20" onClick={() => c[k] < 99 && sum + 5 <= 300 && put({ [k]: Math.min(99, c[k] + 5) })}>＋</button></div>
          ))}
        </div>
      );
    }

    function judge(a, b) {
      let x = 0, y = 0; const log = [];
      const n = Math.min(a.moves.length, b.moves.length);
      for (let i = 0; i < n && x < 2 && y < 2; i += 1) {
        const m = a.moves[i], k = b.moves[i];
        let w = 0;
        if (BEATS[m] === k) w = 1;
        else if (BEATS[k] === m) w = 2;
        else if (m !== k) w = a.card.속도 > b.card.속도 ? 1 : b.card.속도 > a.card.속도 ? 2 : 0;
        if (w === 1) x += 1;
        if (w === 2) y += 1;
        log.unshift(`${i + 1}합: ${a.card.name} ${m} vs ${b.card.name} ${k} → ${w ? (w === 1 ? a : b).card.name + ' 한 판' : '무효'}`);
      }
      return { x, y, log };
    }

    function Duel({ card }) {
      const [api, setApi] = useState(undefined);
      const [docs, setDocs] = useState([]);
      const [input, setInput] = useState('');
      const [err, setErr] = useState('');
      useEffect(() => {
        let stop, dead = false;
        (async () => {
          const db = window.claude?.use ? await window.claude.use('db') : null;
          const user = window.claude?.use ? await window.claude.use('user') : null;
          const uid = user ? await user.id() : null;
          if (dead) return;
          if (!db || !uid) return setApi(null);
          setApi({ db, uid });
          stop = db.collection('duels').onSnapshot((q) => setDocs(q.docs.map((d) => ({ uid: d.id, ...d.data() }))), () => setErr('듀얼 정보를 불러오지 못했어요.'));
        })();
        return () => { dead = true; stop?.(); };
      }, []);
      if (api === undefined) return <p className="text-xs">듀얼 연결 중…</p>;
      if (api === null) return <p className="text-xs">듀얼은 Claude에 로그인하고 이 페이지를 열면 할 수 있어요.</p>;
      const mine = docs.find((d) => d.uid === api.uid);
      const room = mine?.code ? docs.filter((d) => d.code === mine.code).sort((a, b) => a.at - b.at) : [];
      const pair = room.slice(0, 2);
      const inPair = pair.some((d) => d.uid === api.uid);
      const res = pair.length === 2 ? judge(pair[0], pair[1]) : null;
      const over = res && (res.x === 2 || res.y === 2);
      const other = pair.find((d) => d.uid !== api.uid);
      const waiting = other && mine.moves.length > other.moves.length;
      const write = (v) => api.db.doc('duels/' + api.uid).set(v).then(() => setErr(''), () => setErr('저장하지 못했어요. 공유 권한을 확인해 주세요.'));
      const join = (code) => write({ code, card, moves: [], at: Date.now() });
      const btn = 'px-3 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold disabled:opacity-40';
      return (
        <div className="p-4 rounded-2xl bg-white border border-[#0C1433]/10 space-y-2 text-xs">
          <h2 className="font-serif-kr text-lg font-bold">코드 듀얼</h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={() => join(generateInviteCode())}>방 만들기</button>
            <input className="rounded-xl border px-3 uppercase w-32" placeholder="코드 입력" value={input} onChange={(e) => setInput(e.target.value)} />
            <button type="button" className={btn} onClick={() => input.trim() && join(input.trim().toUpperCase())}>입장</button>
          </div>
          {mine?.code && <p className="text-lg font-black">방 코드 {mine.code}</p>}
          {mine?.code && !res && <p>상대를 기다리는 중이에요.</p>}
          {res && !inPair && <p>이미 두 명이 찬 방이에요.</p>}
          {res && inPair && (
            <>
              <p className="font-bold">{pair[0].card.name} {res.x} : {res.y} {pair[1].card.name}</p>
              {over ? <p className="font-black text-base">{(res.x === 2 ? pair[0] : pair[1]).uid === api.uid ? '승리!' : '패배'}</p> : (
                <div className="grid grid-cols-2 gap-2">
                  {MOVES.map((m) => <button key={m} type="button" className={btn} disabled={waiting} onClick={() => write({ code: mine.code, card: mine.card, at: mine.at, moves: [...mine.moves, m] })}>{m}</button>)}
                </div>
              )}
              {waiting && !over && <p>상대의 선택을 기다리는 중…</p>}
              {res.log.map((l) => <p key={l}>{l}</p>)}
            </>
          )}
          {err && <p className="font-bold text-[#D9362B]">{err}</p>}
        </div>
      );
    }

    const POS = ['선봉', '2위', '중견', '부장', '주장'];
    const MATES = ['하준', '서윤', '지호', '도윤'];

    function TeamMatch({ name, data, setData, bonus }) {
      const [t, setT] = useState(null);
      const [g, setG] = useState(null);
      const running = !!g && !g.over;
      useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setG(tick), 100);
        return () => clearInterval(id);
      }, [running]);
      const btn = 'px-4 py-3 rounded-xl bg-[#172A5A] text-white text-sm font-bold disabled:opacity-40';
      const start = (pos) => {
        const foes = [...(data.vplayers || []), ...RIVALS].sort(() => Math.random() - 0.5).slice(0, 5);
        const mates = [...MATES]; mates.splice(pos, 0, name);
        setG(null); setT({ pos, foes, mates, results: [], end: '' });
      };
      const i = t ? t.results.length : 0;
      const wins = (t?.results || []).filter((x) => x.a > x.b).length;
      const losses = (t?.results || []).filter((x) => x.b > x.a).length;
      const pa = (t?.results || []).reduce((n, x) => n + x.a, 0);
      const pb = (t?.results || []).reduce((n, x) => n + x.b, 0);
      const tied = i === 5 && wins === losses && pa === pb;
      const finish = (win) => {
        const end = win ? '우리 팀 승리!' : '상대 팀 승리';
        setT((v) => ({ ...v, end }));
        setData((p) => ({ ...p, cups: [{ id: Date.now(), date: todayStr(), result: `단체전 ${wins}:${losses} ${end}` }, ...(p.cups || [])].slice(0, 20) }));
      };
      const add = (a, b) => setT((v) => ({ ...v, results: [...v.results, { a, b }] }));
      const simulate = () => {
        const edge = (3 - t.foes[i].level) * 0.08;
        const point = () => (Math.random() < 0.25 + edge ? 1 : 0);
        const foe = () => (Math.random() < 0.25 + t.foes[i].level * 0.05 ? 1 : 0);
        add(point() + point(), foe() + foe());
      };
      const live = (decider) => {
        const foe = decider ? t.foes[4] : t.foes[i];
        setG({ ...bout([foe], 0), bonus, team: !decider, decider, left: decider ? 0 : 1200, log: [`${decider ? '대표전, 먼저 한 판' : POS[i]} 상대는 ${foe.name}. 심판: “시작!”`] });
      };
      const close = () => {
        if (g.decider) finish(g.over === 'win'); else add(g.my, g.opp);
        setG(null);
      };
      useEffect(() => { if (t && !t.end && i === 5 && !tied) finish(wins !== losses ? wins > losses : pa > pb); }, [i]);
      const sec = g ? Math.max(0, Math.ceil(g.left / 10)) : 0;
      return (
        <div className="p-4 rounded-2xl bg-white border border-[#0C1433]/10 space-y-2 text-xs">
          <h2 className="font-serif-kr text-lg font-bold">5인 단체전</h2>
          {(!t || t.end) && (<><p>내 순번을 고르면 시작해요.</p>
            <div className="flex flex-wrap gap-2">{POS.map((x, k) => <button key={x} type="button" className={btn} onClick={() => start(k)}>{x}</button>)}</div></>)}
          {t && (<>
            <p className="font-bold">우리 {wins}승({pa}본) : {losses}승({pb}본) 상대</p>
            {POS.map((x, k) => <p key={x}>{x} · {t.mates[k]} {t.results[k] ? `${t.results[k].a} : ${t.results[k].b}` : 'vs'} {t.foes[k].name}</p>)}
            {t.end && <p className="font-black text-base">{t.end}</p>}
            {!t.end && !g && i < 5 && <button type="button" className={btn} onClick={() => (i === t.pos ? live(false) : simulate())}>{i === t.pos ? '내 경기 시작' : `${POS[i]} 경기 진행`}</button>}
            {!t.end && !g && tied && <button type="button" className={btn} onClick={() => live(true)}>동률! 대표전 나가기</button>}
          </>)}
          {g && (<>
            <p className="font-bold">{g.decider ? '대표전' : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`} · {g.my} : {g.opp}</p>
            <div className="h-32 overflow-y-auto">{g.log.map((l, k) => <p key={k} className={k ? 'opacity-60' : 'font-bold'}>{l}</p>)}</div>
            {g.over ? <button type="button" className={btn} onClick={close}>결과 반영</button>
              : <div className="grid grid-cols-2 gap-2">{[...MOVES, '물러서기'].map((m) => <button key={m} type="button" className={btn} disabled={g.cool > 0} onClick={() => setG((v) => act(v, m))}>{m}</button>)}</div>}
          </>)}
        </div>
      );
    }

    function Play({ me, data, setData }) {
      const [g, setG] = useState(null);
      const running = !!g && !g.over;
      useEffect(() => {
        if (!running) return;
        const t = setInterval(() => setG(tick), 100);
        return () => clearInterval(t);
      }, [running]);
      useEffect(() => {
        if (!g?.over || (g.over === 'win' && g.round < 2)) return;
        const result = g.over === 'win' ? '우승!' : `${ROUNDS[g.round]}에서 ${g.pool[g.round].name}에게 패배`;
        setData((p) => ({ ...p, cups: [{ id: Date.now(), date: todayStr(), result }, ...(p.cups || [])].slice(0, 20) }));
      }, [g?.over, g?.round]);
      const start = () => setG({ bonus: (myPlayer(me, data).기술 - 70) / 300, ...bout([...(data.vplayers || []), ...RIVALS].sort(() => Math.random() - 0.5).slice(0, 3).sort((a, b) => a.level - b.level), 0) });
      const btn = 'px-4 py-3 rounded-xl bg-[#172A5A] text-white text-sm font-bold';
      const sec = g ? Math.max(0, Math.ceil(g.left / 10)) : 120;
      return (
        <div className="space-y-4 text-sm">
          <h1 className="font-serif-kr text-2xl font-bold">놀거리</h1>
          <MyPlayer me={me} data={data} setData={setData} />
          <Duel card={myPlayer(me, data)} />
          <TeamMatch name={myPlayer(me, data).name} data={data} setData={setData} bonus={(myPlayer(me, data).기술 - 70) / 300} />
          <h2 className="font-serif-kr text-lg font-bold">가상 개인전</h2>
          <p className="text-xs">⚠ 표시가 뜨면 상대의 의도를 읽고 누르세요. 머리 › 손목 › 허리 › 받아치기 › 머리 순으로 이깁니다. 2분, 두 판 선승이에요.</p>
          {g && (
            <div className="p-4 rounded-2xl bg-white border border-[#E8AC3A] space-y-2">
              <p className="font-bold">{ROUNDS[g.round]} · {g.left <= 0 && !g.over ? '연장' : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`} · {myPlayer(me, data).name} {g.my} : {g.opp} {g.pool[g.round].name}</p>
              <div className="h-44 overflow-y-auto">{g.log.map((l, i) => <p key={i} className={i ? 'text-xs opacity-60' : 'font-bold'}>{l}</p>)}</div>
              {!g.over && <div className="grid grid-cols-2 gap-2">
                {[...MOVES, '물러서기'].map((m) => <button key={m} type="button" disabled={g.cool > 0} className={btn + ' disabled:opacity-40' + (m === '물러서기' ? ' col-span-2' : '')} onClick={() => setG((x) => act(x, m))}>{m}</button>)}
              </div>}
              {g.over === 'win' && g.round < 2 && <button type="button" className={btn} onClick={() => setG({ ...bout(g.pool, g.round + 1), bonus: g.bonus })}>승리! 다음 경기</button>}
              {g.over && (g.over === 'lose' || g.round === 2) && <p className="font-black text-lg">{g.over === 'win' ? '🏆 우승!' : '아쉽게 탈락했어요.'}</p>}
            </div>
          )}
          {!running && !(g?.over === 'win' && g.round < 2) && <button type="button" className={btn} onClick={start}>{g ? '새 대회 시작' : '대회 참가하기'}</button>}
          {(data.cups || []).slice(0, 5).map((c) => <p key={c.id} className="text-xs">{c.date} · {c.result}</p>)}
          <VirtualPlayers data={data} setData={setData} />
        </div>
      );
    }

    function Settings({ user, onSave, data, setData, onExport, onRestore, onLogout }) {
      const [f, setF] = useState({ ...user });
      const [pw, setPw] = useState({ now: '', next: '' });
      const age = calculateAgeInfo(f.birthDate);
      const field = (k, label, type = 'text', options) => (
        <label key={k} className="block text-xs font-bold">{label}
          {options ? (
            <select className={FIELD} value={f[k] || options[0]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>{options.map((o) => <option key={o}>{o}</option>)}</select>
          ) : <input type={type} className={FIELD} value={f[k] || ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} />}
        </label>
      );
      const card = 'p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-3';
      const btn = 'px-4 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold';
      const months = f.startDate ? Math.max(0, Math.floor((Date.now() - new Date(f.startDate)) / 2629800000)) : null;
      return (
        <div className="space-y-4">
          <h1 className="font-serif-kr text-2xl font-bold">설정</h1>
          <form className={card} onSubmit={(e) => { e.preventDefault(); if (f.name.trim()) onSave(f); }}>
            <h2 className="font-serif-kr text-lg font-bold">내 정보</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {field('name', '이름')}{field('rank', '단급', 'text', RANKS)}
              {field('birthDate', '생년월일', 'date')}{field('startDate', '검도 시작일', 'date')}
              {field('team', '소속 도장')}{field('master', '지도 사범님')}
              {field('stance', '주 자세', 'text', ['중단', '상단', '이도류', '하단'])}{field('hand', '주로 쓰는 손', 'text', ['오른손', '왼손'])}
              {field('specialty', '특기 기술')}{field('weakness', '보완할 점')}
              {field('height', '키(cm)', 'number')}{field('shinai', '쓰는 죽도 호수')}
            </div>
            {field('motto', '나의 다짐')}
            <p className="text-xs">{age.internationalAge !== null ? `만 ${age.internationalAge}세` : '생년월일 미입력'}{months !== null ? ` · 수련 ${Math.floor(months / 12)}년 ${months % 12}개월` : ''}</p>
            <button className={btn}>내 정보 저장</button>
          </form>
          <form className={card} onSubmit={(e) => {
            e.preventDefault();
            if (pw.now !== user.password || pw.next.length < 4) return;
            onSave({ ...user, password: pw.next }); setPw({ now: '', next: '' });
          }}>
            <h2 className="font-serif-kr text-lg font-bold">비밀번호 변경</h2>
            <input type="password" className={FIELD} placeholder="현재 비밀번호" value={pw.now} onChange={(e) => setPw({ ...pw, now: e.target.value })} />
            <input type="password" className={FIELD} placeholder="새 비밀번호 (4자 이상)" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            {pw.next && (pw.now !== user.password || pw.next.length < 4) && <p className="text-xs">현재 비밀번호와 새 비밀번호 길이를 확인해 주세요.</p>}
            <button className={btn} disabled={pw.now !== user.password || pw.next.length < 4}>변경</button>
          </form>
          <div className={card}>
            <h2 className="font-serif-kr text-lg font-bold">수련·데이터 관리</h2>
            <label className="block text-xs font-bold">월 수련 목표(일)
              <input type="number" min="1" max="31" className={FIELD} value={data.goal ?? 12} onChange={(e) => setData((p) => ({ ...p, goal: e.target.value }))} /></label>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn} onClick={onExport}>백업</button>
              <button type="button" className={btn} onClick={onRestore}>복원</button>
              <button type="button" className={btn} onClick={onLogout}>로그아웃</button>
              <ConfirmButton className="px-4 py-2 rounded-xl bg-[#D9362B] text-white text-xs font-bold" onConfirm={() => setData(emptyData())}>내 기록 모두 지우기</ConfirmButton>
            </div>
          </div>
        </div>
      );
    }

    function Scout({ data, setData, records }) {
      const empty = { team: '', name: '', stance: '', good: '', weak: '', plan: '' };
      const [f, setF] = useState(empty);
      const [q, setQ] = useState('');
      const list = data.scouts || [];
      const save = (e) => {
        e.preventDefault();
        if (!f.name.trim()) return;
        const item = { ...f, name: f.name.trim(), id: f.id || Date.now() };
        setData((p) => ({ ...p, scouts: [item, ...(p.scouts || []).filter((x) => x.id !== item.id)] }));
        setF(empty);
      };
      return (
        <div className="space-y-4">
          <h1 className="font-serif-kr text-2xl font-bold">타팀 선수 전력 분석실</h1>
          <form onSubmit={save} className="grid sm:grid-cols-2 gap-2">
            {[['team', '소속 팀'], ['name', '선수 이름'], ['stance', '자세·유형'], ['good', '주특기'], ['weak', '빈틈'], ['plan', '공략법']].map(([k, l]) => (
              <input key={k} className={FIELD} placeholder={l} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
            ))}
            <button className="sm:col-span-2 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold">{f.id ? '수정 저장' : '선수 추가'}</button>
          </form>
          <input className={FIELD} placeholder="팀이나 이름 검색" value={q} onChange={(e) => setQ(e.target.value)} />
          {list.filter((x) => (x.team + x.name).includes(q.trim())).map((x) => {
            const vs = records.filter((m) => m.opponentName === x.name);
            return (
              <div key={x.id} className="p-4 rounded-2xl bg-white border border-[#0C1433]/10 text-xs space-y-1">
                <p className="font-bold text-sm">{x.name} · {x.team} {x.stance}</p>
                <p>주특기: {x.good} / 빈틈: {x.weak}</p><p>공략: {x.plan}</p>
                <p>상대 전적(이름 기준): {vs.length}전 {vs.filter((m) => m.result === 'WIN').length}승 {vs.filter((m) => m.result === 'LOSS').length}패</p>
                <button type="button" className="underline mr-3" onClick={() => setF({ ...x })}>수정</button>
                <ConfirmButton className="underline" onConfirm={() => setData((p) => ({ ...p, scouts: p.scouts.filter((y) => y.id !== x.id) }))}>삭제</ConfirmButton>
              </div>
            );
          })}
        </div>
      );
    }

    function ExamCheck({ data, setData, reqs }) {
      const k = data.kata || { target: '초단', done: [] };
      const need = reqs[k.target] || DEFAULT_REQS[k.target];
      const ready = need.every((x) => k.done.includes(x));
      const put = (v) => setData((p) => ({ ...p, kata: { ...k, ...v } }));
      return (
        <div className="mt-4 p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-2 text-xs">
          <h2 className="font-serif-kr text-lg font-bold">심사 준비 체크리스트</h2>
          <select className={FIELD} value={k.target} onChange={(e) => put({ target: e.target.value, done: [] })}>
            {RANKS.slice(1).map((x) => <option key={x}>{x}</option>)}
          </select>
          {need.map((x) => <label key={x} className="block"><input type="checkbox" checked={k.done.includes(x)}
            onChange={() => put({ done: k.done.includes(x) ? k.done.filter((y) => y !== x) : [...k.done, x] })} /> {x}</label>)}
          <p className="font-bold">{ready ? `${k.target} 심사 예정자예요. 위의 ‘내 정보·성적 갱신’을 눌러 도장에 알려 주세요.` : `남은 항목 ${need.filter((x) => !k.done.includes(x)).length}개`}</p>
        </div>
      );
    }

    const saveCard = async (user, records, days) => {
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1080;
      const g = c.getContext('2d');
      g.fillStyle = '#172A5A'; g.fillRect(0, 0, 1080, 1080);
      g.strokeStyle = '#E8AC3A'; g.lineWidth = 8; g.strokeRect(40, 40, 1000, 1000);
      const wins = records.filter((x) => x.result === 'WIN').length;
      const losses = records.filter((x) => x.result === 'LOSS').length;
      [['劍錄', 130, '#E8AC3A'], [`${user.name}의 검록`, 72, '#fff'], [`${user.rank} · ${user.team || ''}`, 44, '#FBF8F2'],
        [`${records.length}전 ${wins}승 ${losses}패`, 64, '#fff'], [`수련 ${days}일`, 48, '#E8AC3A']].forEach(([t, size, color], i) => {
        g.fillStyle = color; g.font = `bold ${size}px 'Noto Serif KR', serif`; g.textAlign = 'center';
        g.fillText(t, 540, [260, 430, 540, 720, 850][i], 940);
      });
      const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
      const downloads = window.claude?.use ? await window.claude.use('downloads') : null;
      if (downloads) return downloads.save({ filename: 'kumrok_card.png', data: blob });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'kumrok_card.png';
      link.click();
    };

    function SharedDojo({ me, myRecords, onRecords, swings, exam, onReqs }) {
      const [reqRank, setReqRank] = useState('초단');
      const [leads, setLeads] = useState(null);
      const [games, setGames] = useState([]);
      const [match, setMatch] = useState({ a: '', b: '', win: 'a', date: todayStr() });
      const [heir, setHeir] = useState('');
      const [api, setApi] = useState(undefined);
      const [roles, setRoles] = useState(null);
      const [posts, setPosts] = useState(null);
      const [members, setMembers] = useState([]);
      const [names, setNames] = useState({});
      const [info, setInfo] = useState({ name: '', intro: '' });
      const [form, setForm] = useState({ title: '', body: '', cup: '' });
      const [msg, setMsg] = useState('');
      useEffect(() => {
        let stops = [], dead = false;
        (async () => {
          const db = window.claude?.use ? await window.claude.use('db') : null;
          const user = window.claude?.use ? await window.claude.use('user') : null;
          const uid = user ? await user.id() : null;
          if (dead) return;
          if (!db || !uid) return setApi(null);
          setApi({ db, user, uid, owner: await user.isOwner() });
          const fail = () => setMsg('불러오지 못했어요. 새로 열어 주세요.');
          stops = [
            db.doc('dojo/roles').onSnapshot((d) => {
              const v = d.exists ? d.data() : { delegates: [] };
              setRoles(v);
              
            }, fail),
            db.collection('notices').onSnapshot((q) => setPosts(q.docs.map((d) => ({ uid: d.id, items: d.data().items || [] }))), fail),
            db.collection('lead').onSnapshot((q) => setLeads(Object.fromEntries(q.docs.map((d) => [d.id, d.data()]))), fail),
            db.collection('matches').onSnapshot((q) => setGames(q.docs.map((d) => ({ uid: d.id, items: d.data().items || [] }))), fail),
            db.collection('members').onSnapshot((q) => setMembers(q.docs.map((d) => ({ uid: d.id, ...d.data() }))), fail)
          ];
        })();
        return () => { dead = true; stops.forEach((f) => f()); };
      }, []);
      useEffect(() => {
        if (!api || members.length === 0) return;
        api.user.profiles(members.map((m) => m.uid)).then((ps) =>
          setNames(Object.fromEntries(members.map((m) => [m.uid, ps[m.uid]?.name || '']))));
      }, [api, members]);

      let leader = roles?.leader, step = 0, settings = roles || {};
      const past = [leader];
      while (leads && leader && step < 200) {
        const h = (leads[leader]?.handoffs || []).find((x) => x.n === step + 1);
        if (!h) break;
        leader = h.to; settings = h.settings; step += 1; past.push(leader);
      }
      if (leads?.[leader]?.settings?.step === step) settings = leads[leader].settings;
      const delegates = settings.delegates || [];
      const writers = [...past, ...delegates].filter(Boolean);
      const canPost = !!leader && (leader === api?.uid || delegates.includes(api?.uid));
      const mine = posts?.find((p) => p.uid === api?.uid)?.items || [];
      const list = (posts || []).filter((p) => writers.includes(p.uid))
        .flatMap((p) => p.items.map((n) => ({ ...n, uid: p.uid }))).sort((x, y) => y.at - x.at);
      const matches = games.filter((g) => writers.includes(g.uid))
        .flatMap((g) => g.items.map((m) => ({ ...m, uid: g.uid }))).sort((x, y) => y.date.localeCompare(x.date));
      const resolve = (id) => {
        if (!id.startsWith('g:')) return id;
        const hit = members.filter((m) => m.name === id.slice(2));
        return hit.length === 1 ? hit[0].uid : id;
      };
      matches.forEach((m) => { m.ra = resolve(m.a); m.rb = resolve(m.b); });
      const table = {};
      matches.forEach((m) => [[m.ra, m.aName, 'a'], [m.rb, m.bName, 'b']].forEach(([id, name, side]) => {
        const t = table[id] || (table[id] = { id, name, total: 0, wins: 0 });
        t.total += 1; if (m.win === side) t.wins += 1;
      }));
      const ranking = Object.values(table).sort((x, y) => y.wins - x.wins || x.total - y.total);
      const myGames = matches.filter((m) => m.ra === api?.uid || m.rb === api?.uid).map((m) => {
        const isA = m.ra === api.uid;
        return { id: 'dojo-' + m.id, fromDojo: true, nature: '자체 평가전', title: '도장 평가전', date: m.date,
          opponentName: isA ? m.bName : m.aName, result: m.win === 'draw' ? 'DRAW' : (m.win === 'a') === isA ? 'WIN' : 'LOSS',
          myPoints: [], oppPoints: [], tactics: [] };
      });
      const reqKey = JSON.stringify(settings.reqs || {});
      useEffect(() => { onReqs(JSON.parse(reqKey)); }, [reqKey]);
      const key = JSON.stringify(myGames);
      useEffect(() => { onRecords(JSON.parse(key)); }, [key]);
      useEffect(() => { setInfo({ name: settings.name || '', intro: settings.intro || '' }); }, [settings.name, settings.intro]);

      const card = 'p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-3';
      const btn = 'px-3 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold';
      if (api === undefined) return <div className={card}>공유 게시판을 불러오는 중…</div>;
      if (api === null) return <div className={card}>공유 게시판은 Claude에 로그인하고 이 페이지를 열면 쓸 수 있어요.</div>;

      const run = async (job) => {
        try { await job(); setMsg('저장했어요.'); return true; }
        catch { setMsg('저장하지 못했어요. 권한을 확인해 주세요.'); return false; }
      };
      const current = { name: settings.name || '', intro: settings.intro || '', delegates, reqs: settings.reqs || {} };
      const saveRoles = (patch) => run(() => roles.leader
        ? api.db.doc('lead/' + api.uid).set({ ...(leads?.[api.uid] || {}), settings: { ...current, ...patch, step } })
        : api.db.doc('dojo/roles').set({ leader: api.uid, delegates: [], ...info }));
      const transfer = () => run(() => api.db.doc('lead/' + api.uid).set({
        ...(leads?.[api.uid] || {}),
        handoffs: [...(leads?.[api.uid]?.handoffs || []).filter((h) => h.n !== step + 1),
          { n: step + 1, to: heir, settings: { ...current, delegates: delegates.filter((x) => x !== heir) } }]
      }));
      const myGameDoc = games.find((g) => g.uid === api.uid)?.items || [];
      const addMatch = async (e) => {
        e.preventDefault();
        const player = (text) => {
          const name = text.trim();
          const hit = members.filter((m) => m.name === name);
          return { id: hit.length === 1 ? hit[0].uid : 'g:' + name, name };
        };
        const A = player(match.a), B = player(match.b);
        if (!A.name || !B.name || A.name === B.name) return setMsg('서로 다른 두 사람의 이름을 입력해 주세요.');
        const item = { ...match, a: A.id, b: B.id, aName: A.name, bName: B.name, id: `m-${Date.now()}` };
        if (await run(() => api.db.doc('matches/' + api.uid).set({ items: [item, ...myGameDoc].slice(0, 200) }))) setMatch({ ...match, a: '', b: '' });
      };
      const removeMatch = (m) => run(() => api.db.doc('matches/' + m.uid).set({ items: games.find((g) => g.uid === m.uid).items.filter((x) => x.id !== m.id) }));
      const post = async (e) => {
        e.preventDefault();
        if (!form.title.trim() || !posts) return;
        const item = { id: `n-${Date.now()}`, at: Date.now(), date: todayStr(), title: form.title.trim(), body: form.body.trim(), cup: form.cup };
        if (await run(() => api.db.doc('notices/' + api.uid).set({ items: [item, ...mine].slice(0, 30) }))) setForm({ title: '', body: '', cup: '' });
      };
      const remove = (n) => run(() => api.db.doc('notices/' + n.uid).set({
        items: posts.find((p) => p.uid === n.uid).items.filter((x) => x.id !== n.id)
      }));
      const label = (m) => `${m.name} (${m.rank})${names[m.uid] ? ` · 계정 ${names[m.uid]}` : ''}`;

      return (
        <div className="space-y-4">
          <div className={card}>
            <h2 className="font-serif-kr text-lg font-bold">공유 도장 공지 {settings.name ? `· ${settings.name}` : ''}</h2>
            {settings.intro && <p className="text-xs">{settings.intro}</p>}
            {canPost && (
              <form onSubmit={post} className="space-y-2">
                <input className={FIELD} placeholder="공지 제목" maxLength={80} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <textarea className={FIELD} placeholder="내용" maxLength={1000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
                <label className="block text-xs">대회 참가 신청을 받으려면 대회 날짜 선택
                  <input type="date" className={FIELD} value={form.cup} onChange={(e) => setForm({ ...form, cup: e.target.value })} />
                </label>
                <button className={btn}>공지 올리기</button>
              </form>
            )}
            {list.length === 0 && <p className="text-xs text-[#0C1433]/60">아직 공지가 없어요.</p>}
            {list.map((n) => (
              <div key={n.uid + n.id} className="p-3 rounded-xl bg-[#FBF8F2] text-xs">
                <p className="font-bold">{n.title} · {n.date}</p>
                <p className="whitespace-pre-wrap">{n.body}</p>
                {n.cup && (() => {
                  const who = members.filter((m) => m.apps?.includes(n.id));
                  const self = members.find((m) => m.uid === api.uid);
                  return (
                    <div className="mt-1 space-y-1">
                      <p className="font-bold">대회일 {n.cup} · 신청 {who.length}명 {who.map((m) => m.name).join(', ')}</p>
                      {self ? <button type="button" className={btn} onClick={() => {
                        const { uid, apps = [], ...rest } = self;
                        run(() => api.db.doc('members/' + uid).set({ ...rest, apps: apps.includes(n.id) ? apps.filter((x) => x !== n.id) : [...apps, n.id] }));
                      }}>{self.apps?.includes(n.id) ? '신청 취소' : '대회 신청'}</button> : <p>관원 등록 후 신청할 수 있어요.</p>}
                    </div>
                  );
                })()}
                
                {(api.owner || n.uid === api.uid) && <ConfirmButton className="underline mt-1" onConfirm={() => remove(n)}>삭제</ConfirmButton>}
              </div>
            ))}
            <button type="button" className={btn} onClick={() => run(() => api.db.doc('members/' + api.uid).set({ apps: members.find((m) => m.uid === api.uid)?.apps || [], exam, name: me.name, rank: me.rank, swings, record: {
              total: myRecords.length, wins: myRecords.filter((x) => x.result === 'WIN').length } }))}>
              {members.some((m) => m.uid === api.uid) ? '내 정보·성적 갱신' : '관원 등록 (성적 공유)'}
            </button>
            {msg && <p className="text-xs font-bold">{msg}</p>}
          </div>
          <div className={card}>
            <h2 className="font-serif-kr text-lg font-bold">관원 성적</h2>
            {members.map((m) => <p key={m.uid} className="text-xs">{label(m)}{m.uid === leader ? ' · 대표' : ''} — {m.record ? `${m.record.total}전 ${m.record.wins}승` : '미공유'}</p>)}
            <p className="text-xs font-bold">심사 예정자: {members.filter((m) => m.exam?.ready).map((m) => `${m.name}(${m.exam.target})`).join(', ') || '아직 없어요'}</p>
            <h2 className="font-serif-kr text-lg font-bold">도장 평가전</h2>
            {canPost && (
              <form onSubmit={addMatch} className="grid grid-cols-2 gap-2">
                {['a', 'b'].map((k) => (
                  <input key={k} list="dojo-names" maxLength={20} className={FIELD} placeholder={k === 'a' ? '홍 선수 이름' : '백 선수 이름'}
                    value={match[k]} onChange={(e) => setMatch({ ...match, [k]: e.target.value })} />
                ))}
                <datalist id="dojo-names">{members.map((m) => <option key={m.uid} value={m.name} />)}</datalist>
                <p className="col-span-2 text-xs">가입 전이면 이름을 직접 입력하세요. 같은 이름으로 가입하면 전적이 넘어가요.</p>
                <select className={FIELD} value={match.win} onChange={(e) => setMatch({ ...match, win: e.target.value })}>
                  <option value="a">홍 승</option><option value="b">백 승</option><option value="draw">무승부</option>
                </select>
                <input type="date" className={FIELD} value={match.date} onChange={(e) => setMatch({ ...match, date: e.target.value })} />
                <button className={btn + ' col-span-2'}>결과 저장</button>
              </form>
            )}
            <p className="font-bold text-sm">평가전 순위</p>
            {ranking.map((t, i) => <p key={t.id} className="text-xs">{i + 1}. {t.name}{t.id.startsWith('g:') ? ' (미가입)' : ''} · {t.total}전 {t.wins}승</p>)}
            <p className="font-bold text-sm">연습 타수 순위</p>
            {members.filter((m) => m.swings > 0).sort((x, y) => y.swings - x.swings).map((m, i) => <p key={m.uid} className="text-xs">{i + 1}. {m.name} · {m.swings}회</p>)}
            <p className="font-bold text-sm">경기 기록</p>
            {matches.map((m) => (
              <div key={m.uid + m.id} className="flex justify-between text-xs gap-2">
                <span>{m.date} · {m.aName} vs {m.bName} · {m.win === 'draw' ? '무승부' : (m.win === 'a' ? m.aName : m.bName) + ' 승'}</span>
                {(api.owner || m.uid === api.uid) && <ConfirmButton className="underline" onConfirm={() => removeMatch(m)}>삭제</ConfirmButton>}
              </div>
            ))}
          </div>
          {roles && (roles.leader ? leader === api.uid : api.owner) && (
            <div className={card + ' border-[#E8AC3A]'}>
              <h2 className="font-serif-kr text-lg font-bold">대표자 설정</h2>
              <input className={FIELD} placeholder="도장 이름" value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} />
              <input className={FIELD} placeholder="도장 소개" value={info.intro} onChange={(e) => setInfo({ ...info, intro: e.target.value })} />
              <button type="button" className={btn} onClick={() => saveRoles(info)}>{roles.leader ? '도장 정보 저장' : '대표로 시작하기'}</button>
              {roles.leader && (
                <div className="flex gap-2">
                  <select className={FIELD} value={heir} onChange={(e) => setHeir(e.target.value)}>
                    <option value="">대표를 넘겨받을 관원</option>
                    {members.filter((m) => m.uid !== api.uid).map((m) => <option key={m.uid} value={m.uid}>{label(m)}</option>)}
                  </select>
                  {heir && <ConfirmButton className={btn + ' shrink-0'} onConfirm={transfer}>대표 넘기기</ConfirmButton>}
                </div>
              )}
              {roles.leader && (
                <details className="text-xs"><summary className="font-bold">단별 심사 필수 항목 정하기</summary>
                  <select className={FIELD} value={reqRank} onChange={(e) => setReqRank(e.target.value)}>{RANKS.slice(1).map((x) => <option key={x}>{x}</option>)}</select>
                  {KATA.map((x) => {
                    const need = current.reqs[reqRank] || DEFAULT_REQS[reqRank];
                    return <label key={x} className="block"><input type="checkbox" checked={need.includes(x)} disabled={need.length === 1 && need.includes(x)}
                      onChange={() => saveRoles({ reqs: { ...current.reqs, [reqRank]: need.includes(x) ? need.filter((y) => y !== x) : [...need, x] } })} /> {x}</label>;
                  })}
                </details>
              )}
              <p className="text-xs font-bold">공지 권한 위임</p>
              {!roles.leader && <p className="text-xs">먼저 ‘대표로 시작하기’를 눌러 주세요.</p>}
              {members.filter((m) => m.uid !== api.uid).map((m) => (
                <label key={m.uid} className="flex items-center gap-2 text-xs">
                  <input type="checkbox" disabled={!roles.leader} checked={delegates.includes(m.uid)}
                    onChange={(e) => saveRoles({ delegates: e.target.checked ? [...delegates, m.uid] : delegates.filter((x) => x !== m.uid) })} />
                  {label(m)}
                </label>
              ))}
              {members.filter((m) => m.uid !== api.uid).length === 0 && <p className="text-xs">관원이 등록하면 여기에 나타나요.</p>}
            </div>
          )}
        </div>
      );
    }

    // ============================================================================
    // 메인 앱
    // ============================================================================
    function App() {
      const [users, setUsers] = useState(() => {
        try {
          const raw = localStorage.getItem(USERS_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
          }
          const initial = [DEFAULT_GUEST_PROFILE];
          localStorage.setItem(USERS_KEY, JSON.stringify(initial));
          return initial;
        } catch {
          return [DEFAULT_GUEST_PROFILE];
        }
      });

      const [currentUserId, setCurrentUserId] = useState(() => {
        try {
          return localStorage.getItem(SESSION_KEY) || '';
        } catch {
          return '';
        }
      });

      const currentUser = useMemo(
        () => users.find((u) => u.id === currentUserId) || null,
        [users, currentUserId]
      );

      useEffect(() => {
        try {
          localStorage.setItem(USERS_KEY, JSON.stringify(users));
        } catch (e) {
          console.error(e);
        }
      }, [users]);

      const [playerData, setPlayerData] = useState(() => createInitialPlayerData());

      const [dojos, setDojos] = useState(() => {
        try {
          const raw = localStorage.getItem(DOJOS_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
          }
          localStorage.setItem(DOJOS_KEY, JSON.stringify(DEFAULT_DOJOS));
          return DEFAULT_DOJOS;
        } catch {
          return DEFAULT_DOJOS;
        }
      });

      useEffect(() => {
        try {
          localStorage.setItem(DOJOS_KEY, JSON.stringify(dojos));
        } catch (e) {
          console.error(e);
        }
      }, [dojos]);

      useEffect(() => {
        if (!currentUserId) return;
        try {
          localStorage.setItem(SESSION_KEY, currentUserId);
          const saved = localStorage.getItem(DATA_PREFIX + currentUserId);
          if (saved) {
            setPlayerData({ ...emptyData(), ...JSON.parse(saved) });
          } else {
            const fresh = baseData(currentUserId);
            localStorage.setItem(DATA_PREFIX + currentUserId, JSON.stringify(fresh));
            setPlayerData(fresh);
          }
        } catch (e) {
          console.error(e);
        }
      }, [currentUserId]);

      useEffect(() => {
        if (!currentUserId) return;
        try {
          localStorage.setItem(DATA_PREFIX + currentUserId, JSON.stringify(playerData));
        } catch (e) {
          console.error(e);
        }
      }, [playerData, currentUserId]);

      const [dojoRecords, setDojoRecords] = useState([]);
      const [reqs, setReqs] = useState({});
      const allRecords = useMemo(() => [...dojoRecords, ...(playerData.records || [])].sort((a, b) => b.date.localeCompare(a.date)), [dojoRecords, playerData.records]);
      const [toastMsg, setToastMsg] = useState('');
      const notify = (msg) => {
        setToastMsg(msg);
        setTimeout(() => setToastMsg((prev) => (prev === msg ? '' : prev)), 3000);
      };

      // 로그인 / 회원가입 상태
      const [authMode, setAuthMode] = useState('LOGIN');
      const [authError, setAuthError] = useState('');
      const [loginId, setLoginId] = useState('');
      const [loginPw, setLoginPw] = useState('');
      const [regForm, setRegForm] = useState({
        id: '',
        password: '',
        name: '',
        birthDate: '',
        age: '',
        team: '',
        rank: '무급',
        stance: '중단',
        specialty: ''
      });

      const regAgeInfo = useMemo(
        () => calculateAgeInfo(regForm.birthDate),
        [regForm.birthDate]
      );

      const isTodayBirthday = useMemo(
        () => isBirthdayToday(currentUser?.birthDate),
        [currentUser?.birthDate]
      );

      // 오늘의 검도 명언 상태
      const [quoteIndex, setQuoteIndex] = useState(() => {
        const daySeed = new Date().getDate() + new Date().getMonth() * 31;
        return daySeed % KENDO_QUOTES.length;
      });
      const currentQuote = KENDO_QUOTES[quoteIndex % KENDO_QUOTES.length];
      const handleNextQuote = () => {
        setQuoteIndex((prev) => (prev + 1) % KENDO_QUOTES.length);
      };

      const [activeTab, setActiveTab] = useState('dashboard');

      // 프로필 수정 모달
      const [showProfileModal, setShowProfileModal] = useState(false);
      const [editProfileForm, setEditProfileForm] = useState(null);

      const editAgeInfo = useMemo(
        () => calculateAgeInfo(editProfileForm?.birthDate),
        [editProfileForm?.birthDate]
      );

      // 전적 폼 (단체전 팀원 기록 포함)
      const [showRecordModal, setShowRecordModal] = useState(false);
      const [opponentInputMode, setOpponentInputMode] = useState('ROSTER');
      const [recordForm, setRecordForm] = useState({
        nature: '공식 대회',
        title: '',
        date: todayStr(),
        division: '개인전',
        opponentName: '',
        result: 'WIN',
        myPoints: [],
        oppPoints: [],
        tactics: [],
        rivalNote: '',
        memo: '',
        teamMembers: createEmptyTeamMembers()
      });

      // 도장 회고록 상태
      const [reflectionFilterTag, setReflectionFilterTag] = useState('ALL');
      const [reflectionForm, setReflectionForm] = useState({
        date: todayStr(),
        selectedTags: ['#기본기'],
        customTag: '',
        teaching: '',
        body: ''
      });

      // 나의 도장 (클럽) 상태
      const [dojoSearch, setDojoSearch] = useState('');
      const [joinCodeInput, setJoinCodeInput] = useState('');
      const [createDojoForm, setCreateDojoForm] = useState({
        name: '',
        region: '',
        intro: ''
      });
      const [noticeForm, setNoticeForm] = useState({ title: '', body: '' });
      const [feedText, setFeedText] = useState('');

      // 장비 관리 상태
      const [gearCategoryTab, setGearCategoryTab] = useState('ALL');
      const [showGearModal, setShowGearModal] = useState(false);
      const [newGearCategory, setNewGearCategory] = useState('SHINAI');
      const [gearForm, setGearForm] = useState({
        name: '',
        material: '진죽',
        size: '39',
        weight: 515,
        part: '세트',
        spec: '',
        repairMemo: '',
        wearType: '상의',
        fabric: '정남염',
        color: '정남색',
        purchaseDate: todayStr(),
        price: 85000,
        status: '시합용'
      });

      // 승단 심사 상태
      const [showPromoModal, setShowPromoModal] = useState(false);
      const [promoForm, setPromoForm] = useState({
        targetRank: '4단',
        date: todayStr(),
        location: '',
        passed: true,
        opponent: '',
        memo: ''
      });

      // 일정 & 체크리스트
      const [calDate, setCalDate] = useState(() => new Date());
      const [selectedScheduleId, setSelectedScheduleId] = useState('s-1');
      const [showScheduleModal, setShowScheduleModal] = useState(false);
      const [newPackingItemText, setNewPackingItemText] = useState('');
      const [scheduleForm, setScheduleForm] = useState({
        date: todayStr(),
        category: '공식 대회',
        title: '',
        location: '',
        memo: ''
      });

      // 도장 출석부 & 수련 시간 기록 상태
      const [attForm, setAttForm] = useState({
        date: todayStr(),
        hours: '2',
        focus: '기본기·연무',
        memo: ''
      });

      const restoreFileInputRef = useRef(null);

      // 인증 핸들러
      const handleQuickGuestStart = () => {
        setUsers((prev) =>
          prev.some((u) => u.id === GUEST_USER_ID)
            ? prev
            : [DEFAULT_GUEST_PROFILE, ...prev]
        );
        setCurrentUserId(GUEST_USER_ID);
        setAuthError('');
      };

      const handleLogin = (e) => {
        e.preventDefault();
        const found = users.find(
          (u) => u.id.trim() === loginId.trim() && u.password === loginPw
        );
        if (!found) {
          setAuthError('이메일(아이디) 또는 비밀번호가 맞지 않습니다.');
          return;
        }
        setAuthError('');
        setCurrentUserId(found.id);
      };

      const handleRegister = (e) => {
        e.preventDefault();
        const cleanId = regForm.id.trim();
        if (!cleanId || !regForm.password || !regForm.name.trim()) {
          setAuthError('이메일(아이디), 비밀번호, 이름은 꼭 입력해 주세요.');
          return;
        }
        if (users.some((u) => u.id === cleanId)) {
          setAuthError('이미 등록된 이메일(아이디)입니다.');
          return;
        }
        const computed = calculateAgeInfo(regForm.birthDate);
        const newUser = {
          ...regForm,
          id: cleanId,
          name: regForm.name.trim(),
          birthDate: regForm.birthDate,
          age:
            computed.internationalAge !== null
              ? String(computed.internationalAge)
              : regForm.age,
          team: regForm.team.trim() || '소속 도장 미입력',
          specialty: regForm.specialty.trim() || '머리 치기'
        };
        setUsers((prev) => [...prev, newUser]);
        localStorage.setItem(
          DATA_PREFIX + cleanId,
          JSON.stringify(emptyData())
        );
        setAuthError('');
        setCurrentUserId(cleanId);
      };

      const handleLogout = () => {
        localStorage.removeItem(SESSION_KEY);
        setCurrentUserId('');
      };

      const openProfileModal = () => setActiveTab('settings');

      const saveSettings = (f) => {
        const computed = calculateAgeInfo(f.birthDate);
        setUsers((prev) => prev.map((u) => u.id === currentUser.id ? {
          ...f,
          name: f.name.trim(),
          age: computed.internationalAge !== null ? String(computed.internationalAge) : f.age,
          dojoId: f.team === u.team ? u.dojoId : dojos.find((d) => d.name === f.team)?.id || ''
        } : u));
        notify('저장했습니다.');
      };

      const handleSaveProfile = (e) => {
        e.preventDefault();
        if (!editProfileForm || !editProfileForm.name.trim()) return;
        const computed = calculateAgeInfo(editProfileForm.birthDate);
        const syncedAge =
          computed.internationalAge !== null
            ? String(computed.internationalAge)
            : editProfileForm.age;
        setUsers((prev) =>
          prev.map((u) =>
            u.id === currentUser.id
              ? {
                  ...editProfileForm,
                  age: syncedAge,
                  dojoId: editProfileForm.team === u.team
                    ? u.dojoId
                    : dojos.find((d) => d.name === editProfileForm.team)?.id || ''
                }
              : u
          )
        );
        setShowProfileModal(false);
        notify('프로필이 저장되었습니다.');
      };

      // 전적 통계
      const stats = useMemo(() => {
        const list = allRecords;
        const total = list.length;
        const wins = list.filter((r) => r.result === 'WIN').length;
        const losses = list.filter((r) => r.result === 'LOSS').length;
        const draws = list.filter((r) => r.result === 'DRAW').length;
        const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
        const techCount = { 머리: 0, 손목: 0, 허리: 0, 찌름: 0, 반칙: 0 };
        list.forEach((r) => {
          (r.myPoints || []).forEach((t) => {
            if (techCount[t] !== undefined) techCount[t] += 1;
          });
        });
        const totalPoints = Object.values(techCount).reduce((a, b) => a + b, 0);
        return { total, wins, losses, draws, winRate, techCount, totalPoints };
      }, [allRecords]);

      const toggleRecordTech = (field, tech) => {
        setRecordForm((prev) => ({
          ...prev,
          [field]: prev[field].includes(tech)
            ? prev[field].filter((x) => x !== tech)
            : [...prev[field], tech]
        }));
      };

      const toggleRecordTactic = (tag) => {
        setRecordForm((prev) => ({
          ...prev,
          tactics: prev.tactics.includes(tag)
            ? prev.tactics.filter((x) => x !== tag)
            : [...prev.tactics, tag]
        }));
      };

      const updateTeamMember = (idx, patch) => {
        setRecordForm((prev) => {
          const list = (prev.teamMembers || createEmptyTeamMembers()).map((m, i) =>
            i === idx ? { ...m, ...patch } : m
          );
          return { ...prev, teamMembers: list };
        });
      };

      const toggleTeamMemberTech = (idx, field, tech) => {
        setRecordForm((prev) => {
          const list = (prev.teamMembers || createEmptyTeamMembers()).map((m, i) => {
            if (i !== idx) return m;
            const cur = m[field] || [];
            return {
              ...m,
              [field]: cur.includes(tech) ? cur.filter((x) => x !== tech) : [...cur, tech]
            };
          });
          return { ...prev, teamMembers: list };
        });
      };

      const foundDojo = useMemo(() => {
        if (!currentUser) return null;
        return (
          dojos.find((d) => d.id === currentUser.dojoId) ||
          dojos.find((d) => d.name === currentUser.team) ||
          null
        );
      }, [dojos, currentUser]);

      const myDojo = useMemo(() => {
        if (!foundDojo) return null;
        const month = todayStr().slice(0, 7);
        const days = new Set((playerData.attendance || []).filter((x) => x.date.startsWith(month)).map((x) => x.date)).size;
        return {
          ...foundDojo,
          members: (foundDojo.members || []).map((m) =>
            m.id === currentUser.id && days > 0 ? { ...m, monthAttendance: days } : m
          )
        };
      }, [foundDojo, playerData.attendance, currentUser]);

      const dojoRosterNames = useMemo(() => {
        const base = (myDojo?.members || []).map((m) => m.name);
        const fromRecords = (playerData.records || [])
          .map((r) => r.opponentName)
          .filter(Boolean);
        return Array.from(new Set([...base, ...fromRecords])).filter(
          (n) => n !== currentUser?.name
        );
      }, [myDojo, playerData.records, currentUser?.name]);

      const rivalHeadToHead = useMemo(() => {
        const target = (recordForm.opponentName || '').trim();
        if (!target) return null;
        const matches = (playerData.records || []).filter(
          (r) => (r.opponentName || '').trim() === target
        );
        if (matches.length === 0) return null;
        const wins = matches.filter((m) => m.result === 'WIN').length;
        const losses = matches.filter((m) => m.result === 'LOSS').length;
        const draws = matches.filter((m) => m.result === 'DRAW').length;
        return { total: matches.length, wins, losses, draws };
      }, [playerData.records, recordForm.opponentName]);

      const rivalSummaryList = useMemo(() => {
        const map = {};
        allRecords.forEach((r) => {
          const name = (r.opponentName || '').trim();
          if (!name) return;
          if (!map[name]) {
            map[name] = { name, total: 0, wins: 0, losses: 0, draws: 0, tactics: new Set() };
          }
          map[name].total += 1;
          if (r.result === 'WIN') map[name].wins += 1;
          else if (r.result === 'LOSS') map[name].losses += 1;
          else map[name].draws += 1;
          (r.tactics || []).forEach((t) => map[name].tactics.add(t));
        });
        return Object.values(map).sort((a, b) => b.total - a.total);
      }, [allRecords]);

      const resetRecordForm = () => ({
        nature: '공식 대회',
        title: '',
        date: todayStr(),
        division: '개인전',
        opponentName: '',
        result: 'WIN',
        myPoints: [],
        oppPoints: [],
        tactics: [],
        rivalNote: '',
        memo: '',
        teamMembers: createEmptyTeamMembers()
      });

      const handleSaveRecord = (e) => {
        e.preventDefault();
        if (!recordForm.title.trim()) return;
        const oppName = recordForm.opponentName.trim() || (recordForm.division === '단체전' ? '상대 팀' : '상대 미입력');
        const item = {
          ...recordForm,
          id: recordForm.id || `rec-${Date.now()}`,
          title: recordForm.title.trim(),
          opponentName: oppName
        };
        setPlayerData((prev) => {
          const nextNotes = { ...(prev.rivalNotes || {}) };
          if (recordForm.rivalNote.trim()) {
            nextNotes[oppName] = recordForm.rivalNote.trim();
          }
          return {
            ...prev,
            records: prev.records.some((x) => x.id === item.id)
              ? prev.records.map((x) => (x.id === item.id ? item : x))
              : [item, ...prev.records],
            rivalNotes: nextNotes
          };
        });
        setRecordForm(resetRecordForm());
        setShowRecordModal(false);
        notify('전적이 기록되었습니다.');
      };

      const handleUpdateRivalNote = (name, note) => {
        setPlayerData((prev) => ({
          ...prev,
          rivalNotes: { ...(prev.rivalNotes || {}), [name]: note }
        }));
      };

      // 도장 회고록 핸들러
      const toggleReflectionTag = (tag) => {
        setReflectionForm((prev) => ({
          ...prev,
          selectedTags: prev.selectedTags.includes(tag)
            ? prev.selectedTags.filter((t) => t !== tag)
            : [...prev.selectedTags, tag]
        }));
      };

      const handleAddReflection = (e) => {
        e.preventDefault();
        if (!reflectionForm.body.trim() && !reflectionForm.teaching.trim()) return;
        const customFormatted = reflectionForm.customTag.trim()
          ? reflectionForm.customTag
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .map((s) => (s.startsWith('#') ? s : `#${s}`))
          : [];
        const tags = Array.from(
          new Set([...reflectionForm.selectedTags, ...customFormatted])
        );
        const entry = {
          id: `ref-${Date.now()}`,
          date: reflectionForm.date || todayStr(),
          tags: tags.length > 0 ? tags : ['#기본기'],
          teaching: reflectionForm.teaching.trim(),
          body: reflectionForm.body.trim()
        };
        setPlayerData((prev) => ({
          ...prev,
          reflections: [entry, ...(prev.reflections || [])]
        }));
        setReflectionForm((prev) => ({
          ...prev,
          customTag: '',
          teaching: '',
          body: ''
        }));
        notify('도장 회고록이 저장되었습니다.');
      };

      const handleDeleteReflection = (id) => {
        setPlayerData((prev) => ({
          ...prev,
          reflections: (prev.reflections || []).filter((r) => r.id !== id)
        }));
        notify('회고록이 삭제되었습니다.');
      };

      // 장비 등록·삭제
      const openAddGearModal = (category) => {
        setNewGearCategory(category);
        setGearForm({
          name: '',
          material: '진죽',
          size: '39',
          weight: 515,
          part: '세트',
          spec: '',
          repairMemo: '',
          wearType: '상의',
          fabric: '정남염',
          color: '정남색',
          purchaseDate: todayStr(),
          price: category === 'SHINAI' ? 85000 : category === 'BOGU' ? 650000 : 150000,
          status: category === 'BOGU' ? '주력 사용' : '시합용'
        });
        setShowGearModal(true);
      };

      const handleAddGear = (e) => {
        e.preventDefault();
        if (!gearForm.name.trim()) return;
        const newItem = {
          id: `g-${Date.now()}`,
          category: newGearCategory,
          ...gearForm,
          name: gearForm.name.trim(),
          price: Number(gearForm.price) || 0
        };
        setPlayerData((prev) => ({
          ...prev,
          gears: [newItem, ...prev.gears]
        }));
        setShowGearModal(false);
        notify('장비가 등록되었습니다.');
      };

      const handleDeleteGear = (id) => {
        setPlayerData((prev) => ({
          ...prev,
          gears: prev.gears.filter((g) => g.id !== id)
        }));
        notify('장비가 삭제되었습니다.');
      };

      // 승단 등록·삭제
      const handleAddPromotion = (e) => {
        e.preventDefault();
        const item = {
          id: `p-${Date.now()}`,
          ...promoForm,
          location: promoForm.location.trim() || '대한검도회 심사장'
        };
        setPlayerData((prev) => ({
          ...prev,
          promotions: [item, ...prev.promotions]
        }));
        if (item.passed && currentUser && RANKS.indexOf(item.targetRank) > RANKS.indexOf(currentUser.rank)) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === currentUser.id ? { ...u, rank: item.targetRank } : u
            )
          );
        }
        setShowPromoModal(false);
        notify('승단 기록이 추가되었습니다.');
      };

      const handleDeletePromotion = (id) => {
        setPlayerData((prev) => ({
          ...prev,
          promotions: prev.promotions.filter((p) => p.id !== id)
        }));
      };

      // 일정 & 패킹
      const activeSchedule = useMemo(() => {
        const list = playerData.schedules || [];
        return list.find((s) => s.id === selectedScheduleId) || list[0] || null;
      }, [playerData.schedules, selectedScheduleId]);

      const handleToggleChecklistItem = (scheduleId, itemId) => {
        setPlayerData((prev) => ({
          ...prev,
          schedules: prev.schedules.map((s) => {
            if (s.id !== scheduleId) return s;
            return {
              ...s,
              checklist: normalizeScheduleChecklist(s).map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              )
            };
          })
        }));
      };

      const handleAddChecklistItem = (e) => {
        e.preventDefault();
        if (!activeSchedule || !newPackingItemText.trim()) return;
        const newItem = {
          id: `chk-${Date.now()}`,
          label: newPackingItemText.trim(),
          checked: false
        };
        setPlayerData((prev) => ({
          ...prev,
          schedules: prev.schedules.map((s) =>
            s.id === activeSchedule.id
              ? { ...s, checklist: [...normalizeScheduleChecklist(s), newItem] }
              : s
          )
        }));
        setNewPackingItemText('');
      };

      const handleAddSchedule = (e) => {
        e.preventDefault();
        if (!scheduleForm.title.trim()) return;
        const created = {
          id: `s-${Date.now()}`,
          ...scheduleForm,
          title: scheduleForm.title.trim(),
          checklist: createPackingChecklist(scheduleForm.category, 0)
        };
        setPlayerData((prev) => ({
          ...prev,
          schedules: [...prev.schedules, created]
        }));
        setSelectedScheduleId(created.id);
        setShowScheduleModal(false);
        notify('일정이 추가되었습니다.');
      };

      // 출석부 집계 및 핸들러
      const attendanceStats = useMemo(() => {
        const list = playerData.attendance || [];
        const weekStart = getStartOfWeekStr();
        const today = todayStr();
        const weekLogs = list.filter((a) => a.date >= weekStart);
        const todayLogs = list.filter((a) => a.date === today);
        const weekCount = weekLogs.length;
        const weekHours = weekLogs.reduce((sum, a) => sum + (Number(a.hours) || 0), 0);
        const todayHours = todayLogs.reduce((sum, a) => sum + (Number(a.hours) || 0), 0);
        const checkedToday = todayLogs.length > 0;
        return { weekCount, weekHours, todayHours, checkedToday, totalCount: list.length };
      }, [playerData.attendance]);

      const handleAddAttendance = (e) => {
        e.preventDefault();
        const hoursNum = Math.max(0.5, Number(attForm.hours) || 0);
        const entry = {
          id: `att-${Date.now()}`,
          date: attForm.date || todayStr(),
          hours: hoursNum,
          focus: attForm.focus.trim() || '도장 수련',
          memo: attForm.memo.trim()
        };
        setPlayerData((prev) => ({
          ...prev,
          attendance: [entry, ...(prev.attendance || [])]
        }));
        setAttForm((prev) => ({ ...prev, memo: '' }));
        notify(`${entry.date} ${hoursNum}시간 출석이 저장되었습니다.`);
      };

      const handleDeleteAttendance = (id) => {
        setPlayerData((prev) => ({
          ...prev,
          attendance: (prev.attendance || []).filter((a) => a.id !== id)
        }));
        notify('출석 기록이 삭제되었습니다.');
      };

      const handleDeleteRecord = (id) => {
        setPlayerData((prev) => ({
          ...prev,
          records: prev.records.filter((r) => r.id !== id)
        }));
        notify('전적이 삭제되었습니다.');
      };

      // 백업/복원
      const handleExportBackup = async () => {
        if (!currentUser) return;
        const { password, ...profile } = currentUser;
        const data = JSON.stringify({ profile, data: playerData }, null, 2);
        const filename = `kumrok_backup_${todayStr()}.json`;
        try {
          const downloads = window.claude?.use ? await window.claude.use('downloads') : null;
          if (downloads) {
            await downloads.save({ filename, data });
          } else {
            const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            URL.revokeObjectURL(url);
          }
          notify('백업 파일을 내보냈습니다.');
        } catch {
          notify('백업을 저장하지 못했습니다.');
        }
      };

      const handleImportBackup = (e) => {
        const file = e.target.files?.[0];
        if (!file || !currentUser) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const parsed = JSON.parse(String(ev.target?.result || ''));
            if (!Array.isArray(parsed?.data?.records)) throw new Error();
            setPlayerData({ ...emptyData(), ...parsed.data });
            notify('백업이 복원되었습니다.');
          } catch {
            notify('올바른 백업 파일이 아닙니다.');
          }
          e.target.value = '';
        };
        reader.readAsText(file);
      };

      const allReflectionTags = useMemo(() => {
        const set = new Set(REFLECTION_TAGS);
        (playerData.reflections || []).forEach((r) =>
          (r.tags || []).forEach((t) => set.add(t))
        );
        return Array.from(set);
      }, [playerData.reflections]);

      const filteredReflections = useMemo(() => {
        const list = playerData.reflections || [];
        const sorted = [...list].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        if (reflectionFilterTag === 'ALL') return sorted;
        return sorted.filter((r) => (r.tags || []).includes(reflectionFilterTag));
      }, [playerData.reflections, reflectionFilterTag]);

      // ========================================================================
      // 2분할 입장 페이지 (로그인 / 어린이 친화 회원가입)
      // ========================================================================
      if (!currentUser) {
        return (
          <div className="min-h-screen grid md:grid-cols-2 bg-[#FBF8F2]">
            <div className="relative bg-[#0C1433] text-[#FBF8F2] p-10 md:p-16 flex flex-col justify-between overflow-hidden">
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 25% 25%, #E8AC3A 0%, transparent 45%), radial-gradient(circle at 80% 80%, #172A5A 0%, transparent 55%)'
                }}
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs tracking-[0.25em] text-[#E8AC3A] font-bold">
                  氣劍體一致
                </span>
                <button
                  type="button"
                  onClick={handleQuickGuestStart}
                  className="text-xs px-3 py-1.5 rounded-full border border-[#E8AC3A]/50 text-[#E8AC3A] hover:bg-[#E8AC3A]/15 transition"
                >
                  샘플로 둘러보기
                </button>
              </div>

              <div className="relative z-10 my-12 space-y-4">
                <div className="font-serif-kr text-7xl md:text-8xl font-black tracking-tight text-white">
                  劍錄
                </div>
                <h1 className="font-serif-kr text-2xl md:text-3xl font-bold text-[#E8AC3A]">
                  검도인을 위한 전적·장비 기록실
                </h1>
                <p className="text-sm text-[#FBF8F2]/75 max-w-md leading-relaxed">
                  어린이 수련생부터 유단자까지, 한 번의 득점과 소중한 장비·승단·생일의 추억을 차분하게 기록하세요.
                </p>
              </div>

              <div className="relative z-10 text-xs text-[#FBF8F2]/50">
                검록(劍錄) · 도장 마룻바닥 위의 기록
              </div>
            </div>

            <div className="bg-[#FBF8F2] p-8 md:p-16 flex items-center justify-center">
              <div className="w-full max-w-md space-y-6">
                <div className="flex items-center justify-between border-b border-[#0C1433]/15 pb-4">
                  <div>
                    <h2 className="font-serif-kr text-2xl font-bold text-[#0C1433]">
                      도장 입장하기
                    </h2>
                    <p className="text-xs text-[#0C1433]/65 mt-1">
                      {authMode === 'LOGIN'
                        ? '등록한 이메일과 비밀번호로 들어오세요.'
                        : '초등학생·어린이 수련생도 쉽게 가입할 수 있어요.'}
                    </p>
                  </div>
                  <div className="flex gap-1 bg-[#F5EBD7] p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => { setAuthMode('LOGIN'); setAuthError(''); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${authMode === 'LOGIN' ? 'bg-[#172A5A] text-white' : 'text-[#0C1433]/70'}`}
                    >
                      입장
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAuthMode('REGISTER'); setAuthError(''); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${authMode === 'REGISTER' ? 'bg-[#172A5A] text-white' : 'text-[#0C1433]/70'}`}
                    >
                      가입
                    </button>
                  </div>
                </div>

                {authError && (
                  <div className="p-3 rounded-xl bg-[#D9362B]/10 border border-[#D9362B]/30 text-[#D9362B] text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                {authMode === 'LOGIN' ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-[#0C1433]/80 mb-1.5">이메일 또는 아이디</label>
                      <input type="text" value={loginId} onChange={(e) => setLoginId(e.target.value)} placeholder="guest@kumrok.kr" className="w-full px-4 py-3 rounded-xl bg-white border border-[#0C1433]/15 text-sm focus:outline-none focus:border-[#172A5A]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0C1433]/80 mb-1.5">비밀번호</label>
                      <input type="password" value={loginPw} onChange={(e) => setLoginPw(e.target.value)} placeholder="1234" className="w-full px-4 py-3 rounded-xl bg-white border border-[#0C1433]/15 text-sm focus:outline-none focus:border-[#172A5A]" />
                    </div>
                    <button type="submit" className="w-full py-3.5 rounded-xl bg-[#172A5A] hover:bg-[#0C1433] text-white font-bold text-sm transition shadow-sm">
                      입장하기
                    </button>
                    <div className="p-4 rounded-2xl bg-[#F5EBD7]/80 border border-[#0C1433]/10 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#172A5A]">예제 게스트 계정</span>
                        <span className="text-[11px] text-[#0C1433]/65">ID: guest@kumrok.kr / PW: 1234</span>
                      </div>
                      <button type="button" onClick={handleQuickGuestStart} className="w-full py-2.5 rounded-xl bg-white hover:bg-[#FBF8F2] border border-[#172A5A]/25 text-[#172A5A] font-bold text-xs transition">
                        게스트로 바로 들어가기 (이도현 3단 예제)
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">이메일(아이디) *</label>
                        <input type="text" value={regForm.id} onChange={(e) => setRegForm({ ...regForm, id: e.target.value })} placeholder="minjun@dojo.kr" className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0C1433]/15 text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">비밀번호 *</label>
                        <input type="password" value={regForm.password} onChange={(e) => setRegForm({ ...regForm, password: e.target.value })} placeholder="4자리 이상" className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0C1433]/15 text-sm" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">이름 (또는 별명) *</label>
                        <input type="text" value={regForm.name} onChange={(e) => setRegForm({ ...regForm, name: e.target.value })} placeholder="예: 김민준" className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0C1433]/15 text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">현재 단급</label>
                        <select value={regForm.rank} onChange={(e) => setRegForm({ ...regForm, rank: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0C1433]/15 text-sm">
                          {RANKS.map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">생년월일</label>
                        <input type="date" value={regForm.birthDate} onChange={(e) => setRegForm({ ...regForm, birthDate: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0C1433]/15 text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">나이 (자동 계산)</label>
                        <div className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5EBD7] border border-[#0C1433]/15 text-xs font-bold text-[#172A5A] flex items-center h-[42px]">
                          {regAgeInfo.internationalAge !== null ? `만 ${regAgeInfo.internationalAge}세 (한국 ${regAgeInfo.koreanAge}세)` : '생년월일을 골라주세요'}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">소속 도장</label>
                        <input type="text" value={regForm.team} onChange={(e) => setRegForm({ ...regForm, team: e.target.value })} placeholder="청운검도관" className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0C1433]/15 text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">주 자세</label>
                        <select value={regForm.stance} onChange={(e) => setRegForm({ ...regForm, stance: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0C1433]/15 text-sm">
                          <option value="중단">중단</option>
                          <option value="상단">상단</option>
                          <option value="이도류">이도류</option>
                          <option value="하단">하단</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="w-full py-3.5 rounded-xl bg-[#172A5A] hover:bg-[#0C1433] text-white font-bold text-sm transition">
                      도장 수련생 등록하기
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        );
      }

      // ========================================================================
      // 로그인 후 내부 화면
      // ========================================================================
      const tabs = [
        { id: 'dashboard', label: '종합 기록실', icon: Trophy },
        { id: 'records', label: '전적·분석', icon: Swords },
        { id: 'reflections', label: '도장 회고록', icon: BookOpen },
        { id: 'training', label: '내 수련', icon: Target },
        { id: 'settings', label: '설정', icon: UserCog },
        { id: 'admin', label: '운영위원용', icon: ClipboardList, muted: true },
        { id: 'play', label: '놀거리', icon: Award },
        { id: 'dojo', label: '나의 도장', icon: Users },
        { id: 'gears', label: '장비 관리', icon: Shield },
        { id: 'schedule', label: '승단·일정', icon: CalendarIcon }
      ];

      const filteredGears = (playerData.gears || []).filter((g) =>
        gearCategoryTab === 'ALL' ? true : g.category === gearCategoryTab
      );

      const monthYear = calDate.getFullYear();
      const monthIdx = calDate.getMonth();
      const firstWeekday = new Date(monthYear, monthIdx, 1).getDay();
      const daysInMonth = new Date(monthYear, monthIdx + 1, 0).getDate();

      return (
        <div className="min-h-screen dojo-floor-bg text-[#0C1433] flex flex-col md:flex-row pb-20 md:pb-0">
          {toastMsg && (
            <div className="fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#172A5A] text-[#FBF8F2] border border-[#E8AC3A] text-xs font-bold shadow-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#E8AC3A]" />
              <span>{toastMsg}</span>
            </div>
          )}

          <input
            ref={restoreFileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportBackup}
            className="hidden"
          />

          {/* 데스크톱 좌측 사이드바 */}
          <aside className="hidden md:flex md:w-64 md:shrink-0 bg-[#172A5A] text-[#FBF8F2] flex-col justify-between p-6 sticky top-0 h-screen overflow-y-auto">
            <div className="space-y-8">
              <div className="border-b border-white/10 pb-5">
                <div className="font-serif-kr text-3xl font-black text-white tracking-tight">
                  劍錄
                </div>
                <p className="text-xs text-[#E8AC3A] mt-1">
                  {currentUser.name} · {currentUser.rank}
                </p>
              </div>

              <nav className="space-y-1.5">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition ${
                        active
                          ? 'bg-[#E8AC3A] text-[#0C1433]'
                          : t.muted
                          ? 'text-[#FBF8F2]/40 hover:bg-white/10'
                          : 'text-[#FBF8F2]/80 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-4 mt-4">
              <button
                type="button"
                onClick={openProfileModal}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[#FBF8F2]/80 hover:bg-white/10"
              >
                <UserCog className="w-4 h-4 text-[#E8AC3A]" />
                <span>설정</span>
              </button>
              <div className="flex gap-1.5">
                <button type="button" onClick={handleExportBackup} className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs bg-white/10 hover:bg-white/15">
                  <Download className="w-3.5 h-3.5" />
                  <span>백업</span>
                </button>
                <button type="button" onClick={() => restoreFileInputRef.current?.click()} className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs bg-white/10 hover:bg-white/15">
                  <Upload className="w-3.5 h-3.5" />
                  <span>복원</span>
                </button>
              </div>
              <button type="button" onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[#FBF8F2]/65 hover:text-white hover:bg-white/10">
                <LogOut className="w-4 h-4" />
                <span>로그아웃</span>
              </button>
            </div>
          </aside>

          {/* 모바일 하단 탭 바 */}
          <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#172A5A] border-t border-[#E8AC3A]/30 flex overflow-x-auto scrollbar-none px-1 py-1.5 gap-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-lg text-[10px] font-bold shrink-0 ${
                    active ? 'bg-[#E8AC3A] text-[#0C1433]' : t.muted ? 'text-[#FBF8F2]/40' : 'text-[#FBF8F2]/75'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-0.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          {/* 메인 영역 */}
          <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl mx-auto w-full space-y-8">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="p-5 sm:p-6 rounded-2xl bg-[#172A5A] text-[#FBF8F2] border border-[#E8AC3A]/70 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold tracking-[0.2em] text-[#E8AC3A]">오늘의 검도 명언</span>
                    <p className="font-serif-kr text-lg sm:text-xl font-bold text-white">{currentQuote.idiom}</p>
                    <p className="font-serif-kr text-xs sm:text-sm text-[#FBF8F2]/80">{currentQuote.meaning}</p>
                  </div>
                  <button type="button" onClick={handleNextQuote} className="px-3.5 py-2 rounded-xl border border-[#E8AC3A]/50 text-[#E8AC3A] hover:bg-[#E8AC3A]/15 text-xs font-bold flex items-center gap-1.5 shrink-0 self-start sm:self-center transition">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>다른 명언 보기</span>
                  </button>
                </div>

                {isTodayBirthday && (
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#172A5A] text-[#FBF8F2] border-2 border-[#E8AC3A] shadow-lg flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#E8AC3A]/20 border border-[#E8AC3A]/50 flex items-center justify-center shrink-0">
                      <Cake className="w-6 h-6 text-[#E8AC3A]" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold tracking-widest text-[#E8AC3A] uppercase">BIRTHDAY WISHES</p>
                      <p className="font-serif-kr text-base sm:text-lg font-bold text-white mt-0.5">
                        🎉 {currentUser.name} 검우님, 생일을 진심으로 축하합니다! 오늘도 즐겁고 힘찬 수련 되세요.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0C1433]/10 pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="font-serif-kr text-2xl sm:text-3xl font-bold text-[#0C1433]">{currentUser.name}의 검록</h1>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#172A5A] text-[#E8AC3A] text-xs font-bold">{myDojo?.name || currentUser.team}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F5EBD7] text-[#0C1433] text-xs font-bold">{currentUser.rank}</span>
                    </div>
                    <p className="text-xs text-[#0C1433]/65 mt-1">주 자세 {currentUser.stance} · 특기 {currentUser.specialty || '머리 치기'}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={openProfileModal} className="md:hidden px-3 py-2 rounded-xl bg-[#F5EBD7] text-[#0C1433] text-xs font-bold">설정</button>
                    <button type="button" onClick={() => { setActiveTab('records'); setShowRecordModal(true); }} className="px-4 py-2.5 rounded-xl bg-[#172A5A] text-white text-xs font-bold flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-[#E8AC3A]" />
                      <span>전적 기록</span>
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-white border border-[#0C1433]/10 text-xs space-y-1">
                    <p className="font-bold">다음 일정</p>
                    {(() => {
                      const n = (playerData.schedules || []).filter((x) => x.date >= todayStr()).sort((a, b) => a.date.localeCompare(b.date))[0];
                      if (!n) return <p>예정된 일정이 없어요.</p>;
                      const d = Math.round((new Date(n.date) - new Date(todayStr())) / 86400000);
                      const c = getChecklistSummary(n);
                      return <p>{d === 0 ? 'D-DAY' : `D-${d}`} · {n.title} · 준비물 {c.checked}/{c.total}</p>;
                    })()}
                  </div>
                  <div className="p-5 rounded-2xl bg-white border border-[#0C1433]/10 text-xs space-y-1">
                    <p className="font-bold">이번 달 수련 {new Set((playerData.attendance || []).filter((x) => x.date.startsWith(todayStr().slice(0, 7))).map((x) => x.date)).size}일 / 목표
                      <input type="number" min="1" max="31" aria-label="월 목표 일수" className="w-14 mx-1 border rounded px-1" value={playerData.goal ?? 12}
                        onChange={(e) => setPlayerData((v) => ({ ...v, goal: e.target.value }))} />일</p>
                    {[...new Set(allRecords.map((x) => x.date.slice(0, 7)))].slice(0, 3).map((m) => {
                      const g = allRecords.filter((x) => x.date.startsWith(m));
                      return <p key={m}>{m} 승률 {Math.round(g.filter((x) => x.result === 'WIN').length / g.length * 100)}% ({g.length}경기)</p>;
                    })}
                  </div>
                </div>

                <button type="button" className="px-4 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold"
                  onClick={() => saveCard({ ...currentUser, team: myDojo?.name || currentUser.team }, allRecords, new Set((playerData.attendance || []).map((x) => x.date)).size)
                    .then(() => notify('카드 이미지를 내보냈어요.')).catch(() => notify('이미지를 저장하지 못했어요.'))}>
                  프로필 요약 카드 이미지 저장
                </button>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-6 rounded-2xl bg-[#172A5A] text-white shadow-sm">
                    <p className="text-xs text-[#E8AC3A] font-bold">총 전적</p>
                    <p className="font-serif-kr text-3xl font-black mt-2">{stats.wins}승 {stats.losses}패 {stats.draws}무</p>
                    <p className="text-xs text-white/65 mt-1">총 {stats.total}경기</p>
                  </div>
                  <div className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 shadow-sm">
                    <p className="text-xs text-[#0C1433]/60 font-bold">승률</p>
                    <p className="font-serif-kr text-3xl font-black text-[#172A5A] mt-2">{stats.winRate}%</p>
                    <p className="text-xs text-[#0C1433]/60 mt-1">누적 득점 {stats.totalPoints}본</p>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-4">
                    <h2 className="font-serif-kr text-lg font-bold text-[#0C1433]">득점 부위 뱃지 현황</h2>
                    <div className="flex flex-wrap gap-2">
                      {TECHNIQUES.map((t) => (
                        <span key={t} className="px-3.5 py-2 rounded-xl bg-[#F5EBD7] text-[#0C1433] text-xs font-bold">
                          {t} · {stats.techCount[t] || 0}본
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif-kr text-lg font-bold text-[#0C1433]">보유 장비 안내</h2>
                      <button type="button" onClick={() => setActiveTab('gears')} className="text-xs font-bold text-[#172A5A] hover:underline">전체 보기</button>
                    </div>
                    <div className="divide-y divide-[#0C1433]/10">
                      {(playerData.gears || []).slice(0, 4).map((gear) => (
                        <div key={gear.id} className="py-2.5 space-y-0.5">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="font-bold text-[#0C1433] truncate">{gear.name}</span>
                            <span className="px-2 py-0.5 rounded bg-[#F5EBD7] text-[#0C1433] font-bold shrink-0">{gear.status}</span>
                          </div>
                          <p className="text-xs text-[#0C1433]/60">{getGearGuideText(gear.category)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'records' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#0C1433]/10 pb-4">
                  <h1 className="font-serif-kr text-2xl font-bold">전적 기록</h1>
                  <button
                    type="button"
                    onClick={() => { setRecordForm(resetRecordForm()); setShowRecordModal(true); }}
                    className="px-4 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-[#E8AC3A]" />
                    <span>기록 추가</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {allRecords.map((r) => (
                    <div
                      key={r.id}
                      className="p-5 rounded-2xl bg-white border border-[#0C1433]/10 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                    >
                      <div className="space-y-2 w-full">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              r.result === 'WIN'
                                ? 'bg-[#172A5A] text-white'
                                : r.result === 'LOSS'
                                ? 'bg-[#D9362B] text-white'
                                : 'bg-[#F5EBD7] text-[#0C1433]'
                            }`}
                          >
                            {r.result === 'WIN' ? '승' : r.result === 'LOSS' ? '패' : '무'}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#E8AC3A]/25 text-[#172A5A] text-[11px] font-bold">
                            {r.division || '개인전'}
                          </span>
                          <span className="text-xs text-[#0C1433]/60">
                            {r.date} · {r.nature}
                          </span>
                          {(r.tactics || []).map((tag) => (
                            <span key={tag} className="px-2 py-0.5 rounded-md bg-[#F5EBD7] text-[#172A5A] text-[11px] font-bold">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <h3 className="font-serif-kr text-base font-bold">{r.title}</h3>
                        <p className="text-xs text-[#0C1433]/75">
                          상대: <strong>{r.opponentName}</strong> · 득점: {(r.myPoints || []).join(', ') || '없음'} · 실점: {(r.oppPoints || []).join(', ') || '없음'}{r.memo ? ` · ${r.memo}` : ''}
                        </p>

                        {r.division === '단체전' && Array.isArray(r.teamMembers) && (
                          <div className="mt-2 p-3 rounded-xl bg-[#FBF8F2] border border-[#0C1433]/10 space-y-1">
                            <p className="text-[11px] font-bold text-[#172A5A]">단체전 선수별 기록</p>
                            {r.teamMembers.map((tm, idx) => (
                              <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-[11px] border-t border-[#0C1433]/5 pt-1">
                                <span className="font-bold w-10">{tm.pos}</span>
                                <span className="flex-1 min-w-[120px]">
                                  {tm.myName || '-'} ({(tm.myPoints || []).join(',') || '0'}) vs {tm.oppName || '-'} ({(tm.oppPoints || []).join(',') || '0'})
                                </span>
                                <span className={`font-bold ${tm.result === 'WIN' ? 'text-[#172A5A]' : tm.result === 'LOSS' ? 'text-[#D9362B]' : 'text-[#0C1433]/60'}`}>
                                  {tm.result === 'WIN' ? '승' : tm.result === 'LOSS' ? '패' : '무'}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {(r.rivalNote || playerData.rivalNotes?.[r.opponentName]) && (
                          <p className="text-xs text-[#172A5A] bg-[#FBF8F2] px-3 py-2 rounded-xl border border-[#E8AC3A]/40">
                            공략 노트: {r.rivalNote || playerData.rivalNotes?.[r.opponentName]}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        {!r.fromDojo && (
                          <button
                            type="button"
                            className="text-xs underline"
                            onClick={() => {
                              setRecordForm({
                                ...r,
                                teamMembers: r.teamMembers || createEmptyTeamMembers()
                              });
                              setOpponentInputMode('MANUAL');
                              setShowRecordModal(true);
                            }}
                          >
                            수정
                          </button>
                        )}
                        {!r.fromDojo && (
                          <ConfirmButton
                            onConfirm={() => handleDeleteRecord(r.id)}
                            className="p-2 rounded-lg text-[#0C1433]/40 hover:text-[#D9362B]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </ConfirmButton>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-4">
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-[#172A5A]" />
                    <h2 className="font-serif-kr text-lg font-bold">라이벌(상대별) 통산 전적 & 공략 노트</h2>
                  </div>
                  <div className="grid md:grid-cols-2 gap-3">
                    {rivalSummaryList.map((rv) => (
                      <div key={rv.name} className="p-4 rounded-xl bg-[#FBF8F2] border border-[#0C1433]/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-[#0C1433]">{rv.name}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#172A5A] text-[#E8AC3A] text-xs font-bold">
                            {rv.total}전 {rv.wins}승 {rv.losses}패 {rv.draws}무
                          </span>
                        </div>
                        <input
                          type="text"
                          value={playerData.rivalNotes?.[rv.name] || ''}
                          onChange={(e) => handleUpdateRivalNote(rv.name, e.target.value)}
                          placeholder="상대 습관 및 파훼법 메모..."
                          className="w-full px-3 py-2 rounded-lg bg-white border border-[#0C1433]/15 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'admin' && (
              <AdminPanel data={playerData} setData={setPlayerData} notify={notify} />
            )}

            {activeTab === 'reflections' && (
              <div className="space-y-6">
                <div className="border-b border-[#0C1433]/10 pb-4">
                  <h1 className="font-serif-kr text-2xl font-bold">도장 회고록</h1>
                  <p className="text-xs text-[#0C1433]/65 mt-1">오늘의 수련 주제와 사범님 가르침을 남기고 태그로 다시 찾아보세요.</p>
                </div>

                <form onSubmit={handleAddReflection} className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">수련 날짜</label>
                      <input type="date" value={reflectionForm.date} onChange={(e) => setReflectionForm({ ...reflectionForm, date: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F2] border border-[#0C1433]/15 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">직접 태그 추가 (쉼표로 구분)</label>
                      <input type="text" value={reflectionForm.customTag} onChange={(e) => setReflectionForm({ ...reflectionForm, customTag: e.target.value })} placeholder="예: #발놀림, #호구연습" className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F2] border border-[#0C1433]/15 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0C1433]/80 mb-1.5">오늘의 수련 주제 / 태그</label>
                    <div className="flex flex-wrap gap-1.5">
                      {REFLECTION_TAGS.map((tag) => {
                        const active = reflectionForm.selectedTags.includes(tag);
                        return (
                          <button key={tag} type="button" onClick={() => toggleReflectionTag(tag)} className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${active ? 'bg-[#172A5A] text-[#E8AC3A]' : 'bg-[#FBF8F2] text-[#0C1433]/75 border border-[#0C1433]/10'}`}>
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">사범님 가르침 & 핵심 피드백</label>
                    <input type="text" value={reflectionForm.teaching} onChange={(e) => setReflectionForm({ ...reflectionForm, teaching: e.target.value })} placeholder="예: 타격 직후 잔심을 흐트러뜨리지 마세요." className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F2] border border-[#E8AC3A]/60 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#0C1433]/80 mb-1">수련 회고록 본문</label>
                    <textarea rows={3} value={reflectionForm.body} onChange={(e) => setReflectionForm({ ...reflectionForm, body: e.target.value })} placeholder="오늘 잘된 점, 보완할 점, 느낀 점을 자유롭게 적어보세요." className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF8F2] border border-[#0C1433]/15 text-sm" />
                  </div>
                  <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#172A5A] hover:bg-[#0C1433] text-white text-xs font-bold">회고록 남기기</button>
                </form>

                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => setReflectionFilterTag('ALL')} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${reflectionFilterTag === 'ALL' ? 'bg-[#172A5A] text-white' : 'bg-white text-[#0C1433]/70 border border-[#0C1433]/10'}`}>전체</button>
                  {allReflectionTags.map((tag) => (
                    <button key={tag} type="button" onClick={() => setReflectionFilterTag(tag)} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${reflectionFilterTag === tag ? 'bg-[#172A5A] text-white' : 'bg-white text-[#0C1433]/70 border border-[#0C1433]/10'}`}>{tag}</button>
                  ))}
                </div>

                <div className="space-y-4">
                  {filteredReflections.map((ref) => (
                    <article key={ref.id} className="p-6 rounded-2xl bg-[#FFFDF8] border border-[#E8AC3A]/45 space-y-3 shadow-sm">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-[#172A5A]">{ref.date}</span>
                          {(ref.tags || []).map((t) => <span key={t} className="px-2.5 py-0.5 rounded-full bg-[#F5EBD7] text-[#0C1433] text-xs font-bold">{t}</span>)}
                        </div>
                        <ConfirmButton onConfirm={() => handleDeleteReflection(ref.id)} className="p-1 text-[#0C1433]/40 hover:text-[#D9362B]">
                          <Trash2 className="w-4 h-4" />
                        </ConfirmButton>
                      </div>
                      {ref.teaching && <div className="px-4 py-3 rounded-xl bg-[#172A5A] text-[#FBF8F2] border-l-4 border-[#E8AC3A] text-xs sm:text-sm font-medium">사범님 가르침: {ref.teaching}</div>}
                      {ref.body && <p className="text-sm text-[#0C1433]/85 leading-relaxed">{ref.body}</p>}
                    </article>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'play' && <Play me={currentUser} data={playerData} setData={setPlayerData} />}
            {activeTab === 'settings' && <Settings key={currentUser.id + currentUser.rank} user={currentUser} onSave={saveSettings} data={playerData} setData={setPlayerData}
              onExport={handleExportBackup} onRestore={() => restoreFileInputRef.current?.click()} onLogout={handleLogout} />}
            {activeTab === 'scout' && <Scout data={playerData} setData={setPlayerData} records={allRecords} />}

            <div className={activeTab === 'training' ? '' : 'hidden'}>
              <Training data={playerData} setData={setPlayerData} />
            </div>

            <div className={activeTab === 'dojo' ? '' : 'hidden'}>
              <SharedDojo me={currentUser} myRecords={playerData.records || []} onRecords={setDojoRecords} onReqs={setReqs}
                exam={{ target: playerData.kata?.target || '초단', ready: (reqs[playerData.kata?.target || '초단'] || DEFAULT_REQS[playerData.kata?.target || '초단']).every((x) => playerData.kata?.done?.includes(x)) }} swings={(playerData.swings || []).reduce((a, x) => a + x.count, 0)} />
              <ExamCheck data={playerData} setData={setPlayerData} reqs={reqs} />
            </div>

            {activeTab === 'gears' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#0C1433]/10 pb-4">
                  <div>
                    <h1 className="font-serif-kr text-2xl font-bold">장비 관리</h1>
                    <p className="text-xs text-[#0C1433]/65 mt-1">장비별 일반적인 권장 교체 주기를 참고해 주세요.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => openAddGearModal('SHINAI')} className="px-3.5 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold">죽도 등록</button>
                    <button type="button" onClick={() => openAddGearModal('BOGU')} className="px-3.5 py-2 rounded-xl bg-[#F5EBD7] text-[#0C1433] text-xs font-bold">호구 등록</button>
                    <button type="button" onClick={() => openAddGearModal('WEAR')} className="px-3.5 py-2 rounded-xl bg-[#F5EBD7] text-[#0C1433] text-xs font-bold">도복 등록</button>
                  </div>
                </div>
                <div className="flex gap-2">
                  {[{ id: 'ALL', label: '전체' }, { id: 'SHINAI', label: '죽도' }, { id: 'BOGU', label: '호구' }, { id: 'WEAR', label: '도복·하카마' }].map((t) => (
                    <button key={t.id} type="button" onClick={() => setGearCategoryTab(t.id)} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${gearCategoryTab === t.id ? 'bg-[#172A5A] text-white' : 'bg-white text-[#0C1433]/70 border border-[#0C1433]/10'}`}>{t.label}</button>
                  ))}
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {filteredGears.map((gear) => (
                    <div key={gear.id} className="p-5 rounded-2xl bg-white border border-[#0C1433]/10 flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded bg-[#F5EBD7] text-[#0C1433] text-xs font-bold">{gear.status}</span>
                            <span className="text-xs text-[#0C1433]/55">{gear.purchaseDate}</span>
                          </div>
                          <ConfirmButton onConfirm={() => handleDeleteGear(gear.id)} className="p-1 text-[#0C1433]/40 hover:text-[#D9362B]"><Trash2 className="w-4 h-4" /></ConfirmButton>
                        </div>
                        <h3 className="font-serif-kr text-base font-bold text-[#0C1433]">{gear.name}</h3>
                        <p className="text-xs text-[#0C1433]/65">
                          {gear.category === 'SHINAI' && `${gear.material} · ${gear.size}호 · ${gear.weight}g`}
                          {gear.category === 'BOGU' && `${gear.part || '세트'} · ${gear.spec || ''}`}
                          {gear.category === 'WEAR' && `${gear.wearType || '상의'} · ${gear.fabric || ''} · ${gear.color || ''}`}
                        </p>
                      </div>
                      <p className="pt-2.5 border-t border-[#0C1433]/10 text-xs text-[#0C1433]/65">
                        {getGearGuideText(gear.category)} · 구매 후 {Math.max(0, Math.floor((Date.now() - new Date(gear.purchaseDate)) / 2629800000))}개월
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'schedule' && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-6">
                  <div className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif-kr text-lg font-bold">승단 심사 기록</h2>
                      <button type="button" onClick={() => setShowPromoModal(true)} className="px-3 py-1.5 rounded-xl bg-[#172A5A] text-white text-xs font-bold">승단 추가</button>
                    </div>
                    <div className="space-y-2.5">
                      {(playerData.promotions || []).map((p) => (
                        <div key={p.id} className="p-3.5 rounded-xl bg-[#FBF8F2] flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-[#0C1433]">{p.targetRank} · {p.passed ? '합격' : '불합격'}</p>
                            <p className="text-xs text-[#0C1433]/65">{p.date} · {p.location}</p>
                          </div>
                          <ConfirmButton onConfirm={() => handleDeletePromotion(p.id)} className="p-1 text-[#0C1433]/40 hover:text-[#D9362B]"><Trash2 className="w-4 h-4" /></ConfirmButton>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif-kr text-lg font-bold">{monthYear}년 {monthIdx + 1}월 일정</h2>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => setCalDate(new Date(monthYear, monthIdx - 1, 1))} className="p-1.5 rounded-lg bg-[#F5EBD7]"><ChevronLeft className="w-4 h-4" /></button>
                        <button type="button" onClick={() => setCalDate(new Date(monthYear, monthIdx + 1, 1))} className="p-1.5 rounded-lg bg-[#F5EBD7]"><ChevronRight className="w-4 h-4" /></button>
                        <button type="button" onClick={() => setShowScheduleModal(true)} className="ml-1 px-3 py-1.5 rounded-xl bg-[#172A5A] text-white text-xs font-bold">일정 추가</button>
                      </div>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center text-xs">
                      {['일', '월', '화', '수', '목', '금', '토'].map((d) => <div key={d} className="py-1 font-bold text-[#0C1433]/55">{d}</div>)}
                      {Array.from({ length: firstWeekday }).map((_, i) => <div key={`e-${i}`} />)}
                      {Array.from({ length: daysInMonth }).map((_, i) => {
                        const day = i + 1;
                        const dateStr = `${monthYear}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const matched = (playerData.schedules || []).find((s) => s.date === dateStr);
                        return (
                          <button key={dateStr} type="button" onClick={() => matched && setSelectedScheduleId(matched.id)} className={`h-12 rounded-xl border text-xs flex flex-col items-center justify-center ${matched ? 'bg-[#172A5A] text-white border-[#E8AC3A] font-bold' : 'bg-[#FBF8F2]/60 text-[#0C1433]/75 border-transparent'}`}>
                            <span>{day}</span>
                            {matched && <span className="w-1.5 h-1.5 rounded-full bg-[#E8AC3A] mt-0.5" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-3">
                    <h2 className="font-serif-kr text-lg font-bold">수련 출석</h2>
                    <p className="text-xs">이번 주 {attendanceStats.weekCount}회 · {attendanceStats.weekHours}시간</p>
                    <form onSubmit={handleAddAttendance} className="grid grid-cols-2 gap-2">
                      <input type="date" value={attForm.date} onChange={(e) => setAttForm({ ...attForm, date: e.target.value })} className={FIELD} />
                      <input type="number" min="0.5" step="0.5" aria-label="수련 시간" value={attForm.hours} onChange={(e) => setAttForm({ ...attForm, hours: e.target.value })} className={FIELD} />
                      <input value={attForm.memo} placeholder="메모" onChange={(e) => setAttForm({ ...attForm, memo: e.target.value })} className={FIELD} />
                      <button type="submit" className="rounded-xl bg-[#172A5A] text-white text-xs font-bold">출석 저장</button>
                    </form>
                    {(playerData.attendance || []).map((a) => (
                      <div key={a.id} className="flex justify-between text-xs">
                        <span>{a.date} · {a.hours}시간 {a.memo}</span>
                        <button type="button" onClick={() => handleDeleteAttendance(a.id)}>삭제</button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#0C1433]/10 space-y-4 h-fit">
                  <div className="flex items-center gap-2"><PackageCheck className="w-5 h-5 text-[#172A5A]" /><h2 className="font-serif-kr text-lg font-bold">준비물 패킹</h2></div>
                  {activeSchedule ? (
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-bold text-[#0C1433]/60">{activeSchedule.date} · {activeSchedule.category}</p>
                        <p className="font-bold text-base text-[#0C1433]">{activeSchedule.title}</p>
                        <p className="text-xs text-[#0C1433]/60 flex items-center gap-1 mt-0.5"><MapPin className="w-3.5 h-3.5" />{activeSchedule.location}</p>
                      </div>
                      <div className="space-y-1.5">
                        {normalizeScheduleChecklist(activeSchedule).map((item) => (
                          <button key={item.id} type="button" onClick={() => handleToggleChecklistItem(activeSchedule.id, item.id)} className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FBF8F2] text-left text-xs font-medium">
                            {item.checked ? <CheckSquare className="w-4 h-4 text-[#172A5A] shrink-0" /> : <Square className="w-4 h-4 text-[#0C1433]/40 shrink-0" />}
                            <span className={item.checked ? 'line-through text-[#0C1433]/50' : ''}>{item.label}</span>
                          </button>
                        ))}
                      </div>
                      <form onSubmit={handleAddChecklistItem} className="flex gap-2">
                        <input type="text" value={newPackingItemText} onChange={(e) => setNewPackingItemText(e.target.value)} placeholder="준비물 추가" className="flex-1 px-3 py-2 rounded-xl bg-[#FBF8F2] border border-[#0C1433]/15 text-xs" />
                        <button type="submit" className="px-3.5 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold">추가</button>
                      </form>
                    </div>
                  ) : <p className="text-xs text-[#0C1433]/60">선택된 일정이 없습니다.</p>}
                </div>
              </div>
            )}
          </main>

          {/* 내 정보 수정 모달 */}
          {showProfileModal && editProfileForm && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="bg-[#FBF8F2] rounded-2xl max-w-md w-full p-6 space-y-4 border border-[#0C1433]/15">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-kr text-lg font-bold">내 정보 수정</h3>
                  <button type="button" onClick={() => setShowProfileModal(false)} className="p-1"><X className="w-4 h-4" /></button>
                </div>
                <form onSubmit={handleSaveProfile} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">이름</label>
                      <input type="text" value={editProfileForm.name} onChange={(e) => setEditProfileForm({ ...editProfileForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#0C1433]/15 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">단급</label>
                      <select value={editProfileForm.rank} onChange={(e) => setEditProfileForm({ ...editProfileForm, rank: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#0C1433]/15 text-sm">
                        {RANKS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">생년월일</label>
                      <input type="date" value={editProfileForm.birthDate || ''} onChange={(e) => setEditProfileForm({ ...editProfileForm, birthDate: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#0C1433]/15 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">나이 (자동 계산)</label>
                      <div className="w-full px-3 py-2 rounded-xl bg-[#F5EBD7] text-xs font-bold text-[#172A5A] flex items-center h-[38px]">
                        {editAgeInfo.internationalAge !== null ? `만 ${editAgeInfo.internationalAge}세 (한국 ${editAgeInfo.koreanAge}세)` : '미입력'}
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">소속 도장</label>
                    <input type="text" value={editProfileForm.team || ''} onChange={(e) => setEditProfileForm({ ...editProfileForm, team: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border border-[#0C1433]/15 text-sm" />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowProfileModal(false)} className="px-4 py-2 rounded-xl bg-[#F5EBD7] text-xs font-bold">취소</button>
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold">저장</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* 전적 추가 모달 (개인전 / 단체전 지원) */}
          {showRecordModal && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="bg-[#FBF8F2] rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-kr text-lg font-bold">{recordForm.id ? '전적 수정' : '새 전적 기록'}</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRecordModal(false);
                      if (recordForm.id) setRecordForm(resetRecordForm());
                    }}
                    className="p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleSaveRecord} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F5EBD7]">
                    {['개인전', '단체전'].map((div) => (
                      <button
                        key={div}
                        type="button"
                        onClick={() => setRecordForm({ ...recordForm, division: div })}
                        className={`py-2 rounded-lg text-xs font-bold transition ${
                          recordForm.division === div ? 'bg-[#172A5A] text-white' : 'text-[#0C1433]/70'
                        }`}
                      >
                        {div}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    required
                    value={recordForm.title}
                    onChange={(e) => setRecordForm({ ...recordForm, title: e.target.value })}
                    placeholder="대회 또는 평가전 이름"
                    className={FIELD}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="date" value={recordForm.date} onChange={(e) => setRecordForm({ ...recordForm, date: e.target.value })} className={FIELD} />
                    <select value={recordForm.result} onChange={(e) => setRecordForm({ ...recordForm, result: e.target.value })} className={FIELD}>
                      <option value="WIN">승리</option>
                      <option value="LOSS">패배</option>
                      <option value="DRAW">무승부</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-[#0C1433]">
                        {recordForm.division === '단체전' ? '상대 팀명' : '상대 선택'}
                      </label>
                      {recordForm.division !== '단체전' && (
                        <div className="flex gap-1 text-[11px]">
                          <button type="button" onClick={() => setOpponentInputMode('ROSTER')} className={`px-2 py-0.5 rounded ${opponentInputMode === 'ROSTER' ? 'bg-[#172A5A] text-white' : 'bg-[#F5EBD7]'}`}>도장 관원</button>
                          <button type="button" onClick={() => setOpponentInputMode('MANUAL')} className={`px-2 py-0.5 rounded ${opponentInputMode === 'MANUAL' ? 'bg-[#172A5A] text-white' : 'bg-[#F5EBD7]'}`}>직접 입력</button>
                        </div>
                      )}
                    </div>
                    {recordForm.division !== '단체전' && opponentInputMode === 'ROSTER' && dojoRosterNames.length > 0 ? (
                      <select
                        value={recordForm.opponentName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRecordForm({ ...recordForm, opponentName: val, rivalNote: playerData.rivalNotes?.[val] || recordForm.rivalNote });
                        }}
                        className={FIELD}
                      >
                        <option value="">상대를 골라주세요</option>
                        {dojoRosterNames.map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={recordForm.opponentName}
                        onChange={(e) => setRecordForm({ ...recordForm, opponentName: e.target.value })}
                        placeholder={recordForm.division === '단체전' ? '상대 팀 이름 입력' : '상대 이름 직접 입력'}
                        className={FIELD}
                      />
                    )}
                    {rivalHeadToHead && recordForm.division !== '단체전' && (
                      <p className="text-xs font-bold text-[#172A5A]">
                        통산 전적: {rivalHeadToHead.total}전 {rivalHeadToHead.wins}승 {rivalHeadToHead.losses}패 {rivalHeadToHead.draws}무
                      </p>
                    )}
                  </div>

                  {recordForm.division === '단체전' && (
                    <div className="space-y-2 p-3 rounded-xl bg-white border border-[#0C1433]/15">
                      <p className="text-xs font-bold text-[#172A5A]">단체전 선수별 기록 (선봉~주장)</p>
                      {(recordForm.teamMembers || createEmptyTeamMembers()).map((tm, idx) => (
                        <div key={tm.pos} className="p-2.5 rounded-lg bg-[#FBF8F2] space-y-2 border border-[#0C1433]/10">
                          <div className="grid grid-cols-12 gap-1.5 items-center">
                            <span className="col-span-2 text-xs font-bold text-[#172A5A]">{tm.pos}</span>
                            <input
                              type="text"
                              placeholder="우리 선수"
                              value={tm.myName}
                              onChange={(e) => updateTeamMember(idx, { myName: e.target.value })}
                              className="col-span-4 px-2 py-1 rounded bg-white border border-[#0C1433]/15 text-xs"
                            />
                            <input
                              type="text"
                              placeholder="상대 선수"
                              value={tm.oppName}
                              onChange={(e) => updateTeamMember(idx, { oppName: e.target.value })}
                              className="col-span-4 px-2 py-1 rounded bg-white border border-[#0C1433]/15 text-xs"
                            />
                            <select
                              value={tm.result}
                              onChange={(e) => updateTeamMember(idx, { result: e.target.value })}
                              className="col-span-2 px-1 py-1 rounded bg-white border border-[#0C1433]/15 text-xs font-bold"
                            >
                              <option value="WIN">승</option>
                              <option value="DRAW">무</option>
                              <option value="LOSS">패</option>
                            </select>
                          </div>
                          <div className="flex flex-wrap gap-1 items-center text-[10px]">
                            <span className="font-bold text-[#172A5A] mr-1">득점:</span>
                            {TECHNIQUES.map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => toggleTeamMemberTech(idx, 'myPoints', t)}
                                className={`px-1.5 py-0.5 rounded font-bold ${
                                  (tm.myPoints || []).includes(t) ? 'bg-[#172A5A] text-white' : 'bg-white border border-[#0C1433]/15'
                                }`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-1 items-center text-[10px]">
                            <span className="font-bold text-[#D9362B] mr-1">실점:</span>
                            {TECHNIQUES.map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() => toggleTeamMemberTech(idx, 'oppPoints', t)}
                                className={`px-1.5 py-0.5 rounded font-bold ${
                                  (tm.oppPoints || []).includes(t) ? 'bg-[#D9362B] text-white' : 'bg-white border border-[#0C1433]/15'
                                }`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#0C1433]">내 득점 부위</label>
                    <div className="flex flex-wrap gap-1.5">
                      {TECHNIQUES.map((t) => {
                        const active = recordForm.myPoints.includes(t);
                        return (
                          <button key={t} type="button" onClick={() => toggleRecordTech('myPoints', t)} className={`px-3 py-1 rounded-lg text-xs font-bold ${active ? 'bg-[#172A5A] text-white' : 'bg-white text-[#0C1433]/70 border border-[#0C1433]/15'}`}>{t}</button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#0C1433]">세부 전술 태그</label>
                    <div className="flex flex-wrap gap-1.5">
                      {TACTIC_TAGS.map((tag) => {
                        const active = recordForm.tactics.includes(tag);
                        return (
                          <button key={tag} type="button" onClick={() => toggleRecordTactic(tag)} className={`px-2.5 py-1 rounded-lg text-xs font-bold ${active ? 'bg-[#E8AC3A] text-[#0C1433]' : 'bg-white text-[#0C1433]/70 border border-[#0C1433]/15'}`}>{tag}</button>
                        );
                      })}
                    </div>
                  </div>

                  <input type="text" value={recordForm.rivalNote} onChange={(e) => setRecordForm({ ...recordForm, rivalNote: e.target.value })} placeholder="상대 습관 & 공략 노트 (누적 저장)" className={FIELD} />
                  <select value={recordForm.nature} onChange={(e) => setRecordForm({ ...recordForm, nature: e.target.value })} className={FIELD}>
                    {RECORD_NATURES.map((n) => <option key={n}>{n}</option>)}
                  </select>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold">내 실점 부위</span>
                    {TECHNIQUES.map((t) => (
                      <button key={t} type="button" onClick={() => toggleRecordTech('oppPoints', t)} className={`px-3 py-1 rounded-lg text-xs font-bold ${recordForm.oppPoints.includes(t) ? 'bg-[#D9362B] text-white' : 'bg-white border border-[#0C1433]/15'}`}>{t}</button>
                    ))}
                  </div>
                  <input value={recordForm.memo} onChange={(e) => setRecordForm({ ...recordForm, memo: e.target.value })} placeholder="경기 메모" className={FIELD} />
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => { setShowRecordModal(false); if (recordForm.id) setRecordForm(resetRecordForm()); }} className="px-4 py-2 rounded-xl bg-[#F5EBD7] text-xs font-bold">취소</button>
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold">저장</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* 장비 추가 모달 */}
          {showGearModal && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="bg-[#FBF8F2] rounded-2xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-kr text-lg font-bold">장비 등록</h3>
                  <button type="button" onClick={() => setShowGearModal(false)} className="p-1"><X className="w-4 h-4" /></button>
                </div>
                <form onSubmit={handleAddGear} className="space-y-3">
                  <input type="text" required value={gearForm.name} onChange={(e) => setGearForm({ ...gearForm, name: e.target.value })} placeholder="장비 이름" className={FIELD} />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="date" value={gearForm.purchaseDate} onChange={(e) => setGearForm({ ...gearForm, purchaseDate: e.target.value })} className={FIELD} />
                    <input type="text" value={gearForm.status} onChange={(e) => setGearForm({ ...gearForm, status: e.target.value })} placeholder="상태 (예: 시합용)" className={FIELD} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[...(newGearCategory === 'SHINAI' ? [['material', '재질'], ['size', '크기(호)'], ['weight', '무게(g)']]
                      : newGearCategory === 'BOGU' ? [['part', '부위'], ['spec', '사양'], ['repairMemo', '수선 메모']]
                      : [['wearType', '종류'], ['fabric', '원단'], ['size', '크기'], ['color', '색상']]), ['price', '가격(원)']].map(([key, label]) => (
                      <label key={key} className="text-xs font-bold">{label}
                        <input type={key === 'price' || key === 'weight' ? 'number' : 'text'} value={gearForm[key]} onChange={(e) => setGearForm({ ...gearForm, [key]: e.target.value })} className={FIELD} />
                      </label>
                    ))}
                  </div>
                  <p className="px-3.5 py-2.5 rounded-xl bg-[#F5EBD7] text-xs text-[#0C1433]/75">{getGearGuideText(newGearCategory)}</p>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowGearModal(false)} className="px-4 py-2 rounded-xl bg-[#F5EBD7] text-xs font-bold">취소</button>
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold">등록</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* 승단 추가 모달 */}
          {showPromoModal && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="bg-[#FBF8F2] rounded-2xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-kr text-lg font-bold">승단 기록 추가</h3>
                  <button type="button" onClick={() => setShowPromoModal(false)} className="p-1"><X className="w-4 h-4" /></button>
                </div>
                <form onSubmit={handleAddPromotion} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <select value={promoForm.targetRank} onChange={(e) => setPromoForm({ ...promoForm, targetRank: e.target.value })} className={FIELD}>
                      {RANKS.filter((r) => r !== '무급').map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <input type="date" value={promoForm.date} onChange={(e) => setPromoForm({ ...promoForm, date: e.target.value })} className={FIELD} />
                  </div>
                  <input type="text" value={promoForm.location} onChange={(e) => setPromoForm({ ...promoForm, location: e.target.value })} placeholder="심사 장소" className={FIELD} />
                  <select value={promoForm.passed ? 'Y' : 'N'} onChange={(e) => setPromoForm({ ...promoForm, passed: e.target.value === 'Y' })} className={FIELD}>
                    <option value="Y">합격</option>
                    <option value="N">불합격</option>
                  </select>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowPromoModal(false)} className="px-4 py-2 rounded-xl bg-[#F5EBD7] text-xs font-bold">취소</button>
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold">저장</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* 일정 추가 모달 */}
          {showScheduleModal && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="bg-[#FBF8F2] rounded-2xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-kr text-lg font-bold">일정 추가</h3>
                  <button type="button" onClick={() => setShowScheduleModal(false)} className="p-1"><X className="w-4 h-4" /></button>
                </div>
                <form onSubmit={handleAddSchedule} className="space-y-3">
                  <input type="text" required value={scheduleForm.title} onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })} placeholder="일정 제목" className={FIELD} />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="date" value={scheduleForm.date} onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })} className={FIELD} />
                    <select value={scheduleForm.category} onChange={(e) => setScheduleForm({ ...scheduleForm, category: e.target.value })} className={FIELD}>
                      {Object.keys(SCHEDULE_PACKING_TEMPLATES).map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <input type="text" value={scheduleForm.location} onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })} placeholder="장소" className={FIELD} />
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowScheduleModal(false)} className="px-4 py-2 rounded-xl bg-[#F5EBD7] text-xs font-bold">취소</button>
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[#172A5A] text-white text-xs font-bold">저장</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      );
    }

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(<App />);
}
