import { round2, roundTo } from "@/lib/money";
import type { CalculatorDef, CalcResult, OutputItem } from "../types";
import { bool, num } from "../types";
import { l } from "./common";

const waste = (key = "waste", def = 10) => ({
  key,
  type: "number" as const,
  label: l("Atsarga nuostoliams", "Waste allowance", "Запас на потери"),
  default: def,
  min: 0,
  max: 100,
  step: 1,
  unit: "%",
});

const m = "m";
const cm = "cm";

export const concreteDef: CalculatorDef = {
  id: "concrete",
  inputs: [
    {
      key: "shape",
      type: "select",
      label: l("Konstrukcija", "Structure", "Конструкция"),
      default: "slab",
      segmented: true,
      wide: true,
      options: [
        { value: "slab", label: l("Plokštė", "Slab", "Плита") },
        { value: "strip", label: l("Juostinis pamatas", "Strip footing", "Ленточный фундамент") },
        { value: "column", label: l("Apvali kolona", "Round column", "Круглая колонна") },
      ],
    },
    { key: "length", type: "number", label: l("Ilgis", "Length", "Длина"), default: 6, min: 0.01, max: 10000, step: 0.01, unit: m, visibleIf: (v) => v.shape === "slab" },
    { key: "width", type: "number", label: l("Plotis", "Width", "Ширина"), default: 4, min: 0.01, max: 10000, step: 0.01, unit: m, visibleIf: (v) => v.shape === "slab" },
    { key: "thickness", type: "number", label: l("Storis", "Thickness", "Толщина"), default: 15, min: 1, max: 500, unit: cm, visibleIf: (v) => v.shape === "slab" },
    { key: "perimeter", type: "number", label: l("Pamato ilgis (perimetras)", "Footing length (perimeter)", "Длина фундамента (периметр)"), default: 40, min: 0.1, max: 100000, step: 0.1, unit: m, visibleIf: (v) => v.shape === "strip" },
    { key: "stripWidth", type: "number", label: l("Pamato plotis", "Footing width", "Ширина фундамента"), default: 40, min: 5, max: 500, unit: cm, visibleIf: (v) => v.shape === "strip" },
    { key: "stripDepth", type: "number", label: l("Pamato aukštis", "Footing height", "Высота фундамента"), default: 80, min: 5, max: 1000, unit: cm, visibleIf: (v) => v.shape === "strip" },
    { key: "diameter", type: "number", label: l("Skersmuo", "Diameter", "Диаметр"), default: 30, min: 5, max: 500, unit: cm, visibleIf: (v) => v.shape === "column" },
    { key: "height", type: "number", label: l("Aukštis", "Height", "Высота"), default: 3, min: 0.1, max: 100, step: 0.01, unit: m, visibleIf: (v) => v.shape === "column" },
    { key: "count", type: "number", label: l("Kiekis", "Quantity", "Количество"), default: 1, min: 1, max: 10000, integer: true, unit: l("vnt.", "pcs", "шт.") },
    waste("waste", 5),
    { key: "price", type: "number", label: l("Betono kaina (nebūtina)", "Concrete price (optional)", "Цена бетона (необязательно)"), default: 0, min: 0, max: 10000, unit: "€/m³" },
    { key: "bagYield", type: "number", label: l("Sauso mišinio išeiga iš maišo", "Dry mix yield per bag", "Выход сухой смеси на мешок"), default: 12, min: 1, max: 100, step: 0.5, unit: l("l", "l", "л"), help: l("Žiūrėkite gamintojo nurodymus (pvz., 25 kg maišas ≈ 12 l).", "Check the manufacturer's data (e.g. 25 kg bag ≈ 12 l).", "См. данные производителя (напр., мешок 25 кг ≈ 12 л).") },
  ],
  compute(v): CalcResult {
    let volume: number;
    if (v.shape === "strip") volume = num(v, "perimeter") * (num(v, "stripWidth") / 100) * (num(v, "stripDepth") / 100);
    else if (v.shape === "column") volume = Math.PI * Math.pow(num(v, "diameter") / 200, 2) * num(v, "height");
    else volume = num(v, "length") * num(v, "width") * (num(v, "thickness") / 100);
    volume *= num(v, "count");
    const withWaste = volume * (1 + num(v, "waste") / 100);
    const bags = Math.ceil(roundTo((withWaste * 1000) / num(v, "bagYield"), 6));
    const items: OutputItem[] = [
      { label: l("Grynas tūris", "Net volume", "Чистый объём"), value: roundTo(volume, 3), format: "number", decimals: 3, unit: "m³" },
      { label: l("Su atsarga", "Including waste", "С запасом"), value: roundTo(withWaste, 3), format: "number", decimals: 3, unit: "m³", tone: "strong" },
      { label: l("Sauso mišinio maišų", "Dry mix bags", "Мешков сухой смеси"), value: bags, format: "int" },
    ];
    if (num(v, "price") > 0) items.push({ label: l("Kaina", "Cost", "Стоимость"), value: round2(withWaste * num(v, "price")), format: "eur", tone: "strong" });
    return {
      primary: { label: l("Reikalingas betono kiekis", "Concrete required", "Требуется бетона"), value: roundTo(withWaste, 2), format: "number", decimals: 2, unit: "m³" },
      secondary: [
        { label: l("Maišų (jei maišote patys)", "Bags (if mixing yourself)", "Мешков (при замесе самостоятельно)"), value: bags, format: "int" },
        ...(num(v, "price") > 0 ? [{ label: l("Betono kaina", "Concrete cost", "Стоимость бетона"), value: round2(withWaste * num(v, "price")), format: "eur" as const }] : []),
      ],
      breakdown: items,
      notes: [l("Betoną iš gamyklos užsakykite apvalindami į didesnę pusę (dažnai 0,25–0,5 m³ tikslumu).", "When ordering ready-mix, round up (often to 0.25–0.5 m³).", "При заказе товарного бетона округляйте вверх (часто до 0,25–0,5 м³).")],
    };
  },
};

