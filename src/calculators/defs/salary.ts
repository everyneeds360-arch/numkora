import { getTaxYear } from "@/config/tax";
import { grossToNet, netToGross, employerRate, type SalaryOptions, type SalaryResult } from "@/lib/calculations/salary";
import { D, pct, round2 } from "@/lib/money";
import type { CalculatorDef, CalcResult, InputDef, OutputItem, Values } from "../types";
import { bool, num, str } from "../types";
import { T, l, npdInput, yearInput, yearWarnings } from "./common";

const employerInputs: InputDef[] = [
  {
    key: "contract",
    type: "select",
    label: l("Darbo sutarties rūšis", "Employment contract", "Вид трудового договора"),
    default: "indefinite",
    options: [
      { value: "indefinite", label: l("Neterminuota", "Open-ended", "Бессрочный") },
      { value: "fixedTerm", label: l("Terminuota", "Fixed-term", "Срочный") },
    ],
    segmented: true,
  },
  {
    key: "accidentGroup",
    type: "select",
    label: l("Nelaimingų atsitikimų draudimo grupė", "Accident insurance group", "Группа страхования от несчастных случаев"),
    default: "I",
    options: [
      { value: "I", label: l("I grupė (0,14 %)", "Group I (0.14%)", "Группа I (0,14 %)") },
      { value: "II", label: l("II grupė (0,49 %)", "Group II (0.49%)", "Группа II (0,49 %)") },
      { value: "III", label: l("III grupė (0,70 %)", "Group III (0.70%)", "Группа III (0,70 %)") },
      { value: "IV", label: l("IV grupė (1,40 %)", "Group IV (1.40%)", "Группа IV (1,40 %)") },
    ],
  },
  {
    key: "budgetary",
    type: "toggle",
    label: l("Biudžetinė įstaiga", "Budgetary institution", "Бюджетное учреждение"),
    default: false,
    help: l(
      "Biudžetinės įstaigos nemoka Garantinio ir Ilgalaikio darbo išmokų fondų įmokų.",
      "Budgetary institutions do not pay Guarantee Fund and Long-term Employment Benefit Fund contributions.",
      "Бюджетные учреждения не платят взносы в Гарантийный фонд и Фонд долгосрочных выплат.",
    ),
  },
];

export function salaryOptions(v: Values): SalaryOptions {
  return {
    year: num(v, "year"),
    npdMode: str(v, "npdMode") as SalaryOptions["npdMode"],
    pensionAccumulation: bool(v, "pension"),
    contract: (str(v, "contract") || "indefinite") as SalaryOptions["contract"],
    accidentGroup: (str(v, "accidentGroup") || "I") as SalaryOptions["accidentGroup"],
    budgetary: bool(v, "budgetary"),
  };
}

export function salaryBreakdown(r: SalaryResult, year: number): OutputItem[] {
  const cfg = getTaxYear(year);
  const e = cfg.employee;
  return [
    { label: T.gross, value: r.gross, format: "eur", tone: "strong" },
    { label: T.npd, value: r.npd, format: "eur", tone: "muted", hint: l("Mažina tik GPM bazę", "Reduces only the income tax base", "Уменьшает только базу налога") },
    { label: T.taxable, value: r.taxable, format: "eur", tone: "muted" },
    { label: l("GPM (20 %)", "Income tax (20%)", "Подоходный налог (20 %)"), value: -r.gpm, format: "eur", tone: "negative" },
    { label: l("VSD (12,52 %)", "Social insurance VSD (12.52%)", "VSD (12,52 %)"), value: -r.vsd, format: "eur", tone: "negative" },
    { label: l("pensijų draudimas 8,72 %", "pension insurance 8.72%", "пенсионное 8,72 %"), value: -pct(r.gross, e.pension), format: "eur", tone: "muted", sub: true },
    { label: l("ligos draudimas 1,99 %", "sickness insurance 1.99%", "по болезни 1,99 %"), value: -pct(r.gross, e.sickness), format: "eur", tone: "muted", sub: true },
    { label: l("motinystės draudimas 1,81 %", "maternity insurance 1.81%", "материнство 1,81 %"), value: -pct(r.gross, e.maternity), format: "eur", tone: "muted", sub: true },
    { label: l("PSD (6,98 %)", "Health insurance PSD (6.98%)", "PSD (6,98 %)"), value: -r.psd, format: "eur", tone: "negative" },
    ...(r.pension > 0
      ? [{ label: l("Pensijų kaupimas (3 %)", "Pension accumulation (3%)", "Пенсионные накопления (3 %)"), value: -r.pension, format: "eur", tone: "negative" } as OutputItem]
      : []),
    { label: T.net, value: r.net, format: "eur", tone: "positive" },
  ];
}

