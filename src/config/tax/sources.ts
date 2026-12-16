import type { TaxSource } from "./types";

export const SOURCES = {
  sodraEmployers2026: {
    id: "sodra-employers-2026",
    title: "Aktuali informacija draudėjams 2026 metais",
    publisher: "Sodra",
    url: "https://sodra.lt/wp-content/uploads/2025/12/Aktuali-informacija-draudejams-2026-metais.pdf",
  },
  sodraSelfEmployed2026: {
    id: "sodra-self-employed-2026",
    title: "Savarankiškai dirbantiems asmenims 2026",
    publisher: "Sodra",
    url: "https://sodra.lt/wp-content/uploads/2026/01/Savarankiskai_dirbantiems_asmenims_2026-1.pdf",
  },
  vmiChanges2026: {
    id: "vmi-changes-2026",
    title: "Mokesčių įstatymų pakeitimai nuo 2026-01-01",
    publisher: "VMI",
    url: "https://www.vmi.lt/evmi/documents/20142/391071/Mokes%C4%8Di%C5%B3+%C4%AFstatymo+pakeitimai+nuo+2026-01-01.pdf",
  },
  finminVat: {
    id: "finmin-vat",
    title: "Pridėtinės vertės mokestis",
    publisher: "Finansų ministerija",
    url: "https://finmin.lrv.lt/lt/veiklos-sritys/mokesciai/pagrindiniai-mokesciai/pridetines-vertes-mokestis",
  },
  vmiIvExpenses: {
    id: "vmi-iv-expenses",
    title: "Kokias išlaidas ir kokia tvarka galima atimti iš individualios veiklos pajamų",
    publisher: "VMI",
    url: "https://www.vmi.lt/evmi/en/kokias-i%C5%A1laidas-ir-kokia-tvarka-galima-atimti-i%C5%A1-individualios-veiklos-pajam%C5%B3-",
  },
  labourCode: {
    id: "labour-code",
    title: "Lietuvos Respublikos darbo kodeksas (suvestinė redakcija)",
    publisher: "e-TAR",
    url: "https://www.e-tar.lt/portal/lt/legalAct/f6d686707e7011e6b969d7ae07280e89/asr",
  },
} satisfies Record<string, TaxSource>;
