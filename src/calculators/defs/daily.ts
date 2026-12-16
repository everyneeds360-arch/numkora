import { addDays, addMonthsClamped, ageBetween, daysBetween, formatDMY, parseISODate, workingDays } from "@/lib/calculations/dates";
import { D, round2, roundTo } from "@/lib/money";
import type { CalculatorDef, CalcResult } from "../types";
import { bool, num, str } from "../types";
import { l } from "./common";

export const percentageDef: CalculatorDef = {
  id: "percentage",
  inputs: [
    {
      key: "mode",
      type: "select",
      label: l("Ką skaičiuoti?", "What to calculate?", "Что считать?"),
      default: "of",
      wide: true,
      options: [
        { value: "of", label: l("Kiek yra X % nuo Y", "What is X% of Y", "Сколько X % от Y") },
        { value: "what", label: l("Kiek procentų X sudaro nuo Y", "X is what percent of Y", "Сколько процентов X от Y") },
        { value: "change", label: l("Pokytis procentais nuo X iki Y", "Percentage change from X to Y", "Изменение в % от X до Y") },
        { value: "add", label: l("Y padidinti / sumažinti X %", "Increase / decrease Y by X%", "Увеличить / уменьшить Y на X %") },
      ],
    },
    { key: "x", type: "number", label: l("X", "X", "X"), default: 15, min: -1e12, max: 1e12, step: 0.01 },
    { key: "y", type: "number", label: l("Y", "Y", "Y"), default: 200, min: -1e12, max: 1e12, step: 0.01 },
  ],
  validate(v) {
    if ((v.mode === "what" || v.mode === "change") && num(v, v.mode === "what" ? "y" : "x") === 0)
      return [{ key: v.mode === "what" ? "y" : "x", message: l("Negali būti 0 (dalyba iš nulio)", "Cannot be 0 (division by zero)", "Не может быть 0 (деление на ноль)") }];
    return [];
  },
  compute(v): CalcResult {
    const x = num(v, "x");
    const y = num(v, "y");
    switch (v.mode) {
      case "what":
        return {
          primary: { label: l("X sudaro nuo Y", "X as a share of Y", "Доля X от Y"), value: roundTo(D(x).div(y).mul(100), 4), format: "number", decimals: 4, unit: "%" },
          breakdown: [{ label: l("Formulė", "Formula", "Формула"), value: `${x} / ${y} × 100`, format: "text" }],
        };
      case "change": {
        const change = roundTo(D(y).sub(x).div(Math.abs(x)).mul(100), 4);
        return {
          primary: { label: l("Pokytis", "Change", "Изменение"), value: change, format: "number", decimals: 4, unit: "%", tone: change >= 0 ? "positive" : "negative" },
          secondary: [{ label: l("Skirtumas", "Difference", "Разница"), value: roundTo(y - x, 6), format: "number", decimals: 6 }],
          breakdown: [{ label: l("Formulė", "Formula", "Формула"), value: `(${y} − ${x}) / |${x}| × 100`, format: "text" }],
        };
      }
      case "add": {
        const result = roundTo(D(y).mul(D(1).add(D(x).div(100))), 6);
        return {
          primary: { label: l("Rezultatas", "Result", "Результат"), value: result, format: "number", decimals: 6 },
          secondary: [{ label: l("Pokytis", "Change", "Изменение"), value: roundTo(result - y, 6), format: "number", decimals: 6 }],
          breakdown: [{ label: l("Formulė", "Formula", "Формула"), value: `${y} × (1 + ${x} / 100)`, format: "text" }],
        };
      }
      default:
        return {
          primary: { label: l("Rezultatas", "Result", "Результат"), value: roundTo(D(x).div(100).mul(y), 6), format: "number", decimals: 6 },
          breakdown: [{ label: l("Formulė", "Formula", "Формула"), value: `${x} / 100 × ${y}`, format: "text" }],
        };
    }
  },
};