export function employerBreakdown(r: SalaryResult): OutputItem[] {
  return [
    { label: l("Nedarbo draudimas", "Unemployment insurance", "Страхование от безработицы"), value: r.employer.unemployment, format: "eur" },
    { label: l("Nelaimingų atsitikimų draudimas", "Accident insurance", "Страхование от несчастных случаев"), value: r.employer.accident, format: "eur" },
    { label: l("Garantinis fondas (0,16 %)", "Guarantee Fund (0.16%)", "Гарантийный фонд (0,16 %)"), value: r.employer.guaranteeFund, format: "eur" },
    { label: l("Ilgalaikio darbo išmokų fondas (0,16 %)", "Long-term Employment Benefit Fund (0.16%)", "Фонд долгосрочных выплат (0,16 %)"), value: r.employer.longTermFund, format: "eur" },
    { label: l("Darbdavio įmokos iš viso", "Employer contributions total", "Взносы работодателя всего"), value: r.employer.total, format: "eur", tone: "strong" },
    { label: l("Darbo vietos kaina", "Total employer cost", "Полная стоимость для работодателя"), value: r.totalCost, format: "eur", tone: "strong" },
  ];
}

function salaryNotes(r: SalaryResult, year: number) {
  const notes = [
    l(
      "VSD ir PSD skaičiuojami nuo viso atlyginimo „ant popieriaus“; NPD mažina tik GPM. Darbdavio įmokos neišskaičiuojamos iš darbuotojo atlyginimo.",
      "VSD and PSD are calculated on the full gross salary; NPD reduces only income tax. Employer contributions are not deducted from the employee's pay.",
      "VSD и PSD считаются от всей зарплаты брутто; НПД уменьшает только налог. Взносы работодателя не вычитаются из зарплаты работника.",
    ),
  ];
  const warnings = [...yearWarnings(year)];
  if (r.vsdCapReached) {
    const cfg = getTaxYear(year);
    warnings.push(
      l(
        `Metinės pajamos viršija VSD lubas (${cfg.employee.vsdCapVdu} VDU). Pasiekus lubas, VSD nebeskaičiuojamas likusiais metų mėnesiais.`,
        `Annual pay exceeds the VSD ceiling (${cfg.employee.vsdCapVdu} × average wage). Once reached, VSD is no longer charged for the rest of the year.`,
        `Годовой доход превышает потолок VSD (${cfg.employee.vsdCapVdu} VDU). После его достижения VSD до конца года не взимается.`,
      ),
    );
  }
  return { notes, warnings };
}