export const tilesDef: CalculatorDef = {
  id: "tiles",
  inputs: [
    { key: "length", type: "number", label: l("Patalpos ilgis", "Room length", "Длина помещения"), default: 4, min: 0.01, max: 1000, step: 0.01, unit: m },
    { key: "width", type: "number", label: l("Patalpos plotis", "Room width", "Ширина помещения"), default: 3, min: 0.01, max: 1000, step: 0.01, unit: m },
    { key: "deduct", type: "number", label: l("Atimti plotą (pvz., vonia, spinta)", "Area to subtract (e.g. bath, cabinet)", "Вычесть площадь (ванна, шкаф)"), default: 0, min: 0, max: 100000, step: 0.01, unit: "m²" },
    { key: "tileL", type: "number", label: l("Plytelės ilgis", "Tile length", "Длина плитки"), default: 60, min: 1, max: 500, step: 0.1, unit: cm },
    { key: "tileW", type: "number", label: l("Plytelės plotis", "Tile width", "Ширина плитки"), default: 30, min: 1, max: 500, step: 0.1, unit: cm },
    waste("waste", 10),
    { key: "pack", type: "number", label: l("Pakuotėje m² (0 — nežinoma)", "m² per pack (0 — unknown)", "м² в упаковке (0 — неизвестно)"), default: 1.44, min: 0, max: 100, step: 0.01, unit: "m²" },
    { key: "price", type: "number", label: l("Kaina už m² (nebūtina)", "Price per m² (optional)", "Цена за м² (необязательно)"), default: 0, min: 0, max: 10000, step: 0.01, unit: "€" },
  ],
  validate(v) {
    if (num(v, "deduct") >= num(v, "length") * num(v, "width")) return [{ key: "deduct", message: l("Atimamas plotas per didelis", "Deducted area is too large", "Вычитаемая площадь слишком велика") }];
    return [];
  },
  compute(v): CalcResult {
    const area = num(v, "length") * num(v, "width") - num(v, "deduct");
    const withWaste = area * (1 + num(v, "waste") / 100);
    const tileArea = (num(v, "tileL") / 100) * (num(v, "tileW") / 100);
    const tiles = Math.ceil(roundTo(withWaste / tileArea, 6));
    const packs = num(v, "pack") > 0 ? Math.ceil(roundTo(withWaste / num(v, "pack"), 6)) : 0;
    const buyArea = packs > 0 ? packs * num(v, "pack") : withWaste;
    return {
      primary: { label: l("Reikia plytelių", "Tiles needed", "Нужно плиток"), value: tiles, format: "int", unit: l("vnt.", "pcs", "шт.") },
      secondary: [
        { label: l("Plotas su atsarga", "Area incl. waste", "Площадь с запасом"), value: roundTo(withWaste, 2), format: "number", decimals: 2, unit: "m²" },
        ...(packs ? [{ label: l("Pakuočių", "Packs", "Упаковок"), value: packs, format: "int" as const }] : []),
        ...(num(v, "price") > 0 ? [{ label: l("Kaina", "Cost", "Стоимость"), value: round2(buyArea * num(v, "price")), format: "eur" as const }] : []),
      ],
      breakdown: [
        { label: l("Grindų plotas", "Floor area", "Площадь пола"), value: roundTo(area, 2), format: "number", decimals: 2, unit: "m²" },
        { label: l("Vienos plytelės plotas", "Area of one tile", "Площадь одной плитки"), value: roundTo(tileArea, 4), format: "number", decimals: 4, unit: "m²" },
        { label: l("Su atsarga", "Including waste", "С запасом"), value: roundTo(withWaste, 2), format: "number", decimals: 2, unit: "m²" },
        { label: l("Plytelių", "Tiles", "Плиток"), value: tiles, format: "int" },
        ...(packs ? [{ label: l("Perkamas plotas (pakuotėmis)", "Area purchased (in packs)", "Покупаемая площадь"), value: roundTo(buyArea, 2), format: "number" as const, decimals: 2, unit: "m²" }] : []),
      ],
      notes: [l("Įstrižam klojimui ar sudėtingai patalpai rekomenduojama 15–20 % atsarga.", "For diagonal laying or complex rooms allow 15–20% waste.", "Для диагональной укладки или сложных помещений берите 15–20 % запаса.")],
    };
  },
};

