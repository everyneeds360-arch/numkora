import { compoundGrowth, loanSchedule, requiredMonthlySaving, type LoanResult } from "@/lib/calculations/finance";
import { D, round2 } from "@/lib/money";
import type { CalculatorDef, CalcResult, ChartSpec, InputDef, TableSpec } from "../types";
import { num, str } from "../types";
import { l } from "./common";

const methodInput: InputDef = {
  key: "method",
  type: "select",
  label: l("Grąžinimo būdas", "Repayment method", "Способ погашения"),
  default: "annuity",
  segmented: true,
  options: [
    { value: "annuity", label: l("Anuiteto (vienodos įmokos)", "Annuity (equal payments)", "Аннуитет (равные платежи)") },
    { value: "linear", label: l("Linijinis (mažėjančios)", "Linear (decreasing)", "Линейный (убывающие)") },
  ],
};

const termInput: InputDef = { key: "years", type: "number", label: l("Terminas", "Term", "Срок"), default: 5, min: 0.25, max: 40, step: 0.25, unit: l("m.", "yrs", "лет") };

function scheduleTable(r: LoanResult): TableSpec {
  return {
    title: l("Mokėjimų grafikas", "Payment schedule", "График платежей"),
    columns: [
      { key: "period", label: l("Mėn.", "Month", "Мес."), format: "int" },
      { key: "payment", label: l("Įmoka", "Payment", "Платёж"), format: "eur" },
      { key: "principal", label: l("Kreditas", "Principal", "Основной долг"), format: "eur" },
      { key: "interest", label: l("Palūkanos", "Interest", "Проценты"), format: "eur" },
      { key: "balance", label: l("Likutis", "Balance", "Остаток"), format: "eur" },
    ],
    rows: r.schedule.map((s) => ({ ...s })),
  };
}

function balanceChart(r: LoanResult): ChartSpec {
  const step = r.schedule.length > 120 ? 12 : r.schedule.length > 36 ? 3 : 1;
  return {
    type: "area",
    xKey: "period",
    xLabel: l("Mėnuo", "Month", "Месяц"),
    series: [{ key: "balance", label: l("Paskolos likutis", "Outstanding balance", "Остаток долга") }],
    data: r.schedule.filter((s, i) => i % step === 0 || i === r.schedule.length - 1).map((s) => ({ period: s.period, balance: s.balance })),
  };
}

function loanResult(principal: number, r: LoanResult, method: string, extra: CalcResult["secondary"] = []): CalcResult {
  return {
    primary:
      method === "linear"
        ? { label: l("Pirmoji mėnesio įmoka", "First monthly payment", "Первый ежемесячный платёж"), value: r.firstPayment, format: "eur" }
        : { label: l("Mėnesio įmoka", "Monthly payment", "Ежемесячный платёж"), value: r.firstPayment, format: "eur" },
    secondary: [
      { label: l("Palūkanos iš viso", "Total interest", "Всего процентов"), value: r.totalInterest, format: "eur" },
      { label: l("Iš viso sumokėsite", "Total to repay", "Всего к выплате"), value: r.totalPaid, format: "eur" },
      ...(extra ?? []),
    ],
    breakdown: [
      { label: l("Paskolos suma", "Loan amount", "Сумма кредита"), value: principal, format: "eur", tone: "strong" },
      { label: l("Pirmoji įmoka", "First payment", "Первый платёж"), value: r.firstPayment, format: "eur" },
      { label: l("Paskutinė įmoka", "Last payment", "Последний платёж"), value: r.lastPayment, format: "eur" },
      { label: l("Palūkanos iš viso", "Total interest", "Всего процентов"), value: r.totalInterest, format: "eur", tone: "negative" },
      { label: l("Iš viso sumokėsite", "Total to repay", "Всего к выплате"), value: r.totalPaid, format: "eur", tone: "strong" },
    ],
    chart: balanceChart(r),
    table: scheduleTable(r),
    notes: [
      l(
        "Skaičiuojama taikant fiksuotą metinę palūkanų normą, padalytą iš 12. Sutarties mokesčiai, draudimas ir kintama (EURIBOR) palūkanų dalis neįtraukti, todėl tikroji kaina (BVKKMN) gali būti didesnė.",
        "Calculated with a fixed annual rate divided by 12. Fees, insurance and variable (EURIBOR) rates are not included, so the real cost (APRC) may be higher.",
        "Расчёт по фиксированной годовой ставке, делённой на 12. Комиссии, страховка и плавающая ставка (EURIBOR) не учтены, поэтому реальная стоимость (ГПС) может быть выше.",
      ),
    ],
  };
}

