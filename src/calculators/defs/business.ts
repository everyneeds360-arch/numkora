import { D, round2, roundTo } from "@/lib/money";
import type { CalculatorDef, CalcResult } from "../types";
import { num } from "../types";
import { l } from "./common";

export const vatDef: CalculatorDef = {
  id: "vat",
  inputs: [
    {
      key: "mode",
      type: "select",
      label: l("Veiksmas", "Action", "Действие"),
      default: "add",
      segmented: true,
      wide: true,
      options: [
        { value: "add", label: l("Pridėti PVM", "Add VAT", "Начислить НДС") },
        { value: "remove", label: l("Išskirti PVM", "Remove VAT", "Выделить НДС") },
      ],
    },
    { key: "amount", type: "number", label: l("Suma", "Amount", "Сумма"), default: 100, min: 0, max: 1000000000, unit: "€", wide: true },
    {
      key: "rate",
      type: "select",
      label: l("PVM tarifas", "VAT rate", "Ставка НДС"),
      default: "21",
      options: [
        { value: "21", label: l("21 % — standartinis", "21% — standard", "21 % — стандартная") },
        { value: "12", label: l("12 % — apgyvendinimas, keleivių vežimas, kultūra", "12% — accommodation, passenger transport, culture", "12 % — проживание, перевозки, культура") },
        { value: "5", label: l("5 % — knygos, kompensuojami vaistai, periodika", "5% — books, reimbursed medicines, periodicals", "5 % — книги, компенсируемые лекарства, периодика") },
        { value: "9", label: l("9 % — galiojo iki 2025-12-31", "9% — valid until 31-12-2025", "9 % — действовала до 31-12-2025") },
        { value: "0", label: l("0 % — eksportas ir kt.", "0% — export etc.", "0 % — экспорт и др.") },
        { value: "custom", label: l("Kitas tarifas", "Custom rate", "Другая ставка") },
      ],
    },
    { key: "customRate", type: "number", label: l("Savas tarifas", "Custom rate", "Своя ставка"), default: 21, min: 0, max: 100, step: 0.01, unit: "%", visibleIf: (v) => v.rate === "custom" },
  ],
  compute(v): CalcResult {
    const ratePct = v.rate === "custom" ? num(v, "customRate") : Number(v.rate);
    const r = D(ratePct).div(100);
    const amount = num(v, "amount");
    let net: number, vat: number, gross: number;
    if (v.mode === "remove") {
      gross = round2(amount);
      net = round2(D(gross).div(r.add(1)));
      vat = round2(gross - net);
    } else {
      net = round2(amount);
      vat = round2(D(net).mul(r));
      gross = round2(net + vat);
    }
    const rateLabel = `${ratePct.toLocaleString("lt-LT")} %`;
    return {
      primary:
        v.mode === "remove"
          ? { label: l("Suma be PVM", "Amount excl. VAT", "Сумма без НДС"), value: net, format: "eur" }
          : { label: l("Suma su PVM", "Amount incl. VAT", "Сумма с НДС"), value: gross, format: "eur" },
      secondary: [
        { label: { lt: `PVM ${rateLabel}`, en: `VAT ${rateLabel}`, ru: `НДС ${rateLabel}` }, value: vat, format: "eur" },
        v.mode === "remove"
          ? { label: l("Suma su PVM", "Amount incl. VAT", "Сумма с НДС"), value: gross, format: "eur" }
          : { label: l("Suma be PVM", "Amount excl. VAT", "Сумма без НДС"), value: net, format: "eur" },
      ],
      breakdown: [
        { label: l("Suma be PVM", "Net amount", "Сумма без НДС"), value: net, format: "eur" },
        { label: { lt: `PVM ${rateLabel}`, en: `VAT ${rateLabel}`, ru: `НДС ${rateLabel}` }, value: vat, format: "eur" },
        { label: l("Suma su PVM", "Gross amount", "Сумма с НДС"), value: gross, format: "eur", tone: "strong" },
        { label: l("PVM dalis bendroje sumoje", "VAT share of gross", "Доля НДС в сумме"), value: gross > 0 ? vat / gross : 0, format: "percent", decimals: 2, tone: "muted" },
      ],
      notes: [
        l(
          "Nuo 2026-01-01 šildymui, karštam vandeniui ir malkoms taikomas 21 % tarifas (anksčiau 9 %). PVM mokėtojo registracijos riba — 45 000 € per 12 mėnesių.",
          "From 01-01-2026 heating, hot water and firewood are taxed at 21% (previously 9%). The VAT registration threshold is €45,000 over 12 months.",
          "С 01-01-2026 отопление, горячая вода и дрова облагаются по 21 % (ранее 9 %). Порог регистрации плательщика НДС — 45 000 € за 12 месяцев.",
        ),
      ],
    };
  },
};