export const discountDef: CalculatorDef = {
  id: "discount",
  inputs: [
    { key: "price", type: "number", label: l("Pradinė kaina", "Original price", "Исходная цена"), default: 79.99, min: 0, max: 1e9, unit: "€", wide: true },
    { key: "discount", type: "number", label: l("Nuolaida", "Discount", "Скидка"), default: 25, min: 0, max: 100, step: 0.01, unit: "%" },
    { key: "extra", type: "number", label: l("Papildoma nuolaida (taikoma po pirmosios)", "Extra discount (applied after the first)", "Доп. скидка (после первой)"), default: 0, min: 0, max: 100, step: 0.01, unit: "%" },
  ],
  compute(v) {
    const price = num(v, "price");
    const after1 = D(price).mul(D(1).sub(D(num(v, "discount")).div(100)));
    const final = round2(after1.mul(D(1).sub(D(num(v, "extra")).div(100))));
    const saved = round2(price - final);
    return {
      primary: { label: l("Kaina po nuolaidos", "Price after discount", "Цена со скидкой"), value: final, format: "eur" },
      secondary: [
        { label: l("Sutaupote", "You save", "Экономия"), value: saved, format: "eur", tone: "positive" },
        { label: l("Bendra nuolaida", "Total discount", "Общая скидка"), value: price > 0 ? saved / price : 0, format: "percent", decimals: 2 },
      ],
      breakdown: [
        { label: l("Pradinė kaina", "Original price", "Исходная цена"), value: price, format: "eur" },
        { label: l("Po pirmosios nuolaidos", "After first discount", "После первой скидки"), value: round2(after1), format: "eur" },
        { label: l("Galutinė kaina", "Final price", "Итоговая цена"), value: final, format: "eur", tone: "strong" },
      ],
      notes: [
        l(
          "Dvi nuolaidos nesumuojamos: 20 % + 10 % yra 28 %, o ne 30 %.",
          "Two discounts do not add up: 20% + 10% equals 28%, not 30%.",
          "Две скидки не складываются: 20 % + 10 % = 28 %, а не 30 %.",
        ),
      ],
    };
  },
};

export const fuelDef: CalculatorDef = {
  id: "fuel",
  inputs: [
    {
      key: "mode",
      type: "select",
      label: l("Skaičiuoti", "Calculate", "Рассчитать"),
      default: "trip",
      segmented: true,
      wide: true,
      options: [
        { value: "trip", label: l("Kelionės kainą", "Trip cost", "Стоимость поездки") },
        { value: "consumption", label: l("Sąnaudas", "Consumption", "Расход") },
      ],
    },
    { key: "distance", type: "number", label: l("Atstumas", "Distance", "Расстояние"), default: 300, min: 0.1, max: 1e6, unit: "km" },
    { key: "consumption", type: "number", label: l("Vidutinės sąnaudos", "Average consumption", "Средний расход"), default: 6.5, min: 0.1, max: 100, step: 0.1, unit: "l/100 km", visibleIf: (v) => v.mode === "trip" },
    { key: "litres", type: "number", label: l("Sunaudota kuro", "Fuel used", "Израсходовано топлива"), default: 20, min: 0.01, max: 1e5, step: 0.01, unit: "l", visibleIf: (v) => v.mode === "consumption" },
    { key: "price", type: "number", label: l("Kuro kaina", "Fuel price", "Цена топлива"), default: 1.55, min: 0, max: 100, step: 0.001, unit: "€/l" },
    { key: "people", type: "number", label: l("Keleivių skaičius (kainai padalyti)", "Passengers (to split cost)", "Пассажиров (для деления)"), default: 1, min: 1, max: 100, integer: true },
    { key: "roundTrip", type: "toggle", label: l("Kelionė į abi puses", "Round trip", "Туда и обратно"), default: false, visibleIf: (v) => v.mode === "trip" },
  ],
  compute(v) {
    const distance = num(v, "distance") * (v.mode === "trip" && bool(v, "roundTrip") ? 2 : 1);
    const per100 = v.mode === "trip" ? num(v, "consumption") : (num(v, "litres") / distance) * 100;
    const litres = v.mode === "trip" ? (distance * per100) / 100 : num(v, "litres");
    const cost = round2(litres * num(v, "price"));
    return {
      primary:
        v.mode === "trip"
          ? { label: l("Kelionės kuro kaina", "Trip fuel cost", "Стоимость топлива"), value: cost, format: "eur" }
          : { label: l("Vidutinės sąnaudos", "Average consumption", "Средний расход"), value: roundTo(per100, 2), format: "number", decimals: 2, unit: "l/100 km" },
      secondary: [
        { label: l("Kuro kiekis", "Fuel amount", "Количество топлива"), value: roundTo(litres, 2), format: "number", decimals: 2, unit: "l" },
        { label: l("Kaina už 1 km", "Cost per km", "Цена за 1 км"), value: roundTo(cost / distance, 3), format: "number", decimals: 3, unit: "€" },
        ...(num(v, "people") > 1 ? [{ label: l("Vienam asmeniui", "Per person", "На человека"), value: round2(cost / num(v, "people")), format: "eur" as const }] : []),
      ],
      breakdown: [
        { label: l("Atstumas", "Distance", "Расстояние"), value: distance, format: "number", unit: "km" },
        { label: l("Sąnaudos", "Consumption", "Расход"), value: roundTo(per100, 2), format: "number", decimals: 2, unit: "l/100 km" },
        { label: l("Kuras", "Fuel", "Топливо"), value: roundTo(litres, 2), format: "number", decimals: 2, unit: "l" },
        { label: l("Kaina", "Cost", "Стоимость"), value: cost, format: "eur", tone: "strong" },
        { label: l("km iš 1 litro", "km per litre", "км на 1 литр"), value: roundTo(100 / per100, 2), format: "number", decimals: 2, unit: "km" },
      ],
    };
  },
};

