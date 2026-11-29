// 컬드셉트 세컨드 익스팬션 (PlayStation 2, 2002) — Dedicated Card Battle Motion & Visual Choreography Script
// Cards: 492 (Creatures: 231, Items: 103, Spells: 158, Missing: 0)
// Visual Theme: ps2_cinematic_classic | HUD: dual_segment_hp_st
(function (root) {
  'use strict';

  const EDITION_PROFILE = {
  "id": "ps2",
  "title": "컬드셉트 세컨드 익스팬션 (PlayStation 2, 2002)",
  "year": 2002,
  "platform": "PlayStation 2",
  "visualTheme": {
    "paletteMode": "ps2_cinematic_classic",
    "cardIdleAngleDeg": 5,
    "entryStyle": "rotateY_3d_flip",
    "vsPlateStyle": "rotateX_3d_plate",
    "hitStopScale": 1.05,
    "cameraZoomScale": 1.08,
    "finisherSlowMo": {
      "enabled": true,
      "factor": 0.35,
      "durationMs": 420
    },
    "hudStyle": "dual_segment_hp_st",
    "backdropTint": "none",
    "signatureFx": [
      "3d_jaws_chomp",
      "3d_weapon_prop",
      "horizontal_fire_stream",
      "stat_scanline_wave",
      "3d_tumble_defeat"
    ]
  },
  "editionMechanics": [
    "완전판 492장(크리처 231 · 아이템 103 · 주문 158) 풀 커버",
    "ep02 실측 9단계 타임라인(3D Y축 뒤집기 입장 → Battle VS 3D 펼침 → 능력치 변화 가로 파동 → 3D 턱/철퇴/도끼/화염구 → 3D 회전 낙하/축소 후퇴 → Result 펼침)",
    "원작 초월 실시간 전술 예측 HUD + 킬캠 슬로모션 통합"
  ],
  "counts": {
    "creatures": 231,
    "items": 103,
    "spells": 158,
    "total": 492,
    "rawCount": 492,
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
  "ambermosquito": {
    "key": "ambermosquito",
    "name": "Amber Mosquito",
    "jp": "アンバーモス",
    "number": 1,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 40,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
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
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      }
    ],
    "editionName": "Amber Mosquito",
    "editionJp": "アンバーモス",
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "Item Limit: noscroll In Battle: Transforms into Tyrannosaurus or Giant Rat."
  },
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
    "editionAbility": "Territory (50G): Removes Enchantment effects from target creature (territory). / Immune to Destroy Item and Steal Item effects."
  },
  "astralqueen": {
    "key": "astralqueen",
    "name": "Astral Queen",
    "jp": null,
    "number": 3,
    "editions": [
      "ps2"
    ],
    "element": "neutral",
    "st": 30,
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Astral Queen",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Territory (60G): Adds Camouflage to all creatures. / In Battle: HP+ (number of neutral creatures in play x5)."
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
    "editionAbility": "Support / Attack Bonus: Steals (damage dealt x2G) magic from opponent."
  },
  "basaltidol": {
    "key": "basaltidol",
    "name": "Basalt Idol",
    "jp": "バサルトアイドル",
    "number": 6,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Basalt Idol",
    "editionJp": "バサルトアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: All creatures cannot use abilities that trigger at Battle End or Upon Defeat."
  },
  "battlegearalpha": {
    "key": "battlegearalpha",
    "name": "Battle Gear α",
    "jp": "バトルギアα",
    "number": 7,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 40,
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
    "editionName": "Battle Gear α",
    "editionJp": "バトルギアα",
    "editionSt": 40,
    "editionHp": 20,
    "editionAbility": "Item Limit: noscroll Support / Transforms into Bundlegear if Battle Gear β is used as Support. / Cannot be targeted by spells or territory abilities."
  },
  "battlegearbeta": {
    "key": "battlegearbeta",
    "name": "Battle Gear β",
    "jp": "バトルギアβ",
    "number": 8,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 40,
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
    "editionName": "Battle Gear β",
    "editionJp": "バトルギアβ",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Item Limit: noscroll Support / Transforms into Bundlegear if Battle Gear α is used as Support. / Neutralizes: Scroll attacks."
  },
  "berserker": {
    "key": "berserker",
    "name": "Berserker",
    "jp": "バーサーカー",
    "number": 9,
    "editions": [
      "ps2",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 50,
    "motion": "overhead_cleave",
    "prop": "axe",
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
        "type": "inflict_confusion",
        "callout": "혼란",
        "fx": "poison"
      }
    ],
    "editionName": "Berserker",
    "editionJp": "バーサーカー",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Attack Bonus: Confusion (to itself)"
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
    "editionAbility": "Boost: HP+20 to neutral creatures."
  },
  "brassidol": {
    "key": "brassidol",
    "name": "Brass Idol",
    "jp": "ブラスアイドル",
    "number": 11,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Brass Idol",
    "editionJp": "ブラスアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: All Cepters draw two cards when drawing instead of one."
  },
  "cleric": {
    "key": "cleric",
    "name": "Cleric",
    "jp": "クレリック",
    "number": 13,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 10,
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
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Cleric",
    "editionJp": "クレリック",
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Support / Instant Death: 80% against neutral creatures."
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
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noarmor Territory (30G): Target Cepter can choose movement direction next turn."
  },
  "colossus": {
    "key": "colossus",
    "name": "Colossus",
    "jp": null,
    "number": 15,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012"
    ],
    "element": "neutral",
    "st": 70,
    "hp": 70,
    "motion": "quake_stomp",
    "prop": "fist",
    "propStyle": "thrust",
    "fx": "crush",
    "secondaryFx": "bolt",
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
      "zoom": 1.18,
      "tiltDeg": 3.4,
      "shakePx": 16,
      "shakeMs": 480,
      "chromaticPx": 3.5
    },
    "triggers": [],
    "editionName": "Colossus",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 70,
    "editionAbility": "Item Limit: noweapon noarmor notool noscroll Does not receive lap recovery. / Cannot be targeted by senchant spells or senchant territory abilities."
  },
  "crayidol": {
    "key": "crayidol",
    "name": "Cray Idol",
    "jp": null,
    "number": 16,
    "editions": [
      "ps2"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Cray Idol",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: Damage to all creatures from spells and territory abilities is reduced by 10."
  },
  "cyclops": {
    "key": "cyclops",
    "name": "Cyclops",
    "jp": "サイクロプス",
    "number": 17,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 50,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "club",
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
        "type": "last_strike",
        "callout": "후공",
        "fx": "ash"
      }
    ],
    "editionName": "Cyclops",
    "editionJp": "サイクロプス",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Attacks Last"
  },
  "dancingdoll": {
    "key": "dancingdoll",
    "name": "Dancing Doll",
    "jp": null,
    "number": 18,
    "editions": [
      "ps2",
      "saga",
      "2012"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 20,
    "motion": "slap_charm",
    "prop": "hand",
    "propStyle": "swing",
    "fx": "magic",
    "secondaryFx": null,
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
      "zoom": 1.06,
      "tiltDeg": 1.4,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [],
    "editionName": "Dancing Doll",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Territory (70G): Lowers the value of all symbols by 20%."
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
    "editionAbility": "Item Limit: noweapon noarmor Reflects: All attacks (except scroll attacks)"
  },
  "doppelganger": {
    "key": "doppelganger",
    "name": "Doppelganger",
    "jp": "ドッペルゲンガー",
    "number": 20,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Doppelganger",
    "editionJp": "ドッペルゲンガー",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "In Battle: Transforms into same creature as opponent."
  },
  "ebonyidol": {
    "key": "ebonyidol",
    "name": "Ebony Idol",
    "jp": "エボニーアイドル",
    "number": 21,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Ebony Idol",
    "editionJp": "エボニーアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: All creatures cannot use territory abilities."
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
    "editionAbility": null
  },
  "giantrat": {
    "key": "giantrat",
    "name": "Giant Rat",
    "jp": "G・ラット",
    "number": 23,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 10,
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
    "editionName": "Giant Rat",
    "editionJp": "G・ラット",
    "editionSt": 20,
    "editionHp": 10,
    "editionAbility": "Item Limit: noscroll Attacks First"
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
    "editionAbility": null
  },
  "goldidol": {
    "key": "goldidol",
    "name": "Gold Idol",
    "jp": "ゴールドアイドル",
    "number": 25,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Gold Idol",
    "editionJp": "ゴールドアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: Requirements for summoning creatures other than magic cost are ignored."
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
    "editionAbility": "Item Limit: noweapon Defensive / Territory (0G): Gives its user 300G, then is destroyed"
  },
  "graniteidol": {
    "key": "graniteidol",
    "name": "Granite Idol",
    "jp": "グラニットアイドル",
    "number": 27,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Granite Idol",
    "editionJp": "グラニットアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: All Cepters cannot be targeted by sflash spells or sflash territory abilities (except those that dispel senchant effects)."
  },
  "hornedchameleon": {
    "key": "hornedchameleon",
    "name": "Horned Chameleon",
    "jp": "ホーンカメレオン",
    "number": 28,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "ps1"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 30,
    "motion": "whip_lash",
    "prop": "tentacle",
    "propStyle": "swing",
    "fx": "poison",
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
    "editionName": "Horned Chameleon",
    "editionJp": "ホーンカメレオン",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Item Limit: noscroll Receives land effect from lands of any element."
  },
  "ironidol": {
    "key": "ironidol",
    "name": "Iron Idol",
    "jp": "アイアンアイドル",
    "number": 29,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Iron Idol",
    "editionJp": "アイアンアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global ability: Die yields only 4-6 when rolled normally."
  },
  "ivoryidol": {
    "key": "ivoryidol",
    "name": "Ivory Idol",
    "jp": "アイボリーアイドル",
    "number": 30,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Ivory Idol",
    "editionJp": "アイボリーアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: Cards of rarity raritys require 1.5x magic to use. Cards of rarity rarityr and raritye require double."
  },
  "jadeidol": {
    "key": "jadeidol",
    "name": "Jade Idol",
    "jp": null,
    "number": 31,
    "editions": [
      "ps2",
      "saga",
      "2012"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Jade Idol",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: All territories are prevented from undergoing land transformation via spells or territory abilities and are immune to effects that lower land levels."
  },
  "leoknight": {
    "key": "leoknight",
    "name": "Leoknight",
    "jp": "レオナイト",
    "number": 32,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 40,
    "motion": "leap_dive",
    "prop": "sword",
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Leoknight",
    "editionJp": "レオナイト",
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "Item Limit: noscroll In Battle: ST=(number of territories opponent owns x10). HP=(number of territories user owns x10)."
  },
  "littlegray": {
    "key": "littlegray",
    "name": "Little Gray",
    "jp": "リトルグレイ",
    "number": 33,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 10,
    "hp": 20,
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
    "weight": "light",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": -1.8,
      "shakePx": 8,
      "shakeMs": 300,
      "chromaticPx": 3.5
    },
    "triggers": [],
    "editionName": "Little Gray",
    "editionJp": "リトルグレイ",
    "editionSt": 10,
    "editionHp": 20,
    "editionAbility": "Attack Bonus: Moves opposing creature to random vacant land."
  },
  "livingshield": {
    "key": "livingshield",
    "name": "Living Shield",
    "jp": "リビングシールド",
    "number": 34,
    "editions": [
      "ps2",
      "saga",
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
    "triggers": [],
    "editionName": "Living Shield",
    "editionJp": "リビングシールド",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Item Limit: noweapon noarmor noscroll Item Creature"
  },
  "livingspear": {
    "key": "livingspear",
    "name": "Living Spear",
    "jp": "リビングスピア",
    "number": 35,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 20,
    "motion": "thrust_pierce",
    "prop": "spear",
    "propStyle": "thrust",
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
      "zoom": 1.08,
      "tiltDeg": 1.2,
      "shakePx": 7,
      "shakeMs": 240,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Living Spear",
    "editionJp": "リビングスピア",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noarmor noscroll Item Creature"
  },
  "livingsword": {
    "key": "livingsword",
    "name": "Living Sword",
    "jp": "リビングソード",
    "number": 36,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 30,
    "hp": 1,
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
    "editionName": "Living Sword",
    "editionJp": "リビングソード",
    "editionSt": 30,
    "editionHp": 1,
    "editionAbility": "Item Limit: noweapon noarmor noscroll Item Creature"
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
  "marbleidol": {
    "key": "marbleidol",
    "name": "Marble Idol",
    "jp": "マーブルアイドル",
    "number": 38,
    "editions": [
      "ps2",
      "saga",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Marble Idol",
    "editionJp": "マーブルアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: Creatures of the same type as those already in play cannot be summoned."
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
    "editionAbility": "Critical Hit: water earth / Neutralizes: fire air"
  },
  "mysticegg": {
    "key": "mysticegg",
    "name": "Mystic Egg",
    "jp": "ミスティエッグ",
    "number": 40,
    "editions": [
      "ps2",
      "dc",
      "saturn",
      "ps1"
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
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      }
    ],
    "editionName": "Mystic Egg",
    "editionJp": "ミスティエッグ",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "In Battle: Transforms into a different creature based on the item used."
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
    "editionAbility": "Attacks First / Scroll Critical Hit"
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
    "editionAbility": "Instant Death: 60% vs. creatures with MHP of 30 and under."
  },
  "sanctumguard": {
    "key": "sanctumguard",
    "name": "Sanctum Guard",
    "jp": "サンクタムガード",
    "number": 43,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 40,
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
      }
    ],
    "editionName": "Sanctum Guard",
    "editionJp": "サンクタムガード",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Attacks First / Upon Victory: User gains 5 symbols of same element as battle territory."
  },
  "silveridol": {
    "key": "silveridol",
    "name": "Silver Idol",
    "jp": "シルバーアイドル",
    "number": 44,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Silver Idol",
    "editionJp": "シルバーアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Global Ability: In battle, all defending creatures gain Attacks First ability."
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
    "editionAbility": "Item Limit: noscroll Regenerates."
  },
  "squonk": {
    "key": "squonk",
    "name": "Squonk",
    "jp": "スクォンク",
    "number": 46,
    "editions": [
      "ps2",
      "2012",
      "dc"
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
        "phase": "battle_end",
        "type": "return_hand",
        "callout": "손패 복귀",
        "fx": "gale"
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Squonk",
    "editionJp": "スクォンク",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Support / Upon Victory: Returns to user's hand."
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
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Does not receive lap recovery."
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
    "editionAbility": "Item Limit: noscroll Claims 1/2 the standard toll value."
  },
  "tetramorph": {
    "key": "tetramorph",
    "name": "Tetramorph",
    "jp": "テトラモルフ",
    "number": 49,
    "editions": [
      "ps2",
      "dc"
    ],
    "element": "neutral",
    "st": 30,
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
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Tetramorph",
    "editionJp": "テトラモルフ",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Defensive / Boost: HP-20 to invading creatures. / Territory (50G): Deals 20 damage to target enemy creature whose element differs from its territory."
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
    "editionAbility": "Item Limit: noweapon noarmor noscroll Penetrates / Support"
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
    "editionAbility": "Item Limit: noarmor noscroll"
  },
  "werewolf": {
    "key": "werewolf",
    "name": "Werewolf",
    "jp": "ワーウルフ",
    "number": 53,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 30,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Werewolf",
    "editionJp": "ワーウルフ",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Attack Bonus: Transform opposing creature into Wolf (60%)"
  },
  "wolf": {
    "key": "wolf",
    "name": "Wolf",
    "jp": "ウルフ",
    "number": 54,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 40,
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
    "triggers": [],
    "editionName": "Wolf",
    "editionJp": "ウルフ",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Item Limit: noscroll"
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
    "editionAbility": "Item Limit: noweapon noarmor Defensive / Neutralizes: fire water earth air"
  },
  "wraith": {
    "key": "wraith",
    "name": "Wraith",
    "jp": "レイス",
    "number": 56,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 10,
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
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "battle_end",
        "type": "self_destruct",
        "callout": "자폭/소멸",
        "fx": "ember"
      }
    ],
    "editionName": "Wraith",
    "editionJp": "レイス",
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Item Limit: noarmor Instant Death: 50% / Battle End: Is destroyed."
  },
  "zombie": {
    "key": "zombie",
    "name": "Zombie",
    "jp": "ゾンビ",
    "number": 57,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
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
    "triggers": [],
    "editionName": "Zombie",
    "editionJp": "ゾンビ",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "Item Limit: noscroll Battle End: HP-20"
  },
  "bundlegear": {
    "key": "bundlegear",
    "name": "Bundlegear",
    "jp": "バンドルギア",
    "number": 12,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 60,
    "hp": 70,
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
    "editionName": "Bundlegear",
    "editionJp": "バンドルギア",
    "editionSt": 60,
    "editionHp": 70,
    "editionAbility": "Item Limit: noscroll Neutralizes: Scroll attacks. / Cannot be targeted by spells or territory abilities."
  },
  "ares": {
    "key": "ares",
    "name": "Ares",
    "jp": "アレス",
    "number": 58,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 50,
    "hp": 60,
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
    "triggers": [],
    "editionName": "Ares",
    "editionJp": "アレス",
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "Land Limit: nowater Boost: ST+20 to invading creatures."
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
    "editionName": "Ba=Al",
    "editionJp": "バ=アル",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Attacks First / Battle End: Destroys a random card from user's hand."
  },
  "bard": {
    "key": "bard",
    "name": "Bard",
    "jp": "バード",
    "number": 60,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 30,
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
        "phase": "battle_end",
        "type": "self_destruct",
        "callout": "자폭/소멸",
        "fx": "ember"
      }
    ],
    "editionName": "Bard",
    "editionJp": "バード",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Battle End: Moves to a random vacant land when the opposing creature could not be destroyed."
  },
  "barrowwight": {
    "key": "barrowwight",
    "name": "Barrow Wight",
    "jp": "バロウワイト",
    "number": 61,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 20,
    "hp": 30,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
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
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [
      {
        "phase": "on_hit",
        "type": "inflict_sleep",
        "callout": "수면",
        "fx": "magic"
      }
    ],
    "editionName": "Barrow Wight",
    "editionJp": "バロウワイト",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Attack Bonus: Sleep"
  },
  "boggart": {
    "key": "boggart",
    "name": "Boggart",
    "jp": null,
    "number": 62,
    "editions": [
      "ps2",
      "saga",
      "2012"
    ],
    "element": "fire",
    "st": 10,
    "hp": 30,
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
        "phase": "battle_end",
        "type": "return_hand",
        "callout": "손패 복귀",
        "fx": "gale"
      }
    ],
    "editionName": "Boggart",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Item Limit: noarmor Claims double the standard toll value. Returns to user's hand if destroyed by spell or territory ability."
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
    "editionAbility": "Land Limit: nowater Cannot be targeted by spells or territory abilities. / Neutralizes: Attacks from creatures with ST of 40 and up."
  },
  "catoblepas": {
    "key": "catoblepas",
    "name": "Catoblepas",
    "jp": "カトブレパス",
    "number": 64,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 20,
    "hp": 50,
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
    "weight": "light",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": -1.8,
      "shakePx": 8,
      "shakeMs": 300,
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
    "editionName": "Catoblepas",
    "editionJp": "カトブレパス",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "In Battle: When not using an item, ST=(opposing creature's ST)"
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
    "editionAbility": "Item Limit: noscroll Attacks First / ST+10 each time user receives a lap bonus (up to a maximum of 80)."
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
    "editionAbility": "Item Limit: noweapon Territory (80G): Summons Ba-al to vacant land of user's choice, then is destroyed. / Scroll Critical Hit"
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
    "editionAbility": "Territory (70G): Adds Land Protection to target territory."
  },
  "domovoi": {
    "key": "domovoi",
    "name": "Domovoi",
    "jp": null,
    "number": 68,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012"
    ],
    "element": "fire",
    "st": 20,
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
    "triggers": [],
    "editionName": "Domovoi",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Territory (30G): Adds Phantasm to target territory."
  },
  "dragon": {
    "key": "dragon",
    "name": "Dragon",
    "jp": "ドラゴン",
    "number": 69,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 40,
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
    "editionName": "Dragon",
    "editionJp": "ドラゴン",
    "editionSt": 40,
    "editionHp": 60,
    "editionAbility": "Land Limit: nowater Item Limit: noarmor In Battle: ST+20, HP-20 when invading."
  },
  "dragonfly": {
    "key": "dragonfly",
    "name": "Dragonfly",
    "jp": "ドラゴンフライ",
    "number": 70,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 30,
    "hp": 20,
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
    "editionName": "Dragonfly",
    "editionJp": "ドラゴンフライ",
    "editionSt": 30,
    "editionHp": 20,
    "editionAbility": "Item Limit: noscroll Attacks First"
  },
  "efreet": {
    "key": "efreet",
    "name": "Efreet",
    "jp": "イフリート",
    "number": 71,
    "editions": [
      "ps2",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 40,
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
        "phase": "pre_strike",
        "type": "last_strike",
        "callout": "후공",
        "fx": "ash"
      },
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
    "editionName": "Efreet",
    "editionJp": "イフリート",
    "editionSt": 40,
    "editionHp": 60,
    "editionAbility": "Land Limit: nowater Attacks Last / Scroll Critical Hit / Battle End: User loses (damage received x1G) magic (excludes scroll attacks)."
  },
  "executor": {
    "key": "executor",
    "name": "Executor",
    "jp": "エグゼクター",
    "number": 72,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 70,
    "hp": 20,
    "motion": "lunge_slash",
    "prop": "greatsword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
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
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Executor",
    "editionJp": "エグゼクター",
    "editionSt": 70,
    "editionHp": 20,
    "editionAbility": "Item Limit: noweapon"
  },
  "fanatic": {
    "key": "fanatic",
    "name": "Fanatic",
    "jp": "ファナティック",
    "number": 73,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 20,
    "hp": 20,
    "motion": "thrust_pierce",
    "prop": "dagger",
    "propStyle": "thrust",
    "fx": "slash",
    "secondaryFx": "death",
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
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
    "editionName": "Fanatic",
    "editionJp": "ファナティック",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Territory (60): Decreases its own HP by 20, and does 20 damage to the target creature."
  },
  "firegiant": {
    "key": "firegiant",
    "name": "Fire Giant",
    "jp": "F・ジャイアント",
    "number": 74,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 50,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "fist",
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Fire Giant",
    "editionJp": "F・ジャイアント",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Critical Hit: water"
  },
  "flamelord": {
    "key": "flamelord",
    "name": "Flame Lord",
    "jp": "フレイムロード",
    "number": 75,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 70,
    "hp": 70,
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Flame Lord",
    "editionJp": "フレイムロード",
    "editionSt": 70,
    "editionHp": 70,
    "editionAbility": "Land Limit: nowater Boost: HP+10 to fire creatures. / Battle End: User loses 100G magic."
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
    "editionAbility": "Item Limit: noarmor Neutralizes: 1/2 of damage received (excludes scroll attacks)."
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
    "editionAbility": "Item Limit: noarmor notool noscroll Critical Hit: fire water earth air"
  },
  "golem": {
    "key": "golem",
    "name": "Golem",
    "jp": "ゴーレム",
    "number": 78,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 40,
    "hp": 50,
    "motion": "heavy_smash",
    "prop": "fist",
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
    "editionName": "Golem",
    "editionJp": "ゴーレム",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Battle End: Base ST & Base HP-10"
  },
  "heatimp": {
    "key": "heatimp",
    "name": "Heat Imp",
    "jp": "ヒートインプ",
    "number": 79,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 20,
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
    "triggers": [],
    "editionName": "Heat Imp",
    "editionJp": "ヒートインプ",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Territory (50G): Reduces target Cepter's most numerous symbol by 40%, then is destroyed."
  },
  "hellhound": {
    "key": "hellhound",
    "name": "Hell Hound",
    "jp": "ヘルハウンド",
    "number": 80,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 50,
    "hp": 40,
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
    "editionName": "Hell Hound",
    "editionJp": "ヘルハウンド",
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Deals only 1/2 damage to water creatures."
  },
  "kobold": {
    "key": "kobold",
    "name": "Kobold",
    "jp": "コボルド",
    "number": 81,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 20,
    "hp": 30,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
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
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Kobold",
    "editionJp": "コボルド",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": null
  },
  "larvae": {
    "key": "larvae",
    "name": "Larvae",
    "jp": "ラルバ",
    "number": 82,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 30,
    "hp": 50,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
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
      65
    ],
    "hitCount": 2,
    "weight": "medium",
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
    "editionName": "Larvae",
    "editionJp": "ラルバ",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "In Battle: ST+20, HP+20 if user holds 3 more cards than the opposing Cepter"
  },
  "lavaworm": {
    "key": "lavaworm",
    "name": "Lava Worm",
    "jp": null,
    "number": 83,
    "editions": [
      "ps2"
    ],
    "element": "fire",
    "st": 40,
    "hp": 50,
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
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Lava Worm",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Item Limit: noarmor Penetrates: water"
  },
  "manes": {
    "key": "manes",
    "name": "Manes",
    "jp": "マーネス",
    "number": 84,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "fire",
    "st": 30,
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Manes",
    "editionJp": "マーネス",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Land Limit: nowater In Battle: HP+20 if battle territory has senchant upon it."
  },
  "manticore": {
    "key": "manticore",
    "name": "Manticore",
    "jp": "マンティコア",
    "number": 85,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 40,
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Manticore",
    "editionJp": "マンティコア",
    "editionSt": 0,
    "editionHp": 50,
    "editionAbility": "In Battle: ST & HP= (number of cards in user's hand x10)."
  },
  "mephistopheles": {
    "key": "mephistopheles",
    "name": "Mephistopheles",
    "jp": "メフィストフェレス",
    "number": 86,
    "editions": [
      "ps2",
      "dc"
    ],
    "element": "fire",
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
    "triggers": [],
    "editionName": "Mephistopheles",
    "editionJp": "メフィストフェレス",
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Attacking Cepter loses 200G if destroyed by spell or territory ability."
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
    "editionAbility": null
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
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Stops all passing Cepters other than user when placed on a fire land."
  },
  "peri": {
    "key": "peri",
    "name": "Peri",
    "jp": null,
    "number": 89,
    "editions": [
      "ps2",
      "saga",
      "2012"
    ],
    "element": "fire",
    "st": 30,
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Peri",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Cannot be targeted by spells or territory abilities. / In Battle: ST & HP+20 when user's book has 3 fewer remaining cards than opponent's book."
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
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Item Limit: noscroll Upon Defeat: Returns to user's hand."
  },
  "pillarofflame": {
    "key": "pillarofflame",
    "name": "Pillar of Flame",
    "jp": "ピラーフレイム",
    "number": 91,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Pillar of Flame",
    "editionJp": "ピラーフレイム",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Land Limit: nowater Item Limit: noarmor noscroll Defensive"
  },
  "pyrallis": {
    "key": "pyrallis",
    "name": "Pyrallis",
    "jp": "ピラリス",
    "number": 92,
    "editions": [
      "ps2",
      "dc"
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
    "editionName": "Pyrallis",
    "editionJp": "ピラリス",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Land Limit: nowater Item Limit: noscroll In Battle: ST+(# of user's fire territories x10). If user has water territory, HP-20."
  },
  "pyrodrake": {
    "key": "pyrodrake",
    "name": "Pyro Drake",
    "jp": "パイロドレイク",
    "number": 93,
    "editions": [
      "ps2",
      "dc"
    ],
    "element": "fire",
    "st": 30,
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
    "editionName": "Pyro Drake",
    "editionJp": "パイロドレイク",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Land Limit: nowater Item Limit: noarmor In Battle: ST+20, HP+20 if an item is not used."
  },
  "salamander": {
    "key": "salamander",
    "name": "Salamander",
    "jp": "サラマンダー",
    "number": 94,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 40,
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
        "phase": "on_hit",
        "type": "drain_hp",
        "callout": "흡수",
        "fx": "heal"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Salamander",
    "editionJp": "サラマンダー",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Land Limit: nowater Item Limit: noarmor HP increases for every point of damage received from fire creatures (excludes scroll attacks)."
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
    "editionAbility": "Support / Territory (30G): Clears all Cepters of Enchantments."
  },
  "sonascetic": {
    "key": "sonascetic",
    "name": "Son Ascetic",
    "jp": "ソン=ギョウジャ",
    "number": 96,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 0,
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
    "editionName": "Son Ascetic",
    "editionJp": "ソン=ギョウジャ",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Support (Uses abilities of the supporting creature)"
  },
  "sorcerer": {
    "key": "sorcerer",
    "name": "Sorcerer",
    "jp": "ソーサラー",
    "number": 97,
    "editions": [
      "ps2",
      "saga",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 0,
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
    "editionName": "Sorcerer",
    "editionJp": "ソーサラー",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Item Limit: noweapon Scroll Critical Hit / In Battle: Performs a scroll attack of ST=20 if not equipped with an item."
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
    "editionHp": 30,
    "editionAbility": "Item Limit: noscroll Upon Defeat: HP-30 to opponent's base HP."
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
    "editionAbility": "Attacks First / Support / Upon Victory: ST+10 (up to a maximum of 80)."
  },
  "willothewisp": {
    "key": "willothewisp",
    "name": "Will o' the Wisp",
    "jp": "ウィルオーウィスプ",
    "number": 100,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 10,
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
        "type": "last_strike",
        "callout": "후공",
        "fx": "ash"
      },
      {
        "phase": "on_hit",
        "type": "steal_gold",
        "callout": "마력 강탈",
        "fx": "gold"
      }
    ],
    "editionName": "Will o' the Wisp",
    "editionJp": "ウィルオーウィスプ",
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "Item Limit: noweapon Attacks Last / Attack Bonus: Steals (own remaining base HP x2G) magic from opponent Cepter."
  },
  "algasphere": {
    "key": "algasphere",
    "name": "Alga Sphere",
    "jp": "アルガスフィア",
    "number": 101,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
    ],
    "element": "water",
    "st": 10,
    "hp": 40,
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
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Alga Sphere",
    "editionJp": "アルガスフィア",
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Territory Ability (30G): MHP+10 (up to a maximum of 80)."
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
    "editionAbility": "Attack Bonus: Steals (user's lap number x20G) magic from opponent Cepter if not equipped with an item."
  },
  "anubias": {
    "key": "anubias",
    "name": "Anubias",
    "jp": "アヌビアス",
    "number": 103,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 30,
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Anubias",
    "editionJp": "アヌビアス",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Land Limit: nofire In Battle: HP= (number of creatures destroyed thus far x5)."
  },
  "banshee": {
    "key": "banshee",
    "name": "Banshee",
    "jp": "バンシー",
    "number": 104,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "water",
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
    "triggers": [],
    "editionName": "Banshee",
    "editionJp": "バンシー",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Item Limit: noweapon Territory (60G): Deals (25% of MHP) damage to all creatures."
  },
  "behemoth": {
    "key": "behemoth",
    "name": "Behemoth",
    "jp": "ベヒーモス",
    "number": 105,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "ps1"
    ],
    "element": "water",
    "st": 60,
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
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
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
    "editionName": "Behemoth",
    "editionJp": "ベヒーモス",
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Land Limit: nofire Item Limit: noarmor noscroll Attacks Last / Battle End: Destroys a single card at random from user's hand."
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
    "editionAbility": "Item Limit: noscroll Support / Battle Start: MHP+ (supporting creature's MHP). (Up to a maximum of 80)."
  },
  "bookworm": {
    "key": "bookworm",
    "name": "Book Worm",
    "jp": "ブックワーム",
    "number": 107,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "water",
    "st": 10,
    "hp": 20,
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
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Book Worm",
    "editionJp": "ブックワーム",
    "editionSt": 10,
    "editionHp": 20,
    "editionAbility": "Item Limit: noscroll Territory (40G): User chooses a card from target enemy Cepter's hand and destroys it."
  },
  "bunyip": {
    "key": "bunyip",
    "name": "Bunyip",
    "jp": "バンニップ",
    "number": 108,
    "editions": [
      "ps2",
      "saga",
      "dc"
    ],
    "element": "water",
    "st": 50,
    "hp": 40,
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
    "triggers": [
      {
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      },
      {
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Bunyip",
    "editionJp": "バンニップ",
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Item Limit: noarmor Neutralizes: Penetrates"
  },
  "charon": {
    "key": "charon",
    "name": "Charon",
    "jp": "カロン",
    "number": 109,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
    ],
    "element": "water",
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
    "editionName": "Charon",
    "editionJp": "カロン",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Item Limit: noarmor Neutralizes: All non-scroll attacks. / User pays (amount of neutralized damage x2G) magic."
  },
  "dagon": {
    "key": "dagon",
    "name": "Dagon",
    "jp": "ダゴン",
    "number": 110,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 60,
    "hp": 80,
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
      "impact": "critical"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "colossal",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.4,
      "shakePx": 10,
      "shakeMs": 320,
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
    "editionName": "Dagon",
    "editionJp": "ダゴン",
    "editionSt": 60,
    "editionHp": 80,
    "editionAbility": "Land Limit: nofire Boost: HP+10 to water creatures. / Battle End: User loses 100G magic."
  },
  "drool": {
    "key": "drool",
    "name": "Drool",
    "jp": "ドルール",
    "number": 111,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
    ],
    "element": "water",
    "st": 0,
    "hp": 40,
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
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Drool",
    "editionJp": "ドルール",
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "Item Limit: noweapon noscroll Penetrates / In Battle: ST= (number of user's water territories x10)."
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
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Territory (40G): User draws a card. / Upon Defeat: User draws a card."
  },
  "fungonoid": {
    "key": "fungonoid",
    "name": "Fungonoid",
    "jp": "ファンゴノイド",
    "number": 113,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "water",
    "st": 30,
    "hp": 40,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Fungonoid",
    "editionJp": "ファンゴノイド",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Item Limit: noscroll Battle End: MHP+10 (up to a maximum of 80)."
  },
  "giantamoeba": {
    "key": "giantamoeba",
    "name": "Giant Amoeba",
    "jp": "G・アメーバ",
    "number": 114,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 30,
    "hp": 30,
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
    "editionName": "Giant Amoeba",
    "editionJp": "G・アメーバ",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Item Limit: noarmor noscroll Neutralizes: fire earth"
  },
  "grendel": {
    "key": "grendel",
    "name": "Grendel",
    "jp": "グレンデル",
    "number": 115,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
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
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Grendel",
    "editionJp": "グレンデル",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Critical Hit: Creatures with ST of 20 and under."
  },
  "grindylow": {
    "key": "grindylow",
    "name": "Grindylow",
    "jp": null,
    "number": 116,
    "editions": [
      "ps2"
    ],
    "element": "water",
    "st": 20,
    "hp": 40,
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
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Grindylow",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Neutralizes: Attacks from creatures with ST of 30 or less."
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
    "editionAbility": "Land Limit: nofire Territory (50G): Adds Paralysis to target creature."
  },
  "hydra": {
    "key": "hydra",
    "name": "Hydra",
    "jp": "ヒドラ",
    "number": 118,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 40,
    "hp": 50,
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
      70,
      140
    ],
    "hitCount": 3,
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
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Hydra",
    "editionJp": "ヒドラ",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Item Limit: noarmor Regenerates: Except when on fire land."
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
    "editionAbility": "Item Limit: noscroll Stops all passing Cepters other than user when placed on a water land."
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
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "Item Limit: noscroll Attacks Last"
  },
  "kraken": {
    "key": "kraken",
    "name": "Kraken",
    "jp": "クラーケン",
    "number": 121,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 50,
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
      0,
      70,
      140
    ],
    "hitCount": 3,
    "weight": "heavy",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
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
    "editionName": "Kraken",
    "editionJp": "クラーケン",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Land Limit: nofire Item Limit: noscroll Neutralizes: neutral / In Battle: If user has fire territory, HP-20."
  },
  "leviathan": {
    "key": "leviathan",
    "name": "Leviathan",
    "jp": "リバイアサン",
    "number": 122,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 30,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "Leviathan",
    "editionJp": "リバイアサン",
    "editionSt": 30,
    "editionHp": 60,
    "editionAbility": "Item Limit: noarmor Upon Victory: Battle territory becomes water ."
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
    "editionAbility": "Item Limit: noarmor Attacks First / In Battle: ST= (number of cards in user's hand x10)."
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
    "editionAbility": "Attacks First"
  },
  "lung": {
    "key": "lung",
    "name": "Lung",
    "jp": "シンリュウ",
    "number": 125,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 0,
    "hp": 30,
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
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Lung",
    "editionJp": "シンリュウ",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Land Limit: nofire Item Limit: noweapon noarmor In Battle: ST & HP= (number of water symbols owned by user)."
  },
  "madclown": {
    "key": "madclown",
    "name": "Mad Clown",
    "jp": "マッドクラウン",
    "number": 126,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 10,
    "hp": 20,
    "motion": "lunge_slash",
    "prop": "club",
    "propStyle": "swing",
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
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Mad Clown",
    "editionJp": "マッドクラウン",
    "editionSt": 10,
    "editionHp": 20,
    "editionAbility": "Boost: HP+10 to user's creatures."
  },
  "marfolk": {
    "key": "marfolk",
    "name": "Marfolk",
    "jp": "マーフォーク",
    "number": 127,
    "editions": [
      "ps2",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 20,
    "hp": 30,
    "motion": "thrust_pierce",
    "prop": "trident",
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
    "triggers": [],
    "editionName": "Marfolk",
    "editionJp": "マーフォーク",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": null
  },
  "medusa": {
    "key": "medusa",
    "name": "Medusa",
    "jp": "メデューサ",
    "number": 128,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 30,
    "hp": 30,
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
    "triggers": [],
    "editionName": "Medusa",
    "editionJp": "メデューサ",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Attack Bonus: Transforms opponent into Statue."
  },
  "megarodon": {
    "key": "megarodon",
    "name": "Megarodon",
    "jp": null,
    "number": 129,
    "editions": [
      "ps2"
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
    "editionName": "Megarodon",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Land Limit: noneutral nofire noearth noair Item Limit: noscroll"
  },
  "mujina": {
    "key": "mujina",
    "name": "Mujina",
    "jp": "ムジナ",
    "number": 130,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Mujina",
    "editionJp": "ムジナ",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "In Battle: ST & HP= (number of opponent's cards in hand x10)."
  },
  "nymph": {
    "key": "nymph",
    "name": "Nymph",
    "jp": "ニンフ",
    "number": 131,
    "editions": [
      "ps2",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 10,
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
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Nymph",
    "editionJp": "ニンフ",
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Land Limit: nofire noair Neutralizes: fire / Attack Bonus: If opposing creature has HP <= 30, it is added to user's hand (40%)"
  },
  "pirate": {
    "key": "pirate",
    "name": "Pirate",
    "jp": "パイレート",
    "number": 132,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 10,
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
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Pirate",
    "editionJp": "パイレート",
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Support"
  },
  "remora": {
    "key": "remora",
    "name": "Remora",
    "jp": "レモラ",
    "number": 133,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 20,
    "hp": 40,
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
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Remora",
    "editionJp": "レモラ",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Land Limit: nofire noair Item Limit: noscroll Battle End: Destroys a card at random from opponent Cepter's hand."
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
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Land Limit: nofire noearth Defensive / In Battle: No effects or abilities can be used during battle."
  },
  "shellcreeper": {
    "key": "shellcreeper",
    "name": "Shell Creeper",
    "jp": "シェルクリーパ",
    "number": 135,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "water",
    "st": 20,
    "hp": 30,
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
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Shell Creeper",
    "editionJp": "シェルクリーパ",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Item Limit: noscroll Neutralizes: fire air"
  },
  "stormgiant": {
    "key": "stormgiant",
    "name": "Storm Giant",
    "jp": "S・ジャイアント",
    "number": 136,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 40,
    "hp": 60,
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
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Storm Giant",
    "editionJp": "S・ジャイアント",
    "editionSt": 40,
    "editionHp": 60,
    "editionAbility": "Critical Hit: fire"
  },
  "suiko": {
    "key": "suiko",
    "name": "Suiko",
    "jp": "スイコ",
    "number": 137,
    "editions": [
      "ps2",
      "dc"
    ],
    "element": "water",
    "st": 20,
    "hp": 30,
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
    "triggers": [],
    "editionName": "Suiko",
    "editionJp": "スイコ",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Land Limit: nofire Battle End: Adds Vitality to defending creature."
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
    "editionAbility": "Item Limit: noarmor In Battle: HP= (number of user's water territories x20). / Neutralizes: water"
  },
  "vision": {
    "key": "vision",
    "name": "Vision",
    "jp": "ビジョン",
    "number": 139,
    "editions": [
      "ps2",
      "dc"
    ],
    "element": "water",
    "st": 40,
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
    "editionName": "Vision",
    "editionJp": "ビジョン",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "In Battle: HP=30 / Neutralizes: air"
  },
  "vodyanoi": {
    "key": "vodyanoi",
    "name": "Vodyanoi",
    "jp": "ボジャノーイ",
    "number": 140,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
    ],
    "element": "water",
    "st": 40,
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
      },
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      }
    ],
    "editionName": "Vodyanoi",
    "editionJp": "ボジャノーイ",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Attacks First / Instant Death: 80% if on defense."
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
    "editionAbility": "Land Limit: nofire Item Limit: noarmor noscroll Defensive / In Battle: HP+30"
  },
  "wizard": {
    "key": "wizard",
    "name": "Wizard",
    "jp": "ウィザード",
    "number": 142,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 0,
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
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Wizard",
    "editionJp": "ウィザード",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Item Limit: noweapon Support / Scroll Critical Hit"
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
    "editionAbility": "Item Limit: noscroll Neutralizes: fire / Instant Death: 60% against fire creatures."
  },
  "angostura": {
    "key": "angostura",
    "name": "Angostura",
    "jp": "アンゴスツーラ",
    "number": 144,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 20,
    "hp": 60,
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
    "editionName": "Angostura",
    "editionJp": "アンゴスツーラ",
    "editionSt": 20,
    "editionHp": 60,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Instant Death: 80% against creatures with MHP of 30 and under."
  },
  "armadillo": {
    "key": "armadillo",
    "name": "Armadillo",
    "jp": "アルマジロ",
    "number": 145,
    "editions": [
      "ps2",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 20,
    "hp": 50,
    "motion": "ram_charge",
    "prop": "shield",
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
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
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
    "editionName": "Armadillo",
    "editionJp": "アルマジロ",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "Item Limit: noscroll In Battle: In an odd-numbered round, HP=60. In an even-numbered round, HP=30."
  },
  "barometz": {
    "key": "barometz",
    "name": "Barometz",
    "jp": "バロメッツ",
    "number": 146,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 0,
    "hp": 30,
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
    "editionName": "Barometz",
    "editionJp": "バロメッツ",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Land Limit: nofire Item Limit: noweapon noscroll Defensive / Territory (0G): User gains (lap number x30G) magic."
  },
  "basilisk": {
    "key": "basilisk",
    "name": "Basilisk",
    "jp": "バジリスク",
    "number": 147,
    "editions": [
      "ps2",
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
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      }
    ],
    "editionName": "Basilisk",
    "editionJp": "バジリスク",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Item Limit: noarmor Instant Death: 50% / Battle End: Lowers level of battle territory by 1."
  },
  "blynx": {
    "key": "blynx",
    "name": "Blynx",
    "jp": null,
    "number": 148,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012"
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
    "editionName": "Blynx",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Item Limit: noscroll Can move to any vacant land within the area. / Cannot be targeted by spells or territory abilities."
  },
  "carbuncle": {
    "key": "carbuncle",
    "name": "Carbuncle",
    "jp": "カーバンクル",
    "number": 149,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 20,
    "hp": 20,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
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
      },
      {
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Carbuncle",
    "editionJp": "カーバンクル",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Support / Reflects: Scroll attacks."
  },
  "cerberus": {
    "key": "cerberus",
    "name": "Cerberus",
    "jp": "ケルベロス",
    "number": 151,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 20,
    "hp": 40,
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
      0,
      70,
      140
    ],
    "hitCount": 3,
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
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Cerberus",
    "editionJp": "ケルベロス",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Land Limit: noair Item Limit: noscroll Attacks twice."
  },
  "coati": {
    "key": "coati",
    "name": "Coati",
    "jp": "コアティ",
    "number": 152,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Coati",
    "editionJp": "コアティ",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "In Battle: ST+ (number of earth creatures in play x5)."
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
    "editionAbility": "Item Limit: noscroll Attack Bonus: Transforms opponent into Wall of Stone."
  },
  "darkelf": {
    "key": "darkelf",
    "name": "Dark Elf",
    "jp": "ダークエルフ",
    "number": 154,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 40,
    "hp": 30,
    "motion": "ranged_volley",
    "prop": "bow",
    "propStyle": "shoot",
    "fx": "volley",
    "secondaryFx": null,
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Dark Elf",
    "editionJp": "ダークエルフ",
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Attacks First / Critical Hit: air"
  },
  "darkmaster": {
    "key": "darkmaster",
    "name": "Dark Master",
    "jp": "ダークマスター",
    "number": 155,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 60,
    "hp": 80,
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Dark Master",
    "editionJp": "ダークマスター",
    "editionSt": 60,
    "editionHp": 80,
    "editionAbility": "Land Limit: noair Boost: HP+10 to earth creatures. / Battle End: User loses 100G magic."
  },
  "deathgaze": {
    "key": "deathgaze",
    "name": "Death Gaze",
    "jp": "デスゲイズ",
    "number": 156,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 50,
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
    "weight": "heavy",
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
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Death Gaze",
    "editionJp": "デスゲイズ",
    "editionSt": 50,
    "editionHp": 30,
    "editionAbility": "Land Limit: noair Neutralizes: Scroll attacks. / Upon Victory: Removes the opponent's creature from their book. (80% chance)"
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
    "editionAbility": "Land Limit: noair Item Limit: noarmor"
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
    "editionAbility": "Land Limit: noair Item Limit: noweapon Support / Can move to any vacant earth land within the area."
  },
  "dwarf": {
    "key": "dwarf",
    "name": "Dwarf",
    "jp": "ドワーフ",
    "number": 159,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 30,
    "hp": 50,
    "motion": "overhead_cleave",
    "prop": "axe",
    "propStyle": "swing",
    "fx": "crush",
    "secondaryFx": "slash",
    "palette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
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
    "triggers": [],
    "editionName": "Dwarf",
    "editionJp": "ドワーフ",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": null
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
    "editionAbility": "Attacks First / In Battle: ST=50 when defending."
  },
  "ghoul": {
    "key": "ghoul",
    "name": "Ghoul",
    "jp": "グール",
    "number": 161,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 40,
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
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      },
      {
        "phase": "on_hit",
        "type": "inflict_paralysis",
        "callout": "마비",
        "fx": "bolt"
      }
    ],
    "editionName": "Ghoul",
    "editionJp": "グール",
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Attack Bonus: Paralysis / Upon Victory: Regenerates"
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
    "editionAbility": "Item Limit: noscroll In Battle: HP-20 if battle territory has an Enchantment upon it."
  },
  "gnome": {
    "key": "gnome",
    "name": "Gnome",
    "jp": "ノーム",
    "number": 163,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 20,
    "hp": 40,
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
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Gnome",
    "editionJp": "ノーム",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Toll value for occupied territory becomes 1.5x."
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
    "editionAbility": "Item Limit: noweapon Territory (20G): Summons Gooba to vacant land of user's choice."
  },
  "greenmold": {
    "key": "greenmold",
    "name": "Green Mold",
    "jp": "グリーンモールド",
    "number": 166,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "ps1"
    ],
    "element": "earth",
    "st": 10,
    "hp": 50,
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
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      },
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Green Mold",
    "editionJp": "グリーンモールド",
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Regenerates"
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
    "editionAbility": "Support / Cannot be targeted by spells or territory abilities."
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
    "editionAbility": "Regenerates / Territory (20G): Recovers target creature's HP by 30."
  },
  "hugespider": {
    "key": "hugespider",
    "name": "Huge Spider",
    "jp": "ヒュージスパイダー",
    "number": 169,
    "editions": [
      "ps2",
      "dc"
    ],
    "element": "earth",
    "st": 30,
    "hp": 40,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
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
      65
    ],
    "hitCount": 2,
    "weight": "medium",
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
        "type": "inflict_paralysis",
        "callout": "마비",
        "fx": "bolt"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Huge Spider",
    "editionJp": "ヒュージスパイダー",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Item Limit: noscroll Attack Bonus: Paralysis"
  },
  "hunbaba": {
    "key": "hunbaba",
    "name": "Hunbaba",
    "jp": "ハンババ",
    "number": 170,
    "editions": [
      "ps2",
      "dc"
    ],
    "element": "earth",
    "st": 50,
    "hp": 40,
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
    "editionName": "Hunbaba",
    "editionJp": "ハンババ",
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Land Limit: noair Attack Bonus: Poison / Boost: ST-10 to air creatures."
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
    "editionAbility": "Defensive / Battle End: Raises level of battle territory by 1."
  },
  "mandrake": {
    "key": "mandrake",
    "name": "Mandrake",
    "jp": "マンドレイク",
    "number": 172,
    "editions": [
      "ps2",
      "begins",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 10,
    "hp": 50,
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
    "triggers": [
      {
        "phase": "battle_end",
        "type": "self_destruct",
        "callout": "자폭/소멸",
        "fx": "ember"
      }
    ],
    "editionName": "Mandrake",
    "editionJp": "マンドレイク",
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "Land Limit: noair Battle End: If user's creature's HP is 20 or under, both it and opponent's creature are destroyed."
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
    "editionAbility": "Land Limit: noair Item Limit: noarmor In Battle: HP+ (number of earth creatures in play x5)."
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
    "editionAbility": "Item Limit: noweapon Defensive / Upon Defeat: User gains (lap number x50G) magic."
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
    "editionAbility": "Support / HP & MHP cannot be altered by spells or territory abilities."
  },
  "pan": {
    "key": "pan",
    "name": "Pan",
    "jp": "パン",
    "number": 176,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
        "phase": "on_hit",
        "type": "inflict_confusion",
        "callout": "혼란",
        "fx": "poison"
      }
    ],
    "editionName": "Pan",
    "editionJp": "パン",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Attack Bonus: Confusion"
  },
  "quakebeast": {
    "key": "quakebeast",
    "name": "Quake Beast",
    "jp": "クエイクビースト",
    "number": 177,
    "editions": [
      "ps2",
      "dc"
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
    "editionName": "Quake Beast",
    "editionJp": "クエイクビースト",
    "editionSt": 50,
    "editionHp": 30,
    "editionAbility": "Item Limit: noarmor Territory (60G): Lowers adjacent lands one level, then is destroyed."
  },
  "raksas": {
    "key": "raksas",
    "name": "Raksas",
    "jp": null,
    "number": 178,
    "editions": [
      "ps2",
      "saga",
      "2012"
    ],
    "element": "earth",
    "st": 50,
    "hp": 30,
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
    "weight": "heavy",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Raksas",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 30,
    "editionAbility": "Upon Victory: Opponent Cepter loses 30% of their most numerous symbol."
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
    "editionAbility": "Support / Immune to Destroy Item and Steal Item effects."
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
    "editionAbility": "Item Limit: noscroll Territory (0G): Adds Poison to target creature."
  },
  "taotieh": {
    "key": "taotieh",
    "name": "T'ao T'ieh",
    "jp": "トウテツ",
    "number": 181,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 40,
    "hp": 40,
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
    "triggers": [],
    "editionName": "T'ao T'ieh",
    "editionJp": "トウテツ",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Land Limit: noair Upon Victory: ST & MHP+10 (up to a maximum of 80)."
  },
  "tigerbeetle": {
    "key": "tigerbeetle",
    "name": "Tiger Beetle",
    "jp": "タイガービートル",
    "number": 182,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 20,
    "hp": 30,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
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
    "editionName": "Tiger Beetle",
    "editionJp": "タイガービートル",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Item Limit: noscroll"
  },
  "trenchworm": {
    "key": "trenchworm",
    "name": "Trench Worm",
    "jp": null,
    "number": 183,
    "editions": [
      "ps2"
    ],
    "element": "earth",
    "st": 40,
    "hp": 50,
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
    "triggers": [
      {
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Trench Worm",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Item Limit: noarmor Penetrates: air"
  },
  "troll": {
    "key": "troll",
    "name": "Troll",
    "jp": "トロル",
    "number": 184,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 40,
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
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Troll",
    "editionJp": "トロル",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Land Limit: nofire noair Regenerates"
  },
  "vampire": {
    "key": "vampire",
    "name": "Vampire",
    "jp": "バンパイア",
    "number": 185,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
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
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_hit",
        "type": "drain_hp",
        "callout": "흡수",
        "fx": "heal"
      }
    ],
    "editionName": "Vampire",
    "editionJp": "バンパイア",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Land Limit: nowater noair Item Limit: noarmor Attacks First / Attack Bonus: HP+ (damage dealt to opponent)."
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
    "editionAbility": "Land Limit: noair Item Limit: noarmor noscroll Defensive"
  },
  "wereboar": {
    "key": "wereboar",
    "name": "Wereboar",
    "jp": "ワーボア",
    "number": 187,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 20,
    "hp": 40,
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
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Wereboar",
    "editionJp": "ワーボア",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "In Battle: ST+30 when invading."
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
    "editionHp": 30,
    "editionAbility": "Item Limit: noweapon Support"
  },
  "carbunfly": {
    "key": "carbunfly",
    "name": "Carbunfly",
    "jp": "カーバンフライ",
    "number": 150,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
    ],
    "element": "earth",
    "st": 40,
    "hp": 40,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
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
      65
    ],
    "hitCount": 2,
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.5,
      "shakePx": 6,
      "shakeMs": 230,
      "chromaticPx": 1.2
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
    "editionName": "Carbunfly",
    "editionJp": "カーバンフライ",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Item Limit: noscroll Attacks First / Reflects: Scroll attacks. / Upon Defeat: Evolves into Carbuncle."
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
    "editionAbility": "Item Limit: noscroll"
  },
  "archer": {
    "key": "archer",
    "name": "Archer",
    "jp": "アーチャー",
    "number": 189,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 20,
    "hp": 30,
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
    "weight": "light",
    "camera": {
      "zoom": 1.06,
      "tiltDeg": 1,
      "shakePx": 5,
      "shakeMs": 210,
      "chromaticPx": 1
    },
    "triggers": [],
    "editionName": "Archer",
    "editionJp": "アーチャー",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Item Limit: noweapon Territory (30G): Deals 10 damage to target creature."
  },
  "beelzebub": {
    "key": "beelzebub",
    "name": "Beelzebub",
    "jp": "ベールゼブブ",
    "number": 190,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 70,
    "hp": 70,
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Beelzebub",
    "editionJp": "ベールゼブブ",
    "editionSt": 70,
    "editionHp": 70,
    "editionAbility": "Land Limit: noearth Boost: HP+10 to air creatures. / Battle End: User loses 100G magic."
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
    "editionAbility": "Attacks First / Battle End: Items equipped recycle to user's book."
  },
  "chonchon": {
    "key": "chonchon",
    "name": "Chonchon",
    "jp": "チョンチョン",
    "number": 192,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "element": "air",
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
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Chonchon",
    "editionJp": "チョンチョン",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "In Battle: HP+20 if not equipped with an item. / Battle End: Adds Anti-Element to defending creature if not equipped with an item."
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
    "editionAbility": "Upon Defeat: User gains 200G magic. / User gains 200G magic if destroyed by spell or territory ability."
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
    "editionAbility": "Neutralizes: earth / Instant Death: 60% to earth creatures."
  },
  "elf": {
    "key": "elf",
    "name": "Elf",
    "jp": "エルフ",
    "number": 195,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 40,
    "hp": 30,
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Elf",
    "editionJp": "エルフ",
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Attacks First / Critical Hit: earth"
  },
  "giantbat": {
    "key": "giantbat",
    "name": "Giant Bat",
    "jp": "G・バット",
    "number": 196,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "triggers": [],
    "editionName": "Giant Bat",
    "editionJp": "G・バット",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Item Limit: noscroll"
  },
  "giantrattler": {
    "key": "giantrattler",
    "name": "Giant Rattler",
    "jp": "G・ラトラー",
    "number": 197,
    "editions": [
      "ps2",
      "dc"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Giant Rattler",
    "editionJp": "G・ラトラー",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Item Limit: noscroll Battle End: Adds Disease to defending creature if not equipped with an item."
  },
  "gouda": {
    "key": "gouda",
    "name": "Gouda",
    "jp": null,
    "number": 198,
    "editions": [
      "ps2"
    ],
    "element": "air",
    "st": 0,
    "hp": 40,
    "motion": "ram_charge",
    "prop": "shield",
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
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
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
    "editionName": "Gouda",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "Land Limit: noearth In Battle: ST & HP= (number of air creatures in play x10)."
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
    "editionAbility": "Item Limit: noscroll Battle Start: Destroys opponent's item."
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
    "editionAbility": "Land Limit: noearth Item Limit: noscroll"
  },
  "harpy": {
    "key": "harpy",
    "name": "Harpy",
    "jp": "ハーピー",
    "number": 201,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 30,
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
      }
    ],
    "editionName": "Harpy",
    "editionJp": "ハーピー",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Attacks First"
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
    "editionAbility": "Item Limit: noscroll Territory (30G): Adds Holy Word 6 to target Cepter. / Can move to any vacant air land in the area."
  },
  "hornet": {
    "key": "hornet",
    "name": "Hornet",
    "jp": "ホーネット",
    "number": 203,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 40,
    "hp": 30,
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
    "triggers": [],
    "editionName": "Hornet",
    "editionJp": "ホーネット",
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Item Limit: noscroll Attack Bonus: Poison"
  },
  "hurricane": {
    "key": "hurricane",
    "name": "Hurricane",
    "jp": "ハリケーン",
    "number": 204,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      },
      {
        "phase": "idle",
        "type": "defensive",
        "callout": "방어형",
        "fx": "ward"
      }
    ],
    "editionName": "Hurricane",
    "editionJp": "ハリケーン",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "Land Limit: noearth Item Limit: noarmor noscroll Attacks First / Defensive"
  },
  "igneousfatui": {
    "key": "igneousfatui",
    "name": "Igneous Fatui",
    "jp": "イグニズファツィ",
    "number": 205,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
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
    "editionName": "Igneous Fatui",
    "editionJp": "イグニズファツィ",
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Land Limit: nofire nowater Attacks Last / Instant Death: 80%"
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
    "editionAbility": "Critical Hit: Creatures with MHP of 50 and up."
  },
  "leprechaun": {
    "key": "leprechaun",
    "name": "Leprechaun",
    "jp": "レプラコーン",
    "number": 207,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Leprechaun",
    "editionJp": "レプラコーン",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Battle Start: Gives opponent its own item and forces them to use it."
  },
  "leveler": {
    "key": "leveler",
    "name": "Leveler",
    "jp": null,
    "number": 208,
    "editions": [
      "ps2"
    ],
    "element": "air",
    "st": 40,
    "hp": 60,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Leveler",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 60,
    "editionAbility": "Item Limit: noscroll Battle End: Lowers level of battle territory by 1 unless it's an air land."
  },
  "mastermonk": {
    "key": "mastermonk",
    "name": "Master Monk",
    "jp": "マスターモンク",
    "number": 209,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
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
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Master Monk",
    "editionJp": "マスターモンク",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "Attacks First / In Battle: ST+30, HP-30 if not equipped with an item."
  },
  "mermecoleo": {
    "key": "mermecoleo",
    "name": "Mermecoleo",
    "jp": null,
    "number": 210,
    "editions": [
      "ps2"
    ],
    "element": "air",
    "st": 20,
    "hp": 30,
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
    "editionName": "Mermecoleo",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Land Limit: noearth Item Limit: noscroll Attacks Last / Upon Defeat: Evolves into Dragonfly."
  },
  "nightfiend": {
    "key": "nightfiend",
    "name": "Night Fiend",
    "jp": "ナイトフィーンド",
    "number": 211,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 20,
    "hp": 40,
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
    "editionName": "Night Fiend",
    "editionJp": "ナイトフィーンド",
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "Land Limit: nowater Item Limit: noweapon noarmor Attacks First / In Battle: ST+ (level of battle territory x20)."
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
    "editionAbility": "Item Limit: noarmor Attacks First / Attack Bonus: Paralysis"
  },
  "nue": {
    "key": "nue",
    "name": "Nue",
    "jp": "ヌエ",
    "number": 214,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 40,
    "hp": 50,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Nue",
    "editionJp": "ヌエ",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Land Limit: noearth Boost: ST-10 to invading creatures."
  },
  "paladin": {
    "key": "paladin",
    "name": "Paladin",
    "jp": "パラディン",
    "number": 215,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 50,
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
      },
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Paladin",
    "editionJp": "パラディン",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "Land Limit: noearth Critical Hit: neutral / Regenerates"
  },
  "pegasus": {
    "key": "pegasus",
    "name": "Pegasus",
    "jp": "ペガサス",
    "number": 216,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 30,
    "hp": 20,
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
    "editionName": "Pegasus",
    "editionJp": "ペガサス",
    "editionSt": 30,
    "editionHp": 20,
    "editionAbility": "Item Limit: noscroll Attacks First / Cannot be targeted by spells or territory abilities / Neutralizes: Scroll attacks."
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
    "editionAbility": "Item Limit: noscroll Multiplies when moving, leaving copies in both former and new locations."
  },
  "pushpull": {
    "key": "pushpull",
    "name": "Pushpull",
    "jp": "プッシュプル",
    "number": 218,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "ps1"
    ],
    "element": "air",
    "st": 0,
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
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Pushpull",
    "editionJp": "プッシュプル",
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "Item Limit: noscroll Attacks twice."
  },
  "quetzalcoatl": {
    "key": "quetzalcoatl",
    "name": "Quetzalcoatl",
    "jp": "ケツァルコアトル",
    "number": 219,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 30,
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
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Quetzalcoatl",
    "editionJp": "ケツァルコアトル",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Item Limit: noarmor Boost: ST+10 to Attacks First creatures, Attacks First ability is removed."
  },
  "roadrunner": {
    "key": "roadrunner",
    "name": "Roadrunner",
    "jp": "ロードランナー",
    "number": 220,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 20,
    "hp": 30,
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
    "editionName": "Roadrunner",
    "editionJp": "ロードランナー",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Item Limit: noscroll Attacks First / Moves 2 spaces."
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
  "sphinx": {
    "key": "sphinx",
    "name": "Sphinx",
    "jp": "スフィンクス",
    "number": 223,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 40,
    "hp": 50,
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
        "type": "inflict_sleep",
        "callout": "수면",
        "fx": "magic"
      }
    ],
    "editionName": "Sphinx",
    "editionJp": "スフィンクス",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Land Limit: noearth Attack Bonus: Confusion / Boost: HP-10 to earth creatures."
  },
  "sprite": {
    "key": "sprite",
    "name": "Sprite",
    "jp": "スプライト",
    "number": 224,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Sprite",
    "editionJp": "スプライト",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Land Limit: noearth Neutralizes: Attacks from creatures with MHP of 40 and up."
  },
  "succubus": {
    "key": "succubus",
    "name": "Succubus",
    "jp": "サキュバス",
    "number": 225,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "triggers": [],
    "editionName": "Succubus",
    "editionJp": "サキュバス",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Land Limit: noearth Attack Bonus: Opponent's ST=0."
  },
  "trampleweed": {
    "key": "trampleweed",
    "name": "Trample Weed",
    "jp": "トランプルウィード",
    "number": 226,
    "editions": [
      "ps2",
      "saga",
      "dc"
    ],
    "element": "air",
    "st": 20,
    "hp": 60,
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
    "editionName": "Trample Weed",
    "editionJp": "トランプルウィード",
    "editionSt": 20,
    "editionHp": 60,
    "editionAbility": "Item Limit: noweapon noscroll Defensive / Level of occupied land cannot be changed."
  },
  "virus": {
    "key": "virus",
    "name": "Virus",
    "jp": "ウィルス",
    "number": 227,
    "editions": [
      "ps2",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 10,
    "hp": 10,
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
    "triggers": [],
    "editionName": "Virus",
    "editionJp": "ウィルス",
    "editionSt": 10,
    "editionHp": 10,
    "editionAbility": "Land Limit: noearth Item Limit: noweapon noarmor noscroll Boost: HP-10 to all creatures."
  },
  "wendigo": {
    "key": "wendigo",
    "name": "Wendigo",
    "jp": "ウェンディゴ",
    "number": 228,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
    ],
    "element": "air",
    "st": 30,
    "hp": 50,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.09,
      "tiltDeg": 2,
      "shakePx": 8,
      "shakeMs": 260,
      "chromaticPx": 1.8
    },
    "triggers": [],
    "editionName": "Wendigo",
    "editionJp": "ウェンディゴ",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Battle End: Adds Fog to defending creature if Wendigo is not equipped with an item."
  },
  "windimp": {
    "key": "windimp",
    "name": "Wind Imp",
    "jp": "ウィンドインプ",
    "number": 229,
    "editions": [
      "ps2",
      "dc"
    ],
    "element": "air",
    "st": 20,
    "hp": 20,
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
    "triggers": [],
    "editionName": "Wind Imp",
    "editionJp": "ウィンドインプ",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Territory (50G): Target enemy Cepter's G is reduced by 50%, then is destroyed."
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
    "editionAbility": "Item Limit: noweapon Territory (30G): Steals (number of spell and item cards in target enemy Cepter's hand x20G) magic. / Scroll Critical Hit"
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
    "editionAbility": "Land Limit: noearth Item Limit: noarmor Attacks First / Can move to any vacant air land in the area."
  }
};
  const ITEM_SCRIPTS = {
  "airslasher": {
    "key": "airslasher",
    "name": "Air Slasher",
    "jp": "エアスラッシャー",
    "number": 232,
    "editions": [
      "ps2",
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
    "overrideFx": "gale",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "overrideEnding": "launch",
    "sound": "gale",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Air Slasher",
    "editionJp": "エアスラッシャー",
    "editionAbility": "ST+20 / Critical Hit: air"
  },
  "amberring": {
    "key": "amberring",
    "name": "Amber Ring",
    "jp": "アンバーリング",
    "number": 233,
    "editions": [
      "ps2",
      "dc"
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
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Amber Ring",
    "editionJp": "アンバーリング",
    "editionAbility": "ST+20 / Penetrates: air"
  },
  "aurablade": {
    "key": "aurablade",
    "name": "Aura Blade",
    "jp": "オーラブレード",
    "number": 234,
    "editions": [
      "ps2",
      "saga",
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
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [],
    "editionName": "Aura Blade",
    "editionJp": "オーラブレード",
    "editionAbility": "ST+ (MHP value)."
  },
  "banditsglove": {
    "key": "banditsglove",
    "name": "Bandit's Glove",
    "jp": "バンディッツグラブ",
    "number": 235,
    "editions": [
      "ps2",
      "dc"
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
        "phase": "on_hit",
        "type": "steal_gold",
        "callout": "마력 강탈",
        "fx": "gold"
      }
    ],
    "editionName": "Bandit's Glove",
    "editionJp": "バンディッツグラブ",
    "editionAbility": "Attack Bonus: Steals (damage dealt x2G) magic from opponent."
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
    "editionAbility": "ST+20 / Attack Bonus: 100% Instant Death against Defensive creatures."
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
  "bellofchaos": {
    "key": "bellofchaos",
    "name": "Bell of Chaos",
    "jp": null,
    "number": 238,
    "editions": [
      "ps2"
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
    "editionName": "Bell of Chaos",
    "editionJp": null,
    "editionAbility": "Battle Start: Destroys all cards identical to opponent's item in all Cepters' books and hands. / Immune to Destroy Item and Steal Item effects."
  },
  "belloflaw": {
    "key": "belloflaw",
    "name": "Bell of Law",
    "jp": "ベルオブロウ",
    "number": 239,
    "editions": [
      "ps2",
      "dc",
      "saturn",
      "ps1"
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
        "phase": "battle_end",
        "type": "recycle_book",
        "callout": "북 복귀",
        "fx": "gold"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Bell of Law",
    "editionJp": "ベルオブロウ",
    "editionAbility": "Battle Start: Destroys the card with the highest cost in the opposing Cepter's hand. / Battle End: Recycles to Book"
  },
  "blackorb": {
    "key": "blackorb",
    "name": "Black Orb",
    "jp": null,
    "number": 240,
    "editions": [
      "ps2",
      "2012"
    ],
    "category": "tool",
    "equipWave": "reflect",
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
    "editionName": "Black Orb",
    "editionJp": null,
    "editionAbility": "Equipped creature ignores opponent creature's Neutralizes or Reflects ability."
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
    "editionAbility": "ST+20 / HP+10 / Battle End: Recycles to Hand"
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
    "editionAbility": "ST+30 / HP+30"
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
  "chameleonarmor": {
    "key": "chameleonarmor",
    "name": "Chameleon Armor",
    "jp": "カメレオンアーマー",
    "number": 245,
    "editions": [
      "ps2",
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
    "triggers": [],
    "editionName": "Chameleon Armor",
    "editionJp": "カメレオンアーマー",
    "editionAbility": "HP= (level of battle territory x20)."
  },
  "changingsalve": {
    "key": "changingsalve",
    "name": "Changing Salve",
    "jp": "チェンジソルブ",
    "number": 246,
    "editions": [
      "ps2",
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
        "phase": "battle_start",
        "type": "swap_stats",
        "callout": "ST↔HP 교환",
        "fx": "magic"
      }
    ],
    "editionName": "Changing Salve",
    "editionJp": "チェンジソルブ",
    "editionAbility": "Swaps equipped creature's ST and HP values."
  },
  "clawoftheghoul": {
    "key": "clawoftheghoul",
    "name": "Claw of the Ghoul",
    "jp": null,
    "number": 247,
    "editions": [
      "ps2"
    ],
    "category": "tool",
    "equipWave": "buff_both",
    "overrideMotion": "beast_pounce",
    "overrideProp": "claw",
    "overridePropStyle": "swing",
    "overrideFx": "claw",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "strips",
    "sound": "fang",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "inflict_paralysis",
        "callout": "마비",
        "fx": "bolt"
      }
    ],
    "editionName": "Claw of the Ghoul",
    "editionJp": null,
    "editionAbility": "Attack Bonus: Paralysis"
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
  "coinofpiety": {
    "key": "coinofpiety",
    "name": "Coin of Piety",
    "jp": "パイエティコイン",
    "number": 249,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Coin of Piety",
    "editionJp": "パイエティコイン",
    "editionAbility": "Upon Victory: User gains 10 symbols of same element as battle territory."
  },
  "counteramulet": {
    "key": "counteramulet",
    "name": "Counter Amulet",
    "jp": "カウンターアムル",
    "number": 250,
    "editions": [
      "ps2",
      "saga",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "tool",
    "equipWave": "reflect",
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
    "editionName": "Counter Amulet",
    "editionJp": "カウンターアムル",
    "editionAbility": "ST=0 / Reflects: All non-scroll attacks."
  },
  "crossbow": {
    "key": "crossbow",
    "name": "Crossbow",
    "jp": "クロスボウ",
    "number": 251,
    "editions": [
      "ps2",
      "saga",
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
    "triggers": [],
    "editionName": "Crossbow",
    "editionJp": "クロスボウ",
    "editionAbility": "ST+30 / HP+20"
  },
  "daggerofmite": {
    "key": "daggerofmite",
    "name": "Dagger of Mite",
    "jp": "マイトダガー",
    "number": 252,
    "editions": [
      "ps2",
      "2012",
      "dc"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "thrust_pierce",
    "overrideProp": "dagger",
    "overridePropStyle": "thrust",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [],
    "editionName": "Dagger of Mite",
    "editionJp": "マイトダガー",
    "editionAbility": "ST+ (current standing x20)."
  },
  "death": {
    "key": "death",
    "name": "Death",
    "jp": "デス",
    "number": 253,
    "editions": [
      "ps2",
      "dc"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "spectral_grasp",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "death",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "overrideEnding": "void",
    "sound": "death",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "battle_end",
        "type": "self_destruct",
        "callout": "자폭/소멸",
        "fx": "ember"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Death",
    "editionJp": "デス",
    "editionAbility": "Scroll Attack: Instant Death: 60% / Battle End: Equipped creature is destroyed (40%)."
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
    "editionAbility": "Attacks Last / ST-30 / HP+60"
  },
  "dragonhelm": {
    "key": "dragonhelm",
    "name": "Dragon Helm",
    "jp": "ドラゴヘルム",
    "number": 255,
    "editions": [
      "ps2",
      "dc"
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
    "editionName": "Dragon Helm",
    "editionJp": "ドラゴヘルム",
    "editionAbility": "Critical Hit: fire air / Neutralizes: water earth / Immune to Destroy Item and Steal Item effects."
  },
  "dynamite": {
    "key": "dynamite",
    "name": "Dynamite",
    "jp": "ダイナマイト",
    "number": 256,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "ps1"
    ],
    "category": "tool",
    "equipWave": "buff_st",
    "overrideMotion": "ram_charge",
    "overrideProp": "bomb",
    "overridePropStyle": "shoot",
    "overrideFx": "ember",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "burn",
    "sound": "ember",
    "triggers": [
      {
        "phase": "battle_end",
        "type": "self_destruct",
        "callout": "자폭/소멸",
        "fx": "ember"
      }
    ],
    "editionName": "Dynamite",
    "editionJp": "ダイナマイト",
    "editionAbility": "ST+60 / Battle End: Equipped creature is destroyed."
  },
  "earthamulet": {
    "key": "earthamulet",
    "name": "Earth Amulet",
    "jp": "アースアムル",
    "number": 257,
    "editions": [
      "ps2",
      "2012",
      "dc"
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
      },
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Earth Amulet",
    "editionJp": "アースアムル",
    "editionAbility": "ST+10 / Attacks First / Critical Hit: When equipped creature is earth"
  },
  "earthshield": {
    "key": "earthshield",
    "name": "Earth Shield",
    "jp": "アースシールド",
    "number": 258,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Earth Shield",
    "editionJp": "アースシールド",
    "editionAbility": "Neutralizes: earth / Neutralizes all non-scroll attack damage when equipped by a earth creature."
  },
  "emeraldring": {
    "key": "emeraldring",
    "name": "Emerald Ring",
    "jp": "エメラルドリング",
    "number": 259,
    "editions": [
      "ps2",
      "dc"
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
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Emerald Ring",
    "editionJp": "エメラルドリング",
    "editionAbility": "ST+20 / Penetrates: earth"
  },
  "fireamulet": {
    "key": "fireamulet",
    "name": "Fire Amulet",
    "jp": "ファイアーアムル",
    "number": 260,
    "editions": [
      "ps2",
      "2012",
      "dc"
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Fire Amulet",
    "editionJp": "ファイアーアムル",
    "editionAbility": "ST+20 / HP+10 / Regenerates / Critical Hit: When equipped creature is fire"
  },
  "firebolt": {
    "key": "firebolt",
    "name": "Fire Bolt",
    "jp": "ファイアーボルト",
    "number": 261,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Fire Bolt",
    "editionJp": "ファイアーボルト",
    "editionAbility": "Scroll Attack: ST=30 / Scroll Critical Hit: water"
  },
  "fireshield": {
    "key": "fireshield",
    "name": "Fire Shield",
    "jp": "ファイアーシールド",
    "number": 262,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Fire Shield",
    "editionJp": "ファイアーシールド",
    "editionAbility": "Neutralizes: fire / Neutralizes all non-scroll attack damage when equipped by a fire creature."
  },
  "flametongue": {
    "key": "flametongue",
    "name": "Flame Tongue",
    "jp": "フレイムタン",
    "number": 263,
    "editions": [
      "ps2",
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
    "overrideFx": "ember",
    "overrideSecondaryFx": "slash",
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
      }
    ],
    "editionName": "Flame Tongue",
    "editionJp": "フレイムタン",
    "editionAbility": "ST+20 / Critical Hit: water"
  },
  "freeze": {
    "key": "freeze",
    "name": "Freeze",
    "jp": "フリーズ",
    "number": 264,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "cast_pillar",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "wave",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#ffffff",
      "#a4ecff",
      "#2a8cd8"
    ],
    "overrideEnding": "wilt",
    "sound": "wave",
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
    "editionName": "Freeze",
    "editionJp": "フリーズ",
    "editionAbility": "Scroll Attack: ST=30 / Scroll Critical Hit: fire"
  },
  "gaseousform": {
    "key": "gaseousform",
    "name": "Gaseous Form",
    "jp": "ガセアスフォーム",
    "number": 265,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Gaseous Form",
    "editionJp": "ガセアスフォーム",
    "editionAbility": "ST=0 / Neutralizes: All non-scroll attacks."
  },
  "gemoflife": {
    "key": "gemoflife",
    "name": "Gem of Life",
    "jp": "ライフジェム",
    "number": 266,
    "editions": [
      "ps2",
      "saga",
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
    "triggers": [
      {
        "phase": "battle_end",
        "type": "self_destruct",
        "callout": "자폭/소멸",
        "fx": "ember"
      }
    ],
    "editionName": "Gem of Life",
    "editionJp": "ライフジェム",
    "editionAbility": "Battle End: If user's creature's HP is 20 or under, both it and opponent's creature are destroyed."
  },
  "glaive": {
    "key": "glaive",
    "name": "Glaive",
    "jp": "グレイブ",
    "number": 267,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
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
    "triggers": [],
    "editionName": "Glaive",
    "editionJp": "グレイブ",
    "editionAbility": "ST+20 / HP+20"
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
    "editionAbility": "Upon Defeat: User gains G= (MHP x10G)"
  },
  "gremlinamulet": {
    "key": "gremlinamulet",
    "name": "Gremlin Amulet",
    "jp": "グレムリンアムル",
    "number": 269,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Gremlin Amulet",
    "editionJp": "グレムリンアムル",
    "editionAbility": "Battle Start: Destroys opponent's item."
  },
  "heartfibula": {
    "key": "heartfibula",
    "name": "Heart Fibula",
    "jp": "ハートフィブラ",
    "number": 270,
    "editions": [
      "ps2",
      "2012",
      "dc"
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
    "editionName": "Heart Fibula",
    "editionJp": "ハートフィブラ",
    "editionAbility": "Upon Victory: ST+20 / MHP+20 (up to a maximum of 80)."
  },
  "hellblaze": {
    "key": "hellblaze",
    "name": "Hell Blaze",
    "jp": "ヘルブレイズ",
    "number": 271,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Hell Blaze",
    "editionJp": "ヘルブレイズ",
    "editionAbility": "Scroll Attack: ST=40 / Scroll Critical Hit: Creatures with 20ST or less."
  },
  "holygrail": {
    "key": "holygrail",
    "name": "Holy Grail",
    "jp": "ホーリーグレイル",
    "number": 272,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Holy Grail",
    "editionJp": "ホーリーグレイル",
    "editionAbility": "Neutralizes: All non-scroll attacks. / User pays (amount of neutralized damage x2G) magic."
  },
  "hourglass": {
    "key": "hourglass",
    "name": "Hourglass",
    "jp": "アワーグラス",
    "number": 273,
    "editions": [
      "ps2",
      "2012",
      "dc"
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
    "editionName": "Hourglass",
    "editionJp": "アワーグラス",
    "editionAbility": "Attacks First / Disables opponent creature's Attacks First ability."
  },
  "icicle": {
    "key": "icicle",
    "name": "Icicle",
    "jp": "アイシクル",
    "number": 274,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "thrust_pierce",
    "overrideProp": "spear",
    "overridePropStyle": "thrust",
    "overrideFx": "wave",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "wilt",
    "sound": "leap",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Icicle",
    "editionJp": "アイシクル",
    "editionAbility": "ST+20 / Critical Hit: fire"
  },
  "iksear": {
    "key": "iksear",
    "name": "Iksear",
    "jp": "イクシア",
    "number": 275,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Iksear",
    "editionJp": "イクシア",
    "editionAbility": "HP+ (number of user's water territories x20). / Immune to Destroy Item and Steal Item effects."
  },
  "knightshield": {
    "key": "knightshield",
    "name": "Knight Shield",
    "jp": null,
    "number": 276,
    "editions": [
      "ps2"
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
    "editionName": "Knight Shield",
    "editionJp": null,
    "editionAbility": "Neutralizes: Attacks from creatures with ST of 40 and up."
  },
  "kris": {
    "key": "kris",
    "name": "Kris",
    "jp": "クリス",
    "number": 277,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "thrust_pierce",
    "overrideProp": "dagger",
    "overridePropStyle": "thrust",
    "overrideFx": "slash",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [],
    "editionName": "Kris",
    "editionJp": "クリス",
    "editionAbility": "ST+30 / Immune to Destroy Item and Steal Item effects."
  },
  "lanceofodin": {
    "key": "lanceofodin",
    "name": "Lance of Odin",
    "jp": "オーディンランス",
    "number": 278,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "leap_dive",
    "overrideProp": "spear",
    "overridePropStyle": "thrust",
    "overrideFx": "leap",
    "overrideSecondaryFx": null,
    "overridePalette": null,
    "overrideEnding": "split",
    "sound": "leap",
    "triggers": [],
    "editionName": "Lance of Odin",
    "editionJp": "オーディンランス",
    "editionAbility": "ST+50 / HP+10"
  },
  "leatherarmor": {
    "key": "leatherarmor",
    "name": "Leather Armor",
    "jp": "レザーアーマー",
    "number": 279,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Leather Armor",
    "editionJp": "レザーアーマー",
    "editionAbility": "HP+20"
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
  "lunastone": {
    "key": "lunastone",
    "name": "Luna Stone",
    "jp": "ルナストーン",
    "number": 281,
    "editions": [
      "ps2",
      "2012",
      "dc"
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
        "phase": "battle_end",
        "type": "swap_stats",
        "callout": "ST↔HP 교환",
        "fx": "magic"
      }
    ],
    "editionName": "Luna Stone",
    "editionJp": "ルナストーン",
    "editionAbility": "Battle End: Swaps opponent's ST and HP values."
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
    "editionAbility": "HP+20 / Neutralizes: Scroll attacks."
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
    "editionAbility": "HP+20 / Reflects: Scroll attacks."
  },
  "markerflag": {
    "key": "markerflag",
    "name": "Marker Flag",
    "jp": "マーカーフラッグ",
    "number": 285,
    "editions": [
      "ps2",
      "dc"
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
    "editionName": "Marker Flag",
    "editionJp": "マーカーフラッグ",
    "editionAbility": "Battle End: Invading Cepter can use Territory commands or invade again."
  },
  "masamune": {
    "key": "masamune",
    "name": "Masamune",
    "jp": "マサムネ",
    "number": 286,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "overhead_cleave",
    "overrideProp": "katana",
    "overridePropStyle": "swing",
    "overrideFx": "leap",
    "overrideSecondaryFx": "slash",
    "overridePalette": null,
    "overrideEnding": "halves",
    "sound": "slash",
    "triggers": [],
    "editionName": "Masamune",
    "editionJp": "マサムネ",
    "editionAbility": "ST+50 / HP-10"
  },
  "morningstar": {
    "key": "morningstar",
    "name": "Morning Star",
    "jp": "モーニングスター",
    "number": 287,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Morning Star",
    "editionJp": "モーニングスター",
    "editionAbility": "ST+30 / HP+10"
  },
  "mujinamask": {
    "key": "mujinamask",
    "name": "Mujina Mask",
    "jp": "ムジナマスク",
    "number": 288,
    "editions": [
      "ps2",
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
    "editionName": "Mujina Mask",
    "editionJp": "ムジナマスク",
    "editionAbility": "HP+ (number of opponent's cards in hand x10)."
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
    "editionAbility": "Upon Defeat: Transforms equipped creature into Zombie."
  },
  "neutralamulet": {
    "key": "neutralamulet",
    "name": "Neutral Amulet",
    "jp": "ニュートラアムル",
    "number": 290,
    "editions": [
      "ps2",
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
        "phase": "battle_end",
        "type": "recycle_book",
        "callout": "북 복귀",
        "fx": "gold"
      }
    ],
    "editionName": "Neutral Amulet",
    "editionJp": "ニュートラアムル",
    "editionAbility": "Equipped creature becomes neutral . / Battle End: Recycles to Book"
  },
  "nuclearfusion": {
    "key": "nuclearfusion",
    "name": "Nuclear Fusion",
    "jp": "フュージョン",
    "number": 291,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "orbital_barrage",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "bolt",
    "overrideSecondaryFx": "ember",
    "overridePalette": [
      "#ffffff",
      "#fff480",
      "#e89800"
    ],
    "overrideEnding": "burn",
    "sound": "bolt",
    "triggers": [
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Nuclear Fusion",
    "editionJp": "フュージョン",
    "editionAbility": "Scroll Attack: ST=50"
  },
  "nunchaku": {
    "key": "nunchaku",
    "name": "Nunchaku",
    "jp": "ヌンチャク",
    "number": 292,
    "editions": [
      "ps2",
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
    "editionName": "Nunchaku",
    "editionJp": "ヌンチャク",
    "editionAbility": "ST+30 / HP-10"
  },
  "offeringdoll": {
    "key": "offeringdoll",
    "name": "Offering Doll",
    "jp": "オファリング",
    "number": 293,
    "editions": [
      "ps2",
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
    "editionName": "Offering Doll",
    "editionJp": "オファリング",
    "editionAbility": "Upon Victory: Symbol value of same element as equipped creature is increased 30%."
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
    "editionAbility": "ST=0 / HP=80"
  },
  "phoenixamulet": {
    "key": "phoenixamulet",
    "name": "Phoenix Amulet",
    "jp": "フェニックスアムル",
    "number": 295,
    "editions": [
      "ps2",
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
    "editionName": "Phoenix Amulet",
    "editionJp": "フェニックスアムル",
    "editionAbility": "Upon Defeat: Returns to user's hand."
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
  "powerbracelet": {
    "key": "powerbracelet",
    "name": "Power Bracelet",
    "jp": "パワーブレスレット",
    "number": 297,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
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
    "editionName": "Power Bracelet",
    "editionJp": "パワーブレスレット",
    "editionAbility": "STx2"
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
    "editionAbility": "If the element of user's creature is different from the enemy's, the user's creature gains ST/HP+40."
  },
  "proteanring": {
    "key": "proteanring",
    "name": "Protean Ring",
    "jp": "プロテウスリング",
    "number": 299,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Protean Ring",
    "editionJp": "プロテウスリング",
    "editionAbility": "Transforms equipped creature into a random different creature."
  },
  "rainbowpiece": {
    "key": "rainbowpiece",
    "name": "Rainbow Piece",
    "jp": "レインボーピース",
    "number": 300,
    "editions": [
      "ps2",
      "2012",
      "dc"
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
    "editionName": "Rainbow Piece",
    "editionJp": "レインボーピース",
    "editionAbility": "HP+40 / Neutralizes: Scroll attacks. / Battle End: Removes senchant effect from battle territory."
  },
  "rathunter": {
    "key": "rathunter",
    "name": "Rat Hunter",
    "jp": "ラットハンター",
    "number": 301,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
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
    "triggers": [],
    "editionName": "Rat Hunter",
    "editionJp": "ラットハンター",
    "editionAbility": "Attack Bonus: Transforms opponent into Giant Rat."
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
    "editionAbility": "Attacks First / Attack Bonus: Opponent's base ST=0."
  },
  "ringofthevampire": {
    "key": "ringofthevampire",
    "name": "Ring of the Vampire",
    "jp": "バンパイアリング",
    "number": 303,
    "editions": [
      "ps2",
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
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "on_hit",
        "type": "drain_hp",
        "callout": "흡수",
        "fx": "heal"
      }
    ],
    "editionName": "Ring of the Vampire",
    "editionJp": "バンパイアリング",
    "editionAbility": "Attacks First / Attack Bonus: HP+ (damage dealt to opponent)."
  },
  "rockbiter": {
    "key": "rockbiter",
    "name": "Rock Biter",
    "jp": "ロックバイター",
    "number": 304,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "overhead_cleave",
    "overrideProp": "sword",
    "overridePropStyle": "swing",
    "overrideFx": "crush",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "overrideEnding": "shatter",
    "sound": "crush",
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Rock Biter",
    "editionJp": "ロックバイター",
    "editionAbility": "ST+20 / Critical Hit: earth"
  },
  "rubyring": {
    "key": "rubyring",
    "name": "Ruby Ring",
    "jp": "ルビーリング",
    "number": 305,
    "editions": [
      "ps2",
      "dc"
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
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Ruby Ring",
    "editionJp": "ルビーリング",
    "editionAbility": "ST+20 / Penetrates: fire"
  },
  "sapphirering": {
    "key": "sapphirering",
    "name": "Sapphire Ring",
    "jp": "サファイアリング",
    "number": 306,
    "editions": [
      "ps2",
      "dc"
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
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Sapphire Ring",
    "editionJp": "サファイアリング",
    "editionAbility": "ST+20 / Penetrates: water"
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
  "shadowarmor": {
    "key": "shadowarmor",
    "name": "Shadow Armor",
    "jp": "シャドウアーマー",
    "number": 308,
    "editions": [
      "ps2",
      "saga",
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
    "triggers": [],
    "editionName": "Shadow Armor",
    "editionJp": "シャドウアーマー",
    "editionAbility": "HP+ ((7- battle territory level) x10)."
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
    "editionAbility": "Battle End: Raises level of battle territory by 1."
  },
  "sleep": {
    "key": "sleep",
    "name": "Sleep",
    "jp": "スリープ",
    "number": 310,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
        "type": "inflict_sleep",
        "callout": "수면",
        "fx": "magic"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Sleep",
    "editionJp": "スリープ",
    "editionAbility": "Scroll Attack: Adds Sleep to opponent."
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
    "editionAbility": "Attacks First / ST+10 / HP+10"
  },
  "smoketorch": {
    "key": "smoketorch",
    "name": "Smoke Torch",
    "jp": "スモークトーチ",
    "number": 312,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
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
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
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
    "editionName": "Smoke Torch",
    "editionJp": "スモークトーチ",
    "editionAbility": "Neutralizes: Scroll attacks and Penetrates ability."
  },
  "spear": {
    "key": "spear",
    "name": "Spear",
    "jp": "スピア",
    "number": 313,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "triggers": [],
    "editionName": "Spear",
    "editionJp": "スピア",
    "editionAbility": "ST+20 / HP+10"
  },
  "spikeshield": {
    "key": "spikeshield",
    "name": "Spike Shield",
    "jp": null,
    "number": 314,
    "editions": [
      "ps2"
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
    "editionName": "Spike Shield",
    "editionJp": null,
    "editionAbility": "Reflects: 1/2 of damage received (excluded scroll attacks)."
  },
  "stinkbottle": {
    "key": "stinkbottle",
    "name": "Stink Bottle",
    "jp": "スティンクボトル",
    "number": 315,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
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
    "editionName": "Stink Bottle",
    "editionJp": "スティンクボトル",
    "editionAbility": "Battle Start: Destroys opponent's tool or supporting creature / Battle End: Recycles to Book"
  },
  "stonehail": {
    "key": "stonehail",
    "name": "Stone Hail",
    "jp": "ストーンヘイル",
    "number": 316,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "orbital_barrage",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "crush",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#f8f4d4",
      "#b8d868",
      "#5c6e28"
    ],
    "overrideEnding": "shatter",
    "sound": "crush",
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
    "editionName": "Stone Hail",
    "editionJp": "ストーンヘイル",
    "editionAbility": "Scroll Attack: ST=30 / Scroll Critical Hit: air"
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
    "editionName": "Storm Causer",
    "editionJp": "ストームコーザー",
    "editionAbility": "ST+60 / HP-30"
  },
  "swordofthefalcon": {
    "key": "swordofthefalcon",
    "name": "Sword of the Falcon",
    "jp": "ファルコンソード",
    "number": 318,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "weapon",
    "equipWave": "buff_st",
    "overrideMotion": "leap_dive",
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
    "editionName": "Sword of the Falcon",
    "editionJp": "ファルコンソード",
    "editionAbility": "Attacks First / ST+20"
  },
  "talisman": {
    "key": "talisman",
    "name": "Talisman",
    "jp": null,
    "number": 319,
    "editions": [
      "ps2"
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
        "phase": "battle_start",
        "type": "destroy_item",
        "callout": "장비 파괴",
        "fx": "shatter"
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
    "editionName": "Talisman",
    "editionJp": null,
    "editionAbility": "Battle Start: Destroys opponent's item. / Neutralizes: All non-scroll attacks. / Battle End: Adds Land Protection to defending creature."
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
    "editionAbility": "Scroll Attack: ST=30 / Scroll Critical Hit: Unless equipped creature is neutral / Immune to Destroy Item and Steal Item effects."
  },
  "terrair": {
    "key": "terrair",
    "name": "Terrair",
    "jp": "テレイア",
    "number": 321,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Terrair",
    "editionJp": "テレイア",
    "editionAbility": "ST+ (number of user's air territories x20). / Immune to Destroy Item and Steal Item effects."
  },
  "thehand": {
    "key": "thehand",
    "name": "The Hand",
    "jp": "ザ ハンド",
    "number": 322,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
        "type": "steal_item",
        "callout": "장비 탈취",
        "fx": "gold"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "The Hand",
    "editionJp": "ザ ハンド",
    "editionAbility": "Battle Start: Steals opponent's item and uses it."
  },
  "towershield": {
    "key": "towershield",
    "name": "Tower Shield",
    "jp": "タワーシールド",
    "number": 323,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Tower Shield",
    "editionJp": "タワーシールド",
    "editionAbility": "Neutralizes: 1/2 of damage received (excludes scroll attacks)."
  },
  "trapezon": {
    "key": "trapezon",
    "name": "Trapezon",
    "jp": "トラペゾン",
    "number": 324,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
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
    "editionName": "Trapezon",
    "editionJp": "トラペゾン",
    "editionAbility": "Transforms equipped creature into Ba=Al."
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
    "editionAbility": "ST+40 / HP+10"
  },
  "venom": {
    "key": "venom",
    "name": "Venom",
    "jp": "ベノム",
    "number": 326,
    "editions": [
      "ps2",
      "dc"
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
    "triggers": [
      {
        "phase": "battle_end",
        "type": "after_damage",
        "callout": "추가 피해",
        "fx": "poison"
      }
    ],
    "editionName": "Venom",
    "editionJp": "ベノム",
    "editionAbility": "Battle End: Deals damage equal to 50% of opponent's base HP."
  },
  "vestment": {
    "key": "vestment",
    "name": "Vestment",
    "jp": "ベストメント",
    "number": 327,
    "editions": [
      "ps2",
      "saga",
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
    "triggers": [],
    "editionName": "Vestment",
    "editionJp": "ベストメント",
    "editionAbility": "HP+30 / Immune to Destroy Item and Steal Item effects."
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
    "editionAbility": "ST+30 / Critical Hit: Creatures with MHP of 40 and up."
  },
  "wateramulet": {
    "key": "wateramulet",
    "name": "Water Amulet",
    "jp": "ウォーターアムル",
    "number": 329,
    "editions": [
      "ps2",
      "2012",
      "dc"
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Water Amulet",
    "editionJp": "ウォーターアムル",
    "editionAbility": "ST+30 / Critical Hit: When equipped creature is water"
  },
  "watershield": {
    "key": "watershield",
    "name": "Water Shield",
    "jp": "ウォーターシールド",
    "number": 330,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Water Shield",
    "editionJp": "ウォーターシールド",
    "editionAbility": "Neutralizes: water / Neutralizes all non-scroll attack damage when equipped by a water creature."
  },
  "windamulet": {
    "key": "windamulet",
    "name": "Wind Amulet",
    "jp": "ウィンドアムル",
    "number": 331,
    "editions": [
      "ps2",
      "2012",
      "dc"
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Wind Amulet",
    "editionJp": "ウィンドアムル",
    "editionAbility": "ST+10 / HP+10 / Critical Hit: When equipped creature is air / Upon Victory: MHP+10 (up to a maximum of 80)."
  },
  "windcutter": {
    "key": "windcutter",
    "name": "Wind Cutter",
    "jp": "ウィンドカッター",
    "number": 332,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "scroll",
    "equipWave": "cast",
    "overrideMotion": "spin_gale",
    "overrideProp": "scroll",
    "overridePropStyle": "cast",
    "overrideFx": "gale",
    "overrideSecondaryFx": null,
    "overridePalette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "overrideEnding": "launch",
    "sound": "gale",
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
    "editionName": "Wind Cutter",
    "editionJp": "ウィンドカッター",
    "editionAbility": "Scroll Attack: ST=30 / Scroll Critical Hit: earth"
  },
  "windshield": {
    "key": "windshield",
    "name": "Wind Shield",
    "jp": "ウィンドシールド",
    "number": 333,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Wind Shield",
    "editionJp": "ウィンドシールド",
    "editionAbility": "Neutralizes: air / Neutralizes all non-scroll attack damage when equipped by an air creature."
  },
  "wingedboots": {
    "key": "wingedboots",
    "name": "Winged Boots",
    "jp": "ウィングブーツ",
    "number": 334,
    "editions": [
      "ps2",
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
      },
      {
        "phase": "battle_end",
        "type": "recycle_book",
        "callout": "북 복귀",
        "fx": "gold"
      }
    ],
    "editionName": "Winged Boots",
    "editionJp": "ウィングブーツ",
    "editionAbility": "Attacks First / Battle End: Recycles to Book"
  }
};
  const SPELL_SCRIPTS = {
  "acidrain": {
    "key": "acidrain",
    "name": "Acid Rain",
    "jp": "アシッドレイン",
    "number": 335,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "mflash",
    "fx": "wave",
    "pattern": "board_wave",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 920,
    "editionName": "Acid Rain",
    "editionJp": "アシッドレイン",
    "editionAbility": "Deals 30 damage to all Defensive creatures."
  },
  "antielement": {
    "key": "antielement",
    "name": "Anti Element",
    "jp": "アンチエレメント",
    "number": 336,
    "editions": [
      "ps2",
      "saga",
      "begins",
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
    "editionName": "Anti Element",
    "editionJp": "アンチエレメント",
    "editionAbility": "Target creature cannot receive land effect."
  },
  "antimagic": {
    "key": "antimagic",
    "name": "Anti-Magic",
    "jp": "アンチマジック",
    "number": 337,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Anti-Magic",
    "editionJp": "アンチマジック",
    "editionAbility": "Neutralizes the next spell or territory ability that targets target Cepter (except those that dispel Enchantments)."
  },
  "aports": {
    "key": "aports",
    "name": "Aports",
    "jp": "アポーツ",
    "number": 338,
    "editions": [
      "ps2",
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
    "editionName": "Aports",
    "editionJp": "アポーツ",
    "editionAbility": "Moves all Cepters to user's location. User cannot roll the die this turn."
  },
  "aurora": {
    "key": "aurora",
    "name": "Aurora",
    "jp": "オーロラ",
    "number": 339,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Aurora",
    "editionJp": "オーロラ",
    "editionAbility": "Raises the value of all symbols by 20%."
  },
  "avalanche": {
    "key": "avalanche",
    "name": "Avalanche",
    "jp": "アバランチ",
    "number": 340,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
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
    "editionName": "Avalanche",
    "editionJp": "アバランチ",
    "editionAbility": "Deals 30 damage to all creatures in level 5 territories."
  },
  "babble": {
    "key": "babble",
    "name": "Babble",
    "jp": "バーブル",
    "number": 341,
    "editions": [
      "ps2",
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
    "editionName": "Babble",
    "editionJp": "バーブル",
    "editionAbility": "Target Cepter cannot use Fortune Teller and Temple for 3 rounds."
  },
  "backward": {
    "key": "backward",
    "name": "Backward",
    "jp": "バックワード",
    "number": 342,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Backward",
    "editionJp": "バックワード",
    "editionAbility": "Target Cepter moves backward instead of forward upon rolling the die."
  },
  "banishingray": {
    "key": "banishingray",
    "name": "Banishing Ray",
    "jp": "バニシングレイ",
    "number": 343,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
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
    "editionName": "Banishing Ray",
    "editionJp": "バニシングレイ",
    "editionAbility": "Destroys target neutral creature."
  },
  "barricade": {
    "key": "barricade",
    "name": "Barricade",
    "jp": "バリケード",
    "number": 344,
    "editions": [
      "ps2",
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
    "editionName": "Barricade",
    "editionJp": "バリケード",
    "editionAbility": "Toll value for target territory is increased 30% for 3 rounds."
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
    "editionAbility": "Target Cepter cannot be targeted by spells or territory abilities (except those that dispel senchant effects) for 5 rounds."
  },
  "bind": {
    "key": "bind",
    "name": "Bind",
    "jp": "バインド",
    "number": 346,
    "editions": [
      "ps2",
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
    "editionName": "Bind",
    "editionJp": "バインド",
    "editionAbility": "Target Cepter cannot move for 1 round."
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
    "editionAbility": "Adds Paralysis to target creature."
  },
  "bistair": {
    "key": "bistair",
    "name": "Bistair",
    "jp": "ビステア",
    "number": 348,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Bistair",
    "editionJp": "ビステア",
    "editionAbility": "Deals damage= (# of user's fire territories x10) to target enemy creature."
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
    "editionName": "Black Out",
    "editionJp": "ブラックアウト",
    "editionAbility": "Target enemy Cepter cannot claim tolls for 2 rounds."
  },
  "camouflage": {
    "key": "camouflage",
    "name": "Camouflage",
    "jp": "カモフラージュ",
    "number": 350,
    "editions": [
      "ps2",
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
    "editionName": "Camouflage",
    "editionJp": "カモフラージュ",
    "editionAbility": "Target creature receives land effect from lands of any element."
  },
  "catastrophe": {
    "key": "catastrophe",
    "name": "Catastrophe",
    "jp": "カタストロフィ",
    "number": 351,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Catastrophe",
    "editionJp": "カタストロフィ",
    "editionAbility": "HP=1/2 to all creatures."
  },
  "changeling": {
    "key": "changeling",
    "name": "Changeling",
    "jp": "チェンジリング",
    "number": 352,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Changeling",
    "editionJp": "チェンジリング",
    "editionAbility": "Transforms 2 of the cards remaining in target enemy Cepter's book into Goblins."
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
    "editionAbility": "All Cepters travel in the opposite direction next turn."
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
    "editionAbility": "Moves target creature belonging to user 2 spaces. / Recycles to Book."
  },
  "corruption": {
    "key": "corruption",
    "name": "Corruption",
    "jp": "コラプション",
    "number": 355,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Corruption",
    "editionJp": "コラプション",
    "editionAbility": "Target enemy Cepter loses (number of symbols owned x10G) magic."
  },
  "cramp": {
    "key": "cramp",
    "name": "Cramp",
    "jp": "クランプ",
    "number": 356,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Cramp",
    "editionJp": "クランプ",
    "editionAbility": "ST-20 to all creatures in target area."
  },
  "cure": {
    "key": "cure",
    "name": "Cure",
    "jp": "キュアー",
    "number": 357,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Cure",
    "editionJp": "キュアー",
    "editionAbility": "Fully recovers target creature's HP."
  },
  "darkcraft": {
    "key": "darkcraft",
    "name": "Darkcraft",
    "jp": "ダーククラフト",
    "number": 358,
    "editions": [
      "ps2",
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
    "editionName": "Darkcraft",
    "editionJp": "ダーククラフト",
    "editionAbility": "The Cepter possessing the most symbols loses 30% of their most numerous symbol."
  },
  "deathcloud": {
    "key": "deathcloud",
    "name": "Death Cloud",
    "jp": "デスクラウド",
    "number": 359,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "mflash",
    "fx": "death",
    "pattern": "board_wave",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "durationMs": 920,
    "editionName": "Death Cloud",
    "editionJp": "デスクラウド",
    "editionAbility": "Deals 20 damage to all air creatures."
  },
  "demonictrade": {
    "key": "demonictrade",
    "name": "Demonic Trade",
    "jp": "デモニックトレード",
    "number": 360,
    "editions": [
      "ps2",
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
    "editionName": "Demonic Trade",
    "editionJp": "デモニックトレード",
    "editionAbility": "Transforms all of the creatures in user's territories into Goblins. / User gains G= (# of Goblins in play x100G magic)."
  },
  "desertstorm": {
    "key": "desertstorm",
    "name": "Desert Storm",
    "jp": "デザートストーム",
    "number": 361,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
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
    "editionName": "Desert Storm",
    "editionJp": "デザートストーム",
    "editionAbility": "Prevents changing of levels in any territories in the target area for 2 rounds."
  },
  "despair": {
    "key": "despair",
    "name": "Despair",
    "jp": "デスペアー",
    "number": 362,
    "editions": [
      "ps2",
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
    "editionName": "Despair",
    "editionJp": "デスペアー",
    "editionAbility": "Target enemy Cepter discards cards drawn for 2 rounds."
  },
  "dimensiondoor": {
    "key": "dimensiondoor",
    "name": "Dimension Door",
    "jp": "D・ドア",
    "number": 363,
    "editions": [
      "ps2",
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
    "editionName": "Dimension Door",
    "editionJp": "D・ドア",
    "editionAbility": "Moves target Cepter to a random territory. User cannot roll the die this turn."
  },
  "disbelief": {
    "key": "disbelief",
    "name": "Disbelief",
    "jp": null,
    "number": 364,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Disbelief",
    "editionJp": null,
    "editionAbility": "All Cepters lose (number of symbols owned x5G) magic."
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
    "editionAbility": "In battle, ST & HP-20 to target creature."
  },
  "dispelmagic": {
    "key": "dispelmagic",
    "name": "Dispel Magic",
    "jp": "ディスペル",
    "number": 366,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Dispel Magic",
    "editionJp": "ディスペル",
    "editionAbility": "Removes Enchantment from target Cepter."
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
    "editionAbility": "User steals 30% of target enemy Cepter's magic."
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
    "editionAbility": "User gains 50% of tolls collected by other Cepters until user reaches the castle."
  },
  "drought": {
    "key": "drought",
    "name": "Drought",
    "jp": "ドラウト",
    "number": 369,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Drought",
    "editionJp": "ドラウト",
    "editionAbility": "Level of target territory cannot be changed."
  },
  "dullness": {
    "key": "dullness",
    "name": "Dullness",
    "jp": "ダルネス",
    "number": 370,
    "editions": [
      "ps2",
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
    "editionName": "Dullness",
    "editionJp": "ダルネス",
    "editionAbility": "No items or supporting creatures can be used during battle on the target territory."
  },
  "earthshaker": {
    "key": "earthshaker",
    "name": "Earth Shaker",
    "jp": "アースシェイカー",
    "number": 371,
    "editions": [
      "ps2",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Earth Shaker",
    "editionJp": "アースシェイカー",
    "editionAbility": "Level of all territories is lowered by 1."
  },
  "echo": {
    "key": "echo",
    "name": "Echo",
    "jp": "エコー",
    "number": 372,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Echo",
    "editionJp": "エコー",
    "editionAbility": "Sets user's magic to 50% of target enemy Cepter's magic."
  },
  "eclipse": {
    "key": "eclipse",
    "name": "Eclipse",
    "jp": "イクリプス",
    "number": 373,
    "editions": [
      "ps2",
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
    "editionName": "Eclipse",
    "editionJp": "イクリプス",
    "editionAbility": "Target Cepter loses 20 of most numerous symbol. / Target Cepter gains 200G magic."
  },
  "elementalrage": {
    "key": "elementalrage",
    "name": "Elemental Rage",
    "jp": "エレメンタルレイジ",
    "number": 374,
    "editions": [
      "ps2",
      "saga",
      "dc"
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
    "editionName": "Elemental Rage",
    "editionJp": "エレメンタルレイジ",
    "editionAbility": "Lowers HP of all creatures whose elements differ from the territories they inhabit by 1/2."
  },
  "energyflash": {
    "key": "energyflash",
    "name": "Energy Flash",
    "jp": null,
    "number": 375,
    "editions": [
      "ps2"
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
    "editionName": "Energy Flash",
    "editionJp": null,
    "editionAbility": "Destroys all creatures on level 1 territories."
  },
  "erasure": {
    "key": "erasure",
    "name": "Erasure",
    "jp": "イレイジャー",
    "number": 376,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc"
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
    "editionName": "Erasure",
    "editionJp": "イレイジャー",
    "editionAbility": "Clears all Cepters and creatures of Enchantments."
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
    "editionAbility": "Transports user to nearest vacant land within the area. User cannot roll the die this turn."
  },
  "evilblast": {
    "key": "evilblast",
    "name": "Evil Blast",
    "jp": "イビルブラスト",
    "number": 378,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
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
    "editionName": "Evil Blast",
    "editionJp": "イビルブラスト",
    "editionAbility": "Deals 30 damage to target enemy creature."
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
    "editionAbility": "Returns 1 creature with Enchantment and no summoning conditions to owner's hand."
  },
  "exorcism": {
    "key": "exorcism",
    "name": "Exorcism",
    "jp": "エクソシズム",
    "number": 380,
    "editions": [
      "ps2",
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
    "editionName": "Exorcism",
    "editionJp": "エクソシズム",
    "editionAbility": "Clears all creatures of Enchantments in the target area. / MHP+10 to affected creatures."
  },
  "fairylight": {
    "key": "fairylight",
    "name": "Fairy Light",
    "jp": "フェアリーライト",
    "number": 381,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Fairy Light",
    "editionJp": "フェアリーライト",
    "editionAbility": "Every round, target Cepter gains (number of cards in hand x10G) magic. Effect ends when target reaches the castle."
  },
  "feast": {
    "key": "feast",
    "name": "Feast",
    "jp": "フィースト",
    "number": 382,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Feast",
    "editionJp": "フィースト",
    "editionAbility": "All Cepters gain (number of territories in their possession x50G) magic."
  },
  "find": {
    "key": "find",
    "name": "Find",
    "jp": "ファインド",
    "number": 383,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Find",
    "editionJp": "ファインド",
    "editionAbility": "User draws 1 card. / Adds Find to hand."
  },
  "fireexplosion": {
    "key": "fireexplosion",
    "name": "Fire Explosion",
    "jp": "エクスプロード",
    "number": 384,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Fire Explosion",
    "editionJp": "エクスプロード",
    "editionAbility": "Deals 20 damage to all water creatures."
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
    "editionAbility": "User rolls two dice this turn."
  },
  "fog": {
    "key": "fog",
    "name": "Fog",
    "jp": "フォッグ",
    "number": 386,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Fog",
    "editionJp": "フォッグ",
    "editionAbility": "Decreases target territory's toll value by 1/2."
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
  "forestleap": {
    "key": "forestleap",
    "name": "Forest Leap",
    "jp": "フォレストリープ",
    "number": 388,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Forest Leap",
    "editionJp": "フォレストリープ",
    "editionAbility": "Transports user to nearest earth land within the area. User cannot roll the die this turn."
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
    "editionAbility": "Places Goblin on land occupied by user if it is currently empty. / Adds Goblin's Lair to hand."
  },
  "grace": {
    "key": "grace",
    "name": "Grace",
    "jp": "グレイス",
    "number": 390,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Grace",
    "editionJp": "グレイス",
    "editionAbility": "Caster gains 15% of the total value of target Cepter's symbols in magical powers."
  },
  "gravity": {
    "key": "gravity",
    "name": "Gravity",
    "jp": null,
    "number": 391,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Gravity",
    "editionJp": null,
    "editionAbility": "All Cepters' next die roll yields a 1."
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
    "editionAbility": "Raises target territory's toll value to 1.5x. / In Battle: HP-10"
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
    "editionAbility": "MHP+10 to target creature."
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
    "editionAbility": "Locks target Cepter's die roll to 6-8 for 2 rounds."
  },
  "haunt": {
    "key": "haunt",
    "name": "Haunt",
    "jp": "ハウント",
    "number": 395,
    "editions": [
      "ps2",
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
    "editionName": "Haunt",
    "editionJp": "ハウント",
    "editionAbility": "The computer controls the target Cepter for 2 rounds."
  },
  "holyword0": {
    "key": "holyword0",
    "name": "Holy Word 0",
    "jp": "ホーリーワード0",
    "number": 396,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Holy Word 0",
    "editionJp": "ホーリーワード0",
    "editionAbility": "Target Cepter's next die roll yields a 0."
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
    "editionAbility": "Target Cepter's next die roll yields a 1."
  },
  "holyword2": {
    "key": "holyword2",
    "name": "Holy Word 2",
    "jp": "ホーリーワード2",
    "number": 398,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Holy Word 2",
    "editionJp": "ホーリーワード2",
    "editionAbility": "Target Cepter's next die roll yields a 2."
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
    "editionAbility": "Target Cepter's next die roll yields a 3."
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
    "editionAbility": "Target Cepter's next die roll yields a 6."
  },
  "holywordx": {
    "key": "holywordx",
    "name": "Holy Word X",
    "jp": "ホーリーワードX",
    "number": 401,
    "editions": [
      "ps2",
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
    "editionName": "Holy Word X",
    "editionJp": "ホーリーワードX",
    "editionAbility": "Target Cepter's next die roll yields a 10."
  },
  "icestorm": {
    "key": "icestorm",
    "name": "Ice Storm",
    "jp": "アイスストーム",
    "number": 402,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Ice Storm",
    "editionJp": "アイスストーム",
    "editionAbility": "Deals 20 damage to all fire creatures."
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
    "editionAbility": "User gains (number of creatures destroyed thus far x20G) magic, then number is reset."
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
    "editionAbility": "Transforms target territory into its owner's most numerous land type."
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
    "editionAbility": "Deals 20 damage to all creatures in target area that have already taken damage."
  },
  "invisibility": {
    "key": "invisibility",
    "name": "Invisibility",
    "jp": null,
    "number": 406,
    "editions": [
      "ps2",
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
    "editionName": "Invisibility",
    "editionJp": null,
    "editionAbility": "User's territories cannot be targeted by spells or territory abilities (except those that dispel senchant effects). Effect ends if user casts a spell."
  },
  "judgment": {
    "key": "judgment",
    "name": "Judgment",
    "jp": null,
    "number": 407,
    "editions": [
      "ps2"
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
    "editionName": "Judgment",
    "editionJp": null,
    "editionAbility": "The target Cepter (67%) or user (33%) will lose 80% of their G."
  },
  "lakeleap": {
    "key": "lakeleap",
    "name": "Lake Leap",
    "jp": "レイクリープ",
    "number": 408,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Lake Leap",
    "editionJp": "レイクリープ",
    "editionAbility": "Transports user to nearest water land within the area. User cannot roll the die this turn."
  },
  "landprotection": {
    "key": "landprotection",
    "name": "Land Protection",
    "jp": "ランドプロテクト",
    "number": 409,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Land Protection",
    "editionJp": "ランドプロテクト",
    "editionAbility": "Target territory cannot be targeted by spells or territory abilities (except those that dispel senchant effects)."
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
    "editionAbility": "Releases target territory from user's control and reverts it to magic. / Recycles to Book."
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
    "editionAbility": "Target Cepter can use creatures and items for 1/2 normal G cost but will be unable to use spells for 3 rounds."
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
    "editionAbility": "Fully recovers HP of all creatures owned by user."
  },
  "lightcraft": {
    "key": "lightcraft",
    "name": "Lightcraft",
    "jp": "ライトクラフト",
    "number": 413,
    "editions": [
      "ps2",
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
    "editionName": "Lightcraft",
    "editionJp": "ライトクラフト",
    "editionAbility": "All Cepters' books are reverted to the state they were in when the game began. / All Cepters discard all cards from current hand and draw 5 new cards."
  },
  "locust": {
    "key": "locust",
    "name": "Locust",
    "jp": "ローカスト",
    "number": 414,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Locust",
    "editionJp": "ローカスト",
    "editionAbility": "Lowers target territory's level by 1."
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
    "editionAbility": "Deals 20 damage to target enemy creature."
  },
  "magicfountain": {
    "key": "magicfountain",
    "name": "Magic Fountain",
    "jp": "ファウンテン",
    "number": 416,
    "editions": [
      "ps2",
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
    "editionName": "Magic Fountain",
    "editionJp": "ファウンテン",
    "editionAbility": "The Cepter that stops first in target territory gains 400G magic."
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
    "editionAbility": "User gains (lap number x50G) magic."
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
    "editionAbility": "MHP+5 to all creatures (up to a maximum of 80)."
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
    "editionAbility": "Adds Phantasm to all creatures in target area."
  },
  "mesmerize": {
    "key": "mesmerize",
    "name": "Mesmerize",
    "jp": "メズマライズ",
    "number": 420,
    "editions": [
      "ps2",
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
    "editionName": "Mesmerize",
    "editionJp": "メズマライズ",
    "editionAbility": "User chooses a card from target enemy Cepter's hand and uses it (other than Mesmerize)."
  },
  "meteor": {
    "key": "meteor",
    "name": "Meteor",
    "jp": "メテオ",
    "number": 421,
    "editions": [
      "ps2",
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
    "editionName": "Meteor",
    "editionJp": "メテオ",
    "editionAbility": "Target territory's level becomes 1."
  },
  "mindseeker": {
    "key": "mindseeker",
    "name": "Mind Seeker",
    "jp": "マインドシーカー",
    "number": 422,
    "editions": [
      "ps2",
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
    "editionName": "Mind Seeker",
    "editionJp": "マインドシーカー",
    "editionAbility": "User selects 1 of 6 cards in target enemy Cepter's book to destroy (without seeing it)."
  },
  "mine": {
    "key": "mine",
    "name": "Mine",
    "jp": "マイン",
    "number": 423,
    "editions": [
      "ps2",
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
    "editionName": "Mine",
    "editionJp": "マイン",
    "editionAbility": "The Cepter that stops first in target territory loses 50% of their magic."
  },
  "mistletoe": {
    "key": "mistletoe",
    "name": "Mistletoe",
    "jp": "ミスルト",
    "number": 424,
    "editions": [
      "ps2",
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
    "editionName": "Mistletoe",
    "editionJp": "ミスルト",
    "editionAbility": "User gains 50G magic each time a Cepter rolls a 5-7 for 2 rounds."
  },
  "mountainleap": {
    "key": "mountainleap",
    "name": "Mountain Leap",
    "jp": "マウンテンリープ",
    "number": 425,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Mountain Leap",
    "editionJp": "マウンテンリープ",
    "editionAbility": "Transports user to nearest fire land within the area. User cannot roll the die this turn."
  },
  "mutation": {
    "key": "mutation",
    "name": "Mutation",
    "jp": "ミューテーション",
    "number": 426,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "senchant",
    "fx": "death",
    "pattern": "target_strike",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "durationMs": 680,
    "editionName": "Mutation",
    "editionJp": "ミューテーション",
    "editionAbility": "MHP+20 to target creature (up to a maximum of 80). / Adds Poison."
  },
  "pain": {
    "key": "pain",
    "name": "Pain",
    "jp": "ペイン",
    "number": 427,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Pain",
    "editionJp": "ペイン",
    "editionAbility": "Target enemy Cepter loses 100G magic."
  },
  "parasite": {
    "key": "parasite",
    "name": "Parasite",
    "jp": "パラサイト",
    "number": 428,
    "editions": [
      "ps2",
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
    "editionName": "Parasite",
    "editionJp": "パラサイト",
    "editionAbility": "Target creature's owner loses 100G magic at the end of battle."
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
    "editionAbility": "Target territory cannot be invaded. / Target territory's toll value becomes 0."
  },
  "permission": {
    "key": "permission",
    "name": "Permission",
    "jp": "パーミッション",
    "number": 430,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Permission",
    "editionJp": "パーミッション",
    "editionAbility": "User gets clearance from all forts."
  },
  "phantasm": {
    "key": "phantasm",
    "name": "Phantasm",
    "jp": "ファンタズム",
    "number": 431,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Phantasm",
    "editionJp": "ファンタズム",
    "editionAbility": "Target creature's HP and MHP cannot be altered by spells or territory abilities."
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
    "editionAbility": "Adds Poison to all creatures in target area."
  },
  "plainleap": {
    "key": "plainleap",
    "name": "Plain Leap",
    "jp": "プレーンリープ",
    "number": 433,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Plain Leap",
    "editionJp": "プレーンリープ",
    "editionAbility": "Transports user to nearest air land within the area. User cannot roll the die this turn."
  },
  "polymorph": {
    "key": "polymorph",
    "name": "Polymorph",
    "jp": "ポリモーフ",
    "number": 434,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Polymorph",
    "editionJp": "ポリモーフ",
    "editionAbility": "Transforms target creature into a random different creature."
  },
  "pressure": {
    "key": "pressure",
    "name": "Pressure",
    "jp": "プレッシャー",
    "number": 435,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
    "editionName": "Pressure",
    "editionJp": "プレッシャー",
    "editionAbility": "Lowers the value of all symbols by 30%."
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
    "editionAbility": "User draws 1 card of specified type from their book."
  },
  "punisher": {
    "key": "punisher",
    "name": "Punisher",
    "jp": "パニッシャー",
    "number": 437,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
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
    "editionName": "Punisher",
    "editionJp": "パニッシャー",
    "editionAbility": "Deals 20 damage to all creatures in territories with Enchantments."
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
    "editionAbility": "Forces any Cepter that steps onto target territory to stop. Effect ends when triggered or after 2 rounds."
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
    "editionAbility": "Transforms target territory into a multi land."
  },
  "raisedead": {
    "key": "raisedead",
    "name": "Raise Dead",
    "jp": "レイズデッド",
    "number": 440,
    "editions": [
      "ps2",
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
    "editionName": "Raise Dead",
    "editionJp": "レイズデッド",
    "editionAbility": "Returns last destroyed creature to hand. / Recycles to Book."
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
    "editionAbility": "Destroys all cards of magic 100G and up from all Cepters' hands."
  },
  "regeneration": {
    "key": "regeneration",
    "name": "Regeneration",
    "jp": "リジェネレート",
    "number": 442,
    "editions": [
      "ps2",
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
    "editionName": "Regeneration",
    "editionJp": "リジェネレート",
    "editionAbility": "In battle, HP+20 and Regenerates to target creature."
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
    "editionAbility": "User discards all cards from current hand and draws an equal number of new cards from their book."
  },
  "reinforce": {
    "key": "reinforce",
    "name": "Reinforce",
    "jp": "レインフォース",
    "number": 444,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Reinforce",
    "editionJp": "レインフォース",
    "editionAbility": "ST+10 to all creatures in target area (up to a maximum of 80)."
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
    "editionAbility": "Exchanges creatures in 2 of user's territories. / Recycles to Book."
  },
  "removecurse": {
    "key": "removecurse",
    "name": "Remove Curse",
    "jp": "リムーブカース",
    "number": 446,
    "editions": [
      "ps2",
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
    "editionName": "Remove Curse",
    "editionJp": "リムーブカース",
    "editionAbility": "Removes Enchantment from target creature (territory)."
  },
  "replace": {
    "key": "replace",
    "name": "Replace",
    "jp": "リプレイス",
    "number": 447,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Replace",
    "editionJp": "リプレイス",
    "editionAbility": "Exchanges target creature with another from its owner's hand."
  },
  "revelation": {
    "key": "revelation",
    "name": "Revelation",
    "jp": "リベレーション",
    "number": 448,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Revelation",
    "editionJp": "リベレーション",
    "editionAbility": "Adds Enlightenment to user for 2 rounds."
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
  "ruin": {
    "key": "ruin",
    "name": "Ruin",
    "jp": "ルイン",
    "number": 450,
    "editions": [
      "ps2",
      "dc"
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
    "editionName": "Ruin",
    "editionJp": "ルイン",
    "editionAbility": "Destroys all spell cards in the target enemy Cepter's hand and the user's."
  },
  "rust": {
    "key": "rust",
    "name": "Rust",
    "jp": "ラスト",
    "number": 451,
    "editions": [
      "ps2",
      "dc"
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
    "editionName": "Rust",
    "editionJp": "ラスト",
    "editionAbility": "Destroys all item cards in the target enemy Cepter's hand."
  },
  "scourge": {
    "key": "scourge",
    "name": "Scourge",
    "jp": null,
    "number": 452,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Scourge",
    "editionJp": null,
    "editionAbility": "Decreases magic of all Cepters with Enchantments by 30%."
  },
  "sculpture": {
    "key": "sculpture",
    "name": "Sculpture",
    "jp": "スカルプチャー",
    "number": 453,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Sculpture",
    "editionJp": "スカルプチャー",
    "editionAbility": "Transforms all creatures in target area with MHP of 30 and under into Statues."
  },
  "selenear": {
    "key": "selenear",
    "name": "Selenear",
    "jp": "セレニア",
    "number": 454,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Selenear",
    "editionJp": "セレニア",
    "editionAbility": "User gains G= (# of user's earth territories x100G) magic."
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
    "editionAbility": "Target creature is destroyed at Battle End."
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
    "editionAbility": "User chooses a non-creature card from target enemy Cepter's hand and destroys it."
  },
  "shine": {
    "key": "shine",
    "name": "Shine",
    "jp": "シャイン",
    "number": 457,
    "editions": [
      "ps2",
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
    "editionName": "Shine",
    "editionJp": "シャイン",
    "editionAbility": "Raises the value of all symbols by 50% for 2 rounds."
  },
  "shrink": {
    "key": "shrink",
    "name": "Shrink",
    "jp": "シュリンク",
    "number": 458,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Shrink",
    "editionJp": "シュリンク",
    "editionAbility": "MHP-10 to target enemy creature."
  },
  "silence": {
    "key": "silence",
    "name": "Silence",
    "jp": "サイレンス",
    "number": 459,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Silence",
    "editionJp": "サイレンス",
    "editionAbility": "Prevents target enemy Cepter from using creature cards for 2 rounds."
  },
  "simulacrum": {
    "key": "simulacrum",
    "name": "Simulacrum",
    "jp": "シミュラクラム",
    "number": 460,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Simulacrum",
    "editionJp": "シミュラクラム",
    "editionAbility": "Target creature neutralizes all non-scroll attack damage in battle. User loses (amount of neutralized damage x3G) magic."
  },
  "sink": {
    "key": "sink",
    "name": "Sink",
    "jp": "シンク",
    "number": 461,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Sink",
    "editionJp": "シンク",
    "editionAbility": "Transforms target territory into a water land."
  },
  "slow": {
    "key": "slow",
    "name": "Slow",
    "jp": "スロウ",
    "number": 462,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Slow",
    "editionJp": "スロウ",
    "editionAbility": "Locks target Cepter's die roll to 1-3 for 2 rounds."
  },
  "soltis": {
    "key": "soltis",
    "name": "Soltis",
    "jp": "ソルティス",
    "number": 463,
    "editions": [
      "ps2",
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
    "editionName": "Soltis",
    "editionJp": "ソルティス",
    "editionAbility": "User chooses 1 effect among 7 possible choices."
  },
  "sonicwave": {
    "key": "sonicwave",
    "name": "Sonic Wave",
    "jp": "ソニックウェイブ",
    "number": 464,
    "editions": [
      "ps2",
      "saga",
      "2012",
      "dc"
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
    "editionName": "Sonic Wave",
    "editionJp": "ソニックウェイブ",
    "editionAbility": "Deals 20 damage to all creatures with Attacks First ability."
  },
  "soulhunt": {
    "key": "soulhunt",
    "name": "Soul Hunt",
    "jp": "ソウルハント",
    "number": 465,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Soul Hunt",
    "editionJp": "ソウルハント",
    "editionAbility": "User gains (target creature's MHP x5G) magic if target creature is destroyed by a spell or territory ability."
  },
  "soulsteal": {
    "key": "soulsteal",
    "name": "Soul Steal",
    "jp": "ソウルスチール",
    "number": 466,
    "editions": [
      "ps2",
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
    "editionName": "Soul Steal",
    "editionJp": "ソウルスチール",
    "editionAbility": "User gains G= (# of destroyed creatures x50G) magic for 3 rounds."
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
    "editionAbility": "Target creature can travel to any vacant land within the area when moving."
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
    "editionAbility": "User chooses a card from target Cepter's hand and destroys it. / Target Cepter gains 150G magic."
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
    "editionAbility": "Lowers level of target enemy Cepter's highest-level territory by 1."
  },
  "suppression": {
    "key": "suppression",
    "name": "Suppression",
    "jp": "サプレッション",
    "number": 471,
    "editions": [
      "ps2",
      "saga",
      "dc"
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
    "editionName": "Suppression",
    "editionJp": "サプレッション",
    "editionAbility": "User selects one spell card from target Cepter's hand, then destroys all instances of this card in all Cepters' hands and books."
  },
  "telegnosis": {
    "key": "telegnosis",
    "name": "Telegnosis",
    "jp": null,
    "number": 472,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012"
    ],
    "category": "senchant",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Telegnosis",
    "editionJp": null,
    "editionAbility": "Adds Enlightenment to user until next round. / Recycles to Book."
  },
  "telekinesis": {
    "key": "telekinesis",
    "name": "Telekinesis",
    "jp": "テレキネシス",
    "number": 473,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Telekinesis",
    "editionJp": "テレキネシス",
    "editionAbility": "Moves target creature 1 space."
  },
  "teleport": {
    "key": "teleport",
    "name": "Teleport",
    "jp": "テレポート",
    "number": 474,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Teleport",
    "editionJp": "テレポート",
    "editionAbility": "Transports target Cepter to nearest special land (fort, temple, etc.). User cannot roll the die this turn."
  },
  "temperance": {
    "key": "temperance",
    "name": "Temperance",
    "jp": "テンパランス",
    "number": 475,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Temperance",
    "editionJp": "テンパランス",
    "editionAbility": "MHP=30 to target creature."
  },
  "tempest": {
    "key": "tempest",
    "name": "Tempest",
    "jp": "テンペスト",
    "number": 476,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "mflash",
    "fx": "bolt",
    "pattern": "board_wave",
    "palette": [
      "#ffffff",
      "#fff480",
      "#e89800"
    ],
    "durationMs": 920,
    "editionName": "Tempest",
    "editionJp": "テンペスト",
    "editionAbility": "Deals 20 damage to all creatures."
  },
  "thornfetter": {
    "key": "thornfetter",
    "name": "Thorn Fetter",
    "jp": null,
    "number": 477,
    "editions": [
      "ps2",
      "2012"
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
    "editionName": "Thorn Fetter",
    "editionJp": null,
    "editionAbility": "Target creature cannot be moved normally. / Battle End: HP-20."
  },
  "thunderstorm": {
    "key": "thunderstorm",
    "name": "Thunder Storm",
    "jp": "サンダーストーム",
    "number": 478,
    "editions": [
      "ps2",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "category": "mflash",
    "fx": "bolt",
    "pattern": "board_wave",
    "palette": [
      "#ffffff",
      "#fff480",
      "#e89800"
    ],
    "durationMs": 920,
    "editionName": "Thunder Storm",
    "editionJp": "サンダーストーム",
    "editionAbility": "Deals 20 damage to all earth creatures."
  },
  "torture": {
    "key": "torture",
    "name": "Torture",
    "jp": "トーチャー",
    "number": 479,
    "editions": [
      "ps2",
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
    "editionName": "Torture",
    "editionJp": "トーチャー",
    "editionAbility": "Every round, target Cepter loses (number of spell cards in hand x20G) magic. Effect ends when target reaches the castle."
  },
  "triumph": {
    "key": "triumph",
    "name": "Triumph",
    "jp": "トライアンフ",
    "number": 480,
    "editions": [
      "ps2",
      "saga",
      "begins",
      "2012",
      "dc"
    ],
    "category": "senchant",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Triumph",
    "editionJp": "トライアンフ",
    "editionAbility": "User's next lap bonus is increased to 1.5x. Effect ends when user reaches the castle."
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
    "editionAbility": "Transforms target creature into a predetermined Defensive creature of the same element."
  },
  "upheaval": {
    "key": "upheaval",
    "name": "Upheaval",
    "jp": "アップヒーバル",
    "number": 482,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Upheaval",
    "editionJp": "アップヒーバル",
    "editionAbility": "Transforms target territory into a fire land."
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
    "editionAbility": "In battle, ST & HP+20 to target creature."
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
    "editionAbility": "No effects or abilities can be used during battle on the target territory."
  },
  "waste": {
    "key": "waste",
    "name": "Waste",
    "jp": "ウェイスト",
    "number": 485,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Waste",
    "editionJp": "ウェイスト",
    "editionAbility": "Target enemy Cepter's creature and item cards cost double magic until target reaches the castle."
  },
  "weakness": {
    "key": "weakness",
    "name": "Weakness",
    "jp": "ウィークネス",
    "number": 486,
    "editions": [
      "ps2",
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
    "editionName": "Weakness",
    "editionJp": "ウィークネス",
    "editionAbility": "ST=0 to target creature."
  },
  "weathering": {
    "key": "weathering",
    "name": "Weathering",
    "jp": "ウェザリング",
    "number": 487,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Weathering",
    "editionJp": "ウェザリング",
    "editionAbility": "Transforms target territory into a air land."
  },
  "wildgrowth": {
    "key": "wildgrowth",
    "name": "Wild Growth",
    "jp": "ワイルドグロース",
    "number": 488,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Wild Growth",
    "editionJp": "ワイルドグロース",
    "editionAbility": "Transforms target territory into a earth land."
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
    "editionAbility": "User draws 2 card from their book."
  },
  "wing": {
    "key": "wing",
    "name": "Wing",
    "jp": "ウィング",
    "number": 490,
    "editions": [
      "ps2",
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
    "editionName": "Wing",
    "editionJp": "ウィング",
    "editionAbility": "In battle, target creature ST+20 and Attacks First."
  },
  "wizardeye": {
    "key": "wizardeye",
    "name": "Wizard Eye",
    "jp": null,
    "number": 491,
    "editions": [
      "ps2"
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
    "editionName": "Wizard Eye",
    "editionJp": null,
    "editionAbility": "User views the top 6 cards in target Cepter's book. / Adds Wizard Eye to hand."
  },
  "wordofrecall": {
    "key": "wordofrecall",
    "name": "Word of Recall",
    "jp": "リコール",
    "number": 492,
    "editions": [
      "ps2",
      "saga",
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
    "editionName": "Word of Recall",
    "editionJp": "リコール",
    "editionAbility": "Transports target Cepter straight to castle. User cannot roll the die this turn."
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
    root.CepterBattleScript_PS2 = api;
    root.CepterEditionBattleScripts = root.CepterEditionBattleScripts || {};
    root.CepterEditionBattleScripts['ps2'] = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
