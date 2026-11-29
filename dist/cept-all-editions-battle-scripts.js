// Culdcept Complete All-Editions Battle Motion & Choreography Script (v2.0)
// Editions covered (8): PS2 II Expansion (492), DC (459), Saturn (361), PS1 (361), 2012/3DS (487), Saga (487), Revolt (489), Begins (400)
// Total unique cards: 1131 (Creatures: 596, Items: 213, Spells: 322)
// Synthesized from 160 YouTube Culdcept videos across PS2 II, 360 Saga, 3DS Revolt, and Switch 2 Begins.
(function (root) {
  'use strict';

  const BEYOND_ORIGINAL_SYSTEMS = {
  "cameraRig": {
    "basePerspectivePx": 920,
    "idleTarotAngleDeg": 8,
    "criticalZoom": 1.18,
    "finisherSlowMo": {
      "factor": 0.35,
      "durationMs": 420,
      "radialSpeedlines": true,
      "vignetteAlpha": 0.65
    },
    "hitStopSupport": true,
    "chromaticFlashOnHeavy": true
  },
  "tacticalForecastHud": {
    "enabled": true,
    "showLiveDamagePreview": true,
    "showLethalSkullBadge": true,
    "showCenterClashMirror": true,
    "showSynergyLinkBeam": true,
    "showTriggerWarningBadges": [
      "first_strike",
      "reflect",
      "neutralize",
      "instant_death",
      "penetrate",
      "steal_item",
      "destroy_item",
      "transform"
    ]
  },
  "pacePresets": {
    "cinematic": 1.15,
    "normal": 1,
    "crisp": 0.65,
    "turbo": 0.35
  }
};
  const PALETTES = {
  "neutral": [
    "#ffffff",
    "#ffe4a8",
    "#c88c38"
  ],
  "fire": [
    "#fff8d0",
    "#ff9830",
    "#d82818"
  ],
  "water": [
    "#f0fdff",
    "#6cd4ff",
    "#1c6ec4"
  ],
  "earth": [
    "#f8f4d4",
    "#b8d868",
    "#5c6e28"
  ],
  "air": [
    "#f6fff4",
    "#98f4d0",
    "#2ca47c"
  ],
  "dual": [
    "#ffffff",
    "#ffd0ff",
    "#7444dc"
  ],
  "shadow": [
    "#f4dcff",
    "#aa50e8",
    "#2a0c48"
  ],
  "holy": [
    "#ffffff",
    "#fff29c",
    "#e6a020"
  ],
  "blood": [
    "#fff0ec",
    "#ff5448",
    "#8c1020"
  ],
  "poison": [
    "#f0e0ff",
    "#a858e0",
    "#4a1c6e"
  ],
  "ice": [
    "#ffffff",
    "#a4ecff",
    "#2a8cd8"
  ],
  "bolt": [
    "#ffffff",
    "#fff480",
    "#e89800"
  ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
  },
  "abyssalmonarch": {
    "key": "abyssalmonarch",
    "name": "Abyssal Monarch",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "element": "neutral",
    "st": 50,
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
        "phase": "battle_start",
        "type": "destroy_item",
        "callout": "장비 파괴",
        "fx": "shatter"
      },
      {
        "phase": "battle_start",
        "type": "forbidden_art",
        "callout": "금술 발동!",
        "fx": "death"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ]
  },
  "beacontower": {
    "key": "beacontower",
    "name": "Beacon Tower",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "element": "neutral",
    "st": 10,
    "hp": 60,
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
    "triggers": []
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
    ]
  },
  "onyx": {
    "key": "onyx",
    "name": "Onyx",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "element": "neutral",
    "st": 40,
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
    ]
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
    ]
  },
  "flameacolyte": {
    "key": "flameacolyte",
    "name": "Flame Acolyte",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "battle_start",
        "type": "forbidden_art",
        "callout": "금술 발동!",
        "fx": "death"
      }
    ]
  },
  "flamegoetia": {
    "key": "flamegoetia",
    "name": "Flame Goetia",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "element": "fire",
    "st": 40,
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
        "type": "forbidden_art",
        "callout": "금술 발동!",
        "fx": "death"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ]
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
    ]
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
    ]
  },
  "nezha": {
    "key": "nezha",
    "name": "Nezha",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
    ]
  },
  "sanguivore": {
    "key": "sanguivore",
    "name": "Sanguivore",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
    ]
  },
  "valkyrie": {
    "key": "valkyrie",
    "name": "Valkyrie",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
    ]
  },
  "amabie": {
    "key": "amabie",
    "name": "Amabie",
    "jp": null,
    "number": null,
    "editions": [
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
        "phase": "battle_end",
        "type": "self_destruct",
        "callout": "자폭/소멸",
        "fx": "ember"
      }
    ]
  },
  "aquaacolyte": {
    "key": "aquaacolyte",
    "name": "Aqua Acolyte",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "battle_start",
        "type": "forbidden_art",
        "callout": "금술 발동!",
        "fx": "death"
      }
    ]
  },
  "aquagoetia": {
    "key": "aquagoetia",
    "name": "Aqua Goetia",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
        "type": "forbidden_art",
        "callout": "금술 발동!",
        "fx": "death"
      }
    ]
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
    "triggers": []
  },
  "paleglobster": {
    "key": "paleglobster",
    "name": "Pale Globster",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "element": "water",
    "st": 20,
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
    ]
  },
  "kudzufolk": {
    "key": "kudzufolk",
    "name": "Kudzu Folk",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
    "triggers": []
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
    ]
  },
  "shamblingvine": {
    "key": "shamblingvine",
    "name": "Shambling Vine",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "element": "earth",
    "st": 20,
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
    ]
  },
  "terraacolyte": {
    "key": "terraacolyte",
    "name": "Terra Acolyte",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "battle_start",
        "type": "forbidden_art",
        "callout": "금술 발동!",
        "fx": "death"
      }
    ]
  },
  "terragoetia": {
    "key": "terragoetia",
    "name": "Terra Goetia",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
        "phase": "battle_start",
        "type": "support_capable",
        "callout": "지원",
        "fx": "gold"
      },
      {
        "phase": "battle_start",
        "type": "forbidden_art",
        "callout": "금술 발동!",
        "fx": "death"
      },
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ]
  },
  "aeroacolyte": {
    "key": "aeroacolyte",
    "name": "Aero Acolyte",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      },
      {
        "phase": "battle_start",
        "type": "forbidden_art",
        "callout": "금술 발동!",
        "fx": "death"
      }
    ]
  },
  "aerogoetia": {
    "key": "aerogoetia",
    "name": "Aero Goetia",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
        "phase": "pre_strike",
        "type": "first_strike",
        "callout": "선제 공격",
        "fx": "bolt"
      },
      {
        "phase": "battle_start",
        "type": "forbidden_art",
        "callout": "금술 발동!",
        "fx": "death"
      }
    ]
  },
  "deathworm": {
    "key": "deathworm",
    "name": "Death Worm",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "element": "air",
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
    ]
  },
  "doomreaper": {
    "key": "doomreaper",
    "name": "Doom Reaper",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
  },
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
  },
  "hedgehog": {
    "key": "hedgehog",
    "name": "HedgeHog",
    "jp": "ヘッジホッグ",
    "number": null,
    "editions": [
      "saturn"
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
        "phase": "on_defend",
        "type": "reflect",
        "callout": "반사",
        "fx": "reflect"
      }
    ]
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
    "triggers": []
  },
  "livinglegend": {
    "key": "livinglegend",
    "name": "LivingLegend",
    "jp": "レジェンド",
    "number": null,
    "editions": [
      "saturn"
    ],
    "element": "neutral",
    "st": 40,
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
  },
  "bandersnatch": {
    "key": "bandersnatch",
    "name": "Bandersnatch",
    "jp": "バンダースナッチ",
    "number": null,
    "editions": [
      "saturn"
    ],
    "element": "fire",
    "st": 40,
    "hp": 20,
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
  },
  "giantleech": {
    "key": "giantleech",
    "name": "GiantLeech",
    "jp": "G・リーチ",
    "number": null,
    "editions": [
      "saturn"
    ],
    "element": "water",
    "st": 20,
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
        "phase": "battle_end",
        "type": "regenerate",
        "callout": "재생",
        "fx": "heal"
      }
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
  },
  "mimic": {
    "key": "mimic",
    "name": "Mimic",
    "jp": "ミミック",
    "number": null,
    "editions": [
      "saturn"
    ],
    "element": "earth",
    "st": 30,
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
    "weight": "medium",
    "camera": {
      "zoom": 1.12,
      "tiltDeg": 2.2,
      "shakePx": 12,
      "shakeMs": 360,
      "chromaticPx": 2.2
    },
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
  },
  "stranglevine": {
    "key": "stranglevine",
    "name": "StrangleVine",
    "jp": "ストラングバイン",
    "number": null,
    "editions": [
      "saturn"
    ],
    "element": "air",
    "st": 40,
    "hp": 40,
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
        "phase": "on_hit",
        "type": "critical_cond",
        "callout": "강타!",
        "fx": "critical"
      }
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
  },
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
  },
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
  },
  "corrosiverobe": {
    "key": "corrosiverobe",
    "name": "Corrosive Robe",
    "jp": null,
    "number": null,
    "editions": [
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
    ]
  },
  "corrosivespear": {
    "key": "corrosivespear",
    "name": "Corrosive Spear",
    "jp": null,
    "number": null,
    "editions": [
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
    ]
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
    ]
  },
  "migoalblessing": {
    "key": "migoalblessing",
    "name": "Migoal Blessing",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
    ]
  },
  "mindshock": {
    "key": "mindshock",
    "name": "Mind Shock",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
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
    ]
  },
  "voidorb": {
    "key": "voidorb",
    "name": "Void Orb",
    "jp": null,
    "number": null,
    "editions": [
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
    "triggers": [
      {
        "phase": "battle_start",
        "type": "stat_wave",
        "callout": "능력치 변화",
        "fx": "gold"
      }
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
  },
  "energyfist": {
    "key": "energyfist",
    "name": "EnergyFist",
    "jp": "エナジーフィスト",
    "number": null,
    "editions": [
      "saturn"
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    "triggers": []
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
    "triggers": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
  },
  "blasthorn": {
    "key": "blasthorn",
    "name": "BlastHorn",
    "jp": "ブラストホーン",
    "number": null,
    "editions": [
      "saturn"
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
    "triggers": []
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
    ]
  },
  "bloodblade": {
    "key": "bloodblade",
    "name": "BloodBlade",
    "jp": "ブラッドブレイド",
    "number": null,
    "editions": [
      "saturn"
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    ]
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
    "triggers": []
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
    ]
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
  },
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
  },
  "armageddon": {
    "key": "armageddon",
    "name": "Armageddon",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "category": "sflash",
    "fx": "magic",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 680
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
    "durationMs": 680
  },
  "colorfrombeyond": {
    "key": "colorfrombeyond",
    "name": "Color from Beyond",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680
  },
  "culdra": {
    "key": "culdra",
    "name": "Culdra",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "category": "sflash",
    "fx": "heal",
    "pattern": "rising_aura",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 680
  },
  "deathmiasma": {
    "key": "deathmiasma",
    "name": "Death Miasma",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "category": "sflash",
    "fx": "death",
    "pattern": "target_strike",
    "palette": [
      "#f4dcff",
      "#aa50e8",
      "#2a0c48"
    ],
    "durationMs": 680
  },
  "dreadblast": {
    "key": "dreadblast",
    "name": "Dread Blast",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "category": "sflash",
    "fx": "magic",
    "pattern": "target_strike",
    "palette": [
      "#ffffff",
      "#ffd0ff",
      "#7444dc"
    ],
    "durationMs": 680
  },
  "footrace": {
    "key": "footrace",
    "name": "Footrace",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680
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
    "durationMs": 680
  },
  "scarestorm": {
    "key": "scarestorm",
    "name": "Scare Storm",
    "jp": null,
    "number": null,
    "editions": [
      "begins"
    ],
    "category": "sflash",
    "fx": "poison",
    "pattern": "hex_seal",
    "palette": [
      "#f0e0ff",
      "#a858e0",
      "#4a1c6e"
    ],
    "durationMs": 680
  },
  "shadowleap": {
    "key": "shadowleap",
    "name": "Shadow Leap",
    "jp": null,
    "number": null,
    "editions": [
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
    "durationMs": 680
  },
  "turntowall": {
    "key": "turntowall",
    "name": "Turn to Wall",
    "jp": null,
    "number": null,
    "editions": [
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
    "durationMs": 680
  },
  "unholygrasp": {
    "key": "unholygrasp",
    "name": "Unholy Grasp",
    "jp": null,
    "number": null,
    "editions": [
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
  },
  "alchemy": {
    "key": "alchemy",
    "name": "Alchemy",
    "jp": "アルケミー",
    "number": null,
    "editions": [
      "saturn"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
  },
  "chaosstream": {
    "key": "chaosstream",
    "name": "ChaosStream",
    "jp": "カオスストリーム",
    "number": null,
    "editions": [
      "saturn"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680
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
    "durationMs": 920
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 680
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
    "durationMs": 920
  },
  "meteorstorm": {
    "key": "meteorstorm",
    "name": "MeteorStorm",
    "jp": "メテオストーム",
    "number": null,
    "editions": [
      "saturn"
    ],
    "category": "sflash",
    "fx": "ward",
    "pattern": "hex_seal",
    "palette": [
      "#f0fdff",
      "#6cd4ff",
      "#1c6ec4"
    ],
    "durationMs": 680
  },
  "landtax": {
    "key": "landtax",
    "name": "LandTax",
    "jp": "ランドタックス",
    "number": null,
    "editions": [
      "saturn"
    ],
    "category": "sflash",
    "fx": "gold",
    "pattern": "coin_stream",
    "palette": [
      "#ffffff",
      "#fff29c",
      "#e6a020"
    ],
    "durationMs": 680
  },
  "recover": {
    "key": "recover",
    "name": "Recover",
    "jp": "リカバー",
    "number": null,
    "editions": [
      "saturn"
    ],
    "category": "senchant",
    "fx": "heal",
    "pattern": "rising_aura",
    "palette": [
      "#f6fff4",
      "#98f4d0",
      "#2ca47c"
    ],
    "durationMs": 680
  }
};

  function keyOf(cardOrName) {
    const raw = typeof cardOrName === 'string' ? cardOrName : (cardOrName && cardOrName.name) || '';
    return String(raw).replace(/α/g, 'alpha').replace(/β/g, 'beta').replace(/γ/g, 'gamma').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  // Priority: Fatal > Scroll > Weapon > Attack-Tool > Creature innate
  function resolveBattleChoreography(creatureCard, itemCard, opts) {
    const cScript = CREATURE_SCRIPTS[keyOf(creatureCard)] || {
      motion: 'lunge_slash', prop: 'sword', propStyle: 'swing', fx: 'slash', secondaryFx: null,
      palette: PALETTES.neutral, projectile: null, ending: 'halves',
      sound: { charge: 'charge', cast: 'slash', impact: 'hit' }, hitRhythmMs: [0], hitCount: 1,
      weight: 'medium', camera: MOTION_PRESETS.lunge_slash.camera, triggers: []
    };
    const iScript = itemCard ? ITEM_SCRIPTS[keyOf(itemCard)] : null;
    const isScroll = (opts && opts.scroll) || (iScript && iScript.category === 'scroll');
    const isFatal = Boolean(opts && opts.fatal);

    const motionName = isFatal ? 'spectral_grasp'
      : (iScript && iScript.overrideMotion) ? iScript.overrideMotion
      : isScroll ? 'cast_pillar'
      : cScript.motion;

    const motion = MOTION_PRESETS[motionName] || MOTION_PRESETS.lunge_slash;
    const fx = isFatal ? 'death' : (iScript && iScript.overrideFx) ? iScript.overrideFx : isScroll ? 'magic' : cScript.fx;
    const secondaryFx = isFatal ? 'poison' : (iScript && iScript.overrideSecondaryFx) ? iScript.overrideSecondaryFx : cScript.secondaryFx;
    const palette = isFatal ? PALETTES.shadow : (iScript && iScript.overridePalette) ? iScript.overridePalette : cScript.palette;
    const prop = isFatal ? 'spectral_hand' : (iScript && iScript.overrideProp !== null) ? iScript.overrideProp : isScroll ? 'scroll' : cScript.prop;
    const propStyle = isFatal ? 'cast' : (iScript && iScript.overridePropStyle) ? iScript.overridePropStyle : isScroll ? 'cast' : cScript.propStyle;
    const ending = isFatal ? 'void' : (iScript && iScript.overrideEnding) ? iScript.overrideEnding : cScript.ending;

    return {
      creature: cScript,
      item: iScript,
      motionName,
      motion,
      fx,
      secondaryFx,
      palette,
      prop,
      propStyle,
      projectile: cScript.projectile,
      ending,
      sound: {
        charge: 'charge',
        cast: isFatal ? 'death' : (iScript && iScript.overrideMotion && iScript.sound) ? iScript.sound : cScript.sound.cast,
        impact: (opts && opts.critical) ? 'critical' : cScript.sound.impact
      },
      hitRhythmMs: (iScript && iScript.overrideMotion) ? [0] : cScript.hitRhythmMs,
      hitCount: (iScript && iScript.overrideMotion) ? 1 : cScript.hitCount,
      weight: cScript.weight,
      camera: motion.camera,
      equipWave: iScript ? iScript.equipWave : null,
      triggers: [...(cScript.triggers || []), ...(iScript ? iScript.triggers || [] : [])]
    };
  }

  const api = {
    version: '2.0.0',
    editions: ['ps2', 'dc', 'saturn', 'ps1', '2012', 'saga', 'revolt', 'begins'],
    counts: {
      creatures: Object.keys(CREATURE_SCRIPTS).length,
      items: Object.keys(ITEM_SCRIPTS).length,
      spells: Object.keys(SPELL_SCRIPTS).length,
      total: Object.keys(CREATURE_SCRIPTS).length + Object.keys(ITEM_SCRIPTS).length + Object.keys(SPELL_SCRIPTS).length
    },
    BEYOND_ORIGINAL_SYSTEMS,
    PALETTES,
    MOTION_PRESETS,
    CREATURE_SCRIPTS,
    ITEM_SCRIPTS,
    SPELL_SCRIPTS,
    keyOf,
    resolveBattleChoreography
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.CepterAllBattleScripts = api;
    root.CepterPS2BattleScripts = api; // backwards compatible global alias
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