export const electricityDef: CalculatorDef = {
  id: "electricity",
  inputs: [
    { key: "power", type: "number", label: l("Prietaiso galia", "Appliance power", "Мощность прибора"), default: 2000, min: 0, max: 1e6, unit: "W" },
    { key: "hours", type: "number", label: l("Naudojimas per dieną", "Use per day", "Использование в день"), default: 1.5, min: 0, max: 24, step: 0.1, unit: l("val.", "h", "ч") },
    { key: "days", type: "number", label: l("Naudojimo dienų per mėnesį", "Days used per month", "Дней в месяц"), default: 30, min: 0, max: 31, integer: true },
    { key: "price", type: "number", label: l("Elektros kaina", "Electricity price", "Цена электричества"), default: 0.25, min: 0, max: 10, step: 0.0001, unit: "€/kWh" },
    { key: "count", type: "number", label: l("Prietaisų skaičius", "Number of appliances", "Количество приборов"), default: 1, min: 1, max: 1000, integer: true },
  ],
  compute(v) {
    const kwhDay = (num(v, "power") / 1000) * num(v, "hours") * num(v, "count");
    const kwhMonth = kwhDay * num(v, "days");
    const costMonth = round2(kwhMonth * num(v, "price"));
    return {
      primary: { label: l("Kaina per mėnesį", "Cost per month", "Стоимость в месяц"), value: costMonth, format: "eur" },
      secondary: [
        { label: l("Per metus", "Per year", "В год"), value: round2(costMonth * 12), format: "eur" },
        { label: l("Suvartojama per mėn.", "Energy per month", "Потребление в мес."), value: roundTo(kwhMonth, 2), format: "number", decimals: 2, unit: "kWh" },
      ],
      breakdown: [
        { label: l("Per dieną", "Per day", "В день"), value: roundTo(kwhDay, 3), format: "number", decimals: 3, unit: "kWh" },
        { label: l("Kaina per dieną (naudojimo)", "Cost per day of use", "Стоимость в день"), value: round2(kwhDay * num(v, "price")), format: "eur" },
        { label: l("Per mėnesį", "Per month", "В месяц"), value: roundTo(kwhMonth, 2), format: "number", decimals: 2, unit: "kWh" },
        { label: l("Per metus", "Per year", "В год"), value: roundTo(kwhMonth * 12, 1), format: "number", decimals: 1, unit: "kWh" },
      ],
      notes: [
        l(
          "Daugelis prietaisų (šaldytuvai, šildytuvai su termostatu) maksimalia galia dirba ne visą laiką — realios sąnaudos gali būti mažesnės. Kainą su visomis dedamosiomis rasite tiekėjo sąskaitoje.",
          "Many appliances (fridges, thermostatic heaters) do not run at full power all the time — real use may be lower. Find your all-in price on your supplier's bill.",
          "Многие приборы работают на полной мощности не постоянно — реальное потребление может быть ниже. Полную цену см. в счёте поставщика.",
        ),
      ],
    };
  },
};

