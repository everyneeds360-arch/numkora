import { getTaxYear } from "@/config/tax";
import { annualEmploymentGpm } from "@/lib/calculations/income-tax";
import { individualActivity } from "@/lib/calculations/individual-activity";
import type { NpdMode } from "@/lib/calculations/salary";
import { D, pct, progressive, round2, sum } from "@/lib/money";
import type { CalculatorDef, CalcResult, OutputItem } from "../types";
import { bool, num, str } from "../types";
import { T, l, npdInput, yearInput, yearWarnings } from "./common";

const pctLabel = (rate: number) => `${(rate * 100).toLocaleString("lt-LT", { maximumFractionDigits: 2 })} %`;

export const incomeTaxDef: CalculatorDef = {
  id: "income-tax",
  inputs: [
    {
      key: "income",
      type: "number",
      label: l("Metinės su darbo santykiais susijusios pajamos", "Annual employment income", "Годовой доход от трудовых отношений"),
      default: 30000,
      min: 0,
      max: 10000000,
      unit: "€",
      wide: true,
      help: l("Visų metų darbo užmokestis „ant popieriaus“ iš visų darbdavių.", "Full-year gross pay from all employers.", "Зарплата брутто за год от всех работодателей."),
    },
    yearInput(),
    npdInput(),
    {
      key: "withheldMode",
      type: "select",
      label: l("Išskaičiuotas GPM", "Income tax withheld", "Удержанный налог"),
      default: "estimate",
      segmented: true,
      options: [
        { value: "estimate", label: l("Įvertinti", "Estimate", "Оценить") },
        { value: "manual", label: l("Įvesiu pats", "Enter manually", "Ввести вручную") },
      ],
      help: l(
        "„Įvertinti“ — tarsi visus metus gautumėte vienodą atlyginimą ir darbdavys taikytų mėnesio NPD.",
        "“Estimate” assumes equal monthly pay all year with the monthly NPD applied by the employer.",
        "«Оценить» — как если бы зарплата была одинаковой весь год и работодатель применял месячный НПД.",
      ),
    },
    { key: "withheld", type: "number", label: l("Per metus išskaičiuotas GPM", "Income tax withheld during the year", "Налог, удержанный за год"), default: 5000, min: 0, max: 10000000, unit: "€", visibleIf: (v) => v.withheldMode === "manual" },
  ],
  compute(v): CalcResult {
    const year = num(v, "year");
    const r = annualEmploymentGpm({
      year,
      income: num(v, "income"),
      npdMode: str(v, "npdMode") as NpdMode,
      withheld: v.withheldMode === "manual" ? num(v, "withheld") : null,
    });
    const refund = r.difference >= 0;
    const parts: OutputItem[] = r.parts.map((p) => ({
      label: {
        lt: `GPM ${pctLabel(p.rate)} nuo ${p.base.toLocaleString("lt-LT", { minimumFractionDigits: 2 })} €`,
        en: `Income tax ${pctLabel(p.rate)} on €${p.base.toLocaleString("en-GB", { minimumFractionDigits: 2 })}`,
        ru: `Налог ${pctLabel(p.rate)} с ${p.base.toLocaleString("ru-RU", { minimumFractionDigits: 2 })} €`,
      },
      value: p.tax,
      format: "eur",
      sub: true,
    }));
    return {
      primary: {
        label: refund ? l("Tikėtina permoka (grąžintina)", "Expected refund", "Ожидаемый возврат") : l("Tikėtina priemoka", "Expected additional payment", "Ожидаемая доплата"),
        value: Math.abs(r.difference),
        format: "eur",
        tone: refund ? "positive" : "negative",
      },
      secondary: [
        { label: l("Metinis GPM", "Annual income tax", "Годовой налог"), value: r.gpm, format: "eur" },
        { label: l("Efektyvus tarifas", "Effective rate", "Эффективная ставка"), value: r.effectiveRate, format: "percent", decimals: 2 },
        { label: l("Metinis NPD", "Annual NPD", "Годовой НПД"), value: r.npd, format: "eur" },
      ],
      breakdown: [
        { label: l("Metinės pajamos", "Annual income", "Годовой доход"), value: r.income, format: "eur", tone: "strong" },
        { label: l("Metinis NPD", "Annual NPD", "Годовой НПД"), value: -r.npd, format: "eur", tone: "muted" },
        { label: T.taxable, value: r.taxable, format: "eur" },
        { label: l("Metinis GPM pagal progresinius tarifus", "Annual income tax on progressive scale", "Годовой налог по прогрессивной шкале"), value: r.gpm, format: "eur", tone: "strong" },
        ...parts,
        {
          label: r.withheldEstimated ? l("Išskaičiuota (įvertinimas)", "Withheld (estimate)", "Удержано (оценка)") : l("Išskaičiuota (jūsų duomenys)", "Withheld (your input)", "Удержано (ваши данные)"),
          value: r.withheld,
          format: "eur",
        },
        { label: refund ? l("Permoka", "Refund", "Переплата") : l("Priemoka", "To pay", "Доплата"), value: r.difference, format: "eur", tone: refund ? "positive" : "negative" },
      ],
      notes: [
        l(
          "Skaičiuojamos tik su darbo santykiais susijusios pajamos. Kitos pajamos (dividendai, individuali veikla, nuoma ir pan.) bei lengvatos (gyvybės draudimas, studijos, pensijų įmokos) čia neįtraukiamos. Galutinę sumą nustato VMI pagal pateiktą metinę deklaraciją.",
          "Only employment income is included. Other income (dividends, individual activity, rent etc.) and reliefs (life insurance, studies, pension contributions) are not included. The final amount is determined by VMI from your annual return.",
          "Учитывается только доход от трудовых отношений. Другие доходы (дивиденды, ИД, аренда и т. п.) и льготы (страхование жизни, обучение, пенсионные взносы) не учитываются. Окончательную сумму определяет VMI по декларации.",
        ),
      ],
      warnings: yearWarnings(year),
    };
  },
};