export const loanDef: CalculatorDef = {
  id: "loan",
  inputs: [
    { key: "amount", type: "number", label: l("Paskolos suma", "Loan amount", "Сумма кредита"), default: 10000, min: 1, max: 100000000, unit: "€", wide: true },
    { key: "rate", type: "number", label: l("Metinė palūkanų norma", "Annual interest rate", "Годовая ставка"), default: 8.5, min: 0, max: 100, step: 0.01, unit: "%" },
    termInput,
    methodInput,
  ],
  compute(v) {
    const months = Math.round(num(v, "years") * 12);
    const r = loanSchedule(num(v, "amount"), num(v, "rate"), months, str(v, "method") as "annuity" | "linear");
    return loanResult(num(v, "amount"), r, str(v, "method"), [{ label: l("Mėnesių skaičius", "Number of months", "Количество месяцев"), value: months, format: "int" }]);
  },
};

export const mortgageDef: CalculatorDef = {
  id: "mortgage",
  inputs: [
    { key: "price", type: "number", label: l("Būsto kaina", "Property price", "Цена жилья"), default: 150000, min: 1, max: 100000000, unit: "€", wide: true },
    { key: "down", type: "number", label: l("Pradinis įnašas", "Down payment", "Первоначальный взнос"), default: 15, min: 0, max: 100, step: 0.5, unit: "%" },
    { key: "rate", type: "number", label: l("Metinė palūkanų norma", "Annual interest rate", "Годовая ставка"), default: 4, min: 0, max: 30, step: 0.01, unit: "%" },
    { key: "years", type: "number", label: l("Terminas", "Term", "Срок"), default: 30, min: 1, max: 40, integer: true, unit: l("m.", "yrs", "лет") },
    methodInput,
    {
      key: "income",
      type: "number",
      label: l("Šeimos mėnesio pajamos „į rankas“", "Household net monthly income", "Чистый доход семьи в месяц"),
      default: 2500,
      min: 0,
      max: 10000000,
      unit: "€",
      help: l("Naudojama įmokos ir pajamų santykiui įvertinti.", "Used to estimate the payment-to-income ratio.", "Используется для оценки отношения платежа к доходу."),
    },
  ],
  validate(v) {
    if (num(v, "down") >= 100) return [{ key: "down", message: l("Įnašas turi būti mažesnis nei 100 %", "Down payment must be below 100%", "Взнос должен быть меньше 100 %") }];
    return [];
  },
  compute(v) {
    const price = num(v, "price");
    const downAmount = round2(D(price).mul(num(v, "down")).div(100));
    const principal = round2(price - downAmount);
    const r = loanSchedule(principal, num(v, "rate"), num(v, "years") * 12, str(v, "method") as "annuity" | "linear");
    const ratio = num(v, "income") > 0 ? r.firstPayment / num(v, "income") : 0;
    const res = loanResult(principal, r, str(v, "method"), [
      { label: l("Įmokos ir pajamų santykis", "Payment-to-income ratio", "Платёж / доход"), value: ratio, format: "percent", decimals: 1, tone: ratio > 0.4 ? "negative" : "positive" },
    ]);
    res.breakdown = [
      { label: l("Būsto kaina", "Property price", "Цена жилья"), value: price, format: "eur" },
      { label: l("Pradinis įnašas", "Down payment", "Первоначальный взнос"), value: downAmount, format: "eur" },
      ...(res.breakdown ?? []),
    ];
    res.warnings = [];
    if (ratio > 0.4)
      res.warnings.push(
        l(
          "Įmoka viršija 40 % pajamų. Lietuvos banko atsakingojo skolinimo nuostatos paprastai riboja įmokų ir pajamų santykį iki 40 % — bankas gali paskolos nesuteikti.",
          "The payment exceeds 40% of income. Bank of Lithuania responsible lending rules generally cap the debt-service-to-income ratio at 40% — the bank may refuse.",
          "Платёж превышает 40 % дохода. Правила ответственного кредитования Банка Литвы обычно ограничивают это соотношение 40 % — банк может отказать.",
        ),
      );
    if (num(v, "down") < 15)
      res.warnings.push(
        l(
          "Pradinis įnašas mažesnis nei 15 %. Pagal atsakingojo skolinimo nuostatas būsto paskolai paprastai reikia ne mažiau kaip 15 % įnašo (patikrinkite su banku).",
          "Down payment is below 15%. Responsible lending rules generally require at least 15% for a mortgage (check with your bank).",
          "Взнос меньше 15 %. Правила ответственного кредитования обычно требуют не менее 15 % (уточните в банке).",
        ),
      );
    return res;
  },
};

