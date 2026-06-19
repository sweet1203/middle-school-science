import { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Activity,
  CheckSquare,
  Award,
  Calculator,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Play,
  Pause,
  Sun,
  Moon,
  Layers,
  Wind,
  Eye,
  Sparkles,
  RotateCcw,
  Flame,
  BookCheck
} from 'lucide-react';

type ActiveTab = 'concept' | 'lab' | 'ox' | 'advanced';
type ScienceUnit = 'motion' | 'weather' | 'brain';
type OxCategory = '전체 단원' | '기권과 날씨' | '운동과 에너지' | '자극과 반응';
type EnergyType = 'potential' | 'kinetic';

type OxQuestion = {
  readonly id: number;
  readonly category: Exclude<OxCategory, '전체 단원'>;
  readonly question: string;
  readonly isCorrect: boolean;
  readonly explanation: string;
};

type AdvancedQuestion = {
  readonly id: number;
  readonly title: string;
  readonly question: string;
  readonly options: ReadonlyArray<{
    readonly id: string;
    readonly text: string;
  }>;
  readonly answer: string;
  readonly explanation: string;
};

type QuizStats<Question> = {
  readonly solved: number;
  readonly correct: number;
  readonly wrongList: ReadonlyArray<Question>;
};

type CalculationResult =
  | { readonly kind: 'error'; readonly message: string }
  | {
      readonly kind: 'success';
      readonly energyType: EnergyType;
      readonly formula: string;
      readonly value: string;
    };

const oxCategories = ['전체 단원', '운동과 에너지', '기권과 날씨', '자극과 반응'] as const;

// ==========================================
// 1. DATA DEFINITIONS (QUIZZES & MCQS)
// ==========================================

const oxQuizData: ReadonlyArray<OxQuestion> = [
  // [기권과 날씨 단원 - 10문항]
  {
    id: 1,
    category: "기권과 날씨",
    question: "기압은 공기가 단위 넓이에 작용하는 힘으로, 모든 방향에서 같은 크기로 작용하는 힘이다.",
    isCorrect: true,
    explanation: "기압은 공기가 상하좌우 모든 방향으로 균일하게 작용하는 압력입니다. 특정 방향으로만 작용하지 않습니다."
  },
  {
    id: 2,
    category: "기권과 날씨",
    question: "토리첼리의 실험에서 수은이 담긴 유리관을 비스듬히 기울이면 수은 기둥의 수직 높이는 76cm보다 낮아진다.",
    isCorrect: false,
    explanation: "유리관을 기울이거나 굵기를 다르게 해도 수은 기둥의 '수직 높이'는 1기압 하에서 항상 약 76cm로 일정하게 유지됩니다."
  },
  {
    id: 3,
    category: "기권과 날씨",
    question: "대기의 대부분은 지표면 부근에 모여 있어서, 지표에서 위로 높이 올라갈수록 기압은 급격히 낮아지는 특성이 있다.",
    isCorrect: true,
    explanation: "중력 때문에 대기 공기의 대부분이 지표면 부근에 분포하므로, 고도가 높아질수록 공기가 희박해져 기압이 급격하게 낮아집니다."
  },
  {
    id: 4,
    category: "기권과 날씨",
    question: "바람은 항상 기압이 낮은 저기압 지역에서 기압이 높은 고기압 지역으로 공기가 이동하는 현상이다.",
    isCorrect: false,
    explanation: "바람은 언제나 공기가 밀집되어 기압이 높은 '고기압' 지역에서 공기가 상대적으로 부족한 '저기압' 지역으로 불어 나갑니다."
  },
  {
    id: 5,
    category: "기권과 날씨",
    question: "낮에는 육지가 바다보다 더 빨리 가열되므로 저기압이 형성되어 바다에서 육지로 불어오는 해풍이 분다.",
    isCorrect: true,
    explanation: "낮에는 비열이 작은 육지가 쉽게 뜨거워져 상승 기류(저기압)가 발생하므로, 상대적으로 고기압인 바다에서 육지 쪽으로 해풍이 붑니다."
  },
  {
    id: 6,
    category: "기권과 날씨",
    question: "양쯔강 기단은 고온 다습한 성질을 가지고 있으며, 우리나라의 한여름 무더위를 몰고 오는 기단이다.",
    isCorrect: false,
    explanation: "우리나라의 여름 무더위는 북태평양 기단(고온 다습)의 영향입니다. 양쯔강 기단은 온난 건조하며 봄과 가을에 주로 영향을 줍니다."
  },
  {
    id: 7,
    category: "기권과 날씨",
    question: "한랭 전선은 찬 공기가 따뜻한 공기 밑으로 급격히 파고들 때 형성되며 전선 뒤쪽에 좁은 구역의 소나기성 비를 내린다.",
    isCorrect: true,
    explanation: "한랭 전선은 전선면 경사가 급하여 적운형 구름을 발달시키고, 전선 통과 면 뒤쪽에 좁은 소나기 구역을 형성하며 통과 후 기온이 급격히 내려갑니다."
  },
  {
    id: 8,
    category: "기권과 날씨",
    question: "온난 전선은 따뜻한 공기가 찬 공기를 타고 오를 때 생기며 전선 통과 후 기온이 낮아진다.",
    isCorrect: false,
    explanation: "온난 전선은 통과 후 따뜻한 성질의 공기가 유입되므로 기온이 이전보다 따뜻하게 상승하게 됩니다."
  },
  {
    id: 9,
    category: "기권과 날씨",
    question: "고기압 중심부에서는 하강 기류가 발달하여 구름이 사라지고 대체로 날씨가 맑다.",
    isCorrect: true,
    explanation: "고기압은 중심에서 하강 기류가 흐르므로 공기가 압축되며 온도가 올라 이슬점이 멀어지므로 구름이 소멸하고 맑아집니다."
  },
  {
    id: 10,
    category: "기권과 날씨",
    question: "우리나라 온대 저기압은 서쪽에서 동쪽으로 이동하는 편서풍의 영향으로 일기 변화를 일으킨다.",
    isCorrect: true,
    explanation: "우리나라는 중위도 지역에 위치하여 상공의 강한 편서풍을 타므로 온대 저기압이나 전선 등이 서쪽에서 동쪽으로 이동하며 날씨가 변합니다."
  },

  // [운동과 에너지 단원 - 10문항]
  {
    id: 11,
    category: "운동과 에너지",
    question: "다중 섬광 사진이나 연속 사진에서 물체 사이의 간격이 넓을수록 물체의 속력이 빠르다는 것을 의미한다.",
    isCorrect: true,
    explanation: "사진의 시간 간격은 일정하므로, 이웃한 물체 사이의 간격(이동 거리)이 넓을수록 속력이 더 빠릅니다."
  },
  {
    id: 12,
    category: "운동과 에너지",
    question: "등속 운동은 시간에 따라 물체의 속력이 일정하게 증가하는 운동이다.",
    isCorrect: false,
    explanation: "등속 운동은 속력이 '일정하게 유지'되는 운동입니다. 속력이 증가하는 운동은 자유 낙하 운동 등 가속도 운동입니다."
  },
  {
    id: 13,
    category: "운동과 에너지",
    question: "공기 저항이 없는 진공 상태에서는 무거운 쇠구슬이 가벼운 깃털보다 중력을 더 많이 받아 먼저 떨어진다.",
    isCorrect: false,
    explanation: "공기 저항이 없는 진공에서는 질량에 관계없이 중력 가속도(9.8 m/s2)가 동일하게 적용되므로 두 물체는 동시에 바닥에 떨어집니다."
  },
  {
    id: 14,
    category: "운동과 에너지",
    question: "가방을 메고 가만히 제자리에 서 있거나 가방을 든 채 수평 방향으로 걸어가는 것은 과학적으로 한 일의 양이 0 J이다.",
    isCorrect: true,
    explanation: "서 있는 경우는 이동 거리가 0이고, 수평으로 걸어갈 때는 작용한 힘(위쪽)과 이동 방향(수평)이 수직이므로 과학적인 일은 모두 0 J입니다."
  },
  {
    id: 15,
    category: "운동과 에너지",
    question: "물체를 천천히 들어 올릴 때 중력에 대해 해 준 일의 양은 물체의 중력에 의한 위치 에너지로 전환된다.",
    isCorrect: true,
    explanation: "외부에서 물체를 들어 올려준 일의 양만큼 물체의 에너지가 증가하며, 이 증가한 에너지가 바로 위치 에너지입니다."
  },
  {
    id: 16,
    category: "운동과 에너지",
    question: "운동 에너지나 위치 에너지를 계산할 때, 문제 속 질량 단위가 g(그램)이면 변환 없이 그대로 수식에 대입하면 된다.",
    isCorrect: false,
    explanation: "에너지 계산 공식의 질량 단위 표준은 반드시 kg(킬로그램)입니다. 따라서 g 단위는 반드시 1000으로 나누어 kg으로 고쳐야 합니다."
  },
  {
    id: 17,
    category: "운동과 에너지",
    question: "물체가 자유 낙하 할 때 중력이 물체에 해 준 일의 양은 고스란히 물체의 운동 에너지로 전환된다.",
    isCorrect: true,
    explanation: "자유 낙하하는 물체는 낙하하면서 중력이 일을 해 주며, 이 일은 물체의 속력을 빠르게 하는 운동 에너지로 변하게 됩니다."
  },
  {
    id: 18,
    category: "운동과 에너지",
    question: "운동 에너지는 물체의 질량에 비례하고, 속력 자체의 크기에 정비례한다.",
    isCorrect: false,
    explanation: "운동 에너지는 질량에는 비례하지만, 속력이 아닌 '속력의 제곱(v²)'에 정비례합니다."
  },
  {
    id: 19,
    category: "운동과 에너지",
    question: "자동차가 달리다가 제동 장치를 밟을 때 밀려나는 제동 거리는 자동차 운동 속력의 제곱에 비례하여 늘어난다.",
    isCorrect: true,
    explanation: "제동거리는 브레이크가 해 준 일의 양이며 이는 운동 에너지와 같습니다. 운동 에너지가 속력의 제곱에 비례하므로 제동거리도 속력 제곱에 비례해 급격히 증가합니다."
  },
  {
    id: 20,
    category: "운동과 에너지",
    question: "일과 에너지는 단위를 공유하며 서로 상호 간에 전환될 수 있는 성질을 가진다.",
    isCorrect: true,
    explanation: "일과 에너지는 모두 J(줄) 단위를 사용하며, 일을 해 주면 에너지가 증가하고 에너지를 소모하면 일을 할 수 있어 서로 전환됩니다."
  },

  // [자극과 반응 단원 - 10문항]
  {
    id: 21,
    category: "자극과 반응",
    question: "갑자기 주변이 밝아지면 동공의 크기가 작아지는데, 이는 홍채가 확장되어 나타나는 현상이다.",
    isCorrect: true,
    explanation: "주변이 밝아지면 눈에 빛이 너무 많이 들어오지 않도록 홍채 면적이 넓어지며(확장) 구멍인 동공의 크기를 축소시킵니다."
  },
  {
    id: 22,
    category: "자극과 반응",
    question: "가까운 스마트폰 화면을 볼 때, 우리 눈의 수정체는 초점을 맞추기 위해 이전보다 더 두꺼워진다.",
    isCorrect: true,
    explanation: "가까운 곳을 볼 때는 굴절률을 높여야 하므로 수정체가 두꺼워지고, 먼 곳을 볼 때는 수정체가 얇아집니다."
  },
  {
    id: 23,
    category: "자극과 반응",
    question: "망막에서 시각 신경이 다발로 모여 나가는 통로인 '맹점'은 시각 세포가 없어서 상이 맺혀도 보이지 않는다.",
    isCorrect: true,
    explanation: "맹점에는 빛을 감지하는 시각 세포가 아예 존재하지 않는 신경 통로이므로 상이 맺혀도 시각이 성립되지 않습니다."
  },
  {
    id: 24,
    category: "자극과 반응",
    question: "눈으로 본 시각 자극 정보는 시각 세포와 시각 신경을 거쳐 척수로 들어가 최종적으로 어떤 물체인지 조절되고 인지된다.",
    isCorrect: false,
    explanation: "감각 기관을 통해 들어온 감각 정보는 척수가 아니라 중추신경계의 최고 사령탑인 '대뇌'로 이동하여 종합 분석 및 인지됩니다."
  },
  {
    id: 25,
    category: "자극과 반응",
    question: "무릎뼈 아래를 치면 다리가 저절로 올라가는 무릎 반사는 대뇌의 판단 과정을 거치지 않는 무조건 반사이다.",
    isCorrect: true,
    explanation: "위험으로부터 몸을 지키기 위한 무조건 반사는 대뇌의 의식적인 판단을 거치지 않으므로 반응 속도가 훨씬 빠르며 중추는 척수입니다."
  },
  {
    id: 26,
    category: "자극과 반응",
    question: "사람의 피부 감각점 중에는 차가움을 느끼는 냉점의 분포 개수가 언제나 아픔을 느끼는 통점의 개수보다 많다.",
    isCorrect: false,
    explanation: "피부 감각점 중에서 우리 몸을 보호하기 위해 가장 많이 밀집되어 있는 감각점은 통증을 느끼는 '통점'입니다."
  },
  {
    id: 27,
    category: "자극과 반응",
    question: "뉴런에서 가지돌기는 다른 뉴런이나 기관으로 자극 신호를 전달하는 역할을 한다.",
    isCorrect: false,
    explanation: "가지돌기는 자극을 받아들이는 수신 장치이며, 자극을 다른 뉴런이나 기관으로 전달(송신)하는 장치는 축삭돌기입니다."
  },
  {
    id: 28,
    category: "자극과 반응",
    question: "뜨거운 주전자에 손이 닿았을 때 자신도 모르게 손을 떼는 반사의 경로에는 척수가 중추 역할을 한다.",
    isCorrect: true,
    explanation: "뜨거운 물체나 날카로운 물체에 몸이 닿아 회피하는 회피 반사는 대뇌의 지배 없이 척수가 중추가 되어 신속하게 지시를 내립니다."
  },
  {
    id: 29,
    category: "자극과 반응",
    question: "교감 신경은 소화 운동을 촉진시키고 심장 박동을 억제하여 우리 몸을 휴식 상태로 유도한다.",
    isCorrect: false,
    explanation: "교감 신경은 비상, 긴장 상태에 몸을 대비시키므로 심장 박동을 촉진하고 호흡을 가쁘게 하며 소화 기능을 억제합니다. 휴식 유도는 부교감 신경의 역할입니다."
  },
  {
    id: 30,
    category: "자극과 반응",
    question: "뇌 중에서 소뇌는 근육 운동을 조절하고 몸의 자세와 균형을 유지하여 평형 감각을 관장한다.",
    isCorrect: true,
    explanation: "소뇌는 귀의 반고리관 및 전정기관의 균형 정보와 연동하여 정밀한 움직임과 자세 제어 및 평형을 유지합니다."
  }
];