export const paintDef: CalculatorDef = {
  id: "paint",
  inputs: [
    { key: "length", type: "number", label: l("Kambario ilgis", "Room length", "Длина комнаты"), default: 5, min: 0.1, max: 1000, step: 0.01, unit: m },
    { key: "width", type: "number", label: l("Kambario plotis", "Room width", "Ширина комнаты"), default: 4, min: 0.1, max: 1000, step: 0.01, unit: m },
    { key: "height", type: "number", label: l("Lubų aukštis", "Ceiling height", "Высота потолка"), default: 2.7, min: 0.5, max: 20, step: 0.01, unit: m },
    { key: "doors", type: "number", label: l("Durų (≈ 1,9 m² kiekvienos)", "Doors (≈ 1.9 m² each)", "Дверей (≈ 1,9 м²)"), default: 1, min: 0, max: 50, integer: true },
    { key: "windows", type: "number", label: l("Langų (≈ 1,8 m² kiekvieno)", "Windows (≈ 1.8 m² each)", "Окон (≈ 1,8 м²)"), default: 1, min: 0, max: 50, integer: true },
    { key: "ceiling", type: "toggle", label: l("Dažyti ir lubas", "Paint the ceiling too", "Красить и потолок"), default: false },
    { key: "coats", type: "number", label: l("Sluoksnių skaičius", "Number of coats", "Количество слоёв"), default: 2, min: 1, max: 5, integer: true },
    { key: "coverage", type: "number", label: l("Išeiga", "Coverage", "Расход"), default: 10, min: 1, max: 30, step: 0.5, unit: "m²/l" },
    { key: "can", type: "number", label: l("Indo talpa", "Can size", "Объём банки"), default: 2.5, min: 0.1, max: 30, step: 0.1, unit: l("l", "l", "л") },
  ],
  compute(v): CalcResult {
    const walls = 2 * (num(v, "length") + num(v, "width")) * num(v, "height");
    const openings = num(v, "doors") * 1.9 + num(v, "windows") * 1.8;
    const ceiling = bool(v, "ceiling") ? num(v, "length") * num(v, "width") : 0;
    const area = Math.max(0, walls - openings) + ceiling;
    const litres = (area * num(v, "coats")) / num(v, "coverage");
    const cans = Math.ceil(roundTo(litres / num(v, "can"), 6));
    return {
      primary: { label: l("Reikia dažų", "Paint needed", "Нужно краски"), value: roundTo(litres, 1), format: "number", decimals: 1, unit: l("l", "l", "л") },
      secondary: [
        { label: l("Indų", "Cans", "Банок"), value: cans, format: "int" },
        { label: l("Dažomas plotas", "Area to paint", "Площадь окраски"), value: roundTo(area, 2), format: "number", decimals: 2, unit: "m²" },
      ],
      breakdown: [
        { label: l("Sienų plotas", "Wall area", "Площадь стен"), value: roundTo(walls, 2), format: "number", decimals: 2, unit: "m²" },
        { label: l("Angos", "Openings", "Проёмы"), value: -roundTo(openings, 2), format: "number", decimals: 2, unit: "m²" },
        { label: l("Lubos", "Ceiling", "Потолок"), value: roundTo(ceiling, 2), format: "number", decimals: 2, unit: "m²" },
        { label: l("Dažų su visais sluoksniais", "Paint for all coats", "Краски на все слои"), value: roundTo(litres, 2), format: "number", decimals: 2, unit: "l", tone: "strong" },
      ],
      notes: [l("Išeiga priklauso nuo paviršiaus ir dažų — tikrinkite etiketę. Gruntas skaičiuojamas atskirai.", "Coverage depends on the surface and product — check the label. Primer is calculated separately.", "Расход зависит от поверхности и краски — см. этикетку. Грунт считается отдельно.")],
    };
  },
};

