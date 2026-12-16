import type { L } from "@/i18n/config";
import { addDays, daysBetween, formatDMY, parseISODate } from "@/lib/calculations/dates";
import { roundTo } from "@/lib/money";
import type { CalculatorDef, CalcResult, InputDef } from "../types";
import { num, str } from "../types";
import { l } from "./common";

export function bmiCategory(bmi: number): L {
  if (bmi < 18.5) return l("Per mažas svoris", "Underweight", "Недостаточный вес");
  if (bmi < 25) return l("Normalus svoris", "Normal weight", "Нормальный вес");
  if (bmi < 30) return l("Antsvoris", "Overweight", "Избыточный вес");
  if (bmi < 35) return l("I laipsnio nutukimas", "Obesity class I", "Ожирение I степени");
  if (bmi < 40) return l("II laipsnio nutukimas", "Obesity class II", "Ожирение II степени");
  return l("III laipsnio nutukimas", "Obesity class III", "Ожирение III степени");
}

export const bmiDef: CalculatorDef = {
  id: "bmi",
  inputs: [
    { key: "weight", type: "number", label: l("Svoris", "Weight", "Вес"), default: 75, min: 20, max: 400, step: 0.1, unit: "kg" },
    { key: "height", type: "number", label: l("Ūgis", "Height", "Рост"), default: 178, min: 100, max: 250, step: 0.1, unit: "cm" },
  ],
  compute(v): CalcResult {
    const h = num(v, "height") / 100;
    const bmi = num(v, "weight") / (h * h);
    const cat = bmiCategory(bmi);
    return {
      primary: { label: l("Kūno masės indeksas", "Body mass index", "Индекс массы тела"), value: roundTo(bmi, 1), format: "number", decimals: 1, hint: cat },
      secondary: [
        { label: l("Kategorija", "Category", "Категория"), value: cat, format: "text" },
        { label: l("Normalaus svorio intervalas", "Healthy weight range", "Диапазон нормального веса"), value: `${roundTo(18.5 * h * h, 1)}–${roundTo(24.9 * h * h, 1)} kg`, format: "text" },
      ],
      breakdown: [
        { label: l("< 18,5 — per mažas svoris", "< 18.5 — underweight", "< 18,5 — недостаточный"), value: "", format: "text", tone: "muted" },
        { label: l("18,5–24,9 — normalus", "18.5–24.9 — normal", "18,5–24,9 — норма"), value: "", format: "text", tone: "muted" },
        { label: l("25–29,9 — antsvoris", "25–29.9 — overweight", "25–29,9 — избыточный"), value: "", format: "text", tone: "muted" },
        { label: l("≥ 30 — nutukimas", "≥ 30 — obesity", "≥ 30 — ожирение"), value: "", format: "text", tone: "muted" },
      ],
      notes: [
        l(
          "PSO klasifikacija taikoma suaugusiems (18+). KMI neatsižvelgia į raumenų masę, kūno sudėjimą ir amžių — tai nėra medicininė diagnozė.",
          "The WHO classification applies to adults (18+). BMI ignores muscle mass, build and age — it is not a medical diagnosis.",
          "Классификация ВОЗ — для взрослых (18+). ИМТ не учитывает мышечную массу, телосложение и возраст — это не диагноз.",
        ),
      ],
    };
  },
};