export const marginDef: CalculatorDef = {
  id: "margin",
  inputs: [
    {
      key: "mode",
      type: "select",
      label: l("Žinau", "I know", "Известно"),
      default: "price",
      segmented: true,
      wide: true,
      options: [
        { value: "price", label: l("Savikainą ir kainą", "Cost and price", "Себестоимость и цену") },
        { value: "margin", label: l("Savikainą ir maržą", "Cost and margin", "Себестоимость и маржу") },
        { value: "markup", label: l("Savikainą ir antkainį", "Cost and markup", "Себестоимость и наценку") },
      ],
    },
    { key: "cost", type: "number", label: l("Savikaina", "Cost", "Себестоимость"), default: 80, min: 0, max: 1000000000, unit: "€" },
    { key: "price", type: "number", label: l("Pardavimo kaina (be PVM)", "Selling price (excl. VAT)", "Цена продажи (без НДС)"), default: 120, min: 0, max: 1000000000, unit: "€", visibleIf: (v) => v.mode === "price" },
    { key: "marginPct", type: "number", label: l("Marža", "Margin", "Маржа"), default: 30, min: 0, max: 99.99, step: 0.01, unit: "%", visibleIf: (v) => v.mode === "margin" },
    { key: "markupPct", type: "number", label: l("Antkainis", "Markup", "Наценка"), default: 50, min: 0, max: 100000, step: 0.01, unit: "%", visibleIf: (v) => v.mode === "markup" },
  ],
  validate(v) {
    if (v.mode === "price" && num(v, "price") <= 0) return [{ key: "price", message: l("Kaina turi būti didesnė už 0", "Price must be greater than 0", "Цена должна быть больше 0") }];
    return [];
  },
  compute(v): CalcResult {
    const cost = num(v, "cost");
    let price: number;
    if (v.mode === "margin") price = round2(D(cost).div(D(1).sub(D(num(v, "marginPct")).div(100))));
    else if (v.mode === "markup") price = round2(D(cost).mul(D(1).add(D(num(v, "markupPct")).div(100))));
    else price = num(v, "price");
    const profit = round2(price - cost);
    const margin = price > 0 ? profit / price : 0;
    const markup = cost > 0 ? profit / cost : 0;
    return {
      primary:
        v.mode === "price"
          ? { label: l("Pelno marža", "Profit margin", "Маржа"), value: margin, format: "percent", decimals: 2 }
          : { label: l("Pardavimo kaina", "Selling price", "Цена продажи"), value: price, format: "eur" },
      secondary: [
        { label: l("Pelnas vienetui", "Profit per unit", "Прибыль на единицу"), value: profit, format: "eur" },
        { label: l("Antkainis", "Markup", "Наценка"), value: markup, format: "percent", decimals: 2 },
        ...(v.mode !== "price" ? [{ label: l("Marža", "Margin", "Маржа"), value: margin, format: "percent" as const, decimals: 2 }] : []),
      ],
      breakdown: [
        { label: l("Savikaina", "Cost", "Себестоимость"), value: cost, format: "eur" },
        { label: l("Pardavimo kaina", "Selling price", "Цена продажи"), value: price, format: "eur" },
        { label: l("Pelnas", "Profit", "Прибыль"), value: profit, format: "eur", tone: profit >= 0 ? "positive" : "negative" },
        { label: l("Marža (pelnas / kaina)", "Margin (profit / price)", "Маржа (прибыль / цена)"), value: margin, format: "percent", decimals: 2 },
        { label: l("Antkainis (pelnas / savikaina)", "Markup (profit / cost)", "Наценка (прибыль / себестоимость)"), value: markup, format: "percent", decimals: 2 },
        { label: l("Kaina su 21 % PVM", "Price incl. 21% VAT", "Цена с НДС 21 %"), value: round2(price * 1.21), format: "eur", tone: "muted" },
      ],
    };
  },
};