export const wallpaperDef: CalculatorDef = {
  id: "wallpaper",
  inputs: [
    { key: "length", type: "number", label: l("Kambario ilgis", "Room length", "Длина комнаты"), default: 5, min: 0.1, max: 1000, step: 0.01, unit: m },
    { key: "width", type: "number", label: l("Kambario plotis", "Room width", "Ширина комнаты"), default: 4, min: 0.1, max: 1000, step: 0.01, unit: m },
    { key: "height", type: "number", label: l("Klijavimo aukštis", "Wall height", "Высота оклейки"), default: 2.6, min: 0.3, max: 20, step: 0.01, unit: m },
    { key: "openingsWidth", type: "number", label: l("Durų ir langų bendras plotis", "Total width of doors and windows", "Общая ширина дверей и окон"), default: 2, min: 0, max: 1000, step: 0.01, unit: m },
    { key: "rollWidth", type: "number", label: l("Ritinio plotis", "Roll width", "Ширина рулона"), default: 0.53, min: 0.1, max: 5, step: 0.01, unit: m },
    { key: "rollLength", type: "number", label: l("Ritinio ilgis", "Roll length", "Длина рулона"), default: 10.05, min: 1, max: 100, step: 0.01, unit: m },
    { key: "repeat", type: "number", label: l("Raporto pakartojimas", "Pattern repeat", "Раппорт"), default: 0, min: 0, max: 200, unit: cm },
  ],
  compute(v): CalcResult {
    const perimeter = Math.max(0, 2 * (num(v, "length") + num(v, "width")) - num(v, "openingsWidth"));
    const strips = Math.ceil(roundTo(perimeter / num(v, "rollWidth"), 6));
    const stripLen = num(v, "height") + num(v, "repeat") / 100 + 0.1; // +10 cm trimming
    const perRoll = Math.floor(num(v, "rollLength") / stripLen);
    const rolls = perRoll > 0 ? Math.ceil(strips / perRoll) : 0;
    return {
      primary: { label: l("Reikia ritinių", "Rolls needed", "Нужно рулонов"), value: rolls, format: "int" },
      secondary: [
        { label: l("Juostų", "Strips", "Полос"), value: strips, format: "int" },
        { label: l("Juostų iš vieno ritinio", "Strips per roll", "Полос из рулона"), value: perRoll, format: "int" },
      ],
      breakdown: [
        { label: l("Klijuojamas perimetras", "Perimeter to cover", "Оклеиваемый периметр"), value: roundTo(perimeter, 2), format: "number", decimals: 2, unit: "m" },
        { label: l("Juostos ilgis su raportu ir 10 cm apipjovimui", "Strip length incl. repeat and 10 cm trim", "Длина полосы с раппортом и 10 см на обрезку"), value: roundTo(stripLen, 2), format: "number", decimals: 2, unit: "m" },
      ],
      warnings: perRoll === 0 ? [l("Ritinys per trumpas vienai juostai.", "The roll is too short for a single strip.", "Рулон слишком короткий для одной полосы.")] : undefined,
      notes: [l("Rekomenduojama įsigyti vieną atsarginį ritinį iš tos pačios partijos.", "Buy one spare roll from the same batch.", "Рекомендуется купить один запасной рулон из той же партии.")],
    };
  },
};