export const salaryDef: CalculatorDef = {
  id: "salary",
  inputs: [
    {
      key: "mode",
      type: "select",
      label: l("Skaičiuoti iš", "Calculate from", "Рассчитать от"),
      default: "gross",
      segmented: true,
      wide: true,
      options: [
        { value: "gross", label: l("„Ant popieriaus“", "Gross", "Брутто") },
        { value: "net", label: l("„Į rankas“", "Net", "Нетто") },
      ],
    },
    { key: "gross", type: "number", label: l("Atlyginimas „ant popieriaus“ per mėn.", "Monthly gross salary", "Зарплата брутто в месяц"), default: 2000, min: 0, max: 1000000, unit: "€", visibleIf: (v) => v.mode === "gross" },
    { key: "net", type: "number", label: l("Atlyginimas „į rankas“ per mėn.", "Monthly net salary", "Зарплата нетто в месяц"), default: 1500, min: 0, max: 500000, unit: "€", visibleIf: (v) => v.mode === "net" },
    yearInput(),
    npdInput(),
    {
      key: "pension",
      type: "toggle",
      label: l("Kaupiu pensijai (papildomi 3 %)", "I accumulate for pension (extra 3%)", "Пенсионные накопления (доп. 3 %)"),
      default: false,
    },
    ...employerInputs,
  ],
  compute(v): CalcResult {
    const year = num(v, "year");
    const opts = salaryOptions(v);
    const r = v.mode === "net" ? netToGross(num(v, "net"), opts) : grossToNet(num(v, "gross"), opts);
    const { notes, warnings } = salaryNotes(r, year);
    const fromNet = v.mode === "net";
    return {
      primary: fromNet
        ? { label: T.gross, value: r.gross, format: "eur" }
        : { label: T.net, value: r.net, format: "eur" },
      secondary: [
        fromNet ? { label: T.net, value: r.net, format: "eur" } : { label: l("Mokesčiai darbuotojui", "Employee taxes", "Налоги работника"), value: r.employeeTotal, format: "eur" },
        { label: l("Darbo vietos kaina", "Employer cost", "Стоимость для работодателя"), value: r.totalCost, format: "eur" },
        { label: l("Metinis atlyginimas „į rankas“", "Annual net salary", "Годовая зарплата нетто"), value: round2(r.net * 12), format: "eur" },
      ],
      breakdown: [...salaryBreakdown(r, year), ...employerBreakdown(r)],
      chart: {
        type: "donut",
        data: [
          { label: T.net, value: r.net },
          { label: l("GPM", "Income tax", "Налог"), value: r.gpm },
          { label: l("VSD", "VSD", "VSD"), value: r.vsd },
          { label: l("PSD", "PSD", "PSD"), value: r.psd },
          ...(r.pension ? [{ label: l("Pensijų kaupimas", "Pension", "Пенсия"), value: r.pension }] : []),
          { label: l("Darbdavio įmokos", "Employer contributions", "Взносы работодателя"), value: r.employer.total },
        ],
      },
      notes,
      warnings,
    };
  },
};

export const employerCostDef: CalculatorDef = {
  id: "employer-cost",
  inputs: [
    {
      key: "mode",
      type: "select",
      label: l("Žinau", "I know the", "Известно"),
      default: "gross",
      segmented: true,
      wide: true,
      options: [
        { value: "gross", label: l("Atlyginimą „ant popieriaus“", "Gross salary", "Зарплату брутто") },
        { value: "budget", label: l("Darbo vietos biudžetą", "Total budget", "Бюджет работодателя") },
      ],
    },
    { key: "gross", type: "number", label: l("Atlyginimas „ant popieriaus“ per mėn.", "Monthly gross salary", "Зарплата брутто в месяц"), default: 2000, min: 0, max: 1000000, unit: "€", visibleIf: (v) => v.mode === "gross" },
    { key: "budget", type: "number", label: l("Visa darbo vietos kaina per mėn.", "Total monthly employer budget", "Полный бюджет в месяц"), default: 2500, min: 0, max: 1000000, unit: "€", visibleIf: (v) => v.mode === "budget" },
    { key: "employees", type: "number", label: l("Darbuotojų skaičius", "Number of employees", "Количество работников"), default: 1, min: 1, max: 10000, integer: true },
    yearInput(),
    npdInput(),
    { key: "pension", type: "toggle", label: l("Darbuotojas kaupia pensijai (3 %)", "Employee accumulates for pension (3%)", "Работник копит на пенсию (3 %)"), default: false },
    ...employerInputs,
  ],
  compute(v): CalcResult {
    const year = num(v, "year");
    const opts = salaryOptions(v);
    const cfg = getTaxYear(year);
    let gross = num(v, "gross");
    if (v.mode === "budget") {
      const rate = employerRate(cfg, opts).total;
      // Largest gross (in cents) whose total cost does not exceed the budget.
      gross = round2(D(num(v, "budget")).div(D(1).add(rate)).toDecimalPlaces(2, 1));
      while (grossToNet(gross, opts).totalCost > num(v, "budget") && gross > 0) gross = round2(gross - 0.01);
    }
    const r = grossToNet(gross, opts);
    const n = num(v, "employees");
    return {
      primary: v.mode === "budget" ? { label: T.gross, value: r.gross, format: "eur" } : { label: l("Darbo vietos kaina per mėn.", "Monthly employer cost", "Стоимость в месяц"), value: r.totalCost, format: "eur" },
      secondary: [
        { label: T.net, value: r.net, format: "eur" },
        { label: l("Darbo vietos kaina per metus", "Annual employer cost", "Стоимость в год"), value: round2(r.totalCost * 12), format: "eur" },
        ...(n > 1 ? [{ label: l(`Visų ${n} darbuotojų kaina per mėn.`, `Cost of all ${n} employees / month`, `Стоимость ${n} работников в мес.`), value: round2(r.totalCost * n), format: "eur" } as OutputItem] : []),
        { label: l("Darbdavio įmokų tarifas", "Employer contribution rate", "Ставка взносов работодателя"), value: r.employer.rate, format: "percent", decimals: 2 },
      ],
      breakdown: [...employerBreakdown(r), ...salaryBreakdown(r, year)],
      chart: {
        type: "donut",
        data: [
          { label: T.net, value: r.net },
          { label: l("Darbuotojo mokesčiai", "Employee taxes", "Налоги работника"), value: r.employeeTotal },
          { label: l("Darbdavio įmokos", "Employer contributions", "Взносы работодателя"), value: r.employer.total },
        ],
      },
      notes: salaryNotes(r, year).notes,
      warnings: salaryNotes(r, year).warnings,
    };
  },
};