// 30 Advanced Multiple-Choice Questions Divided by Topic (10 questions per set)
const advancedQuestionsData: Record<ScienceUnit, ReadonlyArray<AdvancedQuestion>> = {
  motion: [
    {
      id: 1,
      title: "평균 속력의 계산",
      question: "어느 자동차가 길이가 2000m인 다리를 통과하는 데 1분 40초가 걸렸습니다. 이 자동차가 다리를 통과하는 동안의 평균 속력은 몇 m/s입니까? (단, 자동차 자체의 길이는 무시합니다.)",
      options: [
        { id: "1", text: "10 m/s" },
        { id: "2", text: "20 m/s" },
        { id: "3", text: "30 m/s" },
        { id: "4", text: "40 m/s" },
        { id: "5", text: "50 m/s" }
      ],
      answer: "2",
      explanation: "걸린 시간인 1분 40초를 초 단위로 환산하면 100초입니다. 속력 = 이동 거리 / 걸린 시간이므로, 2000m / 100s = 20 m/s가 됩니다."
    },
    {
      id: 2,
      title: "구간별 평균 속력 적용",
      question: "어떤 자동차가 시속 60km/h의 속력으로 1시간 동안 달린 다음, 속력을 줄여 시속 30km/h의 속력으로 2시간 동안 계속 달렸습니다. 3시간 동안 이 자동차의 전체 평균 속력은 몇 km/h입니까?",
      options: [
        { id: "1", text: "30 km/h" },
        { id: "2", text: "35 km/h" },
        { id: "3", text: "40 km/h" },
        { id: "4", text: "45 km/h" },
        { id: "5", text: "50 km/h" }
      ],
      answer: "3",
      explanation: "첫 1시간 동안 60km 이동, 다음 2시간 동안 30km/h × 2h = 60km 이동하여 총 120km를 움직였습니다. 전체 평균 속력 = 120km / 3h = 40 km/h가 됩니다."
    },
    {
      id: 3,
      title: "등속 운동의 두 그래프 판별",
      question: "시간에 따라 속력이 일정한 '등속 운동'을 바르게 나타낸 그래프 조합은 무엇입니까?",
      options: [
        { id: "1", text: "[시간-이동거리] 수평선, [시간-속력] 기울어진 직선" },
        { id: "2", text: "[시간-이동거리] 기울어진 직선, [시간-속력] 수평선" },
        { id: "3", text: "[시간-이동거리] 기울어진 직선, [시간-속력] 기울어진 직선" },
        { id: "4", text: "[시간-이동거리] 수평선, [시간-속력] 수평선" }
      ],
      answer: "2",
      explanation: "등속 운동에서는 같은 시간 동안 이동한 거리가 일정하므로 [시간-이동거리] 그래프는 원점을 지나며 기울기가 일정한 직선이고, 속력이 시간에 따라 변하지 않으므로 [시간-속력] 그래프는 시간축과 나란한 수평선 모양이 됩니다."
    },
    {
      id: 4,
      title: "진공 낙하 시 질량과의 관계",
      question: "진공 상태인 유리관 속에서 무거운 쇠구슬과 가벼운 깃털을 동시에 떨어뜨렸을 때 일어나는 현상에 대한 설명으로 옳은 것은?",
      options: [
        { id: "1", text: "쇠구슬이 무거우므로 지표에 먼저 도달한다." },
        { id: "2", text: "깃털에는 중력이 작용하지 않아 우주처럼 떠다닌다." },
        { id: "3", text: "질량과 관계없이 두 물체의 속력이 1초마다 9.8m/s씩 빨라져 동시에 바닥에 도달한다." },
        { id: "4", text: "깃털은 공기 저항이 없으면 중력이 증폭되어 쇠구슬보다 일찍 도달한다." }
      ],
      answer: "3",
      explanation: "진공 상태에서는 공기 저항이 없으므로 오직 중력만 작용합니다. 낙하하는 모든 물체는 질량에 상관없이 1초당 속력 변화가 약 9.8m/s씩 늘어나는 자유 낙하 운동을 하므로 동시에 바닥에 도달합니다."
    },
    {
      id: 5,
      title: "중력에 대해 한 일의 양",
      question: "질량이 2kg인 상자를 일정한 속력으로 들어 올려 1m 높이의 책상 선반 위에 올려놓았을 때, 이 상자를 들어 올리는 데 한 과학적인 일의 양은 얼마입니까? (단, 중력 가속도 상수는 9.8N/kg으로 계산합니다.)",
      options: [
        { id: "1", text: "2 J" },
        { id: "2", text: "9.8 J" },
        { id: "3", text: "19.6 J" },
        { id: "4", text: "39.2 J" }
      ],
      answer: "3",
      explanation: "중력에 대해 한 일의 양(W) = 무게(9.8 × 질량) × 높이(h)입니다. W = 9.8 × 2kg × 1m = 19.6 J이 됩니다."
    },
    {
      id: 6,
      title: "에너지 비례 법칙 적용",
      question: "어느 빗면 높이 1m인 곳에 무게 10N인 쇠구슬을 놓았더니 빗면을 내려와 수평면에 정지해 있는 나무 도막을 2m 밀어냈습니다. 만약 쇠구슬의 무게를 20N(2배)으로 하고, 빗면 높이를 2m(2배)로 변경한다면 나무 도막은 몇 m 이동하겠습니까? (단, 모든 마찰은 무시합니다.)",
      options: [
        { id: "1", text: "2 m" },
        { id: "2", text: "4 m" },
        { id: "3", text: "8 m" },
        { id: "4", text: "16 m" }
      ],
      answer: "3",
      explanation: "중력에 의한 위치 에너지는 질량(또는 무게)과 높이에 각각 비례합니다. 무게가 2배, 높이가 2배가 되었으므로 처음 위치 에너지는 총 2 × 2 = 4배가 됩니다. 나무 도막의 이동 거리 또한 4배가 되어, 2m × 4 = 8m 이동합니다."
    },
    {
      id: 7,
      title: "다중 섬광 사진의 분석",
      question: "일정한 시간 간격인 0.1초마다 물체의 운동을 촬영한 다중 섬광 사진이 있습니다. 연속한 물체 사진 사이의 간격이 5cm에서 8cm, 11cm로 증가하고 있을 때, 이 물체의 운동 상태에 대한 올바른 설명은?",
      options: [
        { id: "1", text: "속력이 일정한 등속 운동을 하고 있다." },
        { id: "2", text: "속력이 일정하게 증가하는 운동을 하고 있다." },
        { id: "3", text: "속력이 일정하게 감소하는 운동을 하고 있다." },
        { id: "4", text: "물체에 작용하는 힘이 0인 상태의 운동이다." }
      ],
      answer: "2",
      explanation: "0.1초 동안 이동한 거리(타점 간격)가 점점 증가하므로 속력이 계속 빨라지는 운동을 의미합니다. 힘이 지속적으로 작용하고 있습니다."
    },
    {
      id: 8,
      title: "자유 낙하 속력 변화 공식",
      question: "지표면 근처에서 가만히 놓아 자유 낙하하는 쇠구슬이 있습니다. 공기 저항이 없을 때 낙하하기 시작한 지 정확히 3초가 지난 시점의 속력은 몇 m/s입니까?",
      options: [
        { id: "1", text: "9.8 m/s" },
        { id: "2", text: "19.6 m/s" },
        { id: "3", text: "29.4 m/s" },
        { id: "4", text: "39.2 m/s" }
      ],
      answer: "3",
      explanation: "자유 낙하 하는 물체의 속력 v는 시간 t에 대해 v = 9.8 × t 입니다. 3초 시점이므로 9.8 × 3 = 29.4 m/s가 됩니다."
    },
    {
      id: 9,
      title: "제동 거리의 비례식",
      question: "고속도로를 10m/s로 달리던 자동차가 브레이크를 밟았을 때 밀려난 제동 거리가 5m였습니다. 이 자동차가 30m/s(3배 속력)로 달리다가 동일한 세기로 브레이크를 밟으면 제동 거리는 몇 m가 되겠습니까?",
      options: [
        { id: "1", text: "15 m" },
        { id: "2", text: "25 m" },
        { id: "3", text: "45 m" },
        { id: "4", text: "90 m" }
      ],
      answer: "3",
      explanation: "자동차의 제동 거리는 자동차가 가지고 있던 운동 에너지에 비례합니다. 운동 에너지는 속력의 제곱(v²)에 비례하므로 속력이 3배가 되면 에너지는 9배(3의 제곱)가 됩니다. 따라서 제동 거리도 9배가 되어 5m × 9 = 45m가 됩니다."
    },
    {
      id: 10,
      title: "운동 에너지의 정량 대입",
      question: "질량이 100g인 야구공이 20m/s의 일정한 속력으로 날아가고 있습니다. 이 야구공이 가진 운동 에너지는 몇 J입니까?",
      options: [
        { id: "1", text: "2 J" },
        { id: "2", text: "20 J" },
        { id: "3", text: "200 J" },
        { id: "4", text: "2000 J" }
      ],
      answer: "2",
      explanation: "질량 m은 반드시 kg이어야 하므로 100g = 0.1kg입니다. 운동 에너지 공식 Ek = 1/2 * m * v² 에 대입하면, 1/2 × 0.1kg × (20m/s)² = 0.5 × 0.1 × 400 = 20 J이 됩니다."
    }
  ],
  weather: [
    {
      id: 11,
      title: "기울기와 굵기에 따른 기압",
      question: "토리첼리의 기압 측정 실험에서 사용한 유리관의 굵기를 2배 더 두껍게 만들고 수평면에 대해 30도 비스듬히 기울였을 때, 수은 기둥의 '수직 높이(h)'는 어떻게 변화하겠습니까?",
      options: [
        { id: "1", text: "기울였으므로 수직 높이가 76cm보다 많이 낮아진다." },
        { id: "2", text: "유리관이 굵어졌으므로 관내 기둥의 수직 높이가 76cm보다 높아진다." },
        { id: "3", text: "굵기나 기울임에 상관없이 수직 높이는 76cm로 일정하게 유지된다." },
        { id: "4", text: "수은 대신 물을 사용해도 기둥 높이는 똑같이 76cm가 된다." }
      ],
      answer: "3",
      explanation: "토리첼리 실험에서 수은 기둥이 누르는 압력은 외부 대기압과 평형을 이룹니다. 따라서 유리관의 굵기, 모양, 기울기에 전혀 영향을 받지 않으며 수직 높이는 언제나 1기압 하에서 76cm로 일정합니다."
    },
    {
      id: 12,
      title: "전선 구름과 날씨 비교",
      question: "다음 보기 중 온난 전선에 대한 올바른 설명만을 묶은 것은 무엇입니까? \n[ㄱ. 전선면 경사가 완만하다  ㄴ. 소나기성 비가 내린다  ㄷ. 층운형 구름이 생긴다  ㄹ. 전선 통과 후 기온이 낮아진다]",
      options: [
        { id: "1", text: "ㄱ, ㄴ" },
        { id: "2", text: "ㄱ, ㄷ" },
        { id: "3", text: "ㄴ, ㄹ" },
        { id: "4", text: "ㄷ, ㄹ" }
      ],
      answer: "2",
      explanation: "온난 전선은 따뜻한 공기가 찬 공기 위를 완만하게 타고 오르기 때문에 (ㄱ) 경사면이 완만하고, (ㄷ) 넓은 지역에 지속적인 비를 내리는 층운형 구름이 발달합니다. 통과 후에는 따뜻한 공기가 유입되므로 기온이 상승하게 됩니다."
    },
    {
      id: 13,
      title: "해안가 일주 순환 풍향",
      question: "한여름 맑게 갠 날 낮 시간대에 해안가 근처에서 불어오는 바람(해풍)의 특징을 공기의 온도차와 압력차의 인과관계로 바르게 매칭한 것은?",
      options: [
        { id: "1", text: "바다가 육지보다 빨리 뜨거워져 상승기류가 발생하고, 이로 인해 바다에서 육지로 바람이 분다." },
        { id: "2", text: "육지가 바다보다 빨리 뜨거워져 상승기류가 발생하고, 저기압이 형성되어 바다에서 육지로 바람이 분다." },
        { id: "3", text: "육지가 빨리 식어 하강기류가 발달하고, 육지가 고기압이 되어 육지에서 바다로 바람이 분다." },
        { id: "4", text: "바다의 비열이 작아 급격히 가열되므로 육지에서 바다로 바람이 분다." }
      ],
      answer: "2",
      explanation: "비열이 작은 육지가 낮 동안 태양열에 의해 바다보다 빨리 뜨거워지므로, 공기가 상승하여 육지가 저기압이 됩니다. 이에 따라 상대적으로 고기압인 바다에서 육지 방향으로 불어오는 '해풍'이 발생합니다."
    },
    {
      id: 14,
      title: "고도 상승과 기압의 변화",
      question: "대부분의 대기 질량은 지구 중력 때문에 지표 근처에 밀집되어 있습니다. 이에 따라 고도가 높아질수록 기압이 어떻게 변화하는지 바르게 기술한 것은?",
      options: [
        { id: "1", text: "우주 공간에 가까워지므로 기압이 일정하게 증가한다." },
        { id: "2", text: "공기가 희박해지므로 기압이 아주 급격히 감소한다." },
        { id: "3", text: "온도가 낮아져 밀도가 늘어나므로 기압이 증가한다." },
        { id: "4", text: "구름이 많이 발달하는 상공에서는 기압이 일정하게 유지된다." }
      ],
      answer: "2",
      explanation: "대기 질량의 99% 이상이 하층부에 쏠려 있어 고도가 상승할수록 대기 분자 수가 기하급수적으로 줄어들며, 이로 인해 기압은 매우 급격하게 낮아지게 됩니다."
    },
    {
      id: 15,
      title: "바람의 풍향 결정 원인",
      question: "두 지역 사이의 기압 차이로 인해 불어오는 바람의 방향과 속도에 관한 설명으로 가장 올바른 것은?",
      options: [
        { id: "1", text: "저기압 중심에서 고기압 중심으로 불며, 기압 차가 클수록 강해진다." },
        { id: "2", text: "고기압 중심에서 저기압 중심으로 불며, 기압 차가 클수록 강해진다." },
        { id: "3", text: "지표면 온도차가 없을 때 바람은 가장 강하게 생성된다." },
        { id: "4", text: "공기의 하강 기류가 발달한 저기압 중심으로 사방에서 불어 들어간다." }
      ],
      answer: "2",
      explanation: "바람은 공기가 밀집해 누르는 압력이 큰 고기압에서 상대적으로 비어 있는 저기압 방향으로 불어 가며, 두 지역의 기압 차이(경사)가 크고 급할수록 풍속은 더 세집니다."
    },
    {
      id: 16,
      title: "우리나라 영향 사대 기단",
      question: "한여름철 무덥고 습한 북태평양 고기압의 지배를 받을 때 작용하는 기단의 명칭과 성질을 올바르게 매치한 것은?",
      options: [
        { id: "1", text: "시베리아 기단 - 한랭 건조" },
        { id: "2", text: "오호츠크해 기단 - 한랭 다습" },
        { id: "3", text: "북태평양 기단 - 고온 다습" },
        { id: "4", text: "양쯔강 기단 - 온난 건조" }
      ],
      answer: "3",
      explanation: "우리나라 여름에 강력한 찜통 더위와 다습함을 몰고 오는 기단은 남동쪽 바다 위에 서식하는 북태평양 기단(고온 다습)입니다."
    },
    {
      id: 17,
      title: "한랭 전선의 구름과 하강 기온",
      question: "한랭 전선이 통과한 직후 특정 관측소에서 나타날 날씨 변화의 특징을 모두 고른 것은?",
      options: [
        { id: "1", text: "층운형 구름이 오고 가랑비가 지속되며 기온이 따뜻해진다." },
        { id: "2", text: "적운형 구름이 지나가고 소나기가 내린 후 기온이 급격히 낮아진다." },
        { id: "3", text: "날씨가 맑게 개며 기온이 서서히 올라가 한낮 기온을 회복한다." },
        { id: "4", text: "풍향이 남동풍에서 남서풍으로 변하며 비 구름이 동쪽으로 유입된다." }
      ],
      answer: "2",
      explanation: "한랭 전선은 통과 속도가 매우 빠르고 전선 후면에 수직으로 발달한 적운형 소나기 구름을 동반하므로, 통과 즉시 소나기가 쏟아진 후 찬 공기 유입으로 기온이 급락합니다."
    },
    {
      id: 18,
      title: "온대 저기압 일기 전선면 구조",
      question: "중위도 지방에서 발생하여 편서풍을 타고 서에서 동으로 이동하는 온대 저기압의 중심 남쪽 전선 구조 배치 순서로 옳은 것은?",
      options: [
        { id: "1", text: "서쪽에 온난 전선, 동쪽에 한랭 전선이 결합되어 있다." },
        { id: "2", text: "동쪽에 온난 전선, 서쪽에 한랭 전선이 결합되어 있다." },
        { id: "3", text: "가운데 정체 전선을 두고 한랭과 온난 전선이 평행하게 배열된다." },
        { id: "4", text: "전선 구조 없이 단독 저기압 형태로만 편서풍 상공에 분포한다." }
      ],
      answer: "2",
      explanation: "온대 저기압은 중심에서 남동(동)쪽으로 온난 전선이 뻗어 있고, 남서(서)쪽으로 한랭 전선이 연결된 구조를 띱니다. 이동 시 편서풍의 영향으로 서에서 동으로 지나갑니다."
    },
    {
      id: 19,
      title: "수은주 대신 물을 사용할 때",
      question: "토리첼리는 밀도가 큰 수은(밀도 약 13.6 g/cm³)을 사용해 76cm 높이로 기압을 측정했습니다. 만약 밀도가 1 g/cm³인 순수한 물을 사용하여 동일한 기압 실험을 수행한다면 기압을 나타내는 기둥의 높이는 대략 어느 정도가 되겠습니까?",
      options: [
        { id: "1", text: "밀도가 더 작으므로 수은과 똑같은 76cm가 된다." },
        { id: "2", text: "수은의 밀도가 약 13.6배 크므로 물기둥은 약 13.6cm로 줄어든다." },
        { id: "3", text: "수은보다 밀도가 약 13.6배 작으므로 물기둥의 높이는 약 10.3m (1030cm)가 된다." },
        { id: "4", text: "물의 부착력과 기화 압력 때문에 기둥이 아예 형성되지 않는다." }
      ],
      answer: "3",
      explanation: "기압 기둥의 높이는 액체의 밀도에 반비례합니다. 물은 수은보다 밀도가 약 13.6배 작으므로, 대기압과 평형을 이루기 위해서는 76cm × 13.6 = 약 10.3m (1030cm) 높이의 거대한 관이 필요하게 됩니다."
    },
    {
      id: 20,
      title: "고기압과 저기압의 기류와 날씨",
      question: "북반구 고기압과 저기압 중심 부근에서의 수평 바람 방향과 수직 기류 및 지상 날씨를 바르게 연결한 것은?",
      options: [
        { id: "1", text: "고기압: 바람이 시계 방향으로 불어 들어가고 상승 기류가 발달하여 흐리다." },
        { id: "2", text: "저기압: 바람이 반시계 방향으로 불어 들어오고 상승 기류가 발달하여 흐리다." },
        { id: "3", text: "고기압: 바람이 반시계 방향으로 불어 나가고 하강 기류가 발달하여 맑다." },
        { id: "4", text: "저기압: 바람이 시계 방향으로 불어 나가며 하강 기류로 인해 맑다." }
      ],
      answer: "2",
      explanation: "북반구 저기압 중심에서는 바람이 시계 반대 방향으로 불어 들어오며 중심에서 상승 기류가 발달하므로 단열 팽창에 의해 구름이 생겨 날씨가 흐립니다. 고기압은 시계 방향으로 불어 나가며 하강 기류로 날씨가 맑습니다."
    }
  ],
  brain: [
    {
      id: 21,
      title: "눈의 밝기 조절",
      question: "어두운 영화관 안에서 스마트폰 화면을 보다가 갑자기 영화관 상영관 전체 불이 켜졌을 때, 우리 눈에서 즉각적으로 일어나는 홍채와 동공의 조절 반응은 무엇입니까?",
      options: [
        { id: "1", text: "홍채 면적이 넓어져(확장) 동공이 축소된다." },
        { id: "2", text: "홍채 면적이 좁아져(수축) 동공이 확대된다." },
        { id: "3", text: "수정체가 두꺼워져 빛을 더 많이 받아들인다." },
        { id: "4", text: "수정체가 얇아져 밝은 빛을 확산시킨다." }
      ],
      answer: "1",
      explanation: "어두운 곳에서 밝은 곳으로 노출되면 눈으로 들어오는 빛의 양을 즉시 줄여야 하므로, 홍채의 면적이 넓어져(확장) 가운데 구멍인 동공의 크기를 축소시킵니다."
    },
    {
      id: 22,
      title: "눈의 거리 조절",
      question: "먼 산을 바라보다가 손에 들고 있는 스마트폰 화면을 갑자기 가까이서 바라볼 때, 우리 눈의 조절 메커니즘을 바르게 설명한 것은?",
      options: [
        { id: "1", text: "수정체가 얇아져서 빛의 굴절률을 줄인다." },
        { id: "2", text: "수정체가 두꺼워져서 빛의 굴절률을 높여 초점을 맞춘다." },
        { id: "3", text: "망막이 앞쪽으로 이동하여 초점을 강제로 맞춘다." },
        { id: "4", text: "동공이 최대로 확장되어 들어오는 빛을 늘린다." }
      ],
      answer: "2",
      explanation: "가까운 곳을 볼 때는 굴절률을 크게 해야 선명한 상이 맺히므로, 수정체 주변 모양체근이 수축하여 수정체가 두꺼워지는 조절 반응이 일어납니다."
    },
    {
      id: 23,
      title: "망막과 황반, 맹점의 원리",
      question: "눈의 망막(Retina) 구조 중 시각 세포가 집중적으로 밀집되어 가장 선명하고 정확한 상이 맺히는 부위와, 시각 신경 통로로 사용되어 시각 세포가 전혀 없는 부위를 순서대로 옳게 짝지은 것은?",
      options: [
        { id: "1", text: "각막 - 맹점" },
        { id: "2", text: "황반 - 맹점" },
        { id: "3", text: "맥락막 - 황반" },
        { id: "4", text: "황반 - 수정체" }
      ],
      answer: "2",
      explanation: "시각 세포가 가장 많이 밀집되어 상이 가장 뚜렷하게 인지되는 곳을 '황반'이라 하고, 신경 통로라 시각 세포가 전혀 없어 상이 맺혀도 보이지 않는 곳을 '맹점'이라고 합니다."
    },
    {
      id: 24,
      title: "소리 자극의 청각 전달 순서",
      question: "귓바퀴로 모인 소리(음파) 자극이 뇌(대뇌)에 도달하기까지의 공기 압력 전달과 전기 신호의 변환 과정을 순서대로 바르게 배열한 것은?",
      options: [
        { id: "1", text: "귓바퀴 → 고막 → 달팽이관 → 귓속뼈 → 청각신경 → 대뇌" },
        { id: "2", text: "귓바퀴 → 고막 → 귓속뼈 → 달팽이관(청각세포) → 청각신경 → 대뇌" },
        { id: "3", text: "귓바퀴 → 반고리관 → 달팽이관 → 귓속뼈 → 전정기관 → 대뇌" },
        { id: "4", text: "귓바퀴 → 유스타키오관 → 달팽이관 → 청각신경 → 고막 → 대뇌" }
      ],
      answer: "2",
      explanation: "음파는 고막을 진동시키고, 귓속뼈(지렛대 역할)가 이 진동을 증폭시킵니다. 달팽이관의 림프액이 흔들리며 청각세포를 자극하고, 이 자극이 청각신경을 거쳐 대뇌에 도달해 소리를 듣게 됩니다."
    },
    {
      id: 25,
      title: "귀의 평형 및 위치 감각",
      question: "우리가 눈을 감고 있어도 몸이 기울어지거나 돌고 있는 상태(회전)를 정확하게 감지할 수 있는 귀 내부의 두 감각 기관은 무엇입니까?",
      options: [
        { id: "1", text: "고막과 귓속뼈" },
        { id: "2", text: "반고리관(회전 감지)과 전정기관(기울기/중력 감지)" },
        { id: "3", text: "달팽이관과 이관(귀인두관)" },
        { id: "4", text: "달팽이관과 반고리관" }
      ],
      answer: "2",
      explanation: "반고리관은 내부 관 속 림프액의 유동으로 몸의 '회전'을 느끼고, 전정기관은 내부의 이석(돌)의 쏠림을 통해 몸의 '기울어짐과 중력 방향'을 느낍니다."
    },
    {
      id: 26,
      title: "화학 물질을 느끼는 두 감각",
      question: "기체 상태의 화학 물질과 액체 상태의 화학 물질을 각각 감지하여 맛과 냄새를 느끼는 두 감각 기관 및 세포의 특징으로 가장 올바른 설명은?",
      options: [
        { id: "1", text: "후각은 맛봉오리에서 담당하며, 미각보다 예민하지 못하다." },
        { id: "2", text: "후각 세포는 기체 화학 물질을 감지하며, 매우 예민하여 가장 쉽게 피로해진다." },
        { id: "3", text: "미각은 후각 상피에서 액체 상태를 바로 대뇌로 다이렉트 중계한다." },
        { id: "4", text: "매운맛과 뫼스름한 뫫은맛은 미각 세포가 수용하는 5가지 기본 맛이다." }
      ],
      answer: "2",
      explanation: "후각은 기체 화학 물질을 자극으로 받아들이며 감각 중에서 가장 예민하지만, 동일 자극에 쉽게 무뎌지는(피로해지는) 성질을 갖습니다. 매운맛(통각), 뫫은맛(압각)은 피부 감각이며 미각이 아닙니다."
    },
    {
      id: 27,
      title: "신경계 뉴런의 흥분 전달",
      question: "하나의 뉴런 내부 및 이웃한 뉴런 간에 자극의 흥분이 이동하고 전달되는 올바른 경로를 기호로 나타낸 것은?",
      options: [
        { id: "1", text: "축삭돌기 → 신경세포체 → 가지돌기" },
        { id: "2", text: "가지돌기 → 신경세포체 → 축삭돌기" },
        { id: "3", text: "신경세포체 → 축삭돌기 → 감각세포" },
        { id: "4", text: "운동기관 → 축삭돌기 → 가지돌기" }
      ],
      answer: "2",
      explanation: "자극은 수상 돌기(가지돌기)에서 최초 수신되어 신경세포체에서 분석된 뒤, 축삭돌기를 타고 다음 뉴런의 가지돌기로 건너갑니다. 흥분 전도 방향은 가지돌기 → 신경세포체 → 축삭돌기 순입니다."
    },
    {
      id: 28,
      title: "뇌와 중추신경계 각 부위",
      question: "우리가 지나가다 날아오는 공을 보고 피해 몸을 숙이는 '의식적인 반응'과, 무릎 아래를 쳤을 때 다리가 멋대로 튕겨나가는 '무조건 반사'의 중추를 순서대로 바르게 고른 것은?",
      options: [
        { id: "1", text: "소뇌 - 대뇌" },
        { id: "2", text: "대뇌 - 척수" },
        { id: "3", text: "간뇌 - 소뇌" },
        { id: "4", text: "연수 - 척수" }
      ],
      answer: "2",
      explanation: "의식적으로 몸을 대피하는 반응은 최고 판단 기관인 '대뇌'가 사령탑이고, 무릎 반사는 대뇌를 거치지 않고 시간을 줄이기 위해 '척수'가 중추 역할을 수행합니다."
    },
    {
      id: 29,
      title: "자율 신경과 길항 작용",
      question: "어두운 밤골목에서 갑자기 사나운 개와 마주쳐 몹시 긴장하고 무서운 상태가 되었을 때, 자율 신경 중 교감 신경의 자극으로 체내에서 즉각 일어나는 반응을 올바르게 모은 것은?",
      options: [
        { id: "1", text: "심장 박동 억제, 동공 확대, 소화 운동 활성화" },
        { id: "2", text: "심장 박동 촉진, 동공 확대, 소화 운동 억제" },
        { id: "3", text: "심장 박동 촉진, 동공 축소, 호흡 운동 억제" },
        { id: "4", text: "심장 박동 억제, 동공 축소, 침 분비 촉진" }
      ],
      answer: "2",
      explanation: "비상 또는 극도의 긴장 상황에서는 교감 신경이 활성화되어 위험에 대비할 수 있게 심장 박동과 호흡을 촉진하고, 시야 확보를 위해 동공을 확대하며, 에너지 보존을 위해 소화 운동은 강력히 억제합니다."
    },
    {
      id: 30,
      title: "의식적 반응과 반사의 경로",
      question: "길을 걷다 돌부리를 발견하고 의식적으로 피해가는 반응 경로(A)와, 뾰족한 가시에 발이 찔렸을 때 대뇌가 생각하기도 전에 무의식적으로 발을 들어 올리는 회피 반사 경로(B)의 공통점과 차이점으로 옳은 것은?",
      options: [
        { id: "1", text: "A와 B 모두 대뇌의 철저한 명령 하에 반응이 진행된다." },
        { id: "2", text: "A는 대뇌를 거치지만, B는 대뇌를 거치지 않고 척수를 통해 일어나므로 B가 훨씬 반응이 빠르다." },
        { id: "3", text: "B는 연수가 주관하므로 얼굴 부위에서만 집중적으로 일어난다." },
        { id: "4", text: "A와 B 모두 동일한 시간이 소요되어 지연 현상이 없다." }
      ],
      answer: "2",
      explanation: "의식적 반응(A)은 대뇌의 인지 및 명령 경로가 포함되어 연합 뉴런들의 분석 시간이 걸리는 반면, 생존을 위한 회피 반사(B)는 척수를 중추로 하여 대뇌 판단 전에 다이렉트로 근육을 수축시켜 반응 속도가 매우 민첩하고 빠릅니다."
    }
  ]
};

