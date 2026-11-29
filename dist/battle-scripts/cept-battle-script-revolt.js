// 컬드셉트 리볼트 (Nintendo 3DS, 2016) — Dedicated Card Battle Motion & Visual Choreography Script
// Cards: 489 (Creatures: 281, Items: 75, Spells: 133, Missing: 0)
// Visual Theme: revolt_arcane_high_contrast | HUD: revolt_tactical_dual
(function (root) {
  'use strict';

  const EDITION_PROFILE = {
  "id": "revolt",
  "title": "컬드셉트 리볼트 (Nintendo 3DS, 2016)",
  "year": 2016,
  "platform": "Nintendo 3DS",
  "visualTheme": {
    "paletteMode": "revolt_arcane_high_contrast",
    "cardIdleAngleDeg": 7,
    "entryStyle": "arcane_portal_flip",
    "vsPlateStyle": "diagonal_slash_cutin",
    "hitStopScale": 1.05,
    "cameraZoomScale": 1.14,
    "finisherSlowMo": {
      "enabled": true,
      "factor": 0.32,
      "durationMs": 420
    },
    "hudStyle": "revolt_tactical_dual",
    "backdropTint": "contrast(1.1) saturate(1.12)",
    "signatureFx": [
      "spectral_hand_grasp",
      "arcane_scroll_nova",
      "secret_art_cutin",
      "synthesis_fusion_ring",
      "vigorous_pulse"
    ]
  },
  "editionMechanics": [
    "리볼트 489장 + 고유 키워드 전용 연출: 시크릿 아츠(Secret Art), 신서시스(Synthesis), 불굴(Vigorous), 탐욕(Greed), 주문 내성(Anti-Spell), 에보(Evo) 진화 발광",
    "-YgxWAM-gk8 실측: 바닥에서 솟아오르는 거대 보라색 암흑 손아귀(spectral_hand) 압살 + 초대형 청백/자홍 아케인 스크롤 폭발",
    "전투 전 하단 전술 예측 패널(예상 피해·키워드 배지) 최적화"
  ],
  "counts": {
    "creatures": 281,
    "items": 75,
    "spells": 133,
    "total": 489,
    "rawCount": 489,
    "missing": 0
  }
};

  const MOTION_PRESETS = {
  "lunge_slash": {
    "label": "검/도끼 가로 베기 돌진",
    "ranged": false,
    "durationMs": 760,
    "easing": "cubic-bezier(.24,.08,.22,1)",
    "hitStopMs": 55,
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 42,
      "opacity": 0.72,
      "spreadScale": 1.28
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.22,
        "dx": -0.12,
        "dy": 0.02,
        "tyPct": 2,
        "sx": 0.95,
        "sy": 1.05,
        "rot": -11,
        "rotY": -16
      },
      {
        "offset": 0.48,
        "dx": 0.64,
        "dy": -0.02,
        "tyPct": -3,
        "sx": 1.13,
        "sy": 0.93,
        "rot": 13,
        "rotY": 22
      },
      {
        "offset": 0.64,
        "dx": 0.56,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.05,
        "sy": 0.98,
        "rot": 7,
        "rotY": 10
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "overhead_cleave": {
    "label": "대검/배틀액스 도약 내려찍기",
    "ranged": false,
    "durationMs": 840,
    "easing": "cubic-bezier(.3,.05,.2,1)",
    "hitStopMs": 90,
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "spiritTrail": {
      "count": 3,
      "intervalMs": 38,
      "opacity": 0.8,
      "spreadScale": 1.35
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.28,
        "dx": -0.07,
        "dy": 0,
        "tyPct": -24,
        "sx": 1.09,
        "sy": 1.08,
        "rot": -17,
        "rotY": -12
      },
      {
        "offset": 0.5,
        "dx": 0.6,
        "dy": 0.04,
        "tyPct": 7,
        "sx": 1.15,
        "sy": 0.87,
        "rot": 19,
        "rotY": 24
      },
      {
        "offset": 0.66,
        "dx": 0.52,
        "dy": 0.02,
        "tyPct": 2,
        "sx": 1.04,
        "sy": 0.96,
        "rot": 10,
        "rotY": 12
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "leap_dive": {
    "label": "기사/비행 도약 강습",
    "ranged": false,
    "durationMs": 800,
    "easing": "cubic-bezier(.22,.1,.25,1)",
    "hitStopMs": 70,
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "spiritTrail": {
      "count": 3,
      "intervalMs": 35,
      "opacity": 0.78,
      "spreadScale": 1.38
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.18,
        "dx": -0.06,
        "dy": 0,
        "tyPct": 9,
        "sx": 1.09,
        "sy": 0.88,
        "rot": -7,
        "rotY": 0
      },
      {
        "offset": 0.38,
        "dx": 0.3,
        "dy": 0,
        "tyPct": -40,
        "sx": 1.13,
        "sy": 1.12,
        "rot": -11,
        "rotY": -16
      },
      {
        "offset": 0.52,
        "dx": 0.62,
        "dy": 0,
        "tyPct": 2,
        "sx": 1.11,
        "sy": 0.92,
        "rot": 15,
        "rotY": 18
      },
      {
        "offset": 0.68,
        "dx": 0.52,
        "dy": 0,
        "tyPct": -4,
        "sx": 1.02,
        "sy": 1.02,
        "rot": 6,
        "rotY": 8
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "dive_bomb": {
    "label": "초고공 급강하 폭격 (피닉스/그리폰/와이번)",
    "ranged": false,
    "durationMs": 860,
    "easing": "cubic-bezier(.25,.05,.2,1)",
    "hitStopMs": 85,
    "camera": {
      "zoom": 1.14,
      "tiltDeg": 3,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "spiritTrail": {
      "count": 4,
      "intervalMs": 30,
      "opacity": 0.82,
      "spreadScale": 1.44
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.28,
        "dx": -0.1,
        "dy": 0,
        "tyPct": -54,
        "sx": 0.92,
        "sy": 1.14,
        "rot": -18,
        "rotY": -20
      },
      {
        "offset": 0.5,
        "dx": 0.66,
        "dy": 0,
        "tyPct": 6,
        "sx": 1.18,
        "sy": 0.86,
        "rot": 22,
        "rotY": 22
      },
      {
        "offset": 0.72,
        "dx": 0.44,
        "dy": 0,
        "tyPct": -12,
        "sx": 1.04,
        "sy": 1.04,
        "rot": 6,
        "rotY": 10
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "thrust_pierce": {
    "label": "창/단검/뿔 고속 직선 관통",
    "ranged": false,
    "durationMs": 700,
    "easing": "cubic-bezier(.4,0,.2,1)",
    "hitStopMs": 55,
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "spiritTrail": {
      "count": 3,
      "intervalMs": 30,
      "opacity": 0.74,
      "spreadScale": 1.25
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.24,
        "dx": -0.16,
        "dy": 0,
        "tyPct": 0,
        "sx": 0.88,
        "sy": 1.08,
        "rot": -4,
        "rotY": -20
      },
      {
        "offset": 0.46,
        "dx": 0.7,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.2,
        "sy": 0.88,
        "rot": 6,
        "rotY": 14
      },
      {
        "offset": 0.58,
        "dx": 0.6,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.06,
        "sy": 0.96,
        "rot": 3,
        "rotY": 8
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "shadow_blink": {
    "label": "닌자/암살자 순간이동 배후 일섬",
    "ranged": false,
    "durationMs": 740,
    "easing": "cubic-bezier(.3,0,.2,1)",
    "hitStopMs": 70,
    "camera": {
      "zoom": 1.11,
      "tiltDeg": -2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 3
    },
    "spiritTrail": {
      "count": 4,
      "intervalMs": 28,
      "opacity": 0.85,
      "spreadScale": 1.32
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.22,
        "dx": 0.12,
        "dy": 0,
        "tyPct": -6,
        "sx": 0.65,
        "sy": 1.18,
        "rot": 14,
        "rotY": 60
      },
      {
        "offset": 0.44,
        "dx": 0.72,
        "dy": 0,
        "tyPct": -4,
        "sx": 1.18,
        "sy": 0.92,
        "rot": -14,
        "rotY": -24
      },
      {
        "offset": 0.62,
        "dx": 0.62,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.04,
        "sy": 1,
        "rot": -4,
        "rotY": 0
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "heavy_smash": {
    "label": "거인/골렘/둔기 지진 내려치기",
    "ranged": false,
    "durationMs": 880,
    "easing": "cubic-bezier(.35,.04,.2,1)",
    "hitStopMs": 115,
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 55,
      "opacity": 0.68,
      "spreadScale": 1.44
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.3,
        "dx": 0.08,
        "dy": 0,
        "tyPct": -26,
        "sx": 1.22,
        "sy": 0.88,
        "rot": -9,
        "rotY": -8
      },
      {
        "offset": 0.5,
        "dx": 0.56,
        "dy": 0,
        "tyPct": 12,
        "sx": 0.9,
        "sy": 1.18,
        "rot": 13,
        "rotY": 12
      },
      {
        "offset": 0.68,
        "dx": 0.48,
        "dy": 0,
        "tyPct": 4,
        "sx": 1.05,
        "sy": 0.96,
        "rot": 5,
        "rotY": 6
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "quake_stomp": {
    "label": "초대형 지각 충격파 (콜로서스/베히모스/타이탄)",
    "ranged": false,
    "durationMs": 920,
    "easing": "cubic-bezier(.4,.02,.2,1)",
    "hitStopMs": 130,
    "camera": {
      "zoom": 1.18,
      "tiltDeg": 3.4,
      "shakePx": 16,
      "shakeMs": 480,
      "chromaticPx": 3.5
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 60,
      "opacity": 0.72,
      "spreadScale": 1.5
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.34,
        "dx": 0.04,
        "dy": 0,
        "tyPct": -32,
        "sx": 1.26,
        "sy": 0.92,
        "rot": -6,
        "rotY": 0
      },
      {
        "offset": 0.52,
        "dx": 0.44,
        "dy": 0,
        "tyPct": 14,
        "sx": 1.16,
        "sy": 0.82,
        "rot": 8,
        "rotY": 6
      },
      {
        "offset": 0.74,
        "dx": 0.38,
        "dy": 0,
        "tyPct": 4,
        "sx": 1.04,
        "sy": 0.98,
        "rot": 2,
        "rotY": 8
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "beast_pounce": {
    "label": "야수/발톱 2단 할퀴기 돌진",
    "ranged": false,
    "durationMs": 780,
    "easing": "cubic-bezier(.25,.1,.25,1)",
    "hitStopMs": 55,
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "spiritTrail": {
      "count": 3,
      "intervalMs": 36,
      "opacity": 0.75,
      "spreadScale": 1.3
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.2,
        "dx": -0.1,
        "dy": 0,
        "tyPct": 7,
        "sx": 1.07,
        "sy": 0.89,
        "rot": -10,
        "rotY": -14
      },
      {
        "offset": 0.42,
        "dx": 0.58,
        "dy": 0,
        "tyPct": -10,
        "sx": 1.13,
        "sy": 0.93,
        "rot": 15,
        "rotY": 16
      },
      {
        "offset": 0.56,
        "dx": 0.64,
        "dy": 0,
        "tyPct": 4,
        "sx": 1.08,
        "sy": 0.96,
        "rot": -9,
        "rotY": -10
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "jaw_chomp": {
    "label": "울프/티라노/하이드라 3D 턱 물기 돌진",
    "ranged": false,
    "durationMs": 800,
    "easing": "cubic-bezier(.3,.08,.2,1)",
    "hitStopMs": 80,
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 42,
      "opacity": 0.76,
      "spreadScale": 1.36
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.24,
        "dx": -0.09,
        "dy": 0,
        "tyPct": -7,
        "sx": 0.94,
        "sy": 1.14,
        "rot": -11,
        "rotY": -14
      },
      {
        "offset": 0.48,
        "dx": 0.66,
        "dy": 0,
        "tyPct": 2,
        "sx": 1.2,
        "sy": 0.86,
        "rot": 9,
        "rotY": 20
      },
      {
        "offset": 0.62,
        "dx": 0.58,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.06,
        "sy": 0.96,
        "rot": 4,
        "rotY": 10
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "whip_lash": {
    "label": "촉수/뱀/덩굴 채찍 후려치기",
    "ranged": false,
    "durationMs": 760,
    "easing": "cubic-bezier(.3,.1,.2,1)",
    "hitStopMs": 50,
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "spiritTrail": {
      "count": 3,
      "intervalMs": 34,
      "opacity": 0.66,
      "spreadScale": 1.26
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.22,
        "dx": -0.07,
        "dy": 0,
        "tyPct": -4,
        "sx": 0.91,
        "sy": 1.12,
        "rot": -15,
        "rotY": -24
      },
      {
        "offset": 0.48,
        "dx": 0.44,
        "dy": 0,
        "tyPct": 2,
        "sx": 1.18,
        "sy": 0.89,
        "rot": 17,
        "rotY": 24
      },
      {
        "offset": 0.64,
        "dx": 0.34,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.04,
        "sy": 0.98,
        "rot": 6,
        "rotY": 10
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "spin_gale": {
    "label": "바람/회오리 360도 회전 돌진",
    "ranged": true,
    "durationMs": 780,
    "easing": "cubic-bezier(.2,.6,.3,1)",
    "hitStopMs": 45,
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "spiritTrail": {
      "count": 3,
      "intervalMs": 36,
      "opacity": 0.7,
      "spreadScale": 1.32
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.28,
        "dx": -0.04,
        "dy": 0,
        "tyPct": -14,
        "sx": 1.07,
        "sy": 1.07,
        "rot": -8,
        "rotY": 190
      },
      {
        "offset": 0.54,
        "dx": 0.16,
        "dy": 0,
        "tyPct": -8,
        "sx": 1.13,
        "sy": 1.08,
        "rot": 8,
        "rotY": 370
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 370
      }
    ]
  },
  "ranged_volley": {
    "label": "궁수/석궁/투척 후퇴 반동 + 다연발 사격",
    "ranged": true,
    "durationMs": 760,
    "easing": "cubic-bezier(.25,.1,.25,1)",
    "hitStopMs": 35,
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "spiritTrail": {
      "count": 1,
      "intervalMs": 50,
      "opacity": 0.45,
      "spreadScale": 1.15
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.26,
        "dx": -0.09,
        "dy": 0,
        "tyPct": -2,
        "sx": 1.06,
        "sy": 1.04,
        "rot": -8,
        "rotY": -12
      },
      {
        "offset": 0.48,
        "dx": 0.05,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.11,
        "sy": 0.95,
        "rot": 4,
        "rotY": 12
      },
      {
        "offset": 0.64,
        "dx": -0.05,
        "dy": 0,
        "tyPct": 2,
        "sx": 0.98,
        "sy": 1.02,
        "rot": -3,
        "rotY": 6
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "beam_breath": {
    "label": "화염/수류/냉기 브레스·탄환 발사 (ep02 필라 실측)",
    "ranged": true,
    "durationMs": 820,
    "easing": "cubic-bezier(.25,.1,.25,1)",
    "hitStopMs": 60,
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "spiritTrail": {
      "count": 1,
      "intervalMs": 50,
      "opacity": 0.58,
      "spreadScale": 1.26
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.28,
        "dx": -0.1,
        "dy": 0,
        "tyPct": -4,
        "sx": 1.09,
        "sy": 1.09,
        "rot": -9,
        "rotY": -12
      },
      {
        "offset": 0.46,
        "dx": 0.09,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.16,
        "sy": 0.93,
        "rot": 7,
        "rotY": 14
      },
      {
        "offset": 0.72,
        "dx": 0.02,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.05,
        "sy": 0.98,
        "rot": 2,
        "rotY": 10
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "prism_beam": {
    "label": "성광/아케인 직선 빔 (리볼트 스크롤·에이스 실측)",
    "ranged": true,
    "durationMs": 840,
    "easing": "cubic-bezier(.28,.06,.22,1)",
    "hitStopMs": 75,
    "camera": {
      "zoom": 1.13,
      "tiltDeg": 1.8,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 3
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 40,
      "opacity": 0.7,
      "spreadScale": 1.32
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.3,
        "dx": -0.05,
        "dy": 0,
        "tyPct": -14,
        "sx": 1.12,
        "sy": 1.12,
        "rot": -5,
        "rotY": -10
      },
      {
        "offset": 0.5,
        "dx": 0.08,
        "dy": 0,
        "tyPct": -10,
        "sx": 1.18,
        "sy": 0.96,
        "rot": 5,
        "rotY": 16
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "cast_pillar": {
    "label": "마법사/두루마리 부양 영창 + 마법진 + 빛기둥",
    "ranged": true,
    "durationMs": 860,
    "easing": "cubic-bezier(.3,.08,.3,1)",
    "hitStopMs": 65,
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 45,
      "opacity": 0.62,
      "spreadScale": 1.28
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.3,
        "dx": -0.02,
        "dy": 0,
        "tyPct": -16,
        "sx": 1.09,
        "sy": 1.09,
        "rot": -4,
        "rotY": -14
      },
      {
        "offset": 0.54,
        "dx": 0.06,
        "dy": 0,
        "tyPct": -10,
        "sx": 1.15,
        "sy": 1.1,
        "rot": 4,
        "rotY": 14
      },
      {
        "offset": 0.76,
        "dx": 0.02,
        "dy": 0,
        "tyPct": -4,
        "sx": 1.04,
        "sy": 1.04,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "orbital_barrage": {
    "label": "유성/낙석/광역 다중 폭격 (뉴클리어/메테오)",
    "ranged": true,
    "durationMs": 920,
    "easing": "cubic-bezier(.3,.05,.2,1)",
    "hitStopMs": 95,
    "camera": {
      "zoom": 1.16,
      "tiltDeg": 2.6,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3.5
    },
    "spiritTrail": {
      "count": 3,
      "intervalMs": 40,
      "opacity": 0.72,
      "spreadScale": 1.38
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.32,
        "dx": -0.04,
        "dy": 0,
        "tyPct": -20,
        "sx": 1.14,
        "sy": 1.14,
        "rot": -6,
        "rotY": -16
      },
      {
        "offset": 0.54,
        "dx": 0.06,
        "dy": 0,
        "tyPct": -6,
        "sx": 1.2,
        "sy": 1.04,
        "rot": 6,
        "rotY": 16
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "bolt_strike": {
    "label": "번개/전격 충전 + 수직 낙뢰",
    "ranged": true,
    "durationMs": 780,
    "easing": "cubic-bezier(.3,.05,.2,1)",
    "hitStopMs": 80,
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2,
      "shakePx": 11,
      "shakeMs": 320,
      "chromaticPx": 2.8
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 36,
      "opacity": 0.72,
      "spreadScale": 1.32
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.24,
        "dx": -0.03,
        "dy": 0,
        "tyPct": -13,
        "sx": 1.11,
        "sy": 1.11,
        "rot": -5,
        "rotY": 0
      },
      {
        "offset": 0.46,
        "dx": 0.04,
        "dy": 0,
        "tyPct": -6,
        "sx": 1.17,
        "sy": 0.96,
        "rot": 5,
        "rotY": 12
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "spectral_grasp": {
    "label": "암흑 거대 손아귀 압살 (리볼트 3DS 실측)",
    "ranged": true,
    "durationMs": 880,
    "easing": "cubic-bezier(.35,0,.2,1)",
    "hitStopMs": 100,
    "camera": {
      "zoom": 1.14,
      "tiltDeg": -2.4,
      "shakePx": 10,
      "shakeMs": 340,
      "chromaticPx": 3.2
    },
    "spiritTrail": {
      "count": 3,
      "intervalMs": 42,
      "opacity": 0.75,
      "spreadScale": 1.38
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.32,
        "dx": 0.05,
        "dy": 0,
        "tyPct": -10,
        "sx": 1.14,
        "sy": 1.14,
        "rot": -4,
        "rotY": -12
      },
      {
        "offset": 0.58,
        "dx": 0.14,
        "dy": 0,
        "tyPct": 4,
        "sx": 1.22,
        "sy": 1.12,
        "rot": 4,
        "rotY": 14
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "curse_gaze": {
    "label": "즉사/석화/수면/암흑 시선 파동",
    "ranged": true,
    "durationMs": 880,
    "easing": "cubic-bezier(.4,0,.2,1)",
    "hitStopMs": 95,
    "camera": {
      "zoom": 1.15,
      "tiltDeg": -1.8,
      "shakePx": 8,
      "shakeMs": 300,
      "chromaticPx": 3.5
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 45,
      "opacity": 0.68,
      "spreadScale": 1.36
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.34,
        "dx": 0.06,
        "dy": 0,
        "tyPct": -6,
        "sx": 1.15,
        "sy": 1.15,
        "rot": 0,
        "rotY": -10
      },
      {
        "offset": 0.6,
        "dx": 0.14,
        "dy": 0,
        "tyPct": -8,
        "sx": 1.22,
        "sy": 1.18,
        "rot": 3,
        "rotY": 12
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "slap_charm": {
    "label": "요정/정령/인간형 손바닥·매혹 타격",
    "ranged": false,
    "durationMs": 740,
    "easing": "cubic-bezier(.25,.1,.25,1)",
    "hitStopMs": 42,
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 40,
      "opacity": 0.62,
      "spreadScale": 1.2
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.25,
        "dx": -0.06,
        "dy": 0,
        "tyPct": -8,
        "sx": 1.04,
        "sy": 1.04,
        "rot": -10,
        "rotY": -15
      },
      {
        "offset": 0.5,
        "dx": 0.54,
        "dy": 0,
        "tyPct": -4,
        "sx": 1.09,
        "sy": 0.96,
        "rot": 12,
        "rotY": 18
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "ram_charge": {
    "label": "전차/갑각/몸통박치기 직진 충돌",
    "ranged": false,
    "durationMs": 780,
    "easing": "cubic-bezier(.4,0,.2,1)",
    "hitStopMs": 90,
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
      "chromaticPx": 2.2
    },
    "spiritTrail": {
      "count": 2,
      "intervalMs": 40,
      "opacity": 0.74,
      "spreadScale": 1.32
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.26,
        "dx": -0.15,
        "dy": 0,
        "tyPct": 4,
        "sx": 1.09,
        "sy": 0.91,
        "rot": -6,
        "rotY": 0
      },
      {
        "offset": 0.48,
        "dx": 0.68,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.15,
        "sy": 0.89,
        "rot": 8,
        "rotY": 4
      },
      {
        "offset": 0.62,
        "dx": 0.54,
        "dy": 0,
        "tyPct": -2,
        "sx": 0.96,
        "sy": 1.04,
        "rot": -3,
        "rotY": 8
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "defensive_guard": {
    "label": "방어형/아이돌/성벽 반격·반사 자세",
    "ranged": true,
    "durationMs": 700,
    "easing": "cubic-bezier(.25,.1,.25,1)",
    "hitStopMs": 40,
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "spiritTrail": {
      "count": 1,
      "intervalMs": 50,
      "opacity": 0.42,
      "spreadScale": 1.12
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.32,
        "dx": 0.04,
        "dy": 0,
        "tyPct": 2,
        "sx": 1.08,
        "sy": 0.96,
        "rot": 0,
        "rotY": 0
      },
      {
        "offset": 0.6,
        "dx": 0.08,
        "dy": 0,
        "tyPct": 0,
        "sx": 1.1,
        "sy": 1.04,
        "rot": 0,
        "rotY": 4
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  },
  "swarm_buzz": {
    "label": "곤충/박쥐/소형 비행 지그재그 다단 돌진",
    "ranged": false,
    "durationMs": 780,
    "easing": "cubic-bezier(.2,.5,.3,1)",
    "hitStopMs": 38,
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.5,
      "shakePx": 6,
      "shakeMs": 230,
      "chromaticPx": 1.2
    },
    "spiritTrail": {
      "count": 4,
      "intervalMs": 28,
      "opacity": 0.68,
      "spreadScale": 1.24
    },
    "keyframes": [
      {
        "offset": 0,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      },
      {
        "offset": 0.18,
        "dx": 0.18,
        "dy": 0,
        "tyPct": -18,
        "sx": 1.02,
        "sy": 0.98,
        "rot": 10,
        "rotY": 16
      },
      {
        "offset": 0.36,
        "dx": 0.44,
        "dy": 0,
        "tyPct": 10,
        "sx": 1.08,
        "sy": 0.94,
        "rot": -12,
        "rotY": -12
      },
      {
        "offset": 0.52,
        "dx": 0.62,
        "dy": 0,
        "tyPct": -8,
        "sx": 1.1,
        "sy": 0.96,
        "rot": 14,
        "rotY": 16
      },
      {
        "offset": 1,
        "dx": 0,
        "dy": 0,
        "tyPct": 0,
        "sx": 1,
        "sy": 1,
        "rot": 0,
        "rotY": 10
      }
    ]
  }
};
  const CREATURE_SCRIPTS = {
  "archbishop": {
    "key": "archbishop",
    "name": "Archbishop",
    "jp": "アーチビショップ",
    "number": 2,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 30,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      },
      {
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Archbishop",
    "editionJp": "アーチビショップ",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Immune to Destroy Item and Steal Item effects ; Vigorous ; Secret Art (30G): Removes [senchant] from target creature. (Ignores Anti-Spell.)"
  },
  "archchemic": {
    "key": "archchemic",
    "name": "Archchemic",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Archchemic",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Neutralizes: Scroll Attacks ; Reduces cost of Terrain Change for the territory this creature is on to 50G."
  },
  "armoreddragon": {
    "key": "armoreddragon",
    "name": "Armored Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "neutral",
    "st": 60,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Armored Dragon",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "先制 ; Secret Art (80G): HP-30 to target [neutral] creature."
  },
  "baldanders": {
    "key": "baldanders",
    "name": "Baldanders",
    "jp": "バルダンダース",
    "number": 4,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 30,
    "motion": "ram_charge",
    "prop": null,
    "propStyle": "none",
    "fx": "magic",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      }
    ],
    "editionName": "Baldanders",
    "editionJp": "バルダンダース",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "In Battle: Transforms into a random creature."
  },
  "bandit": {
    "key": "bandit",
    "name": "Bandit",
    "jp": "バンディット",
    "number": 5,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 20,
    "motion": "thrust_pierce",
    "prop": "dagger",
    "propStyle": "thrust",
    "fx": "slash",
    "secondaryFx": "death",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "steal_gold",
        "callout": "마력 강탈",
        "fx": "gold"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Bandit",
    "editionJp": "バンディット",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Support: All ; Attack Bonus: Steals (damage dealt x2)G from opponent."
  },
  "beastgear": {
    "key": "beastgear",
    "name": "Beast Gear",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "neutral",
    "st": 30,
    "hp": 30,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Beast Gear",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Neutralizes: Scroll Attacks ; Anti-Spell"
  },
  "borgess": {
    "key": "borgess",
    "name": "Borgess",
    "jp": "ボージェス",
    "number": 10,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "ps1"
    ],
    "element": "neutral",
    "st": 30,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Borgess",
    "editionJp": "ボージェス",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Boost: HP+20 to [neutral] creatures."
  },
  "clockworkowl": {
    "key": "clockworkowl",
    "name": "Clockwork Owl",
    "jp": "クロックアウル",
    "number": 14,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 20,
    "motion": "leap_dive",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": "slash",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Clockwork Owl",
    "editionJp": "クロックアウル",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Secret Art (40G): Target Cepter can choose movement direction next turn."
  },
  "creepingcoin": {
    "key": "creepingcoin",
    "name": "Creeping Coin",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 10,
    "hp": 30,
    "motion": "thrust_pierce",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "self_destruct",
        "callout": "자폭/소멸",
        "fx": "ember"
      }
    ],
    "editionName": "Creeping Coin",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Battle End: User gains 100G ; If destroyed in combat or by a spell, user gains 100G."
  },
  "decoy": {
    "key": "decoy",
    "name": "Decoy",
    "jp": "デコイ",
    "number": 19,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 10,
    "motion": "defensive_guard",
    "prop": "shield",
    "propStyle": "guard",
    "fx": "ward",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "shatter",
    "sound": {
      "charge": "charge",
      "cast": "ward",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "reflect",
        "callout": "반사",
        "fx": "reflect"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Decoy",
    "editionJp": "デコイ",
    "editionSt": 0,
    "editionHp": 10,
    "editionAbility": "Reflects: Normal Attacks"
  },
  "fighter": {
    "key": "fighter",
    "name": "Fighter",
    "jp": "ファイター",
    "number": 22,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 40,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Fighter",
    "editionJp": "ファイター",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "-"
  },
  "goblin": {
    "key": "goblin",
    "name": "Goblin",
    "jp": "ゴブリン",
    "number": 24,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 30,
    "motion": "lunge_slash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Goblin",
    "editionJp": "ゴブリン",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "-"
  },
  "goldentotem": {
    "key": "goldentotem",
    "name": "Golden Totem",
    "jp": "ゴールドトーテム",
    "number": 26,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 30,
    "motion": "defensive_guard",
    "prop": "shield",
    "propStyle": "guard",
    "fx": "ward",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "shatter",
    "sound": {
      "charge": "charge",
      "cast": "ward",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Golden Totem",
    "editionJp": "ゴールドトーテム",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "防御型 ; Secret Art (0G): Gives its user 200G, then is destroyed."
  },
  "greatfossil": {
    "key": "greatfossil",
    "name": "Great Fossil",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 50,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Great Fossil",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "防御型 ; Does not claim tolls ; Upon Defeat: Transforms into Tyrannosaurus."
  },
  "groundgear": {
    "key": "groundgear",
    "name": "Ground Gear",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 40,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Ground Gear",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Support: All ; Neutralizes: Scroll Attacks. ; Transforms into Androgear if Sky Gear is used as Support."
  },
  "halfling": {
    "key": "halfling",
    "name": "Halfling",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 30,
    "hp": 30,
    "motion": "thrust_pierce",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Halfling",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Anti-Spell ; Receives land effect from lands of any element."
  },
  "hidebehind": {
    "key": "hidebehind",
    "name": "Hidebehind",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 30,
    "hp": 40,
    "motion": "thrust_pierce",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Hidebehind",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Secret Art (40G): Adds \"Land Effect\" [senchant] to user's target creature."
  },
  "ironmonger": {
    "key": "ironmonger",
    "name": "Ironmonger",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 30,
    "motion": "thrust_pierce",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Ironmonger",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Secret Art (50G): User draws an Item Card."
  },
  "legendarypharos": {
    "key": "legendarypharos",
    "name": "Legendary Pharos",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 50,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Legendary Pharos",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "防御型 ; Does not receive lap recovery ; Secret Art (80G): Summons Statue to all adjacent lands."
  },
  "livingamulet": {
    "key": "livingamulet",
    "name": "Living Amulet",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 10,
    "motion": "thrust_pierce",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Living Amulet",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 10,
    "editionAbility": "Item Creature ; Upon Defeat: Revives as Living Amulet if opponent did not equip a weapon."
  },
  "livingarmor": {
    "key": "livingarmor",
    "name": "Living Armor",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 40,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Living Armor",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "Item Creature ; In Battle: ST+50 if used as a creature."
  },
  "livingbomb": {
    "key": "livingbomb",
    "name": "Living Bomb",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 10,
    "hp": 30,
    "motion": "thrust_pierce",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Living Bomb",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Item Creature ; Battle End: Destroys opponent and self if your creature has 20 or less HP left."
  },
  "livingglove": {
    "key": "livingglove",
    "name": "Living Glove",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Living Glove",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Item Creature ; In Battle: ST&HP=(Number of creatures in play with a different element from this creature x5)."
  },
  "livinghelmet": {
    "key": "livinghelmet",
    "name": "Living Helmet",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 30,
    "motion": "thrust_pierce",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Living Helmet",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Item Creature"
  },
  "lunatichare": {
    "key": "lunatichare",
    "name": "Lunatic Hare",
    "jp": "ルナティックヘア",
    "number": 37,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Lunatic Hare",
    "editionJp": "ルナティックヘア",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Battle End: Swaps opponent's ST and HP values."
  },
  "migoal": {
    "key": "migoal",
    "name": "Migoal",
    "jp": "ミゴール",
    "number": 39,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 40,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Migoal",
    "editionJp": "ミゴール",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Critical Hit: [water] [earth] ; Neutralizes: [fire] [air]"
  },
  "nilvana": {
    "key": "nilvana",
    "name": "Nil-Vana",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 40,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Nil-Vana",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Support: [neutral] ; 先制 ; Secret Art (100G): HP-20 to all creatures with an [senchant] on them."
  },
  "ninja": {
    "key": "ninja",
    "name": "Ninja",
    "jp": "ニンジャ",
    "number": 41,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 40,
    "motion": "shadow_blink",
    "prop": "dagger",
    "propStyle": "thrust",
    "fx": "slash",
    "secondaryFx": "death",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": -2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Ninja",
    "editionJp": "ニンジャ",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "先制 ; Scroll Critical Hit"
  },
  "ogrelord": {
    "key": "ogrelord",
    "name": "Ogre Lord",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 50,
    "motion": "overhead_cleave",
    "prop": "greatsword",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": "slash",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Ogre Lord",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Scroll Critical Hit ; In Battle: ST+20 if a [fire] or [air] Ogre are in play ; In Battle: HP+20 if a [water] or [earth] Ogre are in play."
  },
  "redcap": {
    "key": "redcap",
    "name": "Red Cap",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 40,
    "motion": "thrust_pierce",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Red Cap",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "In Battle: ST & HP= (number of Goblins in play x20). ; Boost: ST+20 to all Goblins."
  },
  "rocktitan": {
    "key": "rocktitan",
    "name": "Rock Titan",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 70,
    "hp": 70,
    "motion": "dive_bomb",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": "slash",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": 3,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [],
    "editionName": "Rock Titan",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 70,
    "editionAbility": "Battle End: ST & MHP-10."
  },
  "saint": {
    "key": "saint",
    "name": "Saint",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Saint",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Instant Death: 100% against [neutral] creatures. ; Neutralizes: [neutral]"
  },
  "samurai": {
    "key": "samurai",
    "name": "Samurai",
    "jp": "サムライ",
    "number": 42,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 50,
    "hp": 30,
    "motion": "leap_dive",
    "prop": "katana",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      80
    ],
    "hitCount": 2,
    "weight": "heavy",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      }
    ],
    "editionName": "Samurai",
    "editionJp": "サムライ",
    "editionSt": 50,
    "editionHp": 30,
    "editionAbility": "Instant Death: 70% against creatures with ST of 40 or greater."
  },
  "shadowgeist": {
    "key": "shadowgeist",
    "name": "Shadowgeist",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 30,
    "motion": "shadow_blink",
    "prop": "dagger",
    "propStyle": "thrust",
    "fx": "slash",
    "secondaryFx": "death",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": -2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Shadowgeist",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "先制 ; Vigorous ; Attack Bonus: Opponent's ST=0."
  },
  "shapeshifter": {
    "key": "shapeshifter",
    "name": "Shapeshifter",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Shapeshifter",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Secret Art (70G): Transforms into same creature as target creature."
  },
  "skeleton": {
    "key": "skeleton",
    "name": "Skeleton",
    "jp": "スケルトン",
    "number": 45,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 30,
    "hp": 40,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Skeleton",
    "editionJp": "スケルトン",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "再生"
  },
  "skygear": {
    "key": "skygear",
    "name": "Sky Gear",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 20,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Sky Gear",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 20,
    "editionAbility": "先制 ; Support: All ; Transforms into Androgear if Ground Gear is used as Support."
  },
  "statue": {
    "key": "statue",
    "name": "Statue",
    "jp": "スタチュー",
    "number": 47,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 50,
    "motion": "defensive_guard",
    "prop": "shield",
    "propStyle": "guard",
    "fx": "ward",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "shatter",
    "sound": {
      "charge": "charge",
      "cast": "ward",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Statue",
    "editionJp": "スタチュー",
    "editionSt": 0,
    "editionHp": 50,
    "editionAbility": "防御型 ; Does not receive lap recovery."
  },
  "steamgear": {
    "key": "steamgear",
    "name": "Steam Gear",
    "jp": "スチームギア",
    "number": 48,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 50,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Steam Gear",
    "editionJp": "スチームギア",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Claims 1/2 the standard toll value."
  },
  "stonejizo": {
    "key": "stonejizo",
    "name": "Stone Jizo",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 10,
    "hp": 30,
    "motion": "thrust_pierce",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Stone Jizo",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "防御型 ; Anti-Spell ; Secret Art (100G): Transforms targeted territory into a [multi] land, then is destroyed."
  },
  "thief": {
    "key": "thief",
    "name": "Thief",
    "jp": "シーフ",
    "number": 50,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 40,
    "motion": "thrust_pierce",
    "prop": "dagger",
    "propStyle": "thrust",
    "fx": "slash",
    "secondaryFx": "death",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Thief",
    "editionJp": "シーフ",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Battle Start: Steals opponent's item if using no items of your own."
  },
  "trojanhorse": {
    "key": "trojanhorse",
    "name": "Trojan Horse",
    "jp": "トロージャンホース",
    "number": 51,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Trojan Horse",
    "editionJp": "トロージャンホース",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Support: All ; Penetrates: All"
  },
  "tyrannosaurus": {
    "key": "tyrannosaurus",
    "name": "Tyrannosaurus",
    "jp": "ティラノサウルス",
    "number": 52,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 50,
    "hp": 60,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#fff0ec",
      "#ff5448",
      "#8c1020"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Tyrannosaurus",
    "editionJp": "ティラノサウルス",
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "-"
  },
  "wonderwall": {
    "key": "wonderwall",
    "name": "Wonder Wall",
    "jp": "ワンダーウォール",
    "number": 55,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 30,
    "motion": "defensive_guard",
    "prop": "shield",
    "propStyle": "guard",
    "fx": "ward",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "shatter",
    "sound": {
      "charge": "charge",
      "cast": "ward",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Wonder Wall",
    "editionJp": "ワンダーウォール",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "防御型 ; Neutralizes: [fire] [water] [earth] [air]"
  },
  "androgear": {
    "key": "androgear",
    "name": "Androgear",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "neutral",
    "st": 50,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Androgear",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Support: [neutral] ; 先制 ; Transforms into Gearion if Beast Gear is used as support ; Neutralizes: Scroll Attacks"
  },
  "gearion": {
    "key": "gearion",
    "name": "Gearion",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "neutral",
    "st": 80,
    "hp": 80,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Gearion",
    "editionJp": null,
    "editionSt": 80,
    "editionHp": 80,
    "editionAbility": "先制 ; Neutralizes: Scroll Attacks ; Anti-Spell"
  },
  "puppydragon": {
    "key": "puppydragon",
    "name": "Puppy Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Puppy Dragon",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "youngdragon": {
    "key": "youngdragon",
    "name": "Young Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Young Dragon",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragon": {
    "key": "massivedragon",
    "name": "Massive Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 60,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Massive Dragon",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 60,
    "editionAbility": "Evo"
  },
  "assaultdragon": {
    "key": "assaultdragon",
    "name": "Assault Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 60,
    "hp": 5,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragonsuper": {
    "key": "massivedragonsuper",
    "name": "Massive Dragon Super",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 30,
    "hp": 70,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Massive Dragon Super",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 70,
    "editionAbility": "Evo"
  },
  "assaultdragonsuper": {
    "key": "assaultdragonsuper",
    "name": "Assault Dragon Super",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 70,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon Super",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 30,
    "editionAbility": "Evo"
  },
  "greatdragon": {
    "key": "greatdragon",
    "name": "Great Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Evo"
  },
  "greatdragonsuper": {
    "key": "greatdragonsuper",
    "name": "Great Dragon Super",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "neutral",
    "st": 60,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#ffffff",
      "#ffe4a8",
      "#c88c38"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon Super",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Evo"
  },
  "ammon": {
    "key": "ammon",
    "name": "Ammon",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 30,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Ammon",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Synergy: [earth] (ST & HP+20). ; Anti-Spell"
  },
  "angrymob": {
    "key": "angrymob",
    "name": "Angry Mob",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 20,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Angry Mob",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "In Battle: Quickly tap the A Button to increase ST. If ST is raised above 100 in this way, it becomes 10."
  },
  "baal": {
    "key": "baal",
    "name": "Ba=Al",
    "jp": "バ=アル",
    "number": 59,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 50,
    "hp": 50,
    "motion": "overhead_cleave",
    "prop": "greatsword",
    "propStyle": "swing",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Ba-al",
    "editionJp": "バ=アル",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "先制 ; Battle End: Destroys a random card from user's hand."
  },
  "birdmaiden": {
    "key": "birdmaiden",
    "name": "Birdmaiden",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 30,
    "hp": 30,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "magic",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Birdmaiden",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Vigorous ; Secret Art (50G): Adds \"Distant Movement\" [senchant] to user's target creature."
  },
  "burnacle": {
    "key": "burnacle",
    "name": "Burnacle",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins"
    ],
    "element": "fire",
    "st": 50,
    "hp": 60,
    "motion": "overhead_cleave",
    "prop": "axe",
    "propStyle": "swing",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Burnacle",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 60,
    "editionAbility": "防御型 ; Secret Art (50G): Adds \"Blind\" [senchant] to target enemy creature. (Toll fees are halved.)"
  },
  "burningtitan": {
    "key": "burningtitan",
    "name": "Burning Titan",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "2012"
    ],
    "element": "fire",
    "st": 60,
    "hp": 60,
    "motion": "quake_stomp",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": "bolt",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.18,
      "tiltDeg": 3.4,
      "shakePx": 16,
      "shakeMs": 480,
      "chromaticPx": 3.5
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Burning Titan",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "In Battle: ST & HP-30 if user possesses 5 or more territories."
  },
  "caitsith": {
    "key": "caitsith",
    "name": "Cait Sith",
    "jp": "ケットシー",
    "number": 63,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 20,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Cait Sith",
    "editionJp": "ケットシー",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Neutralizes: Attacks from creatures with ST of 40 and up. ; Anti-Spell"
  },
  "chimera": {
    "key": "chimera",
    "name": "Chimera",
    "jp": "キメラ",
    "number": 65,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 30,
    "hp": 50,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#fff0ec",
      "#ff5448",
      "#8c1020"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Chimera",
    "editionJp": "キメラ",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "先制 ; ST+10 each time user receives a lap bonus (up to a max of 100)."
  },
  "conjurer": {
    "key": "conjurer",
    "name": "Conjurer",
    "jp": "コンジャラー",
    "number": 66,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 20,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "ember",
    "secondaryFx": "magic",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Conjurer",
    "editionJp": "コンジャラー",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Scroll Critical Hit ; Secret Art (80G): Summons Ba-al to vacant land of user's choice, then is destroyed."
  },
  "creepingflame": {
    "key": "creepingflame",
    "name": "Creeping Flame",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "fire",
    "st": 30,
    "hp": 50,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "bolt",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      85
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Creeping Flame",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "防御型 ; Secret Art (30G): Moves to a neighboring land."
  },
  "deadwarlord": {
    "key": "deadwarlord",
    "name": "Dead Warlord",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 40,
    "hp": 40,
    "motion": "overhead_cleave",
    "prop": "greatsword",
    "propStyle": "swing",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "synthesis",
        "callout": "신서시스 강화",
        "fx": "gold"
      }
    ],
    "editionName": "Dead Warlord",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Synthesis: [earth] (ST & MHP+20). ; Boost: ST+10 to invading creatures."
  },
  "deathleech": {
    "key": "deathleech",
    "name": "Death Leech",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 20,
    "hp": 20,
    "motion": "spectral_grasp",
    "prop": "spectral_hand",
    "propStyle": "cast",
    "fx": "death",
    "secondaryFx": "poison",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "void",
    "sound": {
      "charge": "charge",
      "cast": "death",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": -2.4,
      "shakePx": 10,
      "shakeMs": 340,
      "chromaticPx": 3.2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Death Leech",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Secret Art (80G): Destroy target creature that is Fatigued and not at maximum HP and move to its territory."
  },
  "deathscythe": {
    "key": "deathscythe",
    "name": "Death Scythe",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "fire",
    "st": 70,
    "hp": 10,
    "motion": "spectral_grasp",
    "prop": "spectral_hand",
    "propStyle": "cast",
    "fx": "death",
    "secondaryFx": "poison",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "void",
    "sound": {
      "charge": "charge",
      "cast": "death",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": -2.4,
      "shakePx": 10,
      "shakeMs": 340,
      "chromaticPx": 3.2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Death Scythe",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 10,
    "editionAbility": "Secret Art (50G): Evolves into Mummy."
  },
  "domovikha": {
    "key": "domovikha",
    "name": "Domovikha",
    "jp": "ドモビー",
    "number": 67,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 10,
    "hp": 20,
    "motion": "lunge_slash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Domovikha",
    "editionJp": "ドモビー",
    "editionSt": 10,
    "editionHp": 20,
    "editionAbility": "Secret Art (80G): Adds \"Anti-Spell\" [senchant] to user's target creature."
  },
  "doomdevourer": {
    "key": "doomdevourer",
    "name": "Doom Devourer",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 30,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Doom Devourer",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "If user's roll is 3 or less, ST & MHP+10 (max. 100) ; Secret Art (0G): User gains (MHP x2)G then, ST & MHP-10."
  },
  "fay": {
    "key": "fay",
    "name": "Fay",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins"
    ],
    "element": "fire",
    "st": 20,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Fay",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Scroll Critical Hit ; Secret Art (50G): ST+20 to target creature (up to a max of 100)."
  },
  "firebeak": {
    "key": "firebeak",
    "name": "Fire Beak",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "element": "fire",
    "st": 50,
    "hp": 40,
    "motion": "overhead_cleave",
    "prop": "axe",
    "propStyle": "swing",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Fire Beak",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "先制 ; Critical Hit: [water] [air] ; Penetrates: [water] [air]"
  },
  "firedrake": {
    "key": "firedrake",
    "name": "Fire Drake",
    "jp": "ファイアドレイク",
    "number": null,
    "editions": [
      "revolt",
      "2012",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 30,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Fire Drake",
    "editionJp": "ファイアドレイク",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "In Battle: ST+ (Number of [fire] creatures in play x5)."
  },
  "flameduke": {
    "key": "flameduke",
    "name": "Flame Duke",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 50,
    "hp": 50,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "bolt",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      85
    ],
    "hitCount": 2,
    "weight": "heavy",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Flame Duke",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "先制 ; Critical Hit: When equipped with a weapon. ; Battle End: Recycles equipped items to user's book."
  },
  "gascloud": {
    "key": "gascloud",
    "name": "Gas Cloud",
    "jp": "ガスクラウド",
    "number": 76,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 30,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "bolt",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      85
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Gas Cloud",
    "editionJp": "ガスクラウド",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Neutralizes: 1/2 of damage received from Normal Attacks."
  },
  "generalguan": {
    "key": "generalguan",
    "name": "General Guan",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "2012"
    ],
    "element": "fire",
    "st": 30,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "General Guan",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "先制 ; In Battle: ST+ (Number of creatures with MHP of 50 and up x5)."
  },
  "gladiator": {
    "key": "gladiator",
    "name": "Gladiator",
    "jp": "グラディエーター",
    "number": 77,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 40,
    "hp": 40,
    "motion": "leap_dive",
    "prop": "greatsword",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Gladiator",
    "editionJp": "グラディエーター",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Critical Hit: [fire] [water] [earth] [air]"
  },
  "hellpyron": {
    "key": "hellpyron",
    "name": "Hell Pyron",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "fire",
    "st": 70,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "bolt",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      85
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Hell Pyron",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 60,
    "editionAbility": "Boost: ST+10 to [fire] & [earth] creatures. ; Secret Art (30G): User gains (# of creatures destroyed x30)G, then number is reset."
  },
  "hivequeen": {
    "key": "hivequeen",
    "name": "Hive Queen",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "fire",
    "st": 20,
    "hp": 40,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "ember",
    "secondaryFx": "magic",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Hive Queen",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Secret Art (20G): Adds Hive Worker to user's hand."
  },
  "hiveworker": {
    "key": "hiveworker",
    "name": "Hive Worker",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "fire",
    "st": 20,
    "hp": 20,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Hive Worker",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "In Battle: ST & HP+ (number of Hive Workers in play x10)."
  },
  "kingvaran": {
    "key": "kingvaran",
    "name": "King Varan",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "element": "fire",
    "st": 60,
    "hp": 50,
    "motion": "overhead_cleave",
    "prop": "greatsword",
    "propStyle": "swing",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [],
    "editionName": "King Varan",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 50,
    "editionAbility": "-"
  },
  "knighterrant": {
    "key": "knighterrant",
    "name": "Knight-errant",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 40,
    "hp": 30,
    "motion": "leap_dive",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "reflect",
        "callout": "반사",
        "fx": "reflect"
      },
      {
        "phase": "battle_start",
        "type": "synthesis",
        "callout": "신서시스 강화",
        "fx": "gold"
      }
    ],
    "editionName": "Knight-errant",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Synthesis: [earth] (Evolves into Armed Paladin). ; Reflects: 1/2 of damage received from Normal Attacks."
  },
  "lavakin": {
    "key": "lavakin",
    "name": "Lavakin",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 60,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "bolt",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      85
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Lavakin",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 30,
    "editionAbility": "In Battle: ST- (number of rounds), HP+ (number of rounds)."
  },
  "lonebeast": {
    "key": "lonebeast",
    "name": "Lone Beast",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 20,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Lone Beast",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "In Battle: HP+ (this creature's base ST). ; Critical Hit: If user owns territory adjacent to battle territory."
  },
  "minotaur": {
    "key": "minotaur",
    "name": "Minotaur",
    "jp": "ミノタウロス",
    "number": 87,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 40,
    "hp": 40,
    "motion": "overhead_cleave",
    "prop": "axe",
    "propStyle": "swing",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [],
    "editionName": "Minotaur",
    "editionJp": "ミノタウロス",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "-"
  },
  "mushussu": {
    "key": "mushussu",
    "name": "Mushussu",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 40,
    "hp": 50,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Mushussu",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Synergy: [earth] (ST+20, HP+10). ; Critical Hit: [fire] [earth]"
  },
  "nebiros": {
    "key": "nebiros",
    "name": "Nebiros",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 50,
    "hp": 40,
    "motion": "overhead_cleave",
    "prop": "axe",
    "propStyle": "swing",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Nebiros",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Attack Bonus: User draws cards until their hand contains 5 cards. ; Critical Hit: If opponent does not equip an item."
  },
  "oldwillow": {
    "key": "oldwillow",
    "name": "Old Willow",
    "jp": "オールドウィロウ",
    "number": 88,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 20,
    "hp": 40,
    "motion": "whip_lash",
    "prop": "tentacle",
    "propStyle": "swing",
    "fx": "ember",
    "secondaryFx": "claw",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Old Willow",
    "editionJp": "オールドウィロウ",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "防御型 ; Stops all passing Cepters other than user when placed on a [fire] land."
  },
  "phlogiston": {
    "key": "phlogiston",
    "name": "Phlogiston",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "fire",
    "st": 20,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Phlogiston",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Critical Hit: Creatures with MHP of 40 and under."
  },
  "phoenix": {
    "key": "phoenix",
    "name": "Phoenix",
    "jp": "フェニックス",
    "number": 90,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 30,
    "hp": 30,
    "motion": "dive_bomb",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": 3,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "on_death",
        "type": "return_hand",
        "callout": "손패 복귀",
        "fx": "gale"
      }
    ],
    "editionName": "Phoenix",
    "editionJp": "フェニックス",
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Upon Defeat: Returns to user's hand."
  },
  "pyroculus": {
    "key": "pyroculus",
    "name": "Pyroculus",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 10,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "bolt",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      85
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "synthesis",
        "callout": "신서시스 강화",
        "fx": "gold"
      }
    ],
    "editionName": "Pyroculus",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "Synthesis: [sinstant] Spells (Evolves into Hell Pyron). ; Neutralizes: Scroll Attacks."
  },
  "pyromancer": {
    "key": "pyromancer",
    "name": "Pyromancer",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "2012"
    ],
    "element": "fire",
    "st": 30,
    "hp": 50,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "bolt",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      85
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Pyromancer",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "In Battle: Performs a Scroll Attack of ST=30 if not given an item. ; Battle End: ST=20, MHP=30 if the enemy landed an attack."
  },
  "python": {
    "key": "python",
    "name": "Python",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 40,
    "hp": 50,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Python",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Penetrates: Creatures with ST of 40 and up. ; Battle End: User gains 100G when invading."
  },
  "redogre": {
    "key": "redogre",
    "name": "Red Ogre",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "fire",
    "st": 30,
    "hp": 40,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Red Ogre",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "-"
  },
  "sharazad": {
    "key": "sharazad",
    "name": "Sharazad",
    "jp": "シャラザード",
    "number": 95,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 20,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "ember",
    "secondaryFx": "magic",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Sharazad",
    "editionJp": "シャラザード",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Support: [fire] [earth] ; Secret Art (30G): Clears [senchant] from all Cepters."
  },
  "shieldmaiden": {
    "key": "shieldmaiden",
    "name": "Shieldmaiden",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 40,
    "hp": 40,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "magic",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Shieldmaiden",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Vigorous"
  },
  "shocker": {
    "key": "shocker",
    "name": "Shocker",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 10,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Shocker",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "先制 ; Vigorous ; Attack Bonus: Adds Fatigued to target creature."
  },
  "sigurd": {
    "key": "sigurd",
    "name": "Sigurd",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 40,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Sigurd",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Instant Death: 60% against creatures with ST of 50 and up. ; Neutralizes: Attacks from creatures with MHP of 50 and up."
  },
  "sulfurousballoon": {
    "key": "sulfurousballoon",
    "name": "Sulfurous Balloon",
    "jp": "サルファバルーン",
    "number": 98,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 10,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "bolt",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      85
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "after_damage",
        "callout": "추가 피해",
        "fx": "poison"
      }
    ],
    "editionName": "Sulfurous Balloon",
    "editionJp": "サルファバルーン",
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "Upon Defeat: HP-40 to opponent."
  },
  "tiamat": {
    "key": "tiamat",
    "name": "Tiamat",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 60,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      70,
      140
    ],
    "hitCount": 3,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Tiamat",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "先制 ; Critical Hit: [water] [air] ; Upon Victory: Changes battle territory to a [fire] land."
  },
  "uriel": {
    "key": "uriel",
    "name": "Uriel",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 40,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "fireball",
      "arc": 0.08,
      "speedMs": 260
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Uriel",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Critical Hit: Creatures under an [senchant] effect. ; Secret Art (50G): Removes the Global [senchant] currently in effect."
  },
  "valkyria": {
    "key": "valkyria",
    "name": "Valkyria",
    "jp": "バルキリー",
    "number": 99,
    "editions": [
      "ps2",
      "revolt",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 30,
    "hp": 30,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "ember",
    "secondaryFx": "slash",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Valkyria",
    "editionJp": "バルキリー",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "先制 ; Support: [neutral] [fire] [earth] ; Upon Victory: ST+10 (up to a max of 100)."
  },
  "volcanicdragon": {
    "key": "volcanicdragon",
    "name": "Volcanic Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "fire",
    "st": 60,
    "hp": 50,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Volcanic Dragon",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "先制 ; In Battle: Performs a Scroll Attack of its base ST value if not equipped with an item."
  },
  "armedpaladin": {
    "key": "armedpaladin",
    "name": "Armed Paladin",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 0,
    "hp": 50,
    "motion": "leap_dive",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Armed Paladin",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 50,
    "editionAbility": "In Battle: ST= (number of [fire] & [earth] creatures in play x10). ; Neutralizes: Scroll Attacks"
  },
  "puppydragonfire": {
    "key": "puppydragonfire",
    "name": "Puppy Dragon Fire",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Puppy Dragon Fire",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "youngdragonfire": {
    "key": "youngdragonfire",
    "name": "Young Dragon Fire",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Young Dragon Fire",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragonfire": {
    "key": "massivedragonfire",
    "name": "Massive Dragon Fire",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 0,
    "hp": 60,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": null,
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Massive Dragon Fire",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 60,
    "editionAbility": "Evo"
  },
  "assaultdragonfire": {
    "key": "assaultdragonfire",
    "name": "Assault Dragon Fire",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 60,
    "hp": 5,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon Fire",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragonsuperfire": {
    "key": "massivedragonsuperfire",
    "name": "Massive Dragon Super Fire",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 30,
    "hp": 70,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Massive Dragon Super Fire",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 70,
    "editionAbility": "Evo"
  },
  "assaultdragonsuperfire": {
    "key": "assaultdragonsuperfire",
    "name": "Assault Dragon Super Fire",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 70,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon Super Fire",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 30,
    "editionAbility": "Evo"
  },
  "greatdragonfire": {
    "key": "greatdragonfire",
    "name": "Great Dragon Fire",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 40,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon Fire",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Evo"
  },
  "greatdragonsuperfire": {
    "key": "greatdragonsuperfire",
    "name": "Great Dragon Super Fire",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "fire",
    "st": 60,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "ember",
    "secondaryFx": "fang",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "projectile": {
      "type": "ember_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "burn",
    "sound": {
      "charge": "charge",
      "cast": "ember",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon Super Fire",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Evo"
  },
  "alp": {
    "key": "alp",
    "name": "Alp",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 20,
    "hp": 20,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Alp",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Secret Art (50G): Make target enemy creature Fatigued."
  },
  "amazon": {
    "key": "amazon",
    "name": "Amazon",
    "jp": "アマゾン",
    "number": 102,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012",
      "dc"
    ],
    "element": "water",
    "st": 40,
    "hp": 40,
    "motion": "ranged_volley",
    "prop": "bow",
    "propStyle": "shoot",
    "fx": "volley",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "arrow",
      "arc": 0.14,
      "speedMs": 210
    },
    "ending": "topple",
    "sound": {
      "charge": "charge",
      "cast": "volley",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      65,
      130
    ],
    "hitCount": 3,
    "weight": "medium",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [],
    "editionName": "Amazon",
    "editionJp": "アマゾン",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Attack Bonus: Steals (user's lap number x30)G from enemy Cepter if this creature is not equipped with an item."
  },
  "amphibianwarrior": {
    "key": "amphibianwarrior",
    "name": "Amphibian Warrior",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 40,
    "hp": 30,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Amphibian Warrior",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "In Battle: ST+20 if battle territory is [water] or [air] . ; HP and MHP cannot be altered by spells."
  },
  "apsaras": {
    "key": "apsaras",
    "name": "Apsaras",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012"
    ],
    "element": "water",
    "st": 20,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Apsaras",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Neutralizes: Normal Attacks when occupied territory is level 3 or higher."
  },
  "aquaduke": {
    "key": "aquaduke",
    "name": "Aqua Duke",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 50,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "trident",
    "propStyle": "thrust",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Aqua Duke",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Neutralizes: Normal Attacks when equipped with armor. ; Support: [water] ; HP and MHP cannot be altered by spells."
  },
  "aquahorn": {
    "key": "aquahorn",
    "name": "Aquahorn",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "water",
    "st": 40,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Aquahorn",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 30,
    "editionAbility": "Neutralizes: [water] [earth] ; Secret Art (30G): Transforms into Mistwing."
  },
  "aqualing": {
    "key": "aqualing",
    "name": "Aqualing",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "water",
    "st": 20,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Aqualing",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Neutralizes: Creatures with MHP of 30 and under."
  },
  "bahamut": {
    "key": "bahamut",
    "name": "Bahamut",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 60,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": "fang",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "wave_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Bahamut",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "先制 ; Upon Victory: Changes battle territory to a [water] land. ; 再生"
  },
  "bloodypudding": {
    "key": "bloodypudding",
    "name": "Bloody Pudding",
    "jp": "ブラッドプリン",
    "number": 106,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 20,
    "hp": 20,
    "motion": "ram_charge",
    "prop": null,
    "propStyle": "none",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Bloody Pudding",
    "editionJp": "ブラッドプリン",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Support: [water] [earth] [air] ; Battle Start: MHP+ (supporting creature's MHP) (Max. 100)."
  },
  "blueogre": {
    "key": "blueogre",
    "name": "Blue Ogre",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Blue Ogre",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "-"
  },
  "chironex": {
    "key": "chironex",
    "name": "Chironex",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 50,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      }
    ],
    "editionName": "Chironex",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Instant Death: 80% chance when defending. ; Upon Defeat: User loses 100G."
  },
  "deepseadragon": {
    "key": "deepseadragon",
    "name": "Deep-sea Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "water",
    "st": 50,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": "fang",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "wave_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "heavy",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Deep-Sea Dragon",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "先制 ; In Battle: Performs a Scroll Attack of its base ST value if not equipped with an item."
  },
  "echinoderm": {
    "key": "echinoderm",
    "name": "Echinoderm",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 20,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Echinoderm",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "再生 ; Vigorous"
  },
  "fate": {
    "key": "fate",
    "name": "Fate",
    "jp": "フェイト",
    "number": 112,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "wave",
    "secondaryFx": "magic",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Fate",
    "editionJp": "フェイト",
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "Upon Defeat: User draws a card. ; Secret Art (40G): User draws a card."
  },
  "gelatinouswall": {
    "key": "gelatinouswall",
    "name": "Gelatinous Wall",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "element": "water",
    "st": 10,
    "hp": 50,
    "motion": "defensive_guard",
    "prop": "shield",
    "propStyle": "guard",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "ward",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "triggers": [
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Gelatinous Wall",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "防御型 ; Battle End: User gains (damage received from Normal Attacks x5)G."
  },
  "ghostship": {
    "key": "ghostship",
    "name": "Ghost Ship",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 40,
    "hp": 30,
    "motion": "spectral_grasp",
    "prop": "spectral_hand",
    "propStyle": "cast",
    "fx": "death",
    "secondaryFx": "poison",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "void",
    "sound": {
      "charge": "charge",
      "cast": "death",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": -2.4,
      "shakePx": 10,
      "shakeMs": 340,
      "chromaticPx": 3.2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Ghost Ship",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Synergy: [air] (HP+30). ; Neutralizes: Creatures with ST of 40 and under."
  },
  "gianteel": {
    "key": "gianteel",
    "name": "Giant Eel",
    "jp": "G・イール",
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 30,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Giant Eel",
    "editionJp": "G・イール",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Neutralizes: [earth] [air]"
  },
  "giantnautilus": {
    "key": "giantnautilus",
    "name": "Giant Nautilus",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "element": "water",
    "st": 10,
    "hp": 70,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Giant Nautilus",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 70,
    "editionAbility": "-"
  },
  "glueyslug": {
    "key": "glueyslug",
    "name": "Gluey Slug",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
    "motion": "ram_charge",
    "prop": "shield",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Gluey Slug",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Cannot be invaded by Move Creature."
  },
  "hellgrammite": {
    "key": "hellgrammite",
    "name": "Hellgrammite",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Hellgrammite",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Upon Defeat: Evolves into Serpent Fly."
  },
  "hippocampus": {
    "key": "hippocampus",
    "name": "Hippocampus",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 20,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Hippocampus",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Neutralizes: [neutral] ; Secret Art (60G): Evolves into Kelpie."
  },
  "hyde": {
    "key": "hyde",
    "name": "Hyde",
    "jp": "ハイド",
    "number": 117,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012",
      "dc"
    ],
    "element": "water",
    "st": 30,
    "hp": 30,
    "motion": "thrust_pierce",
    "prop": "dagger",
    "propStyle": "thrust",
    "fx": "slash",
    "secondaryFx": "death",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "inflict_paralysis",
        "callout": "마비",
        "fx": "bolt"
      }
    ],
    "editionName": "Hyde",
    "editionJp": "ハイド",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Secret Art (50G): Adds \"Paralysis\" [senchant] to target creature."
  },
  "id": {
    "key": "id",
    "name": "Id",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 40,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "wave",
    "secondaryFx": "magic",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "synthesis",
        "callout": "신서시스 강화",
        "fx": "gold"
      }
    ],
    "editionName": "Id",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Synthesis: Creatures (Transforms into discarded creature). ; Neutralizes: Scroll Attacks."
  },
  "kaiserpenguin": {
    "key": "kaiserpenguin",
    "name": "Kaiser Penguin",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 50,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "destroy_item",
        "callout": "장비 파괴",
        "fx": "shatter"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Kaiser Penguin",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Battle Start: Destroys opponent's tool, scroll, or supporting creature."
  },
  "kawahime": {
    "key": "kawahime",
    "name": "Kawahime",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Kawahime",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Vigorous ; Secret Art (30G): ST-10 to target creature."
  },
  "kelpie": {
    "key": "kelpie",
    "name": "Kelpie",
    "jp": "ケルピー",
    "number": 119,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 30,
    "hp": 30,
    "motion": "whip_lash",
    "prop": "tentacle",
    "propStyle": "swing",
    "fx": "wave",
    "secondaryFx": "claw",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Kelpie",
    "editionJp": "ケルピー",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Stops all passing Cepters other than user when placed on a [water] land."
  },
  "kingtortoise": {
    "key": "kingtortoise",
    "name": "King Tortoise",
    "jp": "キングトータス",
    "number": 120,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 10,
    "hp": 50,
    "motion": "ram_charge",
    "prop": "shield",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "last_strike",
        "callout": "후공",
        "fx": "ash"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "King Tortoise",
    "editionJp": "キングトータス",
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "後手"
  },
  "lilith": {
    "key": "lilith",
    "name": "Lilith",
    "jp": "リリス",
    "number": 123,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 0,
    "hp": 30,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Lilith",
    "editionJp": "リリス",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "先制 ; In Battle: ST= (number of cards in user's hand x10)."
  },
  "lizardman": {
    "key": "lizardman",
    "name": "Lizardman",
    "jp": "リザードマン",
    "number": 124,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Lizardman",
    "editionJp": "リザードマン",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "先制"
  },
  "makara": {
    "key": "makara",
    "name": "Makara",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Makara",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "防御型 ; Vigorous ; Secret Art (100G): Transforms occupied territory to a [water] land."
  },
  "megalodon": {
    "key": "megalodon",
    "name": "Megalodon",
    "jp": "メガロドン",
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 50,
    "hp": 50,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#fff0ec",
      "#ff5448",
      "#8c1020"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Megalodon",
    "editionJp": "メガロドン",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "-"
  },
  "mistwing": {
    "key": "mistwing",
    "name": "Mistwing",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Mistwing",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Neutralizes: [fire] [air] ; Secret Art (30G): Transforms into Aquahorn."
  },
  "mycoron": {
    "key": "mycoron",
    "name": "Mycoron",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "2012"
    ],
    "element": "water",
    "st": 10,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Mycoron",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "再生 ; Battle End: If the enemy landed an attack, places a Mycoron on a random vacant land."
  },
  "nessie": {
    "key": "nessie",
    "name": "Nessie",
    "jp": "ネッシー",
    "number": null,
    "editions": [
      "revolt",
      "2012",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 20,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Nessie",
    "editionJp": "ネッシー",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "In Battle: HP+ (level of battle territory x10) if battle territory is [water] ."
  },
  "odontotyrannus": {
    "key": "odontotyrannus",
    "name": "Odontotyrannus",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 50,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "trident",
    "propStyle": "thrust",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Odontotyrannus",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Synergy: [air] (ST+20, HP+10)"
  },
  "otohime": {
    "key": "otohime",
    "name": "Otohime",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "element": "water",
    "st": 40,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Otohime",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Boost: HP+10 to defending creatures. ; Battle End: Adds \"Last Breath\" [senchant] to enemy creature."
  },
  "rahab": {
    "key": "rahab",
    "name": "Rahab",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "water",
    "st": 60,
    "hp": 70,
    "motion": "heavy_smash",
    "prop": "trident",
    "propStyle": "thrust",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Rahab",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Neutralizes: Creatures with ST of 50 and up. ; Boost: HP+10 to [water] & [air] creatures."
  },
  "runeadept": {
    "key": "runeadept",
    "name": "Rune Adept",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 20,
    "hp": 20,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Rune Adept",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Scroll Critical Hit ; Anti-Spell ; Secret Art (100G): Uses the effect of a [sinstant] card in user's hand."
  },
  "scylla": {
    "key": "scylla",
    "name": "Scylla",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "inflict_sleep",
        "callout": "수면",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Scylla",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "In Battle: Disables opponent's Attack Bonus. ; Battle End: Adds \"Sleep\" [senchant] to enemy creature."
  },
  "seabonze": {
    "key": "seabonze",
    "name": "Sea Bonze",
    "jp": null,
    "number": 134,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "element": "water",
    "st": 20,
    "hp": 40,
    "motion": "thrust_pierce",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "wave",
    "secondaryFx": "slash",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Sea Bonze",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "防御型 ; In Battle: Disables all effects and abilities. (Activates first.)"
  },
  "sludgetitan": {
    "key": "sludgetitan",
    "name": "Sludge Titan",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "2012"
    ],
    "element": "water",
    "st": 50,
    "hp": 60,
    "motion": "quake_stomp",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": "bolt",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.18,
      "tiltDeg": 3.4,
      "shakePx": 16,
      "shakeMs": 480,
      "chromaticPx": 3.5
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Sludge Titan",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "Battle Start: If HP is not at maximum, this creature is destroyed. ; 再生"
  },
  "swampspawn": {
    "key": "swampspawn",
    "name": "Swamp Spawn",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins"
    ],
    "element": "water",
    "st": 10,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Swamp Spawn",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "防御型 ; Secret Art (50G): Adds \"Dice 1-3\" [senchant] to target Cepter. (Makes the next dice roll 1 to 3.)"
  },
  "tentacles": {
    "key": "tentacles",
    "name": "Tentacles",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 40,
    "hp": 50,
    "motion": "whip_lash",
    "prop": "tentacle",
    "propStyle": "swing",
    "fx": "wave",
    "secondaryFx": "claw",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Tentacles",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "再生 ; Battle End: User draws cards until their hand contains 5 cards."
  },
  "triton": {
    "key": "triton",
    "name": "Triton",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "waterjet",
      "arc": 0.06,
      "speedMs": 250
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Triton",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Scroll Critical Hit ; Battle End: User draws a card if an item was equipped to Triton during battle."
  },
  "undine": {
    "key": "undine",
    "name": "Undine",
    "jp": "アンダイン",
    "number": 138,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 30,
    "hp": 30,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Undine",
    "editionJp": "アンダイン",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "In Battle: HP=(number of user's [water] territories x20). ; Neutralizes: [water]"
  },
  "vigilante": {
    "key": "vigilante",
    "name": "Vigilante",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 20,
    "hp": 30,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      65
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.5,
      "shakePx": 6,
      "shakeMs": 230,
      "chromaticPx": 1.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Vigilante",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "In Battle: Quickly tap the A Button to increase HP. If HP is raised above 100 in this way, it becomes 10."
  },
  "wallofice": {
    "key": "wallofice",
    "name": "Wall of Ice",
    "jp": "アイスウォール",
    "number": 141,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 0,
    "hp": 40,
    "motion": "defensive_guard",
    "prop": "shield",
    "propStyle": "guard",
    "fx": "wave",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "ward",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Wall of Ice",
    "editionJp": "アイスウォール",
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "防御型 ; In Battle: HP+20"
  },
  "yeti": {
    "key": "yeti",
    "name": "Yeti",
    "jp": null,
    "number": 143,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "element": "water",
    "st": 40,
    "hp": 40,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Yeti",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Instant Death: 60% against [fire] creatures. ; Neutralizes: [fire]"
  },
  "puppydragonwater": {
    "key": "puppydragonwater",
    "name": "Puppy Dragon Water",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Puppy Dragon Water",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "youngdragonwater": {
    "key": "youngdragonwater",
    "name": "Young Dragon Water",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Young Dragon Water",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragonwater": {
    "key": "massivedragonwater",
    "name": "Massive Dragon Water",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 0,
    "hp": 60,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Massive Dragon Water",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 60,
    "editionAbility": "Evo"
  },
  "assaultdragonwater": {
    "key": "assaultdragonwater",
    "name": "Assault Dragon Water",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 60,
    "hp": 5,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": "fang",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "wave_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon Water",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragonsuperwater": {
    "key": "massivedragonsuperwater",
    "name": "Massive Dragon Super Water",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 30,
    "hp": 70,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": "fang",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "wave_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Massive Dragon Super Water",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 70,
    "editionAbility": "Evo"
  },
  "assaultdragonsuperwater": {
    "key": "assaultdragonsuperwater",
    "name": "Assault Dragon Super Water",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 70,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": "fang",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "wave_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon Super Water",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 30,
    "editionAbility": "Evo"
  },
  "greatdragonwater": {
    "key": "greatdragonwater",
    "name": "Great Dragon Water",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 40,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": "fang",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "wave_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon Water",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Evo"
  },
  "greatdragonsuperwater": {
    "key": "greatdragonsuperwater",
    "name": "Great Dragon Super Water",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "water",
    "st": 60,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "wave",
    "secondaryFx": "fang",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "projectile": {
      "type": "wave_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon Super Water",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Evo"
  },
  "barong": {
    "key": "barong",
    "name": "Barong",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012"
    ],
    "element": "earth",
    "st": 30,
    "hp": 40,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "return_hand",
        "callout": "손패 복귀",
        "fx": "gale"
      }
    ],
    "editionName": "Barong",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Upon Defeat: Returns to user's hand. ; Immune to spells that lower land level or change its element."
  },
  "blackknight": {
    "key": "blackknight",
    "name": "Black Knight",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 40,
    "hp": 40,
    "motion": "leap_dive",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Black Knight",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Critical Hit: Creatures with ST of 30 and under ; In Battle: Disables opponent's Attack Bonus."
  },
  "brancharmy": {
    "key": "brancharmy",
    "name": "Branch Army",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "earth",
    "st": 30,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Branch Army",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "In Battle: ST+ (number of [earth] creatures in play x5). ; Secret Art (50G): Evolves into Mudman."
  },
  "brontides": {
    "key": "brontides",
    "name": "Brontides",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "earth",
    "st": 60,
    "hp": 70,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Brontides",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Support: [fire] [earth] ; Boost: HP+10 to [fire] & [earth] creatures."
  },
  "cactuswall": {
    "key": "cactuswall",
    "name": "Cactus Wall",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 10,
    "hp": 50,
    "motion": "defensive_guard",
    "prop": "shield",
    "propStyle": "guard",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "shatter",
    "sound": {
      "charge": "charge",
      "cast": "ward",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Cactus Wall",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "防御型 ; In Battle: HP+50 if enemy creature is [water] or [air] . ; 再生"
  },
  "captaincock": {
    "key": "captaincock",
    "name": "Captain Cock",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 30,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Captain Cock",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Vigorous ; Secret Art (60G): Removes Fatigued from user's target creature."
  },
  "coatlicue": {
    "key": "coatlicue",
    "name": "Coatlicue",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 30,
    "hp": 50,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Coatlicue",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "In Battle: ST & HP+20 when user's book has more cards left than enemy's book. ; Secret Art (50G): Destroys top card in target's book."
  },
  "cockatrice": {
    "key": "cockatrice",
    "name": "Cockatrice",
    "jp": "コカトリス",
    "number": 153,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 30,
    "hp": 40,
    "motion": "curse_gaze",
    "prop": null,
    "propStyle": "cast",
    "fx": "death",
    "secondaryFx": "magic",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": {
      "type": "gaze_beam",
      "arc": 0,
      "speedMs": 220
    },
    "ending": "void",
    "sound": {
      "charge": "charge",
      "cast": "death",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": -1.8,
      "shakePx": 8,
      "shakeMs": 300,
      "chromaticPx": 3.5
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "morph_enemy",
        "callout": "변이!",
        "fx": "magic"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Cockatrice",
    "editionJp": "コカトリス",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Attack Bonus: Transforms opponent into Wall of Stone."
  },
  "dragonzombie": {
    "key": "dragonzombie",
    "name": "Dragon Zombie",
    "jp": "ドラゴンゾンビ",
    "number": 157,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 40,
    "hp": 60,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Dragon Zombie",
    "editionJp": "ドラゴンゾンビ",
    "editionSt": 40,
    "editionHp": 60,
    "editionAbility": "-"
  },
  "dryad": {
    "key": "dryad",
    "name": "Dryad",
    "jp": "ドリアード",
    "number": 158,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "magic",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Dryad",
    "editionJp": "ドリアード",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Support: [neutral] [fire] [earth] ; Can move to any vacant [earth] land."
  },
  "duskdweller": {
    "key": "duskdweller",
    "name": "Dusk Dweller",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 40,
    "hp": 40,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Dusk Dweller",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "先制 ; Upon Victory: ST & MHP+10 (up to a max of 100)."
  },
  "dwarvenminer": {
    "key": "dwarvenminer",
    "name": "Dwarven Miner",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 30,
    "hp": 50,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Dwarven Miner",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Toll value for occupied territory becomes 1.5x. ; Secret Art (0G): User gains (lap number x30)G."
  },
  "earthspirit": {
    "key": "earthspirit",
    "name": "Earth Spirit",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 40,
    "hp": 30,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Earth Spirit",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "MHP+10 when Terrain Change or Land Level Up are used on the territory this creature is on (up to a max of 100)."
  },
  "gargoyle": {
    "key": "gargoyle",
    "name": "Gargoyle",
    "jp": "ガーゴイル",
    "number": 160,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 30,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Gargoyle",
    "editionJp": "ガーゴイル",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "先制 ; In Battle: ST=50 when defending."
  },
  "gigantherium": {
    "key": "gigantherium",
    "name": "Gigantherium",
    "jp": "ギガンテリウム",
    "number": 162,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 50,
    "hp": 60,
    "motion": "quake_stomp",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": "bolt",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.18,
      "tiltDeg": 3.4,
      "shakePx": 16,
      "shakeMs": 480,
      "chromaticPx": 3.5
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Gigantherium",
    "editionJp": "ギガンテリウム",
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "In Battle: HP-20 if battle territory has an [senchant] effect upon it."
  },
  "glowhorn": {
    "key": "glowhorn",
    "name": "Glowhorn",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 50,
    "hp": 40,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Glowhorn",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Synergy: [fire] (ST & HP+20)"
  },
  "goobaqueen": {
    "key": "goobaqueen",
    "name": "Gooba Queen",
    "jp": "グーバクイーン",
    "number": 165,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 10,
    "hp": 40,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Gooba Queen",
    "editionJp": "グーバクイーン",
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "Secret Art (20G): Summons Gooba to vacant land of user's choice."
  },
  "greattusker": {
    "key": "greattusker",
    "name": "Great Tusker",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "element": "earth",
    "st": 60,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Great Tusker",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 50,
    "editionAbility": "Neutralizes: Attacks First"
  },
  "greenogre": {
    "key": "greenogre",
    "name": "Green Ogre",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "earth",
    "st": 30,
    "hp": 40,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Green Ogre",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "-"
  },
  "grimalkin": {
    "key": "grimalkin",
    "name": "Grimalkin",
    "jp": "グリマルキン",
    "number": 167,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": "death",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Grimalkin",
    "editionJp": "グリマルキン",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Support: [fire] [earth] ; Anti-Spell"
  },
  "hardrockdragon": {
    "key": "hardrockdragon",
    "name": "Hardrock Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "earth",
    "st": 50,
    "hp": 60,
    "motion": "dive_bomb",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": "slash",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "heavy",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": 3,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Hardrock Dragon",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "先制 ; Secret Art (60G): HP-20 to target [fire] or [air] creature."
  },
  "healer": {
    "key": "healer",
    "name": "Healer",
    "jp": "ヒーラー",
    "number": 168,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 10,
    "hp": 40,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Healer",
    "editionJp": "ヒーラー",
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "再生 ; Vigorous ; Secret Art (10G): Recovers target user's creature's HP by 30."
  },
  "jackalope": {
    "key": "jackalope",
    "name": "Jackalope",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#fff0ec",
      "#ff5448",
      "#8c1020"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Jackalope",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Support: [fire] [earth] ; If destroyed by a spell, transforms into Great Tusker."
  },
  "jormungandr": {
    "key": "jormungandr",
    "name": "Jormungandr",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 60,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "poison",
    "secondaryFx": "fang",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": {
      "type": "poison_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "poison",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Jormungandr",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "先制 ; 再生 ; Upon Victory: Changes battle territory to a [earth] land."
  },
  "landurchin": {
    "key": "landurchin",
    "name": "Land Urchin",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "element": "earth",
    "st": 20,
    "hp": 50,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Land Urchin",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "防御型 ; Cannot be invaded by Move Creature."
  },
  "leshy": {
    "key": "leshy",
    "name": "Leshy",
    "jp": null,
    "number": 171,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012"
    ],
    "element": "earth",
    "st": 30,
    "hp": 40,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "magic",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Leshy",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "防御型 ; Battle End: Raises level of battle territory by 1."
  },
  "lichenoid": {
    "key": "lichenoid",
    "name": "Lichenoid",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "earth",
    "st": 30,
    "hp": 30,
    "motion": "spectral_grasp",
    "prop": "spectral_hand",
    "propStyle": "cast",
    "fx": "death",
    "secondaryFx": "poison",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "void",
    "sound": {
      "charge": "charge",
      "cast": "death",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": -2.4,
      "shakePx": 10,
      "shakeMs": 340,
      "chromaticPx": 3.2
    },
    "triggers": [],
    "editionName": "Lichenoid",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Secret Art (30G): MHP+10 to target creature (up to a max of 100)."
  },
  "mormo": {
    "key": "mormo",
    "name": "Mormo",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Mormo",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Support: [neutral] [fire] [earth] ; Synergy: [fire] (ST+30) ; Scroll Critical Hit"
  },
  "mosstitan": {
    "key": "mosstitan",
    "name": "Moss Titan",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 50,
    "hp": 30,
    "motion": "quake_stomp",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": "bolt",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.18,
      "tiltDeg": 3.4,
      "shakePx": 16,
      "shakeMs": 480,
      "chromaticPx": 3.5
    },
    "triggers": [],
    "editionName": "Moss Titan",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 30,
    "editionAbility": "MHP+10 each time user receives a lap bonus. ; If MHP is greater than 80, MHP becomes 30."
  },
  "mudman": {
    "key": "mudman",
    "name": "Mudman",
    "jp": "マッドマン",
    "number": 173,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 20,
    "hp": 40,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Mudman",
    "editionJp": "マッドマン",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "In Battle: HP+ (number of [earth] creatures in play x5)."
  },
  "mummy": {
    "key": "mummy",
    "name": "Mummy",
    "jp": "マミー",
    "number": 174,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 20,
    "hp": 50,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": "death",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Mummy",
    "editionJp": "マミー",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "防御型 ; Upon Defeat: User gains (lap number x40)G."
  },
  "odradek": {
    "key": "odradek",
    "name": "Odradek",
    "jp": "オドラデク",
    "number": 175,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 20,
    "hp": 20,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "magic",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Odradek",
    "editionJp": "オドラデク",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Support: All ; HP and MHP cannot be altered by spells."
  },
  "pixie": {
    "key": "pixie",
    "name": "Pixie",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "magic",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Pixie",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Support: [fire] [earth] ; Vigorous"
  },
  "rockshell": {
    "key": "rockshell",
    "name": "Rock Shell",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "earth",
    "st": 40,
    "hp": 30,
    "motion": "dive_bomb",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": "slash",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": 3,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Rock Shell",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Secret Art (50G): Adds \"Peace\" [senchant] to itself."
  },
  "rocktroll": {
    "key": "rocktroll",
    "name": "Rock Troll",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 50,
    "hp": 50,
    "motion": "dive_bomb",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": "slash",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "heavy",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": 3,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Rock Troll",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "再生"
  },
  "sage": {
    "key": "sage",
    "name": "Sage",
    "jp": "セージ",
    "number": 179,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "cast",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Sage",
    "editionJp": "セージ",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Support: All ; Immune to Destroy Item and Steal Item effects. ; Scroll Critical Hit"
  },
  "sakuya": {
    "key": "sakuya",
    "name": "Sakuya",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Sakuya",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Secret Art (120G): Transforms target territory in user's possession to a [earth] land."
  },
  "screamer": {
    "key": "screamer",
    "name": "Screamer",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 20,
    "hp": 40,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Screamer",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "防御型 ; Secret Art (40G): Adds \"Nullified Land Effect\" [senchant] to target creature."
  },
  "shankrubber": {
    "key": "shankrubber",
    "name": "Shankrubber",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 20,
    "hp": 20,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Shankrubber",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Anti-Spell ; Secret Art (30G): Adds \"Immobilize\" [senchant] to target creature."
  },
  "spittingcobra": {
    "key": "spittingcobra",
    "name": "Spitting Cobra",
    "jp": "スピットコブラ",
    "number": 180,
    "editions": [
      "ps2",
      "revolt",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 40,
    "hp": 40,
    "motion": "whip_lash",
    "prop": "tentacle",
    "propStyle": "swing",
    "fx": "poison",
    "secondaryFx": "claw",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Spitting Cobra",
    "editionJp": "スピットコブラ",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Secret Art (30G): Adds \"Poison\" [senchant] to target creature."
  },
  "sproutling": {
    "key": "sproutling",
    "name": "Sproutling",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Sproutling",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Receives land effect from [fire] lands. ; Secret Art (50G): Evolves into Old Willow."
  },
  "squirrine": {
    "key": "squirrine",
    "name": "Squirrine",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Squirrine",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Support: All"
  },
  "sylvanduchess": {
    "key": "sylvanduchess",
    "name": "Sylvan Duchess",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 50,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "destroy_item",
        "callout": "장비 파괴",
        "fx": "shatter"
      },
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Sylvan Duchess",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Support: [earth] ; 再生 ; Battle Start: Destroys opponent's tool, scroll, or supporting creature."
  },
  "tigerweta": {
    "key": "tigerweta",
    "name": "Tiger Weta",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 30,
    "hp": 40,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Tiger Weta",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "In Battle: ST & HP+20 if user owns territory adjacent to battle territory."
  },
  "unnameable": {
    "key": "unnameable",
    "name": "Unnameable",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "earth",
    "st": 40,
    "hp": 10,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "last_strike",
        "callout": "후공",
        "fx": "ash"
      },
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      }
    ],
    "editionName": "Unnameable",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 10,
    "editionAbility": "後手 ; Instant Death: 70% ; Upon Victory: Destroys any cards identical to defeated creature in opponent's book and hand (80%)."
  },
  "wallofstone": {
    "key": "wallofstone",
    "name": "Wall of Stone",
    "jp": "ストーンウォール",
    "number": 186,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 0,
    "hp": 60,
    "motion": "defensive_guard",
    "prop": "shield",
    "propStyle": "guard",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "shatter",
    "sound": {
      "charge": "charge",
      "cast": "ward",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Wall of Stone",
    "editionJp": "ストーンウォール",
    "editionSt": 0,
    "editionHp": 60,
    "editionAbility": "防御型"
  },
  "werebear": {
    "key": "werebear",
    "name": "Werebear",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 20,
    "hp": 40,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "synthesis",
        "callout": "신서시스 강화",
        "fx": "gold"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Werebear",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Synthesis: [earth] (ST+30, MHP+10) ; Vigorous"
  },
  "woodfolk": {
    "key": "woodfolk",
    "name": "Woodfolk",
    "jp": "ウッドフォーク",
    "number": 188,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 30,
    "hp": 30,
    "motion": "lunge_slash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Woodfolk",
    "editionJp": "ウッドフォーク",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Support: All"
  },
  "gooba": {
    "key": "gooba",
    "name": "Gooba",
    "jp": "グーバ",
    "number": 164,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 0,
    "hp": 10,
    "motion": "ram_charge",
    "prop": null,
    "propStyle": "none",
    "fx": "poison",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "wilt",
    "sound": {
      "charge": "charge",
      "cast": "wave",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Gooba",
    "editionJp": "グーバ",
    "editionSt": 0,
    "editionHp": 10,
    "editionAbility": "-"
  },
  "puppydragonearth": {
    "key": "puppydragonearth",
    "name": "Puppy Dragon Earth",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Puppy Dragon Earth",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "youngdragonearth": {
    "key": "youngdragonearth",
    "name": "Young Dragon Earth",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Young Dragon Earth",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragonearth": {
    "key": "massivedragonearth",
    "name": "Massive Dragon Earth",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 0,
    "hp": 60,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Massive Dragon Earth",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 60,
    "editionAbility": "Evo"
  },
  "assaultdragonearth": {
    "key": "assaultdragonearth",
    "name": "Assault Dragon Earth",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 60,
    "hp": 5,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "poison",
    "secondaryFx": "fang",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": {
      "type": "poison_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "poison",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon Earth",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragonsuperearth": {
    "key": "massivedragonsuperearth",
    "name": "Massive Dragon Super Earth",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 30,
    "hp": 70,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "poison",
    "secondaryFx": "fang",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": {
      "type": "poison_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "poison",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Massive Dragon Super Earth",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 70,
    "editionAbility": "Evo"
  },
  "assaultdragonsuperearth": {
    "key": "assaultdragonsuperearth",
    "name": "Assault Dragon Super Earth",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 70,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "poison",
    "secondaryFx": "fang",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": {
      "type": "poison_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "poison",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon Super Earth",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 30,
    "editionAbility": "Evo"
  },
  "greatdragonearth": {
    "key": "greatdragonearth",
    "name": "Great Dragon Earth",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 40,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "poison",
    "secondaryFx": "fang",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": {
      "type": "poison_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "poison",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon Earth",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Evo"
  },
  "greatdragonsuperearth": {
    "key": "greatdragonsuperearth",
    "name": "Great Dragon Super Earth",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "earth",
    "st": 60,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "poison",
    "secondaryFx": "fang",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "projectile": {
      "type": "poison_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "poison",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon Super Earth",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Evo"
  },
  "aeroduchess": {
    "key": "aeroduchess",
    "name": "Aero Duchess",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 50,
    "hp": 50,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Aero Duchess",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "先制 ; Scroll Critical Hit ; Secret Art (50G): HP&MHP-10 to target enemy creature."
  },
  "blitzraven": {
    "key": "blitzraven",
    "name": "Blitz Raven",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 20,
    "hp": 30,
    "motion": "leap_dive",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "gale",
    "secondaryFx": "slash",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Blitz Raven",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 20,
    "editionAbility": "先制"
  },
  "breezespirit": {
    "key": "breezespirit",
    "name": "Breeze Spirit",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 20,
    "hp": 30,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Breeze Spirit",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Can move to any vacant [water] or [air] land."
  },
  "caladrius": {
    "key": "caladrius",
    "name": "Caladrius",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 30,
    "hp": 30,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Caladrius",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "先制 ; Secret Art (40G): Adds \"Ability +20\" [senchant] to target creature."
  },
  "centaur": {
    "key": "centaur",
    "name": "Centaur",
    "jp": null,
    "number": 191,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "element": "air",
    "st": 30,
    "hp": 40,
    "motion": "thrust_pierce",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "leap",
    "secondaryFx": "slash",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Centaur",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "先制 ; Battle End: Recycles equipped items to user's book."
  },
  "cloudgizmo": {
    "key": "cloudgizmo",
    "name": "Cloud Gizmo",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 10,
    "hp": 30,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "gale",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "cyclone",
      "arc": 0.05,
      "speedMs": 240
    },
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      70,
      140
    ],
    "hitCount": 3,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Cloud Gizmo",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Secret Art (20G): User chooses a card from target Cepter's hand and destroys it. Target Cepter draws a new card."
  },
  "cornfolk": {
    "key": "cornfolk",
    "name": "Cornfolk",
    "jp": "コーンフォーク",
    "number": 193,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 30,
    "hp": 40,
    "motion": "lunge_slash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Cornfolk",
    "editionJp": "コーンフォーク",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "If destroyed in combat or by a spell, user gains 200G."
  },
  "cusith": {
    "key": "cusith",
    "name": "Cu Sith",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 40,
    "hp": 30,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Cu Sith",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Synergy: [water] (ST+10, HP+20) ; Anti-Spell"
  },
  "devastator": {
    "key": "devastator",
    "name": "Devastator",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 50,
    "hp": 40,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Devastator",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Battle End: Lowers level of battle territory by 1 when invading."
  },
  "dhampir": {
    "key": "dhampir",
    "name": "Dhampir",
    "jp": null,
    "number": 194,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": "death",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Dhampir",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Instant Death: 60% against [earth] creatures. ; Neutralizes: [earth]"
  },
  "dunetitan": {
    "key": "dunetitan",
    "name": "Dune Titan",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 50,
    "hp": 60,
    "motion": "quake_stomp",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.18,
      "tiltDeg": 3.4,
      "shakePx": 16,
      "shakeMs": 480,
      "chromaticPx": 3.5
    },
    "triggers": [],
    "editionName": "Dune Titan",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "When Terrain Change or Land Level Up are used on the territory this creature is on, MHP-10 (to a minimum of 10)."
  },
  "elvenarcher": {
    "key": "elvenarcher",
    "name": "Elven Archer",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
    "motion": "ranged_volley",
    "prop": "bow",
    "propStyle": "shoot",
    "fx": "volley",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "arrow",
      "arc": 0.14,
      "speedMs": 210
    },
    "ending": "topple",
    "sound": {
      "charge": "charge",
      "cast": "volley",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      65,
      130
    ],
    "hitCount": 3,
    "weight": "medium",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Elven Archer",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "先制 ; Secret Art (20G): HP-10 to target enemy creature."
  },
  "enchantress": {
    "key": "enchantress",
    "name": "Enchantress",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 10,
    "hp": 20,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      65
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.5,
      "shakePx": 6,
      "shakeMs": 230,
      "chromaticPx": 1.2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Enchantress",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 20,
    "editionAbility": "Scroll Critical Hit ; If hit with a [senchant] Spell, it will add that [senchant] to all its ally creatures, then become Fatigued."
  },
  "garuda": {
    "key": "garuda",
    "name": "Garuda",
    "jp": "ガルーダ",
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 0,
    "hp": 40,
    "motion": "dive_bomb",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "gale",
    "secondaryFx": "slash",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": 3,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Garuda",
    "editionJp": "ガルーダ",
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "In Battle: ST & HP= (Number of [air] creatures in play x10)."
  },
  "greatnimbus": {
    "key": "greatnimbus",
    "name": "Great Nimbus",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 30,
    "hp": 60,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Great Nimbus",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 60,
    "editionAbility": "Vigorous"
  },
  "gremlin": {
    "key": "gremlin",
    "name": "Gremlin",
    "jp": "グレムリン",
    "number": 199,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 20,
    "hp": 30,
    "motion": "lunge_slash",
    "prop": "club",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "destroy_item",
        "callout": "장비 파괴",
        "fx": "shatter"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Gremlin",
    "editionJp": "グレムリン",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Battle Start: Destroys opponent's item."
  },
  "griffon": {
    "key": "griffon",
    "name": "Griffon",
    "jp": "グリフォン",
    "number": 200,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 50,
    "hp": 50,
    "motion": "dive_bomb",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "gale",
    "secondaryFx": "slash",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "heavy",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": 3,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [],
    "editionName": "Griffon",
    "editionJp": "グリフォン",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "-"
  },
  "holyllama": {
    "key": "holyllama",
    "name": "Holy Llama",
    "jp": null,
    "number": 202,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "element": "air",
    "st": 20,
    "hp": 40,
    "motion": "beast_pounce",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "claw",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Holy Llama",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Secret Art (50G): Adds \"Dice 6\" [senchant] to user."
  },
  "kirin": {
    "key": "kirin",
    "name": "Kirin",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 20,
    "hp": 40,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Kirin",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "先制 ; Synergy: [water] (ST & HP+20)"
  },
  "knight": {
    "key": "knight",
    "name": "Knight",
    "jp": "ナイト",
    "number": 206,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 50,
    "hp": 40,
    "motion": "leap_dive",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "heavy",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Knight",
    "editionJp": "ナイト",
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Critical Hit: Creatures with MHP of 50 or greater."
  },
  "lemures": {
    "key": "lemures",
    "name": "Lemures",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 20,
    "hp": 30,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Lemures",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Secret Art (50G): User steals a Creature Card from targeted enemy Cepter's hand and then this creature moves to the targeted Cepter's hand."
  },
  "lightningdragon": {
    "key": "lightningdragon",
    "name": "Lightning Dragon",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 60,
    "hp": 50,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "bolt",
    "secondaryFx": "fang",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "bolt_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "bolt",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Lightning Dragon",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "先制 ; Secret Art (60G): HP-20 to target [water] or [earth] creature."
  },
  "lordofbane": {
    "key": "lordofbane",
    "name": "Lord of Bane",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 70,
    "hp": 60,
    "motion": "overhead_cleave",
    "prop": "greatsword",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": "slash",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Lord of Bane",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 60,
    "editionAbility": "Boost: ST+10 to [water] & [air] ; Secret Art (60G): ST+20 to creatures with ST 30 or less, ST-20 to those with ST 50 or more."
  },
  "madharlequin": {
    "key": "madharlequin",
    "name": "Mad Harlequin",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 20,
    "hp": 40,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Mad Harlequin",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Boost: ST & HP+ (Number of user's territories adjacent to battle territory x20). ; Vigorous"
  },
  "martialmonk": {
    "key": "martialmonk",
    "name": "Martial Monk",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 20,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "synthesis",
        "callout": "신서시스 강화",
        "fx": "gold"
      },
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Martial Monk",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "Synthesis: Items (ST+40, MHP-10). ; 先制 ; Vigorous"
  },
  "nightmare": {
    "key": "nightmare",
    "name": "Nightmare",
    "jp": "ナイトメア",
    "number": 212,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 30,
    "hp": 30,
    "motion": "spectral_grasp",
    "prop": "spectral_hand",
    "propStyle": "cast",
    "fx": "death",
    "secondaryFx": "poison",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "void",
    "sound": {
      "charge": "charge",
      "cast": "death",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": -2.4,
      "shakePx": 10,
      "shakeMs": 340,
      "chromaticPx": 3.2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Nightmare",
    "editionJp": "ナイトメア",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Penetrates"
  },
  "nike": {
    "key": "nike",
    "name": "Nike",
    "jp": "ナイキー",
    "number": 213,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 30,
    "hp": 30,
    "motion": "leap_dive",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "leap",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_hit",
        "type": "inflict_paralysis",
        "callout": "마비",
        "fx": "bolt"
      }
    ],
    "editionName": "Nike",
    "editionJp": "ナイキー",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "先制 ; Attack Bonus: \"Paralysis\" [senchant] ."
  },
  "patronus": {
    "key": "patronus",
    "name": "Patronus",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 30,
    "hp": 20,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      },
      {
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Patronus",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 20,
    "editionAbility": "Anti-Spell ; Secret Art (50G): Adds \"Anti-Spell\" [senchant] to target Cepter."
  },
  "powdereater": {
    "key": "powdereater",
    "name": "Powder Eater",
    "jp": "パウダーイーター",
    "number": 217,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 1,
    "hp": 1,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      65
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.5,
      "shakePx": 6,
      "shakeMs": 230,
      "chromaticPx": 1.2
    },
    "triggers": [],
    "editionName": "Powder Eater",
    "editionJp": "パウダーイーター",
    "editionSt": 1,
    "editionHp": 1,
    "editionAbility": "Multiplies via Move Creature, leaving copies in both former and new locations."
  },
  "pulgasari": {
    "key": "pulgasari",
    "name": "Pulgasari",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Pulgasari",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "In Battle: ST+20 if equipped with an item. ; Battle End: MHP+10 if opponent equipped an item."
  },
  "rokh": {
    "key": "rokh",
    "name": "Rokh",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 40,
    "hp": 50,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Rokh",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Synergy: [water] (ST+30)"
  },
  "samhain": {
    "key": "samhain",
    "name": "Samhain",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 20,
    "hp": 40,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "synthesis",
        "callout": "신서시스 강화",
        "fx": "gold"
      }
    ],
    "editionName": "Samhain",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Synthesis: [senchant] Spells (ST+20). ; Battle End: Opponent's MHP- (this creature's Base ST)."
  },
  "scolopendra": {
    "key": "scolopendra",
    "name": "Scolopendra",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 30,
    "hp": 40,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "synthesis",
        "callout": "신서시스 강화",
        "fx": "gold"
      }
    ],
    "editionName": "Scolopendra",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Synthesis: [water] (Evolves into Deep-Sea Dragon). ; Attack Bonus: Adds \"Poison\" [senchant] ."
  },
  "serpentfly": {
    "key": "serpentfly",
    "name": "Serpent Fly",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 40,
    "hp": 30,
    "motion": "whip_lash",
    "prop": "tentacle",
    "propStyle": "swing",
    "fx": "poison",
    "secondaryFx": "claw",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Serpent Fly",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "先制 ; Receives land effect from [water] territories."
  },
  "sleipnir": {
    "key": "sleipnir",
    "name": "Sleipnir",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "2012"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Sleipnir",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Secret Art (60G): Moves user's target creature up to 2 spaces."
  },
  "soulcollector": {
    "key": "soulcollector",
    "name": "Soul Collector",
    "jp": "ソウルコレクター",
    "number": 221,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 20,
    "hp": 30,
    "motion": "spectral_grasp",
    "prop": "spectral_hand",
    "propStyle": "cast",
    "fx": "death",
    "secondaryFx": "poison",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "void",
    "sound": {
      "charge": "charge",
      "cast": "death",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": -2.4,
      "shakePx": 10,
      "shakeMs": 340,
      "chromaticPx": 3.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Soul Collector",
    "editionJp": "ソウルコレクター",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "In Battle: ST+ (number of creatures destroyed thus far x5)."
  },
  "spectre": {
    "key": "spectre",
    "name": "Spectre",
    "jp": "スペクター",
    "number": 222,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 0,
    "hp": 30,
    "motion": "spectral_grasp",
    "prop": "spectral_hand",
    "propStyle": "cast",
    "fx": "death",
    "secondaryFx": "poison",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "projectile": null,
    "ending": "void",
    "sound": {
      "charge": "charge",
      "cast": "death",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": -2.4,
      "shakePx": 10,
      "shakeMs": 340,
      "chromaticPx": 3.2
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Spectre",
    "editionJp": "スペクター",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "In Battle: ST & HP= (random value between 10 and 70)."
  },
  "swordprincess": {
    "key": "swordprincess",
    "name": "Sword Princess",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 40,
    "hp": 30,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "halves",
    "sound": {
      "charge": "charge",
      "cast": "slash",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "territory",
        "type": "secret_art",
        "callout": "시크릿 아츠",
        "fx": "bolt"
      }
    ],
    "editionName": "Sword Princess",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "先制 ; HP and MHP cannot be altered by spells. ; Secret Art (60G): Evolves into Armed Princess."
  },
  "sylph": {
    "key": "sylph",
    "name": "Sylph",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 20,
    "hp": 20,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "gale",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Sylph",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Neutralizes: Attacks from creatures with MHP of 40 and up. ; Secret Art (60G): Evolves into Garuda."
  },
  "tetrarm": {
    "key": "tetrarm",
    "name": "Tetrarm",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 10,
    "hp": 40,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Tetrarm",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Attacks Twice."
  },
  "thunderspawn": {
    "key": "thunderspawn",
    "name": "Thunder Spawn",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 30,
    "hp": 40,
    "motion": "bolt_strike",
    "prop": null,
    "propStyle": "shoot",
    "fx": "bolt",
    "secondaryFx": "gale",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "cyclone",
      "arc": 0.05,
      "speedMs": 240
    },
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      70,
      140
    ],
    "hitCount": 3,
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2,
      "shakePx": 11,
      "shakeMs": 320,
      "chromaticPx": 2.8
    },
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Thunder Spawn",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "In Battle: ST+ (Number of user's [water] lands x10). ; Can move to any enemy land with a mismatching element creature on it."
  },
  "tornado": {
    "key": "tornado",
    "name": "Tornado",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 20,
    "hp": 50,
    "motion": "spin_gale",
    "prop": null,
    "propStyle": "shoot",
    "fx": "gale",
    "secondaryFx": "gale",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "cyclone",
      "arc": 0.05,
      "speedMs": 240
    },
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      70,
      140
    ],
    "hitCount": 3,
    "weight": "light",
    "camera": {
      "zoom": 1.08,
      "tiltDeg": 2,
      "shakePx": 7,
      "shakeMs": 260,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Tornado",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "防御型 ; 先制 ; In Battle: ST+20, HP-10."
  },
  "treasureraider": {
    "key": "treasureraider",
    "name": "Treasure Raider",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "battle_end",
        "type": "vigorous",
        "callout": "불굴",
        "fx": "heal"
      }
    ],
    "editionName": "Treasure Raider",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Battle End: User gains 100G when invading. ; Vigorous"
  },
  "typhon": {
    "key": "typhon",
    "name": "Typhon",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 60,
    "hp": 60,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Typhon",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "先制 ; Critical Hit: [fire] [earth] ; Upon Victory: Changes battle territory to a [air] land."
  },
  "witch": {
    "key": "witch",
    "name": "Witch",
    "jp": "ウィッチ",
    "number": 230,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 20,
    "hp": 30,
    "motion": "bolt_strike",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "bolt",
    "secondaryFx": "magic",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "magic_orb",
      "arc": 0.1,
      "speedMs": 250
    },
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "bolt",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2,
      "shakePx": 11,
      "shakeMs": 320,
      "chromaticPx": 2.8
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "on_hit",
        "type": "steal_gold",
        "callout": "마력 강탈",
        "fx": "gold"
      }
    ],
    "editionName": "Witch",
    "editionJp": "ウィッチ",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Scroll Critical Hit ; Secret Art (30G): Steals (number of Spell Cards in target enemy Cepter's hand x40)G."
  },
  "wyvern": {
    "key": "wyvern",
    "name": "Wyvern",
    "jp": "ワイバーン",
    "number": 231,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
    "motion": "dive_bomb",
    "prop": "claw",
    "propStyle": "swing",
    "fx": "gale",
    "secondaryFx": "slash",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "split",
    "sound": {
      "charge": "charge",
      "cast": "leap",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.14,
      "tiltDeg": 3,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Wyvern",
    "editionJp": "ワイバーン",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "先制 ; Can move to any vacant [air] land."
  },
  "yellowogre": {
    "key": "yellowogre",
    "name": "Yellow Ogre",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 30,
    "hp": 40,
    "motion": "heavy_smash",
    "prop": "club",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "crush",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Yellow Ogre",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "-"
  },
  "yowie": {
    "key": "yowie",
    "name": "Yowie",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
    "motion": "leap_dive",
    "prop": "spear",
    "propStyle": "thrust",
    "fx": "gale",
    "secondaryFx": "bolt",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "launch",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 2.2,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Yowie",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Critical Hit: [neutral] ; Toll value for occupied territory randomly changes by 1/2 to 2.5x."
  },
  "armedprincess": {
    "key": "armedprincess",
    "name": "Armed Princess",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "gale",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "fade",
    "sound": {
      "charge": "charge",
      "cast": "gale",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Armed Princess",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Support: [water] [air] ; 先制 ; Anti-Spell"
  },
  "puppydragonair": {
    "key": "puppydragonair",
    "name": "Puppy Dragon Air",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Puppy Dragon Air",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "youngdragonair": {
    "key": "youngdragonair",
    "name": "Young Dragon Air",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 0,
    "hp": 5,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Young Dragon Air",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragonair": {
    "key": "massivedragonair",
    "name": "Massive Dragon Air",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 0,
    "hp": 60,
    "motion": "jaw_chomp",
    "prop": "jaws",
    "propStyle": "chomp",
    "fx": "fang",
    "secondaryFx": "claw",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": null,
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "fang",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "light",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Massive Dragon Air",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 60,
    "editionAbility": "Evo"
  },
  "assaultdragonair": {
    "key": "assaultdragonair",
    "name": "Assault Dragon Air",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 60,
    "hp": 5,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "bolt",
    "secondaryFx": "fang",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "bolt_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "bolt",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon Air",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 5,
    "editionAbility": "Evo"
  },
  "massivedragonsuperair": {
    "key": "massivedragonsuperair",
    "name": "Massive Dragon Super Air",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 30,
    "hp": 70,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "bolt",
    "secondaryFx": "fang",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "bolt_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "bolt",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Massive Dragon Super Air",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 70,
    "editionAbility": "Evo"
  },
  "assaultdragonsuperair": {
    "key": "assaultdragonsuperair",
    "name": "Assault Dragon Super Air",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 70,
    "hp": 30,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "bolt",
    "secondaryFx": "fang",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "bolt_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "bolt",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Assault Dragon Super Air",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 30,
    "editionAbility": "Evo"
  },
  "greatdragonair": {
    "key": "greatdragonair",
    "name": "Great Dragon Air",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "bolt",
    "secondaryFx": "fang",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "bolt_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "bolt",
      "impact": "hit"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon Air",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Evo"
  },
  "greatdragonsuperair": {
    "key": "greatdragonsuperair",
    "name": "Great Dragon Super Air",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "element": "air",
    "st": 60,
    "hp": 60,
    "motion": "beam_breath",
    "prop": null,
    "propStyle": "shoot",
    "fx": "bolt",
    "secondaryFx": "fang",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "projectile": {
      "type": "bolt_breath",
      "arc": 0.04,
      "speedMs": 280
    },
    "ending": "strips",
    "sound": {
      "charge": "charge",
      "cast": "bolt",
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      90
    ],
    "hitCount": 2,
    "weight": "colossal",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Great Dragon Super Air",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Evo"
  }
};
  const ITEM_SCRIPTS = {
  "angelcape": {
    "key": "angelcape",
    "name": "Angel Cape",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [],
    "editionName": "Angel Cape",
    "editionJp": null,
    "editionAbility": "HP+40 ; Immune to Destroy Item and Steal Item effects."
  },
  "angrymask": {
    "key": "angrymask",
    "name": "Angry Mask",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins"
    ],
    "category": "tool",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [],
    "editionName": "Angry Mask",
    "editionJp": null,
    "editionAbility": "HP+30 ; Battle End: Opponent's HP- (damage your creature received in battle)."
  },
  "argentkey": {
    "key": "argentkey",
    "name": "Argent Key",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "buff_st",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Argent Key",
    "editionJp": null,
    "editionAbility": "先制 ; ST+10 ; Attack Bonus: Moves equipped creature to random vacant land if opponent was not destroyed."
  },
  "armet": {
    "key": "armet",
    "name": "Armet",
    "jp": "アーメット",
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012",
      "saturn",
      "ps1"
    ],
    "category": "tool",
    "equipWave": "buff_both",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [],
    "editionName": "Armet",
    "editionJp": "アーメット",
    "editionAbility": "ST-10 ; HP+40"
  },
  "aurastrike": {
    "key": "aurastrike",
    "name": "Aura Strike",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "cast_pillar",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "magic",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "overrideEnding": "fade",
    "sound": "cast",
    "triggers": [
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Aura Strike",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST= (equipped creature's base ST)."
  },
  "batteringram": {
    "key": "batteringram",
    "name": "Battering Ram",
    "jp": "バタリングラム",
    "number": 236,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "ram_charge",
    "overrideProp": "hammer",
    "overridePropStyle": "thrust",
    "overrideFx": "crush",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "launch",
    "sound": "crush",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Battering Ram",
    "editionJp": "バタリングラム",
    "editionAbility": "ST+30 ; Instant Death: 100% against Defensive creatures."
  },
  "battleaxe": {
    "key": "battleaxe",
    "name": "Battle Axe",
    "jp": "バトルアックス",
    "number": 237,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "overhead_cleave",
    "overrideProp": "axe",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [],
    "editionName": "Battle Axe",
    "editionJp": "バトルアックス",
    "editionAbility": "ST+40"
  },
  "bindingwhip": {
    "key": "bindingwhip",
    "name": "Binding Whip",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "inflict_paralysis",
        "callout": "마비",
        "fx": "bolt"
      }
    ],
    "editionName": "Binding Whip",
    "editionJp": null,
    "editionAbility": "ST+30 ; Attack Bonus: \"Paralysis\" [senchant] ."
  },
  "boomerang": {
    "key": "boomerang",
    "name": "Boomerang",
    "jp": "ブーメラン",
    "number": 241,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "ranged_volley",
    "overrideProp": "bow",
    "overridePropStyle": "shoot",
    "overrideFx": "volley",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "topple",
    "sound": "volley",
    "triggers": [
      {
        "phase": "battle_end",
        "type": "return_hand",
        "callout": "손패 복귀",
        "fx": "gale"
      }
    ],
    "editionName": "Boomerang",
    "editionJp": "ブーメラン",
    "editionAbility": "ST+20 ; HP+10 ; Battle End: Recycles to Hand"
  },
  "buckler": {
    "key": "buckler",
    "name": "Buckler",
    "jp": "バックラー",
    "number": 242,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "armor",
    "equipWave": "ward",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "ward",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Buckler",
    "editionJp": "バックラー",
    "editionAbility": "Neutralizes: Attacks from creatures with ST of 30 and under."
  },
  "burningheart": {
    "key": "burningheart",
    "name": "Burning Heart",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "curse",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [],
    "editionName": "Burning Heart",
    "editionJp": null,
    "editionAbility": "ST+20 ; HP+20 ; Upon Defeat: Destroys opponent."
  },
  "burningrod": {
    "key": "burningrod",
    "name": "Burning Rod",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "cast_pillar",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "magic",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "overrideEnding": "fade",
    "sound": "cast",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Burning Rod",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST= (number of user's [fire] [earth] territories x10). ; Scroll Critical Hit: [water] [air]"
  },
  "catapult": {
    "key": "catapult",
    "name": "Catapult",
    "jp": "カタパルト",
    "number": 243,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "ranged_volley",
    "overrideProp": "bow",
    "overridePropStyle": "shoot",
    "overrideFx": "crush",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "launch",
    "sound": "volley",
    "triggers": [],
    "editionName": "Catapult",
    "editionJp": "カタパルト",
    "editionAbility": "ST+30 ; HP+30"
  },
  "chainmail": {
    "key": "chainmail",
    "name": "Chain Mail",
    "jp": "チェインメイル",
    "number": 244,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [],
    "editionName": "Chain Mail",
    "editionJp": "チェインメイル",
    "editionAbility": "HP+30"
  },
  "chainsaw": {
    "key": "chainsaw",
    "name": "Chain Saw",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [],
    "editionName": "Chain Saw",
    "editionJp": null,
    "editionAbility": "ST+ (Length of battle territory's chain x20)."
  },
  "chillingblast": {
    "key": "chillingblast",
    "name": "Chilling Blast",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "cast_pillar",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "magic",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "overrideEnding": "fade",
    "sound": "cast",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Chilling Blast",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST= (number of User's [water] [air] territories x10). ; Scroll Critical Hit: [fire] [earth]"
  },
  "clawofshade": {
    "key": "clawofshade",
    "name": "Claw of Shade",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "beast_pounce",
    "overrideProp": "claw",
    "overridePropStyle": "swing",
    "overrideFx": "claw",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "strips",
    "sound": "slash",
    "triggers": [],
    "editionName": "Claw of Shade",
    "editionJp": null,
    "editionAbility": "ST+ (Number of creatures in play with same element as opponent x10)."
  },
  "claymore": {
    "key": "claymore",
    "name": "Claymore",
    "jp": "クレイモア",
    "number": 248,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "overhead_cleave",
    "overrideProp": "greatsword",
    "overridePropStyle": "swing",
    "overrideFx": "leap",
    "overrideSecondaryFx": "slash",
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [],
    "editionName": "Claymore",
    "editionJp": "クレイモア",
    "editionAbility": "ST+50"
  },
  "diamondarmor": {
    "key": "diamondarmor",
    "name": "Diamond Armor",
    "jp": "ダイヤアーマー",
    "number": 254,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "last_strike",
        "callout": "후공",
        "fx": "ash"
      }
    ],
    "editionName": "Diamond Armor",
    "editionJp": "ダイヤアーマー",
    "editionAbility": "後手 ; ST-30 ; HP+60"
  },
  "dragonorb": {
    "key": "dragonorb",
    "name": "Dragon Orb",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "transform",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      }
    ],
    "editionName": "Dragon Orb",
    "editionJp": null,
    "editionAbility": "In Battle: Transforms into a random elemental dragon."
  },
  "drilllance": {
    "key": "drilllance",
    "name": "Drill Lance",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "thrust_pierce",
    "overrideProp": "spear",
    "overridePropStyle": "thrust",
    "overrideFx": "leap",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "split",
    "sound": "leap",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Drill Lance",
    "editionJp": null,
    "editionAbility": "ST+20 ; Penetrates"
  },
  "eaglerapier": {
    "key": "eaglerapier",
    "name": "Eagle Rapier",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Eagle Rapier",
    "editionJp": null,
    "editionAbility": "先制 ; ST+30"
  },
  "eternalmail": {
    "key": "eternalmail",
    "name": "Eternal Mail",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [],
    "editionName": "Eternal Mail",
    "editionJp": null,
    "editionAbility": "HP+40 ; Battle End: Recycles to Book."
  },
  "forceanklet": {
    "key": "forceanklet",
    "name": "Force Anklet",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "tool",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [],
    "editionName": "Force Anklet",
    "editionJp": null,
    "editionAbility": "HP+ (Number of cards in user's hand x10)."
  },
  "gelatinousarmor": {
    "key": "gelatinousarmor",
    "name": "Gelatinous Armor",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [],
    "editionName": "Gelatinous Armor",
    "editionJp": null,
    "editionAbility": "HP+40 ; Battle End: User gains (amount of damage received from Normal Attacks during battle x5)G."
  },
  "goldengoose": {
    "key": "goldengoose",
    "name": "Golden Goose",
    "jp": "ゴールドグース",
    "number": 268,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "tool",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [],
    "editionName": "Golden Goose",
    "editionJp": "ゴールドグース",
    "editionAbility": "Upon Defeat: User gains (equipped creature's MHP x7)G."
  },
  "goldenhammer": {
    "key": "goldenhammer",
    "name": "Golden Hammer",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "heavy_smash",
    "overrideProp": "hammer",
    "overridePropStyle": "swing",
    "overrideFx": "crush",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "launch",
    "sound": "crush",
    "triggers": [],
    "editionName": "Golden Hammer",
    "editionJp": null,
    "editionAbility": "ST+40 ; Attack Bonus: Gain 200G if opponent was not destroyed."
  },
  "gremlinseye": {
    "key": "gremlinseye",
    "name": "Gremlin's Eye",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "curse",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Gremlin's Eye",
    "editionJp": null,
    "editionAbility": "Battle Start: Destroys the opponent's item unless its Rarity is [rarityn] ."
  },
  "longsword": {
    "key": "longsword",
    "name": "Long Sword",
    "jp": "ロングソード",
    "number": 280,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [],
    "editionName": "Long Sword",
    "editionJp": "ロングソード",
    "editionAbility": "ST+30"
  },
  "mace": {
    "key": "mace",
    "name": "Mace",
    "jp": "メイス",
    "number": 282,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "heavy_smash",
    "overrideProp": "mace",
    "overridePropStyle": "swing",
    "overrideFx": "crush",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "launch",
    "sound": "crush",
    "triggers": [],
    "editionName": "Mace",
    "editionJp": "メイス",
    "editionAbility": "ST+20"
  },
  "magicshield": {
    "key": "magicshield",
    "name": "Magic Shield",
    "jp": "マジックシールド",
    "number": 283,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "armor",
    "equipWave": "ward",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "ward",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Magic Shield",
    "editionJp": "マジックシールド",
    "editionAbility": "HP+30 ; Neutralizes: Scroll Attacks"
  },
  "magmaarmor": {
    "key": "magmaarmor",
    "name": "Magma Armor",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [],
    "editionName": "Magma Armor",
    "editionJp": null,
    "editionAbility": "HP+ (Number of user's [fire] [earth] territories x20)."
  },
  "magmaflail": {
    "key": "magmaflail",
    "name": "Magma Flail",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "heavy_smash",
    "overrideProp": "mace",
    "overridePropStyle": "swing",
    "overrideFx": "crush",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "launch",
    "sound": "crush",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Magma Flail",
    "editionJp": null,
    "editionAbility": "ST+ (number of [fire] & [earth] creatures in play x5). ; Critical Hit: [air] [water]"
  },
  "magmahammer": {
    "key": "magmahammer",
    "name": "Magma Hammer",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "heavy_smash",
    "overrideProp": "hammer",
    "overridePropStyle": "swing",
    "overrideFx": "crush",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "launch",
    "sound": "crush",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Magma Hammer",
    "editionJp": null,
    "editionAbility": "ST+20 ; Critical Hit: When equipped creature is [fire] or [earth] ."
  },
  "magmashield": {
    "key": "magmashield",
    "name": "Magma Shield",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "armor",
    "equipWave": "ward",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "ward",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Magma Shield",
    "editionJp": null,
    "editionAbility": "Neutralizes: Normal Attacks when equipped creature is [fire] or [earth] ."
  },
  "magussmirror": {
    "key": "magussmirror",
    "name": "Magus's Mirror",
    "jp": "メイガスミラー",
    "number": 284,
    "editions": [
      "ps2",
      "revolt",
      "2012",
      "dc"
    ],
    "category": "armor",
    "equipWave": "reflect",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "ward",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "reflect",
        "callout": "반사",
        "fx": "reflect"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Magus's Mirror",
    "editionJp": "メイガスミラー",
    "editionAbility": "HP+20 ; Reflects: Scroll Attacks."
  },
  "mirrorhoplon": {
    "key": "mirrorhoplon",
    "name": "Mirror Hoplon",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "armor",
    "equipWave": "reflect",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "ward",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "reflect",
        "callout": "반사",
        "fx": "reflect"
      }
    ],
    "editionName": "Mirror Hoplon",
    "editionJp": null,
    "editionAbility": "Reflects: All if opponent did not equip an item."
  },
  "moonscimitar": {
    "key": "moonscimitar",
    "name": "Moon Scimitar",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "inflict_sleep",
        "callout": "수면",
        "fx": "magic"
      }
    ],
    "editionName": "Moon Scimitar",
    "editionJp": null,
    "editionAbility": "ST+30 ; Attack Bonus: \"Sleep\" [senchant] ."
  },
  "murasame": {
    "key": "murasame",
    "name": "Murasame",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "reflect",
        "callout": "반사",
        "fx": "reflect"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Murasame",
    "editionJp": null,
    "editionAbility": "ST+20 ; Disables opponent's Neutralizes and Reflects abilities."
  },
  "napalmarrow": {
    "key": "napalmarrow",
    "name": "Napalm Arrow",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [],
    "editionName": "Napalm Arrow",
    "editionJp": null,
    "editionAbility": "ST+30 ; HP+20 ; MHP-40 to opponent if no damage was dealt to opponent during battle."
  },
  "necroplasma": {
    "key": "necroplasma",
    "name": "Necro Plasma",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "cast_pillar",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "magic",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "overrideEnding": "fade",
    "sound": "cast",
    "triggers": [
      {
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Necro Plasma",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST=50 ; In Battle: Transforms into Skeleton."
  },
  "necroscarab": {
    "key": "necroscarab",
    "name": "Necro Scarab",
    "jp": "ネクロスカラベ",
    "number": 289,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "tool",
    "equipWave": "buff_both",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "on_death",
        "type": "revive_zombie",
        "callout": "좀비 부활",
        "fx": "death"
      }
    ],
    "editionName": "Necro Scarab",
    "editionJp": "ネクロスカラベ",
    "editionAbility": "Upon Defeat: Transforms equipped creature into Skeleton."
  },
  "neutralcloak": {
    "key": "neutralcloak",
    "name": "Neutral Cloak",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Neutral Cloak",
    "editionJp": null,
    "editionAbility": "HP+40 ; In Battle: Equipped creature's element is [neutral] ."
  },
  "petrifystone": {
    "key": "petrifystone",
    "name": "Petrify Stone",
    "jp": "ペトリフストーン",
    "number": 294,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "tool",
    "equipWave": "buff_both",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [],
    "editionName": "Petrify Stone",
    "editionJp": "ペトリフストーン",
    "editionAbility": "ST=0 ; HP=80"
  },
  "platemail": {
    "key": "platemail",
    "name": "Plate Mail",
    "jp": "プレートメイル",
    "number": 296,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [],
    "editionName": "Plate Mail",
    "editionJp": "プレートメイル",
    "editionAbility": "HP+50"
  },
  "prismaticwand": {
    "key": "prismaticwand",
    "name": "Prismatic Wand",
    "jp": null,
    "number": 298,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "prism_beam",
    "overrideProp": "staff",
    "overridePropStyle": "cast",
    "overrideFx": "magic",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "fade",
    "sound": "cast",
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Prismatic Wand",
    "editionJp": null,
    "editionAbility": "ST & HP+40 if equipped creature's element is different from opponent's element."
  },
  "ragdoll": {
    "key": "ragdoll",
    "name": "Rag Doll",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "ward",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Rag Doll",
    "editionJp": null,
    "editionAbility": "Neutralizes: Scroll Attacks ; Neutralizes: Creatures with greater ST than equipped creature."
  },
  "reactivearmor": {
    "key": "reactivearmor",
    "name": "Reactive Armor",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [
      {
        "phase": "battle_start",
        "type": "destroy_item",
        "callout": "장비 파괴",
        "fx": "shatter"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Reactive Armor",
    "editionJp": null,
    "editionAbility": "Battle Start: Destroys opponent's weapon. ; HP+30"
  },
  "ringofthesuccubus": {
    "key": "ringofthesuccubus",
    "name": "Ring of the Succubus",
    "jp": "サキュバスリング",
    "number": 302,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "tool",
    "equipWave": "buff_both",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Ring of the Succubus",
    "editionJp": "サキュバスリング",
    "editionAbility": "先制 ; Attack Bonus: Opponent's Base ST=0."
  },
  "scalearmor": {
    "key": "scalearmor",
    "name": "Scale Armor",
    "jp": "スケールアーマー",
    "number": 307,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [],
    "editionName": "Scale Armor",
    "editionJp": "スケールアーマー",
    "editionAbility": "HP+40"
  },
  "shadowblaze": {
    "key": "shadowblaze",
    "name": "Shadow Blaze",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "cast_pillar",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "ember",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "overrideEnding": "burn",
    "sound": "ember",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Shadow Blaze",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST=40 ; Scroll Critical Hit: If the opponent has more than one copy of the enemy creature in play."
  },
  "silverplow": {
    "key": "silverplow",
    "name": "Silver Plow",
    "jp": "シルバープロウ",
    "number": 309,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "ps1"
    ],
    "category": "tool",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [],
    "editionName": "Silver Plow",
    "editionJp": "シルバープロウ",
    "editionAbility": "ST+10 ; HP+20 ; Battle End: Raises the level of battle territory by 1."
  },
  "sling": {
    "key": "sling",
    "name": "Sling",
    "jp": "スリング",
    "number": 311,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "tool",
    "equipWave": "buff_both",
    "overrideMotion": "ranged_volley",
    "overrideProp": "bow",
    "overridePropStyle": "shoot",
    "overrideFx": "volley",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "topple",
    "sound": "volley",
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Sling",
    "editionJp": "スリング",
    "editionAbility": "先制 ; ST+10 ; HP+10"
  },
  "soulray": {
    "key": "soulray",
    "name": "Soul Ray",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "prism_beam",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "bolt",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "overrideEnding": "fade",
    "sound": "bolt",
    "triggers": [
      {
        "phase": "battle_end",
        "type": "return_hand",
        "callout": "손패 복귀",
        "fx": "gale"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Soul Ray",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST=30 ; Battle End: Recycles to hand."
  },
  "sparkball": {
    "key": "sparkball",
    "name": "Spark Ball",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "prism_beam",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "bolt",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "overrideEnding": "fade",
    "sound": "bolt",
    "triggers": [
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Spark Ball",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST=40"
  },
  "spectresrobe": {
    "key": "spectresrobe",
    "name": "Spectre's Robe",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [],
    "editionName": "Spectre's Robe",
    "editionJp": null,
    "editionAbility": "ST & HP+ (random value between 10 and 70)."
  },
  "sphereshield": {
    "key": "sphereshield",
    "name": "Sphere Shield",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "armor",
    "equipWave": "ward",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "ward",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Sphere Shield",
    "editionJp": null,
    "editionAbility": "ST=0 ; Neutralizes: Normal Attacks."
  },
  "spikedshield": {
    "key": "spikedshield",
    "name": "Spiked Shield",
    "jp": "スパイクシールド",
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "armor",
    "equipWave": "reflect",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "ward",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "reflect",
        "callout": "반사",
        "fx": "reflect"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Spiked Shield",
    "editionJp": "スパイクシールド",
    "editionAbility": "Reflects: 1/2 of damage received from Normal Attacks."
  },
  "squidmantle": {
    "key": "squidmantle",
    "name": "Squid Mantle",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Squid Mantle",
    "editionJp": null,
    "editionAbility": "HP+40 ; In Battle: Disables opponent's Attack Bonus."
  },
  "stormarmor": {
    "key": "stormarmor",
    "name": "Storm Armor",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "armor",
    "equipWave": "buff_hp",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "gain",
    "triggers": [],
    "editionName": "Storm Armor",
    "editionJp": null,
    "editionAbility": "HP+ (Number of user's [air] [water] territories x20)."
  },
  "stormcauser": {
    "key": "stormcauser",
    "name": "Storm Causer",
    "jp": "ストームコーザー",
    "number": 317,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "bolt",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "overrideEnding": "launch",
    "sound": "gale",
    "triggers": [],
    "editionName": "Stormcauser",
    "editionJp": "ストームコーザー",
    "editionAbility": "ST+60 ; HP-30"
  },
  "stormhalberd": {
    "key": "stormhalberd",
    "name": "Storm Halberd",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "thrust_pierce",
    "overrideProp": "spear",
    "overridePropStyle": "thrust",
    "overrideFx": "leap",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "split",
    "sound": "leap",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Storm Halberd",
    "editionJp": null,
    "editionAbility": "ST+ (number of [water] & [air] creatures in play x5). ; Critical Hit: [fire] [earth]"
  },
  "stormshield": {
    "key": "stormshield",
    "name": "Storm Shield",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "armor",
    "equipWave": "ward",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "ward",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Storm Shield",
    "editionJp": null,
    "editionAbility": "Neutralizes: Normal Attacks when equipped creature is [water] or [air] ."
  },
  "stormspear": {
    "key": "stormspear",
    "name": "Storm Spear",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "thrust_pierce",
    "overrideProp": "spear",
    "overridePropStyle": "thrust",
    "overrideFx": "leap",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "split",
    "sound": "leap",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Storm Spear",
    "editionJp": null,
    "editionAbility": "ST+20 ; Critical Hit: When equipped creature is [water] or [air] ."
  },
  "swordofpluck": {
    "key": "swordofpluck",
    "name": "Sword of Pluck",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Sword of Pluck",
    "editionJp": null,
    "editionAbility": "ST+40 ; Critical Hit: When equipped creature has a Rarity of [rarityn] ."
  },
  "tearinghalo": {
    "key": "tearinghalo",
    "name": "Tearing Halo",
    "jp": null,
    "number": 320,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "prism_beam",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "bolt",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "overrideEnding": "fade",
    "sound": "bolt",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Tearing Halo",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST=30 ; Scroll Critical Hit: Unless equipped creature is [neutral] ; Immune to Destroy Item and Steal Item effects."
  },
  "tombstone": {
    "key": "tombstone",
    "name": "Tombstone",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "tool",
    "equipWave": "buff_both",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [],
    "editionName": "Tombstone",
    "editionJp": null,
    "editionAbility": "Immune to Destroy Item and Steal Item effects. ; Upon Defeat: User draws cards until their hand contains 6 cards."
  },
  "tonfa": {
    "key": "tonfa",
    "name": "Tonfa",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "lunge_slash",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Tonfa",
    "editionJp": null,
    "editionAbility": "Attacks Twice."
  },
  "topazamulet": {
    "key": "topazamulet",
    "name": "Topaz Amulet",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "ward",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Topaz Amulet",
    "editionJp": null,
    "editionAbility": "Instant Death: 60% against [fire] and [air] creatures. ; Neutralizes: [fire] [air]"
  },
  "trident": {
    "key": "trident",
    "name": "Trident",
    "jp": "トライデント",
    "number": 325,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "thrust_pierce",
    "overrideProp": "trident",
    "overridePropStyle": "thrust",
    "overrideFx": "wave",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "wilt",
    "sound": "leap",
    "triggers": [],
    "editionName": "Trident",
    "editionJp": "トライデント",
    "editionAbility": "ST+40 ; HP+20"
  },
  "turquoiseamulet": {
    "key": "turquoiseamulet",
    "name": "Turquoise Amulet",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "ward",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Turquoise Amulet",
    "editionJp": null,
    "editionAbility": "Instant Death: 60% against [water] and [earth] creatures. ; Neutralizes: [water] [earth]"
  },
  "twinspike": {
    "key": "twinspike",
    "name": "Twin Spike",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "transform",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "morph_enemy",
        "callout": "변이!",
        "fx": "magic"
      }
    ],
    "editionName": "Twin Spike",
    "editionJp": null,
    "editionAbility": "ST+20 ; Attack Bonus: Transforms opponent into same creature as equipped creature."
  },
  "vorpalsword": {
    "key": "vorpalsword",
    "name": "Vorpal Sword",
    "jp": "ボーパルソード",
    "number": 328,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "overhead_cleave",
    "overrideProp": "greatsword",
    "overridePropStyle": "swing",
    "overrideFx": "death",
    "overrideSecondaryFx": "slash",
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Vorpal Sword",
    "editionJp": "ボーパルソード",
    "editionAbility": "ST+30 ; Critical Hit: Creatures with MHP of 40 and up."
  },
  "warlocksdisk": {
    "key": "warlocksdisk",
    "name": "Warlock's Disk",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "buff_both",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Warlock's Disk",
    "editionJp": null,
    "editionAbility": "In Battle: Disables all effects and abilities. (Activates first.)"
  },
  "wondercharm": {
    "key": "wondercharm",
    "name": "Wonder Charm",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "tool",
    "equipWave": "ward",
    "overrideMotion": null,
    "overrideProp": null,
    "overridePropStyle": null,
    "overrideFx": null,
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": null,
    "sound": "card",
    "triggers": [
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Wonder Charm",
    "editionJp": null,
    "editionAbility": "Neutralizes: 80% of damage received from Normal Attacks."
  }
};
  const SPELL_SCRIPTS = {
  "airshift": {
    "key": "airshift",
    "name": "Air Shift",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Air Shift",
    "editionJp": null,
    "editionAbility": "Changes target territory belonging to user into a [air] land."
  },
  "alarm": {
    "key": "alarm",
    "name": "Alarm",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "mflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Alarm",
    "editionJp": null,
    "editionAbility": "Removes Fatigued from all creatures owned by the user."
  },
  "assemblecards": {
    "key": "assemblecards",
    "name": "Assemble Cards",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Assemble Cards",
    "editionJp": null,
    "editionAbility": "Hidden ; User gains 500G if their hand contains at least one creature of each element. ( [fire] [water] [earth] [air] ) ; If not, user draws 2 cards."
  },
  "asteroid": {
    "key": "asteroid",
    "name": "Asteroid",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Asteroid",
    "editionJp": null,
    "editionAbility": "Lowers target territory's level by 1. ; Synthesis: Asteroid (Changes effect to \"Target territory's level becomes 1.\")"
  },
  "barrier": {
    "key": "barrier",
    "name": "Barrier",
    "jp": "バリアー",
    "number": 345,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Barrier",
    "editionJp": "バリアー",
    "editionAbility": "Adds \"Anti-Spell\" [senchant] to target Cepter. (For 5 rounds, target Cepter cannot be chosen as the target of a spell.)"
  },
  "bindingmist": {
    "key": "bindingmist",
    "name": "Binding Mist",
    "jp": "バインドミスト",
    "number": 347,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Binding Mist",
    "editionJp": "バインドミスト",
    "editionAbility": "Adds \"Paralysis\" [senchant] to target creature. (Creatures cannot attack or use items and their abilities do not activate.)"
  },
  "blackout": {
    "key": "blackout",
    "name": "Black Out",
    "jp": "ブラックアウト",
    "number": 349,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Blackout",
    "editionJp": "ブラックアウト",
    "editionAbility": "Adds \"Sleep\" [senchant] to target enemy Cepter. (For 2 rounds, target enemy Cepter cannot claim tolls.)"
  },
  "blasttrap": {
    "key": "blasttrap",
    "name": "Blast Trap",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "senchant",
    "fx": "magic",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 680,
    "editionName": "Blast Trap",
    "editionJp": null,
    "editionAbility": "Adds \"Explosion Trap\" [senchant] to target creature. (Next time a Cepter stops here, they lose 40% of their Current Magic, and HP-20 to the creature on this territory.)"
  },
  "blazesplash": {
    "key": "blazesplash",
    "name": "Blaze Splash",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "ember",
    "pattern": "target_strike",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "durationMs": 680,
    "editionName": "Blaze Splash",
    "editionJp": null,
    "editionAbility": "HP-30 to target [fire] or [water] creature."
  },
  "bountyhunt": {
    "key": "bountyhunt",
    "name": "Bounty Hunt",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Bounty Hunt",
    "editionJp": null,
    "editionAbility": "Adds \"Bounty\" [senchant] to target creature. (Can't be moved or exchanged by Territory Command. If killed with a weapon, the Cepter that killed it gets 300G.)"
  },
  "brightworld": {
    "key": "brightworld",
    "name": "Bright World",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Bright World",
    "editionJp": null,
    "editionAbility": "Adds \"No Conditions\" [senchant] to the world. (For 6 rounds, all conditions and all costs besides magic are ignored when placing a creature.)"
  },
  "burninghail": {
    "key": "burninghail",
    "name": "Burning Hail",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "mflash",
    "fx": "ember",
    "pattern": "board_wave",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "durationMs": 920,
    "editionName": "Burning Hail",
    "editionJp": null,
    "editionAbility": "HP-20 to all [water] and [air] creatures."
  },
  "chaospanic": {
    "key": "chaospanic",
    "name": "Chaos Panic",
    "jp": "カオスパニック",
    "number": 353,
    "editions": [
      "ps2",
      "revolt",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "mflash",
    "fx": "gale",
    "pattern": "wind_rings",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 920,
    "editionName": "Chaos Panic",
    "editionJp": "カオスパニック",
    "editionAbility": "Adds \"Reverse Movement\" [senchant] to all Cepters. (On the next turn, all Cepters will move backwards.)"
  },
  "chargingstep": {
    "key": "chargingstep",
    "name": "Charging Step",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Charging Step",
    "editionJp": null,
    "editionAbility": "Adds \"Magic Steps\" [senchant] to target Cepter. (Makes dice roll 2-4 for two rounds and user gains 50G every time they roll the dice.)"
  },
  "chariot": {
    "key": "chariot",
    "name": "Chariot",
    "jp": "チャリオット",
    "number": 354,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Chariot",
    "editionJp": "チャリオット",
    "editionAbility": "Moves user's target creature 2 spaces. ; Recycles to Book."
  },
  "clairvoyance": {
    "key": "clairvoyance",
    "name": "Clairvoyance",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Clairvoyance",
    "editionJp": null,
    "editionAbility": "User obtains magic equal to 1/2 the value of all of the Spell Cards in target Cepter's hand. ; User views the Hidden cards in target Cepter's hand."
  },
  "clusterburst": {
    "key": "clusterburst",
    "name": "Cluster Burst",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "mflash",
    "fx": "magic",
    "pattern": "board_wave",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 920,
    "editionName": "Cluster Burst",
    "editionJp": null,
    "editionAbility": "HP-20 to all creatures of the most numerous element in play. (Including [neutral] .)"
  },
  "darkworld": {
    "key": "darkworld",
    "name": "Dark World",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Dark World",
    "editionJp": null,
    "editionAbility": "Adds \"Anti-Spell\" [senchant] to the world. (For 6 rounds, all creatures with an [senchant] cannot be targeted by spells.)"
  },
  "debility": {
    "key": "debility",
    "name": "Debility",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "sflash",
    "fx": "magic",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 680,
    "editionName": "Debility",
    "editionJp": null,
    "editionAbility": "ST=0 to target creature. ; Synthesis: Spells (MHP-20 to target creature.) ; User draws a card."
  },
  "disaster": {
    "key": "disaster",
    "name": "Disaster",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "mflash",
    "fx": "magic",
    "pattern": "board_wave",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 920,
    "editionName": "Disaster",
    "editionJp": null,
    "editionAbility": "HP-30 to all Fatigued creatures with MHP of 50 or more."
  },
  "discord": {
    "key": "discord",
    "name": "Discord",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012"
    ],
    "category": "mflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Discord",
    "editionJp": null,
    "editionAbility": "Transforms all of the most numerous kind of creature on the map into Goblins."
  },
  "disease": {
    "key": "disease",
    "name": "Disease",
    "jp": "ディジーズ",
    "number": 365,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "magic",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 680,
    "editionName": "Disease",
    "editionJp": "ディジーズ",
    "editionAbility": "Adds \"Ability -20\" [senchant] to target creature. (In battle, this creature is inflicted with ST & HP-20.) ; User draws a card."
  },
  "diselement": {
    "key": "diselement",
    "name": "Diselement",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Diselement",
    "editionJp": null,
    "editionAbility": "Adds \"Nullify Land Effect\" [senchant] to target creature (No land effect). ; Synthesis: Creatures (Changes target to \"all Fatigued creatures.\") ; User draws a card."
  },
  "dominantgrowth": {
    "key": "dominantgrowth",
    "name": "Dominant Growth",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "heal",
    "pattern": "rising_aura",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 680,
    "editionName": "Dominant Growth",
    "editionJp": null,
    "editionAbility": "Adds \"Growth Command\" [senchant] to target creature. (MHP+20 when Terrain Change or Land Level Up are used on this creature's territory (max. 100).)"
  },
  "drainmagic": {
    "key": "drainmagic",
    "name": "Drain Magic",
    "jp": "ドレインマジック",
    "number": 367,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Drain Magic",
    "editionJp": "ドレインマジック",
    "editionAbility": "User steals 30% of target enemy Cepter's Current Magic."
  },
  "dreamterrain": {
    "key": "dreamterrain",
    "name": "Dream Terrain",
    "jp": "ドリームテレイン",
    "number": 368,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Dream Terrain",
    "editionJp": "ドリームテレイン",
    "editionAbility": "Adds \"Shared Toll Fees\" [senchant] to user. (For 5 rounds, user gains 50% of tolls collected by other Cepters.)"
  },
  "earthshift": {
    "key": "earthshift",
    "name": "Earth Shift",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Earth Shift",
    "editionJp": null,
    "editionAbility": "Changes target territory belonging to user into a [earth] land."
  },
  "elementalwrath": {
    "key": "elementalwrath",
    "name": "Elemental Wrath",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins",
      "2012"
    ],
    "category": "mflash",
    "fx": "magic",
    "pattern": "board_wave",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 920,
    "editionName": "Elemental Wrath",
    "editionJp": null,
    "editionAbility": "HP-20 to all creatures whose element doesn't match the land they're on."
  },
  "energyfield": {
    "key": "energyfield",
    "name": "Energy Field",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Energy Field",
    "editionJp": null,
    "editionAbility": "Adds \"Magic Barrier\" [senchant] to target creature. (Gain the following abilities: \"Neutralizes: Normal Attacks\" and \"Battle End: Opponent steals 100G.\")"
  },
  "erosion": {
    "key": "erosion",
    "name": "Erosion",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "mflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Erosion",
    "editionJp": null,
    "editionAbility": "If target Cepter has 2 or more of the same card in their hand, those cards are destroyed. ; Synthesis: Spells (Changes target to \"all Cepters.\")"
  },
  "escape": {
    "key": "escape",
    "name": "Escape",
    "jp": "エスケープ",
    "number": 377,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "sflash",
    "fx": "gale",
    "pattern": "wind_rings",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 680,
    "editionName": "Escape",
    "editionJp": "エスケープ",
    "editionAbility": "Transports user to the nearest vacant land. (User cannot roll the dice this turn.)"
  },
  "exchange": {
    "key": "exchange",
    "name": "Exchange",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Exchange",
    "editionJp": null,
    "editionAbility": "Exchanges target creature owned by user with another creature from its owner's hand."
  },
  "exile": {
    "key": "exile",
    "name": "Exile",
    "jp": null,
    "number": 379,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Exile",
    "editionJp": null,
    "editionAbility": "Returns 1 creature with [senchant] and no summoning conditions to its owner's hand."
  },
  "fatbody": {
    "key": "fatbody",
    "name": "Fat Body",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "sflash",
    "fx": "heal",
    "pattern": "rising_aura",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 680,
    "editionName": "Fat Body",
    "editionJp": null,
    "editionAbility": "MHP+20 & ST-20 to target creature. (up to a max of 100 MHP)."
  },
  "fear": {
    "key": "fear",
    "name": "Fear",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Fear",
    "editionJp": null,
    "editionAbility": "Returns target Cepter's creature with the lowest MHP to their hand."
  },
  "fireshift": {
    "key": "fireshift",
    "name": "Fire Shift",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Fire Shift",
    "editionJp": null,
    "editionAbility": "Changes target territory belonging to user into a [fire] land."
  },
  "flatland": {
    "key": "flatland",
    "name": "Flatland",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "mflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 920,
    "editionName": "Flatland",
    "editionJp": null,
    "editionAbility": "Hidden ; If user has five or more level 2 territories, raise each land's level by 1. ; If not, Recycles to book."
  },
  "fluxion": {
    "key": "fluxion",
    "name": "Fluxion",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Fluxion",
    "editionJp": null,
    "editionAbility": "Hidden ; User steals 30% of target enemy Cepter's magic if user possesses less Current Magic than opponent."
  },
  "fly": {
    "key": "fly",
    "name": "Fly",
    "jp": "フライ",
    "number": 385,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "gale",
    "pattern": "wind_rings",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 680,
    "editionName": "Fly",
    "editionJp": "フライ",
    "editionAbility": "User uses 3 dice for their next roll."
  },
  "foresight": {
    "key": "foresight",
    "name": "Foresight",
    "jp": "フォーサイト",
    "number": 387,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Foresight",
    "editionJp": "フォーサイト",
    "editionAbility": "User views the top 6 cards in their book, then selects 1 to place in their hand."
  },
  "formportal": {
    "key": "formportal",
    "name": "Form Portal",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Form Portal",
    "editionJp": null,
    "editionAbility": "Teleports user to the nearest gate. (User cannot roll the dice this turn.)"
  },
  "freezecyclone": {
    "key": "freezecyclone",
    "name": "Freeze Cyclone",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt"
    ],
    "category": "mflash",
    "fx": "ember",
    "pattern": "board_wave",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
    ],
    "durationMs": 920,
    "editionName": "Freeze Cyclone",
    "editionJp": null,
    "editionAbility": "HP-20 to all [fire] and [earth] creatures."
  },
  "gift": {
    "key": "gift",
    "name": "Gift",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Gift",
    "editionJp": null,
    "editionAbility": "User gains (User's rank x50)G. ; User draws a number of cards equal to their rank from their book."
  },
  "goblinslair": {
    "key": "goblinslair",
    "name": "Goblin's Lair",
    "jp": "ゴブリンズレア",
    "number": 389,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Goblin's Lair",
    "editionJp": "ゴブリンズレア",
    "editionAbility": "Places Goblin on land occupied by user if it is currently vacant. ; Recycles to Hand."
  },
  "greed": {
    "key": "greed",
    "name": "Greed",
    "jp": "グリード",
    "number": 392,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Greed",
    "editionJp": "グリード",
    "editionAbility": "Adds \"1.5x Toll\" [senchant] to target creature. (This creature's toll fees are multiplied by 1.5.) ; User draws a card."
  },
  "growthbody": {
    "key": "growthbody",
    "name": "Growth Body",
    "jp": "グロースボディ",
    "number": 393,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "heal",
    "pattern": "rising_aura",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 680,
    "editionName": "Growth Body",
    "editionJp": "グロースボディ",
    "editionAbility": "MHP+10 to target creature (up to a max of 100)."
  },
  "haste": {
    "key": "haste",
    "name": "Haste",
    "jp": "ヘイスト",
    "number": 394,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Haste",
    "editionJp": "ヘイスト",
    "editionAbility": "Adds \"Dice 6-8\" [senchant] to target Cepter. (Target Cepter's next two dice rolls yield from 6 to 8.)"
  },
  "holybanishment": {
    "key": "holybanishment",
    "name": "Holy Banishment",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Holy Banishment",
    "editionJp": null,
    "editionAbility": "Returns target creature to its Cepter's hand if the creature's element differs from the territory it inhabits."
  },
  "holyword1": {
    "key": "holyword1",
    "name": "Holy Word 1",
    "jp": "ホーリーワード1",
    "number": 397,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Holy Word 1",
    "editionJp": "ホーリーワード1",
    "editionAbility": "Adds \"Dice 1\" [senchant] to target Cepter. (Target Cepter's next dice roll yields a 1.)"
  },
  "holyword3": {
    "key": "holyword3",
    "name": "Holy Word 3",
    "jp": "ホーリーワード3",
    "number": 399,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Holy Word 3",
    "editionJp": "ホーリーワード3",
    "editionAbility": "Adds \"Dice 3\" [senchant] to target Cepter. (Target Cepter's next dice roll yields a 3.)"
  },
  "holyword6": {
    "key": "holyword6",
    "name": "Holy Word 6",
    "jp": "ホーリーワード6",
    "number": 400,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Holy Word 6",
    "editionJp": "ホーリーワード6",
    "editionAbility": "Adds \"Dice 6\" [senchant] to target Cepter. (Target Cepter's next dice roll yields a 6.)"
  },
  "holyword8": {
    "key": "holyword8",
    "name": "Holy Word 8",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Holy Word 8",
    "editionJp": null,
    "editionAbility": "Adds \"Dice 8\" [senchant] to target Cepter. (Target Cepter's next dice roll yields a 8.)"
  },
  "homeground": {
    "key": "homeground",
    "name": "Home Ground",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "mflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Home Ground",
    "editionJp": null,
    "editionAbility": "Hidden ; If user has 4 or more placed creatures whose element doesn't match the land they're on, the lands will change to match the creatures. ; If not, Recycles to book."
  },
  "hyperactive": {
    "key": "hyperactive",
    "name": "Hyperactive",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Hyperactive",
    "editionJp": null,
    "editionAbility": "Adds \"Vigorous\" [senchant] to target creature. (For 5 rounds, target creature gains the Vigorous ability.)"
  },
  "immobilize": {
    "key": "immobilize",
    "name": "Immobilize",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "menchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Immobilize",
    "editionJp": null,
    "editionAbility": "Adds \"Immobilize\" [senchant] to all creatures. (Cannot be moved by Territory Commands.)"
  },
  "incineration": {
    "key": "incineration",
    "name": "Incineration",
    "jp": "インシネレート",
    "number": 403,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "mflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Incineration",
    "editionJp": "インシネレート",
    "editionAbility": "User gains (number of creatures destroyed thus far x20)G, then the number is reset."
  },
  "influence": {
    "key": "influence",
    "name": "Influence",
    "jp": "インフルエンス",
    "number": 404,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Influence",
    "editionJp": "インフルエンス",
    "editionAbility": "Changes target territory into its owner's most numerous land element."
  },
  "insectswarm": {
    "key": "insectswarm",
    "name": "Insect Swarm",
    "jp": "スウォーム",
    "number": 405,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "mflash",
    "fx": "magic",
    "pattern": "board_wave",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 920,
    "editionName": "Insect Swarm",
    "editionJp": "スウォーム",
    "editionAbility": "HP-20 to all creatures that are not at maximum HP."
  },
  "jointworld": {
    "key": "jointworld",
    "name": "Joint World",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Joint World",
    "editionJp": null,
    "editionAbility": "Adds \"Cross-Element Chains\" [senchant] to world. (For 6 rounds, [fire] and [earth] territories chain together and [water] and [air] territories chain together.)"
  },
  "landdrain": {
    "key": "landdrain",
    "name": "Land Drain",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Land Drain",
    "editionJp": null,
    "editionAbility": "User steals (number of target's possessed territories x30)G from target enemy Cepter."
  },
  "landtransfer": {
    "key": "landtransfer",
    "name": "Land Transfer",
    "jp": "ランドトランス",
    "number": 410,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Land Transfer",
    "editionJp": "ランドトランス",
    "editionAbility": "Releases target territory from user's control and reverts it to magic at 70% of its value."
  },
  "lifeforce": {
    "key": "lifeforce",
    "name": "Life Force",
    "jp": "ライフフォース",
    "number": 411,
    "editions": [
      "ps2",
      "revolt",
      "2012",
      "dc",
      "ps1"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Life Force",
    "editionJp": "ライフフォース",
    "editionAbility": "Adds \"Life Force\" [senchant] to target Cepter. (Creature and Item Cards' cost becomes 0G. When this Cepter uses a spell, that spell is neutralized and this [senchant] vanishes.)"
  },
  "lifestream": {
    "key": "lifestream",
    "name": "Life Stream",
    "jp": "ライフストリーム",
    "number": 412,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "mflash",
    "fx": "heal",
    "pattern": "rising_aura",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 920,
    "editionName": "Life Stream",
    "editionJp": "ライフストリーム",
    "editionAbility": "Fully recovers the HP of all creatures owned by the user."
  },
  "liquidform": {
    "key": "liquidform",
    "name": "Liquid Form",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Liquid Form",
    "editionJp": null,
    "editionAbility": "Adds \"Random Ability Value\" [senchant] to target creature. (In battle, target creature's ST & HP= Random value between 10-70.) ; User draws a card."
  },
  "longline": {
    "key": "longline",
    "name": "Long Line",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Long Line",
    "editionJp": null,
    "editionAbility": "Hidden ; If user owns 4 or more territories in a row, user gains 500G. ; If not, user draws 2 cards."
  },
  "magicbolt": {
    "key": "magicbolt",
    "name": "Magic Bolt",
    "jp": "マジックボルト",
    "number": 415,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "bolt",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#fff480",
      "#e89800"
    ],
    "durationMs": 680,
    "editionName": "Magic Bolt",
    "editionJp": "マジックボルト",
    "editionAbility": "HP-20 to target enemy creature."
  },
  "magicalleap": {
    "key": "magicalleap",
    "name": "Magical Leap",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Magical Leap",
    "editionJp": null,
    "editionAbility": "Transports user to any nearby territory of user's choice within 1 to 4 spaces. User cannot roll the dice this turn."
  },
  "magicshelter": {
    "key": "magicshelter",
    "name": "Magic Shelter",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Magic Shelter",
    "editionJp": null,
    "editionAbility": "Adds \"Anti-Spell Wall\" [senchant] to target creature. (Target creature cannot be targeted by spells and will be treated as if it has the Defensive ability.)"
  },
  "magmashift": {
    "key": "magmashift",
    "name": "Magma Shift",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Magma Shift",
    "editionJp": null,
    "editionAbility": "Changes target level 3 or lower [fire] territory into a [earth] land, or changes target level 3 or lower [earth] territory into a [fire] land."
  },
  "manna": {
    "key": "manna",
    "name": "Manna",
    "jp": "マナ",
    "number": 417,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Manna",
    "editionJp": "マナ",
    "editionAbility": "User gains (lap number x50)G."
  },
  "massgrowth": {
    "key": "massgrowth",
    "name": "Mass Growth",
    "jp": "マスグロース",
    "number": 418,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "mflash",
    "fx": "heal",
    "pattern": "rising_aura",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 920,
    "editionName": "Mass Growth",
    "editionJp": "マスグロース",
    "editionAbility": "MHP+5 to all creatures (up to a max of 100). ; Synthesis: Items (Changes target to \"all creatures owned by the user.\")"
  },
  "massphantasm": {
    "key": "massphantasm",
    "name": "Mass Phantasm",
    "jp": null,
    "number": 419,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "menchant",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 920,
    "editionName": "Mass Phantasm",
    "editionJp": null,
    "editionAbility": "Adds \"Nullified HP Effects\" [senchant] to all creatures. (HP and MHP cannot be altered by spells.)"
  },
  "mercifulworld": {
    "key": "mercifulworld",
    "name": "Merciful World",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 920,
    "editionName": "Merciful World",
    "editionJp": null,
    "editionAbility": "Adds \"Mercy\" [senchant] to world. (For 6 rounds, all Cepters cannot invade territories of Cepters ranked below them.)"
  },
  "metalform": {
    "key": "metalform",
    "name": "Metal Form",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Metal Form",
    "editionJp": null,
    "editionAbility": "Adds \"Metallization\" [senchant] to target creature. (Has \"Neutralizes: Normal Attacks\", but cannot use armor.)"
  },
  "metamorphosis": {
    "key": "metamorphosis",
    "name": "Metamorphosis",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Metamorphosis",
    "editionJp": null,
    "editionAbility": "User selects an item or Spell Card from target enemy Cepter's hand and changes all copies of the selected card in all Cepters' hands and books to Holy Word 6."
  },
  "miraclecall": {
    "key": "miraclecall",
    "name": "Miracle Call",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Miracle Call",
    "editionJp": null,
    "editionAbility": "User draws 1 Evo Card from their book. ; If an Evo Card can't be drawn, user draws 2 cards instead."
  },
  "mirrorworld": {
    "key": "mirrorworld",
    "name": "Mirror World",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 920,
    "editionName": "Mirror World",
    "editionJp": null,
    "editionAbility": "Adds \"Extinction\" [senchant] to world. (For 6 rounds, at Battle Start, if either creature has multiple copies in play, that creature is destroyed.)"
  },
  "mistyworld": {
    "key": "mistyworld",
    "name": "Misty World",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Misty World",
    "editionJp": null,
    "editionAbility": "Adds \"Anti-Spell\" [senchant] to the world. (For 6 rounds, all Cepters cannot be targeted by spells.)"
  },
  "naturalworld": {
    "key": "naturalworld",
    "name": "Natural World",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 920,
    "editionName": "Natural World",
    "editionJp": null,
    "editionAbility": "Adds \"Abilities Disabled\" [senchant] to the world. (For 6 rounds, Secret Art, Upon Defeat, and Battle End abilities do not activate.)"
  },
  "obliteration": {
    "key": "obliteration",
    "name": "Obliteration",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "mflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Obliteration",
    "editionJp": null,
    "editionAbility": "All Cepters lose (number of Element Gems owned x70)G. ; If there is no Gem Store, all Cepters lose 10% of their current magic."
  },
  "outrage": {
    "key": "outrage",
    "name": "Outrage",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Outrage",
    "editionJp": null,
    "editionAbility": "Moves target creature to adjacent enemy territory."
  },
  "pacifism": {
    "key": "pacifism",
    "name": "Pacifism",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 920,
    "editionName": "Pacifism",
    "editionJp": null,
    "editionAbility": "Adds \"No Invasions\" [senchant] to all Cepters. (For 2 rounds, you cannot invade.)"
  },
  "peace": {
    "key": "peace",
    "name": "Peace",
    "jp": "ピース",
    "number": 429,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Peace",
    "editionJp": "ピース",
    "editionAbility": "Adds \"Peace\" [senchant] to target creature. (Cannot be invaded, and toll becomes 0G.)"
  },
  "penalize": {
    "key": "penalize",
    "name": "Penalize",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "poison",
    "pattern": "hex_seal",
    "palette": [
      "#f0e0ff",
      "#a858e0",
      "#4a1c6e"
    ],
    "durationMs": 920,
    "editionName": "Penalize",
    "editionJp": null,
    "editionAbility": "Adds \"Paralysis\" [senchant] to all Evo Cards. (Can't attack or use items, and abilities do not activate.)"
  },
  "philosophy": {
    "key": "philosophy",
    "name": "Philosophy",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Philosophy",
    "editionJp": null,
    "editionAbility": "If user has a card with the Synthesis ability in hand, draw 3 cards ; If not, user draws 2 cards."
  },
  "plague": {
    "key": "plague",
    "name": "Plague",
    "jp": "プレイグ",
    "number": 432,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "2012",
      "dc"
    ],
    "category": "menchant",
    "fx": "poison",
    "pattern": "hex_seal",
    "palette": [
      "#f0e0ff",
      "#a858e0",
      "#4a1c6e"
    ],
    "durationMs": 920,
    "editionName": "Plague",
    "editionJp": "プレイグ",
    "editionAbility": "Adds \"Poison\" [senchant] to all creatures. (At the end of a battle, the creature's base HP is reduced by half of its MHP.)"
  },
  "poisonmind": {
    "key": "poisonmind",
    "name": "Poison Mind",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Poison Mind",
    "editionJp": null,
    "editionAbility": "User views the top 6 cards in target enemy Cepter's book, then selects 1 to destroy. ; User draws a card."
  },
  "prophecy": {
    "key": "prophecy",
    "name": "Prophecy",
    "jp": null,
    "number": 436,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Prophecy",
    "editionJp": null,
    "editionAbility": "User draws 1 card of a specified type from their book."
  },
  "purify": {
    "key": "purify",
    "name": "Purify",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "mflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Purify",
    "editionJp": null,
    "editionAbility": "Removes all [senchant] effects from the map. User then gains (number of different [senchant] removed x50)G."
  },
  "quicksand": {
    "key": "quicksand",
    "name": "Quicksand",
    "jp": "クイックサンド",
    "number": 438,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Quicksand",
    "editionJp": "クイックサンド",
    "editionAbility": "Adds \"Force Stop\" [senchant] to target creature. (The next Cepter who tries to pass this creature within 2 rounds must stop here.)"
  },
  "quietude": {
    "key": "quietude",
    "name": "Quietude",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 920,
    "editionName": "Quietude",
    "editionJp": null,
    "editionAbility": "Adds \"Mute\" [senchant] to all Cepters (Spells cannot be used for one round.)"
  },
  "quintessence": {
    "key": "quintessence",
    "name": "Quintessence",
    "jp": "クインテッセンス",
    "number": 439,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Quintessence",
    "editionJp": "クインテッセンス",
    "editionAbility": "Changes a target territory with a level lower than 5 to [multi] ."
  },
  "rayoflaw": {
    "key": "rayoflaw",
    "name": "Ray of Law",
    "jp": null,
    "number": 441,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "mflash",
    "fx": "magic",
    "pattern": "board_wave",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 920,
    "editionName": "Ray of Law",
    "editionJp": null,
    "editionAbility": "Destroys all cards with a value of 100G and up in all Cepters' hands."
  },
  "rayofpurge": {
    "key": "rayofpurge",
    "name": "Ray of Purge",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "mflash",
    "fx": "magic",
    "pattern": "board_wave",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 920,
    "editionName": "Ray of Purge",
    "editionJp": null,
    "editionAbility": "Destroys all [senchant] spell cards in all Cepters' hands."
  },
  "redivision": {
    "key": "redivision",
    "name": "Redivision",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "mflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Redivision",
    "editionJp": null,
    "editionAbility": "Redistributes all Cepters' magic so that it is spread equally among them."
  },
  "reincarnation": {
    "key": "reincarnation",
    "name": "Reincarnation",
    "jp": "リンカネーション",
    "number": 443,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Reincarnation",
    "editionJp": "リンカネーション",
    "editionAbility": "User discards all cards from current hand and draws a number of cards equal to the number they discarded +1."
  },
  "release": {
    "key": "release",
    "name": "Release",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Release",
    "editionJp": null,
    "editionAbility": "Adds \"Unlock Limits\" [senchant] to user. (For 4 rounds, ignore item restrictions and land restrictions.)"
  },
  "relief": {
    "key": "relief",
    "name": "Relief",
    "jp": "リリーフ",
    "number": 445,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Relief",
    "editionJp": "リリーフ",
    "editionAbility": "Exchanges creatures in 2 of user's territories. ; Recycles to Book"
  },
  "remission": {
    "key": "remission",
    "name": "Remission",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Remission",
    "editionJp": null,
    "editionAbility": "Target gate will be marked as passed. (Cannot be used on the final gate needed to complete a lap.)"
  },
  "remoteswitch": {
    "key": "remoteswitch",
    "name": "Remote Switch",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Remote Switch",
    "editionJp": null,
    "editionAbility": "Changes the direction of all Path Switches. ; Recycles to Book. ; If no Path Switch is present, user draws a card."
  },
  "restore": {
    "key": "restore",
    "name": "Restore",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "heal",
    "pattern": "rising_aura",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 680,
    "editionName": "Restore",
    "editionJp": null,
    "editionAbility": "Removes Fatigued from target creature. ; Fully recovers target creature's HP."
  },
  "revival": {
    "key": "revival",
    "name": "Revival",
    "jp": "リバイバル",
    "number": 449,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "ps1"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Revival",
    "editionJp": "リバイバル",
    "editionAbility": "Target Cepter's book is reverted to the state it was in when the game began."
  },
  "senility": {
    "key": "senility",
    "name": "Senility",
    "jp": "シニリティ",
    "number": 455,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Senility",
    "editionJp": "シニリティ",
    "editionAbility": "Adds \"Last Breath\" [senchant] to target creature. (This creature is destroyed at the end of battle.)"
  },
  "senseofwild": {
    "key": "senseofwild",
    "name": "Sense of Wild",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Sense of Wild",
    "editionJp": null,
    "editionAbility": "User draws a card. If the drawn card is a creature, it is summoned to a random vacant land."
  },
  "shatter": {
    "key": "shatter",
    "name": "Shatter",
    "jp": "シャッター",
    "number": 456,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "crush",
    "pattern": "target_strike",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "durationMs": 680,
    "editionName": "Shatter",
    "editionJp": "シャッター",
    "editionAbility": "User selects an Item or Spell Card from target enemy Cepter's hand and destroys it."
  },
  "shininggeyser": {
    "key": "shininggeyser",
    "name": "Shining Geyser",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "magic",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 680,
    "editionName": "Shining Geyser",
    "editionJp": null,
    "editionAbility": "HP-30 to target enemy creature. ; Synthesis: [sinstant] Spells (Changes effect to \"HP-40.\")"
  },
  "sigilofdrain": {
    "key": "sigilofdrain",
    "name": "Sigil of Drain",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Sigil of Drain",
    "editionJp": null,
    "editionAbility": "Adds \"Drain Spell\" [senchant] to target creature with no Secret Art. (Grants \"Secret Art (20G): User steals 10% of target enemy Cepter's Current Magic.\")"
  },
  "sigiloffloat": {
    "key": "sigiloffloat",
    "name": "Sigil of Float",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Sigil of Float",
    "editionJp": null,
    "editionAbility": "Adds \"Move Spell\" [senchant] to target creature with no Secret Art. (Grants \"Secret Art (50G): Adds \"Dice 5\" [senchant] to target Cepter.\")"
  },
  "sigilofshrink": {
    "key": "sigilofshrink",
    "name": "Sigil of Shrink",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "senchant",
    "fx": "magic",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 680,
    "editionName": "Sigil of Shrink",
    "editionJp": null,
    "editionAbility": "Adds \"Shrink Spell\" [senchant] to target creature with no Secret Art. (Grants \"Secret Art (50G): MHP-10 to target creature.\")"
  },
  "sneakhand": {
    "key": "sneakhand",
    "name": "Sneak Hand",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Sneak Hand",
    "editionJp": null,
    "editionAbility": "Hidden ; User steals an Item Card from the hand of a target enemy Cepter with two or more Item Cards."
  },
  "solidworld": {
    "key": "solidworld",
    "name": "Solid World",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Solid World",
    "editionJp": null,
    "editionAbility": "Adds \"Land Protection\" [senchant] to the world. (For 6 rounds, lands cannot have their level lowered and their element cannot be changed by spells.)"
  },
  "spartoi": {
    "key": "spartoi",
    "name": "Spartoi",
    "jp": null,
    "number": 467,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Spartoi",
    "editionJp": null,
    "editionAbility": "Places a Skeleton on a random vacant land."
  },
  "speedpenalty": {
    "key": "speedpenalty",
    "name": "Speed Penalty",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Speed Penalty",
    "editionJp": null,
    "editionAbility": "User steals (target's lap # - user's lap # x100)G from the enemy with the highest lap number. (If user has highest lap number, no G will be taken.)"
  },
  "spiritwalk": {
    "key": "spiritwalk",
    "name": "Spirit Walk",
    "jp": "スピリットウォーク",
    "number": 468,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Spirit Walk",
    "editionJp": "スピリットウォーク",
    "editionAbility": "Adds \"Distant Movement\" [senchant] to target creature. (Creature can move to any vacant land.)"
  },
  "squeeze": {
    "key": "squeeze",
    "name": "Squeeze",
    "jp": "スクイーズ",
    "number": 469,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "ps1"
    ],
    "category": "sflash",
    "fx": "magic",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 680,
    "editionName": "Squeeze",
    "editionJp": "スクイーズ",
    "editionAbility": "User chooses a card from target Cepter's hand and destroys it. ; Target Cepter gains 150G."
  },
  "stealgem": {
    "key": "stealgem",
    "name": "Steal Gem",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Steal Gem",
    "editionJp": null,
    "editionAbility": "User steals one random element gem from target enemy Cepter. ; If there is no Gem Store, user will steal 80G from target enemy Cepter."
  },
  "stoneblast": {
    "key": "stoneblast",
    "name": "Stone Blast",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "crush",
    "pattern": "target_strike",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "durationMs": 680,
    "editionName": "Stone Blast",
    "editionJp": null,
    "editionAbility": "HP-30 to target [earth] or [air] creature."
  },
  "stormshift": {
    "key": "stormshift",
    "name": "Storm Shift",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Storm Shift",
    "editionJp": null,
    "editionAbility": "Changes target level 3 or lower [water] territory into a [air] land, or changes target level 3 or lower [air] territory into a [water] land."
  },
  "subsidence": {
    "key": "subsidence",
    "name": "Subsidence",
    "jp": "サブサイド",
    "number": 470,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Subsidence",
    "editionJp": "サブサイド",
    "editionAbility": "Lowers level of target enemy Cepter's highest level territory by 1. ; Synthesis: Subsidence (Changes target to \"all Cepters.\")."
  },
  "suddenimpact": {
    "key": "suddenimpact",
    "name": "Sudden Impact",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Sudden Impact",
    "editionJp": null,
    "editionAbility": "Hidden ; Lowers level of target level 4 territory by 1."
  },
  "temptation": {
    "key": "temptation",
    "name": "Temptation",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Temptation",
    "editionJp": null,
    "editionAbility": "Use target creature's Secret Art."
  },
  "theft": {
    "key": "theft",
    "name": "Theft",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "revolt",
      "begins",
      "2012"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Theft",
    "editionJp": null,
    "editionAbility": "User chooses a spell card from target enemy Cepter's hand and steals it."
  },
  "thrustblow": {
    "key": "thrustblow",
    "name": "Thrust Blow",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Thrust Blow",
    "editionJp": null,
    "editionAbility": "Moves target creature to adjacent vacant territory."
  },
  "thunderclap": {
    "key": "thunderclap",
    "name": "Thunderclap",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "bolt",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#fff480",
      "#e89800"
    ],
    "durationMs": 680,
    "editionName": "Thunderclap",
    "editionJp": null,
    "editionAbility": "Hidden ; HP-30 to target creature with summon conditions."
  },
  "tinyarmy": {
    "key": "tinyarmy",
    "name": "Tiny Army",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Tiny Army",
    "editionJp": null,
    "editionAbility": "Hidden ; If user has 5 or more creatures with MHP of 30 or under, those creatures receive MHP +10 and user gains 500G. ; If not, Recycles to Book."
  },
  "turntothewall": {
    "key": "turntothewall",
    "name": "Turn to the Wall",
    "jp": null,
    "number": 481,
    "editions": [
      "ps2",
      "revolt",
      "2012"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Turn to the Wall",
    "editionJp": null,
    "editionAbility": "Transforms target creature into a specific Defensive creature of the same element."
  },
  "tyranny": {
    "key": "tyranny",
    "name": "Tyranny",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "2012"
    ],
    "category": "menchant",
    "fx": "poison",
    "pattern": "hex_seal",
    "palette": [
      "#f0e0ff",
      "#a858e0",
      "#4a1c6e"
    ],
    "durationMs": 920,
    "editionName": "Tyranny",
    "editionJp": null,
    "editionAbility": "Adds \"Paralysis\" [senchant] to all creatures with MHP of 30 and under. (Creatures cannot attack or use items and their abilities do not activate.)"
  },
  "uniformity": {
    "key": "uniformity",
    "name": "Uniformity",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "2012"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Uniformity",
    "editionJp": null,
    "editionAbility": "Gives \"200 Toll\" [senchant] to target Cepter. (For 3 rounds, the toll fee for all of a Cepter's territories become 200G.)"
  },
  "vitality": {
    "key": "vitality",
    "name": "Vitality",
    "jp": "バイタリティ",
    "number": 483,
    "editions": [
      "ps2",
      "revolt",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "heal",
    "pattern": "rising_aura",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 680,
    "editionName": "Vitality",
    "editionJp": "バイタリティ",
    "editionAbility": "Adds \"Ability +20\" [senchant] to target creature. (In battle, this creature is granted ST & HP+20.) ; User draws a card."
  },
  "vortex": {
    "key": "vortex",
    "name": "Vortex",
    "jp": "ボーテックス",
    "number": 484,
    "editions": [
      "ps2",
      "revolt",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Vortex",
    "editionJp": "ボーテックス",
    "editionAbility": "Adds \"No Battle Abilities\" [senchant] to target creature. (In battle, effects and abilities besides this one do not activate.) ; User draws a card."
  },
  "wasteworld": {
    "key": "wasteworld",
    "name": "Waste World",
    "jp": null,
    "number": null,
    "editions": [
      "revolt"
    ],
    "category": "menchant",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 920,
    "editionName": "Waste World",
    "editionJp": null,
    "editionAbility": "Adds \"Raise Cost\" [senchant] to the world. (For 6 rounds, cards of rarity [raritys] require 1.5xG to use, cards of rarity [rarityr] and [raritye] require 2x G to use.)"
  },
  "watershift": {
    "key": "watershift",
    "name": "Water Shift",
    "jp": null,
    "number": null,
    "editions": [
      "revolt",
      "begins"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680,
    "editionName": "Water Shift",
    "editionJp": null,
    "editionAbility": "Changes target territory belonging to user into a [water] land."
  },
  "windofhope": {
    "key": "windofhope",
    "name": "Wind of Hope",
    "jp": "ホープ",
    "number": 489,
    "editions": [
      "ps2",
      "saga",
      "revolt",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Wind of Hope",
    "editionJp": "ホープ",
    "editionAbility": "User draws 2 cards from their book."
  }
};

  function keyOf(cardOrName) {
    const raw = typeof cardOrName === 'string' ? cardOrName : (cardOrName && cardOrName.name) || '';
    return String(raw).replace(/α/g, 'alpha').replace(/β/g, 'beta').replace(/γ/g, 'gamma').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function resolveBattleChoreography(creatureCard, itemCard, opts) {
    const cScript = CREATURE_SCRIPTS[keyOf(creatureCard)] || null;
    const iScript = itemCard ? (ITEM_SCRIPTS[keyOf(itemCard)] || null) : null;
    const isScroll = (opts && opts.scroll) || (iScript && iScript.category === 'scroll');
    const isFatal = Boolean(opts && opts.fatal);
    const motionName = isFatal ? 'spectral_grasp'
      : (iScript && iScript.overrideMotion) ? iScript.overrideMotion
      : isScroll ? 'cast_pillar'
      : (cScript ? cScript.motion : 'lunge_slash');
    const motion = MOTION_PRESETS[motionName] || MOTION_PRESETS.lunge_slash;
    const vt = EDITION_PROFILE.visualTheme;
    return {
      edition: EDITION_PROFILE.id,
      visualTheme: vt,
      creature: cScript,
      item: iScript,
      motionName,
      motion,
      fx: isFatal ? 'death' : (iScript && iScript.overrideFx) ? iScript.overrideFx : isScroll ? 'magic' : (cScript ? cScript.fx : 'slash'),
      secondaryFx: isFatal ? 'poison' : (iScript && iScript.overrideSecondaryFx) ? iScript.overrideSecondaryFx : (cScript ? cScript.secondaryFx : null),
      palette: (iScript && iScript.overridePalette) ? iScript.overridePalette : (cScript ? cScript.palette : ['#ffffff', '#ffe4a8', '#c88c38']),
      prop: isFatal ? 'spectral_hand' : (iScript && iScript.overrideProp !== null) ? iScript.overrideProp : isScroll ? 'scroll' : (cScript ? cScript.prop : 'sword'),
      propStyle: isFatal ? 'cast' : (iScript && iScript.overridePropStyle) ? iScript.overridePropStyle : isScroll ? 'cast' : (cScript ? cScript.propStyle : 'swing'),
      projectile: cScript ? cScript.projectile : null,
      ending: isFatal ? 'void' : (iScript && iScript.overrideEnding) ? iScript.overrideEnding : (cScript ? cScript.ending : 'halves'),
      hitRhythmMs: (iScript && iScript.overrideMotion) ? [0] : (cScript ? cScript.hitRhythmMs : [0]),
      hitStopMs: Math.round(motion.hitStopMs * vt.hitStopScale),
      camera: {
        ...motion.camera,
        zoom: Number((1 + (motion.camera.zoom - 1) * vt.cameraZoomScale).toFixed(3))
      },
      equipWave: iScript ? iScript.equipWave : null,
      triggers: [...(cScript ? cScript.triggers || [] : []), ...(iScript ? iScript.triggers || [] : [])]
    };
  }

  const api = {
    version: '2.0.0',
    EDITION_PROFILE,
    MOTION_PRESETS,
    CREATURE_SCRIPTS,
    ITEM_SCRIPTS,
    SPELL_SCRIPTS,
    keyOf,
    resolveBattleChoreography
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.CepterBattleScript_REVOLT = api;
    root.CepterEditionBattleScripts = root.CepterEditionBattleScripts || {};
    root.CepterEditionBattleScripts['revolt'] = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