export const caloriesDef: CalculatorDef = {
  id: "calories",
  inputs: [
    {
      key: "sex",
      type: "select",
      label: l("Lytis", "Sex", "Пол"),
      default: "female",
      segmented: true,
      options: [
        { value: "female", label: l("Moteris", "Female", "Женщина") },
        { value: "male", label: l("Vyras", "Male", "Мужчина") },
      ],
    },
    { key: "age", type: "number", label: l("Amžius", "Age", "Возраст"), default: 30, min: 15, max: 100, integer: true, unit: l("m.", "yrs", "лет") },
    { key: "weight", type: "number", label: l("Svoris", "Weight", "Вес"), default: 65, min: 30, max: 300, step: 0.1, unit: "kg" },
    { key: "height", type: "number", label: l("Ūgis", "Height", "Рост"), default: 168, min: 120, max: 230, step: 0.1, unit: "cm" },
    {
      key: "activity",
      type: "select",
      label: l("Fizinis aktyvumas", "Activity level", "Активность"),
      default: "1.375",
      wide: true,
      options: [
        { value: "1.2", label: l("Sėdimas darbas, beveik nesportuoju", "Sedentary", "Сидячий образ жизни") },
        { value: "1.375", label: l("Lengvas aktyvumas (1–3 k./sav.)", "Light (1–3×/week)", "Лёгкая (1–3 р./нед.)") },
        { value: "1.55", label: l("Vidutinis aktyvumas (3–5 k./sav.)", "Moderate (3–5×/week)", "Средняя (3–5 р./нед.)") },
        { value: "1.725", label: l("Didelis aktyvumas (6–7 k./sav.)", "Active (6–7×/week)", "Высокая (6–7 р./нед.)") },
        { value: "1.9", label: l("Labai didelis (fizinis darbas, 2 k./d.)", "Very active (physical job)", "Очень высокая") },
      ],
    },
  ],
  compute(v): CalcResult {
    const base = 10 * num(v, "weight") + 6.25 * num(v, "height") - 5 * num(v, "age");
    const bmr = Math.round(base + (v.sex === "male" ? 5 : -161));
    const tdee = Math.round(bmr * Number(str(v, "activity")));
    const kcal = l("kcal/d.", "kcal/day", "ккал/день");
    return {
      primary: { label: l("Dienos kalorijų poreikis", "Daily calorie needs", "Суточная норма"), value: tdee, format: "int", unit: kcal },
      secondary: [
        { label: l("Bazinis metabolizmas (BMR)", "Basal metabolic rate (BMR)", "Базовый обмен (BMR)"), value: bmr, format: "int", unit: kcal },
        { label: l("Lėtam svorio metimui (≈ −0,5 kg/sav.)", "Gradual weight loss (≈ −0.5 kg/week)", "Плавное снижение (≈ −0,5 кг/нед.)"), value: Math.max(tdee - 500, v.sex === "male" ? 1500 : 1200), format: "int", unit: kcal },
      ],
      notes: [
        l(
          "Mifflin–St Jeor lygtis: BMR = 10 × svoris + 6,25 × ūgis − 5 × amžius + 5 (vyrams) arba − 161 (moterims). Rezultatas orientacinis; dėl mitybos pasitarkite su gydytoju ar dietologu.",
          "Mifflin–St Jeor: BMR = 10 × weight + 6.25 × height − 5 × age + 5 (male) or − 161 (female). Indicative only; consult a doctor or dietitian.",
          "Миффлин–Сан Жеор: BMR = 10 × вес + 6,25 × рост − 5 × возраст + 5 (муж.) или − 161 (жен.). Ориентировочно; проконсультируйтесь с врачом.",
        ),
      ],
    };
  },
};

export const pregnancyDef: CalculatorDef = {
  id: "pregnancy",
  inputs: [
    { key: "lmp", type: "date", label: l("Paskutinių mėnesinių pirmoji diena", "First day of last period", "Первый день последних месячных"), default: "today-60" },
    { key: "cycle", type: "number", label: l("Ciklo trukmė", "Cycle length", "Длина цикла"), default: 28, min: 20, max: 45, integer: true, unit: l("d.", "days", "дн.") },
    { key: "ref", type: "date", label: l("Skaičiuoti šiai dienai", "Calculate for date", "На дату"), default: "today" },
  ],
  validate(v) {
    const lmp = parseISODate(str(v, "lmp"));
    const ref = parseISODate(str(v, "ref"));
    if (!lmp) return [{ key: "lmp", message: l("Neteisinga data", "Invalid date", "Неверная дата") }];
    if (!ref) return [{ key: "ref", message: l("Neteisinga data", "Invalid date", "Неверная дата") }];
    if (lmp > ref) return [{ key: "lmp", message: l("Data negali būti vėlesnė už skaičiavimo dieną", "Date cannot be after the calculation date", "Дата не может быть позже расчётной") }];
    return [];
  },
  compute(v): CalcResult {
    const lmp = parseISODate(str(v, "lmp"))!;
    const ref = parseISODate(str(v, "ref"))!;
    const shift = num(v, "cycle") - 28;
    const due = addDays(lmp, 280 + shift);
    const ga = daysBetween(addDays(lmp, shift), ref);
    const weeks = Math.floor(ga / 7);
    const days = ga % 7;
    const trimester = weeks < 13 ? 1 : weeks < 27 ? 2 : 3;
    return {
      primary: { label: l("Numatoma gimdymo data", "Estimated due date", "Предполагаемая дата родов"), value: formatDMY(due), format: "text" },
      secondary: [
        { label: l("Nėštumo laikas", "Gestational age", "Срок беременности"), value: `${Math.max(0, weeks)} + ${Math.max(0, days)}`, format: "text", hint: l("savaitės + dienos", "weeks + days", "недели + дни") },
        { label: l("Trimestras", "Trimester", "Триместр"), value: trimester, format: "int" },
        { label: l("Iki gimdymo liko dienų", "Days until due date", "Дней до родов"), value: Math.max(0, daysBetween(ref, due)), format: "int" },
      ],
      notes: [
        l(
          "Skaičiuojama pagal Naegele taisyklę (280 dienų nuo paskutinių mėnesinių, koreguojant pagal ciklo trukmę). Tikslesnę datą nustato gydytojas pagal ultragarsinį tyrimą.",
          "Based on Naegele's rule (280 days from the last period, adjusted for cycle length). Your doctor sets a more accurate date by ultrasound.",
          "По правилу Негеле (280 дней от последних месячных с поправкой на цикл). Точнее срок определяет врач по УЗИ.",
        ),
      ],
    };
  },
};