export const hourlyDef: CalculatorDef = {
  id: "hourly",
  inputs: [
    {
      key: "mode",
      type: "select",
      label: l("Žinomas atlygis", "Known pay", "Известная оплата"),
      default: "hourly",
      segmented: true,
      wide: true,
      options: [
        { value: "hourly", label: l("Valandinis", "Hourly", "Почасовая") },
        { value: "monthly", label: l("Mėnesio", "Monthly", "Месячная") },
        { value: "annual", label: l("Metinis", "Annual", "Годовая") },
      ],
    },
    { key: "hourly", type: "number", label: l("Valandinis įkainis „ant popieriaus“", "Gross hourly rate", "Почасовая ставка брутто"), default: 12, min: 0, max: 10000, unit: "€", visibleIf: (v) => v.mode === "hourly" },
    { key: "monthly", type: "number", label: l("Mėnesio atlyginimas „ant popieriaus“", "Gross monthly salary", "Месячная зарплата брутто"), default: 2000, min: 0, max: 1000000, unit: "€", visibleIf: (v) => v.mode === "monthly" },
    { key: "annual", type: "number", label: l("Metinis atlyginimas „ant popieriaus“", "Gross annual salary", "Годовая зарплата брутто"), default: 24000, min: 0, max: 12000000, unit: "€", visibleIf: (v) => v.mode === "annual" },
    {
      key: "hoursPerWeek",
      type: "number",
      label: l("Darbo valandos per savaitę", "Working hours per week", "Рабочих часов в неделю"),
      default: 40,
      min: 1,
      max: 60,
      unit: "val.",
      help: l("Mėnesio valandos = valandos per savaitę × 52 / 12.", "Monthly hours = weekly hours × 52 / 12.", "Часы в месяц = часы в неделю × 52 / 12."),
    },
    yearInput(),
    npdInput(),
  ],
  compute(v): CalcResult {
    const hoursMonth = D(num(v, "hoursPerWeek")).mul(52).div(12);
    let monthly: number;
    if (v.mode === "hourly") monthly = round2(hoursMonth.mul(num(v, "hourly")));
    else if (v.mode === "annual") monthly = round2(num(v, "annual") / 12);
    else monthly = num(v, "monthly");
    const hourly = round2(D(monthly).div(hoursMonth));
    const r = grossToNet(monthly, { year: num(v, "year"), npdMode: str(v, "npdMode") as SalaryOptions["npdMode"] });
    const netHourly = round2(D(r.net).div(hoursMonth));
    return {
      primary: { label: l("Atlyginimas „į rankas“ per mėn.", "Net monthly pay", "Нетто в месяц"), value: r.net, format: "eur" },
      secondary: [
        { label: l("Valandinis „ant popieriaus“", "Gross hourly", "Брутто в час"), value: hourly, format: "eur" },
        { label: l("Valandinis „į rankas“", "Net hourly", "Нетто в час"), value: netHourly, format: "eur" },
        { label: l("Metinis „į rankas“", "Net annual", "Нетто в год"), value: round2(r.net * 12), format: "eur" },
      ],
      breakdown: [
        { label: l("Vidutiniškai valandų per mėn.", "Average hours per month", "Средне часов в месяц"), value: round2(hoursMonth), format: "number", decimals: 2 },
        { label: l("Valandinis „ant popieriaus“", "Gross hourly", "Брутто в час"), value: hourly, format: "eur" },
        { label: l("Mėnesio „ant popieriaus“", "Gross monthly", "Брутто в месяц"), value: r.gross, format: "eur" },
        { label: l("Metinis „ant popieriaus“", "Gross annual", "Брутто в год"), value: round2(r.gross * 12), format: "eur" },
        { label: l("Mokesčiai per mėn.", "Taxes per month", "Налоги в месяц"), value: -r.employeeTotal, format: "eur", tone: "negative" },
        { label: l("Mėnesio „į rankas“", "Net monthly", "Нетто в месяц"), value: r.net, format: "eur", tone: "positive" },
        { label: l("Metinis „į rankas“", "Net annual", "Нетто в год"), value: round2(r.net * 12), format: "eur", tone: "positive" },
      ],
      notes: [
        l(
          "Darbuotojo mokesčiai skaičiuojami kaip atlyginimo skaičiuoklėje (GPM, VSD, PSD, NPD). Faktinis darbo valandų skaičius kiekvieną mėnesį skiriasi.",
          "Employee taxes are calculated as in the salary calculator (GPM, VSD, PSD, NPD). Actual working hours differ every month.",
          "Налоги работника считаются как в калькуляторе зарплаты (GPM, VSD, PSD, НПД). Фактическое число часов каждый месяц разное.",
        ),
      ],
      warnings: yearWarnings(num(v, "year")),
    };
  },
};

