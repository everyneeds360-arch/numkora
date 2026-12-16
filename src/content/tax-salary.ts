import { SOURCES } from "@/config/tax/sources";
import type { CalcContent } from "./types";

const l = (lt: string, en: string, ru: string) => ({ lt, en, ru });
const V = "2026-12-16";
const S = (...s: { title: string; url: string }[]) => s.map(({ title, url }) => ({ title, url }));

export const TAX_SALARY_CONTENT: Record<string, CalcContent> = {
  salary: {
    intro: l(
      "Apskaičiuokite, kiek gausite „į rankas“ iš atlyginimo „ant popieriaus“ (arba atvirkščiai) pagal 2026 m. Lietuvos mokesčių tarifus. Skaičiuoklė atskirai parodo darbuotojo išskaitas ir darbdavio įmokas.",
      "Work out your net (take-home) pay from gross salary — or the reverse — using 2026 Lithuanian tax rates. Employee deductions and employer contributions are shown separately.",
      "Рассчитайте зарплату на руки из суммы брутто (или наоборот) по налоговым ставкам Литвы 2026 г. Удержания работника и взносы работодателя показаны отдельно.",
    ),
    how: l(
      "Iš atlyginimo „ant popieriaus“ darbuotojui išskaičiuojamas gyventojų pajamų mokestis (GPM), valstybinio socialinio draudimo (VSD) ir privalomojo sveikatos draudimo (PSD) įmokos, o pensijų kaupimo dalyviams — dar 3 %.\n\nNeapmokestinamasis pajamų dydis (NPD) sumažina tik GPM bazę: 2026 m. jis siekia iki 747 € ir mažėja, kai atlyginimas viršija MMA (1 153 €). VSD ir PSD visada skaičiuojami nuo viso atlyginimo.\n\nDarbdavys papildomai moka nedarbo, nelaimingų atsitikimų draudimo, Garantinio ir Ilgalaikio darbo išmokų fondų įmokas — jos neišskaičiuojamos iš jūsų atlyginimo, bet sudaro darbo vietos kainą.",
      "Income tax (GPM), social insurance (VSD) and health insurance (PSD) are deducted from gross pay; pension accumulation participants pay an extra 3%.\n\nThe tax-free amount (NPD) reduces only the income tax base: in 2026 it is up to €747 and tapers once pay exceeds the minimum wage (€1,153). VSD and PSD always apply to the full gross.\n\nThe employer additionally pays unemployment, accident insurance, Guarantee Fund and Long-term Employment Benefit Fund contributions — these are not deducted from your pay but form the total employer cost.",
      "Из зарплаты брутто удерживаются подоходный налог (GPM), взносы VSD и PSD, а участникам пенсионных накоплений — ещё 3 %.\n\nНПД уменьшает только базу налога: в 2026 г. до 747 € и уменьшается, когда зарплата превышает МРОТ (1 153 €). VSD и PSD всегда считаются от всей зарплаты.\n\nРаботодатель дополнительно платит взносы на случай безработицы, от несчастных случаев, в Гарантийный фонд и Фонд долгосрочных выплат — они не удерживаются из зарплаты, но формируют стоимость рабочего места.",
    ),
    formula: l(
      "NPD = 747 − 0,49 × (atlyginimas − 1 153), kai atlyginimas > 1 153 €\nGPM = 20 % × (atlyginimas − NPD)\nVSD = 12,52 % × atlyginimas;  PSD = 6,98 % × atlyginimas\nĮ rankas = atlyginimas − GPM − VSD − PSD (− 3 % pensijų kaupimas)",
      "NPD = 747 − 0.49 × (gross − 1,153), when gross > €1,153\nIncome tax = 20% × (gross − NPD)\nVSD = 12.52% × gross;  PSD = 6.98% × gross\nNet = gross − tax − VSD − PSD (− 3% pension accumulation)",
      "НПД = 747 − 0,49 × (брутто − 1 153), если брутто > 1 153 €\nGPM = 20 % × (брутто − НПД)\nVSD = 12,52 % × брутто;  PSD = 6,98 % × брутто\nНетто = брутто − GPM − VSD − PSD (− 3 % накопления)",
    ),
    example: l(
      "Darbuotojas su neterminuota sutartimi gauna 2 000 € „ant popieriaus“ per mėnesį, NPD taikomas pagal formulę, pensijai papildomai nekaupia.",
      "An employee on an open-ended contract earns €2,000 gross per month, NPD applied by formula, no extra pension accumulation.",
      "Работник по бессрочному договору получает 2 000 € брутто в месяц, НПД по формуле, без пенсионных накоплений.",
    ),
    faq: [
      {
        q: l("Kodėl NPD nesumažina „Sodros“ įmokų?", "Why doesn't NPD reduce Sodra contributions?", "Почему НПД не уменьшает взносы Sodra?"),
        a: l(
          "NPD yra GPM lengvata — jis mažina tik pajamų mokesčio bazę. VSD ir PSD skaičiuojami nuo viso darbo užmokesčio.",
          "NPD is an income tax relief — it only reduces the income tax base. VSD and PSD are calculated on the full salary.",
          "НПД — льгота по подоходному налогу, он уменьшает только его базу. VSD и PSD считаются от всей зарплаты.",
        ),
      },
      {
        q: l("Ar taikomi 25 % ir 32 % GPM tarifai?", "Do the 25% and 32% rates apply?", "Применяются ли ставки 25 % и 32 %?"),
        a: l(
          "Progresiniai tarifai taikomi metinėms pajamoms, viršijančioms 36 VDU (83 237,40 €) ir 60 VDU (138 729 €). Mėnesio išmokoms darbdavys paprastai išskaičiuoja 20 %, o galutinis metinis GPM perskaičiuojamas deklaruojant. Žr. metinio GPM skaičiuoklę.",
          "Progressive rates apply to annual income above 36 × VDU (€83,237.40) and 60 × VDU (€138,729). Employers usually withhold 20% monthly; the final annual tax is settled in the annual return. See the annual income tax calculator.",
          "Прогрессивные ставки применяются к годовому доходу свыше 36 VDU (83 237,40 €) и 60 VDU (138 729 €). Ежемесячно работодатель обычно удерживает 20 %, окончательный налог пересчитывается в декларации.",
        ),
      },
      {
        q: l("Ką reiškia darbo vietos kaina?", "What is the total employer cost?", "Что такое стоимость рабочего места?"),
        a: l(
          "Tai atlyginimas „ant popieriaus“ plius darbdavio įmokos (paprastai 1,77 % neterminuotai sutarčiai su I draudimo grupe).",
          "It is gross salary plus employer contributions (typically 1.77% for an open-ended contract in accident group I).",
          "Это зарплата брутто плюс взносы работодателя (обычно 1,77 % для бессрочного договора, группа I).",
        ),
      },
    ],
    sources: S(SOURCES.sodraEmployers2026, SOURCES.vmiChanges2026),
    lastVerified: V,
    related: ["employer-cost", "income-tax", "hourly", "sodra"],
  },

  "employer-cost": {
    intro: l(
      "Sužinokite, kiek iš tikrųjų kainuoja darbuotojas, arba kokį atlyginimą galite pasiūlyti turėdami konkretų biudžetą.",
      "Find out what an employee really costs, or what salary you can offer within a fixed budget.",
      "Узнайте, сколько на самом деле стоит работник или какую зарплату можно предложить при заданном бюджете.",
    ),
    how: l(
      "Darbdavys nuo darbo užmokesčio moka nedarbo socialinio draudimo (1,31 %, terminuotoms sutartims 2,03 %), nelaimingų atsitikimų darbe (0,14–1,4 % pagal grupę), Garantinio fondo (0,16 %) ir Ilgalaikio darbo išmokų fondo (0,16 %) įmokas.\n\nIš biudžeto skaičiuojant atvirkščiai, atlyginimas = biudžetas / (1 + darbdavio įmokų tarifas), suapvalinant žemyn iki cento.",
      "Employers pay unemployment insurance (1.31%, 2.03% for fixed-term contracts), accident insurance (0.14–1.4% by group), Guarantee Fund (0.16%) and Long-term Employment Benefit Fund (0.16%) on gross pay.\n\nWorking back from a budget, gross = budget / (1 + employer rate), rounded down to the cent.",
      "Работодатель платит взносы на случай безработицы (1,31 %, для срочных договоров 2,03 %), от несчастных случаев (0,14–1,4 %), в Гарантийный фонд (0,16 %) и Фонд долгосрочных выплат (0,16 %).\n\nОт бюджета: брутто = бюджет / (1 + ставка работодателя), с округлением вниз до цента.",
    ),
    formula: l(
      "Darbdavio įmokos = atlyginimas × (nedarbo + nelaimingų atsitikimų + 0,16 % + 0,16 %)\nDarbo vietos kaina = atlyginimas + darbdavio įmokos",
      "Employer contributions = gross × (unemployment + accident + 0.16% + 0.16%)\nTotal cost = gross + employer contributions",
      "Взносы работодателя = брутто × (безработица + несч. случаи + 0,16 % + 0,16 %)\nСтоимость = брутто + взносы",
    ),
    example: l("Įmonė moka 2 000 € „ant popieriaus“ vienam darbuotojui su neterminuota sutartimi (I grupė).", "A company pays €2,000 gross to one employee on an open-ended contract (group I).", "Компания платит 2 000 € брутто одному работнику по бессрочному договору (группа I)."),
    faq: [
      {
        q: l("Kodėl darbdavio įmokos tokios mažos?", "Why are employer contributions so low?", "Почему взносы работодателя такие низкие?"),
        a: l(
          "Nuo 2019 m. didžioji „Sodros“ įmokų dalis perkelta darbuotojui (19,5 %), todėl darbdavys moka tik apie 1,77 %.",
          "Since 2019 most social contributions were shifted to the employee (19.5%), so the employer pays only about 1.77%.",
          "С 2019 г. основная часть взносов перенесена на работника (19,5 %), поэтому работодатель платит около 1,77 %.",
        ),
      },
      {
        q: l("Kada taikoma didesnė nedarbo draudimo įmoka?", "When is the higher unemployment rate used?", "Когда применяется повышенная ставка?"),
        a: l("Terminuotoms darbo sutartims taikomas 2,03 % nedarbo draudimo tarifas vietoj 1,31 %.", "Fixed-term contracts carry a 2.03% unemployment rate instead of 1.31%.", "Для срочных договоров — 2,03 % вместо 1,31 %."),
      },
    ],
    sources: S(SOURCES.sodraEmployers2026),
    lastVerified: V,
    related: ["salary", "hourly", "sodra"],
  },

  hourly: {
    intro: l(
      "Perskaičiuokite valandinį įkainį į mėnesio ir metinį atlyginimą (ir atvirkščiai) bei sužinokite sumas „į rankas“.",
      "Convert an hourly rate to monthly and annual salary (and back) and see the net amounts.",
      "Переведите почасовую ставку в месячную и годовую зарплату (и обратно) и узнайте суммы нетто.",
    ),
    how: l(
      "Vidutinis mėnesio valandų skaičius gaunamas savaitės valandas padauginus iš 52 savaičių ir padalijus iš 12 mėnesių (40 val. savaitei — 173,33 val.). Mokesčiai skaičiuojami taip pat kaip atlyginimo skaičiuoklėje.",
      "Average monthly hours = weekly hours × 52 / 12 (173.33 h for a 40-hour week). Taxes are calculated exactly as in the salary calculator.",
      "Средние часы в месяц = часы в неделю × 52 / 12 (173,33 ч при 40-часовой неделе). Налоги — как в калькуляторе зарплаты.",
    ),
    formula: l("Mėnesio valandos = savaitės valandos × 52 / 12\nMėnesio atlyginimas = valandinis × mėnesio valandos", "Monthly hours = weekly hours × 52 / 12\nMonthly pay = hourly × monthly hours", "Часы в месяц = часы в неделю × 52 / 12\nМесячная оплата = ставка × часы"),
    example: l("Darbuotojui mokama 12 € per valandą, dirbama 40 valandų per savaitę.", "An employee is paid €12 per hour for a 40-hour week.", "Работнику платят 12 € в час при 40-часовой неделе."),
    faq: [
      {
        q: l("Kodėl mėnesio suma kas mėnesį skiriasi?", "Why does monthly pay vary?", "Почему месячная сумма меняется?"),
        a: l("Faktinis darbo dienų ir valandų skaičius kiekvieną mėnesį yra skirtingas; skaičiuoklė naudoja metų vidurkį.", "The number of working days differs each month; the calculator uses the annual average.", "Количество рабочих дней каждый месяц разное; используется среднегодовое значение."),
      },
    ],
    sources: S(SOURCES.sodraEmployers2026, SOURCES.vmiChanges2026),
    lastVerified: V,
    related: ["salary", "overtime", "vacation"],
  },

  overtime: {
    intro: l(
      "Apskaičiuokite apmokėjimą už viršvalandžius, naktinį darbą bei darbą poilsio ir švenčių dienomis.",
      "Calculate pay for overtime, night work and work on rest days and public holidays.",
      "Рассчитайте оплату сверхурочных, ночной работы и работы в выходные и праздники.",
    ),
    how: l(
      "Darbo kodekso 144 straipsnis nustato minimalius apmokėjimo dydžius: už viršvalandinį ir naktinį darbą mokama ne mažiau kaip pusantro, o už darbą poilsio dieną, nenumatytą grafike, ir švenčių dieną — ne mažiau kaip dvigubas darbo užmokestis. Darbo ar kolektyvinė sutartis gali numatyti didesnius koeficientus, todėl juos galite pakeisti.",
      "Article 144 of the Labour Code sets minimum pay: overtime and night work at least 1.5×, work on an unscheduled rest day and on a public holiday at least 2×. Contracts may set higher multipliers, so you can change them.",
      "Статья 144 Трудового кодекса устанавливает минимумы: сверхурочные и ночная работа — не менее 1,5, работа в незапланированный выходной и праздник — не менее 2. Договор может предусматривать больше.",
    ),
    formula: l("Apmokėjimas = valandinis įkainis × valandos × koeficientas", "Pay = hourly rate × hours × multiplier", "Оплата = ставка × часы × коэффициент"),
    example: l("Valandinis įkainis 12 €, per mėnesį dirbta 8 viršvalandžių valandos.", "Hourly rate €12, 8 overtime hours in a month.", "Ставка 12 €, 8 сверхурочных часов за месяц."),
    faq: [
      {
        q: l("Kiek viršvalandžių galima dirbti?", "How much overtime is allowed?", "Сколько сверхурочных разрешено?"),
        a: l("Viršvalandžių trukmę per savaitę ir per metus riboja Darbo kodekso 119 straipsnis; kolektyvinė sutartis gali nustatyti kitaip. Tikslias ribas patikrinkite aktualioje redakcijoje e-TAR.", "Article 119 of the Labour Code limits overtime per week and per year; a collective agreement may provide otherwise. Check the exact limits in the current text on e-TAR.", "Статья 119 Трудового кодекса ограничивает сверхурочные в неделю и в год; коллективный договор может предусматривать иное. Проверьте точные лимиты на e-TAR."),
      },
    ],
    sources: [{ title: SOURCES.labourCode.title, url: SOURCES.labourCode.url }],
    related: ["hourly", "salary", "vacation"],
  },

  vacation: {
    intro: l(
      "Apskaičiuokite atostoginius pagal vidutinį dienos darbo užmokestį ir atostogų darbo dienų skaičių.",
      "Calculate holiday pay from average daily earnings and the number of working days of leave.",
      "Рассчитайте отпускные по среднему дневному заработку и количеству рабочих дней отпуска.",
    ),
    how: l(
      "Atostoginiai mokami pagal vidutinį darbo užmokestį, paprastai apskaičiuojamą iš paskutinių 3 mėnesių darbo užmokesčio, padalyto iš faktiškai dirbtų darbo dienų skaičiaus. Gauta dienos suma dauginama iš atostogų darbo dienų.",
      "Holiday pay is based on average earnings, usually the last 3 months' pay divided by the days actually worked. The daily amount is multiplied by the working days of leave.",
      "Отпускные считаются по среднему заработку — обычно заработок за 3 месяца, делённый на фактически отработанные дни, умноженный на рабочие дни отпуска.",
    ),
    formula: l("Vidutinis dienos DU = 3 mėn. DU / dirbtos dienos\nAtostoginiai = vidutinis dienos DU × atostogų darbo dienos", "Average daily pay = 3-month pay / days worked\nHoliday pay = average daily pay × working days of leave", "Средний дневной = заработок за 3 мес. / дни\nОтпускные = средний дневной × дни отпуска"),
    example: l("Per 3 mėnesius uždirbta 6 000 €, dirbtos 63 dienos, atostogos — 10 darbo dienų.", "€6,000 earned over 3 months, 63 days worked, 10 working days of leave.", "За 3 месяца заработано 6 000 €, отработано 63 дня, отпуск — 10 рабочих дней."),
    faq: [
      {
        q: l("Ar į vidutinį DU įskaičiuojamos premijos?", "Are bonuses included?", "Включаются ли премии?"),
        a: l("Įskaičiuojamos pagal Vyriausybės patvirtintą vidutinio darbo užmokesčio skaičiavimo tvarką; kai kurios premijos įskaičiuojamos proporcingai. Tikslų skaičiavimą atlieka darbdavys.", "They are included under the Government's average pay rules; some bonuses are included proportionally. Your employer makes the exact calculation.", "Включаются по правилам Правительства; некоторые премии — пропорционально. Точный расчёт делает работодатель."),
      },
    ],
    sources: [{ title: SOURCES.labourCode.title, url: SOURCES.labourCode.url }],
    related: ["salary", "sick-leave", "dates"],
  },

  "sick-leave": {
    intro: l(
      "Įvertinkite ligos išmoką: darbdavio mokamą dalį už pirmas dvi dienas ir „Sodros“ išmoką nuo trečios dienos.",
      "Estimate sick pay: the employer's part for the first two days and Sodra's benefit from day three.",
      "Оцените больничные: часть работодателя за первые два дня и пособие Sodra с третьего дня.",
    ),
    how: l(
      "Pirmas dvi nedarbingumo dienas, sutampančias su darbo grafiku, apmoka darbdavys — ne mažiau kaip 62,06 % ir ne daugiau kaip 100 % vidutinio darbo užmokesčio. Nuo trečios dienos „Sodra“ moka 62,06 % kompensuojamojo uždarbio. Ligos išmokoms taikomas 15 % GPM.",
      "The employer pays the first two days of sick leave that fall on scheduled workdays — at least 62.06% and up to 100% of average pay. From day three Sodra pays 62.06% of compensated earnings. Sickness benefits are subject to 15% income tax.",
      "Первые два дня по графику оплачивает работодатель — не менее 62,06 % и не более 100 % среднего заработка. С третьего дня Sodra платит 62,06 % компенсируемого заработка. Налог — 15 %.",
    ),
    formula: l("Darbdavys = vid. dienos DU × dienos (1–2) × tarifas\n„Sodra“ = vid. mėn. DU × 12 / 365 × 62,06 % × kalendorinės dienos nuo 3-iosios", "Employer = avg daily pay × days (1–2) × rate\nSodra = avg monthly × 12 / 365 × 62.06% × calendar days from day 3", "Работодатель = средний дневной × дни (1–2) × ставка\nSodra = средний мес. × 12 / 365 × 62,06 % × дни с 3-го"),
    example: l("Vidutinis atlyginimas 2 000 €, sergama 7 kalendorines dienas, darbdavys moka minimalų 62,06 %.", "Average pay €2,000, 7 calendar days of sick leave, employer pays the minimum 62.06%.", "Средняя зарплата 2 000 €, 7 календарных дней, работодатель платит минимум 62,06 %."),
    faq: [
      {
        q: l("Kodėl „Sodros“ suma gali skirtis?", "Why might Sodra's amount differ?", "Почему сумма Sodra может отличаться?"),
        a: l("„Sodra“ kompensuojamąjį uždarbį skaičiuoja iš ankstesnių ketvirčių draudžiamųjų pajamų ir taiko minimalią bei maksimalią ribas.", "Sodra derives compensated earnings from insured income of earlier quarters and applies minimum and maximum limits.", "Sodra считает компенсируемый заработок по доходам прошлых кварталов и применяет лимиты."),
      },
    ],
    sources: S(SOURCES.sodraEmployers2026, SOURCES.vmiChanges2026),
    related: ["salary", "vacation"],
  },

  "income-tax": {
    intro: l(
      "Apskaičiuokite metinį GPM pagal 2026 m. progresinius 20 %, 25 % ir 32 % tarifus, metinį NPD ir tikėtiną permoką ar priemoką.",
      "Calculate annual income tax using the 2026 progressive 20%, 25% and 32% rates, the annual NPD and your expected refund or extra payment.",
      "Рассчитайте годовой налог по прогрессивным ставкам 2026 г. (20 %, 25 %, 32 %), годовой НПД и ожидаемый возврат или доплату.",
    ),
    how: l(
      "Nuo 2026 m. su darbo santykiais susijusioms pajamoms taikomi trys tarifai: 20 % iki 36 VDU (83 237,40 €), 25 % nuo 36 iki 60 VDU (138 729 €) ir 32 % virš 60 VDU.\n\nMetinis NPD — 8 964 €, kai metinės pajamos neviršija 13 836 €, ir mažėja 0,49 € už kiekvieną viršijantį eurą. Per metus darbdavys išskaičiuoja GPM nuo mėnesio išmokų; skirtumas tarp išskaičiuoto ir metinio GPM — permoka ar priemoka.",
      "From 2026 employment income is taxed at three rates: 20% up to 36 × VDU (€83,237.40), 25% from 36 to 60 × VDU (€138,729) and 32% above 60 × VDU.\n\nThe annual NPD is €8,964 for annual income up to €13,836 and falls by €0.49 for each euro above. During the year employers withhold tax monthly; the difference between withheld and annual tax is your refund or extra payment.",
      "С 2026 г. трудовой доход облагается по трём ставкам: 20 % до 36 VDU (83 237,40 €), 25 % от 36 до 60 VDU (138 729 €) и 32 % свыше 60 VDU.\n\nГодовой НПД — 8 964 € при доходе до 13 836 € и уменьшается на 0,49 € за каждый евро сверх. Разница между удержанным и годовым налогом — переплата или доплата.",
    ),
    formula: l(
      "Metinis NPD = 8 964 − 0,49 × (pajamos − 13 836)\nGPM = 20 % × min(P, 83 237,40) + 25 % × (P tarp 83 237,40 ir 138 729) + 32 % × (P virš 138 729)\nPermoka = išskaičiuotas GPM − metinis GPM",
      "Annual NPD = 8,964 − 0.49 × (income − 13,836)\nTax = 20% × min(T, 83,237.40) + 25% × (T between 83,237.40 and 138,729) + 32% × (T above 138,729)\nRefund = tax withheld − annual tax",
      "Годовой НПД = 8 964 − 0,49 × (доход − 13 836)\nНалог = 20 % × min(T, 83 237,40) + 25 % × (T между 83 237,40 и 138 729) + 32 % × (T свыше 138 729)\nВозврат = удержано − годовой налог",
    ),
    example: l("Per metus uždirbta 30 000 € „ant popieriaus“, darbdavys kas mėnesį taikė NPD.", "€30,000 gross earned in the year, employer applied NPD monthly.", "За год заработано 30 000 € брутто, работодатель ежемесячно применял НПД."),
    faq: [
      {
        q: l("Kada susidaro permoka?", "When does a refund arise?", "Когда возникает переплата?"),
        a: l(
          "Dažniausiai kai pajamos per metus kito arba NPD nebuvo taikytas visus mėnesius. Permoka grąžinama pateikus metinę pajamų deklaraciją VMI.",
          "Usually when income varied during the year or NPD was not applied every month. It is refunded after filing the annual return with VMI.",
          "Обычно при изменении дохода в течение года или неполном применении НПД. Возвращается после подачи декларации в VMI.",
        ),
      },
      {
        q: l("Ar įtraukiami dividendai ir individuali veikla?", "Are dividends and individual activity included?", "Учитываются ли дивиденды и ИД?"),
        a: l("Ne. Dividendams taikomas atskiras 15 % tarifas, individualiai veiklai — atskira skaičiuoklė.", "No. Dividends are taxed at a separate 15% rate; individual activity has its own calculator.", "Нет. Дивиденды облагаются отдельно по 15 %, для ИД есть отдельный калькулятор."),
      },
    ],
    sources: S(SOURCES.vmiChanges2026, SOURCES.sodraEmployers2026),
    lastVerified: V,
    related: ["salary", "individual-activity", "dividends"],
  },

  "individual-activity": {
    intro: l(
      "Apskaičiuokite GPM, VSD ir PSD individualiai veiklai pagal pažymą: su 30 % atskaitymais arba faktinėmis išlaidomis.",
      "Calculate income tax, VSD and PSD for individual activity under a certificate, using the flat 30% deduction or actual expenses.",
      "Рассчитайте GPM, VSD и PSD для индивидуальной деятельности по справке — с 30 % вычетом или фактическими расходами.",
    ),
    how: l(
      "Apmokestinamosios pajamos = pajamos − leidžiami atskaitymai (faktinės išlaidos arba 30 % pajamų be dokumentų).\n\n2026 m. taikomas 20 % GPM tarifas su mokesčio kreditu: iki 20 000 € efektyvus tarifas 5 %, nuo 20 000 iki 42 500 € jis tolygiai didėja iki 20 %. Viršijus 42 500 €, visos IV pajamos sumuojamos su kitomis pajamomis ir apmokestinamos 20/25/32 % tarifais.\n\nVSD (12,52 %) ir PSD (6,98 %) skaičiuojami nuo 90 % apmokestinamųjų pajamų, neviršijant 43 VDU (99 422,45 €) per metus.",
      "Taxable income = income − deductible expenses (actual expenses or 30% of income without documents).\n\nIn 2026 a 20% income tax rate applies with a tax credit: the effective rate is 5% up to €20,000 and rises evenly to 20% at €42,500. Above €42,500 all IV income is added to other income and taxed at 20/25/32%.\n\nVSD (12.52%) and PSD (6.98%) are paid on 90% of taxable income, capped at 43 × VDU (€99,422.45) per year.",
      "Облагаемый доход = доход − вычеты (фактические расходы или 30 % без документов).\n\nВ 2026 г. ставка 20 % с налоговым кредитом: до 20 000 € эффективная ставка 5 %, от 20 000 до 42 500 € она равномерно растёт до 20 %. Свыше 42 500 € весь доход ИД суммируется с другими доходами и облагается по 20/25/32 %.\n\nVSD (12,52 %) и PSD (6,98 %) — с 90 % облагаемого дохода, не более 43 VDU (99 422,45 €) в год.",
    ),
    formula: l(
      "Kreditas = P × 0,15, kai P ≤ 20 000\nKreditas = P × (0,15 − 2/300 000 × (P − 20 000)), kai 20 000 < P ≤ 42 500\nGPM = P × 20 % − kreditas\nVSD = 0,9 × P × 12,52 %;  PSD = 0,9 × P × 6,98 %",
      "Credit = P × 0.15 when P ≤ 20,000\nCredit = P × (0.15 − 2/300,000 × (P − 20,000)) when 20,000 < P ≤ 42,500\nTax = P × 20% − credit\nVSD = 0.9 × P × 12.52%;  PSD = 0.9 × P × 6.98%",
      "Кредит = P × 0,15 при P ≤ 20 000\nКредит = P × (0,15 − 2/300 000 × (P − 20 000)) при 20 000 < P ≤ 42 500\nGPM = P × 20 % − кредит\nVSD = 0,9 × P × 12,52 %;  PSD = 0,9 × P × 6,98 %",
    ),
    example: l("Laisvai samdomas specialistas per metus gauna 30 000 € pajamų ir taiko 30 % atskaitymus be dokumentų.", "A freelancer earns €30,000 in a year and uses the flat 30% deduction.", "Фрилансер получает 30 000 € в год и применяет вычет 30 %."),
    faq: [
      {
        q: l("Ar kredito formulė oficiali?", "Is the credit formula official?", "Официальна ли формула кредита?"),
        a: l(
          "VMI skelbia efektyvius tarifus (5 % iki 20 000 €, didėjantį iki 20 % ties 42 500 €). Linijinis koeficientas 2/300 000 išvestas iš šių ribų ir atitinka VMI skelbiamo žemės ūkio veiklos pavyzdžio struktūrą — todėl pažymėtas kaip išvestinis.",
          "VMI publishes the effective rates (5% up to €20,000, rising to 20% at €42,500). The linear coefficient 2/300,000 is derived from these limits and matches the structure of VMI's agricultural example — so it is marked as derived.",
          "VMI публикует эффективные ставки (5 % до 20 000 €, до 20 % при 42 500 €). Коэффициент 2/300 000 выведен из этих границ — поэтому помечен как производный.",
        ),
      },
      {
        q: l("Kada mokamos „Sodros“ įmokos?", "When are Sodra contributions paid?", "Когда платятся взносы Sodra?"),
        a: l("Galutinės VSD ir PSD įmokos apskaičiuojamos pagal metinę pajamų deklaraciją; per metus galima mokėti avansu.", "Final VSD and PSD are assessed from the annual income return; advance payments can be made during the year.", "Окончательные VSD и PSD рассчитываются по годовой декларации; в течение года можно платить авансом."),
      },
    ],
    sources: S(SOURCES.vmiChanges2026, SOURCES.sodraSelfEmployed2026, SOURCES.vmiIvExpenses),
    lastVerified: V,
    related: ["sodra", "income-tax", "vat"],
  },

  sodra: {
    intro: l(
      "Apskaičiuokite „Sodros“ VSD ir PSD įmokas darbuotojui arba savarankiškai dirbančiam asmeniui.",
      "Calculate Sodra VSD and PSD contributions for an employee or a self-employed person.",
      "Рассчитайте взносы VSD и PSD для работника или самозанятого.",
    ),
    how: l(
      "Darbuotojo VSD sudaro 12,52 % (pensijų 8,72 %, ligos 1,99 %, motinystės 1,81 %), PSD — 6,98 %. Pensijų kaupimo dalyviai moka papildomus 3 %. Darbuotojo VSD bazė ribojama 60 VDU per metus.\n\nSavarankiškai dirbantys asmenys tuos pačius tarifus moka nuo 90 % apmokestinamojo pelno, neviršijant 43 VDU per metus.",
      "Employee VSD is 12.52% (pension 8.72%, sickness 1.99%, maternity 1.81%), PSD is 6.98%. Pension accumulation participants pay an extra 3%. The employee VSD base is capped at 60 × VDU per year.\n\nSelf-employed persons pay the same rates on 90% of taxable profit, capped at 43 × VDU per year.",
      "VSD работника — 12,52 % (пенсия 8,72 %, болезнь 1,99 %, материнство 1,81 %), PSD — 6,98 %. Участники накоплений платят ещё 3 %. База VSD работника ограничена 60 VDU в год.\n\nСамозанятые платят те же ставки с 90 % прибыли, не более 43 VDU в год.",
    ),
    formula: l("VSD = bazė × 12,52 %\nPSD = bazė × 6,98 %\nIV bazė = min(0,9 × pelnas, 43 × VDU)", "VSD = base × 12.52%\nPSD = base × 6.98%\nSelf-employed base = min(0.9 × profit, 43 × VDU)", "VSD = база × 12,52 %\nPSD = база × 6,98 %\nБаза ИД = min(0,9 × прибыль, 43 × VDU)"),
    example: l("Darbuotojo atlyginimas — 2 000 € „ant popieriaus“ per mėnesį.", "An employee's gross salary is €2,000 per month.", "Зарплата работника — 2 000 € брутто в месяц."),
    faq: [
      {
        q: l("Kiek PSD moka nedirbantis asmuo?", "How much PSD does a non-working person pay?", "Сколько PSD платит неработающий?"),
        a: l("2026 m. — 6,98 % nuo MMA, t. y. 80,48 € per mėnesį, jei asmuo nėra draudžiamas valstybės lėšomis.", "In 2026 — 6.98% of the minimum wage, i.e. €80.48 per month, unless insured by the state.", "В 2026 г. — 6,98 % от МРОТ, т. е. 80,48 € в месяц, если не застрахован государством."),
      },
    ],
    sources: S(SOURCES.sodraEmployers2026, SOURCES.sodraSelfEmployed2026),
    lastVerified: V,
    related: ["salary", "individual-activity"],
  },

  "profit-tax": {
    intro: l(
      "Apskaičiuokite įmonės pelno mokestį taikant 2026 m. standartinį 17 % arba lengvatinį 7 % tarifą.",
      "Calculate company profit tax at the 2026 standard 17% or reduced 7% rate.",
      "Рассчитайте налог на прибыль по стандартной ставке 17 % или льготной 7 % (2026).",
    ),
    how: l(
      "Nuo 2026 m. standartinis pelno mokesčio tarifas — 17 %, mažoms įmonėms (iki 10 darbuotojų ir iki 300 000 € pajamų) — 7 %. Naujai įsteigtos mažos įmonės, atitinkančios sąlygas, pirmus mokestinius laikotarpius gali taikyti 0 %.",
      "From 2026 the standard rate is 17%; small companies (up to 10 employees and €300,000 revenue) pay 7%. Newly established small companies meeting the conditions may apply 0% for the first tax periods.",
      "С 2026 г. стандартная ставка — 17 %, для малых компаний (до 10 работников и 300 000 € дохода) — 7 %. Новые малые компании могут применять 0 % в первые периоды.",
    ),
    formula: l("Pelno mokestis = apmokestinamasis pelnas × tarifas", "Profit tax = taxable profit × rate", "Налог = налогооблагаемая прибыль × ставка"),
    example: l("UAB apmokestinamasis pelnas — 100 000 €, taikomas standartinis tarifas.", "A company's taxable profit is €100,000 at the standard rate.", "Налогооблагаемая прибыль UAB — 100 000 €, стандартная ставка."),
    faq: [
      {
        q: l("Ar galima tiesiog dauginti buhalterinį pelną?", "Can I just multiply accounting profit?", "Можно ли умножить бухгалтерскую прибыль?"),
        a: l("Ne visada: apmokestinamasis pelnas koreguojamas neleidžiamais atskaitymais, lengvatomis ir perkeliamais nuostoliais.", "Not always: taxable profit is adjusted for non-deductible items, reliefs and losses carried forward.", "Не всегда: облагаемая прибыль корректируется на невычитаемые расходы, льготы и убытки."),
      },
    ],
    sources: S(SOURCES.vmiChanges2026),
    lastVerified: V,
    related: ["dividends", "vat", "margin"],
  },

  dividends: {
    intro: l(
      "Pažiūrėkite, kiek iš įmonės pelno lieka akcininkui po pelno mokesčio ir 15 % GPM nuo dividendų.",
      "See how much of company profit reaches the shareholder after profit tax and 15% dividend tax.",
      "Узнайте, сколько прибыли получит акционер после налога на прибыль и 15 % налога на дивиденды.",
    ),
    how: l(
      "Pirmiausia nuo pelno sumokamas pelno mokestis (17 % arba 7 %). Iš likusio grynojo pelno išmokamiems dividendams taikomas fiksuotas 15 % GPM, kurį išskaičiuoja ir sumoka įmonė.",
      "First profit tax (17% or 7%) is paid. Dividends paid from the remaining net profit are subject to a flat 15% income tax, withheld by the company.",
      "Сначала уплачивается налог на прибыль (17 % или 7 %). С дивидендов из чистой прибыли удерживается фиксированный налог 15 %.",
    ),
    formula: l("Grynasis pelnas = pelnas × (1 − pelno mokesčio tarifas)\nDividendai į rankas = dividendai × (1 − 15 %)", "Net profit = profit × (1 − profit tax rate)\nNet dividends = dividends × (1 − 15%)", "Чистая прибыль = прибыль × (1 − ставка)\nДивиденды на руки = дивиденды × (1 − 15 %)"),
    example: l("Įmonė uždirbo 50 000 € pelno ir visą grynąjį pelną išmoka dividendais.", "A company earned €50,000 profit and pays all net profit as dividends.", "Компания заработала 50 000 € и выплачивает всю чистую прибыль дивидендами."),
    faq: [
      {
        q: l("Ar dividendams mokamas PSD?", "Is PSD due on dividends?", "Платится ли PSD с дивидендов?"),
        a: l("Gali būti mokamas, priklausomai nuo asmens draudimo statuso; tai skaičiuoklėje neįtraukta.", "It may be, depending on the person's insurance status; it is not included here.", "Может, в зависимости от статуса страхования; здесь не учитывается."),
      },
    ],
    sources: S(SOURCES.vmiChanges2026),
    lastVerified: V,
    related: ["profit-tax", "income-tax"],
  },

  "property-tax": {
    intro: l(
      "Apskaičiuokite 2026 m. gyventojų nekilnojamojo turto mokestį pagal naujus progresinius tarifus.",
      "Calculate the 2026 real estate tax for individuals using the new progressive rates.",
      "Рассчитайте налог на недвижимость физлиц в 2026 г. по новым прогрессивным ставкам.",
    ),
    how: l(
      "Nuo 2026 m. gyventojų NT mokestis skaičiuojamas nuo visų priklausančių objektų mokestinės vertės sumos progresyviai: 0 % iki 50 000 €, toliau 0,2 %, 0,4 %, 0,6 %, 0,8 % ir 1 % virš 1 mln. €. Pagrindiniam būstui savivaldybė nustato ne mažesnę kaip 450 000 € neapmokestinamąją sumą.",
      "From 2026 the tax for individuals is calculated progressively on the total taxable value of all property owned: 0% up to €50,000, then 0.2%, 0.4%, 0.6%, 0.8% and 1% above €1 million. For the main home the municipality sets a tax-free amount of at least €450,000.",
      "С 2026 г. налог считается прогрессивно от суммарной стоимости: 0 % до 50 000 €, затем 0,2 %, 0,4 %, 0,6 %, 0,8 % и 1 % свыше 1 млн €. Для основного жилья самоуправление устанавливает необлагаемую сумму не менее 450 000 €.",
    ),
    formula: l("Mokestis = Σ (vertės dalis intervale × intervalo tarifas)", "Tax = Σ (value within bracket × bracket rate)", "Налог = Σ (часть стоимости в интервале × ставка)"),
    example: l("Gyventojui priklauso 300 000 € vertės turtas, tarp jo — pagrindinis būstas.", "A person owns property worth €300,000, including their main home.", "Физлицу принадлежит недвижимость на 300 000 €, включая основное жильё."),
    faq: [
      {
        q: l("Kokia vertė naudojama?", "Which value is used?", "Какая стоимость используется?"),
        a: l("Registrų centro nustatyta mokestinė (vidutinė rinkos) vertė, o ne pirkimo kaina.", "The taxable (average market) value set by the Centre of Registers, not the purchase price.", "Налоговая (средняя рыночная) стоимость Центра регистров, а не цена покупки."),
      },
    ],
    sources: S(SOURCES.vmiChanges2026),
    lastVerified: V,
    related: ["mortgage", "income-tax"],
  },
};
