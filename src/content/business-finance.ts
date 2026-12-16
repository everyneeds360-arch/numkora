import { SOURCES } from "@/config/tax/sources";
import type { CalcContent } from "./types";

const l = (lt: string, en: string, ru: string) => ({ lt, en, ru });
const V = "2026-12-16";

export const BUSINESS_FINANCE_CONTENT: Record<string, CalcContent> = {
  vat: {
    intro: l(
      "Greitai pridėkite PVM prie sumos arba išskirkite jį iš sumos su PVM. Palaikomi visi 2026 m. Lietuvos PVM tarifai.",
      "Quickly add VAT to an amount or extract it from a VAT-inclusive amount. All 2026 Lithuanian VAT rates are supported.",
      "Быстро начислите НДС или выделите его из суммы с НДС. Поддерживаются все ставки НДС Литвы 2026 г.",
    ),
    how: l(
      "Standartinis PVM tarifas Lietuvoje — 21 %. Lengvatiniai: 12 % (apgyvendinimo paslaugos, keleivių vežimas reguliariais reisais, kultūros renginių bilietai), 5 % (knygos, kompensuojamieji vaistai, techninės pagalbos priemonės, periodiniai leidiniai), 0 % (eksportas ir kt.).\n\nPridedant PVM suma dauginama iš (1 + tarifas). Išskiriant — suma su PVM dalijama iš (1 + tarifas), o skirtumas yra PVM.",
      "The standard VAT rate in Lithuania is 21%. Reduced rates: 12% (accommodation, scheduled passenger transport, cultural event tickets), 5% (books, reimbursed medicines, technical aids, periodicals), 0% (exports etc.).\n\nTo add VAT multiply by (1 + rate). To remove it, divide the gross amount by (1 + rate); the difference is the VAT.",
      "Стандартная ставка НДС в Литве — 21 %. Льготные: 12 % (проживание, регулярные пассажирские перевозки, билеты на культурные мероприятия), 5 % (книги, компенсируемые лекарства, тех. средства, периодика), 0 % (экспорт и др.).\n\nНачисление: сумма × (1 + ставка). Выделение: сумма с НДС / (1 + ставка), разница — НДС.",
    ),
    formula: l("Su PVM = be PVM × (1 + tarifas)\nBe PVM = su PVM / (1 + tarifas)\nPVM = su PVM − be PVM", "Gross = net × (1 + rate)\nNet = gross / (1 + rate)\nVAT = gross − net", "С НДС = без НДС × (1 + ставка)\nБез НДС = с НДС / (1 + ставка)\nНДС = с НДС − без НДС"),
    example: l("Prie 100 € sumos pridedamas standartinis 21 % PVM.", "Standard 21% VAT is added to €100.", "К сумме 100 € добавляется стандартный НДС 21 %."),
    faq: [
      {
        q: l("Kada privaloma registruotis PVM mokėtoju?", "When must I register for VAT?", "Когда нужно регистрироваться плательщиком НДС?"),
        a: l("Kai per pastaruosius 12 mėnesių atlygis už tiekiamas prekes ir paslaugas viršija 45 000 €.", "When consideration for supplies over the last 12 months exceeds €45,000.", "Когда выручка за последние 12 месяцев превышает 45 000 €."),
      },
      {
        q: l("Koks tarifas taikomas šildymui 2026 m.?", "What rate applies to heating in 2026?", "Какая ставка для отопления в 2026 г.?"),
        a: l("Nuo 2026-01-01 šildymui, karštam vandeniui ir malkoms taikomas standartinis 21 % tarifas (anksčiau — 9 %).", "From 1 January 2026 heating, hot water and firewood are taxed at the standard 21% (previously 9%).", "С 1 января 2026 г. — стандартные 21 % (ранее 9 %)."),
      },
    ],
    sources: [SOURCES.finminVat, SOURCES.vmiChanges2026].map(({ title, url }) => ({ title, url })),
    lastVerified: V,
    related: ["margin", "profit-tax", "discount"],
  },

  margin: {
    intro: l("Apskaičiuokite pelno maržą, antkainį arba reikiamą pardavimo kainą.", "Calculate profit margin, markup or the required selling price.", "Рассчитайте маржу, наценку или нужную цену продажи."),
    how: l(
      "Marža parodo, kokią pardavimo kainos dalį sudaro pelnas, o antkainis — kiek procentų prie savikainos pridedama. 50 % antkainis atitinka 33,33 % maržą, todėl šių sąvokų nereikėtų painioti.",
      "Margin is the share of the selling price that is profit; markup is the percentage added on top of cost. A 50% markup equals a 33.33% margin, so the two should not be confused.",
      "Маржа — доля прибыли в цене продажи, наценка — процент сверх себестоимости. Наценка 50 % = маржа 33,33 %.",
    ),
    formula: l("Marža = (kaina − savikaina) / kaina\nAntkainis = (kaina − savikaina) / savikaina\nKaina = savikaina / (1 − marža)", "Margin = (price − cost) / price\nMarkup = (price − cost) / cost\nPrice = cost / (1 − margin)", "Маржа = (цена − себест.) / цена\nНаценка = (цена − себест.) / себест.\nЦена = себест. / (1 − маржа)"),
    example: l("Prekės savikaina 80 €, pardavimo kaina be PVM — 120 €.", "Cost is €80 and the selling price excluding VAT is €120.", "Себестоимость 80 €, цена без НДС — 120 €."),
    faq: [{ q: l("Ar marža gali būti 100 %?", "Can margin be 100%?", "Может ли маржа быть 100 %?"), a: l("Ne — tik jei savikaina lygi nuliui. Antkainis, priešingai, gali būti bet koks.", "No — only if cost is zero. Markup, by contrast, can be any value.", "Нет — только при нулевой себестоимости. Наценка может быть любой.") }],
    related: ["vat", "break-even", "discount"],
  },

  "break-even": {
    intro: l("Sužinokite, kiek vienetų reikia parduoti, kad verslas pasiektų lūžio tašką.", "Find how many units you need to sell to break even.", "Узнайте, сколько единиц нужно продать для безубыточности."),
    how: l(
      "Kiekvienas parduotas vienetas uždirba maržą (kaina − kintamosios išlaidos), kuri dengia pastoviąsias išlaidas. Lūžio taškas — kai visų vienetų marža lygi pastoviosioms išlaidoms (ir siekiamam pelnui).",
      "Each unit earns a contribution margin (price − variable cost) that covers fixed costs. Break-even is reached when total contribution equals fixed costs (plus any target profit).",
      "Каждая единица приносит маржинальный доход (цена − переменные), покрывающий постоянные расходы.",
    ),
    formula: l("Vienetai = (pastoviosios išlaidos + pelnas) / (kaina − kintamosios išlaidos)", "Units = (fixed costs + target profit) / (price − variable cost)", "Единицы = (пост. расходы + прибыль) / (цена − перем.)"),
    example: l("Pastoviosios išlaidos 5 000 €, kaina 25 €, kintamosios išlaidos 10 € vienetui.", "Fixed costs €5,000, price €25, variable cost €10 per unit.", "Постоянные расходы 5 000 €, цена 25 €, переменные 10 €."),
    faq: [{ q: l("Ar įtraukti PVM?", "Should VAT be included?", "Включать ли НДС?"), a: l("PVM mokėtojams kainas ir išlaidas naudokite be PVM.", "VAT-registered businesses should use prices and costs excluding VAT.", "Плательщикам НДС — цены без НДС.") }],
    related: ["margin", "roi"],
  },

  roi: {
    intro: l("Įvertinkite investicijos grąžą procentais ir vidutinę metinę grąžą (CAGR).", "Evaluate the return on an investment and its annualised return (CAGR).", "Оцените доходность инвестиции и среднегодовую доходность (CAGR)."),
    how: l("ROI parodo bendrą pelną procentais nuo investuotos sumos. CAGR perskaičiuoja grąžą į vidutinę metinę, todėl tinka skirtingos trukmės investicijoms palyginti.", "ROI shows total gain as a percentage of the amount invested. CAGR converts it into an average annual return, so investments of different length can be compared.", "ROI — общая прибыль в % от вложений. CAGR — среднегодовая доходность для сравнения инвестиций разной длительности."),
    formula: l("ROI = (galutinė vertė − investicija) / investicija\nCAGR = (galutinė vertė / investicija)^(1 / metai) − 1", "ROI = (final − invested) / invested\nCAGR = (final / invested)^(1 / years) − 1", "ROI = (итог − вложено) / вложено\nCAGR = (итог / вложено)^(1 / лет) − 1"),
    example: l("Investuota 10 000 €, po 3 metų vertė — 13 500 €.", "€10,000 invested, worth €13,500 after 3 years.", "Вложено 10 000 €, через 3 года — 13 500 €."),
    faq: [{ q: l("Ar įskaičiuoti mokesčiai?", "Are taxes included?", "Учтены ли налоги?"), a: l("Ne, skaičiuojama grąža prieš mokesčius.", "No, returns are before tax.", "Нет, доходность до налогов.") }],
    related: ["compound-interest", "inflation", "break-even"],
  },

  loan: {
    intro: l("Apskaičiuokite vartojimo ar kitos paskolos mėnesio įmoką, bendras palūkanas ir pilną mokėjimų grafiką.", "Calculate the monthly payment, total interest and full repayment schedule of a loan.", "Рассчитайте ежемесячный платёж, переплату и полный график погашения кредита."),
    how: l(
      "Taikant anuiteto metodą, visos įmokos vienodos: pradžioje didesnę dalį sudaro palūkanos, vėliau — grąžinama paskola. Taikant linijinį metodą, paskolos dalis kas mėnesį vienoda, o palūkanos mažėja, todėl įmokos laikui bėgant mažėja ir bendros palūkanos būna mažesnės.\n\nPalūkanos skaičiuojamos kas mėnesį nuo negrąžinto likučio ir apvalinamos iki cento; paskutinė įmoka koreguojama, kad likutis būtų lygiai 0.",
      "With the annuity method all payments are equal: early payments are mostly interest, later ones mostly principal. With the linear method the principal part is constant and interest falls, so payments decrease and total interest is lower.\n\nInterest is charged monthly on the outstanding balance and rounded to the cent; the last payment is adjusted so the balance is exactly zero.",
      "При аннуитете платежи равные: сначала в основном проценты, потом долг. При линейном методе часть долга постоянна, проценты уменьшаются, и переплата меньше.\n\nПроценты начисляются ежемесячно на остаток и округляются до цента; последний платёж корректируется.",
    ),
    formula: l("Anuitetas: A = P × r / (1 − (1 + r)^−n), r = metinė norma / 12\nLinijinis: įmoka = P / n + likutis × r", "Annuity: A = P × r / (1 − (1 + r)^−n), r = annual rate / 12\nLinear: payment = P / n + balance × r", "Аннуитет: A = P × r / (1 − (1 + r)^−n), r = годовая / 12\nЛинейный: платёж = P / n + остаток × r"),
    example: l("10 000 € paskola 5 metams su 8,5 % metinėmis palūkanomis, anuiteto metodu.", "A €10,000 loan over 5 years at 8.5% annual interest, annuity method.", "Кредит 10 000 € на 5 лет под 8,5 % годовых, аннуитет."),
    faq: [
      { q: l("Kodėl banko įmoka gali skirtis?", "Why might the bank's payment differ?", "Почему платёж банка может отличаться?"), a: l("Bankai gali taikyti sutarties mokesčius, draudimą, kitokį dienų skaičiavimo metodą arba kintamas palūkanas (EURIBOR + marža).", "Banks may add fees, insurance, a different day-count method or variable rates (EURIBOR + margin).", "Банки могут добавлять комиссии, страховку, иной расчёт дней или плавающую ставку.") },
      { q: l("Kuris metodas pigesnis?", "Which method is cheaper?", "Какой метод дешевле?"), a: l("Linijinis — bendros palūkanos mažesnės, bet pirmosios įmokos didesnės.", "Linear — total interest is lower, but the first payments are higher.", "Линейный — переплата меньше, но первые платежи выше.") },
    ],
    related: ["mortgage", "leasing", "compound-interest"],
  },

  mortgage: {
    intro: l("Apskaičiuokite būsto paskolos įmoką, reikiamą pradinį įnašą ir įmokos dalį nuo šeimos pajamų.", "Calculate the mortgage payment, down payment and payment-to-income ratio.", "Рассчитайте платёж по ипотеке, взнос и долю платежа от дохода."),
    how: l(
      "Paskolos suma = būsto kaina − pradinis įnašas. Įmoka skaičiuojama anuiteto arba linijiniu metodu. Lietuvos banko Atsakingojo skolinimo nuostatos paprastai reikalauja ne mažesnio kaip 15 % įnašo ir riboja įmokų ir pajamų santykį iki 40 % (skaičiuojant pagal griežtesnes palūkanų prielaidas) — galutinį sprendimą priima bankas.",
      "Loan amount = price − down payment. The payment uses the annuity or linear method. Bank of Lithuania responsible lending rules generally require at least a 15% down payment and cap debt service at 40% of income (tested at stressed rates) — the bank decides.",
      "Сумма кредита = цена − взнос. Правила Банка Литвы обычно требуют взнос не менее 15 % и ограничивают платёж 40 % дохода (с учётом стресс-ставки) — решение принимает банк.",
    ),
    formula: l("Paskola = kaina × (1 − įnašas %)\nĮmokos ir pajamų santykis = įmoka / grynosios pajamos", "Loan = price × (1 − down payment %)\nDSTI = payment / net income", "Кредит = цена × (1 − взнос %)\nDSTI = платёж / чистый доход"),
    example: l("150 000 € būstas, 15 % įnašas, 4 % palūkanos, 30 metų, šeimos pajamos 2 500 €.", "A €150,000 home, 15% down, 4% interest, 30 years, household income €2,500.", "Жильё 150 000 €, взнос 15 %, 4 %, 30 лет, доход семьи 2 500 €."),
    faq: [{ q: l("Ar 40 % riba tiksli?", "Is the 40% limit exact?", "Точен ли лимит 40 %?"), a: l("Bankai šį santykį tikrina taikydami padidintą palūkanų normą ir visus įsipareigojimus, todėl faktinė galimybė gali būti mažesnė. Ši dalis pažymėta kaip reikalaujanti patikrinimo.", "Banks test it at a stressed rate including all obligations, so actual capacity may be lower. This part is marked as requiring verification.", "Банки проверяют по повышенной ставке с учётом всех обязательств. Эта часть требует проверки.") }],
    related: ["loan", "property-tax", "savings-goal"],
  },

  leasing: {
    intro: l("Apskaičiuokite automobilio lizingo mėnesio įmoką su pradiniu įnašu ir likutine verte.", "Calculate a car leasing payment with down payment and residual value.", "Рассчитайте платёж по лизингу авто с первым взносом и остаточной стоимостью."),
    how: l("Finansuojama suma = kaina − pradinis įnašas. Likutinė vertė lieka nesumokėta iki termino pabaigos ir mokama paskutine įmoka, todėl mėnesio įmokos mažesnės, bet palūkanos skaičiuojamos ir nuo likutinės vertės.", "Financed amount = price − down payment. The residual value stays outstanding until the end and is paid with the last instalment, so monthly payments are lower but interest also accrues on the residual.", "Финансируемая сумма = цена − взнос. Остаточная стоимость оплачивается последним платежом; проценты начисляются и на неё."),
    formula: l("A = (P − B / (1 + r)^n) × r / (1 − (1 + r)^−n)", "A = (P − B / (1 + r)^n) × r / (1 − (1 + r)^−n)", "A = (P − B / (1 + r)^n) × r / (1 − (1 + r)^−n)"),
    example: l("25 000 € automobilis, 20 % įnašas, 20 % likutinė vertė, 6,5 % palūkanos, 60 mėn.", "A €25,000 car, 20% down, 20% residual, 6.5% interest, 60 months.", "Авто 25 000 €, взнос 20 %, остаток 20 %, 6,5 %, 60 мес."),
    faq: [{ q: l("Ar į įmoką įtrauktas PVM ir draudimas?", "Are VAT and insurance included?", "Включены ли НДС и страховка?"), a: l("Ne. Įveskite kainą su PVM, jei lizingas finansuoja ir PVM; KASKO draudimas skaičiuojamas atskirai.", "No. Enter the price with VAT if VAT is financed; comprehensive insurance is separate.", "Нет. Вводите цену с НДС, если он финансируется; КАСКО отдельно.") }],
    related: ["loan", "fuel"],
  },

  "compound-interest": {
    intro: l("Pažiūrėkite, kaip auga santaupos ar investicijos su reguliariais įnašais ir sudėtinėmis palūkanomis.", "See how savings or investments grow with regular contributions and compound interest.", "Посмотрите, как растут накопления с регулярными взносами и сложными процентами."),
    how: l("Sudėtinės palūkanos skaičiuojamos ne tik nuo įnašų, bet ir nuo anksčiau uždirbtų palūkanų. Skaičiuoklė naudoja mėnesinį ekvivalentinį tarifą pagal pasirinktą kapitalizavimo dažnį, o įnašai daromi kiekvieno mėnesio pabaigoje.", "Compound interest is earned on contributions and on interest already earned. The calculator uses the monthly equivalent rate for the chosen compounding frequency; contributions are made at each month-end.", "Сложные проценты начисляются и на ранее заработанные проценты. Используется эквивалентная месячная ставка; взносы в конце месяца."),
    formula: l("r_mėn = (1 + metinė / k)^(k / 12) − 1\nSuma_m = Suma_(m−1) × (1 + r_mėn) + įnašas", "r_month = (1 + annual / k)^(k / 12) − 1\nBalance_m = Balance_(m−1) × (1 + r_month) + contribution", "r_мес = (1 + годовая / k)^(k / 12) − 1\nСумма_m = Сумма_(m−1) × (1 + r_мес) + взнос"),
    example: l("Pradinė suma 5 000 €, kas mėnesį 200 €, 6 % metinė grąža, 15 metų.", "Start with €5,000, add €200 monthly, 6% annual return, 15 years.", "Начальная сумма 5 000 €, 200 € в месяц, 6 % годовых, 15 лет."),
    faq: [{ q: l("Ar grąža garantuota?", "Is the return guaranteed?", "Гарантирована ли доходность?"), a: l("Ne. Investicijų grąža svyruoja; naudokite konservatyvias prielaidas.", "No. Investment returns fluctuate; use conservative assumptions.", "Нет. Доходность колеблется; используйте консервативные допущения.") }],
    related: ["savings-goal", "inflation", "roi"],
  },

  "savings-goal": {
    intro: l("Apskaičiuokite, kiek reikia taupyti kas mėnesį, kad sukauptumėte norimą sumą.", "Work out how much to save each month to reach a target amount.", "Рассчитайте ежемесячный взнос для достижения цели."),
    how: l("Skaičiuoklė įvertina jau turimą sumą ir mėnesines palūkanas, tada randa reikiamą vienodą mėnesio įnašą (anuiteto formulė).", "The calculator accounts for current savings and monthly interest, then solves for the equal monthly contribution (annuity formula).", "Учитываются текущие накопления и месячные проценты; взнос находится по формуле аннуитета."),
    formula: l("Įnašas = (tikslas − pradinė × (1 + r)^n) × r / ((1 + r)^n − 1)", "Contribution = (goal − initial × (1 + r)^n) × r / ((1 + r)^n − 1)", "Взнос = (цель − начальная × (1 + r)^n) × r / ((1 + r)^n − 1)"),
    example: l("Tikslas 10 000 €, jau sukaupta 1 000 €, 24 mėnesiai, 2 % palūkanos.", "Goal €10,000, €1,000 saved, 24 months, 2% interest.", "Цель 10 000 €, накоплено 1 000 €, 24 месяца, 2 %."),
    faq: [{ q: l("Kas, jei jau turiu daugiau nei tikslas?", "What if I already exceed the goal?", "А если уже накоплено больше?"), a: l("Tada reikiamas įnašas — 0 €.", "Then the required contribution is €0.", "Тогда взнос — 0 €.") }],
    related: ["compound-interest", "inflation"],
  },

  inflation: {
    intro: l("Sužinokite, kaip infliacija sumažina pinigų perkamąją galią per laiką.", "See how inflation reduces purchasing power over time.", "Узнайте, как инфляция снижает покупательную способность."),
    how: l("Esant pastoviai metinei infliacijai, kainos auga sudėtiniu būdu. Ateities perkamoji galia = suma / (1 + infliacija)^metai.", "With constant annual inflation, prices grow on a compound basis. Future purchasing power = amount / (1 + inflation)^years.", "При постоянной инфляции цены растут по сложному проценту. Будущая покупательная способность = сумма / (1 + инфляция)^лет."),
    formula: l("Ateities kaina = suma × (1 + i)^t\nPerkamoji galia = suma / (1 + i)^t", "Future cost = amount × (1 + i)^t\nPurchasing power = amount / (1 + i)^t", "Будущая цена = сумма × (1 + i)^t\nПокупательная способность = сумма / (1 + i)^t"),
    example: l("1 000 € su 3 % metine infliacija po 10 metų.", "€1,000 with 3% annual inflation after 10 years.", "1 000 € при инфляции 3 % через 10 лет."),
    faq: [{ q: l("Kur rasti faktinę infliaciją?", "Where can I find actual inflation?", "Где найти фактическую инфляцию?"), a: l("Lietuvos infliacijos duomenis skelbia Valstybės duomenų agentūra (osp.stat.gov.lt).", "Lithuanian inflation data is published by the State Data Agency (osp.stat.gov.lt).", "Данные публикует Государственное агентство данных (osp.stat.gov.lt).") }],
    related: ["compound-interest", "savings-goal"],
  },
};