/* ——— Units ——— */

type UnitCat = "length" | "mass" | "area" | "volume" | "temperature" | "speed";

const UNITS: Record<Exclude<UnitCat, "temperature">, { id: string; label: L; factor: number }[]> = {
  length: [
    { id: "mm", label: l("milimetrai (mm)", "millimetres (mm)", "миллиметры (мм)"), factor: 0.001 },
    { id: "cm", label: l("centimetrai (cm)", "centimetres (cm)", "сантиметры (см)"), factor: 0.01 },
    { id: "m", label: l("metrai (m)", "metres (m)", "метры (м)"), factor: 1 },
    { id: "km", label: l("kilometrai (km)", "kilometres (km)", "километры (км)"), factor: 1000 },
    { id: "in", label: l("coliai (in)", "inches (in)", "дюймы (in)"), factor: 0.0254 },
    { id: "ft", label: l("pėdos (ft)", "feet (ft)", "футы (ft)"), factor: 0.3048 },
    { id: "yd", label: l("jardai (yd)", "yards (yd)", "ярды (yd)"), factor: 0.9144 },
    { id: "mi", label: l("mylios (mi)", "miles (mi)", "мили (mi)"), factor: 1609.344 },
  ],
  mass: [
    { id: "g", label: l("gramai (g)", "grams (g)", "граммы (г)"), factor: 0.001 },
    { id: "kg", label: l("kilogramai (kg)", "kilograms (kg)", "килограммы (кг)"), factor: 1 },
    { id: "t", label: l("tonos (t)", "tonnes (t)", "тонны (т)"), factor: 1000 },
    { id: "oz", label: l("uncijos (oz)", "ounces (oz)", "унции (oz)"), factor: 0.028349523125 },
    { id: "lb", label: l("svarai (lb)", "pounds (lb)", "фунты (lb)"), factor: 0.45359237 },
  ],
  area: [
    { id: "cm2", label: l("cm²", "cm²", "см²"), factor: 0.0001 },
    { id: "m2", label: l("m²", "m²", "м²"), factor: 1 },
    { id: "a", label: l("arai (a)", "ares (a)", "сотки (а)"), factor: 100 },
    { id: "ha", label: l("hektarai (ha)", "hectares (ha)", "гектары (га)"), factor: 10000 },
    { id: "km2", label: l("km²", "km²", "км²"), factor: 1e6 },
    { id: "ft2", label: l("kv. pėdos (ft²)", "square feet (ft²)", "кв. футы (ft²)"), factor: 0.09290304 },
    { id: "acre", label: l("akrai", "acres", "акры"), factor: 4046.8564224 },
  ],
  volume: [
    { id: "ml", label: l("mililitrai (ml)", "millilitres (ml)", "миллилитры (мл)"), factor: 0.001 },
    { id: "l", label: l("litrai (l)", "litres (l)", "литры (л)"), factor: 1 },
    { id: "m3", label: l("kubiniai metrai (m³)", "cubic metres (m³)", "кубометры (м³)"), factor: 1000 },
    { id: "galUS", label: l("JAV galonai", "US gallons", "галлоны США"), factor: 3.785411784 },
    { id: "galUK", label: l("JK galonai", "UK gallons", "галлоны Великобр."), factor: 4.54609 },
  ],
  speed: [
    { id: "kmh", label: l("km/h", "km/h", "км/ч"), factor: 1 / 3.6 },
    { id: "ms", label: l("m/s", "m/s", "м/с"), factor: 1 },
    { id: "mph", label: l("mylios/h (mph)", "mph", "мили/ч"), factor: 0.44704 },
    { id: "kn", label: l("mazgai (kn)", "knots (kn)", "узлы (kn)"), factor: 1852 / 3600 },
  ],
};

const TEMPS = [
  { id: "c", label: l("Celsijus (°C)", "Celsius (°C)", "Цельсий (°C)") },
  { id: "f", label: l("Farenheitas (°F)", "Fahrenheit (°F)", "Фаренгейт (°F)") },
  { id: "k", label: l("Kelvinas (K)", "Kelvin (K)", "Кельвин (K)") },
];