export const datesDef: CalculatorDef = {
  id: "dates",
  inputs: [
    {
      key: "mode",
      type: "select",
      label: l("Skaičiuoti", "Calculate", "Рассчитать"),
      default: "between",
      segmented: true,
      wide: true,
      options: [
        { value: "between", label: l("Dienos tarp datų", "Days between dates", "Дни между датами") },
        { value: "add", label: l("Pridėti dienas", "Add days", "Прибавить дни") },
      ],
    },
    { key: "start", type: "date", label: l("Pradžios data", "Start date", "Начальная дата"), default: "today" },
    { key: "end", type: "date", label: l("Pabaigos data", "End date", "Конечная дата"), default: "today+30", visibleIf: (v) => v.mode === "between" },
    { key: "days", type: "number", label: l("Dienų skaičius (gali būti neigiamas)", "Number of days (may be negative)", "Количество дней (может быть отрицательным)"), default: 30, min: -100000, max: 100000, integer: true, visibleIf: (v) => v.mode === "add" },
    {
      key: "dayType",
      type: "select",
      label: l("Dienų tipas", "Day type", "Тип дней"),
      default: "calendar",
      segmented: true,
      visibleIf: (v) => v.mode === "add",
      options: [
        { value: "calendar", label: l("Kalendorinės", "Calendar", "Календарные") },
        { value: "work", label: l("Darbo", "Working", "Рабочие") },
      ],
    },
  ],
  validate(v) {
    const issues = [];
    if (!parseISODate(str(v, "start"))) issues.push({ key: "start", message: l("Neteisinga data", "Invalid date", "Неверная дата") });
    if (v.mode === "between" && !parseISODate(str(v, "end"))) issues.push({ key: "end", message: l("Neteisinga data", "Invalid date", "Неверная дата") });
    return issues;
  },
  compute(v): CalcResult {
    const start = parseISODate(str(v, "start"))!;
    if (v.mode === "add") {
      const n = num(v, "days");
      let result: Date;
      if (v.dayType === "work") {
        const dir = n >= 0 ? 1 : -1;
        let left = Math.abs(n);
        result = start;
        while (left > 0) {
          result = addDays(result, dir);
          if (workingDays(result, result) === 1) left--;
        }
      } else {
        result = addDays(start, n);
      }
      return {
        primary: { label: l("Gauta data", "Resulting date", "Итоговая дата"), value: formatDMY(result), format: "text" },
        secondary: [{ label: l("Savaitės diena", "Weekday", "День недели"), value: result.toISOString().slice(0, 10), format: "date" }],
      };
    }
    const end = parseISODate(str(v, "end"))!;
    const days = daysBetween(start, end);
    const wd = workingDays(start, end);
    return {
      primary: { label: l("Kalendorinių dienų skirtumas", "Calendar days between", "Календарных дней между"), value: days, format: "int" },
      secondary: [
        { label: l("Darbo dienos (imtinai)", "Working days (inclusive)", "Рабочие дни (включительно)"), value: wd, format: "int" },
        { label: l("Savaitės", "Weeks", "Недели"), value: roundTo(Math.abs(days) / 7, 2), format: "number", decimals: 2 },
      ],
      breakdown: [
        { label: l("Pradžia", "Start", "Начало"), value: formatDMY(start), format: "text" },
        { label: l("Pabaiga", "End", "Конец"), value: formatDMY(end), format: "text" },
        { label: l("Dienų įskaitant abi datas", "Days including both dates", "Дней включая обе даты"), value: Math.abs(days) + 1, format: "int" },
        { label: l("Savaitgalio ir švenčių dienos", "Weekend and holiday days", "Выходные и праздники"), value: Math.abs(days) + 1 - wd, format: "int" },
      ],
      notes: [
        l(
          "Darbo dienos — pirmadienis–penktadienis, išskyrus Lietuvos valstybines šventes (įskaitant Velykų pirmadienį, lapkričio 2 d. ir gruodžio 24–26 d.).",
          "Working days are Monday–Friday excluding Lithuanian public holidays (including Easter Monday, 2 November and 24–26 December).",
          "Рабочие дни — пн–пт, кроме государственных праздников Литвы (включая пасхальный понедельник, 2 ноября и 24–26 декабря).",
        ),
      ],
    };
  },
};