export const individualActivityDef: CalculatorDef = {
  id: "individual-activity",
  inputs: [
    { key: "income", type: "number", label: l("Metinės pajamos iš individualios veiklos", "Annual individual activity income", "Годовой доход от ИД"), default: 30000, min: 0, max: 10000000, unit: "€", wide: true },
    {
      key: "expenseMode",
      type: "select",
      label: l("Leidžiami atskaitymai", "Deductible expenses", "Вычитаемые расходы"),
      default: "flat",
      segmented: true,
      options: [
        { value: "flat", label: l("30 % be dokumentų", "Flat 30%", "30 % без документов") },
        { value: "actual", label: l("Faktinės išlaidos", "Actual expenses", "Фактические") },
      ],
    },
    { key: "expenses", type: "number", label: l("Faktinės (dokumentais pagrįstos) išlaidos", "Actual documented expenses", "Фактические подтверждённые расходы"), default: 5000, min: 0, max: 10000000, unit: "€", visibleIf: (v) => v.expenseMode === "actual" },
    yearInput(),
    { key: "pension", type: "toggle", label: l("Kaupiu pensijai (papildomi 3 %)", "I accumulate for pension (extra 3%)", "Пенсионные накопления (доп. 3 %)"), default: false },
    {
      key: "minPsd",
      type: "toggle",
      label: l("Privalau mokėti minimalią PSD", "I must pay the minimum PSD", "Обязан платить минимальный PSD"),
      default: false,
      help: l(
        "Pvz., jei nesate apdraustas PSD kaip darbuotojas. Taikomas 6,98 % nuo MMA kas mėnesį.",
        "E.g. if you are not insured as an employee. 6.98% of the minimum wage per month applies.",
        "Напр., если вы не застрахованы как работник. Применяется 6,98 % от МРОТ ежемесячно.",
      ),
    },
    {
      key: "otherIncome",
      type: "number",
      label: l("Kitos metinės progresiniu tarifu apmokestinamos pajamos", "Other annual income on the progressive scale", "Другой годовой доход по прогрессивной шкале"),
      default: 0,
      min: 0,
      max: 10000000,
      unit: "€",
      help: l(
        "Svarbu tik kai IV apmokestinamosios pajamos viršija 42 500 € (2026 m.) — tada jos sumuojamos su darbo pajamomis.",
        "Only relevant when IV taxable income exceeds €42,500 (2026) — then it is added to employment income.",
        "Важно только если облагаемый доход ИД превышает 42 500 € (2026) — тогда он суммируется с трудовым.",
      ),
    },
  ],
  validate(v) {
    if (v.expenseMode === "actual" && num(v, "expenses") > num(v, "income")) {
      return [{ key: "expenses", message: l("Išlaidos negali viršyti pajamų", "Expenses cannot exceed income", "Расходы не могут превышать доход") }];
    }
    return [];
  },
  compute(v): CalcResult {
    const year = num(v, "year");
    const cfg = getTaxYear(year);
    const r = individualActivity({
      year,
      income: num(v, "income"),
      expenseMode: str(v, "expenseMode") as "flat" | "actual",
      expenses: num(v, "expenses"),
      pensionAccumulation: bool(v, "pension"),
      otherIncome: num(v, "otherIncome"),
      minPsd: bool(v, "minPsd"),
    });
    const warnings = [...yearWarnings(year)];
    if (r.sodraBaseCapped)
      warnings.push(
        l(
          `VSD ir PSD bazė apribota ${cfg.selfEmployed.capVdu} VDU lubomis (${round2(cfg.selfEmployed.capVdu * cfg.vdu).toLocaleString("lt-LT")} €).`,
          `The VSD and PSD base is capped at ${cfg.selfEmployed.capVdu} × average wage (€${round2(cfg.selfEmployed.capVdu * cfg.vdu).toLocaleString("en-GB")}).`,
          `База VSD и PSD ограничена ${cfg.selfEmployed.capVdu} VDU (${round2(cfg.selfEmployed.capVdu * cfg.vdu).toLocaleString("ru-RU")} €).`,
        ),
      );
    if (r.progressiveApplied)
      warnings.push(
        l(
          "Apmokestinamosios pajamos viršija mokesčio kredito ribą — visos IV pajamos apmokestinamos progresiniais 20/25/32 % tarifais kartu su kitomis pajamomis.",
          "Taxable income exceeds the credit limit — all IV income is taxed at the progressive 20/25/32% rates together with other income.",
          "Облагаемый доход превышает предел кредита — весь доход ИД облагается по ставкам 20/25/32 % вместе с другими доходами.",
        ),
      );
    return {
      primary: { label: l("Lieka po mokesčių (per metus)", "Left after taxes (per year)", "Остаётся после налогов (в год)"), value: r.net, format: "eur" },
      secondary: [
        { label: l("Mokesčiai iš viso", "Total taxes", "Всего налогов"), value: r.totalTaxes, format: "eur" },
        { label: l("Efektyvus mokesčių tarifas", "Effective total rate", "Эффективная ставка"), value: r.totalEffectiveRate, format: "percent", decimals: 2 },
        { label: l("Vidutiniškai per mėn.", "Average per month", "В среднем в месяц"), value: round2(r.net / 12), format: "eur" },
      ],
      breakdown: [
        { label: l("Pajamos", "Income", "Доход"), value: r.income, format: "eur", tone: "strong" },
        { label: l("Leidžiami atskaitymai", "Deductible expenses", "Вычитаемые расходы"), value: -r.expenses, format: "eur", tone: "muted" },
        { label: l("Apmokestinamosios pajamos (pelnas)", "Taxable profit", "Облагаемая прибыль"), value: r.profit, format: "eur", tone: "strong" },
        { label: r.progressiveApplied ? l("GPM pagal progresinę skalę", "Income tax (progressive)", "Налог (прогрессивный)") : l(`GPM ${pctLabel(cfg.individualActivity.baseRate)} prieš kreditą`, `Income tax ${pctLabel(cfg.individualActivity.baseRate)} before credit`, `Налог ${pctLabel(cfg.individualActivity.baseRate)} до кредита`), value: r.gpmBeforeCredit, format: "eur" },
        { label: l("Mokesčio kreditas", "Tax credit", "Налоговый кредит"), value: -r.credit, format: "eur", tone: "positive", sub: true },
        { label: l("Mokėtinas GPM", "Income tax payable", "Налог к уплате"), value: -r.gpm, format: "eur", tone: "negative" },
        { label: l("GPM efektyvus tarifas", "Income tax effective rate", "Эффективная ставка налога"), value: r.gpmEffectiveRate, format: "percent", decimals: 2, sub: true },
        { label: l("VSD/PSD bazė (90 % pelno)", "VSD/PSD base (90% of profit)", "База VSD/PSD (90 % прибыли)"), value: r.sodraBase, format: "eur", tone: "muted" },
        { label: l("VSD (12,52 %)", "VSD (12.52%)", "VSD (12,52 %)"), value: -r.vsd, format: "eur", tone: "negative" },
        ...(r.pension ? [{ label: l("Pensijų kaupimas (3 %)", "Pension accumulation (3%)", "Пенсионные накопления (3 %)"), value: -r.pension, format: "eur", tone: "negative" } as OutputItem] : []),
        { label: r.psdMinApplied ? l("PSD (minimali įmoka)", "PSD (minimum)", "PSD (минимум)") : l("PSD (6,98 %)", "PSD (6.98%)", "PSD (6,98 %)"), value: -r.psd, format: "eur", tone: "negative" },
        { label: l("Lieka po mokesčių", "Left after taxes", "Остаётся после налогов"), value: r.net, format: "eur", tone: "positive" },
      ],
      chart: {
        type: "donut",
        data: [
          { label: l("Lieka jums", "You keep", "Остаётся вам"), value: Math.max(0, r.net) },
          { label: l("GPM", "Income tax", "Налог"), value: r.gpm },
          { label: l("VSD", "VSD", "VSD"), value: r.vsd + r.pension },
          { label: l("PSD", "PSD", "PSD"), value: r.psd },
        ],
      },
      notes: [
        l(
          "Taikant faktines išlaidas, sumokėtos VSD ir PSD įmokos gali būti priskiriamos leidžiamiems atskaitymams ir sumažinti GPM — šis efektas skaičiuoklėje neįvertintas (rezultatas konservatyvus). Mokesčio kredito formulė pagal VMI nurodytus efektyvius tarifus.",
          "When using actual expenses, paid VSD and PSD can be deductible and reduce income tax — this effect is not modelled (conservative result). The tax credit formula follows the effective rates published by VMI.",
          "При фактических расходах уплаченные VSD и PSD могут вычитаться и уменьшать налог — это не учитывается (консервативный результат). Формула кредита основана на эффективных ставках VMI.",
        ),
      ],
      warnings,
    };
  },
};