export const overtimeDef: CalculatorDef = {
  id: "overtime",
  inputs: [
    { key: "rate", type: "number", label: l("Valandinis įkainis „ant popieriaus“", "Gross hourly rate", "Почасовая ставка брутто"), default: 12, min: 0, max: 10000, unit: "€", wide: true },
    { key: "overtime", type: "number", label: l("Viršvalandžiai (val.)", "Overtime hours", "Сверхурочные (ч)"), default: 8, min: 0, max: 744, unit: "val." },
    { key: "night", type: "number", label: l("Naktinis darbas (val.)", "Night work hours", "Ночная работа (ч)"), default: 0, min: 0, max: 744, unit: "val." },
    { key: "restDay", type: "number", label: l("Darbas poilsio dieną, nenumatytą grafike (val.)", "Work on an unscheduled rest day (h)", "Работа в незапланированный выходной (ч)"), default: 0, min: 0, max: 744, unit: "val." },
    { key: "holiday", type: "number", label: l("Darbas švenčių dieną (val.)", "Work on a public holiday (h)", "Работа в праздник (ч)"), default: 0, min: 0, max: 744, unit: "val." },
    { key: "overtimeMult", type: "number", label: l("Viršvalandžių koeficientas", "Overtime multiplier", "Коэффициент сверхурочных"), default: 1.5, min: 1, max: 5, step: 0.1, unit: "×" },
    { key: "nightMult", type: "number", label: l("Naktinio darbo koeficientas", "Night work multiplier", "Коэффициент ночной работы"), default: 1.5, min: 1, max: 5, step: 0.1, unit: "×" },
    { key: "restMult", type: "number", label: l("Poilsio / švenčių dienų koeficientas", "Rest day / holiday multiplier", "Коэффициент выходных / праздников"), default: 2, min: 1, max: 5, step: 0.1, unit: "×" },
  ],
  compute(v): CalcResult {
    const rate = num(v, "rate");
    const rows = [
      { label: l("Viršvalandžiai", "Overtime", "Сверхурочные"), h: num(v, "overtime"), m: num(v, "overtimeMult") },
      { label: l("Naktinis darbas", "Night work", "Ночная работа"), h: num(v, "night"), m: num(v, "nightMult") },
      { label: l("Poilsio diena", "Rest day", "Выходной"), h: num(v, "restDay"), m: num(v, "restMult") },
      { label: l("Švenčių diena", "Public holiday", "Праздник"), h: num(v, "holiday"), m: num(v, "restMult") },
    ];
    const items = rows.map((r) => ({ ...r, pay: round2(D(rate).mul(r.h).mul(r.m)), extra: round2(D(rate).mul(r.h).mul(r.m - 1)) }));
    const total = round2(items.reduce((s, i) => s + i.pay, 0));
    const extra = round2(items.reduce((s, i) => s + i.extra, 0));
    const hours = items.reduce((s, i) => s + i.h, 0);
    return {
      primary: { label: l("Apmokėjimas už nurodytas valandas", "Pay for these hours", "Оплата за указанные часы"), value: total, format: "eur" },
      secondary: [
        { label: l("Iš jo priedas (virš įprasto įkainio)", "Of which premium", "Из них надбавка"), value: extra, format: "eur" },
        { label: l("Valandų iš viso", "Total hours", "Всего часов"), value: hours, format: "number", decimals: 2 },
      ],
      breakdown: items.flatMap((i) =>
        i.h > 0 ? [{ label: { lt: `${i.label.lt} (${i.h} val. × ${i.m})`, en: `${i.label.en} (${i.h} h × ${i.m})`, ru: `${i.label.ru} (${i.h} ч × ${i.m})` }, value: i.pay, format: "eur" } as OutputItem] : [],
      ),
      notes: [
        l(
          "Numatytieji koeficientai atitinka Darbo kodekso 144 str. minimalius dydžius (viršvalandžiai ir naktinis darbas — ne mažiau kaip 1,5 karto, poilsio ir švenčių dienos — ne mažiau kaip 2 kartus). Darbo ar kolektyvinė sutartis gali numatyti daugiau. Suma pateikiama „ant popieriaus“, prieš mokesčius.",
          "Default multipliers follow the minimums of Labour Code art. 144 (overtime and night work at least 1.5×, rest days and holidays at least 2×). Contracts may provide more. Amounts are gross, before taxes.",
          "Коэффициенты по умолчанию — минимумы ст. 144 Трудового кодекса (сверхурочные и ночь — не менее 1,5, выходные и праздники — не менее 2). Договор может предусматривать больше. Суммы брутто, до налогов.",
        ),
      ],
      warnings: [
        l(
          "Jei viršvalandžiai dirbami naktį ar poilsio dieną, koeficientai nesumuojami automatiškai — įveskite valandas tik vienoje eilutėje ir patikrinkite, kokį dydį taiko jūsų darbdavys.",
          "If overtime falls at night or on a rest day, multipliers are not combined automatically — enter the hours in one row only and check the rate your employer applies.",
          "Если сверхурочные приходятся на ночь или выходной, коэффициенты не суммируются — укажите часы в одной строке и уточните ставку у работодателя.",
        ),
      ],
    };
  },
};