export const leasingDef: CalculatorDef = {
  id: "leasing",
  inputs: [
    { key: "price", type: "number", label: l("Automobilio kaina", "Vehicle price", "Цена автомобиля"), default: 25000, min: 1, max: 10000000, unit: "€", wide: true },
    { key: "down", type: "number", label: l("Pradinis įnašas", "Down payment", "Первый взнос"), default: 20, min: 0, max: 99, step: 0.5, unit: "%" },
    { key: "residual", type: "number", label: l("Likutinė vertė", "Residual value", "Остаточная стоимость"), default: 20, min: 0, max: 80, step: 0.5, unit: "%" },
    { key: "rate", type: "number", label: l("Metinė palūkanų norma", "Annual interest rate", "Годовая ставка"), default: 6.5, min: 0, max: 50, step: 0.01, unit: "%" },
    { key: "months", type: "number", label: l("Terminas", "Term", "Срок"), default: 60, min: 6, max: 96, integer: true, unit: l("mėn.", "mo", "мес.") },
  ],
  validate(v) {
    if (num(v, "down") + num(v, "residual") >= 100)
      return [{ key: "residual", message: l("Įnašo ir likutinės vertės suma turi būti mažesnė nei 100 %", "Down payment + residual must be below 100%", "Взнос + остаток должны быть меньше 100 %") }];
    return [];
  },
  compute(v) {
    const price = num(v, "price");
    const down = round2(D(price).mul(num(v, "down")).div(100));
    const principal = round2(price - down);
    const balloon = round2(D(price).mul(num(v, "residual")).div(100));
    const r = loanSchedule(principal, num(v, "rate"), num(v, "months"), "annuity", balloon);
    const regular = r.schedule.length > 1 ? r.schedule[0].payment : r.firstPayment;
    const res = loanResult(principal, r, "annuity", [{ label: l("Likutinė vertė (paskutinė įmoka)", "Residual (final payment)", "Остаточная стоимость (последний платёж)"), value: balloon, format: "eur" }]);
    res.primary = { label: l("Mėnesio įmoka", "Monthly payment", "Ежемесячный платёж"), value: regular, format: "eur" };
    res.breakdown = [
      { label: l("Automobilio kaina", "Vehicle price", "Цена автомобиля"), value: price, format: "eur" },
      { label: l("Pradinis įnašas", "Down payment", "Первый взнос"), value: down, format: "eur" },
      { label: l("Finansuojama suma", "Financed amount", "Финансируемая сумма"), value: principal, format: "eur", tone: "strong" },
      { label: l("Likutinė vertė", "Residual value", "Остаточная стоимость"), value: balloon, format: "eur" },
      { label: l("Palūkanos iš viso", "Total interest", "Всего процентов"), value: r.totalInterest, format: "eur", tone: "negative" },
      { label: l("Bendra kaina su įnašu", "Total cost incl. down payment", "Итого с первым взносом"), value: round2(r.totalPaid + down), format: "eur", tone: "strong" },
    ];
    return res;
  },
};