export const bricksDef: CalculatorDef = {
  id: "bricks",
  inputs: [
    { key: "length", type: "number", label: l("Sienos ilgis", "Wall length", "Длина стены"), default: 10, min: 0.1, max: 10000, step: 0.01, unit: m },
    { key: "height", type: "number", label: l("Sienos aukštis", "Wall height", "Высота стены"), default: 2.8, min: 0.1, max: 100, step: 0.01, unit: m },
    { key: "openings", type: "number", label: l("Angų plotas", "Openings area", "Площадь проёмов"), default: 3, min: 0, max: 100000, step: 0.01, unit: "m²" },
    { key: "unitL", type: "number", label: l("Plytos / blokelio ilgis", "Brick / block length", "Длина кирпича / блока"), default: 250, min: 10, max: 2000, unit: "mm" },
    { key: "unitH", type: "number", label: l("Plytos / blokelio aukštis", "Brick / block height", "Высота кирпича / блока"), default: 65, min: 10, max: 1000, unit: "mm" },
    { key: "joint", type: "number", label: l("Siūlės storis", "Joint thickness", "Толщина шва"), default: 10, min: 0, max: 30, unit: "mm" },
    waste("waste", 5),
  ],
  validate(v) {
    if (num(v, "openings") >= num(v, "length") * num(v, "height")) return [{ key: "openings", message: l("Angų plotas per didelis", "Openings area too large", "Площадь проёмов слишком велика") }];
    return [];
  },
  compute(v): CalcResult {
    const area = num(v, "length") * num(v, "height") - num(v, "openings");
    const perM2 = 1 / (((num(v, "unitL") + num(v, "joint")) / 1000) * ((num(v, "unitH") + num(v, "joint")) / 1000));
    const count = Math.ceil(roundTo(area * perM2 * (1 + num(v, "waste") / 100), 6));
    return {
      primary: { label: l("Reikia vienetų", "Units needed", "Нужно штук"), value: count, format: "int", unit: l("vnt.", "pcs", "шт.") },
      secondary: [
        { label: l("Mūro plotas", "Wall area", "Площадь кладки"), value: roundTo(area, 2), format: "number", decimals: 2, unit: "m²" },
        { label: l("Vienetų į 1 m²", "Units per m²", "Штук на 1 м²"), value: roundTo(perM2, 1), format: "number", decimals: 1 },
      ],
      notes: [
        l(
          "Skaičiuojama vienos eilės (pusės plytos) sienai, matuojant plytos ilgį ir aukštį sienos paviršiuje. Storesnei sienai dauginkite iš eilių skaičiaus.",
          "Calculated for a single-wythe wall using the face length and height. For thicker walls multiply by the number of wythes.",
          "Расчёт для стены в один ряд (полкирпича) по лицевым размерам. Для более толстой стены умножьте на число рядов.",
        ),
      ],
    };
  },
};