export function convertTemperature(value: number, from: string, to: string): number {
  const c = from === "f" ? ((value - 32) * 5) / 9 : from === "k" ? value - 273.15 : value;
  return to === "f" ? (c * 9) / 5 + 32 : to === "k" ? c + 273.15 : c;
}

export function convertUnit(cat: UnitCat, value: number, from: string, to: string): number {
  if (cat === "temperature") return convertTemperature(value, from, to);
  const list = UNITS[cat];
  const f = list.find((u) => u.id === from)!;
  const t = list.find((u) => u.id === to)!;
  return (value * f.factor) / t.factor;
}

const unitSelects: InputDef[] = (Object.keys(UNITS) as (keyof typeof UNITS)[]).flatMap((cat) => {
  const list = UNITS[cat];
  const opts = list.map((u) => ({ value: u.id, label: u.label }));
  return [
    { key: `${cat}From`, type: "select", label: l("Iš", "From", "Из"), default: list[cat === "length" ? 2 : cat === "speed" ? 0 : 1].id, options: opts, visibleIf: (v) => v.cat === cat },
    { key: `${cat}To`, type: "select", label: l("Į", "To", "В"), default: list[cat === "length" ? 5 : cat === "mass" ? 4 : cat === "speed" ? 1 : 0].id, options: opts, visibleIf: (v) => v.cat === cat },
  ] as InputDef[];
});

const formatSci = (n: number) => {
  if (n === 0) return 0;
  const abs = Math.abs(n);
  return abs >= 1e-6 && abs < 1e15 ? roundTo(n, 8) : Number(n.toPrecision(8));
};

export const unitsDef: CalculatorDef = {
  id: "units",
  inputs: [
    {
      key: "cat",
      type: "select",
      label: l("Dydis", "Quantity", "Величина"),
      default: "length",
      wide: true,
      options: [
        { value: "length", label: l("Ilgis", "Length", "Длина") },
        { value: "mass", label: l("Masė", "Mass", "Масса") },
        { value: "area", label: l("Plotas", "Area", "Площадь") },
        { value: "volume", label: l("Tūris", "Volume", "Объём") },
        { value: "temperature", label: l("Temperatūra", "Temperature", "Температура") },
        { value: "speed", label: l("Greitis", "Speed", "Скорость") },
      ],
    },
    { key: "value", type: "number", label: l("Reikšmė", "Value", "Значение"), default: 1, min: -1e15, max: 1e15, step: 0.0001, wide: true },
    ...unitSelects,
    { key: "temperatureFrom", type: "select", label: l("Iš", "From", "Из"), default: "c", options: TEMPS.map((t) => ({ value: t.id, label: t.label })), visibleIf: (v) => v.cat === "temperature" },
    { key: "temperatureTo", type: "select", label: l("Į", "To", "В"), default: "f", options: TEMPS.map((t) => ({ value: t.id, label: t.label })), visibleIf: (v) => v.cat === "temperature" },
  ],
  validate(v) {
    if (v.cat === "temperature") {
      const c = convertTemperature(num(v, "value"), str(v, "temperatureFrom"), "c");
      if (c < -273.15 - 1e-9) return [{ key: "value", message: l("Žemiau absoliutaus nulio", "Below absolute zero", "Ниже абсолютного нуля") }];
    }
    return [];
  },
  compute(v): CalcResult {
    const cat = str(v, "cat") as UnitCat;
    const from = str(v, `${cat}From`);
    const to = str(v, `${cat}To`);
    const value = num(v, "value");
    const list = cat === "temperature" ? TEMPS : UNITS[cat];
    const toLabel = list.find((u) => u.id === to)!.label;
    const result = formatSci(convertUnit(cat, value, from, to));
    return {
      primary: { label: toLabel, value: result, format: "number", decimals: 8 },
      breakdown: list.map((u) => ({ label: u.label, value: formatSci(convertUnit(cat, value, from, u.id)), format: "number" as const, decimals: 8, tone: u.id === to ? ("strong" as const) : ("default" as const) })),
      notes: [l("Naudojami tikslūs tarptautiniai perskaičiavimo koeficientai (pvz., 1 colis = 2,54 cm, 1 svaras = 0,45359237 kg).", "Exact international conversion factors are used (e.g. 1 inch = 2.54 cm, 1 lb = 0.45359237 kg).", "Используются точные международные коэффициенты (1 дюйм = 2,54 см, 1 фунт = 0,45359237 кг).")],
    };
  },
};