export const compoundDef: CalculatorDef = {
  id: "compound-interest",
  inputs: [
    { key: "initial", type: "number", label: l("Pradinė suma", "Initial amount", "Начальная сумма"), default: 5000, min: 0, max: 1000000000, unit: "€" },
    { key: "monthly", type: "number", label: l("Mėnesio įnašas", "Monthly contribution", "Ежемесячный взнос"), default: 200, min: 0, max: 10000000, unit: "€" },
    { key: "rate", type: "number", label: l("Metinė grąža / palūkanos", "Annual return / interest", "Годовая доходность"), default: 6, min: -50, max: 100, step: 0.01, unit: "%" },
    { key: "years", type: "number", label: l("Laikotarpis", "Period", "Период"), default: 15, min: 1, max: 70, integer: true, unit: l("m.", "yrs", "лет") },
    {
      key: "compounding",
      type: "select",
      label: l("Palūkanų kapitalizavimas", "Compounding", "Капитализация"),
      default: "12",
      segmented: true,
      options: [
        { value: "12", label: l("Kas mėnesį", "Monthly", "Ежемесячно") },
        { value: "4", label: l("Kas ketvirtį", "Quarterly", "Ежеквартально") },
        { value: "1", label: l("Kasmet", "Yearly", "Ежегодно") },
      ],
    },
  ],
  compute(v) {
    const r = compoundGrowth(num(v, "initial"), num(v, "monthly"), num(v, "rate"), num(v, "years"), Number(v.compounding) as 1 | 4 | 12);
    return {
      primary: { label: l("Galutinė suma", "Final balance", "Итоговая сумма"), value: r.final, format: "eur" },
      secondary: [
        { label: l("Jūsų įnašai", "Your contributions", "Ваши взносы"), value: r.contributions, format: "eur" },
        { label: l("Uždirbtos palūkanos", "Interest earned", "Заработанные проценты"), value: r.interest, format: "eur", tone: "positive" },
      ],
      chart: {
        type: "bar",
        stacked: true,
        xKey: "year",
        xLabel: l("Metai", "Year", "Год"),
        series: [
          { key: "contributions", label: l("Įnašai", "Contributions", "Взносы") },
          { key: "interest", label: l("Palūkanos", "Interest", "Проценты") },
        ],
        data: r.series.map((p) => ({ year: p.year, contributions: p.contributions, interest: Math.max(0, p.interest) })),
      },
      table: {
        title: l("Augimas pagal metus", "Growth by year", "Рост по годам"),
        columns: [
          { key: "year", label: l("Metai", "Year", "Год"), format: "number" },
          { key: "contributions", label: l("Įnašai", "Contributions", "Взносы"), format: "eur" },
          { key: "interest", label: l("Palūkanos", "Interest", "Проценты"), format: "eur" },
          { key: "balance", label: l("Suma", "Balance", "Сумма"), format: "eur" },
        ],
        rows: r.series.map((p) => ({ ...p })),
      },
      notes: [
        l(
          "Įnašai daromi kiekvieno mėnesio pabaigoje. Mokesčiai (pvz., GPM nuo palūkanų ar investicijų pajamų), mokesčiai bankui ir infliacija neįvertinti.",
          "Contributions are made at the end of each month. Taxes on interest or investment income, fees and inflation are not included.",
          "Взносы в конце каждого месяца. Налоги, комиссии и инфляция не учтены.",
        ),
      ],
    };
  },
};

