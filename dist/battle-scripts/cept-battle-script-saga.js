// 컬드셉트 사가 (Xbox 360, 2006) — Dedicated Card Battle Motion & Visual Choreography Script
// Cards: 487 (Creatures: 253, Items: 80, Spells: 154, Missing: 0)
// Visual Theme: saga_hd_epic | HUD: saga_corner_badge_stacked_bars
(function (root) {
  'use strict';

  const EDITION_PROFILE = {
  "id": "saga",
  "title": "컬드셉트 사가 (Xbox 360, 2006)",
  "year": 2006,
  "platform": "Xbox 360",
  "visualTheme": {
    "paletteMode": "saga_hd_epic",
    "cardIdleAngleDeg": 6,
    "entryStyle": "rotateY_3d_flip_bloom",
    "vsPlateStyle": "hd_crest_unfold",
    "hitStopScale": 1.1,
    "cameraZoomScale": 1.12,
    "finisherSlowMo": {
      "enabled": true,
      "factor": 0.35,
      "durationMs": 440
    },
    "hudStyle": "saga_corner_badge_stacked_bars",
    "backdropTint": "contrast(1.06) saturate(1.08)",
    "signatureFx": [
      "dual_element_resonance",
      "sequential_stat_callouts",
      "transform_vortex",
      "bloom_hit_flash"
    ]
  },
  "editionMechanics": [
    "사가 전용 이중 속성 크리처(10종) 공명 오라(2색 그라데이션 충전 + 복합 타격 FX)",
    "07XgFs4pYfA 실측: 변신(티라노사우루스 등) → 선제 → ST+/HP+ 순차 팝업 콜아웃 체인",
    "전투 중 카드 외곽 코너에 장비 아이콘 상시 배지 표시 + 하단 적층형 HP/ST 바"
  ],
  "counts": {
    "creatures": 253,
    "items": 80,
    "spells": 154,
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
    "editionAbility": "Territory (50G): Removes Enchantment effects from target creature (territory). ; Immune to Destroy Item and Steal Item effects."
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
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "先制 ; Neutralizes: [neutral] ; Territory (70G): Deals 30 damage to target [neutral] creature."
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
    "editionAbility": "援護 ; Attack Bonus: Steals (damage dealt x2G) magic from opponent."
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
    "editionAbility": "防御型 ; Global Ability: All creatures cannot use abilities that trigger at Battle End or Upon Defeat."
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
    "editionAbility": "Cannot be targeted by spells or territory abilities. ; Neutralizes: Scroll attacks."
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
    "editionAbility": "防御型 ; Global Ability: All Cepters draw two cards when drawing instead of one."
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
    "editionAbility": "防御型 ; Global Ability: Damage to all creatures from spells and territory abilities is reduced by 10."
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
    "editionAbility": "Immediate ; Territory (30G): Target Cepter can choose movement direction next turn."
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
    "editionAbility": "Does not receive lap recovery. ; Cannot be targeted by [senchant] spells or [senchant] territory abilities."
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
  "dragonsegg": {
    "key": "dragonsegg",
    "name": "Dragon's Egg",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Dragon's Egg",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Territory (100G): Evolves into a random dragon."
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
    "editionAbility": "防御型 ; Global Ability: All creatures cannot use territory abilities."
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
  "gemoid": {
    "key": "gemoid",
    "name": "Gemoid",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 20,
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
    "editionName": "Gemoid",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "防御型 ; HP and MHP cannot be altered by spells or territory abilities. ; Does not claim tolls."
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
    "editionAbility": "防御型 ; Global Ability: Requirements for summoning creatures other than magic cost are ignored."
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
    "editionAbility": "防御型 ; Global Ability: All Cepters cannot be targeted by Flash spells or Flash territory abilities (except those that dispel Enchantment effects)."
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
    "editionHp": 50,
    "editionAbility": "防御型 ; Does not claim tolls. ; Upon Defeat: Transforms into Tyrannosaurus."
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
    "editionAbility": "援護 ; Neutralizes: Scroll attacks. ; Transforms into Androgear if Sky Gear is used as Support."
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
    "editionAbility": "Receives land effect from lands of any element."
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
    "editionAbility": "防御型 ; Global ability: Die yields only 4-6 when rolled normally."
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
    "editionAbility": "防御型 ; Global Ability: Cards of rarity S require 1.5x magic to use. Cards of rarity R and E require double."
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
    "editionAbility": "防御型 ; Global Ability: All territories are prevented from undergoing land transformation via spells or territory abilities and are immune to effects that lower land levels."
  },
  "leadidol": {
    "key": "leadidol",
    "name": "Lead Idol",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Lead Idol",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "防御型 ; Global Ability: Disables Move and Exchange commands."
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
    "editionAbility": "In Battle: ST=(number of territories opponent owns x10). HP=(number of territories user owns x10)."
  },
  "littlefossil": {
    "key": "littlefossil",
    "name": "Little Fossil",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      }
    ],
    "editionName": "Little Fossil",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "防御型 ; Does not claim tolls. ; Upon Defeat: Transforms into Giant Rat."
  },
  "livingclaw": {
    "key": "livingclaw",
    "name": "Living Claw",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "neutral",
    "st": 10,
    "hp": 20,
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
        "phase": "on_hit",
        "type": "inflict_paralysis",
        "callout": "마비",
        "fx": "bolt"
      }
    ],
    "editionName": "Living Claw",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 20,
    "editionAbility": "Attack Bonus: Paralysis ; Item Creature"
  },
  "livingmirror": {
    "key": "livingmirror",
    "name": "Living Mirror",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Living Mirror",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Reflects: Scroll attacks. ; Item Creature"
  },
  "livingrapier": {
    "key": "livingrapier",
    "name": "Living Rapier",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [
      {
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Living Rapier",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 10,
    "editionAbility": "先制 ; Item Creature"
  },
  "livingscroll": {
    "key": "livingscroll",
    "name": "Living Scroll",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "neutral",
    "st": 0,
    "hp": 20,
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
    "editionName": "Living Scroll",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "In Battle: Performs a scroll attack of ST=20 if not equipped with an item. ; Item Creature"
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
    "editionAbility": "Item Creature"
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
    "editionAbility": "防御型 ; Global Ability: Creatures of the same type as those already in play cannot be summoned."
  },
  "metalshambler": {
    "key": "metalshambler",
    "name": "Metal Shambler",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "neutral",
    "st": 20,
    "hp": 70,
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
    "editionName": "Metal Shambler",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 70,
    "editionAbility": "In Battle: ST+30, HP-30 if user possesses less magic than opponent."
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
  "nil": {
    "key": "nil",
    "name": "Nil",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "neutral",
    "st": 60,
    "hp": 60,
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
    "editionName": "Nil",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 60,
    "editionAbility": "Instant Death: 50% ; Battle End: User loses 100G. ; Territory (100G): Deals damage to all creatures equal to 50% their MHP value, then is destroyed."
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
    "editionAbility": "Scroll Critical Hit ; In Battle: ST+30 if Red or Yellow Ogre are in play, HP+30 if Blue or Green Ogre are in play."
  },
  "opalidol": {
    "key": "opalidol",
    "name": "Opal Idol",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Opal Idol",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 20,
    "editionAbility": "防御型 ; Global Ability: In battle, all creatures gain Regenerates ability."
  },
  "possession": {
    "key": "possession",
    "name": "Possession",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "neutral",
    "st": 10,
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
    "editionName": "Possession",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 10,
    "editionAbility": "Territory (80G): Steals target level 1 enemy territory, then is destroyed."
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
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "In Battle: ST & HP= (number of Goblins in play x20). ; Boost: ST & HP+20 to all Goblins."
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
    "editionAbility": "先制 ; Upon Victory: User gains 5 symbols of same element as battle territory."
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
    "editionHp": 30,
    "editionAbility": "Territory (50G): Evolves into a random creature."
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
    "editionAbility": "防御型 ; Global Ability: In battle, all defending creatures gain Attacks First ability."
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
    "editionAbility": "先制 ; 援護 ; Transforms into Androgear if Ground Gear is used as Support."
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
  "trapspider": {
    "key": "trapspider",
    "name": "Trap Spider",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "neutral",
    "st": 30,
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
      }
    ],
    "editionName": "Trap Spider",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Attack Bonus: Paralysis ; Enchanted: \"Mimicry\""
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
    "editionAbility": "Penetrates ; 援護"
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
    "editionAbility": "Instant Death: 50% ; Battle End: Is destroyed."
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
    "editionSt": 50,
    "editionHp": 50,
    "editionAbility": "先制 ; 援護 ; Neutralizes: Scroll attacks. ; Transforms into Gearion if Beast Gear is used as Support."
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
    "editionAbility": "先制 ; Cannot be targeted by spells or territory abilities. ; Neutralizes: Scroll attacks."
  },
  "grassstrider": {
    "key": "grassstrider",
    "name": "Grass Strider",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Grass Strider",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "先制 ; In Battle: ST+ (number of opponent's cards in hand x10)."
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
    "editionAbility": "Boost: ST+20 to invading creatures."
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
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "In Battle: ST & HP+ (current standing x10)."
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
  "barbarian": {
    "key": "barbarian",
    "name": "Barbarian",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Barbarian",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Immediate"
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
  "bia": {
    "key": "bia",
    "name": "Bia",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Bia",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "In Battle: ST & HP+30 if opponent is recipient of Support effect."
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
    "editionAbility": "Claims double the standard toll value. Returns to user's hand if destroyed by spell or territory ability."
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
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "防御型 ; Territory (50): Casts Fog on target land."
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
    "editionAbility": "Cannot be targeted by spells or territory abilities. ; Neutralizes: Attacks from creatures with ST of 40 and up."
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
    "editionAbility": "先制 ; ST+10 each time user receives a lap bonus (up to a maximum of 100)."
  },
  "coaloid": {
    "key": "coaloid",
    "name": "Coaloid",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Coaloid",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "In Battle: ST & HP+ (number of user's [fire] territories x10). ; User gains (number of [fire] territories x50G) magic if destroyed by spell or territory ability."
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
    "editionAbility": "Territory (80G): Summons Ba-al to vacant land of user's choice, then is destroyed. ; Scroll Critical Hit"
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
    "editionAbility": "防御型 ; Territory (30G): Moves to a neighboring land."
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
    "editionAbility": "Territory (50G): Evolves into Mummy."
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
  "dragonewt": {
    "key": "dragonewt",
    "name": "Dragonewt",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "fire",
    "st": 20,
    "hp": 30,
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
    "editionName": "Dragonewt",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Territory (120G): Evolves into Dragon Lord. ; Neutralizes: Scroll attacks."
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
    "editionAbility": "Immediate ; Territory (60G): ST+20 to target creature (up to a maximum of 100)."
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
    "editionAbility": "Neutralizes: 1/2 of damage received (excludes scroll attacks)."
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
    "editionSt": 50,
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
    "editionName": "Hellhound",
    "editionJp": "ヘルハウンド",
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Deals only 1/2 damage to [water] creatures."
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
    "editionAbility": "Territory (30G): User gains (number of creatures destroyed thus far x50G) magic, then number is reset. ; Boost: ST+10 to [fire] [earth] creatures."
  },
  "helltic": {
    "key": "helltic",
    "name": "Helltic",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Helltic",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 20,
    "editionAbility": "Territory (60G): Deals 20 damage to target creature."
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
    "editionAbility": "Territory (20G): Adds Hive Worker to user's hand."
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
  "kasha": {
    "key": "kasha",
    "name": "Kasha",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Kasha",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "In Battle: ST & HP+20 if battle territory has an Enchantment upon it."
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
  "peluda": {
    "key": "peluda",
    "name": "Peluda",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "fire",
    "st": 40,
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
    "triggers": [],
    "editionName": "Peluda",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Territory (100G): Deals 10 damage to all [neutral] [water] [earth] [air] creatures."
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
    "editionAbility": "Cannot be targeted by spells or territory abilities. ; In Battle: ST & HP+20 when user's book has 3 fewer remaining cards than opponent's book."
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
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "In Battle: ST+20 when invading."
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
    "editionAbility": "Upon Defeat: Returns to user's hand."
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
    "editionSt": 30,
    "editionHp": 40,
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
    "editionAbility": "HP increases for every point of damage received from [fire] creatures (excludes scroll attacks)."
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
    "editionAbility": "援護 ; Territory (30G): Clears all Cepters of Enchantments."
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
    "editionAbility": "Scroll Critical Hit ; In Battle: Performs a scroll attack of ST=20 if not equipped with an item."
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
    "editionAbility": "Upon Defeat: HP-30 to opponent's base HP."
  },
  "tokebi": {
    "key": "tokebi",
    "name": "Tokebi",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Tokebi",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Immediate ; Territory (0G): Releases target territory from user's control and reverts it to magic."
  },
  "ukobach": {
    "key": "ukobach",
    "name": "Ukobach",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "fire",
    "st": 40,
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Ukobach",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "In Battle: ST & HP+20 if user has less magic than opponent Cepter."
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
    "editionSt": 60,
    "editionHp": 50,
    "editionAbility": "先制 ; Neutralizes: [fire] ; In Battle: Performs a scroll attack of its base ST value if not equipped with an item."
  },
  "dragonlord": {
    "key": "dragonlord",
    "name": "Dragon Lord",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "fire",
    "st": 70,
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
      }
    ],
    "editionName": "Dragon Lord",
    "editionJp": null,
    "editionSt": 70,
    "editionHp": 70,
    "editionAbility": "先制 ; Boost: ST+10 to ST=60 or more creatures. ; Battle End: Evolves into Dragonewt."
  },
  "ahuizotl": {
    "key": "ahuizotl",
    "name": "Ahuizotl",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Ahuizotl",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Territory (80G): Transforms target territory belonging to user into a [water] land."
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
    "editionAbility": "In Battle: HP= (number of creatures destroyed thus far x5)."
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
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "Neutralizes: [earth] [air] ; Territory (30G): Evolves into Mistwing."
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
    "editionHp": 40,
    "editionAbility": "In Battle: ST & HP+ (round number)."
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
    "editionAbility": "後手 ; Battle End: Destroys a single card at random from user's hand."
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
    "editionAbility": "援護 ; Battle Start: MHP+ (supporting creature's MHP). (Up to a maximum of 100)."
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
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "-"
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
    "editionName": "Bookworm",
    "editionJp": "ブックワーム",
    "editionSt": 10,
    "editionHp": 20,
    "editionAbility": "Territory (40G): User chooses a card from target enemy Cepter's hand and destroys it."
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
    "editionAbility": "Neutralizes: Penetrates"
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
    "editionAbility": "Neutralizes: All non-scroll attacks. ; User pays (amount of neutralized damage x2G) magic."
  },
  "deathquito": {
    "key": "deathquito",
    "name": "Deathquito",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "begins"
    ],
    "element": "water",
    "st": 30,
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
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      }
    ],
    "editionName": "Deathquito",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 20,
    "editionAbility": "先制 ; Attack Bonus: Destroys a card at random from opponent Cepter's hand."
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
    "editionName": "Deep-sea Dragon",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "先制 ; Neutralizes: [water] ; In Battle: Performs a scroll attack of its base ST value if not equipped with an item."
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
    "editionAbility": "Penetrates ; In Battle: ST= (number of user's [water] territories x10)."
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
    "editionAbility": "Territory (40G): User draws a card. ; Upon Defeat: User draws a card."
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
    "editionAbility": "Battle End: MHP+10 (up to a maximum of 100)."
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
    "editionAbility": "防御型 ; Battle End: User gains (damage received x5G) magic (excludes scroll attacks)."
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
    "editionAbility": "Territory (50G): Adds Paralysis to target creature."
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
    "editionAbility": "Regenerates: Except when on [fire] land."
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
  "lamia": {
    "key": "lamia",
    "name": "Lamia",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Lamia",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Enchanted: \"Spirit Walk\" ; Territory (40G): ST-20 to target creature."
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
  "lukoie": {
    "key": "lukoie",
    "name": "Luk-Oie",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Luk-Oie",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Enchanted: \"Land Protection\" ; In Battle: HP+20 if battle territory has no Enchantment upon it."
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
    "editionAbility": "In Battle: ST & HP= (number of [water] symbols owned by user)."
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
    "editionAbility": "Neutralizes: [fire] [water] ; Territory (30G): Evolves into Aquahorn."
  },
  "nobleshaman": {
    "key": "nobleshaman",
    "name": "Noble Shaman",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "water",
    "st": 20,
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
      }
    ],
    "editionName": "Noble Shaman",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Scroll Critical Hit ; Territory (50G): Removes Enchantments from all creatures (territories)."
  },
  "poseidon": {
    "key": "poseidon",
    "name": "Poseidon",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "water",
    "st": 50,
    "hp": 60,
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
    "editionName": "Poseidon",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "Boost: HP+20 to defending creatures."
  },
  "quicksilver": {
    "key": "quicksilver",
    "name": "Quicksilver",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Quicksilver",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Territory (60G): Evolves into creature with highest MHP currently in play."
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
    "editionHp": 70,
    "editionAbility": "Neutralizes: Creatures with MHP of 50 and up. ; Boost: HP+10 to [water] [air] creatures."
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
    "editionAbility": "Neutralizes: [neutral] ; Instant Death: 80% against [neutral] creatures."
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
    "editionAbility": "防御型 ; In Battle: No effects or abilities can be used during battle."
  },
  "seahag": {
    "key": "seahag",
    "name": "Sea Hag",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [
      {
        "phase": "on_hit",
        "type": "steal_gold",
        "callout": "마력 강탈",
        "fx": "gold"
      }
    ],
    "editionName": "Sea Hag",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Enchanted: \"Greed\""
  },
  "sirgawain": {
    "key": "sirgawain",
    "name": "Sir Gawain",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Sir Gawain",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "In Battle: ST & HP+30 after round 20."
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
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "防御型 ; Territory (50G): Adds Holy Word 0 to target Cepter."
  },
  "tarasque": {
    "key": "tarasque",
    "name": "Tarasque",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "water",
    "st": 50,
    "hp": 60,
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
        "phase": "pre_strike",
        "type": "last_strike",
        "callout": "후공",
        "fx": "ash"
      }
    ],
    "editionName": "Tarasque",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "後手"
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
    "editionAbility": "Battle End: User draws a card if an item was equipped on Triton during battle."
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
    "editionAbility": "In Battle: HP= (number of user's [water] territories x20). ; Neutralizes: [water]"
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
    "editionAbility": "防御型 ; In Battle: HP+30"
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
    "editionAbility": "Neutralizes: [fire] ; Instant Death: 60% against [fire] creatures."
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
    "editionAbility": "防御型 ; Instant Death: 80% against creatures with MHP of 30 and under."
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
    "editionAbility": "Can move to any vacant land within the area. ; Cannot be targeted by spells or territory abilities."
  },
  "bonegolem": {
    "key": "bonegolem",
    "name": "Bone Golem",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "earth",
    "st": 40,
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
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Bone Golem",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "再生 ; Territory (60G): Transforms target Skeleton into Bone Golem."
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
    "editionAbility": "In Battle: ST+ (number of [earth] creatures in play x5). ; Territory (50G): Evolves into Mudman."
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
    "editionHp": 70,
    "editionAbility": "援護 ; Boost: HP+10 to [fire] [earth] creatures."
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
    "editionAbility": "Attacks twice."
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
    "editionAbility": "援護 ; Can move to any vacant [earth] land within the area."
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
    "editionAbility": "In Battle: HP-20 if battle territory has an Enchantment upon it."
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
    "editionSt": 30,
    "editionHp": 40,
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
    "editionAbility": "援護 ; Cannot be targeted by spells or territory abilities."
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
    "editionHp": 60,
    "editionAbility": "先制 ; Neutralizes: [earth] ; Territory (80G): Deals 30 damage to target [fire] or [air] creature."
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
    "editionAbility": "再生 ; Territory (20G): Recovers target creature's HP by 30."
  },
  "heraldspirit": {
    "key": "heraldspirit",
    "name": "Herald Spirit",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Herald Spirit",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Immediate ; Territory (50G): Adds Enlightenment to user until next round."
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
    "editionAbility": "Attack Bonus: Poison ; Boost: ST-10 to [air] creatures."
  },
  "hypnosloth": {
    "key": "hypnosloth",
    "name": "Hypno Sloth",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "earth",
    "st": 20,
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
    "weight": "light",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": -1.8,
      "shakePx": 8,
      "shakeMs": 300,
      "chromaticPx": 3.5
    },
    "triggers": [],
    "editionName": "Hypno Sloth",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Immediate ; Territory (40G): Adds Holy Word 1 to target Cepter."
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
    "editionAbility": "Immediate ; Territory (40G): MHP+10 to target creature (up to a maximum of 100)."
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
    "editionAbility": "防御型 ; Upon Defeat: User gains (lap number x50G) magic."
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
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Scroll Critical Hit ; Territory (30G): Returns last destroyed creature to hand."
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
    "editionAbility": "援護 ; HP & MHP cannot be altered by spells or territory abilities."
  },
  "pangolin": {
    "key": "pangolin",
    "name": "Pangolin",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "earth",
    "st": 30,
    "hp": 60,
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Pangolin",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 60,
    "editionAbility": "In Battle: 50% chance of HP=30."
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
  "revenant": {
    "key": "revenant",
    "name": "Revenant",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "earth",
    "st": 20,
    "hp": 50,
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
        "phase": "battle_start",
        "type": "transform",
        "callout": "변신!",
        "fx": "magic"
      },
      {
        "phase": "on_hit",
        "type": "inflict_paralysis",
        "callout": "마비",
        "fx": "bolt"
      }
    ],
    "editionName": "Revenant",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 50,
    "editionAbility": "Attack Bonus: Paralysis ; In Battle: Transforms into Vampire if battle territory has an Enchantment upon it."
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
    "editionAbility": "Immediate ; Territory (40G): Adds Peace to itself."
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
    "editionAbility": "援護 ; Immune to Destroy Item and Steal Item effects."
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
    "editionAbility": "Immediate ; Territory (80G): Transforms target territory in user's possession to a [earth] land."
  },
  "seismodon": {
    "key": "seismodon",
    "name": "Seismodon",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "earth",
    "st": 40,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.15,
      "tiltDeg": 2.8,
      "shakePx": 14,
      "shakeMs": 420,
      "chromaticPx": 3
    },
    "triggers": [],
    "editionName": "Seismodon",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "Territory (120G): Evolves into Brontides. ; Upon Defeat: Lowers level of battle territory by 1."
  },
  "spinyagama": {
    "key": "spinyagama",
    "name": "Spiny Agama",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Spiny Agama",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Reflects: 1/2 of damage received (excludes scroll attacks). ; Territory (80G): Evolves into Seismodon."
  },
  "spudfolk": {
    "key": "spudfolk",
    "name": "Spudfolk",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "earth",
    "st": 0,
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
    "editionName": "Spudfolk",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 40,
    "editionAbility": "Territory (0G): User gains (number of [earth] creatures in play x20G) magic. ; Upon Defeat: User gains (number of [fire] creatures in play x10G) magic."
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
    "editionAbility": "援護"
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
    "editionAbility": "Upon Victory: ST & MHP+10 (up to a maximum of 100)."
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
    "editionSt": 40,
    "editionHp": 10,
    "editionAbility": "後手 ; Instant Death: 70% ; Upon Victory: Destroys any cards identical to defeated creature in opponent Cepter's book and hand."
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
    "editionAbility": "先制 ; Attack Bonus: HP+ (damage dealt to opponent)."
  },
  "venomouspore": {
    "key": "venomouspore",
    "name": "Venomouspore",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "earth",
    "st": 10,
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
    "triggers": [
      {
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ],
    "editionName": "Venomouspore",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "防御型 ; 再生 ; Territory (100G): Plague"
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
    "editionAbility": "In Battle: ST+30 when invading."
  },
  "weretiger": {
    "key": "weretiger",
    "name": "Weretiger",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "earth",
    "st": 60,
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
      "impact": "critical"
    },
    "hitRhythmMs": [
      0,
      75
    ],
    "hitCount": 2,
    "weight": "colossal",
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
    "editionName": "Weretiger",
    "editionJp": null,
    "editionSt": 60,
    "editionHp": 50,
    "editionAbility": "In Battle: ST & HP-20 in round 25 and later."
  },
  "wolverine": {
    "key": "wolverine",
    "name": "Wolverine",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Wolverine",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "Immediate ; Toll value for occupied territory becomes 1.5x."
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
  "assassin": {
    "key": "assassin",
    "name": "Assassin",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "air",
    "st": 40,
    "hp": 10,
    "motion": "shadow_blink",
    "prop": "dagger",
    "propStyle": "thrust",
    "fx": "slash",
    "secondaryFx": "death",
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
        "phase": "battle_end",
        "type": "return_hand",
        "callout": "손패 복귀",
        "fx": "gale"
      }
    ],
    "editionName": "Assassin",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 10,
    "editionAbility": "Territory (80G): Destroys target creature if it has taken damage of 20 or more, then returns to user's hand."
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
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Critical Hit: Creatures with MHP of 30 and under."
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
    "editionAbility": "先制 ; Battle End: Items equipped recycle to user's book."
  },
  "cherub": {
    "key": "cherub",
    "name": "Cherub",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "air",
    "st": 10,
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
    "editionName": "Cherub",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 30,
    "editionAbility": "Attack Bonus: 60% chance of causing creatures with MHP of 50 and up to return to their hand."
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
    "editionAbility": "Territory (20G): User chooses a card from target Cepter's hand and destroys it. Target Cepter draws a new card."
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
    "editionAbility": "Neutralizes: [earth] ; Instant Death: 60% to [earth] creatures."
  },
  "doodlebeetle": {
    "key": "doodlebeetle",
    "name": "Doodle Beetle",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "air",
    "st": 10,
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
    "weight": "light",
    "camera": {
      "zoom": 1.07,
      "tiltDeg": 1.5,
      "shakePx": 6,
      "shakeMs": 230,
      "chromaticPx": 1.2
    },
    "triggers": [],
    "editionName": "Doodle Beetle",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "防御型 ; Enchanted: \"Quicksand\""
  },
  "flyingpuffer": {
    "key": "flyingpuffer",
    "name": "Flying Puffer",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "air",
    "st": 20,
    "hp": 40,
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
    "editionName": "Flying Puffer",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "Upon Victory: Is destroyed. ; Upon Defeat: Destroys opponent."
  },
  "fortress": {
    "key": "fortress",
    "name": "Fortress",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "air",
    "st": 10,
    "hp": 50,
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
    "editionName": "Fortress",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 50,
    "editionAbility": "防御型 ; Territory (30G): Deals 10 damage to target creature."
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
    "editionAbility": "In Battle: ST & HP= (number of [air] creatures in play x10)."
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
    "editionAbility": "Territory (30G): Adds Holy Word 6 to target Cepter. ; Able to move to any vacant [air] land in the area."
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
    "editionAbility": "Battle End: Lowers level of battle territory by 1 unless it's an [air] land."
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
    "editionSt": 60,
    "editionHp": 50,
    "editionAbility": "先制 ; Neutralizes: [air] ; Territory (80G): Deals 30 damage to target [water] or [earth] creature."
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
    "editionAbility": "Territory (60G): Target enemy Cepter loses (number of symbols owned x5G) magic. ; Boost: ST+10 to [water] [air] creatures."
  },
  "mirage": {
    "key": "mirage",
    "name": "Mirage",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Mirage",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Enchanted: \"Simulacrum\""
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
    "editionHp": 50,
    "editionAbility": "先制 ; In Battle: ST & HP= (number of [neutral] creatures in play x10)."
  },
  "mutitan": {
    "key": "mutitan",
    "name": "Mutitan",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Mutitan",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 60,
    "editionAbility": "Enchanted: \"Senility\""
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
    "editionSt": 20,
    "editionHp": 40,
    "editionAbility": "先制 ; In Battle: ST+ (level of battle territory x20)."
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
    "editionAbility": "先制 ; Attack Bonus: Paralysis"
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
    "editionAbility": "Critical Hit: [neutral] ; 再生"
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
    "editionAbility": "先制 ; Cannot be targeted by spells or territory abilities ; Neutralizes: Scroll attacks."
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
    "editionAbility": "Multiplies when moving, leaving copies in both former and new locations."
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
    "editionAbility": "Battle End: ST & MHP+10 if opponent equipped an item (up to a maximum of 100)."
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
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "Territory (60G): Moves target creature belonging to user 2 spaces."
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
    "editionAbility": "In Battle: ST+(number of creatures destroyed thus far x5)."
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
    "editionAbility": "Attack Bonus: Confusion ; Boost: HP-10 to [earth] creatures."
  },
  "spriggan": {
    "key": "spriggan",
    "name": "Spriggan",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "triggers": [],
    "editionName": "Spriggan",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "Territory (80G): Evolves into Grendel."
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
    "editionAbility": "Attack Bonus: Opponent's ST=0."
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
    "editionAbility": "先制 ; Enchanted: \"Phantasm\" ; Territory (100G): Evolves into Armed Princess."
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
    "editionAbility": "Neutralizes: Attacks from creatures with MHP of 40 and up. ; Territory (100G): Evolves into Garuda."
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
    "editionSt": 40,
    "editionHp": 40,
    "editionAbility": "先制 ; Scroll Critical Hit ; Can move to any opponent-owned [air] land in the area."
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
    "editionSt": 10,
    "editionHp": 40,
    "editionAbility": "Attacks twice."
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
    "editionAbility": "先制 ; 防御型 ; In Battle: ST+30, HP-10"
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
    "editionAbility": "防御型 ; Level of occupied land cannot be changed."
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
    "editionAbility": "Territory (30G): Steals (number of spell and item cards in target enemy Cepter's hand x20G) magic. ; Scroll Critical Hit"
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
    "editionAbility": "先制 ; Can move to any vacant [air] land in the area."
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
    "editionSt": 30,
    "editionHp": 40,
    "editionAbility": "-"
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
    "editionAbility": "先制 ; 援護 ; HP & MHP cannot be damaged by spells or territory abilities."
  },
  "crimsonvine": {
    "key": "crimsonvine",
    "name": "Crimson Vine",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
    "st": 30,
    "hp": 50,
    "motion": "whip_lash",
    "prop": "tentacle",
    "propStyle": "swing",
    "fx": "poison",
    "secondaryFx": "claw",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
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
        "type": "drain_hp",
        "callout": "흡수",
        "fx": "heal"
      }
    ],
    "editionName": "Crimson Vine",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 50,
    "editionAbility": "Attack Bonus: HP+ (damage dealt to opponent)."
  },
  "flammefleur": {
    "key": "flammefleur",
    "name": "Flammefleur",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
    "st": 50,
    "hp": 40,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Flammefleur",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "In Battle: ST= (number of [fire] [earth] territories user owns x10). ; Battle End: Destroys opponent if no damage was dealt to opponent during battle."
  },
  "fontaciel": {
    "key": "fontaciel",
    "name": "Fontaciel",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
    "st": 40,
    "hp": 30,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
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
    "editionName": "Fontaciel",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 30,
    "editionAbility": "In Battle: HP= (number of [water] [air] territories user owns x10). ; Territory (50G): MHP+5 to all user's creatures (up to a maximum of 100)."
  },
  "frostbeast": {
    "key": "frostbeast",
    "name": "Frost Beast",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
    "st": 0,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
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
        "type": "reflect",
        "callout": "반사",
        "fx": "reflect"
      }
    ],
    "editionName": "Frost Beast",
    "editionJp": null,
    "editionSt": 0,
    "editionHp": 30,
    "editionAbility": "Reflects: [fire] [water] [earth] [air]"
  },
  "gogma": {
    "key": "gogma",
    "name": "Gogma",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
    "st": 40,
    "hp": 50,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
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
    "editionName": "Gogma",
    "editionJp": null,
    "editionSt": 40,
    "editionHp": 50,
    "editionAbility": "先制 ; Territory (200G): Raises target level 1 territory to level 3."
  },
  "jackolantern": {
    "key": "jackolantern",
    "name": "Jack-o'-Lantern",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
    "st": 10,
    "hp": 60,
    "motion": "swarm_buzz",
    "prop": "claw",
    "propStyle": "thrust",
    "fx": "claw",
    "secondaryFx": "poison",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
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
        "phase": "on_hit",
        "type": "steal_gold",
        "callout": "마력 강탈",
        "fx": "gold"
      }
    ],
    "editionName": "Jack-o'-Lantern",
    "editionJp": null,
    "editionSt": 10,
    "editionHp": 60,
    "editionAbility": "後手 ; Attack Bonus: Steals (own remaining base HP x2G) magic from opponent Cepter."
  },
  "magmaavatar": {
    "key": "magmaavatar",
    "name": "Magma Avatar",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ],
    "editionName": "Magma Avatar",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "In Battle: ST & HP= (number of [fire] [earth] lands owned by user x15)."
  },
  "stormavatar": {
    "key": "stormavatar",
    "name": "Storm Avatar",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
    "st": 30,
    "hp": 30,
    "motion": "bolt_strike",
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
    "editionName": "Storm Avatar",
    "editionJp": null,
    "editionSt": 30,
    "editionHp": 30,
    "editionAbility": "In Battle: ST & HP= (number of [water] [air] lands owned by user x15)."
  },
  "stymphalides": {
    "key": "stymphalides",
    "name": "Stymphalides",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
    "st": 50,
    "hp": 40,
    "motion": "lunge_slash",
    "prop": "sword",
    "propStyle": "swing",
    "fx": "slash",
    "secondaryFx": null,
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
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
        "phase": "on_hit",
        "type": "penetrate",
        "callout": "관통",
        "fx": "pierce"
      }
    ],
    "editionName": "Stymphalides",
    "editionJp": null,
    "editionSt": 50,
    "editionHp": 40,
    "editionAbility": "Penetrates: [water] [air]"
  },
  "warlock": {
    "key": "warlock",
    "name": "Warlock",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "element": "dual",
    "st": 20,
    "hp": 30,
    "motion": "cast_pillar",
    "prop": "staff",
    "propStyle": "cast",
    "fx": "magic",
    "secondaryFx": "magic",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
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
    "editionName": "Warlock",
    "editionJp": null,
    "editionSt": 20,
    "editionHp": 30,
    "editionAbility": "Cannot be targeted by spells or territory abilities. ; Territory (60G): Adds Anti-Magic to target Cepter. ; Scroll Critical Hit"
  }
};
  const ITEM_SCRIPTS = {
  "abyssaltome": {
    "key": "abyssaltome",
    "name": "Abyssal Tome",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
      "begins"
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
    "editionName": "Abyssal Tome",
    "editionJp": null,
    "editionAbility": "Attack Bonus: Transforms opponent into Statue. ; Battle End: Equipped creature is transformed into Statue."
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
    "editionAbility": "Battle End: Deals amount of damage received during battle to opponent's base HP."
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
    "editionAbility": "ST+20 ; Attack Bonus: 100% Instant Death against Defensive creatures."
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
  "bladeofculdra": {
    "key": "bladeofculdra",
    "name": "Blade of Culdra",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Blade of Culdra",
    "editionJp": null,
    "editionAbility": "ST+40 ; HP+40 ; Attack Bonus: Opponent Cepter discards entire hand and draws 6 new cards."
  },
  "blasterray": {
    "key": "blasterray",
    "name": "Blaster Ray",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Blaster Ray",
    "editionJp": null,
    "editionAbility": "Scroll Attack: 50% chance of moving opponent to a random vacant land."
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
  "corrosiveknife": {
    "key": "corrosiveknife",
    "name": "Corrosive Knife",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Corrosive Knife",
    "editionJp": null,
    "editionAbility": "Battle End: Destroys opponent if they regenerated."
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
    "editionAbility": "ST=0 ; Reflects: All non-scroll attacks."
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
  "cursedseal": {
    "key": "cursedseal",
    "name": "Cursed Seal",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Cursed Seal",
    "editionJp": null,
    "editionAbility": "Upon Defeat: Deals damage equal to 50% of opponent's base HP."
  },
  "deathchoker": {
    "key": "deathchoker",
    "name": "Death Choker",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
      },
      {
        "phase": "battle_end",
        "type": "self_destruct",
        "callout": "자폭/소멸",
        "fx": "ember"
      }
    ],
    "editionName": "Death Choker",
    "editionJp": null,
    "editionAbility": "ST+30 ; Penetrates ; Battle End: Equipped creature is destroyed."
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
  "doomneedle": {
    "key": "doomneedle",
    "name": "Doom Needle",
    "jp": null,
    "number": null,
    "editions": [
      "saga",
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
    "triggers": [],
    "editionName": "Doom Needle",
    "editionJp": null,
    "editionAbility": "ST+20 ; Battle End: Adds Senility to opponent."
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
    "editionAbility": "Neutralizes: [earth] ; Neutralizes all non-scroll attack damage when equipped by a [earth] creature."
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
    "editionAbility": "Neutralizes: [fire] ; Neutralizes all non-scroll attack damage when equipped by a [fire] creature."
  },
  "firestone": {
    "key": "firestone",
    "name": "Fire Stone",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Fire Stone",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST=30 ; Scroll Critical Hit: [water] [air]"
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
    "editionAbility": "HP+ (number of cards in user's hand x10)."
  },
  "forcebracelet": {
    "key": "forcebracelet",
    "name": "Force Bracelet",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Force Bracelet",
    "editionJp": null,
    "editionAbility": "ST+ (number of cards in user's hand x10)."
  },
  "freezingwind": {
    "key": "freezingwind",
    "name": "Freezing Wind",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Freezing Wind",
    "editionJp": null,
    "editionAbility": "Scroll Attack: ST=30 ; Scroll Critical Hit: [fire] [earth]"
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
    "editionAbility": "ST=0 ; Neutralizes: All non-scroll attacks."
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
    "editionAbility": "ST+20 ; HP+20"
  },
  "godlesspike": {
    "key": "godlesspike",
    "name": "Godless Pike",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Godless Pike",
    "editionJp": null,
    "editionAbility": "ST+20 ; Upon Victory: Lowers value of symbols of the same element as opponent by 50%."
  },
  "gremlinclaw": {
    "key": "gremlinclaw",
    "name": "Gremlin Claw",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "category": "tool",
    "equipWave": "curse",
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
    "editionName": "Gremlin Claw",
    "editionJp": null,
    "editionAbility": "Battle Start: Destroys opponent's weapon, scroll, or tool."
  },
  "gremlintooth": {
    "key": "gremlintooth",
    "name": "Gremlin Tooth",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Gremlin Tooth",
    "editionJp": null,
    "editionAbility": "Battle Start: Destroys opponent's armor, tool, or supporting creature."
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
    "editionAbility": "ST+30 ; Immune to Destroy Item and Steal Item effects."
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
    "editionAbility": "ST+ (number of [fire] creatures in play x10). ; HP+ (number of [earth] creatures in play x10)."
  },
  "magmacounter": {
    "key": "magmacounter",
    "name": "Magma Counter",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Magma Counter",
    "editionJp": null,
    "editionAbility": "HP+20 ; Neutralizes: [fire] [earth]"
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
    "editionAbility": "ST+20 ; Critical Hit: When equipped creature is [fire] or [earth]"
  },
  "metamorphosebelt": {
    "key": "metamorphosebelt",
    "name": "Metamorphose Belt",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Metamorphose Belt",
    "editionJp": null,
    "editionAbility": "Transforms equipped creature into Grass Strider."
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
    "editionAbility": "HP+20 ; Equipped creature becomes [neutral] ."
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
    "editionAbility": "先制 ; Attack Bonus: Opponent's base ST=0."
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
    "editionAbility": "Neutralizes: Scroll attacks and Penetrates ability."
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
    "editionAbility": "Scroll Attack: ST=30 ; Battle End: Recycles to Hand"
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
    "editionAbility": "Reflects: 1/2 of damage received (excluded scroll attacks)."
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
    "editionAbility": "ST+ (number of [air] creatures in play x10). ; HP+ (number of [water] creatures in play x10)."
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
    "editionAbility": "ST+60 ; HP-30."
  },
  "stormcounter": {
    "key": "stormcounter",
    "name": "Storm Counter",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Storm Counter",
    "editionJp": null,
    "editionAbility": "HP+20 ; Neutralizes: [water] [air]"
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
    "editionAbility": "ST+20 ; Critical Hit: When equipped creature is [water] or [air]"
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
    "editionAbility": "Upon Defeat: User draws cards until their hand contains 6 cards."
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
    "editionAbility": "Attacks twice."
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
    "editionAbility": "HP+30 ; Immune to Destroy Item and Steal Item effects."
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
    "editionAbility": "Neutralizes: [water] ; Neutralizes all non-scroll attack damage when equipped by a [water] creature."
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
    "editionAbility": "Neutralizes: [air] ; Neutralizes all non-scroll attack damage when equipped by an [air] creature."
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
    "editionAbility": "User draws 6 cards if user owns a combined total of 5 or more [water] and [air] territories."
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
    "editionAbility": "Target territory's level becomes 1 if user owns a combined total of 5 or more [water] and [air] territories."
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
    "editionName": "Anti-Element",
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
    "editionAbility": "Destroys target [neutral] creature."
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
    "editionAbility": "Deals 40 damage to target creature if user owns a combined total of 5 or more [fire] and [earth] territories."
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
    "editionAbility": "Target enemy Cepter cannot claim tolls for 2 rounds."
  },
  "bravesong": {
    "key": "bravesong",
    "name": "Brave Song",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Brave Song",
    "editionJp": null,
    "editionAbility": "Protection: ST+20 for 4 rounds."
  },
  "bulimia": {
    "key": "bulimia",
    "name": "Bulimia",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Bulimia",
    "editionJp": null,
    "editionAbility": "Destroys a single card at random from hand of target creature's owner at Battle End. ; Doublecast"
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
    "editionAbility": "Deals 20 damage to all [water] and [air] creatures."
  },
  "capture": {
    "key": "capture",
    "name": "Capture",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Capture",
    "editionJp": null,
    "editionAbility": "User chooses an item card from target enemy Cepter's hand and steals it."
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
    "editionAbility": "Moves target creature belonging to user 2 spaces. ; Recycles to Book."
  },
  "cleanse": {
    "key": "cleanse",
    "name": "Cleanse",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Cleanse",
    "editionJp": null,
    "editionAbility": "Removes Enchantment from target creature (territory). ; Doublecast"
  },
  "comet": {
    "key": "comet",
    "name": "Comet",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Comet",
    "editionJp": null,
    "editionAbility": "Lowers level of target enemy territory by 2."
  },
  "conspiracy": {
    "key": "conspiracy",
    "name": "Conspiracy",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Conspiracy",
    "editionJp": null,
    "editionAbility": "User can summon creatures for no magic cost if creatures of higher cost are already in play. Lasts until user reaches the castle."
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
  "crusher": {
    "key": "crusher",
    "name": "Crusher",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Crusher",
    "editionJp": null,
    "editionAbility": "User chooses a non-creature card from target enemy Cepter's hand and destroys it. ; Doublecast"
  },
  "crusherstorm": {
    "key": "crusherstorm",
    "name": "Crusher Storm",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Crusher Storm",
    "editionJp": null,
    "editionAbility": "Destroys all item cards from all Cepters' hands."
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
    "editionAbility": "ST=0 to target creature. ; Doublecast"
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
  "desolation": {
    "key": "desolation",
    "name": "Desolation",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Desolation",
    "editionJp": null,
    "editionAbility": "Lowers the level of all level 3 territories by 1."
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
    "editionAbility": "HP=1/2 to all creatures with MHP of 60 and up."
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
    "editionAbility": "Removes Enchantment from target Cepter. ; Recycles to Book."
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
    "editionAbility": "Level of target Cepter's lands cannot be changed for 3 rounds."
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
  "elevation": {
    "key": "elevation",
    "name": "Elevation",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Elevation",
    "editionJp": null,
    "editionAbility": "Raises the level of target level 1 territory by 1."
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
    "editionAbility": "If any card exists more than once across all Cepters' hands, said copies of that card are destroyed."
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
  "fame": {
    "key": "fame",
    "name": "Fame",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Fame",
    "editionJp": null,
    "editionAbility": "User gains (own highest-level territory's level x100G) magic."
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
    "editionAbility": "MHP+20, ST-20 to target creature. ; Doublecast"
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
    "editionAbility": "User draws 1 card. ; Adds Find to hand."
  },
  "fistfight": {
    "key": "fistfight",
    "name": "Fistfight",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Fistfight",
    "editionJp": null,
    "editionAbility": "No effects or abilities can be used during battle on the target territory. ; Doublecast"
  },
  "float": {
    "key": "float",
    "name": "Float",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Float",
    "editionJp": null,
    "editionAbility": "Target Cepter's die roll yields a 5 for 2 rounds."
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
    "editionAbility": "Transports user to nearest [earth] land within the area. User cannot roll the die this turn."
  },
  "forfeit": {
    "key": "forfeit",
    "name": "Forfeit",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Forfeit",
    "editionJp": null,
    "editionAbility": "Target Cepter's symbols of selected element and area are reverted to magic."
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
    "editionAbility": "Deals 20 damage to all [fire] and [earth] creatures."
  },
  "frostneedle": {
    "key": "frostneedle",
    "name": "Frost Needle",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Frost Needle",
    "editionJp": null,
    "editionAbility": "Deals 30 damage to target [fire] or [earth] creature."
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
    "editionAbility": "Target Cepter gains 100G magic and draws a card."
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
    "editionAbility": "Places Goblin on land occupied by user if it is currently empty. ; Adds Goblin's Lair to hand."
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
    "editionAbility": "Raises target territory's toll value to 1.5x. ; In Battle: HP-10"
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
  "holdcurse": {
    "key": "holdcurse",
    "name": "Hold Curse",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Hold Curse",
    "editionJp": null,
    "editionAbility": "Target Cepter's territories with Enchantments cannot be targeted by Enchantment spells or Enchantment territory abilities for 8 rounds."
  },
  "holyasylum": {
    "key": "holyasylum",
    "name": "Holy Asylum",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Holy Asylum",
    "editionJp": null,
    "editionAbility": "Target creature's HP and MHP cannot be altered by spells or territory abilities. ; Territory level cannot be lowered."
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
    "editionName": "Holy Blight",
    "editionJp": "ホーリーブライト",
    "editionAbility": "Deals 20 damage to all [neutral] creatures in target area."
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
    "editionAbility": "Target Cepter's next die roll yields an 8."
  },
  "hunterssong": {
    "key": "hunterssong",
    "name": "Hunter's Song",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Hunter's Song",
    "editionJp": null,
    "editionAbility": "Protection: Target Cepter gains 200G magic for every creature they destroy in battle for 4 rounds."
  },
  "hustle": {
    "key": "hustle",
    "name": "Hustle",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Hustle",
    "editionJp": null,
    "editionAbility": "In battle, ST & HP+30 to target creature. ; Doublecast"
  },
  "illness": {
    "key": "illness",
    "name": "Illness",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Illness",
    "editionJp": null,
    "editionAbility": "In battle, ST & HP-20 to target creature. ; Doublecast"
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
  "innocence": {
    "key": "innocence",
    "name": "Innocence",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Innocence",
    "editionJp": null,
    "editionAbility": "Target Cepter is exempt from tolls but cannot invade enemy territories for 2 rounds."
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
  "intrusion": {
    "key": "intrusion",
    "name": "Intrusion",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Intrusion",
    "editionJp": null,
    "editionAbility": "User invades target enemy territory with creature from hand that has no summoning conditions."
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
    "editionAbility": "Transports user to nearest [water] land within the area. User cannot roll the die this turn."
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
    "editionAbility": "User steals (number of target's possessed territories x20G) magic from target enemy Cepter."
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
    "editionAbility": "Target territory cannot be targeted by spells or territory abilities (except those that dispel [senchant] effects)."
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
    "editionAbility": "In battle, target creature's ST & HP= (random value between 10-70)."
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
  "lunaticlight": {
    "key": "lunaticlight",
    "name": "Lunatic Light",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Lunatic Light",
    "editionJp": null,
    "editionAbility": "Swaps target creature's ST and HP values."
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
    "editionAbility": "MHP+5 to all creatures (up to a maximum of 100)."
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
  "mesozoicsong": {
    "key": "mesozoicsong",
    "name": "Mesozoic Song",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Mesozoic Song",
    "editionJp": null,
    "editionAbility": "Protection: Transforms into Tyrannosaurus for 3 rounds."
  },
  "mimicry": {
    "key": "mimicry",
    "name": "Mimicry",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Mimicry",
    "editionJp": null,
    "editionAbility": "Target creature receives land effect from lands of any element. ; Doublecast"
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
    "editionAbility": "Transports user to nearest [fire] land within the area. User cannot roll the die this turn."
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
    "editionAbility": "MHP+20 to target creature (up to a maximum of 100). ; Adds Poison."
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
  "paralyzer": {
    "key": "paralyzer",
    "name": "Paralyzer",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Paralyzer",
    "editionJp": null,
    "editionAbility": "Adds Paralysis to target creature. ; Doublecast"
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
    "editionAbility": "Target territory cannot be invaded. ; Target territory's toll value becomes 0."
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
    "editionAbility": "Transports user to nearest [air] land within the area. User cannot roll the die this turn."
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
    "editionAbility": "User views the top 6 cards in target enemy Cepter's book, then selects 1 to destroy. ; Doublecast"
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
    "editionAbility": "Transforms target territory into a [multi] land."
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
    "editionAbility": "Target creature reflects all non-scroll attack damage during battle."
  },
  "refresh": {
    "key": "refresh",
    "name": "Refresh",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Refresh",
    "editionJp": null,
    "editionAbility": "Fully recovers HP of all creatures in target area."
  },
  "refuge": {
    "key": "refuge",
    "name": "Refuge",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Refuge",
    "editionJp": null,
    "editionAbility": "User gains 80G magic. ; Adds Refuge to hand."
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
    "editionAbility": "User discards all cards from current hand and draws an equal number of new cards from their book. ; Doublecast"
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
    "editionAbility": "ST+10 to all creatures in target area (up to a maximum of 100)."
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
  "revolt": {
    "key": "revolt",
    "name": "Revolt",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Revolt",
    "editionJp": null,
    "editionAbility": "MHP=40 to all creatures with Enchantments and MHP of 30 and under."
  },
  "rouetsoleil": {
    "key": "rouetsoleil",
    "name": "Rouetsoleil",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Rouetsoleil",
    "editionJp": null,
    "editionAbility": "User steals 50% of a random opponent Cepter's magic."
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
  "selection": {
    "key": "selection",
    "name": "Selection",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Selection",
    "editionJp": null,
    "editionAbility": "Deals 20 damage to all creatures with territory abilities."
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
    "editionAbility": "User gains 500G if user owns a combined total of 5 or more [fire] and [earth] territories."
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
    "editionAbility": "ST & MHP-10 to target enemy creature."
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
    "editionAbility": "Transforms target territory into a [water] land."
  },
  "sinkingsong": {
    "key": "sinkingsong",
    "name": "Sinking Song",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Sinking Song",
    "editionJp": null,
    "editionAbility": "Protection: Deals only 1/2 damage to all creatures for 3 rounds."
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
    "editionAbility": "User chooses a card from target Cepter's hand and destroys it. ; Target Cepter gains 150G magic."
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
    "editionAbility": "Adds Enlightenment to user until next round. ; Recycles to Book."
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
    "editionAbility": "Transports user to nearest special land (fort, temple, etc.). User cannot roll the die this turn."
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
  "timetide": {
    "key": "timetide",
    "name": "Time Tide",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Time Tide",
    "editionJp": null,
    "editionAbility": "Returns ability values of all creatures in target area to the original values on their cards."
  },
  "toughsong": {
    "key": "toughsong",
    "name": "Tough Song",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Tough Song",
    "editionJp": null,
    "editionAbility": "Protection: HP+20 for 4 rounds."
  },
  "trade": {
    "key": "trade",
    "name": "Trade",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Trade",
    "editionJp": null,
    "editionAbility": "User chooses and exchanges equal-level territories owned by user and target enemy Cepter."
  },
  "trespass": {
    "key": "trespass",
    "name": "Trespass",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Trespass",
    "editionJp": null,
    "editionAbility": "For two rounds caster gains the other Cepters' castle bonus."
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
    "editionAbility": "Transforms target territory into a [fire] land."
  },
  "venomousboil": {
    "key": "venomousboil",
    "name": "Venomous Boil",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
    ],
    "category": "sflash",
    "fx": "wave",
    "pattern": "target_strike",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680,
    "editionName": "Venomous Boil",
    "editionJp": null,
    "editionAbility": "Deals 30 damage to target [water] or [air] creature."
  },
  "walltransform": {
    "key": "walltransform",
    "name": "Wall Transform",
    "jp": "ターンウォール",
    "number": null,
    "editions": [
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
    "editionName": "Wall Transform",
    "editionJp": "ターンウォール",
    "editionAbility": "Transforms target creature into a predetermined Defensive creature of the same element."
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
    "editionAbility": "Transforms target territory into a [air] land."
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
    "editionAbility": "Transforms target territory into a [earth] land."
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
  },
  "zap": {
    "key": "zap",
    "name": "Zap",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Zap",
    "editionJp": null,
    "editionAbility": "Deals 10 damage to target creature. ; Doublecast"
  },
  "zeromn": {
    "key": "zeromn",
    "name": "Zeromn",
    "jp": null,
    "number": null,
    "editions": [
      "saga"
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
    "editionName": "Zeromn",
    "editionJp": null,
    "editionAbility": "User chooses 1 effect among 7 possible choices."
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
    root.CepterBattleScript_SAGA = api;
    root.CepterEditionBattleScripts = root.CepterEditionBattleScripts || {};
    root.CepterEditionBattleScripts['saga'] = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
