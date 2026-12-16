import type { L, Locale } from "@/i18n/config";

export type CategoryId = "taxes" | "salary" | "vat" | "finance" | "daily" | "construction" | "health" | "units";

export interface CategoryMeta {
  id: CategoryId;
  icon: string;
  slug: L;
  title: L;
  description: L;
  color: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "taxes",
    icon: "Landmark",
    color: "#2453ff",
    slug: { lt: "mokesciu-skaiciuokles", en: "tax-calculators", ru: "nalogovye-kalkulyatory" },
    title: { lt: "Mokesčiai", en: "Taxes", ru: "Налоги" },
    description: {
      lt: "GPM, individuali veikla, „Sodros“ įmokos, pelno, dividendų ir NT mokesčiai.",
      en: "Income tax, individual activity, Sodra contributions, profit, dividend and property tax.",
      ru: "Подоходный налог, индивидуальная деятельность, взносы Sodra, налоги на прибыль, дивиденды и недвижимость.",
    },
  },
  {
    id: "salary",
    icon: "Wallet",
    color: "#0e9f6e",
    slug: { lt: "atlyginimo-skaiciuokles", en: "salary-calculators", ru: "kalkulyatory-zarplaty" },
    title: { lt: "Atlyginimas", en: "Salary", ru: "Зарплата" },
    description: {
      lt: "Atlyginimas „ant popieriaus“ ir „į rankas“, darbdavio kaštai, viršvalandžiai, atostoginiai.",
      en: "Gross and net salary, employer cost, overtime, holiday and sick pay.",
      ru: "Зарплата брутто и нетто, расходы работодателя, сверхурочные, отпускные, больничные.",
    },
  },
  {
    id: "vat",
    icon: "Receipt",
    color: "#7c3aed",
    slug: { lt: "pvm-ir-verslo-skaiciuokles", en: "vat-business-calculators", ru: "kalkulyatory-nds-i-biznesa" },
    title: { lt: "PVM ir verslas", en: "VAT & Business", ru: "НДС и бизнес" },
    description: {
      lt: "PVM pridėjimas ir išskyrimas, marža, antkainis, lūžio taškas, ROI.",
      en: "Add and remove VAT, margin, markup, break-even point, ROI.",
      ru: "Начисление и выделение НДС, маржа, наценка, точка безубыточности, ROI.",
    },
  },
  {
    id: "finance",
    icon: "Banknote",
    color: "#0891b2",
    slug: { lt: "finansu-skaiciuokles", en: "finance-calculators", ru: "finansovye-kalkulyatory" },
    title: { lt: "Paskolos ir finansai", en: "Loans & Finance", ru: "Кредиты и финансы" },
    description: {
      lt: "Paskolos, būsto paskola, lizingas, sudėtinės palūkanos, taupymas, infliacija.",
      en: "Loans, mortgages, leasing, compound interest, savings, inflation.",
      ru: "Кредиты, ипотека, лизинг, сложные проценты, накопления, инфляция.",
    },
  },
  {
    id: "daily",
    icon: "Sun",
    color: "#ea580c",
    slug: { lt: "kasdienes-skaiciuokles", en: "everyday-calculators", ru: "bytovye-kalkulyatory" },
    title: { lt: "Kasdienybė", en: "Daily life", ru: "Повседневное" },
    description: {
      lt: "Procentai, nuolaidos, kuras, elektra, datos, amžius, sąskaitos dalinimas.",
      en: "Percentages, discounts, fuel, electricity, dates, age, bill splitting.",
      ru: "Проценты, скидки, топливо, электричество, даты, возраст, деление счёта.",
    },
  },
  {
    id: "construction",
    icon: "HardHat",
    color: "#b45309",
    slug: { lt: "statybu-skaiciuokles", en: "construction-calculators", ru: "stroitelnye-kalkulyatory" },
    title: { lt: "Statyba ir remontas", en: "Construction", ru: "Строительство" },
    description: {
      lt: "Betonas, plytelės, dažai, tapetai, plytos, stogo plotas.",
      en: "Concrete, tiles, paint, wallpaper, bricks, roof area.",
      ru: "Бетон, плитка, краска, обои, кирпич, площадь крыши.",
    },
  },
  {
    id: "health",
    icon: "HeartPulse",
    color: "#e11d48",
    slug: { lt: "sveikatos-skaiciuokles", en: "health-calculators", ru: "kalkulyatory-zdorovya" },
    title: { lt: "Sveikata", en: "Health", ru: "Здоровье" },
    description: {
      lt: "KMI, kalorijų poreikis, nėštumo terminas.",
      en: "BMI, calorie needs, pregnancy due date.",
      ru: "ИМТ, потребность в калориях, срок беременности.",
    },
  },
  {
    id: "units",
    icon: "Ruler",
    color: "#4f46e5",
    slug: { lt: "vienetu-konverteriai", en: "unit-converters", ru: "konvertery-velichin" },
    title: { lt: "Vienetų konvertavimas", en: "Unit conversion", ru: "Конвертация величин" },
    description: {
      lt: "Ilgis, masė, plotas, tūris, temperatūra, greitis.",
      en: "Length, mass, area, volume, temperature, speed.",
      ru: "Длина, масса, площадь, объём, температура, скорость.",
    },
  },
];