export const sodraDef: CalculatorDef = {
  id: "sodra",
  inputs: [
    {
      key: "mode",
      type: "select",
      label: l("Asmuo", "Person", "Лицо"),
      default: "employee",
      segmented: true,
      wide: true,
      options: [
        { value: "employee", label: l("Darbuotojas", "Employee", "Работник") },
        { value: "self", label: l("Individuali veikla", "Self-employed (IV)", "Индивидуальная деятельность") },
      ],
    },
    { key: "gross", type: "number", label: l("Mėnesio atlyginimas „ant popieriaus“", "Monthly gross salary", "Зарплата брутто в месяц"), default: 2000, min: 0, max: 1000000, unit: "€", visibleIf: (v) => v.mode === "employee" },
    { key: "profit", type: "number", label: l("Metinės apmokestinamosios IV pajamos (pelnas)", "Annual taxable IV profit", "Годовая облагаемая прибыль ИД"), default: 20000, min: 0, max: 10000000, unit: "€", visibleIf: (v) => v.mode === "self" },
    yearInput(),
    { key: "pension", type: "toggle", label: l("Kaupiu pensijai (papildomi 3 %)", "I accumulate for pension (extra 3%)", "Пенсионные накопления (доп. 3 %)"), default: false },
  ],
  compute(v): CalcResult {
    const year = num(v, "year");
    const cfg = getTaxYear(year);
    if (v.mode === "self") {
      const cap = round2(cfg.selfEmployed.capVdu * cfg.vdu);
      const raw = pct(num(v, "profit"), cfg.selfEmployed.baseShare);
      const base = Math.min(raw, cap);
      const vsd = pct(base, cfg.selfEmployed.vsd);
      const pension = bool(v, "pension") ? pct(base, cfg.selfEmployed.pensionAccumulation) : 0;
      const psd = pct(base, cfg.selfEmployed.psd);
      const total = round2(sum(vsd, pension, psd));
      return {
        primary: { label: l("Metinės VSD ir PSD įmokos", "Annual VSD and PSD", "Годовые VSD и PSD"), value: total, format: "eur" },
        secondary: [
          { label: l("Įmokų bazė", "Contribution base", "База взносов"), value: base, format: "eur" },
          { label: l("Vidutiniškai per mėn.", "Average per month", "В среднем в месяц"), value: round2(total / 12), format: "eur" },
        ],
        breakdown: [
          { label: l("Pelnas", "Profit", "Прибыль"), value: num(v, "profit"), format: "eur", tone: "strong" },
          { label: l("Bazė: 90 % pelno", "Base: 90% of profit", "База: 90 % прибыли"), value: raw, format: "eur" },
          { label: l("Bazė po lubų taikymo", "Base after ceiling", "База после потолка"), value: base, format: "eur", hint: l(`Lubos ${cfg.selfEmployed.capVdu} VDU = ${cap} €`, `Ceiling ${cfg.selfEmployed.capVdu} × VDU = €${cap}`, `Потолок ${cfg.selfEmployed.capVdu} VDU = ${cap} €`) },
          { label: l("VSD 12,52 %", "VSD 12.52%", "VSD 12,52 %"), value: vsd, format: "eur" },
          ...(pension ? [{ label: l("Pensijų kaupimas 3 %", "Pension accumulation 3%", "Пенсионные накопления 3 %"), value: pension, format: "eur" } as OutputItem] : []),
          { label: l("PSD 6,98 %", "PSD 6.98%", "PSD 6,98 %"), value: psd, format: "eur" },
          { label: T.total, value: total, format: "eur", tone: "strong" },
        ],
        notes: [
          l(
            "Savarankiškai dirbantys asmenys pagal pažymą VSD ir PSD moka nuo 90 % apmokestinamojo pelno, neviršijant 43 VDU per metus. Nesant kitų draudžiamųjų pajamų, PSD gali tekti mokėti kas mėnesį nuo MMA.",
            "Self-employed persons with a certificate pay VSD and PSD on 90% of taxable profit, capped at 43 × average wage per year. Without other insured income, PSD may be due monthly on the minimum wage.",
            "Самозанятые по справке платят VSD и PSD с 90 % прибыли, не более 43 VDU в год. Без иных застрахованных доходов PSD может взиматься ежемесячно от МРОТ.",
          ),
        ],
        warnings: yearWarnings(year),
      };
    }
    const g = num(v, "gross");
    const e = cfg.employee;
    const vsd = pct(g, e.vsd);
    const psd = pct(g, e.psd);
    const pension = bool(v, "pension") ? pct(g, e.pensionAccumulation) : 0;
    const total = round2(sum(vsd, psd, pension));
    return {
      primary: { label: l("Darbuotojo VSD ir PSD per mėn.", "Employee VSD and PSD per month", "VSD и PSD работника в мес."), value: total, format: "eur" },
      secondary: [
        { label: l("VSD", "VSD", "VSD"), value: vsd, format: "eur" },
        { label: l("PSD", "PSD", "PSD"), value: psd, format: "eur" },
        { label: l("Per metus", "Per year", "В год"), value: round2(total * 12), format: "eur" },
      ],
      breakdown: [
        { label: T.gross, value: g, format: "eur", tone: "strong" },
        { label: l("Pensijų socialinis draudimas 8,72 %", "Pension insurance 8.72%", "Пенсионное страхование 8,72 %"), value: pct(g, e.pension), format: "eur", sub: true },
        { label: l("Ligos draudimas 1,99 %", "Sickness insurance 1.99%", "Страхование по болезни 1,99 %"), value: pct(g, e.sickness), format: "eur", sub: true },
        { label: l("Motinystės draudimas 1,81 %", "Maternity insurance 1.81%", "Страхование материнства 1,81 %"), value: pct(g, e.maternity), format: "eur", sub: true },
        { label: l("VSD iš viso 12,52 %", "VSD total 12.52%", "VSD всего 12,52 %"), value: vsd, format: "eur" },
        { label: l("PSD 6,98 %", "PSD 6.98%", "PSD 6,98 %"), value: psd, format: "eur" },
        ...(pension ? [{ label: l("Pensijų kaupimas 3 %", "Pension accumulation 3%", "Пенсионные накопления 3 %"), value: pension, format: "eur" } as OutputItem] : []),
        { label: T.total, value: total, format: "eur", tone: "strong" },
      ],
      notes: [
        l(
          "Darbuotojo VSD skaičiuojamas iki 60 VDU metinių lubų; PSD lubų neturi. VSD sudalinimas į pensijų, ligos ir motinystės dalis yra informacinis — „Sodra“ skaičiuoja bendrą 12,52 % tarifą.",
          "Employee VSD applies up to the annual ceiling of 60 × average wage; PSD has no ceiling. The split into pension, sickness and maternity parts is informational — Sodra applies one 12.52% rate.",
          "VSD работника — до потолка 60 VDU в год; у PSD потолка нет. Разбивка на пенсионную, больничную и материнскую части информационная — Sodra применяет общую ставку 12,52 %.",
        ),
      ],
      warnings: yearWarnings(year),
    };
  },
};