export const vacationDef: CalculatorDef = {
  id: "vacation",
  inputs: [
    {
      key: "earnings3m",
      type: "number",
      label: l("Darbo užmokestis per paskutinius 3 mėn.", "Earnings in the last 3 months", "Заработок за последние 3 мес."),
      default: 6000,
      min: 0,
      max: 3000000,
      unit: "€",
      help: l("Bendra suma „ant popieriaus“, įskaitant priedus ir premijas, įeinančias į vidutinį DU.", "Total gross, including bonuses that count towards average pay.", "Общая сумма брутто, включая премии, входящие в средний заработок."),
    },
    { key: "workedDays3m", type: "number", label: l("Faktiškai dirbtos darbo dienos per 3 mėn.", "Days actually worked in 3 months", "Фактически отработанные дни за 3 мес."), default: 63, min: 1, max: 92, integer: true, unit: "d." },
    { key: "vacationDays", type: "number", label: l("Atostogų darbo dienų skaičius", "Working days of leave", "Рабочих дней отпуска"), default: 10, min: 1, max: 60, integer: true, unit: "d." },
    yearInput(),
    npdInput(),
  ],
  compute(v): CalcResult {
    const daily = round2(D(num(v, "earnings3m")).div(num(v, "workedDays3m")));
    const gross = round2(D(daily).mul(num(v, "vacationDays")));
    const r = grossToNet(gross, { year: num(v, "year"), npdMode: str(v, "npdMode") as SalaryOptions["npdMode"] });
    return {
      primary: { label: l("Atostoginiai „ant popieriaus“", "Gross holiday pay", "Отпускные брутто"), value: gross, format: "eur" },
      secondary: [
        { label: l("Vidutinis dienos užmokestis", "Average daily pay", "Средний дневной заработок"), value: daily, format: "eur" },
        { label: l("Apytiksliai „į rankas“", "Approx. net", "Примерно нетто"), value: r.net, format: "eur" },
      ],
      breakdown: [
        { label: l("Vidutinis dienos užmokestis", "Average daily pay", "Средний дневной заработок"), value: daily, format: "eur" },
        { label: l("Atostoginiai „ant popieriaus“", "Gross holiday pay", "Отпускные брутто"), value: gross, format: "eur", tone: "strong" },
        { label: T.gpm, value: -r.gpm, format: "eur", tone: "negative" },
        { label: T.vsd, value: -r.vsd, format: "eur", tone: "negative" },
        { label: T.psd, value: -r.psd, format: "eur", tone: "negative" },
        { label: l("Apytiksliai „į rankas“", "Approx. net", "Примерно нетто"), value: r.net, format: "eur", tone: "positive" },
      ],
      notes: [
        l(
          "Vidutinis dienos užmokestis = 3 mėnesių darbo užmokestis / faktiškai dirbtų dienų skaičius. Kai atostoginiai išmokami kartu su mėnesio atlyginimu, mokesčiai (ir NPD) skaičiuojami nuo bendros mėnesio sumos, todėl „į rankas“ suma yra apytikslė.",
          "Average daily pay = 3-month earnings / days actually worked. When holiday pay is paid together with the monthly salary, taxes (and NPD) apply to the combined monthly amount, so the net figure is approximate.",
          "Средний дневной заработок = заработок за 3 месяца / фактически отработанные дни. Если отпускные выплачиваются вместе с зарплатой, налоги (и НПД) считаются от общей суммы, поэтому нетто приблизительное.",
        ),
      ],
      warnings: yearWarnings(num(v, "year")),
    };
  },
};