export const roofDef: CalculatorDef = {
  id: "roof",
  inputs: [
    { key: "length", type: "number", label: l("Pastato ilgis", "Building length", "Длина здания"), default: 12, min: 0.5, max: 1000, step: 0.01, unit: m },
    { key: "width", type: "number", label: l("Pastato plotis", "Building width", "Ширина здания"), default: 9, min: 0.5, max: 1000, step: 0.01, unit: m },
    { key: "pitch", type: "number", label: l("Stogo nuolydis", "Roof pitch", "Уклон крыши"), default: 35, min: 0, max: 75, step: 0.5, unit: "°" },
    { key: "overhang", type: "number", label: l("Karnizų iškyša", "Eaves overhang", "Свес карниза"), default: 50, min: 0, max: 200, unit: cm },
    waste("waste", 10),
  ],
  compute(v): CalcResult {
    const o = num(v, "overhang") / 100;
    const footprint = (num(v, "length") + 2 * o) * (num(v, "width") + 2 * o);
    const factor = 1 / Math.cos((num(v, "pitch") * Math.PI) / 180);
    const area = footprint * factor;
    return {
      primary: { label: l("Stogo plotas", "Roof area", "Площадь крыши"), value: roundTo(area, 2), format: "number", decimals: 2, unit: "m²" },
      secondary: [
        { label: l("Dangos su atsarga", "Covering incl. waste", "Покрытие с запасом"), value: roundTo(area * (1 + num(v, "waste") / 100), 2), format: "number", decimals: 2, unit: "m²" },
        { label: l("Nuolydžio koeficientas", "Pitch factor", "Коэффициент уклона"), value: roundTo(factor, 4), format: "number", decimals: 4 },
      ],
      breakdown: [
        { label: l("Projekcija su karnizais", "Footprint incl. overhang", "Проекция со свесами"), value: roundTo(footprint, 2), format: "number", decimals: 2, unit: "m²" },
        { label: l("Šlaito ilgis (dvišlaičiui)", "Rafter length (gable)", "Длина ската (двускатная)"), value: roundTo(((num(v, "width") + 2 * o) / 2) * factor, 2), format: "number", decimals: 2, unit: "m" },
      ],
      notes: [
        l(
          "Kai visų šlaitų nuolydis vienodas, stogo plotas = projekcijos plotas / cos(nuolydžio) — tinka vienšlaičiam, dvišlaičiam ir keturšlaičiam stogui. Kraigai, slėniai ir lukarnos reikalauja papildomos atsargos.",
          "When all planes share the same pitch, roof area = footprint / cos(pitch) — valid for shed, gable and hip roofs. Ridges, valleys and dormers need extra allowance.",
          "При одинаковом уклоне всех скатов площадь = площадь проекции / cos(уклона) — для односкатной, двускатной и вальмовой крыши. Коньки, ендовы и мансарды требуют доп. запаса.",
        ),
      ],
    };
  },
};