export const profitTaxDef: CalculatorDef = {
  id: "profit-tax",
  inputs: [
    { key: "profit", type: "number", label: l("Apmokestinamasis pelnas", "Taxable profit", "Налогооблагаемая прибыль"), default: 100000, min: 0, max: 1000000000, unit: "€", wide: true },
    yearInput(),
    {
      key: "regime",
      type: "select",
      label: l("Tarifas", "Rate", "Ставка"),
      default: "standard",
      options: [
        { value: "standard", label: l("Standartinis", "Standard", "Стандартная") },
        { value: "small", label: l("Lengvatinis mažoms įmonėms", "Reduced for small companies", "Льготная для малых компаний") },
        { value: "zero", label: l("0 % pirmuosius mokestinius laikotarpius", "0% for the first tax periods", "0 % в первые налоговые периоды") },
      ],
      help: l(
        "Lengvatinis tarifas taikomas, kai vidutinis darbuotojų skaičius neviršija 10 ir pajamos neviršija 300 000 € (ir laikomasi kitų įstatymo sąlygų).",
        "The reduced rate applies when the average headcount is ≤ 10 and revenue ≤ €300,000 (and other statutory conditions are met).",
        "Льготная ставка применяется при среднесписочной численности ≤ 10 и доходах ≤ 300 000 € (при соблюдении иных условий).",
      ),
    },
  ],
  compute(v): CalcResult {
    const year = num(v, "year");
    const cfg = getTaxYear(year);
    const rate = v.regime === "small" ? cfg.profitTax.small : v.regime === "zero" ? 0 : cfg.profitTax.standard;
    const profit = num(v, "profit");
    const tax = pct(profit, rate);
    return {
      primary: { label: l("Pelno mokestis", "Corporate income tax", "Налог на прибыль"), value: tax, format: "eur" },
      secondary: [
        { label: l("Grynasis pelnas", "Net profit", "Чистая прибыль"), value: round2(profit - tax), format: "eur" },
        { label: l("Taikomas tarifas", "Applied rate", "Применяемая ставка"), value: rate, format: "percent", decimals: 0 },
      ],
      breakdown: [
        { label: l("Apmokestinamasis pelnas", "Taxable profit", "Налогооблагаемая прибыль"), value: profit, format: "eur", tone: "strong" },
        { label: { lt: `Pelno mokestis ${pctLabel(rate)}`, en: `Profit tax ${pctLabel(rate)}`, ru: `Налог на прибыль ${pctLabel(rate)}` }, value: -tax, format: "eur", tone: "negative" },
        { label: l("Grynasis pelnas", "Net profit", "Чистая прибыль"), value: round2(profit - tax), format: "eur", tone: "positive" },
      ],
      notes: [
        l(
          `${year} m. standartinis tarifas ${pctLabel(cfg.profitTax.standard)}, lengvatinis — ${pctLabel(cfg.profitTax.small)}. Apmokestinamasis pelnas apskaičiuojamas pagal Pelno mokesčio įstatymą (neleidžiami atskaitymai, lengvatos, perkeliami nuostoliai) — skaičiuoklė jo neperskaičiuoja.`,
          `In ${year} the standard rate is ${pctLabel(cfg.profitTax.standard)} and the reduced rate ${pctLabel(cfg.profitTax.small)}. Taxable profit is determined under the Law on Corporate Income Tax (non-deductible items, reliefs, loss carry-forward) — the calculator does not recompute it.`,
          `В ${year} г. стандартная ставка ${pctLabel(cfg.profitTax.standard)}, льготная — ${pctLabel(cfg.profitTax.small)}. Налогооблагаемая прибыль определяется по закону (невычитаемые расходы, льготы, перенос убытков) — калькулятор её не пересчитывает.`,
        ),
      ],
      warnings: yearWarnings(year),
    };
  },
};

