const { useState, useEffect, useMemo, useRef } = React;

// ============================================================================
// Lucide UMD 전역 객체를 안전하게 감싸는 아이콘 래퍼 컴포넌트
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

  return <span ref={ref} className="inline-flex items-center justify-center" />;
};

const Swords = (p) => <LucideIcon name="Swords" {...p} />;
const Shield = (p) => <LucideIcon name="Shield" {...p} />;
const Trophy = (p) => <LucideIcon name="Trophy" {...p} />;
const CalendarIcon = (p) => <LucideIcon name="Calendar" {...p} />;
const Award = (p) => <LucideIcon name="Award" {...p} />;
const User = (p) => <LucideIcon name="User" {...p} />;
const UserCog = (p) => <LucideIcon name="UserCog" {...p} />;
const LogOut = (p) => <LucideIcon name="LogOut" {...p} />;
const LogIn = (p) => <LucideIcon name="LogIn" {...p} />;
const UserPlus = (p) => <LucideIcon name="UserPlus" {...p} />;
const Plus = (p) => <LucideIcon name="Plus" {...p} />;
const Trash2 = (p) => <LucideIcon name="Trash2" {...p} />;
const Edit3 = (p) => <LucideIcon name="Edit3" {...p} />;
const Filter = (p) => <LucideIcon name="Filter" {...p} />;
const Sparkles = (p) => <LucideIcon name="Sparkles" {...p} />;
const AlertCircle = (p) => <LucideIcon name="AlertCircle" {...p} />;
const CheckCircle2 = (p) => <LucideIcon name="CheckCircle2"  {...p} />;
const XCircle = (p) => <LucideIcon name="XCircle" {...p} />;
const ChevronLeft = (p) => <LucideIcon name="ChevronLeft" {...p} />;
const ChevronRight = (p) => <LucideIcon name="ChevronRight" {...p} />;
const Scale = (p) => <LucideIcon name="Scale" {...p} />;
const Coins = (p) => <LucideIcon name="Coins" {...p} />;
const Wrench = (p) => <LucideIcon name="Wrench" {...p} />;
const X = (p) => <LucideIcon name="X" {...p} />;
const Clock = (p) => <LucideIcon name="Clock" {...p} />;
const MapPin = (p) => <LucideIcon name="MapPin" {...p} />;
const Flame = (p) => <LucideIcon name="Flame" {...p} />;
const Zap = (p) => <LucideIcon name="Zap" {...p} />;
const Download = (p) => <LucideIcon name="Download" {...p} />;
const Upload = (p) => <LucideIcon name="Upload" {...p} />;
const Layers = (p) => <LucideIcon name="Layers" {...p} />;
const Users = (p) => <LucideIcon name="Users" {...p} />;
const ChevronDown = (p) => <LucideIcon name="ChevronDown" {...p} />;
const ChevronUp = (p) => <LucideIcon name="ChevronUp" {...p} />;
const PackageCheck = (p) => <LucideIcon name="PackageCheck" {...p} />;
const CheckSquare = (p) => <LucideIcon name="CheckSquare" {...p} />;
const Square = (p) => <LucideIcon name="Square" {...p} />;

// ============================================================================
// 로컬 스토리지 키 상수 및 도메인 상수
// ============================================================================
const USERS_KEY = 'kendo_dojo_users_v2';
const SESSION_KEY = 'kendo_dojo_session_v2';
const DATA_PREFIX = 'kendo_dojo_data_v2_';

const TECHNIQUES = ['머리', '손목', '허리', '찌름', '반칙'];
const RANKS = ['무급', '초단', '2단', '3단', '4단', '5단', '6단', '7단', '8단'];
const RECORD_NATURES = ['공식 대회', '자체 평가전', '교류전·연습경기'];
const PLACEMENT_OPTIONS = ['우승', '준우승', '3위', '8강', '16강', '예선탈락', '해당없음'];

const TEAM_ORDER_LABELS = {
  3: ['선봉', '중견', '대장'],
  5: ['선봉', '차봉', '중견', '부장', '대장'],
  7: ['1위', '2위', '3위', '4위', '5위', '6위', '7위']
};