// ==========================================
// 2. MAIN COMPONENT (App)
// ==========================================

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('concept');
  const [conceptSubTab, setConceptSubTab] = useState<ScienceUnit>('motion');

  // Custom Calculator state
  const [calcMass, setCalcCalcMass] = useState('');
  const [calcHeight, setCalcHeight] = useState('');
  const [calcVelocity, setCalcVelocity] = useState('');
  const [calcResult, setCalcResult] = useState<CalculationResult | null>(null);

  // Score Dashboard State
  const [oxStats, setOxStats] = useState<QuizStats<OxQuestion>>({ solved: 0, correct: 0, wrongList: [] });
  const [advStats, setAdvStats] = useState<QuizStats<AdvancedQuestion>>({ solved: 0, correct: 0, wrongList: [] });

  // OX Quiz State
  const [oxAnswers, setOxAnswers] = useState<Readonly<Record<number, boolean>>>({});
  const [oxSubmitted, setOxSubmitted] = useState(false);
  const [oxCategoryFilter, setOxCategoryFilter] = useState<OxCategory>('전체 단원');

  // Advanced MCQs State
  const [advancedSet, setAdvancedSet] = useState<ScienceUnit>('motion');
  const [selectedAnswers, setSelectedAnswers] = useState<Readonly<Record<number, string>>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);

  // Simulation State (Free Fall)
  const [simVacuum, setSimVacuum] = useState(true);
  const [simRunning, setSimRunning] = useState(false);
  const [simTime, setSimRunningTime] = useState(0);
  const [yBall, setYBall] = useState(0);
  const [yFeather, setYFeather] = useState(0);
  const simInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // Simulation State (Sea Breeze / Land Breeze)
  const [isDay, setIsDay] = useState(true);

  // Calculations for Lab
  useEffect(() => {
    if (simRunning) {
      simInterval.current = setInterval(() => {
        setSimRunningTime(prev => {
          const nextTime = prev + 0.05;
          if (nextTime >= 4.0) {
            setSimRunning(false);
            if (simInterval.current !== null) {
              clearInterval(simInterval.current);
            }
            return 4.0;
          }
          return nextTime;
        });
      }, 50);
    } else {
      if (simInterval.current !== null) {
        clearInterval(simInterval.current);
      }
    }
    return () => {
      if (simInterval.current !== null) {
        clearInterval(simInterval.current);
      }
    };
  }, [simRunning]);

  useEffect(() => {
    const g = 9.8;
    const t = simTime;

    // Ball position (no significant drag)
    let yB = 0.5 * g * t * t * 15; // scalar for display
    if (yB > 240) yB = 240; // cap at ground
    setYBall(yB);

    // Feather position
    let yF = 0;
    if (simVacuum) {
      yF = 0.5 * g * t * t * 15;
    } else {
      const k = 1.8; // drag coeff
      yF = (g / k) * (t - (1 - Math.exp(-k * t)) / k) * 15;
    }
    if (yF > 240) yF = 240;
    setYFeather(yF);
  }, [simTime, simVacuum]);

  const resetFreeFallSim = () => {
    setSimRunning(false);
    setSimRunningTime(0);
    setYBall(0);
    setYFeather(0);
  };

  // Filtered OX Questions
  const filteredOxQuizData = oxCategoryFilter === '전체 단원'
    ? oxQuizData
    : oxQuizData.filter(q => q.category === oxCategoryFilter);

  // Score Calculator for OX
  const handleOxSubmit = () => {
    let score = 0;
    const wrongs: OxQuestion[] = [];
    filteredOxQuizData.forEach(q => {
      const userAns = oxAnswers[q.id];
      if (userAns === q.isCorrect) {
        score++;
      } else {
        wrongs.push(q);
      }
    });
    setOxStats({
      solved: filteredOxQuizData.length,
      correct: score,
      wrongList: wrongs
    });
    setOxSubmitted(true);
  };

  const resetOxQuiz = () => {
    setOxAnswers({});
    setOxSubmitted(false);
    setOxStats({ solved: 0, correct: 0, wrongList: [] });
  };

  // Questions inside selected Advanced Set
  const currentSetQuestions = advancedQuestionsData[advancedSet] || advancedQuestionsData.motion;

  // Score Calculator for MCQs
  const handleMcqSubmit = () => {
    let score = 0;
    const wrongs: AdvancedQuestion[] = [];
    currentSetQuestions.forEach(q => {
      const userAns = selectedAnswers[q.id];
      if (userAns === q.answer) {
        score++;
      } else {
        wrongs.push(q);
      }
    });
    setAdvStats({
      solved: currentSetQuestions.length,
      correct: score,
      wrongList: wrongs
    });
    setMcqSubmitted(true);
  };

  const resetMcqQuiz = () => {
    setSelectedAnswers({});
    setMcqSubmitted(false);
    setAdvStats({ solved: 0, correct: 0, wrongList: [] });
  };

  // Real-time Physics Calculator Widget Logic
  const handleCalculate = (type: EnergyType) => {
    const mass = parseFloat(calcMass);
    const height = parseFloat(calcHeight);
    const vel = parseFloat(calcVelocity);

    switch (type) {
      case 'potential': {
        if (Number.isNaN(mass) || Number.isNaN(height)) {
          setCalcResult({ kind: 'error', message: "질량(kg)과 높이(m)를 정확히 입력해주세요!" });
          return;
        }
        const joule = 9.8 * mass * height;
        setCalcResult({
          kind: 'success',
          energyType: 'potential',
          formula: "9.8 × " + mass + "kg × " + height + "m",
          value: joule.toFixed(2)
        });
        return;
      }
      case 'kinetic': {
        if (Number.isNaN(mass) || Number.isNaN(vel)) {
          setCalcResult({ kind: 'error', message: "질량(kg)과 속력(m/s)을 정확히 입력해주세요!" });
          return;
        }
        const joule = 0.5 * mass * vel * vel;
        setCalcResult({
          kind: 'success',
          energyType: 'kinetic',
          formula: "0.5 × " + mass + "kg × (" + vel + "m/s)2",
          value: joule.toFixed(2)
        });
        return;
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-900">
      {/* ==========================================
          HEADER SECTION
          ========================================== */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-teal-500/10 text-teal-400 rounded-xl border border-teal-500/20">
              <Activity className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                중3 과학 멀티 학습 플랫폼 <span className="text-xs px-2 py-0.5 bg-teal-400 text-slate-900 rounded-full font-semibold">v1.3</span>
              </h1>
              <p className="text-xs text-slate-400">운동 에너지, 대기 순환, 자극과 반응 마스터 피스</p>
            </div>
          </div>

          {/* Main Navigation Tabs */}
          <nav className="flex p-1 bg-slate-800 rounded-xl border border-slate-700/60 max-w-full overflow-x-auto">
            <button
              onClick={() => setActiveTab('concept')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'concept'
                  ? 'bg-slate-900 text-teal-400 shadow-lg border border-slate-700'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              개념 학습
            </button>
            <button
              onClick={() => setActiveTab('lab')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'lab'
                  ? 'bg-slate-900 text-teal-400 shadow-lg border border-slate-700'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              가상 실험실
            </button>
            <button
              onClick={() => setActiveTab('ox')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'ox'
                  ? 'bg-slate-900 text-teal-400 shadow-lg border border-slate-700'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CheckSquare className="h-4 w-4" />
              OX 개념 퀴즈
            </button>
            <button
              onClick={() => setActiveTab('advanced')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === 'advanced'
                  ? 'bg-slate-900 text-teal-400 shadow-lg border border-slate-700'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="h-4 w-4" />
              Vivasam 심화 문제
            </button>
          </nav>
        </div>
      </header>

      {/* ==========================================
          MAIN AREA & LAYOUT
          ========================================== */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">

        {/* Left Interactive Content Area */}
        <section className="flex-1 min-w-0 bg-slate-900">

          {/* TAB 1: CONCEPT STUDY (개념 학습) */}
          {activeTab === 'concept' && (
            <div className="space-y-6 animate-fadeIn">
              {/* Concept Tabs */}
              <div className="flex border-b border-slate-800 overflow-x-auto pb-px">
                <button
                  onClick={() => setConceptSubTab('motion')}
                  className={`border-b-2 px-5 py-3 text-sm font-semibold tracking-tight transition-all whitespace-nowrap ${
                    conceptSubTab === 'motion'
                      ? 'border-teal-400 text-teal-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Activity className="inline h-4 w-4 mr-1" /> 1. 운동과 일 에너지
                </button>
                <button
                  onClick={() => setConceptSubTab('weather')}
                  className={`border-b-2 px-5 py-3 text-sm font-semibold tracking-tight transition-all whitespace-nowrap ${
                    conceptSubTab === 'weather'
                      ? 'border-teal-400 text-teal-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Wind className="inline h-4 w-4 mr-1" /> 2. 기압과 대기 순환
                </button>
                <button
                  onClick={() => setConceptSubTab('brain')}
                  className={`border-b-2 px-5 py-3 text-sm font-semibold tracking-tight transition-all whitespace-nowrap ${
                    conceptSubTab === 'brain'
                      ? 'border-teal-400 text-teal-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Eye className="inline h-4 w-4 mr-1" /> 3. 자극과 반응 (신경계 & 감각기관)
                </button>
              </div>

              {/* CONCEPT CONTENT: MOTION & ENERGY */}
              {conceptSubTab === 'motion' && (
                <div className="space-y-6">
                  {/* Visual Card 1 */}
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <span className="text-teal-400">#01</span> 등속 운동 vs 자유 낙하 운동 완벽 비교
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Constant Velocity */}
                      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800/80">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-teal-300 font-semibold px-2 py-0.5 rounded bg-teal-950 text-xs">등속 운동</span>
                          <span className="text-xs text-slate-500">속력이 일정한 운동</span>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed mb-4">
                          시간에 따라 <strong>속력이 일정</strong>하게 가며, 같은 시간 동안 <strong>이동하는 거리가 동일</strong>합니다. (예: 에스컬레이터, 스키 리프트, 모노레일)
                        </p>
                        <div className="space-y-2 text-xs bg-slate-900 p-3 rounded-lg border border-slate-800">
                          <div className="flex justify-between">
                            <span className="text-slate-400">[시간-거리] 그래프</span>
                            <span className="text-teal-400 font-medium">우상향 직선 모양 (기울기 = 속력)</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">[시간-속력] 그래프</span>
                            <span className="text-teal-400 font-medium">수평선 모양 (아랫부분 넓이 = 이동거리)</span>
                          </div>
                        </div>
                      </div>

                      {/* Free Fall */}
                      <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800/80">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-amber-300 font-semibold px-2 py-0.5 rounded bg-amber-950 text-xs">자유 낙하 운동</span>
                          <span className="text-xs text-slate-500">중력만을 받는 운동</span>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed mb-4">
                          정지해 있던 물체가 공기 저항 없이 오직 <strong>'중력'</strong>만 받아 떨어지는 운동입니다. <strong>1초마다 약 9.8 m/s씩 빨라집니다.</strong>
                        </p>
                        <div className="space-y-2 text-xs bg-slate-900 p-3 rounded-lg border border-slate-800">
                          <div className="flex justify-between">
                            <span className="text-slate-400">진공 하 동시 도달 법칙</span>
                            <span className="text-amber-400 font-medium">질량에 관계없이 쇠구슬과 깃털이 동시에 떨어짐</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">속력 증가 속도</span>
                            <span className="text-amber-400 font-medium">초당 9.8 m/s씩 가속 (v = 9.8 × t)</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visual Card 2 */}
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <span className="text-teal-400">#02</span> 일과 에너지 공식 & 초특급 시험 함정
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                        <span className="text-xs text-slate-400 font-semibold">과학적 일 (Work)</span>
                        <div className="text-xl font-bold text-teal-400 my-2">{"W = F × s"}</div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          힘(F)의 방향으로 물체가 거리(s)만큼 이동해야 함. 가방을 메고 계단 오르는 것은 일이지만, 메고 수평으로 걸으면 일의 양은 0 J입니다.
                        </p>
                      </div>

                      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                        <span className="text-xs text-slate-400 font-semibold">위치 에너지 (Potential)</span>
                        <div className="text-xl font-bold text-teal-400 my-2">{"Ep = 9.8 × m × h"}</div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          질량 m의 단위는 반드시 <strong>kg</strong>! 높이 h의 단위는 <strong>m</strong>! 물체를 일정한 속도로 끌어올릴 때 한 일은 위치 에너지가 됩니다.
                        </p>
                      </div>

                      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                        <span className="text-xs text-slate-400 font-semibold">운동 에너지 (Kinetic)</span>
                        <div className="text-xl font-bold text-teal-400 my-2">{"Ek = 1/2 × m × v²"}</div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          속력의 <strong>'제곱'</strong>에 에너지가 비례하므로 속력이 2배 증가하면 제동거리(안전거리)는 4배 증가합니다!
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-amber-500/10 rounded-xl border border-amber-500/20 text-xs text-amber-300">
                      <Sparkles className="inline h-3.5 w-3.5 mr-1" /><strong>시험 단골 기습 함정:</strong> 문제에 질량이 g으로 나오면 무조건 1000으로 나눠 kg으로 고치고 대입해야 점수가 날아가지 않습니다! (예: 100g → 0.1kg)
                    </div>
                  </div>
                </div>
              )}

              {/* CONCEPT CONTENT: WEATHER */}
              {conceptSubTab === 'weather' && (
                <div className="space-y-6">
                  {/* Weather Core */}
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <span className="text-teal-400">#01</span> 기압과 바람의 기본 공식
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-slate-200">토리첼리의 기압 측정</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          수은 기둥으로 지구의 대기압력을 측정했습니다. 기압이 낮아지면 수은 기둥의 수직 높이는 내려갑니다.
                        </p>
                        <div className="p-3 bg-slate-900 rounded-lg text-xs border border-slate-800 font-mono space-y-1">
                          <div className="text-teal-400 font-semibold">{"1 기압 = 76 cmHg (약 76cm)"}</div>
                          <div>= 약 1013 hPa (헥토파스칼)</div>
                          <div>= 물기둥 약 10m 기압에 상응</div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-slate-200">바람의 대법칙</h4>
                        <div className="bg-slate-900 p-4 rounded-xl text-xs border border-slate-800">
                          <p className="font-semibold text-teal-400 mb-2">바람은 무조건 [고기압]에서 [저기압]으로 분다!</p>
                          <p className="text-slate-400">
                            지표면의 차등 가열(비열 차이)로 인해 기온차가 생기고, 이에 따라 기압 차가 발생합니다. 이 기압 차를 메우려고 공기가 수평 이동하는 것이 바람입니다.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Weather Frontier Comparison */}
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <span className="text-teal-400">#02</span> 시험 출제 1순위: 한랭 전선 vs 온난 전선
                    </h3>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-700 text-slate-400">
                            <th className="py-2.5 px-3">구분</th>
                            <th className="py-2.5 px-3 text-teal-400">한랭 전선</th>
                            <th className="py-2.5 px-3 text-amber-400">온난 전선</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800 text-slate-300">
                          <tr>
                            <td className="py-3 px-3 font-semibold text-slate-400">이동 속도 및 경사</td>
                            <td className="py-3 px-3">이동 속도가 매우 빠르고 전선면의 경사가 급함</td>
                            <td className="py-3 px-3">이동 속도가 완만하며 전선면 경사가 완만함</td>
                          </tr>
                          <tr>
                            <td className="py-3 px-3">구름의 형태</td>
                            <td className="py-3 text-amber-500 font-semibold">적운형 구름 (높게 발달)</td>
                            <td className="py-3 text-teal-400 font-semibold">층운형 구름 (넓게 발달)</td>
                          </tr>
                          <tr>
                            <td className="py-3 px-3">강수 특징</td>
                            <td className="py-3 px-3">전선 뒤쪽 좁은 구역에 강한 소나기</td>
                            <td className="py-3 px-3">전선 앞쪽 넓은 구역에 부슬부슬 지속적인 비</td>
                          </tr>
                          <tr>
                            <td className="py-3 px-3">통과 후 기온 변화</td>
                            <td className="py-3 px-3 text-teal-400 font-semibold">통과 후 기온 급격히 하강</td>
                            <td className="py-3 px-3 text-amber-400 font-semibold">통과 후 기온 상승</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* CONCEPT CONTENT: SENSORY & NERVOUS SYSTEM */}
              {conceptSubTab === 'brain' && (
                <div className="space-y-6">
                  {/* Sensory Organs Deep Dive */}
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <span className="text-teal-400">#01</span> 인체의 감각 기관 (Sensory Organs) 핵심 요약
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Visual & Auditory */}
                      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <Eye className="h-5 w-5 text-teal-400" />
                            <span className="font-semibold text-white">시각 (눈) 조절 및 맹점</span>
                          </div>
                          <ul className="text-xs text-slate-300 space-y-1 list-disc pl-4 leading-relaxed">
                            <li><strong>조절 기전:</strong> 원근 조절(가까울 때 수정체 두꺼워짐, 멀 때 얇아짐), 명암 조절(밝을 때 홍채 확장으로 동공 축소, 어두울 때 동공 확대).</li>
                            <li><strong>망막과 맹점:</strong> 망막에는 빛을 감지하는 시각세포가 있고 황반에 상이 제일 잘 맺힙니다. 맹점은 시각 신경의 통로로 시각 세포가 없어 상이 맺혀도 보이지 않습니다.</li>
                          </ul>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <Layers className="h-5 w-5 text-amber-400" />
                            <span className="font-semibold text-white">청각 및 평형 감각 (귀)</span>
                          </div>
                          <ul className="text-xs text-slate-300 space-y-1 list-disc pl-4 leading-relaxed">
                            <li><strong>소리 경로:</strong> 소리 → 고막 → 귓속뼈(진동 증폭) → 달팽이관(청각 세포) → 청각 신경 → 대뇌.</li>
                            <li><strong>평형 감각:</strong> 반고리관(림프액의 흐름으로 몸의 '회전' 감지), 전정기관(이석의 움직임으로 몸의 '기울어짐과 중력 방향' 감지).</li>
                            <li><strong>유스타키오관(귀인두관):</strong> 고막 안팎의 기압 평형을 유지.</li>
                          </ul>
                        </div>
                      </div>

                      {/* Olfactory, Gustatory, Cutaneous */}
                      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <Wind className="h-5 w-5 text-teal-400" />
                            <span className="font-semibold text-white">후각 (코)</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed pl-6">
                            후각 상피의 후각 세포가 <strong>기체 상태의 화학 물질</strong>을 인지합니다. 감각 중 가장 예민하지만, 같은 자극에 쉽게 무뎌지는(피로해지는) 특징이 있습니다.
                          </p>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <BookOpen className="h-5 w-5 text-amber-400" />
                            <span className="font-semibold text-white">미각 (혀)</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed pl-6">
                            혀의 유두에 있는 맛봉오리 속 맛세포가 <strong>액체 상태의 화학 물질</strong>을 인지합니다. 기본 맛 5가지(단맛, 신맛, 짠맛, 쓴맛, 감칠맛) 외에 매운맛(통각), 뫼스름한 뫫은맛(압각)은 피부 감각에 해당합니다.
                          </p>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <Layers className="h-5 w-5 text-teal-400" />
                            <span className="font-semibold text-white">피부 감각 (진피층)</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed pl-6">
                            온몸의 피부 속에 분포하며 <strong>통점(가장 많음, 통증) &gt; 압점(누름) &gt; 촉점(접촉) &gt; 냉점 &gt; 온점</strong> 순으로 조밀합니다. 냉점과 온점은 절대적 온도가 아닌 이전 상태 대비 '상대적 온도 변화'를 감지합니다.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Nervous System Structure */}
                  <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                    <h3 className="text-lg font-bold text-white mb-4">
                      <Activity className="inline h-5 w-5 mr-2 text-teal-400" />
                      신경계 (Nervous System) 및 반응 경로
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Neurons */}
                      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
                        <h4 className="text-sm font-semibold text-teal-400 mb-2">신경 세포(뉴런)와 종류</h4>
                        <p className="text-xs text-slate-300 leading-relaxed mb-3">
                          뉴런은 신경계의 기본 단위로, <strong>신경세포체(생명 활동 주관)</strong>, <strong>가지돌기(자극 수신)</strong>, <strong>축삭돌기(자극 송신)</strong>로 구분됩니다.
                        </p>
                        <div className="p-3 bg-slate-950 rounded-lg text-xs space-y-1.5 text-slate-400">
                          <div>• <strong>전달 경로:</strong> 자극 → 감각기관 → 감각 뉴런 → 연합 뉴런(중추) → 운동 뉴런 → 반응기관</div>
                          <div>• <strong>흥분 전도 방향:</strong> 가지돌기 → 신경세포체 → 축삭돌기 순으로만 전달됩니다.</div>
                        </div>
                      </div>

                      {/* Brain Functions */}
                      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
                        <h4 className="text-sm font-semibold text-amber-400 mb-2">중추 신경계 (뇌와 척수)</h4>
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                          <div className="bg-slate-950 p-2 rounded"><strong>대뇌:</strong> 기억, 감각, 고차원 판단 및 의식적 운동의 중추</div>
                          <div className="bg-slate-950 p-2 rounded"><strong>소뇌:</strong> 몸의 균형 및 자세 유지 (평형감각 연동)</div>
                          <div className="bg-slate-950 p-2 rounded"><strong>간뇌:</strong> 체온 및 체액 유지 (항상성 조절 중추)</div>
                          <div className="bg-slate-950 p-2 rounded"><strong>중뇌:</strong> 안구 운동 및 동공 반사 조절</div>
                          <div className="bg-slate-950 p-2 rounded"><strong>연수:</strong> 심장 박동, 호흡, 소화 및 기침 반사 중추</div>
                          <div className="bg-slate-950 p-2 rounded"><strong>척수:</strong> 대뇌와 말초의 통로, 무릎 및 회피 반사 중추</div>
                        </div>
                      </div>
                    </div>

                    {/* Autonomic Nervous System & Reflex */}
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Autonomic */}
                      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
                        <h4 className="text-sm font-semibold text-teal-400 mb-2">자율 신경계 (교감 vs 부교감)</h4>
                        <p className="text-xs text-slate-300 leading-relaxed mb-2">
                          대뇌의 직접 명령 없이 내장 기관과 호흡, 심장 기능을 자동으로 길항 작용 조절합니다.
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
                          <div className="bg-slate-950 p-2 rounded border border-rose-900/30 text-rose-300">
                            <strong>교감 신경 (긴장/위기):</strong> 동공 확대, 심장 촉진, 호흡 촉진, 소화 억제.
                          </div>
                          <div className="bg-slate-950 p-2 rounded border border-teal-900/30 text-teal-300">
                            <strong>부교감 신경 (안정):</strong> 동공 축소, 심장 억제, 호흡 안정, 소화 촉진.
                          </div>
                        </div>
                      </div>

                      {/* Reflex */}
                      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
                        <h4 className="text-sm font-semibold text-amber-400 mb-2">반응 구분 (의식적 반응 vs 무조건 반사)</h4>
                        <p className="text-xs text-slate-300 leading-relaxed mb-2">
                          대뇌의 판단 유무에 따라 반응의 경로와 속도가 결정됩니다.
                        </p>
                        <div className="space-y-1.5 text-[10px] text-slate-400">
                          <div>• <strong>의식적 반응 (대뇌 경유):</strong> 날아오는 공을 피하거나 책을 읽기. (느림)</div>
                          <div>• <strong>무조건 반사 (대뇌 비경유):</strong> 뜨거운 것 떼기, 무릎 반사(중추: 척수), 재채기(중추: 연수), 동공 반사(중추: 중뇌). (매우 빠름)</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: INTERACTIVE LAB (가상 실험실) */}
          {activeTab === 'lab' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-4 bg-teal-900/10 rounded-xl border border-teal-500/20 text-xs text-teal-300 flex items-start gap-3">
                <Sparkles className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <strong>[가상 실험 모듈 가이드]</strong> 중3 과학에서 말로만 들으면 가장 헷갈리는 물리와 기상학의 두 대원칙을 실시간 컴퓨터 시뮬레이션으로 제작했습니다. 아래 옵션을 바꾸어가며 원리를 실험해보세요!
                </div>
              </div>

              {/* SIMULATION 1: FREE FALL (자유 낙하 진공 대조 실험실) */}
              <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Layers className="h-5 w-5 text-teal-400" />
                      가상 실험 1. 진공 vs 공기저항 하의 자유낙하
                    </h3>
                    <p className="text-xs text-slate-400">질량과 외부 기체의 저항이 낙하 속도에 미치는 영향</p>
                  </div>

                  {/* Vacuum Toggle Button */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setSimVacuum(true); resetFreeFallSim(); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        simVacuum
                          ? 'bg-teal-500 text-slate-900 shadow-md'
                          : 'bg-slate-800 hover:bg-slate-750 text-slate-400'
                      }`}
                    >
                      진공 상태 (우주)
                    </button>
                    <button
                      onClick={() => { setSimVacuum(false); resetFreeFallSim(); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        !simVacuum
                          ? 'bg-amber-500 text-slate-900 shadow-md'
                          : 'bg-slate-800 hover:bg-slate-750 text-slate-400'
                      }`}
                    >
                      공기 저항 상태 (교실)
                    </button>
                  </div>
                </div>

                {/* Free Fall Sandbox Container */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">

                  {/* Animation Display */}
                  <div className="md:col-span-8 bg-slate-950 rounded-xl p-4 relative h-80 overflow-hidden flex justify-around border border-slate-800">
                    {/* Tube background */}
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-900/10 to-slate-900/80 pointer-events-none" />

                    {/* Air particles (only shown when not vacuum) */}
                    {!simVacuum && (
                      <div className="absolute inset-0 opacity-20 pointer-events-none">
                        <div className="w-2 h-2 bg-slate-700 rounded-full absolute top-10 left-10 animate-bounce" />
                        <div className="w-1.5 h-1.5 bg-slate-700 rounded-full absolute top-40 left-1/3 animate-ping" />
                        <div className="w-2.5 h-2.5 bg-slate-700 rounded-full absolute top-20 right-20 animate-pulse" />
                        <div className="w-2 h-2 bg-slate-700 rounded-full absolute top-60 left-1/4 animate-bounce" />
                        <div className="w-1.5 h-1.5 bg-slate-700 rounded-full absolute top-50 right-1/4 animate-ping" />
                      </div>
                    )}

                    {/* Tube 1: Iron Ball */}
                    <div className="flex flex-col items-center justify-between w-1/3 border-r border-slate-800/80 relative">
                      <div className="absolute top-0 text-[10px] text-teal-400 font-bold bg-teal-950/60 px-2 py-0.5 rounded border border-teal-900">
                        무거운 쇠구슬 (5 kg)
                      </div>

                      {/* Vertical line helper */}
                      <div className="absolute h-full w-px bg-slate-800/50 top-0 pointer-events-none" />

                      {/* Moving Ball */}
                      <div
                        className="absolute w-8 h-8 rounded-full bg-slate-400 shadow-[0_0_15px_rgba(255,255,255,0.2)] border-2 border-white flex items-center justify-center text-[10px] text-black font-extrabold transition-all"
                        style={{ transform: `translateY(${yBall}px)` }}
                      >
                        Fe
                      </div>

                      {/* Ground line */}
                      <div className="absolute bottom-0 w-full h-2 bg-slate-800" />
                    </div>

                    {/* Tube 2: Feather */}
                    <div className="flex flex-col items-center justify-between w-1/3 relative">
                      <div className="absolute top-0 text-[10px] text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-900">
                        가벼운 깃털 (0.01 kg)
                      </div>

                      {/* Vertical line helper */}
                      <div className="absolute h-full w-px bg-slate-800/50 top-0 pointer-events-none" />

                      {/* Moving Feather (SVG structure for floating look) */}
                      <div
                        className="absolute w-10 h-6 flex items-center justify-center text-teal-300 transition-all"
                        style={{ transform: `translateY(${yFeather}px)` }}
                      >
                        <svg className="w-8 h-8 fill-teal-400 text-teal-200" viewBox="0 0 24 24">
                          <path d="M12 2C6.5 2 2 6.5 2 12c0 1.5.3 3 .9 4.3L1 21l4.7-1.9c1.3.6 2.8.9 4.3.9 5.5 0 10-4.5 10-10S17.5 2 12 2zm1.6 12.2l-3.3-1.3-.9.9c-.3.3-.8.3-1.1 0s-.3-.8 0-1.1l.9-.9-1.3-3.3c-.3-.7.4-1.3 1.1-1l7.6 3.1c.7.3.7 1.2 0 1.6z"/>
                        </svg>
                      </div>

                      {/* Ground line */}
                      <div className="absolute bottom-0 w-full h-2 bg-slate-800" />
                    </div>
                  </div>

                  {/* Physics Telemetry & Controls */}
                  <div className="md:col-span-4 flex flex-col justify-between bg-slate-900/40 p-4 rounded-xl border border-slate-850">
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-white">실시간 데이터 중계</h4>

                      <div className="space-y-3 font-mono text-xs">
                        <div className="bg-slate-950 p-2.5 rounded border border-slate-850 space-y-1">
                          <div className="text-slate-400">경과 시간 (Time)</div>
                          <div className="text-lg font-bold text-teal-400">{simTime.toFixed(2)} 초</div>
                        </div>

                        <div className="bg-slate-950 p-2.5 rounded border border-slate-850 space-y-1">
                          <div className="text-slate-400">쇠구슬 속도 (Velocity)</div>
                          <div className="text-base font-bold text-slate-100">{(simTime * 9.8).toFixed(1)} m/s</div>
                        </div>

                        <div className="bg-slate-950 p-2.5 rounded border border-slate-850 space-y-1">
                          <div className="text-slate-400">깃털 속도 (Velocity)</div>
                          <div className={`text-base font-bold ${simVacuum ? 'text-slate-100' : 'text-amber-400'}`}>
                            {simVacuum ? (simTime * 9.8).toFixed(1) : (Math.min(simTime * 8, 2.5) * 3.9).toFixed(1)} m/s
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-950 rounded-lg text-[10px] text-slate-400 leading-relaxed">
                        {simVacuum ? (
                          <span className="text-teal-400"><Sparkles className="inline h-3.5 w-3.5 mr-1" /><strong>진공 검증:</strong> 공기 마찰이 없기 때문에 중력 가속도가 똑같이 적용되어 질량이 500배 차이 나는 두 물체가 완전 일치하여 하강합니다!</span>
                        ) : (
                          <span className="text-amber-400"><AlertCircle className="inline h-3.5 w-3.5 mr-1" /><strong>공기 저항:</strong> 깃털은 넓은 면적으로 인해 하강 시 상승 기류 마찰력(공기저항)이 극대화되어 종단 속도에 도달하여 느리게 내려갑니다.</span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4">
                      {simRunning ? (
                        <button
                          onClick={() => setSimRunning(false)}
                          className="flex-1 bg-red-600 hover:bg-red-500 text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                        >
                          <Pause className="h-3.5 w-3.5" />
                          일시 정지
                        </button>
                      ) : (
                        <button
                          onClick={() => setSimRunning(true)}
                          disabled={simTime >= 4.0}
                          className="flex-1 bg-teal-500 hover:bg-teal-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-900 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                        >
                          <Play className="h-3.5 w-3.5" />
                          낙하 시작!
                        </button>
                      )}

                      <button
                        onClick={resetFreeFallSim}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-all"
                        title="리셋"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* SIMULATION 2: LAND-SEA BREEZE (해륙풍 순환 가상 실험) */}
              <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Layers className="h-5 w-5 text-teal-400" />
                      가상 실험 2. 비열 차이에 따른 해륙풍 대류 현상
                    </h3>
                    <p className="text-xs text-slate-400">낮과 밤에 바다와 육지의 가열 차이가 일으키는 대기 순환과 기압 차이</p>
                  </div>

                  {/* Day / Night Toggle */}
                  <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800">
                    <button
                      onClick={() => setIsDay(true)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        isDay
                          ? 'bg-amber-500 text-slate-900 shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Sun className="h-3.5 w-3.5" />
                      낮 (해풍)
                    </button>
                    <button
                      onClick={() => setIsDay(false)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        !isDay
                          ? 'bg-indigo-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Moon className="h-3.5 w-3.5" />
                      밤 (육풍)
                    </button>
                  </div>
                </div>

                {/* Graphic Canvas Area */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                  <div className={`md:col-span-8 rounded-xl p-6 relative overflow-hidden h-72 border transition-all duration-500 ${
                    isDay
                      ? 'bg-gradient-to-b from-sky-900/30 to-sky-700/10 border-sky-800/40'
                      : 'bg-gradient-to-b from-slate-950 to-indigo-950/40 border-indigo-950'
                  }`}>

                    {/* Visual Land-Sea Separator */}
                    <div className="absolute inset-x-0 bottom-0 h-1/4 flex">
                      {/* Left: Land */}
                      <div className={`w-1/2 h-full flex flex-col justify-end p-3 transition-all duration-500 ${
                        isDay ? 'bg-amber-800/40' : 'bg-amber-950/20'
                      }`}>
                        <span className="text-xs font-bold text-amber-200">육지 (모래/흙)</span>
                        <span className="text-[10px] text-slate-400">비열이 작아 빨리 뜨거워지고 빨리 식음</span>
                      </div>

                      {/* Right: Sea */}
                      <div className={`w-1/2 h-full flex flex-col justify-end p-3 transition-all duration-500 ${
                        isDay ? 'bg-blue-900/30' : 'bg-blue-950/40'
                      }`}>
                        <span className="text-xs font-bold text-blue-300">바다 (물)</span>
                        <span className="text-[10px] text-slate-400">비열이 커서 천천히 데워지고 천천히 식음</span>
                      </div>
                    </div>

                    {/* Wind Vector Arrows & Convection Markers */}
                    <div className="absolute inset-0 p-4 pointer-events-none">
                      {isDay ? (
                        <>
                          {/* DAY (Sea Breeze: Sea -> Land) */}
                          {/* Rise above Land */}
                          <div className="absolute left-[20%] top-[40%] flex flex-col items-center animate-pulse text-amber-400">
                            <span className="text-[10px] bg-red-950/60 border border-red-900 px-1.5 py-0.5 rounded font-bold text-red-400 animate-bounce">
                              온도 높음 (상승 기류)
                            </span>
                            <span className="text-xs font-extrabold text-red-500 mt-2">↑ [저기압]</span>
                          </div>

                          {/* Sink above Sea */}
                          <div className="absolute right-[20%] top-[40%] flex flex-col items-center animate-pulse text-blue-400">
                            <span className="text-[10px] bg-blue-950/60 border border-blue-900 px-1.5 py-0.5 rounded font-bold text-blue-300">
                              온도 낮음 (하강 기류)
                            </span>
                            <span className="text-xs font-extrabold text-blue-400 mt-2">↓ [고기압]</span>
                          </div>

                          {/* Horizontal Sea Breeze Arrow */}
                          <div className="absolute bottom-[35%] left-[30%] right-[30%] flex flex-col items-center text-teal-300">
                            <span className="text-[10px] font-bold bg-teal-950/60 border border-teal-800 px-2 py-0.5 rounded">
                              바람: 바다 → 육지 (해풍)
                            </span>
                            <div className="flex items-center gap-1 mt-1.5 text-lg font-black tracking-widest animate-pulse">
                              ←←←←←←
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* NIGHT (Land Breeze: Land -> Sea) */}
                          {/* Sink above Land */}
                          <div className="absolute left-[20%] top-[40%] flex flex-col items-center animate-pulse text-blue-400">
                            <span className="text-[10px] bg-blue-950/60 border border-blue-900 px-1.5 py-0.5 rounded font-bold text-blue-300">
                              온도 낮음 (하강 기류)
                            </span>
                            <span className="text-xs font-extrabold text-blue-400 mt-2">↓ [고기압]</span>
                          </div>

                          {/* Rise above Sea */}
                          <div className="absolute right-[20%] top-[40%] flex flex-col items-center animate-pulse text-red-400">
                            <span className="text-[10px] bg-red-950/60 border border-red-900 px-1.5 py-0.5 rounded font-bold text-red-400 animate-bounce">
                              온도 높음 (상승 기류)
                            </span>
                            <span className="text-xs font-extrabold text-red-500 mt-2">↑ [저기압]</span>
                          </div>

                          {/* Horizontal Land Breeze Arrow */}
                          <div className="absolute bottom-[35%] left-[30%] right-[30%] flex flex-col items-center text-teal-300">
                            <span className="text-[10px] font-bold bg-teal-950/60 border border-teal-800 px-2 py-0.5 rounded">
                              바람: 육지 → 바다 (육풍)
                            </span>
                            <div className="flex items-center gap-1 mt-1.5 text-lg font-black tracking-widest animate-pulse">
                              →→→→→→
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Scientific Commentary */}
                  <div className="md:col-span-4 bg-slate-900/40 p-5 rounded-xl border border-slate-850 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 mb-3">
                        <Wind className="h-4 w-4 text-teal-400" />
                        기상 현상 마스터 리포트
                      </h4>
                      <div className="text-xs text-slate-300 space-y-3 leading-relaxed">
                        <p>
                          지구 지표 물질 중에서 <strong>모래(육지)</strong>는 비열이 매우 작고, <strong>물(바다)</strong>은 비열이 대단히 큽니다.
                        </p>
                        {isDay ? (
                          <div className="p-3 bg-amber-950/40 rounded border border-amber-900/60 text-amber-200">
                            <Sun className="inline h-4 w-4 mr-1" /><strong>낮 풍향 현상 (해풍):</strong> 육지가 빨리 뜨거워져서 상공으로 공기가 치솟는 저기압이 되고, 덜 데워진 바다는 차가워져 하강 기류인 고기압이 되므로 시원한 바다 바람이 육지로 불어옵니다.
                          </div>
                        ) : (
                          <div className="p-3 bg-indigo-950/40 rounded border border-indigo-900/60 text-indigo-200">
                            <Moon className="inline h-4 w-4 mr-1" /><strong>밤 풍향 현상 (육풍):</strong> 밤이 되면 비열이 작은 육지가 순식간에 차갑게 식어 하강 기류가 형성되고(고기압), 따뜻함이 상대적으로 오래 남아 있는 바다 위 공기는 상승 기류(저기압)가 됩니다. 따라서 밤엔 육지에서 바다 쪽으로 육풍이 불어 나갑니다.
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 pt-4 border-t border-slate-850">
                      * 이 원리는 대형 스케일의 계절풍(Summer/Winter Monsoon) 현상과 완전하게 일치합니다.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: OX CONCEPT QUIZ */}
          {activeTab === 'ox' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <CheckSquare className="h-6 w-6 text-teal-400" />
                      중3 과학 OX 통합 단원 평가
                    </h2>
                    <p className="text-xs text-slate-400">학습한 세 개의 핵심 단원 개념을 종합 점검하는 모듈입니다.</p>
                  </div>
                  {oxSubmitted && (
                    <button
                      onClick={resetOxQuiz}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-850 text-slate-300 border border-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-800 transition-all"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      다시 풀기
                    </button>
                  )}
                </div>

                {/* OX Topic Filter Tab */}
                <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800 mb-6 max-w-full overflow-x-auto gap-1">
                  {oxCategories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => {
                        setOxCategoryFilter(cat);
                        resetOxQuiz();
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                        oxCategoryFilter === cat
                          ? 'bg-teal-500 text-slate-900 shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Quiz Items */}
                <div className="space-y-6">
                  {filteredOxQuizData.map((q, idx) => (
                    <div
                      key={q.id}
                      className={`p-5 rounded-xl border transition-all ${
                        oxSubmitted
                          ? (oxAnswers[q.id] === q.isCorrect)
                            ? 'bg-emerald-950/10 border-emerald-500/30'
                            : 'bg-rose-950/10 border-rose-500/30'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700/60'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1.5">
                          <span className="text-[10px] text-teal-400 font-bold bg-teal-950 px-2 py-0.5 rounded border border-teal-900">
                            {q.category}
                          </span>
                          <h4 className="text-sm font-medium text-slate-100 leading-relaxed">
                            {idx + 1}. {q.question}
                          </h4>
                        </div>

                        {/* OX Choice Buttons */}
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => !oxSubmitted && setOxAnswers(prev => ({ ...prev, [q.id]: true }))}
                            disabled={oxSubmitted}
                            className={`w-10 h-10 rounded-lg text-lg font-bold flex items-center justify-center transition-all ${
                              oxAnswers[q.id] === true
                                ? 'bg-teal-500 text-slate-900 font-black shadow-lg scale-105'
                                : 'bg-slate-800 hover:bg-slate-750 text-slate-400 disabled:opacity-60'
                            }`}
                          >
                            O
                          </button>
                          <button
                            onClick={() => !oxSubmitted && setOxAnswers(prev => ({ ...prev, [q.id]: false }))}
                            disabled={oxSubmitted}
                            className={`w-10 h-10 rounded-lg text-lg font-bold flex items-center justify-center transition-all ${
                              oxAnswers[q.id] === false
                                ? 'bg-amber-500 text-slate-900 font-black shadow-lg scale-105'
                                : 'bg-slate-800 hover:bg-slate-750 text-slate-400 disabled:opacity-60'
                            }`}
                          >
                            X
                          </button>
                        </div>
                      </div>

                      {/* Explanations shown after submit */}
                      {oxSubmitted && (
                        <div className="mt-4 pt-3 border-t border-slate-800/80 flex gap-2 text-xs">
                          {oxAnswers[q.id] === q.isCorrect ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <span className={`font-semibold ${oxAnswers[q.id] === q.isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {oxAnswers[q.id] === q.isCorrect ? '정답입니다!' : '오답입니다.'} (실제 답: {q.isCorrect ? 'O' : 'X'})
                            </span>
                            <p className="text-slate-400 mt-1">{q.explanation}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Submit panel */}
                {!oxSubmitted && (
                  <div className="mt-8 pt-6 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={handleOxSubmit}
                      disabled={Object.keys(oxAnswers).length < filteredOxQuizData.length}
                      className={`px-8 py-3 rounded-lg font-bold text-sm shadow-md transition-all flex items-center gap-1.5 ${
                        Object.keys(oxAnswers).length === filteredOxQuizData.length
                          ? 'bg-teal-500 text-slate-900 hover:bg-teal-400 cursor-pointer'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-750'
                      }`}
                    >
                      <BookCheck className="h-4 w-4" />
                      채점 및 해설 확인하기 ({Object.keys(oxAnswers).length} / {filteredOxQuizData.length} 완료)
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ADVANCED QUESTIONS (심화문제) */}
          {activeTab === 'advanced' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700/50">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <Flame className="h-6 w-6 text-amber-500 animate-pulse" />
                      Vivasam 단원별 심화 모의고사
                    </h2>
                    <p className="text-xs text-slate-400">각 단원별 10문항씩 총 30문항의 정교한 고급 주관식/객관식 평가 모듈입니다.</p>
                  </div>
                  {mcqSubmitted && (
                    <button
                      onClick={resetMcqQuiz}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-850 text-slate-300 border border-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-800 transition-all"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      모의고사 초기화
                    </button>
                  )}
                </div>

                {/* MCQ Set Filter Select Buttons */}
                <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800 mb-6 max-w-full overflow-x-auto gap-1">
                  <button
                    onClick={() => { setAdvancedSet('motion'); resetMcqQuiz(); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      advancedSet === 'motion'
                        ? 'bg-amber-500 text-slate-900 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Set 1: 운동과 에너지 (10문제)
                  </button>
                  <button
                    onClick={() => { setAdvancedSet('weather'); resetMcqQuiz(); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      advancedSet === 'weather'
                        ? 'bg-amber-500 text-slate-900 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Set 2: 기권과 날씨 (10문제)
                  </button>
                  <button
                    onClick={() => { setAdvancedSet('brain'); resetMcqQuiz(); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      advancedSet === 'brain'
                        ? 'bg-amber-500 text-slate-900 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Set 3: 자극과 반응 (10문제)
                  </button>
                </div>

                {/* Problems Container */}
                <div className="space-y-8">
                  {currentSetQuestions.map((q, idx) => (
                    <div
                      key={q.id}
                      className={`p-6 rounded-2xl border transition-all ${
                        mcqSubmitted
                          ? (selectedAnswers[q.id] === q.answer)
                            ? 'bg-emerald-950/10 border-emerald-500/30'
                            : 'bg-rose-950/10 border-rose-500/30'
                          : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700/40'
                      }`}
                    >
                      <div className="space-y-4">
                        {/* Badge and Title */}
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-amber-400 bg-amber-950/60 border border-amber-900/60 px-2 py-0.5 rounded">
                            문항 {idx + 1} | {q.title}
                          </span>
                          {mcqSubmitted && (
                            selectedAnswers[q.id] === q.answer ? (
                              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                                <CheckCircle2 className="h-4 w-4" /> 정답
                              </span>
                            ) : (
                              <span className="text-xs text-rose-400 font-bold flex items-center gap-1">
                                <XCircle className="h-4 w-4" /> 오답 (선택: {selectedAnswers[q.id] || "미선택"})
                              </span>
                            )
                          )}
                        </div>

                        {/* Question Text */}
                        <p className="text-sm font-medium text-slate-100 leading-relaxed whitespace-pre-line">
                          {q.question}
                        </p>

                        {/* Options */}
                        <div className="grid grid-cols-1 gap-2 pt-2">
                          {q.options.map(opt => {
                            const isSelected = selectedAnswers[q.id] === opt.id;
                            const isCorrectAns = q.answer === opt.id;

                            let optBg = 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700/60';
                            if (isSelected) {
                              optBg = 'bg-amber-500/20 border-amber-500 text-amber-300 font-semibold';
                            }
                            if (mcqSubmitted) {
                              if (isCorrectAns) {
                                optBg = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold';
                              } else if (isSelected) {
                                optBg = 'bg-rose-500/20 border-rose-500 text-rose-300';
                              } else {
                                optBg = 'bg-slate-900/50 border-slate-850 text-slate-500 pointer-events-none';
                              }
                            }

                            return (
                              <button
                                key={opt.id}
                                disabled={mcqSubmitted}
                                onClick={() => setSelectedAnswers(prev => ({ ...prev, [q.id]: opt.id }))}
                                className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all flex items-center justify-between ${optBg}`}
                              >
                                <span>{opt.id}. {opt.text}</span>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'border-amber-400 bg-amber-500/10'
                                    : 'border-slate-600'
                                }`}>
                                  {isSelected && <div className="w-2 h-2 rounded-full bg-amber-400" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Solution shown after submit */}
                        {mcqSubmitted && (
                          <div className="mt-4 p-4 bg-slate-950/80 rounded-xl border border-slate-850 text-xs">
                            <h5 className="font-bold text-teal-400 flex items-center gap-1.5 mb-2">
                              <AlertCircle className="h-4 w-4" />
                              공식 풀이 가이드라인
                            </h5>
                            <p className="text-slate-400 leading-relaxed">{q.explanation}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Submit MCQs Panel */}
                {!mcqSubmitted && (
                  <div className="mt-10 pt-6 border-t border-slate-800 flex justify-end">
                    <button
                      onClick={handleMcqSubmit}
                      disabled={Object.keys(selectedAnswers).length < currentSetQuestions.length}
                      className={`px-8 py-3.5 rounded-xl font-bold text-sm shadow-md transition-all flex items-center gap-1.5 ${
                        Object.keys(selectedAnswers).length === currentSetQuestions.length
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-750'
                      }`}
                    >
                      <BookCheck className="h-4 w-4" />
                      시험지 채점 및 피드백 받기 ({Object.keys(selectedAnswers).length} / {currentSetQuestions.length} 완료)
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

      {/* ==========================================
          RIGHT SIDEBAR: TELEMETRY & STUDY TOOLS
          ========================================== */}
      <aside className="w-full lg:w-80 shrink-0 space-y-6">

        {/* Score & Progression Dashboard */}
        <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Award className="h-4 w-4 text-teal-400" />
            실시간 학습 통계 대시보드
          </h3>

          <div className="grid grid-cols-2 gap-3">
            {/* OX Stats */}
            <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-850 text-center space-y-1">
              <span className="text-[10px] text-slate-500 block">OX 퀴즈</span>
              {oxSubmitted ? (
                <>
                  <div className="text-lg font-black text-teal-400">
                    {oxStats.correct} / {oxStats.solved}
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 bg-teal-950 text-teal-400 rounded-full font-bold">
                    성공률 {Math.round((oxStats.correct / oxStats.solved) * 100)}%
                  </span>
                </>
              ) : (
                <div className="text-slate-400 text-xs font-semibold py-2">대기 중</div>
              )}
            </div>

            {/* MCQ Stats */}
            <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-850 text-center space-y-1">
              <span className="text-[10px] text-slate-500 block">심화 모의고사</span>
              {mcqSubmitted ? (
                <>
                  <div className="text-lg font-black text-amber-400">
                    {advStats.correct} / {advStats.solved}
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 bg-amber-950 text-amber-400 rounded-full font-bold">
                    성공률 {Math.round((advStats.correct / advStats.solved) * 100)}%
                  </span>
                </>
              ) : (
                <div className="text-slate-400 text-xs font-semibold py-2">대기 중</div>
              )}
            </div>
          </div>

          {/* Real-time Wrong List (오답 노트 요약) */}
          {(oxStats.wrongList.length > 0 || advStats.wrongList.length > 0) && (
            <div className="p-3 bg-rose-500/5 rounded-xl border border-rose-500/10 space-y-2">
              <div className="text-[11px] font-bold text-rose-400 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" />
                선택 집중 보완 과제
              </div>
              <ul className="text-[10px] text-slate-400 space-y-1 pl-4 list-disc leading-relaxed">
                {oxStats.wrongList.map(q => (
                  <li key={`ox-${q.id}`}>기권과 날씨: <strong className="text-slate-300">[{q.category}]</strong> 원리를 오해함.</li>
                ))}
                {advStats.wrongList.map(q => (
                  <li key={`mcq-${q.id}`}>과학 문항: <strong className="text-slate-300">[{q.title}]</strong> 개념을 보완해야 함.</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Real-time Physics Formula Simulator & Calculator */}
        <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700/50 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calculator className="h-4 w-4 text-teal-400" />
            실시간 수식 시뮬레이터 (계산기)
          </h3>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            질량, 높이, 속도를 대입하여 과학 에너지가 실제 기적처럼 계산되는 공식 연동 모듈입니다.
          </p>

          <div className="space-y-2.5">
            {/* Mass Input */}
            <div className="space-y-1">
              <label htmlFor="calc-mass" className="text-[10px] text-slate-400 block font-semibold">물체의 질량 (m)</label>
              <div className="relative">
                <input
                  id="calc-mass"
                  type="number"
                  placeholder="예: 0.1 (g는 kg로 꼭 변환!)"
                  value={calcMass}
                  onChange={(e) => setCalcCalcMass(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-teal-500"
                />
                <span className="absolute right-2.5 top-1.5 text-[10px] text-slate-500 font-bold">kg</span>
              </div>
            </div>

            {/* Height Input */}
            <div className="space-y-1">
              <label htmlFor="calc-height" className="text-[10px] text-slate-400 block font-semibold">지표면 기준 높이 (h)</label>
              <div className="relative">
                <input
                  id="calc-height"
                  type="number"
                  placeholder="예: 5"
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-teal-500"
                />
                <span className="absolute right-2.5 top-1.5 text-[10px] text-slate-500 font-bold">m</span>
              </div>
            </div>

            {/* Velocity Input */}
            <div className="space-y-1">
              <label htmlFor="calc-velocity" className="text-[10px] text-slate-400 block font-semibold">운동 속도 (v)</label>
              <div className="relative">
                <input
                  id="calc-velocity"
                  type="number"
                  placeholder="예: 20"
                  value={calcVelocity}
                  onChange={(e) => setCalcVelocity(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-teal-500"
                />
                <span className="absolute right-2.5 top-1.5 text-[10px] text-slate-500 font-bold">m/s</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => handleCalculate('potential')}
              className="flex-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] py-2 rounded-lg text-teal-300 font-bold transition-all"
            >
              위치 에너지 구하기
            </button>
            <button
              onClick={() => handleCalculate('kinetic')}
              className="flex-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] py-2 rounded-lg text-amber-300 font-bold transition-all"
            >
              운동 에너지 구하기
            </button>
          </div>

          {/* Calculator Output */}
          {calcResult && (
            <div className={`p-3 rounded-lg border text-xs leading-relaxed ${
              calcResult.kind === 'error'
                ? 'bg-rose-950/40 border-rose-900/60 text-rose-300'
                : 'bg-slate-950 border-slate-850 text-slate-100'
            }`}>
              {calcResult.kind === 'error' ? (
                <span>{calcResult.message}</span>
              ) : (
                <div className="space-y-1">
                  <div className="text-[10px] text-slate-500">
                    적용 공식: {calcResult.energyType === 'potential' ? 'Ep = 9.8mh' : 'Ek = 1/2 m v²'}
                  </div>
                  <div className="font-mono text-slate-300 text-[11px]">{calcResult.formula}</div>
                  <div className="text-sm font-bold text-teal-400">
                    = {calcResult.value} <span className="text-xs text-slate-400">J (줄)</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </main>

    {/* ==========================================
        FOOTER SECTION
        ========================================== */}
    <footer className="border-t border-slate-800 bg-slate-950 py-6 text-center text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p>© 2026 중학교 3학년 과학 대화형 학습 도우미. All Rights Reserved.</p>
        <p className="mt-1.5 text-[10px] text-slate-600">이 웹은 비상교육 및 비바샘 중등 교과 과정 해설 기준에 맞추어 맞춤 개발되었습니다.</p>
      </div>
    </footer>
  </div>
);
}