export const dividendsDef: CalculatorDef = {
  id: "dividends",
  inputs: [
    { key: "profit", type: "number", label: l("Pelnas prieš pelno mokestį", "Profit before profit tax", "Прибыль до налога"), default: 50000, min: 0, max: 1000000000, unit: "€", wide: true },
    yearInput(),
    {
      key: "regime",
      type: "select",
      label: l("Pelno mokesčio tarifas", "Profit tax rate", "Ставка налога на прибыль"),
      default: "standard",
      segmented: true,
      options: [
        { value: "standard", label: l("Standartinis", "Standard", "Стандартная") },
        { value: "small", label: l("Lengvatinis", "Reduced", "Льготная") },
      ],
    },
    { key: "payout", type: "number", label: l("Išmokama dividendams", "Paid out as dividends", "Выплачивается дивидендами"), default: 100, min: 0, max: 100, unit: "%" },
  ],
  compute(v): CalcResult {
    const year = num(v, "year");
    const cfg = getTaxYear(year);
    const rate = v.regime === "small" ? cfg.profitTax.small : cfg.profitTax.standard;
    const profit = num(v, "profit");
    const cit = pct(profit, rate);
    const net = round2(profit - cit);
    const div = round2(D(net).mul(num(v, "payout")).div(100));
    const gpm = pct(div, cfg.gpm.dividends);
    const toHands = round2(div - gpm);
    const totalTax = round2(cit + gpm);
    return {
      primary: { label: l("Dividendai „į rankas“", "Net dividends", "Дивиденды на руки"), value: toHands, format: "eur" },
      secondary: [
        { label: l("Mokesčiai iš viso", "Total taxes", "Всего налогов"), value: totalTax, format: "eur" },
        { label: l("Bendra mokesčių našta", "Combined tax burden", "Общая налоговая нагрузка"), value: profit > 0 ? totalTax / profit : 0, format: "percent", decimals: 2 },
      ],
      breakdown: [
        { label: l("Pelnas prieš mokesčius", "Profit before tax", "Прибыль до налогов"), value: profit, format: "eur", tone: "strong" },
        { label: { lt: `Pelno mokestis ${pctLabel(rate)}`, en: `Profit tax ${pctLabel(rate)}`, ru: `Налог на прибыль ${pctLabel(rate)}` }, value: -cit, format: "eur", tone: "negative" },
        { label: l("Grynasis pelnas", "Net profit", "Чистая прибыль"), value: net, format: "eur" },
        { label: l("Paskirstomi dividendai", "Dividends declared", "Объявленные дивиденды"), value: div, format: "eur" },
        { label: l("GPM nuo dividendų 15 %", "Income tax on dividends 15%", "Налог на дивиденды 15 %"), value: -gpm, format: "eur", tone: "negative" },
        { label: l("Dividendai „į rankas“", "Net dividends", "Дивиденды на руки"), value: toHands, format: "eur", tone: "positive" },
        { label: l("Lieka įmonėje", "Retained in company", "Остаётся в компании"), value: round2(net - div), format: "eur", tone: "muted" },
      ],
      chart: {
        type: "donut",
        data: [
          { label: l("Akcininkui", "To shareholder", "Акционеру"), value: toHands },
          { label: l("Pelno mokestis", "Profit tax", "Налог на прибыль"), value: cit },
          { label: l("GPM", "Income tax", "Налог"), value: gpm },
          { label: l("Lieka įmonėje", "Retained", "В компании"), value: round2(net - div) },
        ],
      },
      notes: [
        l(
          "Dividendams taikomas fiksuotas 15 % GPM tarifas; jie nesumuojami su darbo pajamomis progresiniams tarifams. Dividendams PSD gali būti taikomas atskirai (priklauso nuo asmens draudimo statuso) — čia neskaičiuojama.",
          "Dividends are subject to a flat 15% income tax and are not added to employment income for progressive rates. PSD may apply separately depending on the person's insurance status — not included here.",
          "Дивиденды облагаются фиксированным налогом 15 % и не суммируются с трудовыми доходами. PSD может применяться отдельно в зависимости от статуса — здесь не учитывается.",
        ),
      ],
      warnings: yearWarnings(year),
    };
  },
};