export const breakEvenDef: CalculatorDef = {
  id: "break-even",
  inputs: [
    { key: "fixed", type: "number", label: l("Pastoviosios išlaidos per laikotarpį", "Fixed costs per period", "Постоянные расходы за период"), default: 5000, min: 0, max: 1000000000, unit: "€", wide: true },
    { key: "price", type: "number", label: l("Vieneto pardavimo kaina", "Price per unit", "Цена единицы"), default: 25, min: 0, max: 100000000, unit: "€" },
    { key: "variable", type: "number", label: l("Kintamosios išlaidos vienetui", "Variable cost per unit", "Переменные расходы на единицу"), default: 10, min: 0, max: 100000000, unit: "€" },
    { key: "targetProfit", type: "number", label: l("Siekiamas pelnas", "Target profit", "Целевая прибыль"), default: 0, min: 0, max: 1000000000, unit: "€" },
  ],
  validate(v) {
    if (num(v, "price") <= num(v, "variable"))
      return [{ key: "price", message: l("Kaina turi būti didesnė už kintamąsias išlaidas", "Price must exceed variable cost", "Цена должна превышать переменные расходы") }];
    return [];
  },
  compute(v): CalcResult {
    const cm = num(v, "price") - num(v, "variable");
    const units = (num(v, "fixed") + num(v, "targetProfit")) / cm;
    const unitsCeil = Math.ceil(roundTo(units, 6));
    const revenue = round2(unitsCeil * num(v, "price"));
    return {
      primary: { label: l("Reikia parduoti vienetų", "Units to sell", "Нужно продать единиц"), value: unitsCeil, format: "int" },
      secondary: [
        { label: l("Pajamos lūžio taške", "Break-even revenue", "Выручка в точке"), value: revenue, format: "eur" },
        { label: l("Marža vienetui", "Contribution per unit", "Маржинальный доход на единицу"), value: round2(cm), format: "eur" },
      ],
      breakdown: [
        { label: l("Marža vienetui (kaina − kintamos)", "Contribution margin (price − variable)", "Маржинальный доход (цена − перем.)"), value: round2(cm), format: "eur" },
        { label: l("Maržos koeficientas", "Contribution margin ratio", "Коэффициент маржи"), value: cm / num(v, "price"), format: "percent", decimals: 2 },
        { label: l("Tikslus vienetų skaičius", "Exact units", "Точное количество"), value: roundTo(units, 2), format: "number", decimals: 2 },
        { label: l("Pajamos", "Revenue", "Выручка"), value: revenue, format: "eur", tone: "strong" },
      ],
    };
  },
};

export const roiDef: CalculatorDef = {
  id: "roi",
  inputs: [
    { key: "invested", type: "number", label: l("Investuota suma", "Amount invested", "Вложенная сумма"), default: 10000, min: 0.01, max: 1000000000, unit: "€" },
    { key: "returned", type: "number", label: l("Galutinė vertė / gauta suma", "Final value / amount returned", "Итоговая стоимость"), default: 13500, min: 0, max: 1000000000, unit: "€" },
    { key: "years", type: "number", label: l("Investavimo trukmė", "Investment period", "Срок инвестиций"), default: 3, min: 0.1, max: 100, step: 0.1, unit: l("m.", "yrs", "лет").lt },
  ],
  compute(v): CalcResult {
    const inv = num(v, "invested");
    const ret = num(v, "returned");
    const gain = round2(ret - inv);
    const roi = gain / inv;
    const cagr = ret > 0 ? Math.pow(ret / inv, 1 / num(v, "years")) - 1 : -1;
    return {
      primary: { label: l("Investicijų grąža (ROI)", "Return on investment (ROI)", "Окупаемость (ROI)"), value: roi, format: "percent", decimals: 2, tone: roi >= 0 ? "positive" : "negative" },
      secondary: [
        { label: l("Pelnas / nuostolis", "Gain / loss", "Прибыль / убыток"), value: gain, format: "eur" },
        { label: l("Metinė grąža (CAGR)", "Annualised return (CAGR)", "Годовая доходность (CAGR)"), value: cagr, format: "percent", decimals: 2 },
      ],
      breakdown: [
        { label: l("Investuota", "Invested", "Вложено"), value: inv, format: "eur" },
        { label: l("Galutinė vertė", "Final value", "Итоговая стоимость"), value: ret, format: "eur" },
        { label: l("Pelnas / nuostolis", "Gain / loss", "Прибыль / убыток"), value: gain, format: "eur", tone: gain >= 0 ? "positive" : "negative" },
        { label: l("ROI", "ROI", "ROI"), value: roi, format: "percent", decimals: 2 },
        { label: l("CAGR", "CAGR", "CAGR"), value: cagr, format: "percent", decimals: 2 },
      ],
      notes: [
        l(
          "ROI neatsižvelgia į laiką; CAGR parodo vidutinę metinę grąžą su sudėtinėmis palūkanomis. Mokesčiai ir infliacija neįvertinti.",
          "ROI ignores time; CAGR shows the average compound annual return. Taxes and inflation are not included.",
          "ROI не учитывает время; CAGR показывает среднегодовую доходность со сложными процентами. Налоги и инфляция не учтены.",
        ),
      ],
    };
  },
};
