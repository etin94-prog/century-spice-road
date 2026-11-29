// 컬드셉트 익스팬션 (PlayStation 1, 1999) — Dedicated Card Battle Motion & Visual Choreography Script
// Cards: 361 (Creatures: 178, Items: 88, Spells: 95, Missing: 0)
// Visual Theme: ps1_gothic_glow | HUD: classic_bottom_bars
(function (root) {
  'use strict';

  const EDITION_PROFILE = {
  "id": "ps1",
  "title": "컬드셉트 익스팬션 (PlayStation 1, 1999)",
  "year": 1999,
  "platform": "PlayStation 1",
  "visualTheme": {
    "paletteMode": "ps1_gothic_glow",
    "cardIdleAngleDeg": 3,
    "entryStyle": "flip_slide_ps1",
    "vsPlateStyle": "metallic_frame_fold",
    "hitStopScale": 0.95,
    "cameraZoomScale": 1,
    "finisherSlowMo": {
      "enabled": true,
      "factor": 0.42,
      "durationMs": 350
    },
    "hudStyle": "classic_bottom_bars",
    "backdropTint": "contrast(1.06) brightness(0.96)",
    "signatureFx": [
      "additive_light_beam",
      "polygon_shard_burst",
      "gothic_sigil"
    ]
  },
  "editionMechanics": [
    "익스팬션 플러스 361장 구성 + PS1 특유 가산혼합(Additive) 광선 이펙트",
    "장비 공개 시 반투명 광채 플레어 + 클래식 파괴 폴리곤 파편",
    "초대 새턴 대비 강화된 타격 플래시와 다각형 3D 반사막"
  ],
  "counts": {
    "creatures": 178,
    "items": 88,
    "spells": 95,
    "total": 361,
    "rawCount": 361,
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
  "unseenstalker": {
    "key": "unseenstalker",
    "name": "UnseenStalker",
    "jp": "アンシーン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 20,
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
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": -2,
      "shakePx": 8,
      "shakeMs": 260,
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
    "editionName": "UnseenStalker",
    "editionJp": "アンシーン",
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "無効化[通常攻撃]"
  },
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
    "editionName": "AmberMosquito",
    "editionJp": "アンバーモス",
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "変身[ティラノサウルスかG・ラット]"
  },
  "etherealqueen": {
    "key": "etherealqueen",
    "name": "EtherealQueen",
    "jp": "イサークイーン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
    "triggers": [],
    "editionName": "EtherealQueen",
    "editionJp": "イサークイーン",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "HP=全敵領地の数×10"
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
    "editionAbility": "-"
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
    "editionAbility": "援護 ; 即死[ 不死 ・60%]"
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
    "editionAbility": "後手"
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
    "editionAbility": "即死[ 人 ・30%]"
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
    "editionAbility": "アイテム盗み"
  },
  "shade": {
    "key": "shade",
    "name": "Shade",
    "jp": "シェイド",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 40,
    "hp": 20,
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
      }
    ],
    "editionName": "Shade",
    "editionJp": "シェイド",
    "editionSt": 40,
    "editionHp": 20,
    "editionAbility": "先制 ; STドレイン[1/2]"
  },
  "giantcrawler": {
    "key": "giantcrawler",
    "name": "GiantCrawler",
    "jp": "G・クローラー",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 30,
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
      }
    ],
    "editionName": "GiantCrawler",
    "editionJp": "G・クローラー",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "即死[ 植物 ・60%]"
  },
  "giantsnake": {
    "key": "giantsnake",
    "name": "GiantSnake",
    "jp": "G・スネーク",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 30,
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
    "triggers": [],
    "editionName": "GiantSnake",
    "editionJp": "G・スネーク",
    "editionSt": 30,
    "editionHp": 20,
    "editionAbility": "攻撃成功時、 人  獣  竜 の敵に 呪い \"衰弱\""
  },
  "giantspider": {
    "key": "giantspider",
    "name": "Giant Spider",
    "jp": "G・スパイダー",
    "number": null,
    "editions": [
      "begins",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 10,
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
        "phase": "on_hit",
        "type": "inflict_paralysis",
        "callout": "마비",
        "fx": "bolt"
      }
    ],
    "editionName": "GiantSpider",
    "editionJp": "G・スパイダー",
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "攻撃成功時、 人  獣 の敵に 呪い \"戦闘行動不可\""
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
    "editionName": "GiantRat",
    "editionJp": "G・ラット",
    "editionSt": 20,
    "editionHp": 10,
    "editionAbility": "先制"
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
    "editionHp": 30,
    "editionAbility": "再生"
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
    "editionName": "SteamGear",
    "editionJp": "スチームギア",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "通行料変化[1/2]"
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
    "editionAbility": "戦闘後、HP-20"
  },
  "chupacabra": {
    "key": "chupacabra",
    "name": "ChupaCabra",
    "jp": "チュパカブラ",
    "number": null,
    "editions": [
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
    "editionName": "ChupaCabra",
    "editionJp": "チュパカブラ",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "HPドレイン"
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
    "editionHp": 20,
    "editionAbility": "反射[通常攻撃]"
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
    "editionAbility": "変身[敵と同じクリーチャー]"
  },
  "dragonoid": {
    "key": "dragonoid",
    "name": "Dragonoid",
    "jp": "ドラゴノイド",
    "number": null,
    "editions": [
      "2012",
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 30,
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
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Dragonoid",
    "editionJp": "ドラゴノイド",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "援護 ; 全アイテム使用可"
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
    "editionAbility": "先制 ; 巻物強打"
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
    "editionAbility": "ダメージの30%を自分で受ける"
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
    "editionName": "BattlegearAlpha",
    "editionJp": "バトルギアα",
    "editionSt": 40,
    "editionHp": 20,
    "editionAbility": "援護 ; 合体[バトルギアα] ; 無効化[巻物]"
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
    "editionName": "BattlegearBeta",
    "editionJp": "バトルギアβ",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "援護 ; 合体[バトルギアα] ; 無効化[巻物]"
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
    "editionAbility": "変身[ランダム]"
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
    "editionAbility": "援護 ; 魔力奪取[敵に与えたダメージ×G2]"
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
    "editionName": "BundleGear",
    "editionJp": "バンドルギア",
    "editionSt": 60,
    "editionHp": 70,
    "editionAbility": "無効化[巻物] ; 防魔"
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
  "hoodlum": {
    "key": "hoodlum",
    "name": "Hoodlum",
    "jp": "フードラム",
    "number": null,
    "editions": [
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
    "editionName": "Hoodlum",
    "editionJp": "フードラム",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "弱打[ST40以上]"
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
    "editionHp": 40,
    "editionAbility": "応援[ 無 ・HP+20]"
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
    "editionName": "HornedChameleon",
    "editionJp": "ホーンカメレオン",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "どの属性の地形からも地形効果を得る"
  },
  "hobgoblin": {
    "key": "hobgoblin",
    "name": "Hobgoblin",
    "jp": "ホブゴブリン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "neutral",
    "st": 30,
    "hp": 40,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.8,
      "shakePx": 7,
      "shakeMs": 250,
      "chromaticPx": 1.5
    },
    "triggers": [],
    "editionName": "Hobgoblin",
    "editionJp": "ホブゴブリン",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "-"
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
    "editionAbility": "強打[ 水  地 ] ; 無効化[ 火  風 ]"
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
    "editionName": "MysticEgg",
    "editionJp": "ミスティエッグ",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "使用アイテムによって変身"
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
    "editionName": "LittleGray",
    "editionJp": "リトルグレイ",
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "強制移動[50%]"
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
    "editionName": "LunaticHare",
    "editionJp": "ルナティックヘア",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "戦闘後、敵のSTとMHPを交換"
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
    "editionAbility": "即死[ 人  獣 ・60%] ; 自壊"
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
    "editionAbility": "強制変化[60%・ウルフ]"
  },
  "acheron": {
    "key": "acheron",
    "name": "Acheron",
    "jp": "アケローン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 10,
    "hp": 50,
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
        "phase": "battle_start",
        "type": "destroy_item",
        "callout": "장비 파괴",
        "fx": "shatter"
      }
    ],
    "editionName": "Acheron",
    "editionJp": "アケローン",
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "防御型 ; カード破壊[ランダム]"
  },
  "ashura": {
    "key": "ashura",
    "name": "Ashura",
    "jp": "アシュラ",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 30,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.6,
      "shakePx": 11,
      "shakeMs": 340,
      "chromaticPx": 2.5
    },
    "triggers": [],
    "editionName": "Ashura",
    "editionJp": "アシュラ",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "領地を守るか奪うかした場合、敵に 呪い \"歩行逆転\""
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
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "後手 ; 巻物強打 ; 代償[HP×G2]"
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
    "editionJp": "ヴァルキリー",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "援護 ; 先制 ; 敵破壊時、ST+10"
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
    "editionName": "WillOTheWisp",
    "editionJp": "ウィルオウィスプ",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "後手 ; 魔力奪取[HP×G2]"
  },
  "elderdragon": {
    "key": "elderdragon",
    "name": "ElderDragon",
    "jp": "エルダードラゴン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 60,
    "hp": 80,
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
    "editionName": "ElderDragon",
    "editionJp": "エルダードラゴン",
    "editionSt": 60,
    "editionHp": 80,
    "editionAbility": "応援[ 竜 ・ST+10] ; 代償[G100]"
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
    "editionName": "OldWillow",
    "editionJp": "オールドウィロウ",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "防御型 ; 足どめ[ 火 ]"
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
    "editionName": "GasCloud",
    "editionJp": "ガスクラウド",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "無効化[1/2]"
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
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "先制 ; 周回ごとにST+10"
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
    "editionName": "CaitSith",
    "editionJp": "ケットシー",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "無効化[ST40以上] ; 防魔"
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
    "editionHp": 40,
    "editionAbility": "戦闘後、ST-10"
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
    "editionAbility": "-"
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
    "editionAbility": "ダメージ吸収[ 火 ]"
  },
  "juggernaut": {
    "key": "juggernaut",
    "name": "Juggernaut",
    "jp": "ジャガーノート",
    "number": null,
    "editions": [
      "begins",
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 30,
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
      "impact": "hit"
    },
    "hitRhythmMs": [
      0
    ],
    "hitCount": 1,
    "weight": "medium",
    "camera": {
      "zoom": 1.18,
      "tiltDeg": 3.4,
      "shakePx": 16,
      "shakeMs": 480,
      "chromaticPx": 3.5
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
    "editionName": "Juggernaut",
    "editionJp": "ジャガーノート",
    "editionSt": 30,
    "editionHp": 60,
    "editionAbility": "強打[ST40以上] ; 周回回復不可"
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
    "editionAbility": "援護 ; 巻物強打"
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
    "editionName": "SonAscetic",
    "editionJp": "ソン=ギョウジャ",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "援護 ; 援護クリーチャーの能力を使う"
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
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "侵略時ST+10、防御時HP+10"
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
    "editionAbility": "先制"
  },
  "drainroper": {
    "key": "drainroper",
    "name": "DrainRoper",
    "jp": "ドレインローパー",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 20,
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
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "DrainRoper",
    "editionJp": "ドレインローパー",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "防御型 ; HPドレイン"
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
    "editionName": "BaAl",
    "editionJp": "バ=アル",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "先制 ; 代償[G100]"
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
    "editionName": "BarrowWight",
    "editionJp": "バロウワイト",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "攻撃成功時、 人  獣 の敵に 呪い \"通行料無効\""
  },
  "bandicoot": {
    "key": "bandicoot",
    "name": "Bandicoot",
    "jp": "バンディクート",
    "number": null,
    "editions": [
      "ps1"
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
        "phase": "on_defend",
        "type": "reflect",
        "callout": "반사",
        "fx": "reflect"
      }
    ],
    "editionName": "Bandicoot",
    "editionJp": "バンディクート",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "反射[1/2]"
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
    "editionName": "PillarOfFlame",
    "editionJp": "ピラーフレイム",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "防御型"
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
    "editionName": "FireGiant",
    "editionJp": "F・ジャイアント",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "強打[ 水 ]"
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
    "editionName": "FireDrake",
    "editionJp": "ファイアドレイク",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "侵略時ST+20"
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
    "editionAbility": "復活"
  },
  "blastsphere": {
    "key": "blastsphere",
    "name": "BlastSphere",
    "jp": "ブラストスフィア",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 10,
    "hp": 50,
    "motion": "ram_charge",
    "prop": null,
    "propStyle": "none",
    "fx": "magic",
    "secondaryFx": null,
    "palette": [
      "#fff8d0",
      "#ff9830",
      "#d82818"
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
    "editionName": "BlastSphere",
    "editionJp": "ブラストスフィア",
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "道連れ[HP20以下・対戦相手と隣接領地]"
  },
  "flameweevil": {
    "key": "flameweevil",
    "name": "FlameWeevil",
    "jp": "フレイムウィビル",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
    "triggers": [],
    "editionName": "FlameWeevil",
    "editionJp": "フレイムウィビル",
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "ST+フレイムウィビル配置数×10"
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
    "editionName": "FlameLord",
    "editionJp": "フレイムロード",
    "editionSt": 70,
    "editionHp": 70,
    "editionAbility": "巻物強打 ; 応援[ 火 ・ST+10] ; 代償[G100]"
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
    "editionName": "HellHound",
    "editionJp": "ヘルハウンド",
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "弱打[ 水 ]"
  },
  "homunculus": {
    "key": "homunculus",
    "name": "Homunculus",
    "jp": "ホムンクルス",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "fire",
    "st": 10,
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
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      }
    ],
    "editionName": "Homunculus",
    "editionJp": "ホムンクルス",
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "3回戦闘後、フレイムロードに変身"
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
    "editionAbility": "ST=HP"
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
  "radon": {
    "key": "radon",
    "name": "Radon",
    "jp": "ラドーン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
      }
    ],
    "editionName": "Radon",
    "editionJp": "ラドーン",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "即死[ 火  風 ・30%]"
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
    "editionName": "WallOfIce",
    "editionJp": "アイスウォール",
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "防御型 ; HP+20"
  },
  "icesalamander": {
    "key": "icesalamander",
    "name": "IceSalamander",
    "jp": "サラマンダー・I",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "water",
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
    "triggers": [],
    "editionName": "IceSalamander",
    "editionJp": "I・サラマンダー",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "ダメージ吸収[ 火 ]"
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
    "editionAbility": "HP=クリーチャー破壊数×5"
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
    "editionAbility": "HP= 水 自領地数×20 ; 無効化[ 水 ]"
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
    "editionAbility": "援護 ; 巻物強打"
  },
  "charybdis": {
    "key": "charybdis",
    "name": "Charybdis",
    "jp": "カリブディス",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 0,
    "hp": 60,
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
    "weight": "light",
    "camera": {
      "zoom": 1.11,
      "tiltDeg": 1.4,
      "shakePx": 9,
      "shakeMs": 300,
      "chromaticPx": 2.2
    },
    "triggers": [],
    "editionName": "Charybdis",
    "editionJp": "カリブディス",
    "editionSt": 0,
    "editionHp": 60,
    "editionAbility": "ST=戦闘領地レベル×20"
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
    "editionName": "KingTortoise",
    "editionJp": "キングトータス",
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "後手"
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
    "editionHp": 60,
    "editionAbility": "無効化[ 無 ] ; ST- 火 敵領地数×10"
  },
  "crustacea": {
    "key": "crustacea",
    "name": "Crustacea",
    "jp": "クラステ",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 20,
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
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Crustacea",
    "editionJp": "クラステ",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "貫通"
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
    "editionAbility": "足どめ[ 水 ]"
  },
  "seamonk": {
    "key": "seamonk",
    "name": "SeaMonk",
    "jp": "シーモンク",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 30,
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
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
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
    "editionName": "SeaMonk",
    "editionJp": "シーモンク",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "マヒ化[ 人 ] ; 無効化[ 人 ] ; 巻物強打"
  },
  "geophage": {
    "key": "geophage",
    "name": "Geophage",
    "jp": "ジオファーグ",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
    "editionName": "Geophage",
    "editionJp": "ジオファーグ",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "即死[ 地 ・30%]"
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
    "editionName": "GiantAmoeba",
    "editionJp": "G・アメーバ",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "無効化[ 火  地 ]"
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
    "editionName": "GiantEel",
    "editionJp": "G・イール",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "無効化[ 風 ]"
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
    "editionAbility": "ST&HP= 水 自護符数"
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
    "editionName": "StormGiant",
    "editionJp": "S・ジャイアント",
    "editionSt": 40,
    "editionHp": 60,
    "editionAbility": "強打[ 火 ]"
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
    "editionAbility": "巻物強打 ; 応援[ 水 ・ST+10] ; 代償[G100]"
  },
  "deepspawn": {
    "key": "deepspawn",
    "name": "DeepSpawn",
    "jp": "ディープスポーン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 10,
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
    "weight": "light",
    "camera": {
      "zoom": 1.1,
      "tiltDeg": 1.6,
      "shakePx": 9,
      "shakeMs": 290,
      "chromaticPx": 2
    },
    "triggers": [],
    "editionName": "DeepSpawn",
    "editionJp": "ディープスポーン",
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "防御型 ; 領地を守った場合、敵に 呪い \"バインド\""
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
    "editionHp": 40,
    "editionAbility": "無効化[ 火 ] ; 魅了[ 人 ・60%]"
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
    "editionAbility": "水 で戦闘中、HP+領地レベル×5"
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
    "editionAbility": "援護"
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
    "editionAbility": "再生[戦闘地が 火 以外]"
  },
  "deadlyfungus": {
    "key": "deadlyfungus",
    "name": "DeadlyFungus",
    "jp": "ファンガス",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 20,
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
    "triggers": [],
    "editionName": "DeadlyFungus",
    "editionJp": "ファンガス",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "防御型 ; 戦闘後、MHP+10"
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
    "editionName": "BloodyPudding",
    "editionJp": "ブラッドプリン",
    "editionSt": 10,
    "editionHp": 10,
    "editionAbility": "援護 ; 戦闘前、MHP+援護クリーチャーのHP"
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
    "editionAbility": "後手 ; 代償[手札1枚]"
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
    "editionAbility": "-"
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
    "editionName": "MadClown",
    "editionJp": "マッドクラウン",
    "editionSt": 10,
    "editionHp": 20,
    "editionAbility": "応援[自クリーチャー・HP+10]"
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
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "ST&HP=敵手札数×10"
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
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "強制変化[60%・ストーンウォール]"
  },
  "lionsmane": {
    "key": "lionsmane",
    "name": "LionsMane",
    "jp": "ライオンメイン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "water",
    "st": 20,
    "hp": 50,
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
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      }
    ],
    "editionName": "LionsMane",
    "editionJp": "ライオンメイン",
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "防御型 ; 即死[ST40以上の 人  獣  竜 ]"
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
    "editionJp": "リヴァイアサン",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "土地変性[ 水 ]"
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
    "editionHp": 30,
    "editionAbility": "先制"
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
    "editionHp": 40,
    "editionAbility": "先制 ; ST=自手札数×10"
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
    "editionAbility": "カード破壊[ランダム]"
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
    "editionHp": 60,
    "editionAbility": "奇数R時HP=60、偶数R時HP=30"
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
    "editionJp": "ヴァンパイア",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "先制 ; HPドレイン"
  },
  "ooze": {
    "key": "ooze",
    "name": "Ooze",
    "jp": "ウーズ",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 10,
    "hp": 40,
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
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "Ooze",
    "editionJp": "ウーズ",
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "無効化[1/2]"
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
    "editionName": "WoodFolk",
    "editionJp": "ウッドフォーク",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "援護"
  },
  "ormechead": {
    "key": "ormechead",
    "name": "OrmecHead",
    "jp": "オルメクヘッド",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 0,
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
      }
    ],
    "editionName": "OrmecHead",
    "editionJp": "オルメクヘッド",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "無効化 ; 戦闘後、HP-10"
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
    "editionAbility": "先制 ; 配置時、ST=50"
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
    "editionAbility": "援護 ; 反射[巻物]"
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
    "editionAbility": "攻撃成功時、 人  獣  竜 の敵に 呪い \"戦闘行動不可\" ; 敵破壊時、再生"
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
    "editionName": "GreenMold",
    "editionJp": "グリーンモールド",
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "防御型 ; 再生"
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
    "editionAbility": "2回攻撃"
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
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "ST+ 獣 配置数×5"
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
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "強制変化[60%・ストーンウォール]"
  },
  "sandman": {
    "key": "sandman",
    "name": "Sandman",
    "jp": "サンドマン",
    "number": null,
    "editions": [
      "begins",
      "2012",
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
        "phase": "idle",
        "type": "anti_spell",
        "callout": "주문 내성",
        "fx": "ward"
      }
    ],
    "editionName": "Sandman",
    "editionJp": "サンドマン",
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "防魔 ; 無効化[巻物]"
  },
  "giantslug": {
    "key": "giantslug",
    "name": "GiantSlug",
    "jp": "G・スラッグ",
    "number": null,
    "editions": [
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
        "type": "last_strike",
        "callout": "후공",
        "fx": "ash"
      },
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "GiantSlug",
    "editionJp": "G・スラッグ",
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "後手 ; 強打[ 植物 ]"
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
    "editionName": "WallOfStone",
    "editionJp": "ストーンウォール",
    "editionSt": 0,
    "editionHp": 60,
    "editionAbility": "防御型"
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
    "editionName": "DarkElf",
    "editionJp": "ダークエルフ",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "先制 ; 強打[ 人 ]"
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
    "editionName": "DarkMaster",
    "editionJp": "ダークマスター",
    "editionSt": 60,
    "editionHp": 80,
    "editionAbility": "巻物強打 ; 応援[ 地 ・ST+10] ; 代償[G100]"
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
    "editionName": "TigerBeetle",
    "editionJp": "タイガービートル",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "-"
  },
  "deedum": {
    "key": "deedum",
    "name": "DeeDum",
    "jp": "ディー・ダム",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
        "phase": "on_defend",
        "type": "neutralize",
        "callout": "무효",
        "fx": "ward"
      }
    ],
    "editionName": "DeeDum",
    "editionJp": "ディー・ダム",
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "無効化[10の位が奇数のダメージ]"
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
    "editionName": "DeathGaze",
    "editionJp": "デスゲイズ",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "無効化[巻物] ; 抹消[対戦相手・60%]"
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
    "editionName": "TaoTieh",
    "editionJp": "トウテツ",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "敵破壊時、ST&MHP+10"
  },
  "toxicflower": {
    "key": "toxicflower",
    "name": "ToxicFlower",
    "jp": "トキシンフラワー",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "ToxicFlower",
    "editionJp": "トキシンフラワー",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "防御型 ; 先制 ; 攻撃成功時、 人  獣  竜 の敵に 呪い \"衰弱\""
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
    "editionName": "DragonZombie",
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
    "editionAbility": "援護 ; 空地移動[ 地 ]"
  },
  "druid": {
    "key": "druid",
    "name": "Druid",
    "jp": "ドルイド",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "earth",
    "st": 0,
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
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      }
    ],
    "editionName": "Druid",
    "editionJp": "ドルイド",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "援護 ; 巻物強打"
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
    "editionAbility": "再生"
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
    "editionAbility": "-"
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
    "editionAbility": "通行料変化[1.5倍]"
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
    "editionHp": 50,
    "editionAbility": "即死[ 人  獣  竜 ・60%] ; 土地破壊"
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
    "editionHp": 30,
    "editionAbility": "攻撃成功時、 人  獣  竜 の敵に 呪い \"混乱\""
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
    "editionAbility": "防御型 ; 遺産[周回数×G50]"
  },
  "mantrap": {
    "key": "mantrap",
    "name": "Mantrap",
    "jp": "マントラップ",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Mantrap",
    "editionJp": "マントラップ",
    "editionSt": 20,
    "editionHp": 60,
    "editionAbility": "防御型 ; 即死[ 人 ・60%]"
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
    "editionAbility": "道連れ[HP20以下・対戦相手]"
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
    "editionName": "WereBoar",
    "editionJp": "ワーボア",
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "-"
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
    "editionName": "IgneousFatui",
    "editionJp": "イグニズファツィ",
    "editionSt": 1,
    "editionHp": 40,
    "editionAbility": "後手 ; 即死[ 人  獣  竜 ・80%]"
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
    "editionHp": 20,
    "editionAbility": "応援[HP-10]"
  },
  "eidolon": {
    "key": "eidolon",
    "name": "Eidolon",
    "jp": "エイドロン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 30,
    "hp": 40,
    "motion": "defensive_guard",
    "prop": "shield",
    "propStyle": "guard",
    "fx": "ward",
    "secondaryFx": null,
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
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
    "weight": "medium",
    "camera": {
      "zoom": 1.05,
      "tiltDeg": 0,
      "shakePx": 4,
      "shakeMs": 180,
      "chromaticPx": 0
    },
    "triggers": [],
    "editionName": "Eidolon",
    "editionJp": "エイドロン",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "-"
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
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "先制 ; 強打[ 不死 ]"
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
    "editionAbility": "アイテム破壊"
  },
  "kungfumonk": {
    "key": "kungfumonk",
    "name": "KungFuMonk",
    "jp": "クンフーモンク",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 0,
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
      }
    ],
    "editionName": "KungFuMonk",
    "editionJp": "クンフーモンク",
    "editionSt": 0,
    "editionHp": 50,
    "editionAbility": "先制 ; ST=60-HP"
  },
  "ghost": {
    "key": "ghost",
    "name": "Ghost",
    "jp": "ゴースト",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 30,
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
        "phase": "battle_start",
        "type": "destroy_item",
        "callout": "장비 파괴",
        "fx": "shatter"
      }
    ],
    "editionName": "Ghost",
    "editionJp": "ゴースト",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "敵破壊時、HP-10"
  },
  "sabreclaw": {
    "key": "sabreclaw",
    "name": "SabreClaw",
    "jp": "サーベルクロー",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
    "triggers": [],
    "editionName": "SabreClaw",
    "editionJp": "サーベルクロー",
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "侵略時ST+20"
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
    "editionAbility": "STドレイン[1/2]"
  },
  "thunderbeak": {
    "key": "thunderbeak",
    "name": "ThunderBeak",
    "jp": "サンダービーク",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 50,
    "hp": 20,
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
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "ThunderBeak",
    "editionJp": "サンダービーク",
    "editionSt": 50,
    "editionHp": 20,
    "editionAbility": "先制 ; 攻撃成功時、 水 の敵に 呪い \"戦闘行動不可\""
  },
  "genie": {
    "key": "genie",
    "name": "Genie",
    "jp": "ジーニー",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 40,
    "hp": 100,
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
    "editionName": "Genie",
    "editionJp": "ジーニー",
    "editionSt": 40,
    "editionHp": 100,
    "editionAbility": "HP無限 ; 3回戦闘後、自壊"
  },
  "simurgh": {
    "key": "simurgh",
    "name": "Simurgh",
    "jp": "シムルグ",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 40,
    "hp": 30,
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
    "triggers": [],
    "editionName": "Simurgh",
    "editionJp": "シムルグ",
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "HP= 風 自領地数×20"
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
    "editionName": "GiantBat",
    "editionJp": "G・バット",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "-"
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
    "editionAbility": "無効化[MHP40以上]"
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
    "editionAbility": "ST&HP=10〜70"
  },
  "siren": {
    "key": "siren",
    "name": "Siren",
    "jp": "セイレーン",
    "number": null,
    "editions": [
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
      },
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
    "editionName": "Siren",
    "editionJp": "セイレーン",
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "先制 ; 援護 ; 無効化[ 人 ]"
  },
  "dullahan": {
    "key": "dullahan",
    "name": "Dullahan",
    "jp": "デュラハン",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 0,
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
    "editionName": "Dullahan",
    "editionJp": "デュラハン",
    "editionSt": 0,
    "editionHp": 50,
    "editionAbility": "ST= 風 自領地数×20"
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
    "editionAbility": "強打[ 竜 ]"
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
    "editionHp": 40,
    "editionAbility": "貫通"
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
    "editionAbility": "応援[侵略側・ST-10]"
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
    "editionAbility": "先制"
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
    "editionName": "PowderEater",
    "editionJp": "パウダーイーター",
    "editionSt": 1,
    "editionHp": 1,
    "editionAbility": "移動時、元の領地と移動先の両方に配置される"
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
    "editionAbility": "強打[ 不死 ] ; 再生"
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
    "editionAbility": "防御型 ; 先制"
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
    "editionAbility": "2回攻撃"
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
    "editionAbility": "巻物強打 ; 応援[ 風 ・ST+10] ; 代償[G100]"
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
    "editionAbility": "先制 ; 防魔 ; 無効化[巻物]"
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
    "editionAbility": "攻撃成功時、 人  獣  竜 の敵に 呪い \"衰弱\""
  },
  "myrmecoleo": {
    "key": "myrmecoleo",
    "name": "Myrmecoleo",
    "jp": "ミルメコレオ",
    "number": null,
    "editions": [
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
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
        "phase": "pre_strike",
        "type": "last_strike",
        "callout": "후공",
        "fx": "ash"
      }
    ],
    "editionName": "Myrmecoleo",
    "editionJp": "ミルメコレオ",
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "後手 ; 死者復活[ドラゴンフライ]"
  },
  "mage": {
    "key": "mage",
    "name": "Mage",
    "jp": "メイジ",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 0,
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
    "editionName": "Mage",
    "editionJp": "メイジ",
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "援護 ; 巻物強打"
  },
  "mothman": {
    "key": "mothman",
    "name": "Mothman",
    "jp": "モスマン",
    "number": null,
    "editions": [
      "saga",
      "begins",
      "2012",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 30,
    "hp": 50,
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Mothman",
    "editionJp": "モスマン",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "先制 ; ST+ 無 自領地数×10"
  },
  "leveller": {
    "key": "leveller",
    "name": "Leveller",
    "jp": "レベラー",
    "number": null,
    "editions": [
      "saga",
      "begins",
      "2012",
      "dc",
      "saturn",
      "ps1"
    ],
    "element": "air",
    "st": 40,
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
    "editionName": "Leveller",
    "editionJp": "レベラー",
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "土地破壊[30%]"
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
    "editionName": "RoadRunner",
    "editionJp": "ロードランナー",
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "2マス移動"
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
    "editionAbility": "先制 ; 空地移動[ 風 ]"
  }
};
  const ITEM_SCRIPTS = {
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
    "editionName": "EarthShield",
    "editionJp": "アースシールド",
    "editionAbility": "無効化[ 地 ]"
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
    "editionAbility": "HP+20"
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
    "editionAbility": "ST+20 ; 強打[ 火 ]"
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
    "editionAbility": "先制 ; 無効化[ 火  風 ] ; ST+30 ; HP+40"
  },
  "evileyeball": {
    "key": "evileyeball",
    "name": "EvilEyeball",
    "jp": "イビルアイボール",
    "number": null,
    "editions": [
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
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      }
    ],
    "editionName": "EvilEyeball",
    "editionJp": "イビルアイボール",
    "editionAbility": "即死[ 無 ・80%]"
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
    "editionName": "WingedBoots",
    "editionJp": "ウイングブーツ",
    "editionAbility": "先制"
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
    "editionName": "WindCutter",
    "editionJp": "ウィンドカッター",
    "editionAbility": "巻物攻撃[ST30] ; 巻物強打[ 地 ]"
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
    "editionName": "WindShield",
    "editionJp": "ウィンドシールド",
    "editionAbility": "無効化[ 風 ]"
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
    "editionName": "WaterShield",
    "editionJp": "ウォータシールド",
    "editionAbility": "無効化[ 水 ]"
  },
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
    "editionName": "AirSlasher",
    "editionJp": "エアスラッシャー",
    "editionAbility": "ST+20 ; 強打[ 風 ]"
  },
  "elvencloak": {
    "key": "elvencloak",
    "name": "ElvenCloak",
    "jp": "エルブンクローク",
    "number": null,
    "editions": [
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
    "editionName": "ElvenCloak",
    "editionJp": "エルブンクローク",
    "editionAbility": "属性変化[ 植物 ]"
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
    "editionName": "LanceOfOdin",
    "editionJp": "オーディンランス",
    "editionAbility": "ST+50 ; HP+10"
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
    "editionName": "OfferingDoll",
    "editionJp": "オファリング",
    "editionAbility": "戦闘勝利時、使用クリーチャーと同属性の護符価値が20%上昇"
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
    "editionName": "CounterAmulet",
    "editionJp": "カウンターアムル",
    "editionAbility": "ST=0 ; 反射[通常攻撃]"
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
    "editionName": "GaseousForm",
    "editionJp": "ガセアスフォーム",
    "editionAbility": "ST=0 ; 無効化[通常攻撃]"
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
    "editionAbility": "ST+20 ; HP+20"
  },
  "queenstorch": {
    "key": "queenstorch",
    "name": "QueensTorch",
    "jp": "クイーントーチ",
    "number": null,
    "editions": [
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
    "editionName": "QueensTorch",
    "editionJp": "クイーントーチ",
    "editionAbility": "ダメージ吸収[ 人  獣 ]"
  },
  "goulsclaw": {
    "key": "goulsclaw",
    "name": "GoulsClaw",
    "jp": "グールクロー",
    "number": null,
    "editions": [
      "dc",
      "saturn",
      "ps1"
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
    "triggers": [],
    "editionName": "GoulsClaw",
    "editionJp": "グールクロー",
    "editionAbility": "攻撃成功時、 人  獣  竜 の敵に 呪い \"戦闘行動不可\""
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
    "editionName": "GremlinAmulet",
    "editionJp": "グレムリンアムル",
    "editionAbility": "アイテム破壊"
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
    "editionAbility": "ST+30 ; HP+20"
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
    "editionName": "GoldenGoose",
    "editionJp": "ゴールドグース",
    "editionAbility": "遺産[MHP×G5]"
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
    "editionName": "TheHand",
    "editionJp": "ザ ハンド",
    "editionAbility": "アイテム盗み"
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
    "editionName": "RingOfTheSuccubus",
    "editionJp": "サキュバスリング",
    "editionAbility": "STドレイン[1/2]"
  },
  "sallet": {
    "key": "sallet",
    "name": "Sallet",
    "jp": "サレット",
    "number": null,
    "editions": [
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
    "editionName": "Sallet",
    "editionJp": "サレット",
    "editionAbility": "HP+10"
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
    "editionName": "SilverPlow",
    "editionJp": "シルバープロウ",
    "editionAbility": "土地レベルアップ"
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
    "editionName": "ScaleArmor",
    "editionJp": "スケールアーマー",
    "editionAbility": "HP+40"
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
    "editionName": "StoneHail",
    "editionJp": "ストーンヘイル",
    "editionAbility": "巻物攻撃[ST30] ; 巻物強打[ 風 ]"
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
    "editionAbility": "ST+20 ; HP+10"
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
    "editionAbility": "巻物効果(敵に 呪い \"通行料無効\")"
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
    "editionAbility": "ST&HP+10 ; 先制"
  },
  "soulblast": {
    "key": "soulblast",
    "name": "Soul Blast",
    "jp": "ソウルブラスト",
    "number": null,
    "editions": [
      "2012",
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
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "SoulBlast",
    "editionJp": "ソウルブラスト",
    "editionAbility": "巻物攻撃[ST30] ; 巻物効果(魔力奪取[ダメージ×G1])"
  },
  "potofsouls": {
    "key": "potofsouls",
    "name": "PotOfSouls",
    "jp": "ソウルポット",
    "number": null,
    "editions": [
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
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "PotOfSouls",
    "editionJp": "ソウルポット",
    "editionAbility": "再生"
  },
  "sonicdrum": {
    "key": "sonicdrum",
    "name": "SonicDrum",
    "jp": "ソニックドラム",
    "number": null,
    "editions": [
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
    "editionName": "SonicDrum",
    "editionJp": "ソニックドラム",
    "editionAbility": "ST+40 ; HP-20"
  },
  "tigerrobe": {
    "key": "tigerrobe",
    "name": "TigerRobe",
    "jp": "タイガーローブ",
    "number": null,
    "editions": [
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
    "editionName": "TigerRobe",
    "editionJp": "タイガーローブ",
    "editionAbility": "敵アイテム使用時ST+40 ; 敵アイテム不使用時ST-20"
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
    "editionAbility": "ST+60 ; 自壊"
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
    "editionName": "TowerShield",
    "editionJp": "タワーシールド",
    "editionAbility": "無効化[1/2]"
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
    "editionName": "ChainMail",
    "editionJp": "チェインメイル",
    "editionAbility": "HP+30"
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
    "editionName": "ChangingSalve",
    "editionJp": "チェンジソルブ",
    "editionAbility": "戦闘中、使用クリーチャーのSTとHPを交換"
  },
  "charm": {
    "key": "charm",
    "name": "Charm",
    "jp": "チャーム",
    "number": null,
    "editions": [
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
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "Charm",
    "editionJp": "チャーム",
    "editionAbility": "巻物効果(魅了[ 人  獣 ・60%])"
  },
  "deadlythorn": {
    "key": "deadlythorn",
    "name": "DeadlyThorn",
    "jp": "デッドリィソーン",
    "number": null,
    "editions": [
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
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "DeadlyThorn",
    "editionJp": "デッドリィソーン",
    "editionAbility": "巻物効果(強制変化[ストーンウォール])"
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
    "editionAbility": "先制 ; 即死[ 水  地 ] ; ST+40 ; HP+30"
  },
  "dragonshield": {
    "key": "dragonshield",
    "name": "DragonShield",
    "jp": "ドラゴンシールド",
    "number": null,
    "editions": [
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
    "editionName": "DragonShield",
    "editionJp": "ドラゴンシールド",
    "editionAbility": "無効化[ 竜 ]"
  },
  "dragonslayer": {
    "key": "dragonslayer",
    "name": "DragonSlayer",
    "jp": "ドラゴンスレイア",
    "number": null,
    "editions": [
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
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "DragonSlayer",
    "editionJp": "ドラゴンスレイア",
    "editionAbility": "ST+20 ; 強打[ 竜 ]"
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
    "editionName": "NeutralAmulet",
    "editionJp": "ニュートラアムル",
    "editionAbility": "属性変化[ 無 ]"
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
    "editionAbility": "ST+30 ; HP-10"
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
    "editionName": "NecroScarab",
    "editionJp": "ネクロスカラベ",
    "editionAbility": "死者復活[ゾンビ]"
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
    "editionName": "CoinOfPiety",
    "editionJp": "パイエティコイン",
    "editionAbility": "護符拾い[10]"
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
    "editionAbility": "無効化[ST30以下]"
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
    "editionName": "BattleAxe",
    "editionJp": "バトルアックス",
    "editionAbility": "ST+40"
  },
  "handcuffs": {
    "key": "handcuffs",
    "name": "HandCuffs",
    "jp": "ハンドカフス",
    "number": null,
    "editions": [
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
    "editionName": "HandCuffs",
    "editionJp": "ハンドカフス",
    "editionAbility": "反射[巻物] ; ST=0"
  },
  "handbomb": {
    "key": "handbomb",
    "name": "HandBomb",
    "jp": "ハンドボム",
    "number": null,
    "editions": [
      "saturn",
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
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "HandBomb",
    "editionJp": "ハンドボム",
    "editionAbility": "巻物攻撃[ST20]"
  },
  "vampirekiller": {
    "key": "vampirekiller",
    "name": "VampireKiller",
    "jp": "バンパイアキラー",
    "number": null,
    "editions": [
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
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "VampireKiller",
    "editionJp": "バンパイアキラー",
    "editionAbility": "ST+20 ; 強打[ 不死 ]"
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
    "editionName": "RingOfTheVampire",
    "editionJp": "バンパイアリング",
    "editionAbility": "HPドレイン"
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
    "editionName": "FireBolt",
    "editionJp": "ファイアーボルト",
    "editionAbility": "巻物攻撃[ST30] ; 巻物強打[ 水 ]"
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
    "editionName": "FireShield",
    "editionJp": "ファイアシールド",
    "editionAbility": "無効化[ 火 ]"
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
    "editionName": "SwordOfTheFalcon",
    "editionJp": "ファルコンソード",
    "editionAbility": "先制 ; ST+20"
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
    "editionAbility": "ST+10 ; HP+20 ; 先制"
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
    "editionName": "PhoenixAmulet",
    "editionJp": "フェニクスアムル",
    "editionAbility": "復活"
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
    "editionName": "NuclearFusion",
    "editionJp": "フュージョン",
    "editionAbility": "巻物攻撃[ST50]"
  },
  "bloodspoil": {
    "key": "bloodspoil",
    "name": "BloodSpoil",
    "jp": "ブラッドスポイル",
    "number": null,
    "editions": [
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
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "BloodSpoil",
    "editionJp": "ブラッドスポイル",
    "editionAbility": "巻物効果( 人  獣  竜 の敵に 呪い \"衰弱\")"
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
    "editionAbility": "巻物攻撃[ST30] ; 巻物強打[ 火 ]"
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
    "editionName": "FlameTongue",
    "editionJp": "フレイムタン",
    "editionAbility": "ST+20 ; 強打[ 水 ]"
  },
  "flamewhip": {
    "key": "flamewhip",
    "name": "FlameWhip",
    "jp": "フレイムホイップ",
    "number": null,
    "editions": [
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
    "editionName": "FlameWhip",
    "editionJp": "フレイムホイップ",
    "editionAbility": "ST+20 ; 強打[ 獣 ]"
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
    "editionName": "PlateMail",
    "editionJp": "プレートメイル",
    "editionAbility": "HP+50"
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
    "editionName": "ProteanRing",
    "editionJp": "プロテウスリング",
    "editionAbility": "変身[ランダム]"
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
    "editionName": "PetrifyStone",
    "editionJp": "ペトリフストーン",
    "editionAbility": "ST=0 ; HP=80"
  },
  "heavyhalberd": {
    "key": "heavyhalberd",
    "name": "HeavyHalberd",
    "jp": "ヘビーハルバード",
    "number": null,
    "editions": [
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
      }
    ],
    "editionName": "HeavyHalberd",
    "editionJp": "ヘビーハルバード",
    "editionAbility": "後手 ; ST+50"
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
    "editionName": "BellOfLaw",
    "editionJp": "ベルオブロウ",
    "editionAbility": "カード破壊[最高魔力]"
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
    "editionName": "HellBlaze",
    "editionJp": "ヘルブレイズ",
    "editionAbility": "巻物攻撃[ST40] ; 巻物強打[ 人 ]"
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
    "editionName": "HolyGrail",
    "editionJp": "ホーリーグレイル",
    "editionAbility": "無効化 ; ダメージ変換[ダメージ×G2]"
  },
  "holyshield": {
    "key": "holyshield",
    "name": "HolyShield",
    "jp": "ホーリーシールド",
    "number": null,
    "editions": [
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
    "editionName": "HolyShield",
    "editionJp": "ホーリーシールド",
    "editionAbility": "無効化[ 不死 ]"
  },
  "holysymbol": {
    "key": "holysymbol",
    "name": "HolySymbol",
    "jp": "ホーリーシンボル",
    "number": null,
    "editions": [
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
        "phase": "on_hit",
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      }
    ],
    "editionName": "HolySymbol",
    "editionJp": "ホーリーシンボル",
    "editionAbility": "即死[ 不死 ・80%]"
  },
  "polestar": {
    "key": "polestar",
    "name": "Polestar",
    "jp": "ポールスター",
    "number": null,
    "editions": [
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
      }
    ],
    "editionName": "Polestar",
    "editionJp": "ポールスター",
    "editionAbility": "無効化[通常攻撃] ; 戦闘後、HP=1"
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
    "editionAbility": "ST+50 ; HP-10"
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
    "editionName": "MagicShield",
    "editionJp": "マジックシールド",
    "editionAbility": "無効化[巻物]"
  },
  "magicbelt": {
    "key": "magicbelt",
    "name": "MagicBelt",
    "jp": "マジックベルト",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
    "triggers": [],
    "editionName": "MagicBelt",
    "editionJp": "マジックベルト",
    "editionAbility": "ST+40 ; 戦闘後、ST-20"
  },
  "maneater": {
    "key": "maneater",
    "name": "ManEater",
    "jp": "マンイーター",
    "number": null,
    "editions": [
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
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "ManEater",
    "editionJp": "マンイーター",
    "editionAbility": "ST+20 ; 強打[ 人 ]"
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
    "editionName": "MujinaMask",
    "editionJp": "ムジナマスク",
    "editionAbility": "HP+敵手札数×10"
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
    "editionName": "MorningStar",
    "editionJp": "モーニングスター",
    "editionAbility": "ST+30 ; HP+10"
  },
  "lightningbolt": {
    "key": "lightningbolt",
    "name": "LightningBolt",
    "jp": "ライトニング",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
        "type": "instant_death",
        "callout": "즉사",
        "fx": "death"
      },
      {
        "phase": "strike",
        "type": "scroll_attack",
        "callout": "두루마리 공격",
        "fx": "magic"
      }
    ],
    "editionName": "LightningBolt",
    "editionJp": "ライトニング",
    "editionAbility": "巻物効果(即死[ 人  獣  竜 ・60%])"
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
    "editionName": "GemOfLife",
    "editionJp": "ライフジェム",
    "editionAbility": "道連れ[HP20以下・対戦相手]"
  },
  "ripperknife": {
    "key": "ripperknife",
    "name": "RipperKnife",
    "jp": "リッパーナイフ",
    "number": null,
    "editions": [
      "saturn",
      "ps1"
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
    "editionName": "RipperKnife",
    "editionJp": "リッパーナイフ",
    "editionAbility": "ST+40 ; ダメージの30%を自分で受ける"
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
    "editionName": "LeatherArmor",
    "editionJp": "レザーアーマー",
    "editionAbility": "HP+20"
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
    "editionName": "RockBiter",
    "editionJp": "ロックバイター",
    "editionAbility": "ST+20 ; 強打[ 地 ]"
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
    "editionName": "LongSword",
    "editionJp": "ロングソード",
    "editionAbility": "ST+30"
  },
  "wormsword": {
    "key": "wormsword",
    "name": "WormSword",
    "jp": "ワームソード",
    "number": null,
    "editions": [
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
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "WormSword",
    "editionJp": "ワームソード",
    "editionAbility": "ST+30 ; 強打[ 植物 ]"
  }
};
  const SPELL_SCRIPTS = {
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
    "editionAbility": "先制 ; 魔力奪取[周回数×G50]"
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
    "editionAbility": "先制 ; 通行料変化[1.5倍]"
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
    "editionName": "EarthShaker",
    "editionJp": "アースシェイカー",
    "editionAbility": "全領地のレベルを1下げる"
  },
  "armorsmith": {
    "key": "armorsmith",
    "name": "ArmorSmith",
    "jp": "アーマースミス",
    "number": null,
    "editions": [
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
    "editionName": "ArmorSmith",
    "editionJp": "アーマースミス",
    "editionAbility": "使用者の手札カード1枚を選び、ランダムな「防具」に変える"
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
    "editionName": "IceStorm",
    "editionJp": "アイスストーム",
    "editionAbility": "対象エリアの全 火 のHP-MHPの30%"
  },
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
    "editionName": "AcidRain",
    "editionJp": "アシッドレイン",
    "editionAbility": "全 植物 のHP-20"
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
    "editionAbility": "対象領地を 火 に変える"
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
    "editionAbility": "使用者のいる土地に全員を呼ぶ"
  },
  "unsummon": {
    "key": "unsummon",
    "name": "Unsummon",
    "jp": "アンサモン",
    "number": null,
    "editions": [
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
    "editionName": "Unsummon",
    "editionJp": "アンサモン",
    "editionAbility": "対象クリーチャーを手札に戻す"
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
    "editionName": "AntiElement",
    "editionJp": "アンチエレメント",
    "editionAbility": "対象クリーチャーは地形効果を得られない"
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
    "editionName": "EvilBlast",
    "editionJp": "イビルブラスト",
    "editionAbility": "対象敵クリーチャーのHP-30"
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
    "editionAbility": "対象クリーチャーのST=0"
  },
  "wizardseye": {
    "key": "wizardseye",
    "name": "WizardsEye",
    "jp": "ウィザードアイ",
    "number": null,
    "editions": [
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
    "editionName": "WizardsEye",
    "editionJp": "ウィザードアイ",
    "editionAbility": "対象ブックの上6枚を見る"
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
    "editionAbility": "城通過まで、対象敵セプターのクリーチャー、アイテム使用魔力を2倍にする"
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
    "editionAbility": "対象領地を 風 に変える"
  },
  "weaponsmith": {
    "key": "weaponsmith",
    "name": "WeaponSmith",
    "jp": "ウエポンスミス",
    "number": null,
    "editions": [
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
    "editionName": "WeaponSmith",
    "editionJp": "ウエポンスミス",
    "editionAbility": "使用者の手札カード1枚を選び、ランダムな「武器」に変える"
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
    "editionName": "FireExplosion",
    "editionJp": "エクスプロード",
    "editionAbility": "対象エリアの全 水 のHP-MHPの30%"
  },
  "omnipotent": {
    "key": "omnipotent",
    "name": "Omnipotent",
    "jp": "オムニポーテント",
    "number": null,
    "editions": [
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
    "editionName": "Omnipotent",
    "editionJp": "オムニポーテント",
    "editionAbility": "7つの効果の中から1つを選んで、発現させる"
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
    "editionName": "ChaosPanic",
    "editionJp": "カオスパニック",
    "editionAbility": "全セプターの進行方向を逆転する"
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
    "editionAbility": "全クリーチャーのHP-MHPの50%"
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
    "editionAbility": "対象クリーチャーはどの属性からも地形効果を得る"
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
    "editionAbility": "対象クリーチャーのHPを全回復する"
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
    "editionAbility": "護符総額の10%の魔力を得る"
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
    "editionName": "GrowthBody",
    "editionJp": "グロースボディ",
    "editionAbility": "対象自クリーチャーのMHP+10"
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
    "editionAbility": "対象敵セプターは護符数×G5を失う"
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
    "editionAbility": "2R間、対象敵セプターはクリーチャーを使用できない"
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
    "editionName": "ThunderStorm",
    "editionJp": "サンダーストーム",
    "editionAbility": "対象エリアの全 地 のHP-MHPの30%"
  },
  "judgement": {
    "key": "judgement",
    "name": "Judgement",
    "jp": "ジャッジメント",
    "number": null,
    "editions": [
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
    "editionName": "Judgement",
    "editionJp": "ジャッジメント",
    "editionAbility": "3対1の確率で、対象敵セプターか使用者は魔力の80%を失う"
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
    "editionAbility": "対象敵手札のアイテムかスペルを1枚選んで破壊"
  },
  "jump": {
    "key": "jump",
    "name": "Jump",
    "jp": "ジャンプ",
    "number": null,
    "editions": [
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
    "editionName": "Jump",
    "editionJp": "ジャンプ",
    "editionAbility": "最も近い自領地に飛ぶ"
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
    "editionAbility": "対象領地を 水 に変える"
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
    "editionName": "InsectSwarm",
    "editionJp": "スウォーム",
    "editionAbility": "対象エリアのHPが減少している全クリーチャーのHP-20"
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
    "editionAbility": "対象の手札1枚を破壊する ; 対象セプターはG150を得る"
  },
  "snatch": {
    "key": "snatch",
    "name": "Snatch",
    "jp": "スナッチ",
    "number": null,
    "editions": [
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
    "editionName": "Snatch",
    "editionJp": "スナッチ",
    "editionAbility": "対象敵手札をランダムに1枚奪う"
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
    "editionAbility": "3R間、対象セプターのダイスの目を1〜3にする"
  },
  "swapspell": {
    "key": "swapspell",
    "name": "SwapSpell",
    "jp": "スワップスペル",
    "number": null,
    "editions": [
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
    "editionName": "SwapSpell",
    "editionJp": "スワップスペル",
    "editionAbility": "対象セプターと手札を全て交換する"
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
    "editionName": "SoulSteal",
    "editionJp": "ソウルスチール",
    "editionAbility": "3R間、クリーチャー破壊数×G50を得る"
  },
  "solitude": {
    "key": "solitude",
    "name": "Solitude",
    "jp": "ソリチュード",
    "number": null,
    "editions": [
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
    "editionName": "Solitude",
    "editionJp": "ソリチュード",
    "editionAbility": "対象クリーチャーは支援効果無効"
  },
  "timebomb": {
    "key": "timebomb",
    "name": "TimeBomb",
    "jp": "タイムボム",
    "number": null,
    "editions": [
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
    "editionName": "TimeBomb",
    "editionJp": "タイムボム",
    "editionAbility": "現在地に 呪い を付け、3R後、1マス以内のセプターは魔力の50%を失う"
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
    "editionAbility": "対象敵ブックのカード3枚をゴブリンに変える"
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
    "editionAbility": "対象自クリーチャーを2マス移動させる"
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
    "editionName": "DispelMagic",
    "editionJp": "ディスペル",
    "editionAbility": "対象セプターの 呪い を消す"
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
    "editionName": "DimensionDoor",
    "editionJp": "D・ドア",
    "editionAbility": "対象セプターを別の土地に飛ばす"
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
    "editionName": "DeathCloud",
    "editionJp": "デスクラウド",
    "editionAbility": "対象エリアの全 風 のHP-MHPの30%"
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
    "editionAbility": "対象クリーチャーを1マス移動させる"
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
    "editionAbility": "最も近い特殊地形に飛ぶ"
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
    "editionAbility": "全クリーチャーのHP-20"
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
    "editionAbility": "対象領地はレベル変更できない"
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
    "editionName": "DrainMagic",
    "editionJp": "ドレインマジック",
    "editionAbility": "対象敵セプターから魔力の30%を奪う"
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
    "editionAbility": "3R間、対象敵セプターはショップと聖堂を利用できない"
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
    "editionAbility": "全ての砦を通過したことになる"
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
    "editionAbility": "1R間、対象セプターは行動不能になる"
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
    "editionName": "BindingMist",
    "editionJp": "バインドミスト",
    "editionAbility": "対象領地に 呪い \"戦闘行動不可\""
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
    "editionAbility": "2R間、対象敵セプターはAIに操作される"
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
    "editionAbility": "対象セプターは次の移動時、進行方向と逆に進む"
  },
  "balance": {
    "key": "balance",
    "name": "Balance",
    "jp": "バランス",
    "number": null,
    "editions": [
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
    "editionName": "Balance",
    "editionJp": "バランス",
    "editionAbility": "全セプターは順位×周回数×G30を得る"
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
    "editionAbility": "6R間、対象セプターはスペル対象外"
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
    "editionAbility": "3R間、対象エリアの自領地の通行料が30%上昇する"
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
    "editionAbility": "対象領地に 呪い \"HP効果無効\""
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
    "editionAbility": "対象領地の通行料は1/2になる"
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
    "editionName": "ForestLeap",
    "editionJp": "フォレストリープ",
    "editionAbility": "最も近い 地 土地に飛ぶ"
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
    "editionAbility": "使用者の次のダイスを2つにする"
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
    "editionName": "PlainLeap",
    "editionJp": "プレーンリープ",
    "editionAbility": "最も近い 風 土地に飛ぶ"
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
    "editionAbility": "対象エリアの全護符の価値を20%下げる"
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
    "editionAbility": "3R間、対象セプターのダイスを6〜8にする"
  },
  "poisonmist": {
    "key": "poisonmist",
    "name": "PoisonMist",
    "jp": "ポイゾンミスト",
    "number": null,
    "editions": [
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
    "editionName": "PoisonMist",
    "editionJp": "ポイゾンミスト",
    "editionAbility": "対象領地に 呪い \"衰弱\""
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
    "editionName": "WindOfHope",
    "editionJp": "ホープ",
    "editionAbility": "カードを2枚引く"
  },
  "holyblight": {
    "key": "holyblight",
    "name": "Holy Blight",
    "jp": "ホーリーブライト",
    "number": null,
    "editions": [
      "saga",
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
    "editionName": "HolyBlight",
    "editionJp": "ホーリーブライト",
    "editionAbility": "全 不死 のHP-20"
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
    "editionName": "HolyWord0",
    "editionJp": "ホーリーワード0",
    "editionAbility": "対象セプターの次のダイスを0にする"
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
    "editionName": "HolyWord1",
    "editionJp": "ホーリーワード1",
    "editionAbility": "対象セプターの次のダイスを1にする"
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
    "editionName": "HolyWord2",
    "editionJp": "ホーリーワード2",
    "editionAbility": "対象セプターの次のダイスを2にする"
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
    "editionName": "HolyWord3",
    "editionJp": "ホーリーワード3",
    "editionAbility": "対象セプターの次のダイスを3にする"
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
    "editionName": "HolyWord6",
    "editionJp": "ホーリーワード6",
    "editionAbility": "対象セプターの次のダイスを6にする"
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
    "editionName": "HolyWordX",
    "editionJp": "ホーリーワードX",
    "editionAbility": "対象セプターの次のダイスを10にする"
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
    "editionAbility": "現在地に 呪い \"爆発罠\"(最初に止まったセプターは魔力の50%を失う)"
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
    "editionName": "MindSeeker",
    "editionJp": "マインドシーカー",
    "editionAbility": "対象敵ブックの1番上のカードを奪う"
  },
  "mindblast": {
    "key": "mindblast",
    "name": "MindBlast",
    "jp": "マインドブラスト",
    "number": null,
    "editions": [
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
    "editionName": "MindBlast",
    "editionJp": "マインドブラスト",
    "editionAbility": "城通過まで、対象敵セプターは毎RG5を失う"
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
    "editionName": "MountainLeap",
    "editionJp": "マウンテンリープ",
    "editionAbility": "最も近い 火 土地に飛ぶ"
  },
  "magicdie": {
    "key": "magicdie",
    "name": "MagicDie",
    "jp": "マジックダイス",
    "number": null,
    "editions": [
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
    "editionName": "MagicDie",
    "editionJp": "マジックダイス",
    "editionAbility": "3R間、対象セプターのダイスを5〜6にする"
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
    "editionName": "MagicBolt",
    "editionJp": "マジックボルト",
    "editionAbility": "対象クリーチャーのHP-20"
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
    "editionAbility": "周回数×G50を得る"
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
    "editionAbility": "対象クリーチャーのMHP+20 ; 対象領地に 呪い \"衰弱\""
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
    "editionAbility": "対象の土地のレベルを1にする"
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
    "editionName": "LifeStream",
    "editionJp": "ライフストリーム",
    "editionAbility": "全自クリーチャーのHPを全回復"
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
    "editionName": "LifeForce",
    "editionJp": "ライフフォース",
    "editionAbility": "城通過まで、対象はクリーチャー使用魔力50%、スペル使用不可"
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
    "editionName": "LandTransfer",
    "editionJp": "ランドトランス",
    "editionAbility": "対象自領地を手放し、その価値の魔力を得る"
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
    "editionName": "LandProtection",
    "editionJp": "ランドプロテクト",
    "editionAbility": "対象領地に 呪い \"防魔\""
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
    "editionName": "WordOfRecall",
    "editionJp": "リコール",
    "editionAbility": "対象セプターは城に飛ぶ"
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
    "editionAbility": "対象ブックを初期化する"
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
    "editionName": "RemoveCurse",
    "editionJp": "リムーブカース",
    "editionAbility": "対象土地の 呪い を消す"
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
    "editionAbility": "手札を全て捨て、6枚のカードを引く"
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
    "editionName": "LakeLeap",
    "editionJp": "レイクリープ",
    "editionAbility": "最も近い 水 土地に飛ぶ"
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
    "editionName": "RaiseDead",
    "editionJp": "レイズデッド",
    "editionAbility": "最後に破壊されたクリーチャーを使用者の手札に加える"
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
    "editionAbility": "対象領地のレベルを1下げる"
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
    "editionName": "WildGrowth",
    "editionJp": "ワイルドグロース",
    "editionAbility": "対象領地を 地 に変える"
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
    root.CepterBattleScript_PS1 = api;
    root.CepterEditionBattleScripts = root.CepterEditionBattleScripts || {};
    root.CepterEditionBattleScripts['ps1'] = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