// 일정 구분별 맞춤형 기본 준비물 패킹 템플릿
const SCHEDULE_PACKING_TEMPLATES = {
  '공식 대회': [
    '호구 세트(면·갑·갑상·호완)',
    '예비 죽도 2자루 이상',
    '면수건(여분)',
    '도복·하카마',
    '명찰·등판(수련)',
    '죽도 수리 키트(선혁·중결혁·고무)',
    '테이핑·보호대·상비약',
    '신분증'
  ],
  '승단 심사': [
    '정남염 도복·하카마(다림질 확인)',
    '호구 세트',
    '규정 무게 준수 죽도(계량 통과용)',
    '목검(대도·소도 - 본국검법/검도의 본용)',
    '단증 사본·수험표·신분증',
    '필기도구'
  ],
  '합동 훈련/전지훈련': [
    '호구 세트',
    '예비 죽도',
    '여벌 도복·하카마(2벌 이상)',
    '세면도구·수건',
    '보충제·이온음료·상비약',
    '세탁망'
  ],
  '장비 점검': [
    '죽도 사포·동백기름(대나무 관리)',
    '새 선혁·중결혁·면끈·갑끈 여분',
    '호구 탈취·건조제'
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

const createTeamOrderSlots = (size = 5, mySlotIndex = 0) => {
  const labels = TEAM_ORDER_LABELS[size] || TEAM_ORDER_LABELS[5];
  return labels.map((label, idx) => ({
    slotIndex: idx,
    position: label,
    ourPlayer: idx === mySlotIndex ? '이도현' : `선수 ${idx + 1}`,
    ourPoints: [],
    oppPlayer: `상대 ${idx + 1}`,
    oppPoints: [],
    result: 'DRAW',
    isRepresentative: false,
    isMySlot: idx === mySlotIndex
  }));
};

// 이번 달 기준 날짜 헬퍼
const getCurrentMonthDate = (day) => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(Math.min(28, Math.max(1, day))).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// ============================================================================
// 기본 샘플 계정 및 현실적인 검도 선수 초기 데이터
// ============================================================================
const GUEST_USER_ID = 'guest_kendo';

const DEFAULT_GUEST_PROFILE = {
  id: GUEST_USER_ID,
  password: '1234',
  name: '이도현',
  age: '26',
  team: '청운검도관 / 경기실업팀',
  teamName: '경기실업검도단',
  dojoMaster: '박성진 관장',
  instructor: '김태영 사범',
  rank: '3단',
  stance: '중단',
  specialty: '퇴격머리 · 빠른 손목',
  height: '178',
  weight: '74'
};

const createInitialPlayerData = () => ({
  records: [
    {
      id: 'rec-series-1',
      mode: 'SERIES',
      nature: '공식 대회',
      title: '제28회 경기도지사기 검도대회',
      startDate: getCurrentMonthDate(5),
      endDate: getCurrentMonthDate(14),
      location: '수원실내체육관',
      placement: '우승',
      shinaiId: 'g-shinai-1',
      memo: '개인전 및 단체전 전승으로 종합 우승 달성.',
      bouts: [
        {
          id: 'b-1',
          date: getCurrentMonthDate(5),
          roundLabel: '개인전 결승',
          division: '개인전',
          opponentName: '박진우 (4단)',
          opponentTeam: '수원시청',
          opponentStance: '중단',
          result: 'WIN',
          myPoints: ['손목', '머리'],
          oppPoints: ['머리'],
          shinaiId: 'g-shinai-1',
          memo: '초반 빠른 손목 선취 후 연장 직전 퇴격머리 적중!'
        },
        {
          id: 'b-2',
          date: getCurrentMonthDate(11),
          roundLabel: '단체전 8강 (5인조)',
          division: '단체전',
          teamSize: 5,
          opponentName: '인천검도회',
          opponentTeam: '인천검도회',
          opponentStance: '중단',
          mySlotIndex: 4,
          teamOrder: [
            { slotIndex: 0, position: '선봉', ourPlayer: '한지훈', ourPoints: ['머리'], oppPlayer: '이준호', oppPoints: [], result: 'WIN', isRepresentative: false, isMySlot: false },
            { slotIndex: 1, position: '차봉', ourPlayer: '강민규', ourPoints: [], oppPlayer: '송재원', oppPoints: ['손목'], result: 'LOSS', isRepresentative: false, isMySlot: false },
            { slotIndex: 2, position: '중견', ourPlayer: '윤서준', ourPoints: ['허리'], oppPlayer: '조현수', oppPoints: ['허리'], result: 'DRAW', isRepresentative: false, isMySlot: false },
            { slotIndex: 3, position: '부장', ourPlayer: '서동현', ourPoints: ['머리'], oppPlayer: '배진호', oppPoints: [], result: 'WIN', isRepresentative: false, isMySlot: false },
            { slotIndex: 4, position: '대장', ourPlayer: '이도현', ourPoints: ['손목', '머리'], oppPlayer: '최민석', oppPoints: ['허리'], result: 'WIN', isRepresentative: true, isMySlot: true }
          ],
          shinaiId: 'g-shinai-1',
          memo: '대장전 대표전까지 이어진 접전 끝에 역전승.'
        }
      ]
    },
    {
      id: 'rec-single-1',
      mode: 'SINGLE',
      nature: '자체 평가전',
      title: '청운검도관 월례 승급·실전 평가전 (3인조)',
      date: getCurrentMonthDate(14),
      location: '청운검도관 본관',
      division: '단체전',
      teamSize: 3,
      opponentName: '청운 B팀',
      opponentTeam: '청운검도관',
      opponentStance: '중단',
      mySlotIndex: 2,
      teamOrder: [
        { slotIndex: 0, position: '선봉', ourPlayer: '김다온', ourPoints: ['머리'], oppPlayer: '박예준', oppPoints: ['머리'], result: 'DRAW', isRepresentative: false, isMySlot: false },
        { slotIndex: 1, position: '중견', ourPlayer: '정우진', ourPoints: [], oppPlayer: '노시우', oppPoints: ['손목'], result: 'LOSS', isRepresentative: false, isMySlot: false },
        { slotIndex: 2, position: '대장', ourPlayer: '이도현', ourPoints: ['머리', '찌름'], oppPlayer: '정성훈', oppPoints: [], result: 'WIN', isRepresentative: false, isMySlot: true }
      ],
      shinaiId: 'g-shinai-2',
      memo: '이도류 소도 견제 후 한손 찌름 성공.'
    },
    {
      id: 'rec-single-2',
      mode: 'SINGLE',
      nature: '교류전·연습경기',
      title: '영남·수도권 실업 교류전 (7인조)',
      date: getCurrentMonthDate(16),
      location: '대전검도회관',
      division: '단체전',
      teamSize: 7,
      opponentName: '부산시청 선발',
      opponentTeam: '부산시청',
      opponentStance: '상단',
      mySlotIndex: 3,
      teamOrder: [
        { slotIndex: 0, position: '1위', ourPlayer: '한지훈', ourPoints: ['머리'], oppPlayer: '구본혁', oppPoints: [], result: 'WIN', isRepresentative: false, isMySlot: false },
        { slotIndex: 1, position: '2위', ourPlayer: '강민규', ourPoints: ['손목'], oppPlayer: '문태영', oppPoints: [], result: 'WIN', isRepresentative: false, isMySlot: false },
        { slotIndex: 2, position: '3위', ourPlayer: '윤서준', ourPoints: [], oppPlayer: '신도윤', oppPoints: ['머리'], result: 'LOSS', isRepresentative: false, isMySlot: false },
        { slotIndex: 3, position: '4위', ourPlayer: '이도현', ourPoints: [], oppPlayer: '오상민', oppPoints: ['허리'], result: 'LOSS', isRepresentative: false, isMySlot: true },
        { slotIndex: 4, position: '5위', ourPlayer: '서동현', ourPoints: ['머리'], oppPlayer: '임재민', oppPoints: [], result: 'WIN', isRepresentative: false, isMySlot: false },
        { slotIndex: 5, position: '6위', ourPlayer: '김다온', ourPoints: [], oppPlayer: '전승우', oppPoints: [], result: 'DRAW', isRepresentative: false, isMySlot: false },
        { slotIndex: 6, position: '7위', ourPlayer: '정우진', ourPoints: ['손목'], oppPlayer: '황지호', oppPoints: ['머리'], result: 'DRAW', isRepresentative: false, isMySlot: false }
      ],
      shinaiId: 'g-shinai-1',
      memo: '7인조 교류전 팀 승리. 상단 상대 허리 방어 집중 보완.'
    }
  ],
  gears: [
    {
      id: 'g-shinai-1',
      category: 'SHINAI',
      name: '고토(古刀)형 특선 진죽 죽도',
      material: '진죽',
      size: '39',
      shape: '고검형',
      weight: 518,
      purchaseDate: '2026-11-01',
      price: 85000,
      status: '사용 중'
    },
    {
      id: 'g-shinai-2',
      category: 'SHINAI',
      name: '실전형 밸런스 계죽 죽도',
      material: '계죽',
      size: '39',
      shape: '실전형',
      weight: 512,
      purchaseDate: '2026-09-12',
      price: 42000,
      status: '예비용'
    },
    {
      id: 'g-bogu-1',
      category: 'BOGU',
      part: '세트',
      name: '수제 1.5푼 일본산 지자시 호구 세트',
      spec: '1.5푼 / 사슴가죽 · 티탄면금',
      purchaseDate: '2025-05-20',
      price: 1450000,
      status: '주력 사용',
      repairMemo: '호완 손바닥 가죽 보수 및 면끈 신품 교체 완료 (2026.10)'
    },
    {
      id: 'g-bogu-2',
      category: 'BOGU',
      part: '호완',
      name: '실전 경량 미싱 호완 (6mm)',
      spec: '6mm / 오리자시 내피',
      purchaseDate: '2026-03-14',
      price: 180000,
      status: '연습용',
      repairMemo: '엄지 부위 실밥 보강 예정'
    },
    {
      id: 'g-wear-1',
      category: 'WEAR',
      wearType: '상의',
      name: '이중직 정남염 수제 검도복',
      fabric: '정남염',
      size: '4호',
      color: '진남색 (인디고)',
      purchaseDate: '2026-04-02',
      price: 165000,
      status: '시합용'
    },
    {
      id: 'g-wear-2',
      category: 'WEAR',
      wearType: '하의',
      name: '고급 테트론 주름고정 하카마',
      fabric: '테트론',
      size: '27호',
      color: '흑남색',
      purchaseDate: '2026-02-18',
      price: 95000,
      status: '연습용'
    }
  ],
  promotions: [
    {
      id: 'p-1',
      targetRank: '초단',
      date: '2022-05-14',
      location: '경기도검도회 수련원',
      passed: true,
      opponent: '김민수 (초단 응시)',
      memo: '기본기(큰머리·빠른머리) 기세 합격. 검도의 본 1~3본 자세 안정적.'
    },
    {
      id: 'p-2',
      targetRank: '2단',
      date: '2023-11-18',
      location: '경기도검도회 수련원',
      passed: true,
      opponent: '오세훈 (2단 응시)',
      memo: '실기 1차전 손목·머리 2본승. 검도의 본 1~5본 감점 없이 통과.'
    },
    {
      id: 'p-3',
      targetRank: '3단',
      date: '2025-11-08',
      location: '대한검도회 중앙연수원',
      passed: true,
      opponent: '장현우 (3단 응시)',
      memo: '실기 대련에서 중심 선점 및 퇴격머리 적중. 본국검법 1~4수 절도 우수 평가.'
    }
  ],
  schedules: [
    {
      id: 's-1',
      date: getCurrentMonthDate(18),
      category: '합동 훈련/전지훈련',
      title: '경기도 실업팀 야간 합동연무',
      location: '수원종합운동장 검도장',
      memo: '시합용 39호 진죽 죽도 지참, 상단 선수 집중 대련',
      checklist: createPackingChecklist('합동 훈련/전지훈련', 4)
    },
    {
      id: 's-2',
      date: getCurrentMonthDate(24),
      category: '장비 점검',
      title: '대회 대비 죽도 사포질 및 중혁 교체',
      location: '청운검도관',
      memo: '시합용 1호기 동백기름 도포 및 호완 가죽 상태 최종 확인',
      checklist: createPackingChecklist('장비 점검', 3)
    },
    {
      id: 's-3',
      date: getCurrentMonthDate(28),
      category: '공식 대회',
      title: '회장기 전국실업검도대회 (개인/단체)',
      location: '충북 음성체육관',
      memo: '계체 및 죽도 계량 08:30 시작. 신분증 및 단증 사본 지참',
      checklist: createPackingChecklist('공식 대회', 5)
    }
  ]
});

// ============================================================================
// 정교한 미니 2D 게임 스타일 SVG 장비 일러스트 아이콘 컴포넌트
// ============================================================================
const RpgGearSvgIcon = ({ category, subType }) => {
  if (category === 'SHINAI') {
    return (
      <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
        <defs>
          <linearGradient id="shinaiBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="bambooBlade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="58" height="58" rx="14" fill="url(#shinaiBg)" stroke="#D97706" strokeWidth="2" />
        <circle cx="34" cy="30" r="18" fill="#F59E0B" opacity="0.12" />
        <path
          d="M49 11 L53 15 L24 44 L20 40 Z"
          fill="url(#bambooBlade)"
          stroke="#451A03"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1="31" y1="29" x2="35" y2="33" stroke="#92400E" strokeWidth="1.4" />
        <line x1="41" y1="19" x2="45" y2="23" stroke="#92400E" strokeWidth="1.4" />
        <path d="M49 11 L53 15 L55 12 L52 9 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="1.5" />
        <path d="M36 24 L40 28" stroke="#FFFBEB" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M36 24 L40 28" stroke="#78350F" strokeWidth="1.2" strokeLinecap="round" />
        <ellipse
          cx="22"
          cy="42"
          rx="7"
          ry="3"
          transform="rotate(-45 22 42)"
          fill="#92400E"
          stroke="#FDE68A"
          strokeWidth="1.5"
        />
        <path
          d="M19 41 L23 45 L13 55 L9 51 Z"
          fill="#F8FAFC"
          stroke="#334155"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1="15" y1="45" x2="19" y2="49" stroke="#CBD5E1" strokeWidth="1.2" />
      </svg>
    );
  }

  if (category === 'BOGU') {
    if (subType === '면') {
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
          <rect x="3" y="3" width="58" height="58" rx="14" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
          <path d="M20 22 L11 47 L23 46 L25 33 Z" fill="#1D4ED8" stroke="#0B132B" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M44 22 L53 47 L41 46 L39 33 Z" fill="#1D4ED8" stroke="#0B132B" strokeWidth="1.8" strokeLinejoin="round" />
          <path
            d="M20 18 C20 10, 44 10, 44 18 L44 37 C44 44, 20 44, 20 37 Z"
            fill="#1E3A8A"
            stroke="#93C5FD"
            strokeWidth="1.8"
          />
          <rect x="23" y="21" width="18" height="15" rx="5" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.8" />
          <line x1="24" y1="26" x2="40" y2="26" stroke="#475569" strokeWidth="1.5" />
          <line x1="24" y1="31" x2="40" y2="31" stroke="#475569" strokeWidth="1.5" />
          <line x1="32" y1="21" x2="32" y2="36" stroke="#DC2626" strokeWidth="2.2" />
        </svg>
      );
    }
    if (subType === '갑') {
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
          <rect x="3" y="3" width="58" height="58" rx="14" fill="#0F172A" stroke="#F43F5E" strokeWidth="2" />
          <path d="M20 14 L32 21 L44 14 L46 27 L18 27 Z" fill="#1E3A8A" stroke="#93C5FD" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M18 27 L46 27 L49 47 C38 52, 26 52, 15 47 Z" fill="#991B1B" stroke="#FCA5A5" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M22 31 L26 31 L25 45 L21 44 Z" fill="#FECDD3" opacity="0.45" />
        </svg>
      );
    }
    if (subType === '갑상') {
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
          <rect x="3" y="3" width="58" height="58" rx="14" fill="#0F172A" stroke="#818CF8" strokeWidth="2" />
          <rect x="14" y="16" width="36" height="7" rx="3" fill="#1E40AF" stroke="#93C5FD" strokeWidth="1.6" />
          <rect x="15" y="25" width="10" height="23" rx="2.5" fill="#1E3A8A" stroke="#93C5FD" strokeWidth="1.6" />
          <rect x="27" y="25" width="10" height="25" rx="2.5" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.6" />
          <rect x="39" y="25" width="10" height="23" rx="2.5" fill="#1E3A8A" stroke="#93C5FD" strokeWidth="1.6" />
          <rect x="29.5" y="29" width="5" height="16" rx="1" fill="#F8FAFC" />
        </svg>
      );
    }
    if (subType === '호완') {
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
          <rect x="3" y="3" width="58" height="58" rx="14" fill="#0F172A" stroke="#34D399" strokeWidth="2" />
          <path d="M22 16 C22 10, 38 10, 38 18 L40 28 L20 28 Z" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.8" />
          <path d="M38 20 C45 20, 46 27, 39 28" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M20 28 L40 28 L42 49 L18 49 Z" fill="#1E3A8A" stroke="#93C5FD" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="21" y1="35" x2="39" y2="35" stroke="#60A5FA" strokeWidth="1.6" />
          <line x1="20" y1="42" x2="40" y2="42" stroke="#60A5FA" strokeWidth="1.6" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
        <rect x="3" y="3" width="58" height="58" rx="14" fill="#0F172A" stroke="#60A5FA" strokeWidth="2" />
        <path
          d="M32 10 L49 17 L46 37 C44 46, 32 53, 32 53 C32 53, 20 46, 18 37 L15 17 Z"
          fill="#1E3A8A"
          stroke="#93C5FD"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="24" y="20" width="16" height="13" rx="4" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.6" />
        <line x1="25" y1="24" x2="39" y2="24" stroke="#475569" strokeWidth="1.4" />
        <line x1="25" y1="29" x2="39" y2="29" stroke="#475569" strokeWidth="1.4" />
        <line x1="32" y1="20" x2="32" y2="33" stroke="#DC2626" strokeWidth="2" />
        <path d="M23 37 L41 37 L39 45 L25 45 Z" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }

  if (subType === '하의') {
    return (
      <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
        <rect x="3" y="3" width="58" height="58" rx="14" fill="#0F172A" stroke="#A78BFA" strokeWidth="2" />
        <rect x="19" y="13" width="26" height="5" rx="2" fill="#312E81" stroke="#C4B5FD" strokeWidth="1.6" />
        <path d="M19 18 L45 18 L51 50 L34 50 L32 34 L30 50 L13 50 Z" fill="#1E1B4B" stroke="#A78BFA" strokeWidth="1.8" strokeLinejoin="round" />
        <line x1="24" y1="19" x2="21" y2="49" stroke="#818CF8" strokeWidth="1.4" />
        <line x1="32" y1="19" x2="32" y2="34" stroke="#818CF8" strokeWidth="1.4" />
        <line x1="40" y1="19" x2="43" y2="49" stroke="#818CF8" strokeWidth="1.4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 drop-shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
      <rect x="3" y="3" width="58" height="58" rx="14" fill="#0F172A" stroke="#818CF8" strokeWidth="2" />
      <path
        d="M22 14 L42 14 L53 25 L47 33 L42 28 L42 50 L22 50 L22 28 L17 33 L11 25 Z"
        fill="#1E3A8A"
        stroke="#93C5FD"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M26 14 L35 28 L29 28 L38 14" fill="none" stroke="#DBEAFE" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="27" cy="36" r="1.2" fill="#93C5FD" />
      <circle cx="32" cy="36" r="1.2" fill="#93C5FD" />
      <circle cx="37" cy="36" r="1.2" fill="#93C5FD" />
      <circle cx="27" cy="42" r="1.2" fill="#93C5FD" />
      <circle cx="32" cy="42" r="1.2" fill="#93C5FD" />
      <circle cx="37" cy="42" r="1.2" fill="#93C5FD" />
    </svg>
  );
};

// ============================================================================
// 메인 애플리케이션 컴포넌트
// ============================================================================
function App() {
  const [users, setUsers] = useState(() => {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const initialUsers = [DEFAULT_GUEST_PROFILE];
      localStorage.setItem(USERS_KEY, JSON.stringify(initialUsers));
      return initialUsers;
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
      console.error('회원 정보 저장 오류:', e);
    }
  }, [users]);

  const [playerData, setPlayerData] = useState(() => createInitialPlayerData());

  useEffect(() => {
    if (!currentUserId) return;
    try {
      localStorage.setItem(SESSION_KEY, currentUserId);
      const saved = localStorage.getItem(DATA_PREFIX + currentUserId);
      if (saved) {
        setPlayerData(JSON.parse(saved));
      } else {
        const fresh = createInitialPlayerData();
        localStorage.setItem(DATA_PREFIX + currentUserId, JSON.stringify(fresh));
        setPlayerData(fresh);
      }
    } catch (e) {
      console.error('선수 데이터 로드 오류:', e);
    }
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId) return;
    try {
      localStorage.setItem(DATA_PREFIX + currentUserId, JSON.stringify(playerData));
    } catch (e) {
      console.error('선수 데이터 저장 오류:', e);
    }
  }, [playerData, currentUserId]);

  // 로그인 / 회원가입 폼 상태
  const [authMode, setAuthMode] = useState('LOGIN');
  const [authError, setAuthError] = useState('');
  const [loginId, setLoginId] = useState('');
  const [loginPw, setLoginPw] = useState('');
  const [regForm, setRegForm] = useState({
    id: '',
    password: '',
    name: '',
    age: '',
    team: '',
    teamName: '',
    dojoMaster: '',
    instructor: '',
    rank: '초단',
    stance: '중단',
    specialty: '',
    height: '',
    weight: ''
  });

  // 내 정보 수정 모달 상태
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState(null);

  // RPG 장비 인벤토리 상태 및 핸들러
  const [gearCategoryTab, setGearCategoryTab] = useState('ALL');
  const [showGearModal, setShowGearModal] = useState(false);
  const [newGearCategory, setNewGearCategory] = useState('SHINAI');
  const [gearForm, setGearForm] = useState({
    name: '',
    material: '진죽',
    size: '39',
    shape: '고검형',
    weight: 515,
    part: '세트',
    spec: '',
    repairMemo: '',
    wearType: '상의',
    fabric: '정남염',
    wearSize: '4호',
    color: '진남색',
    purchaseDate: new Date().toISOString().slice(0, 10),
    price: 85000,
    status: '사용 중'
  });

  const openAddGearModal = (category) => {
    setNewGearCategory(category);
    const defaultStatus =
      category === 'SHINAI'
        ? '사용 중'
        : category === 'BOGU'
        ? '주력 사용'
        : '시합용';
    setGearForm({
      name: '',
      material: '진죽',
      size: '39',
      shape: '고검형',
      weight: 515,
      part: '세트',
      spec: '',
      repairMemo: '',
      wearType: '상의',
      fabric: '정남염',
      wearSize: '4호',
      color: '진남색',
      purchaseDate: new Date().toISOString().slice(0, 10),
      price: category === 'SHINAI' ? 85000 : category === 'BOGU' ? 650000 : 150000,
      status: defaultStatus
    });
    setShowGearModal(true);
  };

  const handleAddGear = (e) => {
    e.preventDefault();
    if (!gearForm.name.trim()) return;
    const base = {
      id: `g-${Date.now()}`,
      category: newGearCategory,
      name: gearForm.name.trim(),
      purchaseDate: gearForm.purchaseDate,
      price: Number(gearForm.price) || 0,
      status: gearForm.status
    };

    let newItem = base;
    if (newGearCategory === 'SHINAI') {
      newItem = {
        ...base,
        material: gearForm.material,
        size: gearForm.size,
        shape: gearForm.shape,
        weight: Number(gearForm.weight) || 515
      };
    } else if (newGearCategory === 'BOGU') {
      newItem = {
        ...base,
        part: gearForm.part,
        spec: gearForm.spec.trim() || '1.5푼',
        repairMemo: gearForm.repairMemo.trim()
      };
    } else {
      newItem = {
        ...base,
        wearType: gearForm.wearType,
        fabric: gearForm.fabric,
        size: gearForm.wearSize.trim() || '4호',
        color: gearForm.color.trim() || '진남색'
      };
    }

    setPlayerData((prev) => ({
      ...prev,
      gears: [newItem, ...prev.gears]
    }));
    setShowGearModal(false);
  };

  const cycleGearStatus = (gear) => {
    const cycles = {
      SHINAI: ['사용 중', '예비용', '수리 대기', '파손'],
      BOGU: ['주력 사용', '연습용', '수선 중', '보관'],
      WEAR: ['시합용', '연습용', '폐기']
    };
    const list = cycles[gear.category] || ['사용 중'];
    const nextStatus = list[(list.indexOf(gear.status) + 1) % list.length];
    setPlayerData((prev) => ({
      ...prev,
      gears: prev.gears.map((g) =>
        g.id === gear.id ? { ...g, status: nextStatus } : g
      )
    }));
  };

  const restoreFileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  // 인증 핸들러
  const handleQuickGuestStart = () => {
    setUsers((prev) => {
      const exists = prev.some((u) => u.id === GUEST_USER_ID);
      return exists ? prev : [DEFAULT_GUEST_PROFILE, ...prev];
    });
    setCurrentUserId(GUEST_USER_ID);
    setAuthError('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const found = users.find(
      (u) => u.id.trim() === loginId.trim() && u.password === loginPw
    );
    if (!found) {
      setAuthError('아이디 또는 비밀번호가 일치하지 않습니다.');
      return;
    }
    setAuthError('');
    setCurrentUserId(found.id);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const cleanId = regForm.id.trim();
    if (!cleanId || !regForm.password || !regForm.name.trim()) {
      setAuthError('아이디, 비밀번호, 이름은 필수 입력 항목입니다.');
      return;
    }
    if (users.some((u) => u.id === cleanId)) {
      setAuthError('이미 사용 중인 아이디입니다.');
      return;
    }
    const newUser = {
      ...regForm,
      id: cleanId,
      name: regForm.name.trim(),
      age: regForm.age.trim(),
      team: regForm.team.trim() || '소속 도장 미입력',
      teamName: regForm.teamName.trim(),
      dojoMaster: regForm.dojoMaster.trim(),
      instructor: regForm.instructor.trim(),
      specialty: regForm.specialty.trim() || '머리 치기'
    };
    setUsers((prev) => [...prev, newUser]);
    localStorage.setItem(
      DATA_PREFIX + cleanId,
      JSON.stringify(createInitialPlayerData())
    );
    setAuthError('');
    setCurrentUserId(cleanId);
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setCurrentUserId('');
    setLoginId('');
    setLoginPw('');
  };

  const handleExportBackup = () => {
    if (!currentUser) return;
    const today = new Date().toISOString().slice(0, 10);
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: currentUser,
      data: playerData
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kumrok_backup_${today}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        const nextData = parsed?.data || parsed;
        if (nextData && Array.isArray(nextData.records)) {
          setPlayerData({
            records: nextData.records,
            gears: Array.isArray(nextData.gears) ? nextData.gears : [],
            promotions: Array.isArray(nextData.promotions) ? nextData.promotions : [],
            schedules: Array.isArray(nextData.schedules) ? nextData.schedules : []
          });
        } else if (nextData && Array.isArray(nextData.matches)) {
          const migrated = nextData.matches.map((m) => ({
            id: m.id,
            mode: 'SINGLE',
            nature: '공식 대회',
            title: m.event,
            date: m.date,
            division: m.division || '개인전',
            opponentName: m.opponentName,
            opponentTeam: m.opponentTeam,
            opponentStance: m.opponentStance,
            result: m.result,
            myPoints: m.myPoints || [],
            oppPoints: m.oppPoints || [],
            shinaiId: m.shinaiId || '',
            memo: m.memo || ''
          }));
          setPlayerData((prev) => ({ ...prev, records: migrated }));
        }
        if (parsed?.profile && typeof parsed.profile === 'object') {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === currentUser.id
                ? { ...u, ...parsed.profile, id: currentUser.id }
                : u
            )
          );
        }
      } catch (err) {
        console.error('백업 파일 복원 실패:', err);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const openEditProfile = () => {
    if (!currentUser) return;
    setEditProfileForm({ ...currentUser });
    setShowProfileModal(true);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!editProfileForm || !editProfileForm.name.trim()) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...editProfileForm } : u))
    );
    setShowProfileModal(false);
  };

  // 탭 1: 성적·전적 대시보드 상태 및 핸들러
  const [matchFilter, setMatchFilter] = useState('ALL');
  const [showRecordCreator, setShowRecordCreator] = useState(false);
  const [expandedRecordIds, setExpandedRecordIds] = useState(['rec-series-1', 'rec-single-1']);
  const [addingBoutToSeriesId, setAddingBoutToSeriesId] = useState(null);

  const shinaiList = useMemo(
    () => playerData.gears.filter((g) => g.category === 'SHINAI'),
    [playerData.gears]
  );

  const [recordForm, setRecordForm] = useState({
    nature: '공식 대회',
    mode: 'SINGLE',
    title: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    location: '',
    placement: '우승',
    date: new Date().toISOString().slice(0, 10),
    division: '개인전',
    teamSize: 5,
    mySlotIndex: 0,
    teamOrder: createTeamOrderSlots(5, 0),
    opponentName: '',
    opponentTeam: '',
    opponentStance: '중단',
    result: 'WIN',
    myPoints: [],
    oppPoints: [],
    shinaiId: '',
    memo: ''
  });

  const [seriesBoutForm, setSeriesBoutForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    roundLabel: '예선 1경기',
    division: '개인전',
    teamSize: 5,
    mySlotIndex: 0,
    teamOrder: createTeamOrderSlots(5, 0),
    opponentName: '',
    opponentTeam: '',
    opponentStance: '중단',
    result: 'WIN',
    myPoints: [],
    oppPoints: [],
    shinaiId: '',
    memo: ''
  });

  const toggleExpandedRecord = (id) => {
    setExpandedRecordIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const summarizeTeamOrder = (teamOrder = []) => {
    let ourWins = 0;
    let oppWins = 0;
    let ourPts = 0;
    let oppPts = 0;
    let mySlot = null;
    teamOrder.forEach((slot) => {
      if (slot.result === 'WIN') ourWins += 1;
      if (slot.result === 'LOSS') oppWins += 1;
      ourPts += (slot.ourPoints || []).length;
      oppPts += (slot.oppPoints || []).length;
      if (slot.isMySlot) mySlot = slot;
    });
    const teamResult =
      ourWins > oppWins ? 'WIN' : oppWins > ourWins ? 'LOSS' : 'DRAW';
    return { ourWins, oppWins, ourPts, oppPts, teamResult, mySlot };
  };

  const stats = useMemo(() => {
    const records = playerData.records || [];
    let total = 0;
    let wins = 0;
    let draws = 0;
    let losses = 0;

    const myTechMap = { 머리: 0, 손목: 0, 허리: 0, 찌름: 0, 반칙: 0 };
    const oppTechMap = { 머리: 0, 손목: 0, 허리: 0, 찌름: 0, 반칙: 0 };

    const evaluateBout = (bout) => {
      if (bout.division === '단체전') {
        const mySlot = (bout.teamOrder || []).find((s) => s.isMySlot);
        if (!mySlot) return;
        total += 1;
        if (mySlot.result === 'WIN') wins += 1;
        else if (mySlot.result === 'LOSS') losses += 1;
        else draws += 1;
        (mySlot.ourPoints || []).forEach((t) => {
          if (myTechMap[t] !== undefined) myTechMap[t] += 1;
        });
        (mySlot.oppPoints || []).forEach((t) => {
          if (oppTechMap[t] !== undefined) oppTechMap[t] += 1;
        });
      } else {
        total += 1;
        if (bout.result === 'WIN') wins += 1;
        else if (bout.result === 'LOSS') losses += 1;
        else draws += 1;
        (bout.myPoints || []).forEach((t) => {
          if (myTechMap[t] !== undefined) myTechMap[t] += 1;
        });
        (bout.oppPoints || []).forEach((t) => {
          if (oppTechMap[t] !== undefined) oppTechMap[t] += 1;
        });
      }
    };

    records.forEach((rec) => {
      if (rec.mode === 'SERIES') {
        (rec.bouts || []).forEach(evaluateBout);
      } else {
        evaluateBout(rec);
      }
    });

    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;

    const getTop = (map) => {
      let name = '-';
      let count = 0;
      Object.entries(map).forEach(([k, v]) => {
        if (v > count) {
          count = v;
          name = k;
        }
      });
      return { name, count };
    };

    const bestOffense = getTop(myTechMap);
    const worstDefense = getTop(oppTechMap);
    const maxChartVal = Math.max(
      1,
      ...Object.values(myTechMap),
      ...Object.values(oppTechMap)
    );

    return {
      total,
      wins,
      draws,
      losses,
      winRate,
      myTechMap,
      oppTechMap,
      bestOffense,
      worstDefense,
      maxChartVal
    };
  }, [playerData.records]);

  const toggleFormTech = (setter, field, tech) => {
    setter((prev) => {
      const exists = prev[field].includes(tech);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((x) => x !== tech)
          : [...prev[field], tech]
      };
    });
  };

  const updateTeamOrderSize = (setter, size) => {
    const numSize = Number(size);
    setter((prev) => ({
      ...prev,
      teamSize: numSize,
      mySlotIndex: 0,
      teamOrder: createTeamOrderSlots(numSize, 0)
    }));
  };

  const updateTeamSlot = (setter, slotIndex, patch) => {
    setter((prev) => ({
      ...prev,
      teamOrder: prev.teamOrder.map((s) =>
        s.slotIndex === slotIndex ? { ...s, ...patch } : s
      )
    }));
  };

  const setMySlotIndex = (setter, slotIndex) => {
    setter((prev) => ({
      ...prev,
      mySlotIndex: slotIndex,
      teamOrder: prev.teamOrder.map((s) => ({
        ...s,
        isMySlot: s.slotIndex === slotIndex
      }))
    }));
  };

  const toggleSlotTech = (setter, slotIndex, field, tech) => {
    setter((prev) => ({
      ...prev,
      teamOrder: prev.teamOrder.map((s) => {
        if (s.slotIndex !== slotIndex) return s;
        const arr = s[field] || [];
        const exists = arr.includes(tech);
        return {
          ...s,
          [field]: exists ? arr.filter((x) => x !== tech) : [...arr, tech]
        };
      })
    }));
  };

  const handleCreateRecord = (e) => {
    e.preventDefault();
    if (recordForm.mode === 'SERIES') {
      if (!recordForm.title.trim()) return;
      const newSeries = {
        id: `rec-${Date.now()}`,
        mode: 'SERIES',
        nature: recordForm.nature,
        title: recordForm.title.trim(),
        startDate: recordForm.startDate,
        endDate: recordForm.endDate,
        location: recordForm.location.trim(),
        placement: recordForm.placement,
        shinaiId: recordForm.shinaiId,
        memo: recordForm.memo.trim(),
        bouts: []
      };
      setPlayerData((prev) => ({
        ...prev,
        records: [newSeries, ...prev.records]
      }));
      setExpandedRecordIds((prev) => [newSeries.id, ...prev]);
      setAddingBoutToSeriesId(newSeries.id);
    } else {
      if (!recordForm.opponentName.trim() && recordForm.division === '개인전') return;
      const newSingle = {
        id: `rec-${Date.now()}`,
        mode: 'SINGLE',
        nature: recordForm.nature,
        title: recordForm.title.trim() || `${recordForm.nature} · ${recordForm.division}`,
        date: recordForm.date,
        location: recordForm.location.trim(),
        division: recordForm.division,
        teamSize: recordForm.teamSize,
        mySlotIndex: recordForm.mySlotIndex,
        teamOrder: recordForm.teamOrder,
        opponentName: recordForm.opponentName.trim() || '상대 팀',
        opponentTeam: recordForm.opponentTeam.trim(),
        opponentStance: recordForm.opponentStance,
        result: recordForm.result,
        myPoints: recordForm.myPoints,
        oppPoints: recordForm.oppPoints,
        shinaiId: recordForm.shinaiId,
        memo: recordForm.memo.trim()
      };
      setPlayerData((prev) => ({
        ...prev,
        records: [newSingle, ...prev.records]
      }));
      setExpandedRecordIds((prev) => [newSingle.id, ...prev]);
    }

    setRecordForm((prev) => ({
      ...prev,
      title: '',
      opponentName: '',
      opponentTeam: '',
      myPoints: [],
      oppPoints: [],
      teamOrder: createTeamOrderSlots(prev.teamSize, 0),
      mySlotIndex: 0,
      memo: ''
    }));
    setShowRecordCreator(false);
  };

  const handleAddBoutToSeries = (e, seriesId) => {
    e.preventDefault();
    const newBout = {
      id: `b-${Date.now()}`,
      date: seriesBoutForm.date,
      roundLabel: seriesBoutForm.roundLabel.trim() || '본선 경기',
      division: seriesBoutForm.division,
      teamSize: seriesBoutForm.teamSize,
      mySlotIndex: seriesBoutForm.mySlotIndex,
      teamOrder: seriesBoutForm.teamOrder,
      opponentName: seriesBoutForm.opponentName.trim() || '상대 선수',
      opponentTeam: seriesBoutForm.opponentTeam.trim(),
      opponentStance: seriesBoutForm.opponentStance,
      result: seriesBoutForm.result,
      myPoints: seriesBoutForm.myPoints,
      oppPoints: seriesBoutForm.oppPoints,
      shinaiId: seriesBoutForm.shinaiId,
      memo: seriesBoutForm.memo.trim()
    };

    setPlayerData((prev) => ({
      ...prev,
      records: prev.records.map((rec) =>
        rec.id === seriesId
          ? { ...rec, bouts: [...(rec.bouts || []), newBout] }
          : rec
      )
    }));

    setSeriesBoutForm((prev) => ({
      ...prev,
      opponentName: '',
      opponentTeam: '',
      myPoints: [],
      oppPoints: [],
      teamOrder: createTeamOrderSlots(prev.teamSize, 0),
      mySlotIndex: 0,
      memo: ''
    }));
    setAddingBoutToSeriesId(null);
  };

  const handleDeleteRecord = (id) => {
    setPlayerData((prev) => ({
      ...prev,
      records: prev.records.filter((r) => r.id !== id)
    }));
  };

  const handleDeleteBoutFromSeries = (seriesId, boutId) => {
    setPlayerData((prev) => ({
      ...prev,
      records: prev.records.map((rec) =>
        rec.id === seriesId
          ? { ...rec, bouts: (rec.bouts || []).filter((b) => b.id !== boutId) }
          : rec
      )
    }));
  };

  const handleDeleteGear = (id) => {
    setPlayerData((prev) => ({
      ...prev,
      gears: prev.gears.filter((g) => g.id !== id)
    }));
  };

  const getGearStatusStyle = (status) => {
    if (['사용 중', '주력 사용', '시합용'].includes(status)) {
      return 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50';
    }
    if (['예비용', '연습용', '보관'].includes(status)) {
      return 'bg-sky-950/90 text-sky-300 border-sky-500/50';
    }
    if (['수리 대기', '수선 중'].includes(status)) {
      return 'bg-amber-950/90 text-amber-300 border-amber-500/50';
    }
    return 'bg-rose-950/90 text-rose-300 border-rose-500/50';
  };

  // 탭 3: 승단 기록
  const [showPromoForm, setShowPromoForm] = useState(false);
  const [promoForm, setPromoForm] = useState({
    targetRank: '4단',
    date: new Date().toISOString().slice(0, 10),
    location: '',
    passed: true,
    opponent: '',
    memo: ''
  });

  const handleAddPromotion = (e) => {
    e.preventDefault();
    if (!promoForm.location.trim()) return;
    const newPromo = {
      id: `p-${Date.now()}`,
      ...promoForm
    };
    setPlayerData((prev) => ({
      ...prev,
      promotions: [...prev.promotions, newPromo].sort((a, b) =>
        a.date.localeCompare(b.date)
      )
    }));
    setPromoForm({
      targetRank: '4단',
      date: new Date().toISOString().slice(0, 10),
      location: '',
      passed: true,
      opponent: '',
      memo: ''
    });
    setShowPromoForm(false);
  };

  const handleDeletePromotion = (id) => {
    setPlayerData((prev) => ({
      ...prev,
      promotions: prev.promotions.filter((p) => p.id !== id)
    }));
  };

  // 탭 4: 대회·훈련 일정표 & 패킹 체크리스트
  const [calDate, setCalDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(() =>
    getCurrentMonthDate(28)
  );
  const [selectedScheduleId, setSelectedScheduleId] = useState('s-3');
  const [newPackingItemText, setNewPackingItemText] = useState('');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    category: '공식 대회',
    title: '',
    location: '',
    memo: ''
  });

  const getScheduleBadgeColor = (category) => {
    switch (category) {
      case '공식 대회':
        return 'bg-rose-950/90 text-rose-200 border-rose-500/60';
      case '승단 심사':
        return 'bg-amber-950/90 text-amber-200 border-amber-500/60';
      case '합동 훈련/전지훈련':
        return 'bg-sky-950/90 text-sky-200 border-sky-500/60';
      default:
        return 'bg-emerald-950/90 text-emerald-200 border-emerald-500/60';
    }
  };

  const getScheduleDotColor = (category) => {
    switch (category) {
      case '공식 대회':
        return 'bg-rose-500';
      case '승단 심사':
        return 'bg-amber-400';
      case '합동 훈련/전지훈련':
        return 'bg-sky-400';
      default:
        return 'bg-emerald-400';
    }
  };

  const calculateDDay = (targetDateStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDateStr + 'T00:00:00');
    const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'D-DAY';
    if (diffDays > 0) return `D-${diffDays}`;
    return `D+${Math.abs(diffDays)}`;
  };

  const openScheduleModalForDate = (dateStr, existingItem = null) => {
    setSelectedDateStr(dateStr);
    if (existingItem) {
      setEditingScheduleId(existingItem.id);
      setScheduleForm({
        date: existingItem.date,
        category: existingItem.category,
        title: existingItem.title,
        location: existingItem.location || '',
        memo: existingItem.memo || ''
      });
    } else {
      setEditingScheduleId(null);
      setScheduleForm({
        date: dateStr,
        category: '공식 대회',
        title: '',
        location: '',
        memo: ''
      });
    }
    setShowScheduleModal(true);
  };

  const handleSaveSchedule = (e) => {
    e.preventDefault();
    if (!scheduleForm.title.trim()) return;
    if (editingScheduleId) {
      setPlayerData((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) => {
          if (s.id !== editingScheduleId) return s;
          const nextChecklist =
            s.category !== scheduleForm.category
              ? createPackingChecklist(scheduleForm.category, 0)
              : normalizeScheduleChecklist(s);
          return {
            ...s,
            ...scheduleForm,
            checklist: nextChecklist
          };
        })
      }));
      setSelectedScheduleId(editingScheduleId);
    } else {
      const newId = `s-${Date.now()}`;
      const newSchedule = {
        id: newId,
        ...scheduleForm,
        checklist: createPackingChecklist(scheduleForm.category, 0)
      };
      setPlayerData((prev) => ({
        ...prev,
        schedules: [...prev.schedules, newSchedule]
      }));
      setSelectedDateStr(scheduleForm.date);
      setSelectedScheduleId(newId);
    }
    setShowScheduleModal(false);
  };

  const handleDeleteSchedule = (id) => {
    setPlayerData((prev) => {
      const remaining = prev.schedules.filter((s) => s.id !== id);
      if (selectedScheduleId === id) {
        setSelectedScheduleId(remaining[0]?.id || null);
      }
      return {
        ...prev,
        schedules: remaining
      };
    });
  };

  const handleTogglePackingItem = (scheduleId, itemId) => {
    setPlayerData((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => {
        if (s.id !== scheduleId) return s;
        const list = normalizeScheduleChecklist(s);
        return {
          ...s,
          checklist: list.map((item) =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
          )
        };
      })
    }));
  };

  const handleAddPackingItem = (e, scheduleId) => {
    e.preventDefault();
    const cleanText = newPackingItemText.trim();
    if (!cleanText) return;
    setPlayerData((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => {
        if (s.id !== scheduleId) return s;
        const list = normalizeScheduleChecklist(s);
        return {
          ...s,
          checklist: [
            ...list,
            {
              id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              label: cleanText,
              checked: false
            }
          ]
        };
      })
    }));
    setNewPackingItemText('');
  };

  const handleDeletePackingItem = (scheduleId, itemId) => {
    setPlayerData((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => {
        if (s.id !== scheduleId) return s;
        const list = normalizeScheduleChecklist(s);
        return {
          ...s,
          checklist: list.filter((item) => item.id !== itemId)
        };
      })
    }));
  };

  const calendarDays = useMemo(() => {
    const year = calDate.getFullYear();
    const month = calDate.getMonth();
    const firstDayIdx = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDayIdx; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= lastDate; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(
        d
      ).padStart(2, '0')}`;
      cells.push({ day: d, dateStr });
    }
    return cells;
  }, [calDate]);

  const dojoBackgroundStyle = {
    backgroundColor: '#0B132B',
    backgroundImage: `
      radial-gradient(circle at 50% 0%, rgba(30, 58, 138, 0.35), transparent 65%),
      linear-gradient(180deg, rgba(11, 19, 43, 0.92) 0%, rgba(44, 30, 22, 0.88) 65%, rgba(62, 39, 35, 0.95) 100%),
      repeating-linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.02) 0px,
        rgba(255, 255, 255, 0.02) 1px,
        transparent 1px,
        transparent 48px
      ),
      repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.14) 0px,
        rgba(0, 0, 0, 0.14) 2px,
        transparent 2px,
        transparent 16px
      )
    `
  };

  // 로그인 / 회원가입 화면
  if (!currentUser) {
    return (
      <div
        className="min-h-screen text-[#F8F5EE] flex flex-col items-center justify-center p-4 sm:p-6"
        style={dojoBackgroundStyle}
      >
        <div className="max-w-md w-full bg-[#121C38]/90 backdrop-blur-md border border-[#D4AF37]/40 rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.65)] space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#1E3A8A] to-[#0B132B] border-2 border-[#D4AF37] flex items-center justify-center shadow-[0_0_25px_rgba(212,175,55,0.25)]">
              <span className="font-serif text-3xl font-black text-[#F5D061]">
                劍
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[#FDFBF7]">
              검도 선수 통합 기록실
            </h1>
            <p className="text-xs text-[#CBD5E1]">
              전적 분석 · RPG 장비 인벤토리 · 승단 이력 · 대회 일정 관리
            </p>
          </div>

          <button
            type="button"
            onClick={handleQuickGuestStart}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E5C158] to-[#B48A28] hover:brightness-105 text-[#0B132B] font-black text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-[#0B132B]" />
            게스트 선수로 빠른 시작 (샘플 데이터 즉시 체험)
          </button>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-[#D4AF37]/20"></div>
            <span className="flex-shrink mx-3 text-[11px] text-slate-400">
              또는 개인 선수 계정으로 로그인
            </span>
            <div className="flex-grow border-t border-[#D4AF37]/20"></div>
          </div>

          <div className="grid grid-cols-2 bg-[#0B132B] p-1 rounded-xl border border-slate-700/80">
            <button
              type="button"
              onClick={() => {
                setAuthMode('LOGIN');
                setAuthError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                authMode === 'LOGIN'
                  ? 'bg-[#2C1E16] text-[#F5D061] border border-[#D4AF37]/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" /> 로그인
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('REGISTER');
                setAuthError('');
              }}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                authMode === 'REGISTER'
                  ? 'bg-[#2C1E16] text-[#F5D061] border border-[#D4AF37]/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> 선수 등록 (회원가입)
            </button>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{authError}</span>
            </div>
          )}

          {authMode === 'LOGIN' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  선수 아이디
                </label>
                <input
                  type="text"
                  required
                  placeholder="아이디 입력 (예: guest_kendo)"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  비밀번호
                </label>
                <input
                  type="password"
                  required
                  placeholder="비밀번호 입력 (예: 1234)"
                  value={loginPw}
                  onChange={(e) => setLoginPw(e.target.value)}
                  className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white font-bold text-sm border border-indigo-400/30 transition"
              >
                도장 입장하기 (로그인)
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    아이디 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="영문/숫자"
                    value={regForm.id}
                    onChange={(e) =>
                      setRegForm({ ...regForm, id: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    비밀번호 *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="비밀번호"
                    value={regForm.password}
                    onChange={(e) =>
                      setRegForm({ ...regForm, password: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    선수 이름 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="홍길동"
                    value={regForm.name}
                    onChange={(e) =>
                      setRegForm({ ...regForm, name: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    나이
                  </label>
                  <input
                    type="number"
                    placeholder="24"
                    value={regForm.age}
                    onChange={(e) =>
                      setRegForm({ ...regForm, age: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    현재 단급
                  </label>
                  <select
                    value={regForm.rank}
                    onChange={(e) =>
                      setRegForm({ ...regForm, rank: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  >
                    {RANKS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    소속 도장 / 학교
                  </label>
                  <input
                    type="text"
                    placeholder="예: 대한검도관"
                    value={regForm.team}
                    onChange={(e) =>
                      setRegForm({ ...regForm, team: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    소속 팀명
                  </label>
                  <input
                    type="text"
                    placeholder="예: OO시청 검도단"
                    value={regForm.teamName}
                    onChange={(e) =>
                      setRegForm({ ...regForm, teamName: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    관장 성함
                  </label>
                  <input
                    type="text"
                    placeholder="예: 박성진 관장"
                    value={regForm.dojoMaster}
                    onChange={(e) =>
                      setRegForm({ ...regForm, dojoMaster: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    지도사범 성함
                  </label>
                  <input
                    type="text"
                    placeholder="예: 김태영 사범"
                    value={regForm.instructor}
                    onChange={(e) =>
                      setRegForm({ ...regForm, instructor: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    주 전형
                  </label>
                  <select
                    value={regForm.stance}
                    onChange={(e) =>
                      setRegForm({ ...regForm, stance: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  >
                    <option value="중단">중단</option>
                    <option value="상단">상단</option>
                    <option value="이도류">이도류</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    주특기 기술
                  </label>
                  <input
                    type="text"
                    placeholder="예: 손목·머리 연결"
                    value={regForm.specialty}
                    onChange={(e) =>
                      setRegForm({ ...regForm, specialty: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">
                    키 (cm, 선택)
                  </label>
                  <input
                    type="number"
                    placeholder="175"
                    value={regForm.height}
                    onChange={(e) =>
                      setRegForm({ ...regForm, height: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">
                    체중 (kg, 선택)
                  </label>
                  <input
                    type="number"
                    placeholder="72"
                    value={regForm.weight}
                    onChange={(e) =>
                      setRegForm({ ...regForm, weight: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B132B] font-black text-sm transition"
              >
                선수 등록 완료하기
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const filteredRecords = (playerData.records || []).filter((rec) => {
    if (matchFilter === 'ALL') return true;
    if (rec.mode === 'SERIES') {
      return (rec.bouts || []).some((b) => {
        if (b.division === '단체전') {
          const mySlot = (b.teamOrder || []).find((s) => s.isMySlot);
          return mySlot?.result === matchFilter;
        }
        return b.result === matchFilter;
      });
    }
    if (rec.division === '단체전') {
      const mySlot = (rec.teamOrder || []).find((s) => s.isMySlot);
      return mySlot?.result === matchFilter;
    }
    return rec.result === matchFilter;
  });

  const filteredGears = (playerData.gears || []).filter((g) =>
    gearCategoryTab === 'ALL' ? true : g.category === gearCategoryTab
  );

  const sortedSchedules = [...(playerData.schedules || [])].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const selectedDaySchedules = sortedSchedules.filter(
    (s) => s.date === selectedDateStr
  );

  const activeSchedule =
    sortedSchedules.find((s) => s.id === selectedScheduleId) ||
    selectedDaySchedules[0] ||
    sortedSchedules[0] ||
    null;

  return (
    <div
      className="min-h-screen text-[#F8F5EE] pb-14"
      style={dojoBackgroundStyle}
    >
      {/* 상단 네비게이션 바 */}
      <header className="sticky top-0 z-30 bg-[#0B132B]/95 backdrop-blur-md border-b border-[#D4AF37]/30 shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between py-3 gap-3">
            <div className="flex items-center justify-between xl:justify-start gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2C1E16] to-[#1E3A8A] border border-[#D4AF37] flex items-center justify-center shadow-inner shrink-0">
                  <span className="font-serif text-xl font-black text-[#F5D061]">
                    劍
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-base tracking-tight text-[#FDFBF7]">
                      검도 선수 기록실
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#2C1E16] border border-[#D4AF37]/50 text-xs font-bold text-[#F5D061]">
                      <span className="px-1.5 py-0.2 bg-[#D4AF37] text-[#0B132B] rounded font-black text-[11px]">
                        {currentUser.rank}
                      </span>
                      <span className="text-white">{currentUser.name}</span>
                      <span className="text-slate-400 font-normal hidden sm:inline">
                        · {currentUser.team}
                      </span>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 hidden sm:block">
                    주 전형: {currentUser.stance} | 주특기: {currentUser.specialty || '미지정'}
                    {currentUser.height && currentUser.weight
                      ? ` | ${currentUser.height}cm · ${currentUser.weight}kg`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="flex xl:hidden items-center gap-1.5">
                <button
                  onClick={handleExportBackup}
                  className="p-2 rounded-lg bg-[#2C1E16] hover:bg-[#3E2723] text-emerald-300 border border-emerald-500/40 text-xs font-bold"
                  title="데이터 백업 (내보내기)"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => restoreFileInputRef.current?.click()}
                  className="p-2 rounded-lg bg-[#2C1E16] hover:bg-[#3E2723] text-sky-300 border border-sky-500/40 text-xs font-bold"
                  title="데이터 복원 (불러오기)"
                >
                  <Upload className="w-4 h-4" />
                </button>
                <button
                  onClick={openEditProfile}
                  className="p-2 rounded-lg bg-[#2C1E16] hover:bg-[#3E2723] text-[#F5D061] border border-[#D4AF37]/40 text-xs font-bold"
                  title="내 정보 수정"
                >
                  <UserCog className="w-4 h-4" />
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-200 border border-slate-700 text-xs font-bold"
                  title="로그아웃"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0 scrollbar-none">
              {[
                { key: 'dashboard', label: '① 성적·전적 대시보드', icon: Trophy },
                { key: 'inventory', label: '② RPG 장비 인벤토리', icon: Shield, badge: playerData.gears.length },
                { key: 'promotion', label: '③ 승단 기록', icon: Award, badge: playerData.promotions.length },
                { key: 'schedule', label: '④ 대회·훈련 일정표', icon: CalendarIcon, badge: playerData.schedules.length }
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    onClick={() => setActiveTab(t.key)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
                      active
                        ? 'bg-[#2C1E16] text-[#F5D061] border-[#D4AF37]'
                        : 'bg-[#121C38]/70 text-slate-300 border-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                    {typeof t.badge === 'number' && (
                      <span className="px-1.5 py-0.2 rounded-full bg-[#0B132B] text-[#F5D061] text-[10px]">
                        {t.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="hidden xl:flex items-center gap-2 shrink-0">
              <button
                onClick={handleExportBackup}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 border border-emerald-500/40 text-xs font-bold transition"
                title="kumrok_backup_날짜.json 다운로드"
              >
                <Download className="w-3.5 h-3.5" />
                데이터 백업
              </button>
              <button
                onClick={() => restoreFileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-950/80 hover:bg-sky-900 text-sky-200 border border-sky-500/40 text-xs font-bold transition"
                title="JSON 백업 파일 불러오기"
              >
                <Upload className="w-3.5 h-3.5" />
                데이터 복원
              </button>
              <button
                onClick={openEditProfile}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#2C1E16] hover:bg-[#3E2723] text-[#F5D061] border border-[#D4AF37]/40 text-xs font-bold transition"
              >
                <UserCog className="w-3.5 h-3.5" />
                내 정보 수정
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-rose-950/90 text-slate-300 hover:text-rose-200 border border-slate-700 text-xs font-bold transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                로그아웃
              </button>
            </div>
          </div>

          <div className="py-1.5 border-t border-[#D4AF37]/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-bold text-[#F5D061]">
                {currentUser.rank} · {currentUser.name}
                {currentUser.age ? ` (${currentUser.age}세)` : ''} · {currentUser.team}
                {currentUser.teamName ? ` [${currentUser.teamName}]` : ''}
              </span>
              <span className="text-slate-600">|</span>
              <span>
                관장: <strong className="text-white">{currentUser.dojoMaster || '미입력'}</strong>
              </span>
              <span>
                지도사범: <strong className="text-white">{currentUser.instructor || '미입력'}</strong>
              </span>
            </div>
            <div className="text-slate-400">
              주 전형: {currentUser.stance} · 주특기: {currentUser.specialty || '미지정'}
            </div>
          </div>
        </div>
        <input
          ref={restoreFileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportBackup}
          className="hidden"
        />
      </header>

      {/* 메인 콘텐츠 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#121C38]/90 border border-[#D4AF37]/35 rounded-2xl p-4 shadow-lg">
                <div className="text-xs text-slate-400 font-bold">총 전적 (승/무/패)</div>
                <div className="text-2xl font-black text-[#FDFBF7] mt-1">
                  {stats.wins}승 {stats.draws}무 {stats.losses}패
                </div>
                <div className="text-[11px] text-[#F5D061] mt-1">총 {stats.total}경기 집계</div>
              </div>
              <div className="bg-[#121C38]/90 border border-[#D4AF37]/35 rounded-2xl p-4 shadow-lg">
                <div className="text-xs text-slate-400 font-bold">승률</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">{stats.winRate}%</div>
                <div className="w-full bg-[#0B132B] h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-emerald-400 h-full transition-all"
                    style={{ width: `${stats.winRate}%` }}
                  />
                </div>
              </div>
              <div className="bg-[#121C38]/90 border border-[#D4AF37]/35 rounded-2xl p-4 shadow-lg">
                <div className="text-xs text-slate-400 font-bold flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-400" /> 주득점 기술
                </div>
                <div className="text-2xl font-black text-[#F5D061] mt-1">
                  {stats.bestOffense.name}
                </div>
                <div className="text-[11px] text-slate-300 mt-1">{stats.bestOffense.count}본</div>
              </div>
              <div className="bg-[#121C38]/90 border border-[#D4AF37]/35 rounded-2xl p-4 shadow-lg">
                <div className="text-xs text-slate-400 font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-rose-400" /> 최다 실점 기술
                </div>
                <div className="text-2xl font-black text-rose-400 mt-1">
                  {stats.worstDefense.name}
                </div>
                <div className="text-[11px] text-slate-300 mt-1">{stats.worstDefense.count}본</div>
              </div>
            </div>

            <div className="bg-[#121C38]/90 border border-[#D4AF37]/35 rounded-2xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-base font-black text-[#FDFBF7]">
                  기술별 득·실점 분석 차트
                </h3>
                <div className="flex items-center gap-4 text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-emerald-300">
                    <span className="w-3 h-3 rounded bg-emerald-500" /> 내 득점
                  </span>
                  <span className="flex items-center gap-1.5 text-rose-300">
                    <span className="w-3 h-3 rounded bg-rose-500" /> 실점
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {TECHNIQUES.map((tech) => {
                  const myVal = stats.myTechMap[tech] || 0;
                  const oppVal = stats.oppTechMap[tech] || 0;
                  const myPct = Math.round((myVal / stats.maxChartVal) * 100);
                  const oppPct = Math.round((oppVal / stats.maxChartVal) * 100);
                  return (
                    <div
                      key={tech}
                      className="bg-[#0B132B]/90 border border-slate-700/80 rounded-xl p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[#F5D061]">{tech}</span>
                        <span className="text-slate-300">
                          {myVal} : {oppVal}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full"
                            style={{ width: `${myPct}%` }}
                          />
                        </div>
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-rose-500 h-full"
                            style={{ width: `${oppPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#2C1E16]/90 border border-[#D4AF37]/30 rounded-2xl p-4 shadow-md">
                <div className="flex items-center gap-2 flex-wrap">
                  <Filter className="w-4 h-4 text-[#F5D061]" />
                  {[
                    { key: 'ALL', label: `전체 (${playerData.records.length})` },
                    { key: 'WIN', label: `승리 (${stats.wins})` },
                    { key: 'LOSS', label: `패배 (${stats.losses})` }
                  ].map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setMatchFilter(f.key)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                        matchFilter === f.key
                          ? 'bg-[#D4AF37] text-[#0B132B]'
                          : 'bg-[#0B132B]/70 text-slate-300 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => {
                    if (!recordForm.shinaiId && shinaiList.length > 0) {
                      setRecordForm((p) => ({ ...p, shinaiId: shinaiList[0].id }));
                    }
                    setShowRecordCreator(!showRecordCreator);
                  }}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B132B] text-xs sm:text-sm font-black transition"
                >
                  {showRecordCreator ? (
                    <>
                      <X className="w-4 h-4" /> 기록 폼 닫기
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" /> 새 전적 기록
                    </>
                  )}
                </button>
              </div>

              {showRecordCreator && (
                <form
                  onSubmit={handleCreateRecord}
                  className="bg-[#121C38]/95 border border-[#D4AF37] rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-700 pb-4">
                    <div>
                      <h3 className="text-base font-black text-[#F5D061] flex items-center gap-2">
                        <Swords className="w-4 h-4" /> 새 전적 기록 생성 (단판 · 시리즈 통합)
                      </h3>
                      <p className="text-xs text-slate-400">
                        성격과 진행 방식을 선택하세요. 단체전은 3/5/7인조 전체 오더가 기록됩니다.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex bg-[#0B132B] p-1 rounded-xl border border-slate-700">
                        {RECORD_NATURES.map((nat) => (
                          <button
                            type="button"
                            key={nat}
                            onClick={() =>
                              setRecordForm((p) => ({ ...p, nature: nat }))
                            }
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                              recordForm.nature === nat
                                ? 'bg-[#2C1E16] text-[#F5D061] border border-[#D4AF37]/50'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {nat}
                          </button>
                        ))}
                      </div>

                      <div className="flex bg-[#0B132B] p-1 rounded-xl border border-slate-700">
                        {[
                          { key: 'SINGLE', label: '단판 (1경기 바로 입력)' },
                          { key: 'SERIES', label: '시리즈 (여러 경기 묶음)' }
                        ].map((m) => (
                          <button
                            type="button"
                            key={m.key}
                            onClick={() =>
                              setRecordForm((p) => ({ ...p, mode: m.key }))
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
                              recordForm.mode === m.key
                                ? 'bg-[#D4AF37] text-[#0B132B]'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {recordForm.mode === 'SERIES' ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            대회 / 평가전 타이틀 *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="예: 제29회 회장기 전국검도선수권대회"
                            value={recordForm.title}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, title: e.target.value })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            시작일
                          </label>
                          <input
                            type="date"
                            required
                            value={recordForm.startDate}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, startDate: e.target.value })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            종료일
                          </label>
                          <input
                            type="date"
                            required
                            value={recordForm.endDate}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, endDate: e.target.value })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            장소
                          </label>
                          <input
                            type="text"
                            placeholder="예: 잠실학생체육관"
                            value={recordForm.location}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, location: e.target.value })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#F5D061] mb-1">
                            입상 성적
                          </label>
                          <select
                            value={recordForm.placement}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, placement: e.target.value })
                            }
                            className="w-full bg-[#2C1E16] border border-[#D4AF37]/50 rounded-xl px-3 py-2 text-xs text-[#F5D061] font-bold"
                          >
                            {PLACEMENT_OPTIONS.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            대회 총평 메모
                          </label>
                          <input
                            type="text"
                            placeholder="예: 예선~결승 집중력 유지"
                            value={recordForm.memo}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, memo: e.target.value })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            날짜
                          </label>
                          <input
                            type="date"
                            required
                            value={recordForm.date}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, date: e.target.value })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            대회명 / 평가전·교류전 명칭
                          </label>
                          <input
                            type="text"
                            placeholder="예: 청운검도관 월례 평가전"
                            value={recordForm.title}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, title: e.target.value })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            구분
                          </label>
                          <select
                            value={recordForm.division}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, division: e.target.value })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          >
                            <option value="개인전">개인전</option>
                            <option value="단체전">단체전</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            상대 이름 / 팀명
                          </label>
                          <input
                            type="text"
                            required={recordForm.division === '개인전'}
                            placeholder="예: 김철수 (3단) 또는 상대팀"
                            value={recordForm.opponentName}
                            onChange={(e) =>
                              setRecordForm({
                                ...recordForm,
                                opponentName: e.target.value
                              })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            상대 소속
                          </label>
                          <input
                            type="text"
                            placeholder="예: 대한검도관"
                            value={recordForm.opponentTeam}
                            onChange={(e) =>
                              setRecordForm({
                                ...recordForm,
                                opponentTeam: e.target.value
                              })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            상대 전형
                          </label>
                          <select
                            value={recordForm.opponentStance}
                            onChange={(e) =>
                              setRecordForm({
                                ...recordForm,
                                opponentStance: e.target.value
                              })
                            }
                            className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          >
                            <option value="중단">중단</option>
                            <option value="상단">상단</option>
                            <option value="이도류">이도류</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#F5D061] mb-1">
                            사용 죽도
                          </label>
                          <select
                            value={recordForm.shinaiId}
                            onChange={(e) =>
                              setRecordForm({ ...recordForm, shinaiId: e.target.value })
                            }
                            className="w-full bg-[#2C1E16] border border-[#D4AF37]/50 rounded-xl px-3 py-2 text-xs text-white"
                          >
                            <option value="">죽도 미선택</option>
                            {shinaiList.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name} ({s.size}호)
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {recordForm.division === '단체전' ? (
                        <TeamOrderEditor
                          teamSize={recordForm.teamSize}
                          teamOrder={recordForm.teamOrder}
                          onChangeSize={(sz) => updateTeamOrderSize(setRecordForm, sz)}
                          onSelectMySlot={(idx) => setMySlotIndex(setRecordForm, idx)}
                          onUpdateSlot={(idx, patch) =>
                            updateTeamSlot(setRecordForm, idx, patch)
                          }
                          onToggleTech={(idx, field, tech) =>
                            toggleSlotTech(setRecordForm, idx, field, tech)
                          }
                        />
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#0B132B]/80 p-4 rounded-xl border border-slate-700/80">
                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-2">
                              경기 결과
                            </label>
                            <div className="grid grid-cols-3 gap-1.5">
                              {[
                                { val: 'WIN', label: '승리', cls: 'bg-emerald-600 text-white border-emerald-400' },
                                { val: 'LOSS', label: '패배', cls: 'bg-rose-600 text-white border-rose-400' },
                                { val: 'DRAW', label: '무승부', cls: 'bg-slate-600 text-white border-slate-400' }
                              ].map((r) => (
                                <button
                                  type="button"
                                  key={r.val}
                                  onClick={() =>
                                    setRecordForm({ ...recordForm, result: r.val })
                                  }
                                  className={`py-2 rounded-lg text-xs font-black border transition ${
                                    recordForm.result === r.val
                                      ? r.cls
                                      : 'bg-[#121C38] text-slate-400 border-slate-700'
                                  }`}
                                >
                                  {r.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-emerald-400 mb-2">
                              내 득점 기술 (복수 선택)
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                              {TECHNIQUES.map((t) => {
                                const selected = recordForm.myPoints.includes(t);
                                return (
                                  <button
                                    type="button"
                                    key={t}
                                    onClick={() =>
                                      toggleFormTech(setRecordForm, 'myPoints', t)
                                    }
                                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                                      selected
                                        ? 'bg-emerald-950 text-emerald-300 border-emerald-400'
                                        : 'bg-[#121C38] text-slate-400 border-slate-700'
                                    }`}
                                  >
                                    {selected ? `✓ ${t}` : t}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-rose-400 mb-2">
                              실점 기술 (복수 선택)
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                              {TECHNIQUES.map((t) => {
                                const selected = recordForm.oppPoints.includes(t);
                                return (
                                  <button
                                    type="button"
                                    key={t}
                                    onClick={() =>
                                      toggleFormTech(setRecordForm, 'oppPoints', t)
                                    }
                                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                                      selected
                                        ? 'bg-rose-950 text-rose-300 border-rose-400'
                                        : 'bg-[#121C38] text-slate-400 border-slate-700'
                                    }`}
                                  >
                                    {selected ? `✓ ${t}` : t}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      <input
                        type="text"
                        placeholder="경기 복기 메모 (예: 중심 선점 후 퇴격머리 성공)"
                        value={recordForm.memo}
                        onChange={(e) =>
                          setRecordForm({ ...recordForm, memo: e.target.value })
                        }
                        className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B132B] font-black text-xs sm:text-sm"
                    >
                      {recordForm.mode === 'SERIES'
                        ? '시리즈 카드 생성하기'
                        : '단판 전적 저장하기'}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-4">
                {filteredRecords.length === 0 ? (
                  <div className="bg-[#121C38]/80 border border-slate-700/80 rounded-2xl p-10 text-center text-slate-400 text-sm">
                    조건에 해당하는 전적 기록이 없습니다.
                  </div>
                ) : (
                  filteredRecords.map((rec) => {
                    const isExpanded = expandedRecordIds.includes(rec.id);
                    const usedShinai = playerData.gears.find(
                      (g) => g.id === rec.shinaiId
                    );

                    if (rec.mode === 'SERIES') {
                      const bouts = rec.bouts || [];
                      return (
                        <div
                          key={rec.id}
                          className="bg-[#121C38]/90 backdrop-blur-sm border border-[#D4AF37]/40 rounded-2xl overflow-hidden shadow-lg"
                        >
                          <div
                            onClick={() => toggleExpandedRecord(rec.id)}
                            className="p-5 cursor-pointer hover:bg-[#1A274A]/60 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#2C1E16] text-[#F5D061] border border-[#D4AF37]/50 text-xs font-black">
                                  <Layers className="w-3.5 h-3.5" />
                                  {rec.nature} · 시리즈
                                </span>
                                {rec.placement && rec.placement !== '해당없음' && (
                                  <span className="px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-400/50 text-xs font-black">
                                    🏆 {rec.placement}
                                  </span>
                                )}
                                <span className="text-xs text-slate-400">
                                  {rec.startDate} ~ {rec.endDate}
                                  {rec.location ? ` · ${rec.location}` : ''}
                                </span>
                              </div>
                              <h4 className="font-black text-[#FDFBF7] text-base sm:text-lg">
                                {rec.title}
                              </h4>
                              {rec.memo && (
                                <p className="text-xs text-slate-300">{rec.memo}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 self-end sm:self-center">
                              <span className="px-2.5 py-1 rounded-lg bg-[#0B132B] border border-slate-700 text-xs font-bold text-slate-200">
                                {bouts.length}경기
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAddingBoutToSeriesId(
                                    addingBoutToSeriesId === rec.id ? null : rec.id
                                  );
                                  if (!expandedRecordIds.includes(rec.id)) {
                                    setExpandedRecordIds((prev) => [...prev, rec.id]);
                                  }
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#0B132B] text-xs font-black hover:bg-[#E5C158]"
                              >
                                + 경기 추가
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteRecord(rec.id);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/60"
                                title="시리즈 삭제"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                              {isExpanded ? (
                                <ChevronUp className="w-5 h-5 text-[#F5D061]" />
                              ) : (
                                <ChevronDown className="w-5 h-5 text-slate-400" />
                              )}
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-5 pb-5 pt-2 border-t border-slate-700/70 space-y-3 bg-[#0B132B]/55">
                              {addingBoutToSeriesId === rec.id && (
                                <form
                                  onSubmit={(e) => handleAddBoutToSeries(e, rec.id)}
                                  className="bg-[#121C38] border border-[#D4AF37]/60 rounded-xl p-4 space-y-3"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-black text-[#F5D061]">
                                      시리즈 내부 경기 추가
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setAddingBoutToSeriesId(null)}
                                      className="text-slate-400 hover:text-white"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                                    <input
                                      type="date"
                                      required
                                      value={seriesBoutForm.date}
                                      onChange={(e) =>
                                        setSeriesBoutForm({
                                          ...seriesBoutForm,
                                          date: e.target.value
                                        })
                                      }
                                      className="bg-[#0B132B] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                    />
                                    <input
                                      type="text"
                                      required
                                      placeholder="예선 1경기 / 준결승"
                                      value={seriesBoutForm.roundLabel}
                                      onChange={(e) =>
                                        setSeriesBoutForm({
                                          ...seriesBoutForm,
                                          roundLabel: e.target.value
                                        })
                                      }
                                      className="bg-[#0B132B] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                    />
                                    <select
                                      value={seriesBoutForm.division}
                                      onChange={(e) =>
                                        setSeriesBoutForm({
                                          ...seriesBoutForm,
                                          division: e.target.value
                                        })
                                      }
                                      className="bg-[#0B132B] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                    >
                                      <option value="개인전">개인전</option>
                                      <option value="단체전">단체전</option>
                                    </select>
                                    <input
                                      type="text"
                                      placeholder="상대 이름/팀"
                                      value={seriesBoutForm.opponentName}
                                      onChange={(e) =>
                                        setSeriesBoutForm({
                                          ...seriesBoutForm,
                                          opponentName: e.target.value
                                        })
                                      }
                                      className="bg-[#0B132B] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                                    />
                                  </div>

                                  {seriesBoutForm.division === '단체전' ? (
                                    <TeamOrderEditor
                                      teamSize={seriesBoutForm.teamSize}
                                      teamOrder={seriesBoutForm.teamOrder}
                                      onChangeSize={(sz) =>
                                        updateTeamOrderSize(setSeriesBoutForm, sz)
                                      }
                                      onSelectMySlot={(idx) =>
                                        setMySlotIndex(setSeriesBoutForm, idx)
                                      }
                                      onUpdateSlot={(idx, patch) =>
                                        updateTeamSlot(setSeriesBoutForm, idx, patch)
                                      }
                                      onToggleTech={(idx, field, tech) =>
                                        toggleSlotTech(
                                          setSeriesBoutForm,
                                          idx,
                                          field,
                                          tech
                                        )
                                      }
                                    />
                                  ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#0B132B] p-3 rounded-lg border border-slate-700">
                                      <div className="flex gap-1.5">
                                        {['WIN', 'LOSS', 'DRAW'].map((r) => (
                                          <button
                                            type="button"
                                            key={r}
                                            onClick={() =>
                                              setSeriesBoutForm({
                                                ...seriesBoutForm,
                                                result: r
                                              })
                                            }
                                            className={`flex-1 py-1.5 rounded text-xs font-bold border ${
                                              seriesBoutForm.result === r
                                                ? 'bg-[#D4AF37] text-[#0B132B] border-[#F5D061]'
                                                : 'bg-[#121C38] text-slate-400 border-slate-700'
                                            }`}
                                          >
                                            {r === 'WIN' ? '승' : r === 'LOSS' ? '패' : '무'}
                                          </button>
                                        ))}
                                      </div>
                                      <div className="flex flex-wrap gap-1">
                                        {TECHNIQUES.map((t) => (
                                          <button
                                            type="button"
                                            key={t}
                                            onClick={() =>
                                              toggleFormTech(
                                                setSeriesBoutForm,
                                                'myPoints',
                                                t
                                              )
                                            }
                                            className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                                              seriesBoutForm.myPoints.includes(t)
                                                ? 'bg-emerald-950 text-emerald-300 border-emerald-400'
                                                : 'bg-[#121C38] text-slate-400 border-slate-700'
                                            }`}
                                          >
                                            득:{t}
                                          </button>
                                        ))}
                                      </div>
                                      <div className="flex flex-wrap gap-1">
                                        {TECHNIQUES.map((t) => (
                                          <button
                                            type="button"
                                            key={t}
                                            onClick={() =>
                                              toggleFormTech(
                                                setSeriesBoutForm,
                                                'oppPoints',
                                                t
                                              )
                                            }
                                            className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                                              seriesBoutForm.oppPoints.includes(t)
                                                ? 'bg-rose-950 text-rose-300 border-rose-400'
                                                : 'bg-[#121C38] text-slate-400 border-slate-700'
                                            }`}
                                          >
                                            실:{t}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      placeholder="경기 메모"
                                      value={seriesBoutForm.memo}
                                      onChange={(e) =>
                                        setSeriesBoutForm({
                                          ...seriesBoutForm,
                                          memo: e.target.value
                                        })
                                      }
                                      className="flex-1 bg-[#0B132B] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                                    />
                                    <button
                                      type="submit"
                                      className="px-4 py-1.5 rounded-lg bg-[#D4AF37] text-[#0B132B] text-xs font-black"
                                    >
                                      경기 저장
                                    </button>
                                  </div>
                                </form>
                              )}

                              {bouts.length === 0 ? (
                                <p className="text-xs text-slate-400 text-center py-4">
                                  아직 등록된 시리즈 경기가 없습니다. [+ 경기 추가]로 예선·본선·결승을 기록하세요.
                                </p>
                              ) : (
                                bouts.map((b) => (
                                  <div
                                    key={b.id}
                                    className="bg-[#121C38] border border-slate-700/80 rounded-xl p-3.5 space-y-2.5"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="px-2 py-0.5 rounded bg-[#2C1E16] text-[#F5D061] text-[11px] font-bold">
                                          {b.roundLabel} · {b.division}
                                          {b.division === '단체전' ? ` (${b.teamSize}인조)` : ''}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                          {b.date} · vs {b.opponentName}
                                        </span>
                                      </div>
                                      <button
                                        onClick={() =>
                                          handleDeleteBoutFromSeries(rec.id, b.id)
                                        }
                                        className="text-slate-400 hover:text-rose-400"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                    {b.division === '단체전' ? (
                                      <TeamOrderScoreboard teamOrder={b.teamOrder} />
                                    ) : (
                                      <div className="flex flex-wrap items-center gap-2 text-xs">
                                        <span className="font-black text-emerald-300">
                                          {b.result === 'WIN'
                                            ? '승리'
                                            : b.result === 'LOSS'
                                            ? '패배'
                                            : '무승부'}
                                        </span>
                                        <span className="text-slate-500">|</span>
                                        <span className="text-emerald-400">
                                          득점: {(b.myPoints || []).join(', ') || '없음'}
                                        </span>
                                        <span className="text-rose-400">
                                          실점: {(b.oppPoints || []).join(', ') || '무실점'}
                                        </span>
                                      </div>
                                    )}
                                    {b.memo && (
                                      <p className="text-xs text-slate-300">{b.memo}</p>
                                    )}
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      );
                    }

                    const isTeam = rec.division === '단체전';
                    const teamSummary = isTeam ? summarizeTeamOrder(rec.teamOrder) : null;
                    const displayResult = isTeam
                      ? teamSummary?.mySlot?.result || teamSummary?.teamResult
                      : rec.result;

                    const resBadge =
                      displayResult === 'WIN'
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                        : displayResult === 'LOSS'
                        ? 'bg-rose-950 text-rose-300 border-rose-500/50'
                        : 'bg-slate-800 text-slate-300 border-slate-600';
                    const resText =
                      displayResult === 'WIN'
                        ? '승리'
                        : displayResult === 'LOSS'
                        ? '패배'
                        : '무승부';

                    return (
                      <div
                        key={rec.id}
                        className="bg-[#121C38]/85 backdrop-blur-sm border border-[#D4AF37]/25 hover:border-[#D4AF37]/60 rounded-2xl p-4 sm:p-5 transition shadow-md"
                      >
                        <div
                          onClick={() => isTeam && toggleExpandedRecord(rec.id)}
                          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isTeam ? 'cursor-pointer' : ''
                          }`}
                        >
                          <div className="flex items-start sm:items-center gap-3">
                            <span
                              className={`px-3 py-1 rounded-lg text-xs font-black border shrink-0 ${resBadge}`}
                            >
                              {isTeam ? `내 ${resText}` : resText}
                            </span>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#2C1E16] text-[#F5D061] border border-[#D4AF37]/30">
                                  {rec.nature} · 단판
                                </span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                                  {rec.division}
                                  {isTeam ? ` (${rec.teamSize}인조)` : ''}
                                </span>
                                <h4 className="font-bold text-[#FDFBF7] text-sm sm:text-base">
                                  {rec.title}
                                </h4>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 flex-wrap">
                                <span>{rec.date}</span>
                                <span>•</span>
                                <span className="text-slate-200 font-semibold">
                                  vs {rec.opponentName}
                                </span>
                                {rec.opponentTeam && <span>({rec.opponentTeam})</span>}
                                {isTeam && teamSummary && (
                                  <span className="px-2 py-0.5 rounded bg-[#2C1E16] text-[#F5D061] font-bold">
                                    팀 승패 {teamSummary.ourWins}승 {teamSummary.oppWins}패 · 총본수 {teamSummary.ourPts}:{teamSummary.oppPts}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-700/70">
                            {usedShinai && (
                              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2C1E16] border border-[#D4AF37]/30 text-[11px] text-[#F5D061] font-semibold">
                                <Swords className="w-3 h-3" />
                                {usedShinai.name} ({usedShinai.size}호)
                              </span>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteRecord(rec.id);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/60 transition"
                              title="기록 삭제"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            {isTeam &&
                              (isExpanded ? (
                                <ChevronUp className="w-4 h-4 text-[#F5D061]" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                              ))}
                          </div>
                        </div>

                        {isTeam ? (
                          isExpanded && (
                            <div className="mt-4 pt-4 border-t border-slate-700/60">
                              <TeamOrderScoreboard teamOrder={rec.teamOrder} />
                            </div>
                          )
                        ) : (
                          <div className="mt-3 pt-3 border-t border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-3 flex-wrap">
                              <div className="flex items-center gap-1.5">
                                <span className="text-slate-400 font-bold">득점:</span>
                                {rec.myPoints?.length > 0 ? (
                                  rec.myPoints.map((pt, i) => (
                                    <span
                                      key={i}
                                      className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold"
                                    >
                                      {pt}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-slate-500">없음</span>
                                )}
                              </div>
                              <span className="text-slate-700">|</span>
                              <div className="flex items-center gap-1.5">
                                <span className="text-slate-400 font-bold">실점:</span>
                                {rec.oppPoints?.length > 0 ? (
                                  rec.oppPoints.map((pt, i) => (
                                    <span
                                      key={i}
                                      className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/40 font-bold"
                                    >
                                      {pt}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-emerald-400/80">무실점</span>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {rec.memo && (
                          <p className="mt-3 text-xs text-slate-300 bg-[#0B132B]/70 px-3 py-2 rounded-lg border border-slate-700/60">
                            {rec.memo}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="bg-[#2C1E16]/90 border border-[#D4AF37]/40 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
              <div>
                <h2 className="text-lg font-black text-[#FDFBF7] flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#F5D061]" />
                  RPG 장비 인벤토리 (죽도 · 호구 · 도복)
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  우측 상단 상태 뱃지를 클릭하면 장비 상태가 즉시 순환 변경됩니다.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => openAddGearModal('SHINAI')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-950/90 hover:bg-amber-900 text-amber-200 border border-amber-500/40 text-xs font-bold transition"
                >
                  <Plus className="w-3.5 h-3.5" /> 죽도 등록
                </button>
                <button
                  onClick={() => openAddGearModal('BOGU')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-950/90 hover:bg-sky-900 text-sky-200 border border-sky-500/40 text-xs font-bold transition"
                >
                  <Plus className="w-3.5 h-3.5" /> 호구 등록
                </button>
                <button
                  onClick={() => openAddGearModal('WEAR')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-950/90 hover:bg-indigo-900 text-indigo-200 border border-indigo-500/40 text-xs font-bold transition"
                >
                  <Plus className="w-3.5 h-3.5" /> 도복·하카마 등록
                </button>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { key: 'ALL', label: `전체 슬롯 (${playerData.gears.length})` },
                { key: 'SHINAI', label: `죽도 (${playerData.gears.filter((g) => g.category === 'SHINAI').length})` },
                { key: 'BOGU', label: `호구 (${playerData.gears.filter((g) => g.category === 'BOGU').length})` },
                { key: 'WEAR', label: `도복·하카마 (${playerData.gears.filter((g) => g.category === 'WEAR').length})` }
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setGearCategoryTab(t.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border whitespace-nowrap transition ${
                    gearCategoryTab === t.key
                      ? 'bg-[#D4AF37] text-[#0B132B] border-[#F5D061]'
                      : 'bg-[#121C38]/80 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGears.map((gear) => {
                const subType =
                  gear.category === 'BOGU'
                    ? gear.part
                    : gear.category === 'WEAR'
                    ? gear.wearType
                    : null;

                const subBadge =
                  gear.category === 'SHINAI'
                    ? `${gear.size}호`
                    : gear.category === 'BOGU'
                    ? gear.part
                    : gear.wearType;

                return (
                  <div
                    key={gear.id}
                    className="bg-[#121C38]/90 backdrop-blur-sm border border-[#D4AF37]/30 hover:border-[#D4AF37] rounded-2xl p-5 shadow-lg transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3">
                          <RpgGearSvgIcon
                            category={gear.category}
                            subType={subType}
                          />
                          <div>
                            <span className="text-[11px] font-bold text-[#F5D061]/80">
                              {gear.category === 'SHINAI'
                                ? 'SHINAI · 죽도'
                                : gear.category === 'BOGU'
                                ? 'BOGU · 호구'
                                : 'UNIFORM · 도복'}
                            </span>
                            <h3 className="font-bold text-[#FDFBF7] text-sm sm:text-base leading-snug mt-0.5">
                              {gear.name}
                            </h3>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <button
                            onClick={() => cycleGearStatus(gear)}
                            title="클릭하여 상태 변경"
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer transition hover:scale-105 ${getGearStatusStyle(
                              gear.status
                            )}`}
                          >
                            {gear.status}
                          </button>
                          <span className="px-2 py-0.5 rounded bg-[#2C1E16] text-[#F5D061] border border-[#D4AF37]/30 text-[11px] font-bold">
                            {subBadge}
                          </span>
                        </div>
                      </div>

                      <div className="bg-[#0B132B]/90 border border-slate-700/80 rounded-xl p-3.5 space-y-2 text-xs">
                        {gear.category === 'SHINAI' && (
                          <>
                            <div className="flex justify-between">
                              <span className="text-slate-400">재질 / 형태</span>
                              <span className="font-bold text-slate-200">
                                {gear.material} · {gear.shape}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400 flex items-center gap-1">
                                <Scale className="w-3.5 h-3.5 text-[#F5D061]" /> 규격 / 무게
                              </span>
                              <span className="font-bold text-[#F5D061]">
                                {gear.size}호 · {gear.weight}g
                              </span>
                            </div>
                          </>
                        )}

                        {gear.category === 'BOGU' && (
                          <>
                            <div className="flex justify-between">
                              <span className="text-slate-400">부위 / 사양</span>
                              <span className="font-bold text-sky-300">
                                {gear.part} · {gear.spec}
                              </span>
                            </div>
                            {gear.repairMemo && (
                              <div className="pt-2 border-t border-slate-800 text-slate-300 flex items-start gap-1.5">
                                <Wrench className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                                <span>{gear.repairMemo}</span>
                              </div>
                            )}
                          </>
                        )}

                        {gear.category === 'WEAR' && (
                          <>
                            <div className="flex justify-between">
                              <span className="text-slate-400">종류 / 원단</span>
                              <span className="font-bold text-indigo-300">
                                {gear.wearType} · {gear.fabric}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">사이즈 / 색상</span>
                              <span className="font-bold text-slate-200">
                                {gear.size} · {gear.color}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-700/70 flex items-center justify-between text-[11px] text-slate-400">
                      <div className="flex items-center gap-3">
                        <span>구매: {gear.purchaseDate}</span>
                        <span className="flex items-center gap-1 text-[#F5D061] font-bold">
                          <Coins className="w-3.5 h-3.5" />
                          {Number(gear.price || 0).toLocaleString()}원
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteGear(gear.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/60 transition"
                        title="장비 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'promotion' && (
          <div className="space-y-6">
            <div className="bg-[#2C1E16]/90 border border-[#D4AF37]/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
              <div>
                <h2 className="text-lg font-black text-[#FDFBF7] flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#F5D061]" />
                  승단 기록 타임라인 (현재 공인 {currentUser.rank})
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  초단부터 고단까지 심사 일자, 장소, 실기·본국검법·검도의 본 평가 내용을 기록하세요.
                </p>
              </div>
              <button
                onClick={() => setShowPromoForm(!showPromoForm)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B132B] text-xs sm:text-sm font-black transition"
              >
                {showPromoForm ? (
                  <>
                    <X className="w-4 h-4" /> 폼 닫기
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> 승단 심사 기록 추가
                  </>
                )}
              </button>
            </div>

            {showPromoForm && (
              <form
                onSubmit={handleAddPromotion}
                className="bg-[#121C38]/95 border border-[#D4AF37] rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4"
              >
                <h3 className="text-base font-black text-[#F5D061]">
                  새 승단 심사 이력 등록
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      응시 단급 (1단~8단)
                    </label>
                    <select
                      value={promoForm.targetRank}
                      onChange={(e) =>
                        setPromoForm({ ...promoForm, targetRank: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      {RANKS.filter((r) => r !== '무급').map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      심사 일자
                    </label>
                    <input
                      type="date"
                      required
                      value={promoForm.date}
                      onChange={(e) =>
                        setPromoForm({ ...promoForm, date: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      심사 장소
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="예: 대한검도회 중앙연수원"
                      value={promoForm.location}
                      onChange={(e) =>
                        setPromoForm({ ...promoForm, location: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      합격 여부
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setPromoForm({ ...promoForm, passed: true })
                        }
                        className={`py-2 rounded-xl text-xs font-black border ${
                          promoForm.passed
                            ? 'bg-emerald-600 text-white border-emerald-400'
                            : 'bg-[#0B132B] text-slate-400 border-slate-700'
                        }`}
                      >
                        합격
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPromoForm({ ...promoForm, passed: false })
                        }
                        className={`py-2 rounded-xl text-xs font-black border ${
                          !promoForm.passed
                            ? 'bg-rose-600 text-white border-rose-400'
                            : 'bg-[#0B132B] text-slate-400 border-slate-700'
                        }`}
                      >
                        불합격
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      실기 상대 선수
                    </label>
                    <input
                      type="text"
                      placeholder="예: 홍길동 (4단 응시)"
                      value={promoForm.opponent}
                      onChange={(e) =>
                        setPromoForm({ ...promoForm, opponent: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      평가 메모 (본국검법 / 검도의 본 감점 여부, 타격 포인트)
                    </label>
                    <input
                      type="text"
                      placeholder="예: 검도의 본 1~7본 감점 없음. 실기 대련에서 빠른 손목 적중."
                      value={promoForm.memo}
                      onChange={(e) =>
                        setPromoForm({ ...promoForm, memo: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B132B] font-black text-xs sm:text-sm"
                  >
                    타임라인에 기록 추가
                  </button>
                </div>
              </form>
            )}

            <div className="relative pl-6 sm:pl-8 border-l-2 border-[#D4AF37]/50 space-y-6 ml-3">
              {playerData.promotions.length === 0 ? (
                <div className="bg-[#121C38]/80 border border-slate-700 rounded-2xl p-8 text-center text-slate-400 text-sm">
                  아직 등록된 승단 심사 기록이 없습니다.
                </div>
              ) : (
                playerData.promotions.map((p) => (
                  <div
                    key={p.id}
                    className="relative bg-[#121C38]/90 backdrop-blur-sm border border-[#D4AF37]/35 rounded-2xl p-5 shadow-lg"
                  >
                    <span
                      className={`absolute -left-[33px] sm:-left-[41px] top-6 w-4 h-4 rounded-full border-2 border-[#0B132B] ${
                        p.passed ? 'bg-[#D4AF37]' : 'bg-rose-500'
                      }`}
                    />

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-700/70 pb-3">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="px-3 py-1 rounded-lg bg-[#2C1E16] border border-[#D4AF37] text-[#F5D061] font-black text-sm">
                          {p.targetRank} 심사
                        </span>
                        {p.passed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> 합격
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-500/40 text-xs font-bold">
                            <XCircle className="w-3.5 h-3.5" /> 불합격 (재도전)
                          </span>
                        )}
                        <span className="text-xs text-slate-300 font-semibold flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#F5D061]" />
                          {p.location}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-slate-400">
                          {p.date}
                        </span>
                        <button
                          onClick={() => handleDeletePromotion(p.id)}
                          className="p-1 text-slate-400 hover:text-rose-400 transition"
                          title="삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs">
                      {p.opponent && (
                        <div className="text-slate-300">
                          <span className="text-slate-400 font-bold mr-2">
                            실기 상대:
                          </span>
                          {p.opponent}
                        </div>
                      )}
                      {p.memo && (
                        <div className="bg-[#0B132B]/80 border border-slate-700/70 rounded-xl p-3 text-slate-200 leading-relaxed">
                          <span className="text-[#F5D061] font-bold mr-1.5">
                            [심사 평가 메모]
                          </span>
                          {p.memo}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-[#121C38]/90 backdrop-blur-sm border border-[#D4AF37]/35 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-[#FDFBF7] flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-[#F5D061]" />
                    {calDate.getFullYear()}년 {calDate.getMonth() + 1}월 도장 일정표
                  </h2>
                  <p className="text-xs text-slate-400">
                    날짜를 클릭하면 해당 일자의 일정을 추가하거나 수정할 수 있습니다.
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      setCalDate(
                        new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1)
                      )
                    }
                    className="p-2 rounded-lg bg-[#0B132B] hover:bg-slate-800 border border-slate-700 text-slate-200"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setCalDate(new Date())}
                    className="px-3 py-1.5 rounded-lg bg-[#2C1E16] text-[#F5D061] border border-[#D4AF37]/40 text-xs font-bold"
                  >
                    이번 달
                  </button>
                  <button
                    onClick={() =>
                      setCalDate(
                        new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1)
                      )
                    }
                    className="p-2 rounded-lg bg-[#0B132B] hover:bg-slate-800 border border-slate-700 text-slate-200"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 text-center text-xs font-bold py-2 border-y border-slate-700/80">
                <span className="text-rose-400">일</span>
                <span className="text-slate-300">월</span>
                <span className="text-slate-300">화</span>
                <span className="text-slate-300">수</span>
                <span className="text-slate-300">목</span>
                <span className="text-slate-300">금</span>
                <span className="text-sky-400">토</span>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarDays.map((cell, idx) => {
                  if (!cell) {
                    return <div key={`empty-${idx}`} className="h-16 sm:h-20" />;
                  }
                  const dayEvents = sortedSchedules.filter(
                    (s) => s.date === cell.dateStr
                  );
                  const isSelected = selectedDateStr === cell.dateStr;
                  const isToday =
                    new Date().toISOString().slice(0, 10) === cell.dateStr;
                  const primaryEvent = dayEvents[0];
                  const primarySummary = primaryEvent
                    ? getChecklistSummary(primaryEvent)
                    : null;

                  return (
                    <button
                      type="button"
                      key={cell.dateStr}
                      onClick={() => {
                        setSelectedDateStr(cell.dateStr);
                        if (primaryEvent) {
                          setSelectedScheduleId(primaryEvent.id);
                        }
                      }}
                      onDoubleClick={() => openScheduleModalForDate(cell.dateStr)}
                      className={`h-16 sm:h-20 p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                        isSelected
                          ? 'bg-[#2C1E16] border-[#D4AF37] ring-1 ring-[#D4AF37]'
                          : 'bg-[#0B132B]/75 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full gap-1">
                        <span
                          className={`text-xs font-bold ${
                            isToday
                              ? 'px-1.5 py-0.2 rounded bg-[#D4AF37] text-[#0B132B]'
                              : 'text-slate-300'
                          }`}
                        >
                          {cell.day}
                        </span>
                        {primarySummary && (
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-black shrink-0 ${
                              primarySummary.isComplete
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                                : 'bg-[#2C1E16] text-[#F5D061] border border-[#D4AF37]/40'
                            }`}
                          >
                            {primarySummary.isComplete
                              ? '준비 완료 ✓'
                              : `준비 ${primarySummary.checked}/${primarySummary.total}`}
                          </span>
                        )}
                      </div>

                      <div className="space-y-0.5 w-full overflow-hidden">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className="flex items-center gap-1 text-[10px] truncate text-slate-200"
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${getScheduleDotColor(
                                ev.category
                              )}`}
                            />
                            <span className="truncate">{ev.title}</span>
                          </div>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="bg-[#0B132B]/90 border border-[#D4AF37]/30 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-black text-[#F5D061]">
                    선택 날짜: {selectedDateStr}
                  </span>
                  <button
                    onClick={() => openScheduleModalForDate(selectedDateStr)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#0B132B] text-xs font-black hover:bg-[#E5C158]"
                  >
                    <Plus className="w-3.5 h-3.5" /> 이 날짜에 일정 추가
                  </button>
                </div>

                {selectedDaySchedules.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    등록된 일정이 없습니다. 위 버튼을 눌러 일정을 추가해보세요.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedDaySchedules.map((ev) => {
                      const summary = getChecklistSummary(ev);
                      const isActive = activeSchedule?.id === ev.id;
                      return (
                        <div
                          key={ev.id}
                          onClick={() => setSelectedScheduleId(ev.id)}
                          className={`flex items-center justify-between gap-2 rounded-xl p-3 text-xs cursor-pointer border transition ${
                            isActive
                              ? 'bg-[#2C1E16]/80 border-[#D4AF37]'
                              : 'bg-[#121C38] border-slate-700 hover:border-slate-500'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`px-2 py-0.5 rounded border text-[10px] font-bold ${getScheduleBadgeColor(
                                  ev.category
                                )}`}
                              >
                                {ev.category}
                              </span>
                              <span className="font-bold text-white">
                                {ev.title}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-black ${
                                  summary.isComplete
                                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                                    : 'bg-[#0B132B] text-[#F5D061] border border-[#D4AF37]/40'
                                }`}
                              >
                                {summary.isComplete
                                  ? '준비 완료 ✓'
                                  : `준비 ${summary.checked}/${summary.total}`}
                              </span>
                            </div>
                            {ev.memo && (
                              <p className="text-slate-400 mt-1">{ev.memo}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openScheduleModalForDate(ev.date, ev);
                              }}
                              className="p-1.5 text-slate-400 hover:text-[#F5D061]"
                              title="수정"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSchedule(ev.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-400"
                              title="삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#121C38]/95 backdrop-blur-sm border border-[#D4AF37]/50 rounded-2xl p-5 shadow-xl space-y-4">
                {activeSchedule ? (
                  <>
                    {(() => {
                      const checklist = normalizeScheduleChecklist(activeSchedule);
                      const summary = getChecklistSummary(activeSchedule);
                      const dDay = calculateDDay(activeSchedule.date);

                      return (
                        <>
                          <div className="flex items-start justify-between gap-3 border-b border-slate-700/80 pb-3.5">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`px-2 py-0.5 rounded border text-[10px] font-bold ${getScheduleBadgeColor(
                                    activeSchedule.category
                                  )}`}
                                >
                                  {activeSchedule.category}
                                </span>
                                <span className="text-xs text-slate-400 font-semibold">
                                  {activeSchedule.date}
                                </span>
                              </div>
                              <h3 className="text-base font-black text-[#FDFBF7]">
                                {activeSchedule.title}
                              </h3>
                              {activeSchedule.location && (
                                <p className="text-xs text-slate-300 flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-[#F5D061]" />
                                  {activeSchedule.location}
                                </p>
                              )}
                            </div>
                            <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-[#D4AF37] text-[#0B132B] shrink-0">
                              {dDay}
                            </span>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-black text-[#F5D061] flex items-center gap-1.5">
                                <PackageCheck className="w-4 h-4" />
                                원정·시합 준비물 패킹 리스트
                              </span>
                              {summary.isComplete ? (
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/60 text-[11px] font-black">
                                  출전 준비 완료!
                                </span>
                              ) : (
                                <span className="text-xs font-bold text-slate-200">
                                  {summary.checked}/{summary.total} ({summary.percent}%)
                                </span>
                              )}
                            </div>
                            <div className="w-full h-2.5 bg-[#0B132B] rounded-full overflow-hidden border border-[#D4AF37]/30">
                              <div
                                className="h-full bg-gradient-to-r from-[#B48A28] via-[#D4AF37] to-[#F5D061] transition-all duration-300"
                                style={{ width: `${summary.percent}%` }}
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                            {checklist.map((item) => (
                              <div
                                key={item.id}
                                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs transition ${
                                  item.checked
                                    ? 'bg-[#2C1E16]/70 border-[#D4AF37]/40 text-slate-300'
                                    : 'bg-[#0B132B]/85 border-slate-800 text-white'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleTogglePackingItem(
                                      activeSchedule.id,
                                      item.id
                                    )
                                  }
                                  className="flex items-center gap-2 text-left flex-1 cursor-pointer"
                                >
                                  {item.checked ? (
                                    <CheckSquare className="w-4 h-4 text-[#F5D061] shrink-0" />
                                  ) : (
                                    <Square className="w-4 h-4 text-slate-500 shrink-0" />
                                  )}
                                  <span
                                    className={
                                      item.checked
                                        ? 'line-through text-slate-400'
                                        : 'font-medium'
                                    }
                                  >
                                    {item.label}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeletePackingItem(
                                      activeSchedule.id,
                                      item.id
                                    )
                                  }
                                  className="p-1 text-slate-500 hover:text-rose-400 transition"
                                  title="물품 삭제"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>

                          <form
                            onSubmit={(e) =>
                              handleAddPackingItem(e, activeSchedule.id)
                            }
                            className="flex items-center gap-2 pt-1"
                          >
                            <input
                              type="text"
                              value={newPackingItemText}
                              onChange={(e) =>
                                setNewPackingItemText(e.target.value)
                              }
                              placeholder="개인 물품 추가 (예: 개인 보호대, 촬영용 삼각대)"
                              className="flex-1 bg-[#0B132B] border border-slate-700 focus:border-[#D4AF37] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#0B132B] text-xs font-black shrink-0"
                            >
                              추가
                            </button>
                          </form>
                        </>
                      );
                    })()}
                  </>
                ) : (
                  <p className="text-xs text-slate-400 py-6 text-center">
                    일정을 선택하면 준비물 패킹 리스트가 표시됩니다.
                  </p>
                )}
              </div>

              <div className="bg-[#121C38]/90 backdrop-blur-sm border border-[#D4AF37]/35 rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700/80 pb-3">
                  <div>
                    <h3 className="text-base font-black text-[#FDFBF7] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#F5D061]" />
                      주요 대회 · 심사 D-Day 리스트
                    </h3>
                    <p className="text-xs text-slate-400">
                      클릭 시 상단 패킹 체크리스트 연동
                    </p>
                  </div>
                  <button
                    onClick={() => openScheduleModalForDate(selectedDateStr)}
                    className="px-3 py-1.5 rounded-lg bg-[#2C1E16] hover:bg-[#3E2723] text-[#F5D061] border border-[#D4AF37]/40 text-xs font-bold"
                  >
                    + 일정 등록
                  </button>
                </div>

                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {sortedSchedules.length === 0 ? (
                    <p className="text-xs text-slate-400 py-8 text-center">
                      예정된 대회나 훈련 일정이 없습니다.
                    </p>
                  ) : (
                    sortedSchedules.map((s) => {
                      const dDay = calculateDDay(s.date);
                      const isPast = dDay.startsWith('D+');
                      const isActive = activeSchedule?.id === s.id;
                      const summary = getChecklistSummary(s);

                      return (
                        <div
                          key={s.id}
                          onClick={() => {
                            setSelectedScheduleId(s.id);
                            setSelectedDateStr(s.date);
                          }}
                          className={`p-4 rounded-xl border transition cursor-pointer ${
                            isActive
                              ? 'bg-[#2C1E16]/85 border-[#D4AF37]'
                              : isPast
                              ? 'bg-[#0B132B]/50 border-slate-800 opacity-75'
                              : 'bg-[#0B132B]/90 border-[#D4AF37]/30 hover:border-[#D4AF37]/70'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`px-2 py-0.5 rounded border text-[10px] font-bold ${getScheduleBadgeColor(
                                    s.category
                                  )}`}
                                >
                                  {s.category}
                                </span>
                                <span className="text-xs text-slate-400 font-semibold">
                                  {s.date}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-black ${
                                    summary.isComplete
                                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                                      : 'bg-[#121C38] text-[#F5D061] border border-[#D4AF37]/40'
                                  }`}
                                >
                                  {summary.isComplete
                                    ? '준비 완료 ✓'
                                    : `준비 ${summary.checked}/${summary.total}`}
                                </span>
                              </div>
                              <h4 className="font-bold text-sm text-[#FDFBF7]">
                                {s.title}
                              </h4>
                              {s.location && (
                                <p className="text-[11px] text-slate-400 flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-[#F5D061]" />
                                  {s.location}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <span
                                className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                                  dDay === 'D-DAY'
                                    ? 'bg-rose-600 text-white animate-pulse'
                                    : isPast
                                    ? 'bg-slate-800 text-slate-400'
                                    : 'bg-[#D4AF37] text-[#0B132B]'
                                }`}
                              >
                                {dDay}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openScheduleModalForDate(s.date, s);
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#F5D061] hover:bg-slate-800"
                                  title="수정"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteSchedule(s.id);
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/60"
                                  title="삭제"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 모달 1: 내 정보 수정 */}
      {showProfileModal && editProfileForm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#121C38] border border-[#D4AF37] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <h3 className="text-base font-black text-[#F5D061] flex items-center gap-2">
                <User className="w-4 h-4" /> 내 정보 수정
              </h3>
              <button
                onClick={() => setShowProfileModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    선수 이름
                  </label>
                  <input
                    type="text"
                    required
                    value={editProfileForm.name}
                    onChange={(e) =>
                      setEditProfileForm({
                        ...editProfileForm,
                        name: e.target.value
                      })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    나이
                  </label>
                  <input
                    type="number"
                    value={editProfileForm.age || ''}
                    onChange={(e) =>
                      setEditProfileForm({
                        ...editProfileForm,
                        age: e.target.value
                      })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F5D061] mb-1">
                    현재 단급
                  </label>
                  <select
                    value={editProfileForm.rank}
                    onChange={(e) =>
                      setEditProfileForm({
                        ...editProfileForm,
                        rank: e.target.value
                      })
                    }
                    className="w-full bg-[#2C1E16] border border-[#D4AF37]/60 rounded-xl px-3 py-2 text-xs text-[#F5D061] font-bold"
                  >
                    {RANKS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    소속 도장 / 학교
                  </label>
                  <input
                    type="text"
                    value={editProfileForm.team}
                    onChange={(e) =>
                      setEditProfileForm({
                        ...editProfileForm,
                        team: e.target.value
                      })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    소속 팀명
                  </label>
                  <input
                    type="text"
                    value={editProfileForm.teamName || ''}
                    onChange={(e) =>
                      setEditProfileForm({
                        ...editProfileForm,
                        teamName: e.target.value
                      })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    관장 성함
                  </label>
                  <input
                    type="text"
                    value={editProfileForm.dojoMaster || ''}
                    onChange={(e) =>
                      setEditProfileForm({
                        ...editProfileForm,
                        dojoMaster: e.target.value
                      })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    지도사범 성함
                  </label>
                  <input
                    type="text"
                    value={editProfileForm.instructor || ''}
                    onChange={(e) =>
                      setEditProfileForm({
                        ...editProfileForm,
                        instructor: e.target.value
                      })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-black bg-[#D4AF37] text-[#0B132B] hover:bg-[#E5C158]"
                >
                  저장 및 반영
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 모달 2: RPG 장비 등록 */}
      {showGearModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#121C38] border border-[#D4AF37] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <h3 className="text-base font-black text-[#F5D061] flex items-center gap-2">
                <Shield className="w-4 h-4" /> 새 RPG 장비 등록
              </h3>
              <button
                onClick={() => setShowGearModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'SHINAI', label: '죽도', status: '사용 중' },
                { key: 'BOGU', label: '호구', status: '주력 사용' },
                { key: 'WEAR', label: '도복·하카마', status: '시합용' }
              ].map((cat) => (
                <button
                  type="button"
                  key={cat.key}
                  onClick={() => {
                    setNewGearCategory(cat.key);
                    setGearForm((prev) => ({ ...prev, status: cat.status }));
                  }}
                  className={`py-2 rounded-xl text-xs font-bold border transition ${
                    newGearCategory === cat.key
                      ? 'bg-[#D4AF37] text-[#0B132B] border-[#F5D061]'
                      : 'bg-[#0B132B] text-slate-400 border-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddGear} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  제품명
                </label>
                <input
                  type="text"
                  required
                  placeholder="장비 제품명 입력"
                  value={gearForm.name}
                  onChange={(e) =>
                    setGearForm({ ...gearForm, name: e.target.value })
                  }
                  className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              {newGearCategory === 'SHINAI' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      재질
                    </label>
                    <select
                      value={gearForm.material}
                      onChange={(e) =>
                        setGearForm({ ...gearForm, material: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                    >
                      <option value="진죽">진죽</option>
                      <option value="계죽">계죽</option>
                      <option value="카본">카본</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      호수
                    </label>
                    <select
                      value={gearForm.size}
                      onChange={(e) =>
                        setGearForm({ ...gearForm, size: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                    >
                      <option value="37">37호</option>
                      <option value="38">38호</option>
                      <option value="39">39호</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      형태
                    </label>
                    <select
                      value={gearForm.shape}
                      onChange={(e) =>
                        setGearForm({ ...gearForm, shape: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                    >
                      <option value="일반형">일반형</option>
                      <option value="동장형">동장형</option>
                      <option value="실전형">실전형</option>
                      <option value="고검형">고검형</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      무게 (g)
                    </label>
                    <input
                      type="number"
                      value={gearForm.weight}
                      onChange={(e) =>
                        setGearForm({ ...gearForm, weight: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              )}

              {newGearCategory === 'BOGU' && (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        부위 (아이콘 연동)
                      </label>
                      <select
                        value={gearForm.part}
                        onChange={(e) =>
                          setGearForm({ ...gearForm, part: e.target.value })
                        }
                        className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="세트">세트</option>
                        <option value="면">면</option>
                        <option value="갑">갑</option>
                        <option value="갑상">갑상</option>
                        <option value="호완">호완</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        사양 (푼수/재질)
                      </label>
                      <input
                        type="text"
                        placeholder="예: 1.5푼 / 사슴가죽"
                        value={gearForm.spec}
                        onChange={(e) =>
                          setGearForm({ ...gearForm, spec: e.target.value })
                        }
                        className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      수선 이력 메모
                    </label>
                    <input
                      type="text"
                      placeholder="예: 호완 손바닥 가죽 교체 완료"
                      value={gearForm.repairMemo}
                      onChange={(e) =>
                        setGearForm({ ...gearForm, repairMemo: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </>
              )}

              {newGearCategory === 'WEAR' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      종류
                    </label>
                    <select
                      value={gearForm.wearType}
                      onChange={(e) =>
                        setGearForm({ ...gearForm, wearType: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                    >
                      <option value="상의">상의 (도복)</option>
                      <option value="하의">하의 (하카마)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      원단
                    </label>
                    <select
                      value={gearForm.fabric}
                      onChange={(e) =>
                        setGearForm({ ...gearForm, fabric: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                    >
                      <option value="정남염">정남염</option>
                      <option value="선염">선염</option>
                      <option value="테트론">테트론</option>
                      <option value="저지">저지</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      사이즈
                    </label>
                    <input
                      type="text"
                      placeholder="4호 / 27호"
                      value={gearForm.wearSize}
                      onChange={(e) =>
                        setGearForm({ ...gearForm, wearSize: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      색상
                    </label>
                    <input
                      type="text"
                      placeholder="진남색"
                      value={gearForm.color}
                      onChange={(e) =>
                        setGearForm({ ...gearForm, color: e.target.value })
                      }
                      className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    구매일
                  </label>
                  <input
                    type="date"
                    value={gearForm.purchaseDate}
                    onChange={(e) =>
                      setGearForm({ ...gearForm, purchaseDate: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    가격 (원)
                  </label>
                  <input
                    type="number"
                    placeholder="85000"
                    value={gearForm.price}
                    onChange={(e) =>
                      setGearForm({ ...gearForm, price: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    초기 상태
                  </label>
                  <select
                    value={gearForm.status}
                    onChange={(e) =>
                      setGearForm({ ...gearForm, status: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white"
                  >
                    {newGearCategory === 'SHINAI' && (
                      <>
                        <option value="사용 중">사용 중</option>
                        <option value="예비용">예비용</option>
                        <option value="수리 대기">수리 대기</option>
                        <option value="파손">파손</option>
                      </>
                    )}
                    {newGearCategory === 'BOGU' && (
                      <>
                        <option value="주력 사용">주력 사용</option>
                        <option value="연습용">연습용</option>
                        <option value="수선 중">수선 중</option>
                        <option value="보관">보관</option>
                      </>
                    )}
                    {newGearCategory === 'WEAR' && (
                      <>
                        <option value="시합용">시합용</option>
                        <option value="연습용">연습용</option>
                        <option value="폐기">폐기</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowGearModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-black bg-[#D4AF37] text-[#0B132B] hover:bg-[#E5C158]"
                >
                  인벤토리에 추가
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 모달 3: 일정 추가 / 수정 */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#121C38] border border-[#D4AF37] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <h3 className="text-base font-black text-[#F5D061] flex items-center gap-2">
                <CalendarIcon className="w-4 h-4" />
                {editingScheduleId ? '일정 수정' : '새 대회 · 훈련 일정 등록'}
              </h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    날짜
                  </label>
                  <input
                    type="date"
                    required
                    value={scheduleForm.date}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, date: e.target.value })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    일정 구분
                  </label>
                  <select
                    value={scheduleForm.category}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        category: e.target.value
                      })
                    }
                    className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="공식 대회">공식 대회</option>
                    <option value="승단 심사">승단 심사</option>
                    <option value="합동 훈련/전지훈련">합동 훈련/전지훈련</option>
                    <option value="장비 점검">장비 점검</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  일정 제목
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 회장기 전국검도대회 / 정기 승단심사"
                  value={scheduleForm.title}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, title: e.target.value })
                  }
                  className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  장소
                </label>
                <input
                  type="text"
                  placeholder="예: 대한검도회 중앙연수원 / 체육관명"
                  value={scheduleForm.location}
                  onChange={(e) =>
                    setScheduleForm({
                      ...scheduleForm,
                      location: e.target.value
                    })
                  }
                  className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  준비물 및 세부 메모
                </label>
                <input
                  type="text"
                  placeholder="예: 계량 08:30, 시합용 39호 죽도 2자루 지참"
                  value={scheduleForm.memo}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, memo: e.target.value })
                  }
                  className="w-full bg-[#0B132B] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-black bg-[#D4AF37] text-[#0B132B] hover:bg-[#E5C158]"
                >
                  일정 저장하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 단체전 3/5/7인조 오더 입력표 컴포넌트
// ============================================================================
function TeamOrderEditor({
  teamSize,
  teamOrder,
  onChangeSize,
  onSelectMySlot,
  onUpdateSlot,
  onToggleTech
}) {
  const summary = {
    ourWins: teamOrder.filter((s) => s.result === 'WIN').length,
    oppWins: teamOrder.filter((s) => s.result === 'LOSS').length,
    ourPts: teamOrder.reduce((acc, s) => acc + (s.ourPoints || []).length, 0),
    oppPts: teamOrder.reduce((acc, s) => acc + (s.oppPoints || []).length, 0)
  };

  return (
    <div className="bg-[#0B132B]/90 border border-[#D4AF37]/40 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 pb-2.5">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#F5D061]" />
          <span className="text-xs font-black text-[#F5D061]">
            단체전 전체 오더 입력표
          </span>
          <div className="flex gap-1 ml-2">
            {[3, 5, 7].map((sz) => (
              <button
                type="button"
                key={sz}
                onClick={() => onChangeSize(sz)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black border ${
                  teamSize === sz
                    ? 'bg-[#D4AF37] text-[#0B132B] border-[#F5D061]'
                    : 'bg-[#121C38] text-slate-300 border-slate-700'
                }`}
              >
                {sz}인조
              </button>
            ))}
          </div>
        </div>
        <div className="text-xs font-bold text-slate-200">
          팀 자동 집계:{' '}
          <span className="text-emerald-400">{summary.ourWins}승</span>{' '}
          <span className="text-rose-400">{summary.oppWins}패</span> · 총 본수{' '}
          <span className="text-[#F5D061]">
            {summary.ourPts} : {summary.oppPts}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {teamOrder.map((slot) => (
          <div
            key={slot.slotIndex}
            className={`p-3 rounded-xl border space-y-2 ${
              slot.isMySlot
                ? 'bg-[#2C1E16]/75 border-[#D4AF37]'
                : 'bg-[#121C38]/90 border-slate-700/80'
            }`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <div className="sm:col-span-2 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#0B132B] text-[#F5D061] text-xs font-black">
                  {slot.position}
                </span>
                <label className="flex items-center gap-1 text-[11px] text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(slot.isMySlot)}
                    onChange={() => onSelectMySlot(slot.slotIndex)}
                    className="accent-[#D4AF37]"
                  />
                  내 출전
                </label>
              </div>

              <input
                type="text"
                value={slot.ourPlayer}
                onChange={(e) =>
                  onUpdateSlot(slot.slotIndex, { ourPlayer: e.target.value })
                }
                placeholder="우리 팀 선수명"
                className="sm:col-span-3 bg-[#0B132B] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />

              <select
                value={slot.result}
                onChange={(e) =>
                  onUpdateSlot(slot.slotIndex, { result: e.target.value })
                }
                className="sm:col-span-2 bg-[#0B132B] border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-bold text-white"
              >
                <option value="WIN">우리 승</option>
                <option value="LOSS">상대 승</option>
                <option value="DRAW">무승부</option>
              </select>

              <input
                type="text"
                value={slot.oppPlayer}
                onChange={(e) =>
                  onUpdateSlot(slot.slotIndex, { oppPlayer: e.target.value })
                }
                placeholder="상대 팀 선수명"
                className="sm:col-span-3 bg-[#0B132B] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />

              <label className="sm:col-span-2 flex items-center justify-end gap-1 text-[11px] text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(slot.isRepresentative)}
                  onChange={(e) =>
                    onUpdateSlot(slot.slotIndex, {
                      isRepresentative: e.target.checked
                    })
                  }
                  className="accent-amber-400"
                />
                대표전
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-emerald-400 font-bold mr-1">우리 득점:</span>
                {TECHNIQUES.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => onToggleTech(slot.slotIndex, 'ourPoints', t)}
                    className={`px-1.5 py-0.5 rounded border ${
                      (slot.ourPoints || []).includes(t)
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-400'
                        : 'bg-[#0B132B] text-slate-400 border-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-rose-400 font-bold mr-1">상대 득점:</span>
                {TECHNIQUES.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => onToggleTech(slot.slotIndex, 'oppPoints', t)}
                    className={`px-1.5 py-0.5 rounded border ${
                      (slot.oppPoints || []).includes(t)
                        ? 'bg-rose-950 text-rose-300 border-rose-400'
                        : 'bg-[#0B132B] text-slate-400 border-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 단체전 전체 오더 스코어보드 뷰어 컴포넌트
// ============================================================================
function TeamOrderScoreboard({ teamOrder = [] }) {
  return (
    <div className="bg-[#0B132B]/90 border border-slate-700/80 rounded-xl overflow-hidden">
      <div className="grid grid-cols-12 bg-[#2C1E16]/80 px-3 py-2 text-[11px] font-black text-[#F5D061] border-b border-slate-700">
        <span className="col-span-2">포지션</span>
        <span className="col-span-3">우리 팀</span>
        <span className="col-span-2 text-center">승패</span>
        <span className="col-span-3">상대 팀</span>
        <span className="col-span-2 text-right">득점 기술</span>
      </div>
      <div className="divide-y divide-slate-800">
        {teamOrder.map((slot) => (
          <div
            key={slot.slotIndex}
            className={`grid grid-cols-12 px-3 py-2 text-xs items-center ${
              slot.isMySlot ? 'bg-[#2C1E16]/45' : ''
            }`}
          >
            <div className="col-span-2 flex items-center gap-1 flex-wrap">
              <span className="font-black text-white">{slot.position}</span>
              {slot.isMySlot && (
                <span className="px-1.5 py-0.2 rounded bg-[#D4AF37] text-[#0B132B] text-[10px] font-black">
                  나
                </span>
              )}
              {slot.isRepresentative && (
                <span className="px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                  대표전
                </span>
              )}
            </div>
            <div className="col-span-3 text-slate-200 font-semibold truncate">
              {slot.ourPlayer}
            </div>
            <div className="col-span-2 text-center">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-black ${
                  slot.result === 'WIN'
                    ? 'bg-emerald-950 text-emerald-300'
                    : slot.result === 'LOSS'
                    ? 'bg-rose-950 text-rose-300'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {slot.result === 'WIN'
                  ? '우리 승'
                  : slot.result === 'LOSS'
                  ? '상대 승'
                  : '무승부'}
              </span>
            </div>
            <div className="col-span-3 text-slate-300 truncate">
              {slot.oppPlayer}
            </div>
            <div className="col-span-2 text-right text-[11px] truncate">
              <span className="text-emerald-400">
                {(slot.ourPoints || []).join('/') || '-'}
              </span>
              <span className="text-slate-600 mx-1">:</span>
              <span className="text-rose-400">
                {(slot.oppPoints || []).join('/') || '-'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
