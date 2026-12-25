/**
 * Yamaha DX7 — Parameter Schema definitions (VMEM: Voice Memory, 128 bytes).
 */

const OP_SPACING = 17;
const GLOBAL_START = 102;

function opParams(opNumber) {
  const base = (6 - opNumber) * OP_SPACING;
  return [
    {
      offset: base,
      size: 1,
      type: "value",
      name: `OP${opNumber} EG Rate 1`,
      description: `Operator ${opNumber} envelope rate 1 (attack)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 1,
      size: 1,
      type: "value",
      name: `OP${opNumber} EG Rate 2`,
      description: `Operator ${opNumber} envelope rate 2 (decay 1)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 2,
      size: 1,
      type: "value",
      name: `OP${opNumber} EG Rate 3`,
      description: `Operator ${opNumber} envelope rate 3 (decay 2)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 3,
      size: 1,
      type: "value",
      name: `OP${opNumber} EG Rate 4`,
      description: `Operator ${opNumber} envelope rate 4 (release)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 4,
      size: 1,
      type: "value",
      name: `OP${opNumber} EG Level 1`,
      description: `Operator ${opNumber} envelope level 1 (attack)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 5,
      size: 1,
      type: "value",
      name: `OP${opNumber} EG Level 2`,
      description: `Operator ${opNumber} envelope level 2 (decay 1)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 6,
      size: 1,
      type: "value",
      name: `OP${opNumber} EG Level 3`,
      description: `Operator ${opNumber} envelope level 3 (decay 2)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 7,
      size: 1,
      type: "value",
      name: `OP${opNumber} EG Level 4`,
      description: `Operator ${opNumber} envelope level 4 (sustain)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 8,
      size: 1,
      type: "value",
      name: `OP${opNumber} Kbd Scale`,
      description: `Operator ${opNumber} keyboard left scale break point (0–99)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 9,
      size: 1,
      type: "packed",
      name: `OP${opNumber} Scale Curve`,
      description: `Operator ${opNumber} scale curves L/R (packed)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 10,
      size: 1,
      type: "packed",
      name: `OP${opNumber} Rate Sc/AM`,
      description: `Operator ${opNumber} rate scaling + AM sensitivity (packed)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 11,
      size: 1,
      type: "detune",
      name: `OP${opNumber} Detune`,
      description: `Operator ${opNumber} detune (0–14, 7=center)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 14,
      size: 1,
      type: "value",
      name: `OP${opNumber} Output Level`,
      description: `Operator ${opNumber} output level (0–99)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 15,
      size: 1,
      type: "packed",
      name: `OP${opNumber} Freq Coarse/Mode`,
      description: `Operator ${opNumber} frequency coarse + mode (packed)`,
      section: `OP${opNumber}`,
    },
    {
      offset: base + 16,
      size: 1,
      type: "value",
      name: `OP${opNumber} Freq Fine`,
      description: `Operator ${opNumber} frequency fine (0–99)`,
      section: `OP${opNumber}`,
    },
  ];
}

function allOpParams() {
  const params = [];
  for (let op = 6; op >= 1; op--) {
    params.push(...opParams(op));
  }
  return params;
}

const GLOBAL_PARAMS = [
  {
    offset: GLOBAL_START,
    size: 1,
    type: "value",
    name: "Pitch EG Rate 1",
    description: "Pitch envelope rate 1 (attack)",
    section: "Pitch EG",
  },
  {
    offset: GLOBAL_START + 1,
    size: 1,
    type: "value",
    name: "Pitch EG Rate 2",
    description: "Pitch envelope rate 2",
    section: "Pitch EG",
  },
  {
    offset: GLOBAL_START + 2,
    size: 1,
    type: "value",
    name: "Pitch EG Rate 3",
    description: "Pitch envelope rate 3",
    section: "Pitch EG",
  },
  {
    offset: GLOBAL_START + 3,
    size: 1,
    type: "value",
    name: "Pitch EG Rate 4",
    description: "Pitch envelope rate 4 (release)",
    section: "Pitch EG",
  },
  {
    offset: GLOBAL_START + 4,
    size: 1,
    type: "value",
    name: "Pitch EG Level 1",
    description: "Pitch envelope level 1 (attack)",
    section: "Pitch EG",
  },
  {
    offset: GLOBAL_START + 5,
    size: 1,
    type: "value",
    name: "Pitch EG Level 2",
    description: "Pitch envelope level 2",
    section: "Pitch EG",
  },
  {
    offset: GLOBAL_START + 6,
    size: 1,
    type: "value",
    name: "Pitch EG Level 3",
    description: "Pitch envelope level 3",
    section: "Pitch EG",
  },
  {
    offset: GLOBAL_START + 7,
    size: 1,
    type: "value",
    name: "Pitch EG Level 4",
    description: "Pitch envelope level 4 (sustain)",
    section: "Pitch EG",
  },
  {
    offset: GLOBAL_START + 8,
    size: 1,
    type: "enum",
    name: "Algorithm",
    description: "FM algorithm (1–32)",
    section: "Global",
    enum: Object.fromEntries(Array.from({ length: 32 }, (_, i) => [i, `${i + 1}`])),
  },
  {
    offset: GLOBAL_START + 9,
    size: 1,
    type: "enum",
    name: "Feedback",
    description: "Feedback level (0–7)",
    section: "Global",
    enum: { 0: "0 (Off)", 1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6", 7: "7" },
    mask: 0x07,
    shift: 0,
  },
  {
    offset: GLOBAL_START + 10,
    size: 1,
    type: "value",
    name: "LFO Speed",
    description: "LFO speed (0–99)",
    section: "LFO",
    min: 0,
    max: 99,
  },
  {
    offset: GLOBAL_START + 11,
    size: 1,
    type: "value",
    name: "LFO Delay",
    description: "LFO delay time (0–99)",
    section: "LFO",
    min: 0,
    max: 99,
  },
  {
    offset: GLOBAL_START + 12,
    size: 1,
    type: "value",
    name: "LFO PM Depth",
    description: "LFO pitch modulation depth (0–99)",
    section: "LFO",
    min: 0,
    max: 99,
  },
  {
    offset: GLOBAL_START + 13,
    size: 1,
    type: "value",
    name: "LFO AM Depth",
    description: "LFO amplitude modulation depth (0–99)",
    section: "LFO",
    min: 0,
    max: 99,
  },
  {
    offset: GLOBAL_START + 14,
    size: 1,
    type: "enum",
    name: "LFO Waveform",
    description: "LFO waveform shape",
    section: "LFO",
    enum: { 0: "Triangle", 1: "Saw Down", 2: "Saw Up", 3: "Square", 4: "S&H (Random)" },
    mask: 0x07,
    shift: 1,
  },
  {
    offset: GLOBAL_START + 14,
    size: 1,
    type: "enum",
    name: "Pitch Mod Sens",
    description: "Pitch modulation sensitivity (0–7)",
    section: "Global",
    enum: { 0: "0", 1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6", 7: "7" },
    mask: 0x07,
    shift: 4,
  },
  {
    offset: GLOBAL_START + 15,
    size: 1,
    type: "enum",
    name: "Transpose",
    description: "Keyboard transpose (0=C2, 12=C3, 24=C4)",
    section: "Global",
    enum: Object.fromEntries(
      Array.from({ length: 48 }, (_, i) => {
        const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
        const octave = Math.floor(i / 12) + 2;
        return [i, `${notes[i % 12]}${octave}`];
      }),
    ),
  },
];

const NAME_PARAM = {
  offset: 118,
  size: 10,
  type: "name",
  name: "Patch Name",
  description: "Patch name (10 characters, ASCII)",
  section: "Name",
};

export const DX7_PARAMETERS = [...allOpParams(), ...GLOBAL_PARAMS, NAME_PARAM];
