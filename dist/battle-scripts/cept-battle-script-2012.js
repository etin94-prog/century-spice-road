// 컬드셉트 3DS (Nintendo 3DS, 2012) — Dedicated Card Battle Motion & Visual Choreography Script
// Cards: 487 (Creatures: 245, Items: 99, Spells: 143, Missing: 0)
// Visual Theme: n3ds_crisp_depth | HUD: tactical_forecast_dual
(function (root) {
  'use strict';

  const EDITION_PROFILE = {
  "id": "2012",
  "title": "컬드셉트 3DS (Nintendo 3DS, 2012)",
  "year": 2012,
  "platform": "Nintendo 3DS",
  "visualTheme": {
    "paletteMode": "n3ds_crisp_depth",
    "cardIdleAngleDeg": 6,
    "entryStyle": "stereo_pop_flip",
    "vsPlateStyle": "clean_slide_cutin",
    "hitStopScale": 0.95,
    "cameraZoomScale": 1.08,
    "finisherSlowMo": {
      "enabled": true,
      "factor": 0.38,
      "durationMs": 360
    },
    "hudStyle": "tactical_forecast_dual",
    "backdropTint": "brightness(1.04) saturate(1.06)",
    "signatureFx": [
      "stereo_depth_pop",
      "crisp_callout_ribbon",
      "fast_combo_chain"
    ]
  },
  "editionMechanics": [
    "PS2 세컨드 기반 현대화 리메이크 487장(입체감 있는 전경 팝아웃 무빙)",
    "휴대기 고속 대전에 맞춘 경쾌한 0.85배 비트 간격 + 명확한 스탯 변화 리본",
    "하단 전술 예측 HUD와 깔끔한 콤보/지원 수치 강조"
  ],
  "counts": {
    "creatures": 245,
    "items": 99,
    "spells": 143,
    "total": 487,
    "rawCount": 487,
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "bronzeidol": {
    "key": "bronzeidol",
    "name": "Bronze Idol",
    "jp": null,
    "number": null,
    "editions": [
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
    "triggers": [],
    "editionName": "Bronze Idol",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": null
  },
  "clayidol": {
    "key": "clayidol",
    "name": "Clay Idol",
    "jp": "クレイアイドル",
    "number": null,
    "editions": [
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
    "triggers": [],
    "editionName": "Clay Idol",
    "editionJp": "クレイアイドル",
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionHp": 30,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "先制"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionHp": 30,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "metalbug": {
    "key": "metalbug",
    "name": "Metal Bug",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
    ],
    "element": "neutral",
    "st": 20,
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
    "triggers": [],
    "editionName": "Metal Bug",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": null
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
  "mystic": {
    "key": "mystic",
    "name": "Mystic",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
    ],
    "element": "neutral",
    "st": 40,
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
    "editionName": "Mystic",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "shadefolk": {
    "key": "shadefolk",
    "name": "Shadefolk",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
    ],
    "element": "neutral",
    "st": 10,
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
    "triggers": [],
    "editionName": "Shadefolk",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionSt": 70,
    "editionHp": 70,
    "editionAbility": null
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
    "editionAbility": null
  },
  "avenger": {
    "key": "avenger",
    "name": "Avenger",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "begins",
      "2012"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Avenger",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": null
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
    "editionName": "Ba-Al",
    "editionJp": "バ=アル",
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "camazotz": {
    "key": "camazotz",
    "name": "Camazotz",
    "jp": null,
    "number": null,
    "editions": [
      "begins",
      "2012"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Camazotz",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": null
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
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "-"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "Critical Hit: [water]"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionName": "Hellhound",
    "editionJp": "ヘルハウンド",
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": null
  },
  "ixtol": {
    "key": "ixtol",
    "name": "Ixtol",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
    ],
    "element": "fire",
    "st": 50,
    "hp": 20,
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
    "triggers": [],
    "editionName": "Ixtol",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 20,
    "editionAbility": null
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
    "editionAbility": null
  },
  "lavawurm": {
    "key": "lavawurm",
    "name": "Lava Wurm",
    "jp": "ラーバワーム",
    "number": null,
    "editions": [
      "saga",
      "begins",
      "2012",
      "dc"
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
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Lava Wurm",
    "editionJp": "ラーバワーム",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Penetrates: [water]"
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "mattocktail": {
    "key": "mattocktail",
    "name": "Mattocktail",
    "jp": null,
    "number": null,
    "editions": [
      "begins",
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
      }
    ],
    "editionName": "Mattocktail",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "防御型"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionName": "Will o' The Wisp",
    "editionJp": "ウィルオーウィスプ",
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "aspidochelone": {
    "key": "aspidochelone",
    "name": "Aspidochelone",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "begins",
      "2012"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Aspidochelone",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": null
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
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionHp": 30,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "Neutralizes: [fire] [earth]"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionHp": 50,
    "editionAbility": null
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
    "editionSt": 40,
    "editionHp": 60,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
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
  "merfolk": {
    "key": "merfolk",
    "name": "Merfolk",
    "jp": null,
    "number": null,
    "editions": [
      "begins",
      "2012"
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
    "editionName": "Merfolk",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "-"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "rustcrawler": {
    "key": "rustcrawler",
    "name": "Rustcrawler",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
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
    "triggers": [],
    "editionName": "Rustcrawler",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "Neutralizes: [fire] [water] [air]"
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
    "editionAbility": null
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
    "editionAbility": "Critical Hit: [fire]"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "先制 ; Critical Hit: [air]"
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "doubledealer": {
    "key": "doubledealer",
    "name": "Double-Dealer",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
    ],
    "element": "earth",
    "st": 10,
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
    "triggers": [],
    "editionName": "Double-Dealer",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "防御型 ; 再生"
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "humbaba": {
    "key": "humbaba",
    "name": "Humbaba",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "begins",
      "2012"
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
    "editionName": "Humbaba",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
  },
  "kodama": {
    "key": "kodama",
    "name": "Kodama",
    "jp": null,
    "number": null,
    "editions": [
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
    "editionName": "Kodama",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "necromancer": {
    "key": "necromancer",
    "name": "Necromancer",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "2012"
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
    "triggers": [
      {
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Necromancer",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "-"
  },
  "trenchwurm": {
    "key": "trenchwurm",
    "name": "Trench Wurm",
    "jp": "トレンチワーム",
    "number": null,
    "editions": [
      "saga",
      "2012",
      "dc"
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
    "editionName": "Trench Wurm",
    "editionJp": "トレンチワーム",
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Penetrates: [air]"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "援護"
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
    "editionAbility": null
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
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionHp": 20,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "先制 ; Critical Hit: [earth]"
  },
  "ganji": {
    "key": "ganji",
    "name": "Gan=ji",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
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
    "editionName": "Gan=ji",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "-"
  },
  "gildedraptor": {
    "key": "gildedraptor",
    "name": "Gilded Raptor",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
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
    "triggers": [],
    "editionName": "Gilded Raptor",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "先制 ; 防御型"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionSt": 40,
    "editionHp": 60,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": null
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
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "ouroboros": {
    "key": "ouroboros",
    "name": "Ouroboros",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
    ],
    "element": "air",
    "st": 20,
    "hp": 20,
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
    "editionName": "Ouroboros",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "tengu": {
    "key": "tengu",
    "name": "Tengu",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "2012"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ],
    "editionName": "Tengu",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "ST+30 ; Critical Hit: [air]"
  },
  "amethystring": {
    "key": "amethystring",
    "name": "Amethyst Ring",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "2012"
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
    "editionName": "Amethyst Ring",
    "editionJp": null,
    "editionAbility": "ST+20 ; Penetrates: [fire] [water]"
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
    "editionAbility": null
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
    "editionAbility": null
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
  "berylring": {
    "key": "berylring",
    "name": "Beryl Ring",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "2012"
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
    "editionName": "Beryl Ring",
    "editionJp": null,
    "editionAbility": "ST+20 ; Penetrates: [air] [earth]"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "countershield": {
    "key": "countershield",
    "name": "Counter Shield",
    "jp": null,
    "number": null,
    "editions": [
      "begins",
      "2012"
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
    "editionName": "Counter Shield",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionName": "Firebolt",
    "editionJp": "ファイアーボルト",
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "ST+30 ; Critical Hit: [water]"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "ST+20 ; HP+20"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "ST+30 ; Critical Hit: [fire]"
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
    "editionAbility": null
  },
  "knightsshield": {
    "key": "knightsshield",
    "name": "Knight's Shield",
    "jp": "ナイトシールド",
    "number": null,
    "editions": [
      "saga",
      "begins",
      "2012",
      "dc"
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
    "editionName": "Knight's Shield",
    "editionJp": "ナイトシールド",
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "ST+50 ; HP+10"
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
  "lifestealer": {
    "key": "lifestealer",
    "name": "Lifestealer",
    "jp": null,
    "number": null,
    "editions": [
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
    "triggers": [],
    "editionName": "Lifestealer",
    "editionJp": null,
    "editionAbility": null
  },
  "longbow": {
    "key": "longbow",
    "name": "Long Bow",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "begins",
      "2012"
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
    "editionName": "Long Bow",
    "editionJp": null,
    "editionAbility": "ST+20 ; HP+30"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
  "mindripper": {
    "key": "mindripper",
    "name": "Mindripper",
    "jp": null,
    "number": null,
    "editions": [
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
    "triggers": [],
    "editionName": "Mindripper",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": "ST+30 ; HP+10"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "powercrown": {
    "key": "powercrown",
    "name": "Power Crown",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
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
    "editionName": "Power Crown",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "ST+30 ; Critical Hit: [earth]"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionName": "Soul Blast",
    "editionJp": "ソウルブラスト",
    "editionAbility": null
  },
  "soulcorrupter": {
    "key": "soulcorrupter",
    "name": "Soulcorrupter",
    "jp": null,
    "number": null,
    "editions": [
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
    "triggers": [],
    "editionName": "Soulcorrupter",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "先制 ; ST+20"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": "ST+40 ; HP+10"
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "aetherflash": {
    "key": "aetherflash",
    "name": "Aether Flash",
    "jp": null,
    "number": null,
    "editions": [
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
    "editionName": "Aether Flash",
    "editionJp": null,
    "editionAbility": null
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
    "editionName": "Anti-Element",
    "editionJp": "アンチエレメント",
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "blacksmith": {
    "key": "blacksmith",
    "name": "Blacksmith",
    "jp": null,
    "number": null,
    "editions": [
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
    "editionName": "Blacksmith",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "charity": {
    "key": "charity",
    "name": "Charity",
    "jp": null,
    "number": null,
    "editions": [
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
    "editionName": "Charity",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "magicbooster": {
    "key": "magicbooster",
    "name": "Magic Booster",
    "jp": null,
    "number": null,
    "editions": [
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
    "editionName": "Magic Booster",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "pilgrim": {
    "key": "pilgrim",
    "name": "Pilgrim",
    "jp": null,
    "number": null,
    "editions": [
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
    "editionName": "Pilgrim",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "reflection": {
    "key": "reflection",
    "name": "Reflection",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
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
    "editionName": "Reflection",
    "editionJp": null,
    "editionAbility": null
  },
  "reform": {
    "key": "reform",
    "name": "Reform",
    "jp": null,
    "number": null,
    "editions": [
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
    "editionName": "Reform",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionName": "Thunderstorm",
    "editionJp": "サンダーストーム",
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
  },
  "turnover": {
    "key": "turnover",
    "name": "Turnover",
    "jp": null,
    "number": null,
    "editions": [
      "2012"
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
    "editionName": "Turnover",
    "editionJp": null,
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    "editionAbility": null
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
    root.CepterBattleScript_2012 = api;
    root.CepterEditionBattleScripts = root.CepterEditionBattleScripts || {};
    root.CepterEditionBattleScripts['2012'] = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