export const ageDef: CalculatorDef = {
  id: "age",
  inputs: [
    { key: "birth", type: "date", label: l("Gimimo data", "Date of birth", "Дата рождения"), default: "1990-01-01" },
    { key: "ref", type: "date", label: l("Amžius šią dieną", "Age on date", "Возраст на дату"), default: "today" },
  ],
  validate(v) {
    const b = parseISODate(str(v, "birth"));
    const r = parseISODate(str(v, "ref"));
    if (!b) return [{ key: "birth", message: l("Neteisinga data", "Invalid date", "Неверная дата") }];
    if (!r) return [{ key: "ref", message: l("Neteisinga data", "Invalid date", "Неверная дата") }];
    if (b > r) return [{ key: "birth", message: l("Gimimo data negali būti vėlesnė", "Birth date cannot be later", "Дата рождения не может быть позже") }];
    return [];
  },
  compute(v): CalcResult {
    const b = parseISODate(str(v, "birth"))!;
    const r = parseISODate(str(v, "ref"))!;
    const a = ageBetween(b, r);
    // Birthday today → 0 days; otherwise the next yearly anniversary (29 Feb → 28 Feb in non-leap years).
    const next = a.months === 0 && a.days === 0 ? r : addMonthsClamped(b, 12 * (a.years + 1));
    const untilBirthday = daysBetween(r, next);
    return {
      primary: { label: l("Amžius", "Age", "Возраст"), value: `${a.years} / ${a.months} / ${a.days}`, format: "text", hint: l("metai / mėnesiai / dienos", "years / months / days", "лет / месяцев / дней") },
      secondary: [
        { label: l("Pilnų metų", "Full years", "Полных лет"), value: a.years, format: "int" },
        { label: l("Dienų iki gimtadienio", "Days until birthday", "Дней до дня рождения"), value: untilBirthday, format: "int" },
      ],
      breakdown: [
        { label: l("Iš viso dienų", "Total days", "Всего дней"), value: a.totalDays, format: "int" },
        { label: l("Iš viso savaičių", "Total weeks", "Всего недель"), value: Math.floor(a.totalDays / 7), format: "int" },
        { label: l("Iš viso mėnesių", "Total months", "Всего месяцев"), value: a.years * 12 + a.months, format: "int" },
        { label: l("Kitas gimtadienis", "Next birthday", "Следующий день рождения"), value: formatDMY(next), format: "text" },
      ],
    };
  },
};

export const splitBillDef: CalculatorDef = {
  id: "split-bill",
  inputs: [
    { key: "amount", type: "number", label: l("Sąskaitos suma", "Bill amount", "Сумма счёта"), default: 120, min: 0, max: 1e7, unit: "€", wide: true },
    { key: "tip", type: "number", label: l("Arbatpinigiai", "Tip", "Чаевые"), default: 10, min: 0, max: 100, step: 0.5, unit: "%" },
    { key: "people", type: "number", label: l("Asmenų skaičius", "Number of people", "Количество человек"), default: 4, min: 1, max: 1000, integer: true },
    { key: "roundUp", type: "toggle", label: l("Apvalinti kiekvieno dalį iki euro", "Round each share up to a whole euro", "Округлять долю до евро"), default: false },
  ],
  compute(v) {
    const tip = round2(D(num(v, "amount")).mul(num(v, "tip")).div(100));
    const total = round2(num(v, "amount") + tip);
    const raw = total / num(v, "people");
    const share = bool(v, "roundUp") ? Math.ceil(raw) : round2(Math.ceil(raw * 100 - 1e-9) / 100);
    return {
      primary: { label: l("Kiekvienas moka", "Each person pays", "Каждый платит"), value: share, format: "eur" },
      secondary: [
        { label: l("Arbatpinigiai", "Tip", "Чаевые"), value: tip, format: "eur" },
        { label: l("Iš viso su arbatpinigiais", "Total with tip", "Итого с чаевыми"), value: total, format: "eur" },
      ],
      breakdown: [
        { label: l("Surinkta suma", "Collected", "Собрано"), value: round2(share * num(v, "people")), format: "eur" },
        { label: l("Perteklius po apvalinimo", "Surplus from rounding", "Излишек от округления"), value: round2(share * num(v, "people") - total), format: "eur", tone: "muted" },
      ],
      notes: [l("Dalis apvalinama į didesnę pusę, kad būtų padengta visa suma.", "Shares are rounded up so the whole bill is covered.", "Доли округляются вверх, чтобы покрыть весь счёт.")],
    };
  },
};