export const savingsGoalDef: CalculatorDef = {
  id: "savings-goal",
  inputs: [
    { key: "target", type: "number", label: l("Tikslas", "Goal", "Цель"), default: 10000, min: 1, max: 1000000000, unit: "€", wide: true },
    { key: "initial", type: "number", label: l("Jau sukaupta", "Already saved", "Уже накоплено"), default: 1000, min: 0, max: 1000000000, unit: "€" },
    { key: "months", type: "number", label: l("Per kiek mėnesių", "Within months", "За сколько месяцев"), default: 24, min: 1, max: 600, integer: true, unit: l("mėn.", "mo", "мес.") },
    { key: "rate", type: "number", label: l("Metinės palūkanos", "Annual interest", "Годовые проценты"), default: 2, min: 0, max: 50, step: 0.01, unit: "%" },
  ],
  compute(v) {
    const monthly = requiredMonthlySaving(num(v, "target"), num(v, "initial"), num(v, "rate"), num(v, "months"));
    const contributions = round2(num(v, "initial") + monthly * num(v, "months"));
    const g = compoundGrowth(num(v, "initial"), monthly, num(v, "rate"), num(v, "months") / 12, 12);
    return {
      primary: { label: l("Reikia atidėti kas mėnesį", "Save each month", "Откладывать ежемесячно"), value: monthly, format: "eur" },
      secondary: [
        { label: l("Jūsų įnašai iš viso", "Your total contributions", "Ваши взносы всего"), value: contributions, format: "eur" },
        { label: l("Palūkanos", "Interest", "Проценты"), value: round2(Math.max(0, g.final - contributions)), format: "eur" },
      ],
      breakdown: [
        { label: l("Tikslas", "Goal", "Цель"), value: num(v, "target"), format: "eur", tone: "strong" },
        { label: l("Jau sukaupta", "Already saved", "Уже накоплено"), value: num(v, "initial"), format: "eur" },
        { label: l("Mėnesio įnašas", "Monthly contribution", "Ежемесячный взнос"), value: monthly, format: "eur" },
        { label: l("Sukaupsite (su palūkanomis)", "You will have (with interest)", "Накопите (с процентами)"), value: g.final, format: "eur", tone: "positive" },
      ],
    };
  },
};

export const inflationDef: CalculatorDef = {
  id: "inflation",
  inputs: [
    { key: "amount", type: "number", label: l("Suma šiandien", "Amount today", "Сумма сегодня"), default: 1000, min: 0, max: 1000000000, unit: "€", wide: true },
    { key: "rate", type: "number", label: l("Vidutinė metinė infliacija", "Average annual inflation", "Средняя годовая инфляция"), default: 3, min: -20, max: 100, step: 0.1, unit: "%" },
    { key: "years", type: "number", label: l("Po kiek metų", "In how many years", "Через сколько лет"), default: 10, min: 1, max: 100, integer: true, unit: l("m.", "yrs", "лет") },
  ],
  compute(v) {
    const factor = Math.pow(1 + num(v, "rate") / 100, num(v, "years"));
    const amount = num(v, "amount");
    const futureCost = round2(amount * factor);
    const purchasingPower = round2(amount / factor);
    const series = Array.from({ length: num(v, "years") + 1 }, (_, y) => ({ year: y, power: round2(amount / Math.pow(1 + num(v, "rate") / 100, y)) }));
    return {
      primary: { label: l("Perkamoji galia ateityje", "Future purchasing power", "Будущая покупательная способность"), value: purchasingPower, format: "eur" },
      secondary: [
        { label: l("Tiek pat prekių kainuos", "Same goods will cost", "Те же товары будут стоить"), value: futureCost, format: "eur" },
        { label: l("Vertės sumažėjimas", "Loss of value", "Потеря стоимости"), value: amount > 0 ? 1 - purchasingPower / amount : 0, format: "percent", decimals: 1 },
      ],
      chart: {
        type: "area",
        xKey: "year",
        xLabel: l("Metai", "Year", "Год"),
        series: [{ key: "power", label: l("Perkamoji galia", "Purchasing power", "Покупательная способность") }],
        data: series,
      },
      notes: [
        l(
          "Naudojama pastovi vidutinė infliacija. Faktinę infliaciją Lietuvoje skelbia Valstybės duomenų agentūra.",
          "A constant average inflation rate is assumed. Actual inflation in Lithuania is published by the State Data Agency.",
          "Предполагается постоянная средняя инфляция. Фактическую инфляцию публикует Государственное агентство данных.",
        ),
      ],
    };
  },
};