export type Verification = "verified" | "partial" | "unverified" | "na";

export interface CalculatorMeta {
  id: string;
  category: CategoryId;
  icon: string;
  slug: L;
  title: L;
  short: L;
  keywords: string[];
  popular?: number;
  added: string;
  verification: Verification;
}

const c = (m: CalculatorMeta) => m;

export const CALCULATORS: CalculatorMeta[] = [
  // ——— Salary ———
  c({
    id: "salary",
    category: "salary",
    icon: "Wallet",
    slug: { lt: "atlyginimo-skaiciuokle", en: "salary-calculator", ru: "kalkulyator-zarplaty" },
    title: { lt: "Atlyginimo skaičiuoklė", en: "Salary calculator", ru: "Калькулятор зарплаты" },
    short: {
      lt: "Atlyginimas „ant popieriaus“ ↔ „į rankas“ su GPM, NPD, VSD, PSD ir darbdavio įmokomis.",
      en: "Gross ↔ net salary with income tax, NPD, Sodra contributions and employer costs.",
      ru: "Брутто ↔ нетто с подоходным налогом, НПД, взносами Sodra и расходами работодателя.",
    },
    keywords: ["atlyginimas", "alga", "i rankas", "ant popieriaus", "neto", "bruto", "salary", "net", "gross", "зарплата", "npd", "gpm", "vsd", "psd"],
    popular: 1,
    added: "2026-12-16",
    verification: "verified",
  }),
  c({
    id: "employer-cost",
    category: "salary",
    icon: "BuildingComplex",
    slug: { lt: "darbo-vietos-kainos-skaiciuokle", en: "employer-cost-calculator", ru: "kalkulyator-rashodov-rabotodatelya" },
    title: { lt: "Darbo vietos kainos skaičiuoklė", en: "Employer cost calculator", ru: "Калькулятор расходов работодателя" },
    short: {
      lt: "Kiek darbuotojas kainuoja darbdaviui ir kokį atlyginimą galima mokėti iš turimo biudžeto.",
      en: "What an employee costs the employer and which salary fits a given budget.",
      ru: "Сколько работник стоит работодателю и какую зарплату позволяет бюджет.",
    },
    keywords: ["darbdavys", "darbo vietos kaina", "darbdavio mokesciai", "employer", "cost", "работодатель", "nedarbo draudimas", "garantinis fondas"],
    popular: 7,
    added: "2026-12-16",
    verification: "verified",
  }),
  c({
    id: "hourly",
    category: "salary",
    icon: "Clock",
    slug: { lt: "valandinio-atlygio-skaiciuokle", en: "hourly-wage-calculator", ru: "kalkulyator-pochasovoj-oplaty" },
    title: { lt: "Valandinio atlygio skaičiuoklė", en: "Hourly wage calculator", ru: "Калькулятор почасовой оплаты" },
    short: {
      lt: "Valandinis, mėnesio ir metinis atlygis vienoje vietoje, su atlyginimu į rankas.",
      en: "Convert between hourly, monthly and annual pay, including net pay.",
      ru: "Перевод между почасовой, месячной и годовой оплатой, включая нетто.",
    },
    keywords: ["valandinis", "valandos ikainis", "metinis atlyginimas", "menesinis", "hourly", "annual", "почасовая", "годовая"],
    added: "2026-12-16",
    verification: "verified",
  }),
  c({
    id: "overtime",
    category: "salary",
    icon: "Timer",
    slug: { lt: "virsvalandziu-skaiciuokle", en: "overtime-pay-calculator", ru: "kalkulyator-sverhurochnyh" },
    title: { lt: "Viršvalandžių skaičiuoklė", en: "Overtime pay calculator", ru: "Калькулятор сверхурочных" },
    short: {
      lt: "Apmokėjimas už viršvalandžius, naktinį darbą, poilsio ir švenčių dienas.",
      en: "Pay for overtime, night work, rest days and public holidays.",
      ru: "Оплата сверхурочных, ночной работы, выходных и праздников.",
    },
    keywords: ["virsvalandziai", "naktinis darbas", "svenciu dienos", "overtime", "night", "сверхурочные"],
    added: "2026-12-16",
    verification: "partial",
  }),
  c({
    id: "vacation",
    category: "salary",
    icon: "TreePalm",
    slug: { lt: "atostoginiu-skaiciuokle", en: "holiday-pay-calculator", ru: "kalkulyator-otpusknyh" },
    title: { lt: "Atostoginių skaičiuoklė", en: "Holiday pay calculator", ru: "Калькулятор отпускных" },
    short: {
      lt: "Atostoginiai pagal vidutinį darbo užmokestį ir atostogų darbo dienas.",
      en: "Holiday pay based on average earnings and working days of leave.",
      ru: "Отпускные по среднему заработку и рабочим дням отпуска.",
    },
    keywords: ["atostogos", "atostoginiai", "vidutinis darbo uzmokestis", "holiday pay", "vacation", "отпускные"],
    popular: 9,
    added: "2026-12-16",
    verification: "partial",
  }),
  c({
    id: "sick-leave",
    category: "salary",
    icon: "Thermometer",
    slug: { lt: "ligos-ismokos-skaiciuokle", en: "sick-pay-calculator", ru: "kalkulyator-bolnichnyh" },
    title: { lt: "Ligos išmokos skaičiuoklė", en: "Sick pay calculator", ru: "Калькулятор больничных" },
    short: {
      lt: "Darbdavio mokama dalis už pirmas 2 dienas ir „Sodros“ ligos išmoka nuo 3 dienos.",
      en: "Employer-paid first 2 days and the Sodra sickness benefit from day 3.",
      ru: "Первые 2 дня за счёт работодателя и пособие Sodra с 3-го дня.",
    },
    keywords: ["liga", "ligos ismoka", "nedarbingumas", "biuletenis", "sick", "sickness", "больничный"],
    added: "2026-12-16",
    verification: "partial",
  }),

  // ——— Taxes ———
  c({
    id: "income-tax",
    category: "taxes",
    icon: "Landmark",
    slug: { lt: "gpm-skaiciuokle", en: "income-tax-calculator", ru: "kalkulyator-podohodnogo-naloga" },
    title: { lt: "Metinio GPM ir permokos skaičiuoklė", en: "Annual income tax & refund calculator", ru: "Калькулятор годового подоходного налога" },
    short: {
      lt: "Progresinis GPM (20/25/32 %), metinis NPD ir tikėtina permoka ar priemoka.",
      en: "Progressive income tax (20/25/32%), annual NPD and expected refund or extra payment.",
      ru: "Прогрессивный налог (20/25/32 %), годовой НПД и ожидаемый возврат или доплата.",
    },
    keywords: ["gpm", "pajamu mokestis", "deklaracija", "permoka", "grazinimas", "metinis npd", "income tax", "refund", "подоходный", "возврат"],
    popular: 3,
    added: "2026-12-16",
    verification: "verified",
  }),
  c({
    id: "individual-activity",
    category: "taxes",
    icon: "Briefcase",
    slug: { lt: "individualios-veiklos-skaiciuokle", en: "individual-activity-tax-calculator", ru: "kalkulyator-individualnoj-deyatelnosti" },
    title: { lt: "Individualios veiklos mokesčių skaičiuoklė", en: "Individual activity tax calculator", ru: "Калькулятор налогов индивидуальной деятельности" },
    short: {
      lt: "GPM su mokesčio kreditu, VSD ir PSD savarankiškai dirbantiems pagal pažymą.",
      en: "Income tax with tax credit, VSD and PSD for the self-employed with a certificate.",
      ru: "Подоходный налог с кредитом, VSD и PSD для самозанятых по справке.",
    },
    keywords: ["individuali veikla", "iv", "savarankiskai dirbantys", "pazyma", "freelance", "self-employed", "индивидуальная деятельность", "sodra"],
    popular: 2,
    added: "2026-12-16",
    verification: "partial",
  }),
  c({
    id: "sodra",
    category: "taxes",
    icon: "ShieldCheck",
    slug: { lt: "sodros-imoku-skaiciuokle", en: "social-security-contributions-calculator", ru: "kalkulyator-vznosov-sodra" },
    title: { lt: "VSD ir PSD įmokų skaičiuoklė", en: "Social & health insurance calculator", ru: "Калькулятор взносов VSD и PSD" },
    short: {
      lt: "„Sodros“ VSD (pensijų, ligos, motinystės) ir PSD įmokos darbuotojui ir savarankiškai dirbančiajam.",
      en: "Sodra VSD (pension, sickness, maternity) and PSD contributions for employees and the self-employed.",
      ru: "Взносы VSD (пенсия, болезнь, материнство) и PSD для работников и самозанятых.",
    },
    keywords: ["vsd", "psd", "sodra", "imokos", "sveikatos draudimas", "pensija", "social security", "health insurance", "взносы"],
    popular: 6,
    added: "2026-12-16",
    verification: "verified",
  }),
  c({
    id: "profit-tax",
    category: "taxes",
    icon: "Building",
    slug: { lt: "pelno-mokescio-skaiciuokle", en: "corporate-income-tax-calculator", ru: "kalkulyator-naloga-na-pribyl" },
    title: { lt: "Pelno mokesčio skaičiuoklė", en: "Corporate income tax calculator", ru: "Калькулятор налога на прибыль" },
    short: {
      lt: "Įmonės pelno mokestis taikant standartinį arba lengvatinį tarifą.",
      en: "Company profit tax at the standard or the reduced small-company rate.",
      ru: "Налог на прибыль компании по стандартной или льготной ставке.",
    },
    keywords: ["pelno mokestis", "imone", "uab", "mazos imones", "corporate tax", "profit tax", "налог на прибыль"],
    added: "2026-12-16",
    verification: "verified",
  }),
  c({
    id: "dividends",
    category: "taxes",
    icon: "PiggyBank",
    slug: { lt: "dividendu-skaiciuokle", en: "dividend-tax-calculator", ru: "kalkulyator-dividendov" },
    title: { lt: "Dividendų mokesčio skaičiuoklė", en: "Dividend tax calculator", ru: "Калькулятор налога на дивиденды" },
    short: {
      lt: "Nuo įmonės pelno iki dividendų „į rankas“: pelno mokestis ir 15 % GPM.",
      en: "From company profit to net dividends: profit tax and 15% income tax.",
      ru: "От прибыли компании до дивидендов на руки: налог на прибыль и 15 % GPM.",
    },
    keywords: ["dividendai", "dividendu mokestis", "pelno paskirstymas", "dividends", "дивиденды"],
    added: "2026-12-16",
    verification: "verified",
  }),
  c({
    id: "property-tax",
    category: "taxes",
    icon: "House",
    slug: { lt: "nekilnojamojo-turto-mokescio-skaiciuokle", en: "property-tax-calculator", ru: "kalkulyator-naloga-na-nedvizhimost" },
    title: { lt: "NT mokesčio skaičiuoklė", en: "Real estate tax calculator", ru: "Калькулятор налога на недвижимость" },
    short: {
      lt: "2026 m. gyventojų nekilnojamojo turto mokestis pagal progresinius tarifus.",
      en: "2026 real estate tax for individuals using progressive rates.",
      ru: "Налог на недвижимость для физлиц в 2026 г. по прогрессивным ставкам.",
    },
    keywords: ["nt mokestis", "nekilnojamojo turto", "busto mokestis", "property tax", "real estate", "недвижимость"],
    added: "2026-12-16",
    verification: "partial",
  }),

  // ——— VAT & business ———
  c({
    id: "vat",
    category: "vat",
    icon: "Receipt",
    slug: { lt: "pvm-skaiciuokle", en: "vat-calculator", ru: "kalkulyator-nds" },
    title: { lt: "PVM skaičiuoklė", en: "VAT calculator", ru: "Калькулятор НДС" },
    short: {
      lt: "Pridėkite arba išskirkite PVM (21 %, 12 %, 5 %, 0 % ar savas tarifas).",
      en: "Add or remove VAT (21%, 12%, 5%, 0% or a custom rate).",
      ru: "Начислите или выделите НДС (21 %, 12 %, 5 %, 0 % или своя ставка).",
    },
    keywords: ["pvm", "pridetines vertes mokestis", "be pvm", "su pvm", "isskirti pvm", "vat", "ндс", "21"],
    popular: 0,
    added: "2026-12-16",
    verification: "verified",
  }),
  c({
    id: "margin",
    category: "vat",
    icon: "TrendingUp",
    slug: { lt: "marzos-skaiciuokle", en: "margin-markup-calculator", ru: "kalkulyator-marzhi" },
    title: { lt: "Maržos ir antkainio skaičiuoklė", en: "Margin & markup calculator", ru: "Калькулятор маржи и наценки" },
    short: {
      lt: "Pelno marža, antkainis ir pardavimo kaina iš savikainos.",
      en: "Profit margin, markup and selling price from cost.",
      ru: "Маржа, наценка и цена продажи по себестоимости.",
    },
    keywords: ["marza", "antkainis", "savikaina", "pardavimo kaina", "margin", "markup", "маржа", "наценка"],
    popular: 8,
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "break-even",
    category: "vat",
    icon: "Scale",
    slug: { lt: "luzio-tasko-skaiciuokle", en: "break-even-calculator", ru: "kalkulyator-tochki-bezubytochnosti" },
    title: { lt: "Lūžio taško skaičiuoklė", en: "Break-even calculator", ru: "Калькулятор точки безубыточности" },
    short: {
      lt: "Kiek vienetų reikia parduoti, kad padengtumėte pastoviąsias išlaidas.",
      en: "How many units you must sell to cover fixed costs.",
      ru: "Сколько единиц нужно продать, чтобы покрыть постоянные расходы.",
    },
    keywords: ["luzio taskas", "nuostoliu", "pastoviosios islaidos", "break even", "безубыточность"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "roi",
    category: "vat",
    icon: "Target",
    slug: { lt: "roi-skaiciuokle", en: "roi-calculator", ru: "kalkulyator-roi" },
    title: { lt: "ROI (investicijų grąžos) skaičiuoklė", en: "ROI calculator", ru: "Калькулятор ROI" },
    short: {
      lt: "Investicijų grąža ir metinė grąža (CAGR).",
      en: "Return on investment and annualised return (CAGR).",
      ru: "Окупаемость инвестиций и среднегодовая доходность (CAGR).",
    },
    keywords: ["roi", "investiciju graza", "cagr", "pelningumas", "return", "доходность"],
    added: "2026-12-16",
    verification: "na",
  }),

  // ——— Finance ———
  c({
    id: "loan",
    category: "finance",
    icon: "Banknote",
    slug: { lt: "paskolos-skaiciuokle", en: "loan-calculator", ru: "kalkulyator-kredita" },
    title: { lt: "Paskolos skaičiuoklė", en: "Loan calculator", ru: "Кредитный калькулятор" },
    short: {
      lt: "Mėnesio įmoka, palūkanos ir mokėjimų grafikas (anuiteto ir linijinis metodai).",
      en: "Monthly payment, interest and amortisation schedule (annuity and linear).",
      ru: "Ежемесячный платёж, проценты и график (аннуитет и линейный).",
    },
    keywords: ["paskola", "kreditas", "vartojimo paskola", "imoka", "anuitetas", "grafikas", "loan", "кредит", "займ"],
    popular: 4,
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "mortgage",
    category: "finance",
    icon: "House",
    slug: { lt: "busto-paskolos-skaiciuokle", en: "mortgage-calculator", ru: "ipotechnyj-kalkulyator" },
    title: { lt: "Būsto paskolos skaičiuoklė", en: "Mortgage calculator", ru: "Ипотечный калькулятор" },
    short: {
      lt: "Būsto paskolos įmoka, pradinis įnašas ir įmokos dalis nuo pajamų.",
      en: "Mortgage payment, down payment and payment-to-income ratio.",
      ru: "Платёж по ипотеке, первоначальный взнос и доля платежа от дохода.",
    },
    keywords: ["busto paskola", "hipoteka", "pradinis inasas", "mortgage", "ипотека", "dsti"],
    popular: 5,
    added: "2026-12-16",
    verification: "partial",
  }),
  c({
    id: "leasing",
    category: "finance",
    icon: "Car",
    slug: { lt: "lizingo-skaiciuokle", en: "leasing-calculator", ru: "kalkulyator-lizinga" },
    title: { lt: "Lizingo skaičiuoklė", en: "Leasing calculator", ru: "Калькулятор лизинга" },
    short: {
      lt: "Automobilio lizingo įmoka su pradiniu įnašu ir likutine verte.",
      en: "Car leasing payment with down payment and residual value.",
      ru: "Платёж по лизингу авто с первым взносом и остаточной стоимостью.",
    },
    keywords: ["lizingas", "automobilis", "likutine verte", "leasing", "лизинг", "авто"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "compound-interest",
    category: "finance",
    icon: "ChartLine",
    slug: { lt: "sudetiniu-palukanu-skaiciuokle", en: "compound-interest-calculator", ru: "kalkulyator-slozhnyh-procentov" },
    title: { lt: "Sudėtinių palūkanų skaičiuoklė", en: "Compound interest calculator", ru: "Калькулятор сложных процентов" },
    short: {
      lt: "Kaip auga santaupos ar investicijos su periodiniais įnašais.",
      en: "How savings or investments grow with regular contributions.",
      ru: "Как растут накопления или инвестиции с регулярными взносами.",
    },
    keywords: ["sudetines palukanos", "investavimas", "indelis", "taupymas", "compound", "interest", "сложные проценты", "вклад"],
    popular: 10,
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "savings-goal",
    category: "finance",
    icon: "PiggyBank",
    slug: { lt: "taupymo-tikslo-skaiciuokle", en: "savings-goal-calculator", ru: "kalkulyator-celi-nakoplenij" },
    title: { lt: "Taupymo tikslo skaičiuoklė", en: "Savings goal calculator", ru: "Калькулятор цели накоплений" },
    short: {
      lt: "Kiek reikia atidėti kas mėnesį, kad pasiektumėte tikslą.",
      en: "How much to put aside each month to reach your goal.",
      ru: "Сколько откладывать ежемесячно, чтобы достичь цели.",
    },
    keywords: ["taupymas", "tikslas", "santaupos", "savings", "goal", "накопления"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "inflation",
    category: "finance",
    icon: "TrendingDown",
    slug: { lt: "infliacijos-skaiciuokle", en: "inflation-calculator", ru: "kalkulyator-inflyacii" },
    title: { lt: "Infliacijos skaičiuoklė", en: "Inflation calculator", ru: "Калькулятор инфляции" },
    short: {
      lt: "Kaip infliacija keičia pinigų perkamąją galią.",
      en: "How inflation changes the purchasing power of money.",
      ru: "Как инфляция меняет покупательную способность денег.",
    },
    keywords: ["infliacija", "perkamoji galia", "kainu augimas", "inflation", "инфляция"],
    added: "2026-12-16",
    verification: "na",
  }),

  // ——— Daily ———
  c({
    id: "percentage",
    category: "daily",
    icon: "Percent",
    slug: { lt: "procentu-skaiciuokle", en: "percentage-calculator", ru: "kalkulyator-procentov" },
    title: { lt: "Procentų skaičiuoklė", en: "Percentage calculator", ru: "Калькулятор процентов" },
    short: {
      lt: "Procentas nuo skaičiaus, kiek procentų sudaro, pokytis procentais.",
      en: "Percent of a number, what percent, percentage change.",
      ru: "Процент от числа, сколько процентов, изменение в процентах.",
    },
    keywords: ["procentai", "procentas", "pokytis", "percent", "percentage", "проценты"],
    popular: 11,
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "discount",
    category: "daily",
    icon: "Tag",
    slug: { lt: "nuolaidos-skaiciuokle", en: "discount-calculator", ru: "kalkulyator-skidki" },
    title: { lt: "Nuolaidos skaičiuoklė", en: "Discount calculator", ru: "Калькулятор скидки" },
    short: {
      lt: "Kaina po nuolaidos, sutaupyta suma ir dvigubos nuolaidos.",
      en: "Price after discount, amount saved and stacked discounts.",
      ru: "Цена со скидкой, сэкономленная сумма и двойные скидки.",
    },
    keywords: ["nuolaida", "akcija", "kaina", "discount", "sale", "скидка"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "fuel",
    category: "daily",
    icon: "Fuel",
    slug: { lt: "kuro-sanaudu-skaiciuokle", en: "fuel-cost-calculator", ru: "kalkulyator-rashoda-topliva" },
    title: { lt: "Kuro sąnaudų skaičiuoklė", en: "Fuel cost calculator", ru: "Калькулятор расхода топлива" },
    short: {
      lt: "Kelionės kuro kiekis ir kaina, sąnaudos l/100 km.",
      en: "Trip fuel amount and cost, consumption in l/100 km.",
      ru: "Объём и стоимость топлива на поездку, расход л/100 км.",
    },
    keywords: ["kuras", "benzinas", "dyzelinas", "sanaudos", "kelione", "fuel", "топливо", "бензин"],
    popular: 12,
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "electricity",
    category: "daily",
    icon: "Zap",
    slug: { lt: "elektros-sanaudu-skaiciuokle", en: "electricity-cost-calculator", ru: "kalkulyator-elektroenergii" },
    title: { lt: "Elektros sąnaudų skaičiuoklė", en: "Electricity cost calculator", ru: "Калькулятор электроэнергии" },
    short: {
      lt: "Prietaiso suvartojama elektra (kWh) ir jos kaina per dieną, mėnesį, metus.",
      en: "Appliance energy use (kWh) and its cost per day, month and year.",
      ru: "Потребление прибора (кВт·ч) и стоимость за день, месяц, год.",
    },
    keywords: ["elektra", "kwh", "sanaudos", "prietaisas", "electricity", "электричество"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "dates",
    category: "daily",
    icon: "CalendarDays",
    slug: { lt: "datu-skaiciuokle", en: "date-calculator", ru: "kalkulyator-dat" },
    title: { lt: "Datų ir darbo dienų skaičiuoklė", en: "Date & working days calculator", ru: "Калькулятор дат и рабочих дней" },
    short: {
      lt: "Dienos tarp datų, darbo dienos su Lietuvos šventėmis, datos pridėjimas.",
      en: "Days between dates, working days with Lithuanian holidays, add days to a date.",
      ru: "Дни между датами, рабочие дни с праздниками Литвы, прибавление дней.",
    },
    keywords: ["datos", "dienos", "darbo dienos", "sventes", "terminai", "date", "days", "даты", "рабочие дни"],
    added: "2026-12-16",
    verification: "partial",
  }),
  c({
    id: "age",
    category: "daily",
    icon: "Cake",
    slug: { lt: "amziaus-skaiciuokle", en: "age-calculator", ru: "kalkulyator-vozrasta" },
    title: { lt: "Amžiaus skaičiuoklė", en: "Age calculator", ru: "Калькулятор возраста" },
    short: {
      lt: "Tikslus amžius metais, mėnesiais ir dienomis bei dienos iki gimtadienio.",
      en: "Exact age in years, months and days, and days until the next birthday.",
      ru: "Точный возраст в годах, месяцах и днях и дни до дня рождения.",
    },
    keywords: ["amzius", "gimtadienis", "kiek man metu", "age", "birthday", "возраст"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "split-bill",
    category: "daily",
    icon: "Users",
    slug: { lt: "saskaitos-dalinimo-skaiciuokle", en: "tip-split-calculator", ru: "kalkulyator-deleniya-scheta" },
    title: { lt: "Arbatpinigių ir sąskaitos dalinimo skaičiuoklė", en: "Tip & bill split calculator", ru: "Калькулятор чаевых и деления счёта" },
    short: {
      lt: "Arbatpinigiai ir suma, tenkanti kiekvienam asmeniui.",
      en: "Tip amount and how much each person pays.",
      ru: "Чаевые и сумма на каждого человека.",
    },
    keywords: ["arbatpinigiai", "saskaita", "dalinti", "restoranas", "tip", "split", "чаевые"],
    added: "2026-12-16",
    verification: "na",
  }),

  // ——— Construction ———
  c({
    id: "concrete",
    category: "construction",
    icon: "Box",
    slug: { lt: "betono-skaiciuokle", en: "concrete-calculator", ru: "kalkulyator-betona" },
    title: { lt: "Betono skaičiuoklė", en: "Concrete calculator", ru: "Калькулятор бетона" },
    short: {
      lt: "Betono tūris plokštei, juostiniam pamatui ar kolonai, maišų skaičius ir kaina.",
      en: "Concrete volume for a slab, strip footing or column, bags and cost.",
      ru: "Объём бетона для плиты, ленточного фундамента или колонны, мешки и цена.",
    },
    keywords: ["betonas", "pamatai", "plokste", "kubai", "m3", "concrete", "бетон", "фундамент"],
    popular: 13,
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "tiles",
    category: "construction",
    icon: "LayoutGrid",
    slug: { lt: "plyteliu-skaiciuokle", en: "tile-flooring-calculator", ru: "kalkulyator-plitki" },
    title: { lt: "Plytelių ir grindų dangos skaičiuoklė", en: "Tile & flooring calculator", ru: "Калькулятор плитки и напольных покрытий" },
    short: {
      lt: "Kiek plytelių, laminato ar parketo pakuočių reikia su atsarga.",
      en: "How many tiles or laminate packs you need, including waste.",
      ru: "Сколько плитки или упаковок ламината нужно с запасом.",
    },
    keywords: ["plyteles", "laminatas", "parketas", "grindys", "tiles", "flooring", "плитка", "ламинат"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "paint",
    category: "construction",
    icon: "PaintRoller",
    slug: { lt: "dazu-skaiciuokle", en: "paint-calculator", ru: "kalkulyator-kraski" },
    title: { lt: "Dažų skaičiuoklė", en: "Paint calculator", ru: "Калькулятор краски" },
    short: {
      lt: "Dažų kiekis sienoms ir lubomis pagal plotą, sluoksnius ir išeigą.",
      en: "Paint needed for walls and ceiling by area, coats and coverage.",
      ru: "Количество краски для стен и потолка по площади, слоям и расходу.",
    },
    keywords: ["dazai", "dazymas", "sienos", "lubos", "paint", "краска"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "wallpaper",
    category: "construction",
    icon: "Wallpaper",
    slug: { lt: "tapetu-skaiciuokle", en: "wallpaper-calculator", ru: "kalkulyator-oboev" },
    title: { lt: "Tapetų skaičiuoklė", en: "Wallpaper calculator", ru: "Калькулятор обоев" },
    short: {
      lt: "Kiek tapetų ritinių reikia kambariui, įvertinant raporto pakartojimą.",
      en: "How many wallpaper rolls a room needs, including pattern repeat.",
      ru: "Сколько рулонов обоев нужно на комнату с учётом раппорта.",
    },
    keywords: ["tapetai", "ritiniai", "kambarys", "wallpaper", "обои"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "bricks",
    category: "construction",
    icon: "BrickWall",
    slug: { lt: "plytu-skaiciuokle", en: "brick-calculator", ru: "kalkulyator-kirpicha" },
    title: { lt: "Plytų ir blokelių skaičiuoklė", en: "Brick & block calculator", ru: "Калькулятор кирпича и блоков" },
    short: {
      lt: "Plytų ar blokelių kiekis sienai su skiedinio siūlėmis.",
      en: "Number of bricks or blocks for a wall, including mortar joints.",
      ru: "Количество кирпича или блоков на стену с учётом швов.",
    },
    keywords: ["plytos", "blokeliai", "muras", "siena", "bricks", "кирпич"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "roof",
    category: "construction",
    icon: "Triangle",
    slug: { lt: "stogo-ploto-skaiciuokle", en: "roof-area-calculator", ru: "kalkulyator-ploshchadi-kryshi" },
    title: { lt: "Stogo ploto skaičiuoklė", en: "Roof area calculator", ru: "Калькулятор площади крыши" },
    short: {
      lt: "Šlaitinio stogo plotas pagal pastato matmenis, nuolydį ir karnizus.",
      en: "Pitched roof area from building size, pitch and overhangs.",
      ru: "Площадь скатной крыши по размерам здания, уклону и свесам.",
    },
    keywords: ["stogas", "stogo plotas", "nuolydis", "danga", "roof", "крыша"],
    added: "2026-12-16",
    verification: "na",
  }),

  // ——— Health ———
  c({
    id: "bmi",
    category: "health",
    icon: "Activity",
    slug: { lt: "kmi-skaiciuokle", en: "bmi-calculator", ru: "kalkulyator-imt" },
    title: { lt: "KMI skaičiuoklė", en: "BMI calculator", ru: "Калькулятор ИМТ" },
    short: {
      lt: "Kūno masės indeksas ir PSO kategorija suaugusiems.",
      en: "Body mass index and WHO category for adults.",
      ru: "Индекс массы тела и категория ВОЗ для взрослых.",
    },
    keywords: ["kmi", "kuno mases indeksas", "svoris", "bmi", "имт", "вес"],
    popular: 14,
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "calories",
    category: "health",
    icon: "Flame",
    slug: { lt: "kaloriju-skaiciuokle", en: "calorie-calculator", ru: "kalkulyator-kalorij" },
    title: { lt: "Kalorijų poreikio skaičiuoklė", en: "Calorie needs calculator", ru: "Калькулятор калорий" },
    short: {
      lt: "Bazinis metabolizmas (Mifflin–St Jeor) ir dienos kalorijų poreikis.",
      en: "Basal metabolic rate (Mifflin–St Jeor) and daily calorie needs.",
      ru: "Базовый обмен (Миффлин–Сан Жеор) и суточная норма калорий.",
    },
    keywords: ["kalorijos", "bmr", "tdee", "dieta", "calories", "калории"],
    added: "2026-12-16",
    verification: "na",
  }),
  c({
    id: "pregnancy",
    category: "health",
    icon: "Baby",
    slug: { lt: "nestumo-skaiciuokle", en: "due-date-calculator", ru: "kalkulyator-beremennosti" },
    title: { lt: "Nėštumo termino skaičiuoklė", en: "Pregnancy due date calculator", ru: "Калькулятор срока беременности" },
    short: {
      lt: "Numatoma gimdymo data ir dabartinė nėštumo savaitė.",
      en: "Estimated due date and current week of pregnancy.",
      ru: "Предполагаемая дата родов и текущая неделя беременности.",
    },
    keywords: ["nestumas", "gimdymo data", "nestumo savaite", "pregnancy", "due date", "беременность"],
    added: "2026-12-16",
    verification: "na",
  }),

  // ——— Units ———
  c({
    id: "units",
    category: "units",
    icon: "Ruler",
    slug: { lt: "vienetu-konverteris", en: "unit-converter", ru: "konverter-velichin" },
    title: { lt: "Vienetų konverteris", en: "Unit converter", ru: "Конвертер величин" },
    short: {
      lt: "Ilgio, masės, ploto, tūrio, temperatūros ir greičio vienetų konvertavimas.",
      en: "Convert length, mass, area, volume, temperature and speed units.",
      ru: "Конвертация длины, массы, площади, объёма, температуры и скорости.",
    },
    keywords: ["konverteris", "vienetai", "metrai", "coliai", "kilogramai", "svarai", "celsijus", "converter", "units", "конвертер"],
    popular: 15,
    added: "2026-12-16",
    verification: "na",
  }),
];

export const getCalculator = (id: string) => CALCULATORS.find((m) => m.id === id);

export const findCalculatorBySlug = (lang: Locale, slug: string) => CALCULATORS.find((m) => m.slug[lang] === slug);

export const findCategoryBySlug = (lang: Locale, slug: string) => CATEGORIES.find((m) => m.slug[lang] === slug);

export const getCategory = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;

export const calculatorsIn = (id: CategoryId) => CALCULATORS.filter((m) => m.category === id);

export const popularCalculators = () =>
  CALCULATORS.filter((m) => m.popular !== undefined).sort((a, b) => (a.popular ?? 0) - (b.popular ?? 0));

export const calcHref = (lang: Locale, m: CalculatorMeta) => `/${lang}/${m.slug[lang]}`;
export const categoryHref = (lang: Locale, m: CategoryMeta) => `/${lang}/${m.slug[lang]}`;