export const sickLeaveDef: CalculatorDef = {
  id: "sick-leave",
  inputs: [
    {
      key: "avgMonthly",
      type: "number",
      label: l("Vidutinis mėnesio darbo užmokestis", "Average monthly earnings", "Средний месячный заработок"),
      default: 2000,
      min: 0,
      max: 100000,
      unit: "€",
      help: l("Supaprastintai naudojamas ir darbdavio mokamoms dienoms, ir „Sodros“ kompensuojamajam uždarbiui.", "Used for both employer-paid days and Sodra compensated earnings (simplified).", "Используется и для дней работодателя, и для компенсируемого заработка Sodra (упрощённо)."),
    },
    { key: "days", type: "number", label: l("Nedarbingumo kalendorinės dienos", "Calendar days of sick leave", "Календарные дни нетрудоспособности"), default: 7, min: 1, max: 365, integer: true, unit: "d." },
    { key: "employerDays", type: "number", label: l("Iš jų darbo dienos per pirmas 2 dienas", "Of which scheduled workdays in the first 2 days", "Из них рабочие дни в первые 2 дня"), default: 2, min: 0, max: 2, integer: true, unit: "d." },
    { key: "workdaysMonth", type: "number", label: l("Darbo dienų per mėnesį (vidutiniškai)", "Working days per month (average)", "Рабочих дней в месяц (в среднем)"), default: 21, min: 15, max: 23, integer: true, unit: "d." },
    { key: "employerRate", type: "number", label: l("Darbdavio mokamas procentas", "Employer pays (%)", "Работодатель платит (%)"), default: 62.06, min: 62.06, max: 100, step: 0.01, unit: "%" },
  ],
  compute(v): CalcResult {
    const avg = num(v, "avgMonthly");
    const avgDaily = D(avg).div(num(v, "workdaysMonth"));
    const employerPart = round2(avgDaily.mul(num(v, "employerDays")).mul(num(v, "employerRate")).div(100));
    const sodraDays = Math.max(0, num(v, "days") - 2);
    // Sodra pays per calendar day: compensated earnings × 62.06 % / calendar days in month (≈ 30.4).
    const sodraDaily = D(avg).mul(0.6206).mul(12).div(365);
    const sodra = round2(sodraDaily.mul(sodraDays));
    const sodraGpm = round2(sodra * 0.15);
    return {
      primary: { label: l("Ligos išmokos iš viso (prieš mokesčius)", "Total sick pay (before tax)", "Всего больничных (до налогов)"), value: round2(employerPart + sodra), format: "eur" },
      secondary: [
        { label: l("Moka darbdavys (1–2 d.)", "Paid by employer (days 1–2)", "Платит работодатель (1–2 дн.)"), value: employerPart, format: "eur" },
        { label: l("Moka „Sodra“ (nuo 3 d.)", "Paid by Sodra (from day 3)", "Платит Sodra (с 3 дня)"), value: sodra, format: "eur" },
      ],
      breakdown: [
        { label: l("Darbdavio mokamos dienos", "Employer-paid days", "Дни за счёт работодателя"), value: num(v, "employerDays"), format: "int" },
        { label: l("Darbdavio išmoka", "Employer benefit", "Выплата работодателя"), value: employerPart, format: "eur" },
        { label: l("„Sodros“ mokamos kalendorinės dienos", "Sodra-paid calendar days", "Календарные дни Sodra"), value: sodraDays, format: "int" },
        { label: l("„Sodros“ išmoka (62,06 %)", "Sodra benefit (62.06%)", "Пособие Sodra (62,06 %)"), value: sodra, format: "eur" },
        { label: l("GPM nuo „Sodros“ išmokos (15 %)", "Income tax on Sodra benefit (15%)", "Налог с пособия Sodra (15 %)"), value: -sodraGpm, format: "eur", tone: "negative" },
      ],
      notes: [
        l(
          "Darbdavys moka už pirmas 2 nedarbingumo dienas, sutampančias su darbo grafiku, — ne mažiau kaip 62,06 % ir ne daugiau kaip 100 % vidutinio darbo užmokesčio. Nuo 3 dienos „Sodra“ moka 62,06 % kompensuojamojo uždarbio. Ligos išmokoms taikomas 15 % GPM tarifas.",
          "The employer pays for the first 2 days of sick leave falling on scheduled workdays — at least 62.06% and up to 100% of average pay. From day 3 Sodra pays 62.06% of compensated earnings. Sickness benefits are subject to 15% income tax.",
          "Работодатель оплачивает первые 2 дня, совпадающие с графиком, — не менее 62,06 % и не более 100 % среднего заработка. С 3-го дня Sodra платит 62,06 % компенсируемого заработка. С пособий удерживается 15 % налога.",
        ),
      ],
      warnings: [
        l(
          "Supaprastintas įvertinimas: „Sodra“ kompensuojamąjį uždarbį skaičiuoja iš ankstesnių laikotarpių draudžiamųjų pajamų, taiko minimalią ir maksimalią išmokos ribas bei draudimo stažo sąlygas. Galutinę sumą apskaičiuoja „Sodra“.",
          "Simplified estimate: Sodra derives compensated earnings from earlier insured income, applies minimum and maximum limits and insurance record conditions. Sodra calculates the final amount.",
          "Упрощённая оценка: Sodra определяет компенсируемый заработок по прежним доходам, применяет минимум, максимум и условия стажа. Окончательную сумму рассчитывает Sodra.",
        ),
      ],
    };
  },
};