export const propertyTaxDef: CalculatorDef = {
  id: "property-tax",
  inputs: [
    { key: "value", type: "number", label: l("Visų jums priklausančių apmokestinamų NT objektų vertė", "Total value of your taxable real estate", "Общая стоимость облагаемой недвижимости"), default: 300000, min: 0, max: 1000000000, unit: "€", wide: true },
    { key: "mainHome", type: "toggle", label: l("Tarp jų yra pagrindinis gyvenamasis būstas", "Includes your main home", "Включает основное жильё"), default: true },
    {
      key: "exemption",
      type: "number",
      label: l("Savivaldybės nustatyta neapmokestinamoji suma pagrindiniam būstui", "Municipal tax-free amount for main home", "Необлагаемая сумма для основного жилья"),
      default: 450000,
      min: 450000,
      max: 100000000,
      unit: "€",
      visibleIf: (v) => Boolean(v.mainHome),
    },
  ],
  compute(v): CalcResult {
    const cfg = getTaxYear(2026);
    const brackets = cfg.realEstateIndividuals!;
    const value = num(v, "value");
    const exempt = bool(v, "mainHome") ? Math.min(value, num(v, "exemption")) : 0;
    const taxable = round2(Math.max(0, value - exempt));
    const { total, parts } = progressive(taxable, brackets);
    return {
      primary: { label: l("Metinis NT mokestis (2026 m.)", "Annual property tax (2026)", "Годовой налог на недвижимость (2026)"), value: total, format: "eur" },
      secondary: [
        { label: l("Apmokestinamoji vertė", "Taxable value", "Облагаемая стоимость"), value: taxable, format: "eur" },
        { label: l("Efektyvus tarifas", "Effective rate", "Эффективная ставка"), value: value > 0 ? total / value : 0, format: "percent", decimals: 3 },
      ],
      breakdown: [
        { label: l("Bendra vertė", "Total value", "Общая стоимость"), value, format: "eur", tone: "strong" },
        { label: l("Pagrindinio būsto lengvata", "Main home exemption", "Льгота основного жилья"), value: -exempt, format: "eur", tone: "muted" },
        { label: l("Apmokestinamoji vertė", "Taxable value", "Облагаемая стоимость"), value: taxable, format: "eur" },
        ...parts.map(
          (p) =>
            ({
              label: {
                lt: `${pctLabel(p.rate)} nuo ${p.base.toLocaleString("lt-LT")} €`,
                en: `${pctLabel(p.rate)} on €${p.base.toLocaleString("en-GB")}`,
                ru: `${pctLabel(p.rate)} с ${p.base.toLocaleString("ru-RU")} €`,
              },
              value: p.tax,
              format: "eur",
              sub: true,
            }) as OutputItem,
        ),
        { label: l("NT mokestis", "Property tax", "Налог"), value: total, format: "eur", tone: "strong" },
      ],
      notes: [
        l(
          "2026 m. gyventojams taikomi progresiniai tarifai: iki 50 000 € — 0 %, 50–200 tūkst. € — 0,2 %, 200–400 tūkst. € — 0,4 %, 400–600 tūkst. € — 0,6 %, 600 tūkst.–1 mln. € — 0,8 %, virš 1 mln. € — 1 %. Vertė — Registrų centro nustatyta mokestinė vertė.",
          "2026 progressive rates for individuals: up to €50,000 — 0%, €50–200k — 0.2%, €200–400k — 0.4%, €400–600k — 0.6%, €600k–1M — 0.8%, over €1M — 1%. Value is the taxable value set by the Centre of Registers.",
          "Ставки 2026 г. для физлиц: до 50 000 € — 0 %, 50–200 тыс. — 0,2 %, 200–400 тыс. — 0,4 %, 400–600 тыс. — 0,6 %, 600 тыс.–1 млн — 0,8 %, свыше 1 млн — 1 %. Стоимость — налоговая стоимость Центра регистров.",
        ),
      ],
      warnings: [
        l(
          "Pagrindinio būsto lengvata modeliuojama kaip iš vertės atimama suma; konkrečią tvarką ir dydį nustato savivaldybė. Rezultatas — įvertinimas.",
          "The main-home exemption is modelled as a deduction from value; the municipality sets the exact rules and amount. The result is an estimate.",
          "Льгота для основного жилья смоделирована как вычет из стоимости; точный порядок устанавливает самоуправление. Результат — оценка.",
        ),
      ],
    };
  },
};
