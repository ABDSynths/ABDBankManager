/**
 * Yamaha DX7 — Parameter Schema definitions (VMEM: Voice Memory, 128 bytes).
 */

const OP_SPACING = 17;
const GLOBAL_START = 102;
const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

function opParams(op) {
  const b = (6 - op) * OP_SPACING;
  const s = `OP${op}`;
  const p = (off, type, name, description) => ({ offset: b + off, size: 1, type, name: `${s} ${name}`, description, section: s });
  return [
    p(0, "value", "EG Rate 1", `Operator ${op} envelope rate 1 (attack)`),
    p(1, "value", "EG Rate 2", `Operator ${op} envelope rate 2 (decay 1)`),
    p(2, "value", "EG Rate 3", `Operator ${op} envelope rate 3 (decay 2)`),
    p(3, "value", "EG Rate 4", `Operator ${op} envelope rate 4 (release)`),
    p(4, "value", "EG Level 1", `Operator ${op} envelope level 1 (attack)`),
    p(5, "value", "EG Level 2", `Operator ${op} envelope level 2 (decay 1)`),
    p(6, "value", "EG Level 3", `Operator ${op} envelope level 3 (decay 2)`),
    p(7, "value", "EG Level 4", `Operator ${op} envelope level 4 (sustain)`),
    p(8, "value", "Kbd Scale", `Operator ${op} keyboard left scale break point (0–99)`),
    p(9, "packed", "Scale Curve", `Operator ${op} scale curves L/R (packed)`),
    p(10, "packed", "Rate Sc/AM", `Operator ${op} rate scaling + AM sensitivity (packed)`),
    p(11, "detune", "Detune", `Operator ${op} detune (0–14, 7=center)`),
    p(14, "value", "Output Level", `Operator ${op} output level (0–99)`),
    p(15, "packed", "Freq Coarse/Mode", `Operator ${op} frequency coarse + mode (packed)`),
    p(16, "value", "Freq Fine", `Operator ${op} frequency fine (0–99)`),
  ];
}

const allOpParams = () => Array.from({ length: 6 }, (_, i) => opParams(6 - i)).flat();

const gVal = (off, name, description, section = "Pitch EG", extra = {}) => ({
  offset: GLOBAL_START + off, size: 1, type: "value", name, description, section, ...extra,
});

const GLOBAL_PARAMS = [
  gVal(0, "Pitch EG Rate 1", "Pitch envelope rate 1 (attack)"),
  gVal(1, "Pitch EG Rate 2", "Pitch envelope rate 2"),
  gVal(2, "Pitch EG Rate 3", "Pitch envelope rate 3"),
  gVal(3, "Pitch EG Rate 4", "Pitch envelope rate 4 (release)"),
  gVal(4, "Pitch EG Level 1", "Pitch envelope level 1 (attack)"),
  gVal(5, "Pitch EG Level 2", "Pitch envelope level 2"),
  gVal(6, "Pitch EG Level 3", "Pitch envelope level 3"),
  gVal(7, "Pitch EG Level 4", "Pitch envelope level 4 (sustain)"),
  { offset: GLOBAL_START + 8, size: 1, type: "enum", name: "Algorithm", description: "FM algorithm (1–32)", section: "Global", enum: Object.fromEntries(Array.from({ length: 32 }, (_, i) => [i, `${i + 1}`])) },
  { offset: GLOBAL_START + 9, size: 1, type: "enum", name: "Feedback", description: "Feedback level (0–7)", section: "Global", enum: { 0: "0 (Off)", 1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6", 7: "7" }, mask: 0x07, shift: 0 },
  gVal(10, "LFO Speed", "LFO speed (0–99)", "LFO", { min: 0, max: 99 }),
  gVal(11, "LFO Delay", "LFO delay time (0–99)", "LFO", { min: 0, max: 99 }),
  gVal(12, "LFO PM Depth", "LFO pitch modulation depth (0–99)", "LFO", { min: 0, max: 99 }),
  gVal(13, "LFO AM Depth", "LFO amplitude modulation depth (0–99)", "LFO", { min: 0, max: 99 }),
  { offset: GLOBAL_START + 14, size: 1, type: "enum", name: "LFO Waveform", description: "LFO waveform shape", section: "LFO", enum: { 0: "Triangle", 1: "Saw Down", 2: "Saw Up", 3: "Square", 4: "S&H (Random)" }, mask: 0x07, shift: 1 },
  { offset: GLOBAL_START + 14, size: 1, type: "enum", name: "Pitch Mod Sens", description: "Pitch modulation sensitivity (0–7)", section: "Global", enum: { 0: "0", 1: "1", 2: "2", 3: "3", 4: "4", 5: "5", 6: "6", 7: "7" }, mask: 0x07, shift: 4 },
  { offset: GLOBAL_START + 15, size: 1, type: "enum", name: "Transpose", description: "Keyboard transpose (0=C2, 12=C3, 24=C4)", section: "Global", enum: Object.fromEntries(Array.from({ length: 48 }, (_, i) => [i, `${NOTES[i % 12]}${Math.floor(i / 12) + 2}`])) },
];

const NAME_PARAM = { offset: 118, size: 10, type: "name", name: "Patch Name", description: "Patch name (10 characters, ASCII)", section: "Name" };

export const DX7_PARAMETERS = [...allOpParams(), ...GLOBAL_PARAMS, NAME_PARAM];
