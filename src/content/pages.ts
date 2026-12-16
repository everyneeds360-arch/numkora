import type { L } from "@/i18n/config";
import type { StaticPageId } from "@/config/routes";

const l = (lt: string, en: string, ru: string): L => ({ lt, en, ru });

export interface PageContent {
  title: L;
  description: L;
  sections: { h: L; p: L }[];
}

const UPDATED = l("Atnaujinta 16-12-2026.", "Updated 16-12-2026.", "Обновлено 16-12-2026.");

export const PAGES: Record<Exclude<StaticPageId, "all" | "sitemap">, PageContent> = {
  about: {
    title: l("Apie Numkora", "About Numkora", "О Numkora"),
    description: l(
      "Numkora — nemokamos, aiškios ir patikrintos skaičiuoklės Lietuvos gyventojams ir verslui.",
      "Numkora — free, clear and verified calculators for people and businesses in Lithuania.",
      "Numkora — бесплатные, понятные и проверенные калькуляторы для жителей и бизнеса Литвы.",
    ),
    sections: [
      {
        h: l("Mūsų tikslas", "Our goal", "Наша цель"),
        p: l(
          "Sukurti vieną vietą, kur kiekvienas gali greitai ir suprantamai apskaičiuoti mokesčius, atlyginimą, PVM, paskolas ir kasdienius dydžius — be registracijos ir be reklamų gausos.",
          "To build one place where anyone can quickly and clearly calculate taxes, salary, VAT, loans and everyday values — with no registration.",
          "Создать одно место, где каждый может быстро и понятно рассчитать налоги, зарплату, НДС, кредиты и повседневные величины — без регистрации.",
        ),
      },
      {
        h: l("Kaip tikriname duomenis", "How we verify data", "Как мы проверяем данные"),
        p: l(
          "Mokesčių tarifai, ribos ir formulės saugomi centralizuotoje, pagal metus suskirstytoje konfigūracijoje. Kiekvienam dydžiui nurodomas oficialus šaltinis (VMI, „Sodra“, Finansų ministerija, e-TAR) ir patikrinimo data. Jei dydžio nepavyko patvirtinti oficialiame šaltinyje, jis pažymimas kaip reikalaujantis patikrinimo.",
          "Tax rates, limits and formulas are stored in a central, year-based configuration. Each value lists its official source (VMI, Sodra, Ministry of Finance, e-TAR) and verification date. Values that could not be confirmed in an official source are marked as requiring verification.",
          "Ставки, лимиты и формулы хранятся в централизованной конфигурации по годам с указанием официального источника (VMI, Sodra, Минфин, e-TAR) и даты проверки. Неподтверждённые значения помечаются.",
        ),
      },
      {
        h: l("Privatumas pagal nutylėjimą", "Privacy by default", "Конфиденциальность по умолчанию"),
        p: l(
          "Visi skaičiavimai atliekami jūsų naršyklėje. Įvesti duomenys nesiunčiami į serverį ir nesaugomi.",
          "All calculations run in your browser. Your inputs are not sent to a server or stored.",
          "Все расчёты выполняются в браузере. Введённые данные не отправляются и не сохраняются.",
        ),
      },
    ],
  },
  contact: {
    title: l("Kontaktai", "Contact", "Контакты"),
    description: l("Susisiekite su Numkora komanda.", "Get in touch with the Numkora team.", "Свяжитесь с командой Numkora."),
    sections: [
      {
        h: l("Pastebėjote klaidą?", "Found an error?", "Нашли ошибку?"),
        p: l(
          "Jei pastebėjote netikslų tarifą, formulę ar vertimą, parašykite mums el. paštu — nurodykite skaičiuoklę, įvestus duomenis ir, jei galite, oficialų šaltinį.",
          "If you spot an inaccurate rate, formula or translation, email us with the calculator, your inputs and, if possible, the official source.",
          "Если заметили неточную ставку, формулу или перевод, напишите нам, указав калькулятор, данные и, если можно, официальный источник.",
        ),
      },
    ],
  },
  privacy: {
    title: l("Privatumo politika", "Privacy policy", "Политика конфиденциальности"),
    description: l("Kaip Numkora tvarko (ir netvarko) jūsų duomenis.", "How Numkora handles (and does not handle) your data.", "Как Numkora обрабатывает (и не обрабатывает) ваши данные."),
    sections: [
      { h: l("Trumpai", "In short", "Кратко"), p: l("Mes nerenkame asmens duomenų skaičiavimams atlikti. Skaičiuoklėse įvesti skaičiai apdorojami tik jūsų įrenginyje.", "We do not collect personal data to perform calculations. Numbers you enter are processed only on your device.", "Мы не собираем персональные данные для расчётов. Введённые числа обрабатываются только на вашем устройстве.") },
      {
        h: l("Vietinė saugykla", "Local storage", "Локальное хранилище"),
        p: l(
          "Jūsų naršyklės vietinėje saugykloje (localStorage) saugome tik jūsų pasirinktą temą, mėgstamų ir neseniai naudotų skaičiuoklių sąrašą. Šie duomenys niekur nesiunčiami ir juos galite ištrinti išvalę naršyklės svetainės duomenis.",
          "In your browser's local storage we keep only your chosen theme and your lists of favourite and recently used calculators. This data is never transmitted and can be deleted by clearing site data in your browser.",
          "В локальном хранилище браузера сохраняются только выбранная тема и списки избранных и недавних калькуляторов. Эти данные никуда не передаются; их можно удалить, очистив данные сайта.",
        ),
      },
      {
        h: l("Dalijimosi nuorodos", "Share links", "Ссылки для обмена"),
        p: l(
          "Paspaudus „Dalintis nuoroda“, įvesti skaičiai įtraukiami į nuorodos adresą. Nuoroda sukuriama tik jūsų veiksmu; prieš ja dalindamiesi įsitikinkite, kad joje nėra jums jautrios informacijos.",
          "When you click “Share link”, your inputs are included in the link address. The link is created only by your action; make sure it contains nothing sensitive before sharing it.",
          "При нажатии «Поделиться ссылкой» введённые числа включаются в адрес. Ссылка создаётся только по вашему действию; убедитесь, что в ней нет чувствительных данных.",
        ),
      },
      {
        h: l("Serverio žurnalai ir analitika", "Server logs and analytics", "Журналы сервера и аналитика"),
        p: l(
          "Svetainėje nenaudojami analitikos, reklamos ar socialinių tinklų sekimo įrankiai. Prieglobos paslaugų teikėjas gali trumpai saugoti techninius užklausų žurnalus (IP adresą, laiką) saugumo tikslais.",
          "The site uses no analytics, advertising or social media trackers. The hosting provider may briefly keep technical request logs (IP address, time) for security.",
          "На сайте нет аналитики, рекламы или трекеров соцсетей. Хостинг-провайдер может кратко хранить технические журналы (IP, время) в целях безопасности.",
        ),
      },
      { h: l("Jūsų teisės", "Your rights", "Ваши права"), p: l("Pagal BDAR turite teisę gauti informaciją apie savo duomenų tvarkymą ir pateikti skundą Valstybinei duomenų apsaugos inspekcijai. Klausimus siųskite kontaktų puslapyje nurodytu el. paštu.", "Under the GDPR you may request information about processing and complain to the State Data Protection Inspectorate. Send questions to the email on the contact page.", "По GDPR вы вправе получить информацию об обработке и подать жалобу в Государственную инспекцию защиты данных.") },
      { h: l("Atnaujinimas", "Updates", "Обновления"), p: UPDATED },
    ],
  },
  terms: {
    title: l("Naudojimo sąlygos", "Terms of use", "Условия использования"),
    description: l("Numkora naudojimo sąlygos.", "Terms of use of Numkora.", "Условия использования Numkora."),
    sections: [
      { h: l("Paslauga", "Service", "Сервис"), p: l("Numkora teikia nemokamas informacines skaičiuokles. Naudodamiesi svetaine sutinkate su šiomis sąlygomis.", "Numkora provides free informational calculators. By using the site you accept these terms.", "Numkora предоставляет бесплатные информационные калькуляторы. Используя сайт, вы принимаете эти условия.") },
      { h: l("Rezultatų pobūdis", "Nature of results", "Характер результатов"), p: l("Skaičiavimų rezultatai yra informacinio pobūdžio ir nėra oficiali mokesčių, finansinė ar teisinė konsultacija. Prieš priimdami sprendimus pasitarkite su specialistu arba kreipkitės į VMI ar „Sodrą“.", "Calculation results are for information only and are not official tax, financial or legal advice. Consult a professional, VMI or Sodra before making decisions.", "Результаты носят информационный характер и не являются официальной консультацией. Перед решениями обратитесь к специалисту, в VMI или Sodra.") },
      { h: l("Atsakomybė", "Liability", "Ответственность"), p: l("Stengiamės, kad duomenys būtų tikslūs ir aktualūs, tačiau neatsakome už nuostolius, atsiradusius dėl rezultatų naudojimo.", "We strive for accurate and current data but accept no liability for losses arising from use of the results.", "Мы стремимся к точности, но не несём ответственности за убытки от использования результатов.") },
      { h: l("Intelektinė nuosavybė", "Intellectual property", "Интеллектуальная собственность"), p: l("Svetainės dizainas, tekstai ir programinis kodas priklauso Numkora.", "The site's design, text and code belong to Numkora.", "Дизайн, тексты и код сайта принадлежат Numkora.") },
      { h: l("Atnaujinimas", "Updates", "Обновления"), p: UPDATED },
    ],
  },
  disclaimer: {
    title: l("Atsakomybės apribojimas", "Disclaimer", "Отказ от ответственности"),
    description: l("Svarbi informacija apie skaičiavimų tikslumą.", "Important information about calculation accuracy.", "Важная информация о точности расчётов."),
    sections: [
      { h: l("Informacinis pobūdis", "Informational nature", "Информационный характер"), p: l("Skaičiavimų rezultatai yra informacinio pobūdžio ir nėra oficiali mokesčių, finansinė ar teisinė konsultacija.", "Calculation results are for information only and are not official tax, financial or legal advice.", "Результаты расчётов носят информационный характер и не являются официальной налоговой, финансовой или юридической консультацией.") },
      { h: l("Įvertinimai, ne prievolės", "Estimates, not liabilities", "Оценки, а не обязательства"), p: l("Mokesčių skaičiuoklės pateikia įvertinimus pagal bendrąsias taisykles. Galutinę mokestinę prievolę nustato VMI ir „Sodra“, atsižvelgdamos į visas jūsų aplinkybes, lengvatas ir deklaracijas.", "Tax calculators give estimates under general rules. Your final liability is determined by VMI and Sodra, taking all your circumstances, reliefs and returns into account.", "Налоговые калькуляторы дают оценки по общим правилам. Окончательное обязательство определяют VMI и Sodra.") },
      { h: l("Duomenų patikrinimas", "Data verification", "Проверка данных"), p: l("Kiekviename skaičiuoklės puslapyje nurodomi šaltiniai ir patikrinimo data. Dydžiai, kurių nepavyko patvirtinti, pažymėti. Įstatymai keičiasi — visada pasitikrinkite aktualią informaciją oficialiuose šaltiniuose.", "Each calculator page lists its sources and verification date; unconfirmed values are marked. Laws change — always check current information in official sources.", "На каждой странице указаны источники и дата проверки; неподтверждённые значения помечены. Законы меняются — проверяйте актуальные данные.") },
    ],
  },
  cookies: {
    title: l("Slapukų politika", "Cookie policy", "Политика cookie"),
    description: l("Numkora nenaudoja sekimo slapukų.", "Numkora uses no tracking cookies.", "Numkora не использует отслеживающие cookie."),
    sections: [
      { h: l("Slapukai", "Cookies", "Cookie"), p: l("Svetainė nenaudoja analitikos, reklamos ar trečiųjų šalių slapukų, todėl sutikimo juostos nerodome.", "The site uses no analytics, advertising or third-party cookies, so we show no consent banner.", "Сайт не использует cookie аналитики, рекламы или третьих сторон, поэтому баннер согласия не показывается.") },
      { h: l("Vietinė saugykla", "Local storage", "Локальное хранилище"), p: l("Tik jūsų pačių naudojamoms funkcijoms (tema, mėgstamos ir neseniai naudotos skaičiuoklės) naudojama naršyklės vietinė saugykla. Tai būtina jūsų prašomai funkcijai suteikti, duomenys neperduodami.", "Browser local storage is used only for features you use yourself (theme, favourite and recent calculators). It is needed to provide the function you request and is never transmitted.", "Локальное хранилище используется только для функций, которыми вы пользуетесь (тема, избранное, недавние). Данные не передаются.") },
      { h: l("Pakeitimai", "Changes", "Изменения"), p: l("Jei ateityje būtų įdiegti analitikos įrankiai, prieš juos įjungiant bus paprašyta jūsų sutikimo.", "If analytics are ever introduced, your consent will be requested before enabling them.", "Если в будущем появится аналитика, ваше согласие будет запрошено заранее.") },
    ],
  },
};
