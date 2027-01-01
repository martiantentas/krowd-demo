// KROWD F0 - Clean Landing + Role-Based App Architecture (No prototype clutter)

(() => {
  const STORAGE_KEY = "krowd_f0_state_v16";
  const SCHEMA_VERSION = 16;
  const THEME_KEY = "krowd_f0_theme";

  // Official Brand Guidelines v3.0: type-only wordmark "KROWD." (dot is the signature)
  const wordmarkHtml = () => `<span class="brand-wordmark">KROWD<span class="brand-dot">.</span></span>`;

  let currentTheme = localStorage.getItem(THEME_KEY) || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", currentTheme);

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.schemaVersion === SCHEMA_VERSION) return parsed;
      }
    } catch (e) { /* ignore */ }
    const init = JSON.parse(JSON.stringify(window.KROWD_INITIAL_DATA));
    init.schemaVersion = SCHEMA_VERSION;
    init.sessionRole = null; // null = public landing; fan | organizer | artist | staff | admin
    return init;
  }

  let state = loadState();
  let ui = {
    pubPage: "home", // home | events | venues | resale | for-orgs
    resaleTab: "buy", // buy | auctions
    resaleSearch: "",
    rkPeriod: "week", // today | week | month | all
    profTab: "rewards", // rewards | memories
    tab: "events",
    sub: "list",
    category: "Todos",
    search: "",
    eventId: null,
    orgPublicId: null,
    artistPublicId: null,
    fanPublicId: null,
    notifOpen: false,
    pubFanTab: "posts", // posts | forsale | memories
    billingCycle: "monthly", // monthly | annual
    orgCalcTickets: 3200,
    orgCalcPrice: 24,
    pgcCollapsed: {},
    commFilter: "all",
    commSection: "feed", // feed | polls // all | organizer | artist | fan
    userMenuOpen: false,
    momentId: null,
    seatId: null,
    ticketTypeId: null,
    qty: 1,
    sessionDayIdx: 0,
    sessionSlot: null,
    staffEventId: "evt-7",
    staffOffline: false,
    staffRandomDni: true,
    staffLastScan: null,
    simNom: 30,
    simRes: 33,
    period: "30d",
    dateFrom: "2026-11-12",
    dateTo: "2026-12-11",
    drpOpen: false,
    drpJustOpened: false,
    drpMonth: "2026-12",
    drpDraftFrom: null,
    drpDraftTo: null,
    compare: true,
    anOrgEvId: "all",
    anOrgChannel: "all", // all | primary | resale | seatshare
    anAdmOrgId: "all",
    anAdmPlan: "all",
    anArtEvId: "all",
    anEditMode: false,
    anDirty: false,
    anSnapshot: null,
    anSnapshotScope: null,
    openDd: null,
    openMobGroup: null,
    evView: "list", // list | calendar | map
    evCalMonth: "2026-12",
    evCalDay: null,
    evCalMineOnly: false,
    evMapOrgId: null,
    evMapRadius: "all", // all | near
    homeCat: "Todos",
    homeCatJustSwitched: false,
    newEvPreset: "standard",
    orgTplId: null,
    newEvVenueId: null,
    newEvTplId: null,
    orgPlanSimPeriod: "monthly", // monthly | quarterly | annual
    orgPlanSimTix: 4280,
    orgPlanSimPx: 26,
    lang: localStorage.getItem("krowd_lang_v1") || "es",
    wlEvId: null,
    wlColor: "#5A3FC0",
    wlTheme: "light",
    wlRadius: 14,
    wlDomain: "entradas.salaapolo.com",
    wlHideBrand: true,
    seatAngle: 50,
    unopenedPacks: [
      { id: "pack-1", title: "Mushka · Noche de Sala", artist: "Mushka", venue: "Sala Apolo 1", edition: "#14 / 50", kwd: 100, kind: "Recuerdo verificado", img: "./assets/event-music-1.jpg" },
      { id: "pack-2", title: "Bis acústico 'Abril'", artist: "Cala Vento", venue: "Sala Apolo Barcelona", edition: "#08 / 50", kwd: 120, kind: "Momento edición limitada", img: "./assets/event-music-2.jpg" }
    ],
    anActiveView: { organizer: "v-general", admin: "v-general", artist: "v-general" },
    anWidgets: { gauge: true, spline: true, channels: true, heatmap: true, topList: true, table: true },
    qrTick: 0,
    qrCountdown: 15,
    qrCycleStart: Date.now()
  };

  const MOMENTS = [
    { id: "mom-101", title: "Bis acústico 'Abril'", artist: "Cala Vento", orgId: "org-1", edition: "14 / 50", priceEur: 45, royOrg: 5, royArt: 5, ipfs: "bafybeigdyrzt5sfp7udm7hu76uh", desc: "Grabación directa en Sala Apolo 1 el 18 de octubre." },
    { id: "mom-102", title: "Triple sobre la bocina", artist: "CB Gràcia", orgId: "org-2", edition: "03 / 25", priceEur: 32, royOrg: 6, royArt: 4, ipfs: "bafybeihkoviema7g3gxyt6la7vd", desc: "Canasta ganadora en el Pavelló Nord. Sorteo entre asistentes." },
    { id: "mom-103", title: "Prueba de sonido privada", artist: "Mushka", orgId: "org-1", edition: "01 / 10", priceEur: 68, royOrg: 5, royArt: 5, ipfs: "bafybeiczsscdsbs7ffqz55asqdf", desc: "Edición limitada con acceso al club Elite." }
  ];

  const SPACE_ARCHETYPES = [
    { id: "ga", label: "Pista / GA", sub: "Aforo único · tramos de precio", numbered: false },
    { id: "zoned", label: "Sala por zonas", sub: "Pista, Galería, Balcón · aforo por zona", numbered: false },
    { id: "theater", label: "Teatro / Auditorio", sub: "Platea / Anfiteatro · Fila · Butaca", numbered: true },
    { id: "stadium", label: "Estadio / Pabellón", sub: "Grada · Puerta · Boca · Fila · Butaca", numbered: true }
  ];

  const EVENT_PRESETS = {
    standard: {
      id: "standard",
      title: "Estándar",
      desc: "Tope 100 % · Regalo OK · Bloqueo 24\u00A0h",
      maxPerUser: 6,
      visibility: "public",
      nominal: false,
      policy: { resaleEnabled: true, giftEnabled: true, tieredPenalty: true, returnToOrgEnabled: false, exclusiveListEnabled: false, maxResalePct: 100, lockHoursBefore: 24 }
    },
    high_demand: {
      id: "high_demand",
      title: "Alta demanda",
      desc: "Límite 4/persona · Nominal · Lista Fan+",
      maxPerUser: 4,
      visibility: "presale",
      nominal: true,
      policy: { resaleEnabled: true, giftEnabled: true, tieredPenalty: true, returnToOrgEnabled: true, exclusiveListEnabled: true, maxResalePct: 100, lockHoursBefore: 24 }
    },
    private_club: {
      id: "private_club",
      title: "Privado / Club",
      desc: "Acceso restringido · Sin reventa externa",
      maxPerUser: 2,
      visibility: "hidden",
      nominal: true,
      policy: { resaleEnabled: false, giftEnabled: false, tieredPenalty: false, returnToOrgEnabled: true, exclusiveListEnabled: true, maxResalePct: 100, lockHoursBefore: 48 }
    }
  };

  function getMapArchetype(map) {
    if (!map) return "zoned";
    if (map.archetype) return map.archetype;
    return map.mode === "seated" ? "theater" : "zoned";
  }

  function ensureVenueTemplates(venue) {
    if (!venue) return [];
    if (!venue.templateIds || !venue.templateIds.length) {
      venue.templateIds = [venue.mapId];
      if (venue.id === "ven-1") {
        if (!state.seatMaps["map-apolo-club"]) {
          state.seatMaps["map-apolo-club"] = {
            id: "map-apolo-club",
            name: "Sesión Club · Pista única",
            mode: "ga",
            archetype: "ga",
            zones: [
              { id: "z-club-eb", name: "Early Bird · Pista", capacity: 300, price: 15 },
              { id: "z-club-gen", name: "General · Pista", capacity: 900, price: 20 }
            ],
            seats: []
          };
        }
        if (!state.seatMaps["map-apolo-acustico"]) {
          const seats = [];
          ["A", "B"].forEach((r, ri) => {
            for (let i = 1; i <= 6; i++) seats.push({ id: `ap-ac-${r}${i}`, zoneId: ri === 0 ? "z-ac-plat" : "z-ac-anf", row: r, num: i, status: "available" });
          });
          state.seatMaps["map-apolo-acustico"] = {
            id: "map-apolo-acustico",
            name: "Formato Acústico · Butacas",
            mode: "seated",
            archetype: "theater",
            zones: [
              { id: "z-ac-plat", name: "Platea Numerada", cols: 6, price: 32, capacity: 280 },
              { id: "z-ac-anf", name: "Anfiteatro", cols: 6, price: 24, capacity: 180 }
            ],
            seats
          };
        }
        venue.templateIds.push("map-apolo-club", "map-apolo-acustico");
      } else if (venue.id === "ven-3") {
        if (state.seatMaps["map-gracia-1"] && !state.seatMaps["map-gracia-1"].archetype) {
          state.seatMaps["map-gracia-1"].archetype = "stadium";
          state.seatMaps["map-gracia-1"].name = "Partido de Liga · 3 Palcos";
          state.seatMaps["map-gracia-1"].zones.forEach((z, zi) => {
            z.gate = z.gate || `Puerta ${12 + zi * 2}`;
            z.boca = z.boca || `Boca ${202 + zi * 2}`;
          });
        }
        if (!state.seatMaps["map-gracia-champions"]) {
          const base = JSON.parse(JSON.stringify(state.seatMaps["map-gracia-1"]));
          base.id = "map-gracia-champions";
          base.name = "Partido de Champions · 4 Palcos VIP";
          base.archetype = "stadium";
          base.zones.push({ id: "z-vip-ch", name: "Palco VIP Champions", cols: 6, price: 65, capacity: 48, gate: "Puerta 1", boca: "Boca VIP" });
          for (let i = 1; i <= 6; i++) base.seats.push({ id: `ch-V${i}`, zoneId: "z-vip-ch", row: "V", num: i, status: "available" });
          state.seatMaps["map-gracia-champions"] = base;
        }
        venue.templateIds.push("map-gracia-champions");
      }
    }
    return venue.templateIds.filter(id => !!state.seatMaps[id]);
  }

  const ROLE_CARDS = [
    { id: "fan", name: "Fan", who: "Marc Soler", desc: "Comunidad en directo, cartelera, entradas en el móvil, reventa oficial y abonos.", defaultTab: "community" },
    { id: "organizer", name: "Organizador", who: "Sala Apolo Barcelona", desc: "Gestión de eventos, plano del recinto, reglas de reventa y finanzas.", defaultTab: "org-overview" },
    { id: "artist", name: "Artista", who: "Mushka / Rigoberta Bandini", desc: "Invitaciones, acuerdos de reparto y ventajas para seguidores.", defaultTab: "art-splits" },
    { id: "staff", name: "Control de acceso", who: "Puerta Pavelló Nord", desc: "Validación rápida en puerta, incluso sin cobertura.", defaultTab: "staff-scan" },
    { id: "admin", name: "Administración KROWD", who: "Equipo interno", desc: "Métricas globales, verificación de recintos, planes y disputas.", defaultTab: "adm-analytics" }
  ];

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = (n) => `${Number(n || 0).toFixed(2).replace(".", ",")} €`;
  const getFan = (id = state.activeFanId) => state.fans.find(f => f.id === id) || state.fans[0];
  const getOrg = (id = state.activeOrgId) => state.organizers.find(o => o.id === id) || state.organizers[0];
  const getArtist = (id = state.activeArtistId) => state.artists.find(a => a.id === id) || state.artists[0];
  const getEvent = (id) => state.events.find(e => e.id === id);
  const getPlan = (id) => state.platformConfig.plans.find(p => p.id === id) || state.platformConfig.plans[0];
  const isEventPubliclyListed = (ev) => Boolean(ev && ev.status !== "draft" && ev.visibility !== "hidden");

  const I18N = {
    es: {
      navEvents: "Eventos", navVenues: "Recintos", navHow: "Cómo funciona", navOrgs: "Para organizadores",
      navHome: "Inicio", navHowShort: "Cómo funciona", navOrgsShort: "Empresas", signIn: "Entrar", loginCta: "Iniciar sesión",
      howTitle: "Cómo funciona KROWD", howSub: "Desde que encuentras un concierto o un partido hasta que guardas el recuerdo en tu perfil. Sin letra pequeña ni reventa inflada.",
      howFaqTitle: "Preguntas frecuentes (Q&A)", howFaqSub: "Todo lo que necesitas saber antes de comprar, revender o entrar por la puerta.",
      heroKicker: "Directo, entradas y comunidad",
      heroH1a: "Vívelo una vez", heroH1b: "Guárdalo para siempre",
      heroLead: "Consigue entradas al precio oficial, guarda cada concierto o partido que vives y recibe ventajas reales por volver a tus salas, artistas y clubes de siempre.",
      heroPrimary: "Conseguir entradas",
      proof1: "Sorpresas al pagar", proof2: "Reventa sin sobreprecio", proof3: "QR seguro en puerta",
      newsTitle: "Novedades esta semana", newsSub: "Lo que suena y se juega estos días cerca de ti.", seeAll: "Ver todos",
      catalogTitle: "Cartelera", searchPh: "Buscar evento o artista...",
      venuesTitle: "Recintos y organizadores", venuesSub: "Las salas, clubes y teatros en los que más confía el público en KROWD.",
      colPlatform: "Plataforma", colCompany: "Empresa", colSupport: "Soporte", colLegal: "Legal",
      fAbout: "Sobre KROWD", fTeam: "Equipo", fCareers: "Empleo (Careers)", fContact: "Contacto",
      fFaqs: "Preguntas frecuentes (FAQs)", fHelp: "Centro de ayuda", fStatus: "Estado del servicio", fInternal: "Acceso interno",
      fPrivacy: "Política de privacidad", fCookies: "Política de cookies", fTerms: "Términos y condiciones", fLegal: "Aviso legal",
      fCookiePref: "Preferencias de cookies", langChanged: "Idioma cambiado a Español.",
      stOnSale: "A la venta", stSoldOut: "Agotado", stLast: "Últimas plazas",
      cardOfficial: "oficial", cardTickets: "Entradas", cardWaitlist: "Lista espera", cardSeeTickets: "Ver entradas", cardFrom: "Desde",
      viewList: "Lista", viewCal: "Calendario", viewMap: "Mapa",
      catTodos: "Todos", catMusica: "Música", catDeporte: "Deporte", catCultura: "Cultura", catFestivales: "Festivales", catComedia: "Comedia",
      bentoH2: "Lo mejor de ir en directo no acaba cuando se encienden las luces",
      bentoSub: "Cada noche que vives suma: te acerca a otros fans, a tus artistas y a ventajas que solo se ganan estando ahí.",
      bento1H3: "Cada noche que estuviste ahí, guardada contigo.",
      bento1P: "Colecciona los recuerdos de tus salas y partidos, compártelos y conoce a gente que vive el directo como tú.",
      bento2Tag: "Sin sobresaltos", bento2P: "Ni entradas duplicadas ni gastos sorpresa en el último paso. Lo que ves es lo que pagas.",
      bento3Tag: "Estar ahí tiene premio", bento3P: "Cuanto más vives el directo, más subes de nivel: preventas antes que nadie, descuentos, merch y accesos privados.",
      bento4Tag: "Si te surge un imprevisto", bento4H3: "No pierdas tu entrada: véndela o cédela en dos toques.",
      bento4P: "Pásala a otro fan al precio justo o comparte tu localidad de abono con SeatShare para que tu sitio no se quede vacío.",
      bento4Btn: "Ver cómo funciona",
      featTag: "Destacado · Barcelona · 19 dic", featP: "Últimas entradas para Sala Apolo 1. Reventa al precio oficial y acceso prioritario para miembros Elite e Insider.",
      featStarts: "Empieza en", cdDays: "DÍAS", cdHours: "HORAS", cdMin: "MIN", cdSec: "SEG",
      catH2: "Explora por categoría", catSub: "Sea cual sea tu plan, hay una sala o grada esperándote.",
      catMusSub: "Salas y giras", catDepSub: "Clubes y liga", catCulSub: "Teatro y arte", catHowSub: "Guía y Q&A",
      nlH2: "Únete a la lista de KROWD", nlP: "Entérate antes de las nuevas fechas, preventas y sorpresas de tus salas favoritas.", nlPh: "tu@correo.com", nlBtn: "Suscribirme",
      orgBandH2: "¿Llevas una sala, un club o una gira?", orgBandP: "Empieza gratis hasta 1.000 entradas al mes, protege tu taquilla de la reventa abusiva y llena cada butaca con SeatShare.", orgBandBtn: "Ver planes y herramientas",
      tixOfficial: "Precio oficial 24,00 €", tixIn: "Ya estás dentro.", tixPts: "Suma +100 pts al acceder",
      catActive: "Cartelera activa", catShowing: "Mostrando", catOf: "de", catEventsWord: "eventos",
      catNoRes: "No hay eventos que coincidan con tu búsqueda.",
      lblDateTime: "Fecha y hora", lblVenue: "Recinto", lblAvail: "Disponibilidad",
      lblOnlyLeft: "Solo", lblFree: "libres", lblFreeTix: "entradas libres", lblSoldWait: "Agotado · Lista espera",
      lblSeated: "Numerado", lblStanding: "Pista", lblOffResale: "Reventa oficial", lblNonTransf: "Intransferible",
      catFootL: "Entradas verificadas directamente con el recinto.", catFootR: "Acceso QR dinámico · 15 s",
      venActiveEvs: "eventos activos", venFollowers: "seguidores", venSeeLineup: "Ver programación",
      venTopH2: "Top organizadores", venTopSub: "Las salas y clubes con más movimiento estos días.",
      rkToday: "Hoy", rkWeek: "Esta semana", rkMonth: "Este mes", rkAll: "Histórico",
      thOrg: "ORGANIZADOR", thGrowth: "CRECIMIENTO FANS", thTix: "ENTRADAS", thRep: "REPUTACIÓN",
      orgEyebrow: "Para salas, promotoras, teatros y clubes",
      orgH1: "Tu taquilla, tus reglas y tu público, de principio a fin.",
      orgLead: "Vende sin fricciones, acaba con la especulación, recupera ingresos en cada reventa y conoce por fin a quienes llenan tu sala cada semana.",
      orgBtnOrg: "Entrar como organizador", orgBtnArt: "Acceso para artistas",
      orgCalcH3: "Calcula tu plan ideal", orgCalcRec: "Recomendado", orgCalcTix: "Entradas al mes",
      orgCalcPx: "Precio medio entrada", orgCalcVol: "Volumen mensual estimado",
      orgCalcSave: "Ahorro frente a taquilla tradicional",
      orgWhyH2: "Por qué los organizadores eligen KROWD",
      orgWhySub: "Resolvemos los problemas que las ticketeras tradicionales ignoran: fraude, reventa sin control, butacas vacías y pérdida de relación con tu público.",
      navCommunity: "Comunidad", navMyTickets: "Mis entradas", navMarket: "Marketplace",
      mobTickets: "Entradas", mobMarket: "Mercado", mobProfile: "Perfil",
      ddProfile: "Ver mi perfil", ddTickets: "Mis entradas y abonos", ddSettings: "Configuración", ddLogout: "Cerrar sesión",
      subLineup: "Cartelera", subVenues: "Recintos", searchEvPh: "Buscar evento, artista o sala...",
      commAll: "Todo", commOrgs: "Organizadores", commArtists: "Artistas", commFans: "Fans", commNewPost: "Nueva publicación",
      commTabFeed: "Feed", commTabPolls: "Participa",
      mktResale: "Reventa", mktAuctions: "Subastas", mktMoments: "Momentos", mktVerified: "Precio oficial verificado",
      mktSellerVer: "Identidad verificada", mktNoMarkup: "0 % sobreprecio", mktBuyNow: "Comprar",
      confirmCancel: "Cancelar", confirmLogoutTitle: "¿Cerrar sesión?", confirmLogoutDesc: "Tendrás que volver a iniciar sesión para acceder a tus entradas y actividad.", confirmLogoutBtn: "Cerrar sesión",
      confirmBuyResaleTitle: "¿Confirmar compra en reventa?", confirmBuyResaleBtn: "Confirmar compra",
      confirmUnresaleTitle: "¿Retirar de la reventa?", confirmUnresaleDesc: "La entrada volverá a estar activa en tu cartera y dejará de mostrarse en el mercado secundario.", confirmUnresaleBtn: "Retirar entrada",
      confirmRedeemTitle: "¿Canjear recompensa?", confirmRedeemBtn: "Canjear ahora",
      tixTab: "Entradas", memTab: "Abonos", calTab: "Mi calendario",
      stFinished: "Finalizado", stCancelled: "Cancelado", stPostponed: "Aplazado", btnSummary: "Ver resumen"
    },
    ca: {
      navEvents: "Esdeveniments", navVenues: "Recintes", navHow: "Com funciona", navOrgs: "Per a organitzadors",
      navHome: "Inici", navHowShort: "Com funciona", navOrgsShort: "Empreses", signIn: "Entrar", loginCta: "Iniciar sessió",
      howTitle: "Com funciona KROWD", howSub: "Des que trobes un concert o un partit fins que guardes el record al teu perfil. Sense lletra petita ni reventa inflada.",
      howFaqTitle: "Preguntes freqüents (Q&A)", howFaqSub: "Tot el que necessites saber abans de comprar, revendre o passar per la porta.",
      heroKicker: "Directe, entrades i comunitat",
      heroH1a: "Viu-ho una vegada", heroH1b: "Guarda-ho per sempre",
      heroLead: "Aconsegueix entrades al preu oficial, guarda cada concert o partit que vius i rep avantatges reals per tornar a les teves sales, artistes i clubs de sempre.",
      heroPrimary: "Aconseguir entrades",
      proof1: "Sorpreses en pagar", proof2: "Reventa sense sobrepreu", proof3: "QR segur a porta",
      newsTitle: "Novetats aquesta setmana", newsSub: "El que sona i es juga aquests dies a prop teu.", seeAll: "Veure'ls tots",
      catalogTitle: "Cartellera", searchPh: "Cerca esdeveniment o artista...",
      venuesTitle: "Recintes i organitzadors", venuesSub: "Les sales, clubs i teatres en què més confia el públic a KROWD.",
      colPlatform: "Plataforma", colCompany: "Empresa", colSupport: "Suport", colLegal: "Legal",
      fAbout: "Sobre KROWD", fTeam: "Equip", fCareers: "Feina (Careers)", fContact: "Contacte",
      fFaqs: "Preguntes freqüents (FAQs)", fHelp: "Centre d'ajuda", fStatus: "Estat del servei", fInternal: "Accés intern",
      fPrivacy: "Política de privacitat", fCookies: "Política de cookies", fTerms: "Termes i condicions", fLegal: "Avís legal",
      fCookiePref: "Preferències de cookies", langChanged: "Idioma canviat a Català.",
      stOnSale: "A la venda", stSoldOut: "Exhaurit", stLast: "Últimes places",
      cardOfficial: "oficial", cardTickets: "Entrades", cardWaitlist: "Llista d'espera", cardSeeTickets: "Veure entrades", cardFrom: "Des de",
      viewList: "Llista", viewCal: "Calendari", viewMap: "Mapa",
      catTodos: "Tots", catMusica: "Música", catDeporte: "Esport", catCultura: "Cultura", catFestivales: "Festivals", catComedia: "Comèdia",
      bentoH2: "El millor d'anar en directe no acaba quan s'encenen els llums",
      bentoSub: "Cada nit que vius suma: t'apropa a altres fans, als teus artistes i a avantatges que només es guanyen sent-hi.",
      bento1H3: "Cada nit que hi vas ser, guardada amb tu.",
      bento1P: "Col·lecciona els records de les teves sales i partits, comparteix-los i coneix gent que viu el directe com tu.",
      bento2Tag: "Sense ensurts", bento2P: "Ni entrades duplicades ni recàrrecs sorpresa a l'últim pas. El que veus és el que pagues.",
      bento3Tag: "Ser-hi té premi", bento3P: "Com més vius el directe, més puges de nivell: prevendes abans que ningú, descomptes, merch i accessos privats.",
      bento4Tag: "Si et sorgeix un imprevist", bento4H3: "No perdis l'entrada: ven-la o cedeix-la en dos tocs.",
      bento4P: "Passa-la a un altre fan al preu just o comparteix la teva localitat d'abonament amb SeatShare perquè el seient no quedi buit.",
      bento4Btn: "Veure com funciona",
      featTag: "Destacat · Barcelona · 19 des", featP: "Últimes entrades per a Sala Apolo 1. Reventa al preu oficial i accés prioritari per a membres Elite i Insider.",
      featStarts: "Comença en", cdDays: "DIES", cdHours: "HORES", cdMin: "MIN", cdSec: "SEG",
      catH2: "Explora per categoria", catSub: "Sigui quin sigui el teu pla, hi ha una sala o grada esperant-te.",
      catMusSub: "Sales i gires", catDepSub: "Clubs i lliga", catCulSub: "Teatre i art", catHowSub: "Guia i Q&A",
      nlH2: "Uneix-te a la llista de KROWD", nlP: "Assabenta't abans de noves dates, prevendes i sorpreses de les teves sales preferides.", nlPh: "tu@correu.cat", nlBtn: "Subscriure'm",
      orgBandH2: "Portes una sala, un club o una gira?", orgBandP: "Comença gratis fins a 1.000 entrades al mes, protegeix la taquilla de la reventa abusiva i omple cada butaca amb SeatShare.", orgBandBtn: "Veure plans i eines",
      tixOfficial: "Preu oficial 24,00 €", tixIn: "Ja ets dins.", tixPts: "Suma +100 pts en accedir",
      catActive: "Cartellera activa", catShowing: "Mostrant", catOf: "de", catEventsWord: "esdeveniments",
      catNoRes: "No hi ha esdeveniments que coincideixin amb la cerca.",
      lblDateTime: "Data i hora", lblVenue: "Recinte", lblAvail: "Disponibilitat",
      lblOnlyLeft: "Només", lblFree: "lliures", lblFreeTix: "entrades lliures", lblSoldWait: "Exhaurit · Llista d'espera",
      lblSeated: "Numerat", lblStanding: "Pista", lblOffResale: "Reventa oficial", lblNonTransf: "Intransferible",
      catFootL: "Entrades verificades directament amb el recinte.", catFootR: "Accés QR dinàmic · 15 s",
      venActiveEvs: "esdeveniments actius", venFollowers: "seguidors", venSeeLineup: "Veure programació",
      venTopH2: "Top organitzadors", venTopSub: "Les sales i clubs amb més moviment aquests dies.",
      rkToday: "Avui", rkWeek: "Aquesta setmana", rkMonth: "Aquest mes", rkAll: "Històric",
      thOrg: "ORGANITZADOR", thGrowth: "CREIXEMENT FANS", thTix: "ENTRADES", thRep: "REPUTACIÓ",
      orgEyebrow: "Per a sales, promotores, teatres i clubs",
      orgH1: "La teva taquilla, les teves regles i el teu públic, de principi a fi.",
      orgLead: "Ven sense friccions, acaba amb l'especulació, recupera ingressos en cada reventa i coneix per fi qui omple la sala cada setmana.",
      orgBtnOrg: "Entrar com a organitzador", orgBtnArt: "Accés per a artistes",
      orgCalcH3: "Calcula el teu pla ideal", orgCalcRec: "Recomanat", orgCalcTix: "Entrades al mes",
      orgCalcPx: "Preu mitjà entrada", orgCalcVol: "Volum mensual estimat",
      orgCalcSave: "Estalvi respecte a taquilla tradicional",
      orgWhyH2: "Per què els organitzadors trien KROWD",
      orgWhySub: "Resolem els problemes que les ticketeres tradicionals ignoren: frau, reventa sense control, butaques buides i pèrdua de relació amb el teu públic.",
      navCommunity: "Comunitat", navMyTickets: "Les meves entrades", navMarket: "Mercat",
      mobTickets: "Entrades", mobMarket: "Mercat", mobProfile: "Perfil",
      ddProfile: "Veure el meu perfil", ddTickets: "Les meves entrades i abonaments", ddSettings: "Configuració", ddLogout: "Tancar sessió",
      subLineup: "Cartellera", subVenues: "Recintes", searchEvPh: "Cerca esdeveniment, artista o sala...",
      commAll: "Tot", commOrgs: "Organitzadors", commArtists: "Artistes", commFans: "Fans", commNewPost: "Nova publicació",
      commTabFeed: "Feed", commTabPolls: "Participa",
      mktResale: "Reventa", mktAuctions: "Subhastes", mktMoments: "Moments", mktVerified: "Preu oficial verificat",
      mktSellerVer: "Identitat verificada", mktNoMarkup: "0 % sobrepreu", mktBuyNow: "Comprar",
      confirmCancel: "Cancel·lar", confirmLogoutTitle: "Vols tancar sessió?", confirmLogoutDesc: "Hauràs de tornar a iniciar sessió per accedir a les teves entrades i activitat.", confirmLogoutBtn: "Tancar sessió",
      confirmBuyResaleTitle: "Confirmar compra en revenda?", confirmBuyResaleBtn: "Confirmar compra",
      confirmUnresaleTitle: "Retirar de la revenda?", confirmUnresaleDesc: "L'entrada tornarà a estar activa a la teva cartera i deixarà de mostrar-se al mercat secundari.", confirmUnresaleBtn: "Retirar entrada",
      confirmRedeemTitle: "Bescanviar recompensa?", confirmRedeemBtn: "Bescanviar ara",
      tixTab: "Entrades", memTab: "Abonaments", calTab: "El meu calendari",
      stFinished: "Finalitzat", stCancelled: "Cancel·lat", stPostponed: "Ajornat", btnSummary: "Veure resum"
    },
    en: {
      navEvents: "Events", navVenues: "Venues", navHow: "How it works", navOrgs: "For organizers",
      navHome: "Home", navHowShort: "How it works", navOrgsShort: "Business", signIn: "Sign in", loginCta: "Log in",
      howTitle: "How KROWD works", howSub: "From finding a show or match to keeping the memory in your profile. No hidden fees, no scalped resale.",
      howFaqTitle: "Frequently asked questions (Q&A)", howFaqSub: "Everything you need to know before buying, reselling, or scanning at the door.",
      heroKicker: "Live events, tickets, and community",
      heroH1a: "Live it once", heroH1b: "Keep it forever",
      heroLead: "Get tickets at face value, keep a verified record of every show or match you attend, and unlock real perks for supporting your favorite venues, artists, and clubs.",
      heroPrimary: "Browse tickets",
      proof1: "Hidden checkout fees", proof2: "Face-value resale cap", proof3: "Dynamic door QR",
      newsTitle: "Trending this week", newsSub: "Shows, matches, and nights happening near you.", seeAll: "View all",
      catalogTitle: "Events", searchPh: "Search event or artist...",
      venuesTitle: "Venues & organizers", venuesSub: "The clubs, venues, and theaters fans trust most on KROWD.",
      colPlatform: "Platform", colCompany: "Company", colSupport: "Support", colLegal: "Legal",
      fAbout: "About KROWD", fTeam: "Team", fCareers: "Careers", fContact: "Contact",
      fFaqs: "FAQs", fHelp: "Help center", fStatus: "Service status", fInternal: "Staff & partner login",
      fPrivacy: "Privacy policy", fCookies: "Cookie policy", fTerms: "Terms & conditions", fLegal: "Legal notice",
      fCookiePref: "Cookie preferences", langChanged: "Language switched to English.",
      stOnSale: "On sale", stSoldOut: "Sold out", stLast: "Last tickets",
      cardOfficial: "face value", cardTickets: "Tickets", cardWaitlist: "Waitlist", cardSeeTickets: "View tickets", cardFrom: "From",
      viewList: "List", viewCal: "Calendar", viewMap: "Map",
      catTodos: "All", catMusica: "Music", catDeporte: "Sports", catCultura: "Culture", catFestivales: "Festivals", catComedia: "Comedy",
      bentoH2: "The best part of going live doesn't end when the lights come up",
      bentoSub: "Every night you attend counts: it connects you with fans, artists, and perks earned simply by showing up.",
      bento1H3: "Every night you were there, kept with you.",
      bento1P: "Collect verified memories from your favorite venues and matches, share them, and meet people who love live culture.",
      bento2Tag: "No surprises", bento2P: "No duplicate tickets and no surprise checkout fees. The price you see is the price you pay.",
      bento3Tag: "Showing up pays off", bento3P: "The more live events you attend, the higher your tier: early presales, discounts, merch, and private access.",
      bento4Tag: "Plans changed?", bento4H3: "Don't lose your ticket: resell or share it in two taps.",
      bento4P: "Pass it to another fan at face value or release your season seat with SeatShare so it never goes empty.",
      bento4Btn: "See how it works",
      featTag: "Featured · Barcelona · Dec 19", featP: "Final tickets for Sala Apolo 1. Official face-value resale and early access for Elite and Insider members.",
      featStarts: "Starts in", cdDays: "DAYS", cdHours: "HOURS", cdMin: "MIN", cdSec: "SEC",
      catH2: "Explore by category", catSub: "Whatever your plan is, there's a venue or stand waiting for you.",
      catMusSub: "Venues & tours", catDepSub: "Clubs & league", catCulSub: "Theater & art", catHowSub: "Guide & Q&A",
      nlH2: "Join the KROWD list", nlP: "Hear first about new dates, presales, and perks from your favorite venues.", nlPh: "you@email.com", nlBtn: "Subscribe",
      orgBandH2: "Running a venue, club, or tour?", orgBandP: "Start free up to 1,000 tickets/month, protect your box office from scalpers, and fill every seat with SeatShare.", orgBandBtn: "See plans & tools",
      tixOfficial: "Face value 24,00 €", tixIn: "You're in.", tixPts: "Earn +100 pts at the door",
      catActive: "Active lineup", catShowing: "Showing", catOf: "of", catEventsWord: "events",
      catNoRes: "No events match your search.",
      lblDateTime: "Date & time", lblVenue: "Venue", lblAvail: "Availability",
      lblOnlyLeft: "Only", lblFree: "left", lblFreeTix: "tickets left", lblSoldWait: "Sold out · Waitlist",
      lblSeated: "Seated", lblStanding: "Standing", lblOffResale: "Official resale", lblNonTransf: "Non-transferable",
      catFootL: "Tickets verified directly with the venue.", catFootR: "Dynamic QR entry · 15 s",
      venActiveEvs: "active events", venFollowers: "followers", venSeeLineup: "View lineup",
      venTopH2: "Top organizers", venTopSub: "The most active venues and clubs this week.",
      rkToday: "Today", rkWeek: "This week", rkMonth: "This month", rkAll: "All time",
      thOrg: "ORGANIZER", thGrowth: "FAN GROWTH", thTix: "TICKETS", thRep: "REPUTATION",
      orgEyebrow: "For venues, promoters, theaters, and clubs",
      orgH1: "Your box office, your rules, and your audience, end to end.",
      orgLead: "Sell without friction, stop scalping, earn revenue on every resale, and finally know who fills your room every week.",
      orgBtnOrg: "Sign in as organizer", orgBtnArt: "Artist portal",
      orgCalcH3: "Estimate your ideal plan", orgCalcRec: "Recommended", orgCalcTix: "Tickets per month",
      orgCalcPx: "Average ticket price", orgCalcVol: "Estimated monthly volume",
      orgCalcSave: "Savings vs. legacy ticketing",
      orgWhyH2: "Why organizers choose KROWD",
      orgWhySub: "We fix what legacy ticketing ignores: fraud, unchecked scalping, empty seats, and losing touch with your audience.",
      navCommunity: "Community", navMyTickets: "My tickets", navMarket: "Marketplace",
      mobTickets: "Tickets", mobMarket: "Market", mobProfile: "Profile",
      ddProfile: "View profile", ddTickets: "My tickets & passes", ddSettings: "Settings", ddLogout: "Sign out",
      subLineup: "Lineup", subVenues: "Venues", searchEvPh: "Search event, artist, or venue...",
      commAll: "All", commOrgs: "Organizers", commArtists: "Artists", commFans: "Fans", commNewPost: "New post",
      commTabFeed: "Feed", commTabPolls: "Engage",
      mktResale: "Resale", mktAuctions: "Auctions", mktMoments: "Moments", mktVerified: "Verified face value",
      mktSellerVer: "Verified ID", mktNoMarkup: "0% markup", mktBuyNow: "Buy now",
      confirmCancel: "Cancel", confirmLogoutTitle: "Sign out?", confirmLogoutDesc: "You will need to sign in again to access your tickets and activity.", confirmLogoutBtn: "Sign out",
      confirmBuyResaleTitle: "Confirm resale purchase?", confirmBuyResaleBtn: "Confirm purchase",
      confirmUnresaleTitle: "Remove from resale?", confirmUnresaleDesc: "Your ticket will return to your active wallet and stop appearing on the marketplace.", confirmUnresaleBtn: "Remove listing",
      confirmRedeemTitle: "Redeem reward?", confirmRedeemBtn: "Redeem now",
      tixTab: "Tickets", memTab: "Season passes", calTab: "My calendar",
      stFinished: "Finished", stCancelled: "Cancelled", stPostponed: "Postponed", btnSummary: "View recap"
    }
  };
  const t = (key) => (I18N[ui.lang] && I18N[ui.lang][key]) || I18N.es[key] || key;
  const tCat = (c) => ({ Todos: t("catTodos"), "Música": t("catMusica"), Deporte: t("catDeporte"), Cultura: t("catCultura"), Festivales: t("catFestivales"), Comedia: t("catComedia") }[c] || c);
  document.documentElement.setAttribute("lang", ui.lang);

  function checkTransactionAllowed(ev) {
    if (state.platformConfig && state.platformConfig.contractsPaused) {
      toast("Operaciones pausadas temporalmente por seguridad de la plataforma.");
      return false;
    }
    const f = getFan();
    if (f && f.globalBanned) {
      toast("Tu cuenta está restringida por seguridad. Contacta con soporte.");
      return false;
    }
    if (ev) {
      if (ev.status === "suspended" || ev.status === "cancelled") {
        toast("Este evento no permite compras ni reventa en este momento.");
        return false;
      }
      const org = getOrg(ev.orgId);
      if (org && Array.isArray(org.blacklist) && f && org.blacklist.some(b => String(b).toLowerCase() === String(f.email || "").toLowerCase())) {
        toast(`Tu cuenta tiene restringida la compra en ${org.name}.`);
        return false;
      }
    }
    return true;
  }

  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }

  function switchTheme(nextTheme, evt) {
    if (!nextTheme || nextTheme === currentTheme) return;
    const apply = () => {
      currentTheme = nextTheme;
      document.documentElement.setAttribute("data-theme", currentTheme);
      localStorage.setItem(THEME_KEY, currentTheme);
      render();
    };
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { apply(); return; }

    if (typeof document.startViewTransition === "function") {
      let x = window.innerWidth - 64, y = 32;
      if (evt && typeof evt.clientX === "number" && (evt.clientX || evt.clientY)) {
        x = evt.clientX; y = evt.clientY;
      } else if (evt && evt.currentTarget && evt.currentTarget.getBoundingClientRect) {
        const r = evt.currentTarget.getBoundingClientRect();
        x = r.left + r.width / 2; y = r.top + r.height / 2;
      }
      const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const vt = document.startViewTransition(apply);
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
          { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(() => {});
      return;
    }

    document.documentElement.classList.add("theme-fading");
    apply();
    setTimeout(() => document.documentElement.classList.remove("theme-fading"), 450);
  }

  function toggleTheme(evt) {
    switchTheme(currentTheme === "dark" ? "light" : "dark", evt);
  }

  function themeIconSvg() {
    return currentTheme === "dark"
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
      : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
  }

  function mobIconSvg(key) {
    const icons = {
      home: `<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>`,
      events: `<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>`,
      venues: `<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/>`,
      resale: `<path d="M4 7h13M14 4l3 3-3 3M20 17H7M10 14l-3 3 3 3"/>`,
      orgs: `<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>`,
      tickets: `<path d="M3 9a2 2 0 0 0 0 6v3h18v-3a2 2 0 0 1 0-6V6H3z"/><path d="M14 6v12" stroke-dasharray="2 2"/>`,
      community: `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>`,
      profile: `<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>`,
      analytics: `<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>`,
      rules: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`,
      plan: `<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.7-1.5-1.7 0-2.8 1-2.8 2.2 0 2.6 5.5 1.4 5.5 4.3 0 1.4-1.2 2.5-3 2.5-1.4 0-2.5-.6-3-1.6"/>`
    };
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key] || icons.events}</svg>`;
  }

  function toast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    $("toastRoot").appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function openModal(html, opts = {}) {
    const existingBg = $("modalBg");
    const existingCard = existingBg && existingBg.querySelector(".modal-card");
    if (existingBg && existingCard) {
      existingCard.classList.toggle("modal-card-overflow", !!opts.allowOverflow);
      existingCard.innerHTML = html;
      return;
    }
    $("modalRoot").innerHTML = `<div class="modal-backdrop" id="modalBg" role="dialog" aria-modal="true"><div class="modal-card ${opts.allowOverflow ? "modal-card-overflow" : ""}">${html}</div></div>`;
    $("modalBg").onclick = (e) => { if (e.target.id === "modalBg") closeModal(); };
  }

  function closeModal() { $("modalRoot").innerHTML = ""; }

  // Global Escape key handler for modals, dropdowns, notifications, and mobile popovers
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if ($("modalBg")) { closeModal(); return; }
    let changed = false;
    if (ui.openDd) { ui.openDd = null; changed = true; }
    if (ui.userMenuOpen) { ui.userMenuOpen = false; changed = true; }
    if (ui.notifOpen) { ui.notifOpen = false; changed = true; }
    if (ui.openMobGroup) { ui.openMobGroup = null; changed = true; }
    if (changed) render();
  });

  function kDropdownHtml({ id, value, options, full = false, ariaLabel = "Seleccionar" }) {
    const isOpen = ui.openDd === id;
    const active = options.find(o => String(o.value) === String(value)) || options[0] || { label: "", meta: "" };
    const chevSvg = `<svg class="k-dd-chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
    return `
      <div class="k-dd ${isOpen ? "open" : ""} ${full ? "k-dd-full" : ""}" data-kdd-wrap="${esc(id)}">
        <button class="k-dd-trigger" data-kdd-toggle="${esc(id)}" type="button" aria-haspopup="listbox" aria-expanded="${isOpen ? "true" : "false"}" aria-label="${esc(ariaLabel)}">
          <span class="k-dd-trigger-label">${esc(active.label)}</span>
          ${chevSvg}
        </button>
        ${isOpen ? `
          <div class="k-dd-menu" role="listbox">
            ${options.map(o => `
              <button class="k-dd-opt ${String(o.value) === String(value) ? "selected" : ""}" data-kdd-id="${esc(id)}" data-kdd-val="${esc(o.value)}" role="option" type="button">
                <span>${esc(o.label)}</span>
                ${o.meta ? `<span class="k-dd-meta">${esc(o.meta)}</span>` : ""}
              </button>
            `).join("")}
          </div>
        ` : ""}
      </div>
    `;
  }

  function loginAs(roleId, accountId) {
    const r = ROLE_CARDS.find(x => x.id === roleId);
    if (!r) return;
    state.sessionRole = roleId;
    if (roleId === "fan") state.activeFanId = accountId || "fan-1";
    if (roleId === "organizer") state.activeOrgId = accountId || "org-1";
    if (roleId === "artist") state.activeArtistId = accountId || "art-1";
    if (roleId === "staff" && accountId) ui.staffEventId = accountId;
    ui.tab = r.defaultTab;
    ui.sub = "list";
    ui.eventId = null;
    ui.orgPublicId = null;
    ui.artistPublicId = null;
    ui.fanPublicId = null;
    ui.momentId = null;
    ui.anEditMode = false;
    ui.anDirty = false;
    ui.anSnapshot = null;
    ui.openDd = null;
    save();
    closeModal();
    render();
  }

  function logout() {
    state.sessionRole = null;
    ui.eventId = null;
    ui.orgPublicId = null;
    ui.artistPublicId = null;
    ui.fanPublicId = null;
    ui.momentId = null;
    ui.anEditMode = false;
    ui.anDirty = false;
    ui.anSnapshot = null;
    ui.openDd = null;
    save();
    render();
  }

  function openLoginModal() {
    let selRole = "fan";
    const accountsByRole = {
      fan: ["fan-1", "fan-2", "fan-3", "fan-6", "fan-5"].map(id => {
        const f = getFan(id), ti = getFanTierInfo(f);
        return { value: f.id, label: f.name, meta: `${ti.name} · ${ti.badge}${f.privacy === "followers" ? " · Privado" : ""}` };
      }),
      organizer: state.organizers.map(o => ({ value: o.id, label: o.name, meta: `Plan ${getPlan(o.plan).name} · ${o.badge}` })),
      artist: state.artists.slice(0, 4).map(a => ({ value: a.id, label: a.name, meta: a.genre })),
      staff: [
        { value: "evt-7", label: "Acceso Tribuna · CB Gràcia", meta: "Pavelló Nord" },
        { value: "evt-1", label: "Puerta Principal · Sala Apolo", meta: "Mushka" }
      ],
      admin: [{ value: "admin-1", label: "Equipo KROWD", meta: "Superadmin" }]
    };
    let selAcc = accountsByRole.fan[0].value;
    let ddOpen = false;
    const renderLoginBody = () => {
      const opts = accountsByRole[selRole] || [];
      if (!opts.some(o => o.value === selAcc)) selAcc = opts[0]?.value || "";
      const activeOpt = opts.find(o => o.value === selAcc) || opts[0];
      const activeRoleObj = ROLE_CARDS.find(r => r.id === selRole);
      const chevSvg = `<svg class="k-dd-chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
      openModal(`
        <div class="stack">
          <div class="row-between">
            <div>
              <h2>Iniciar sesión en KROWD</h2>
              <p class="xs muted" style="margin-top:2px">Elige el tipo de perfil y la cuenta con la que quieres entrar.</p>
            </div>
            <button class="btn btn-ghost btn-sm" id="closeLoginM" type="button">Cerrar</button>
          </div>
          <div class="row" style="gap:6px">
            ${ROLE_CARDS.map(r => `<button class="btn btn-sm ${selRole === r.id ? "btn-primary" : ""}" data-lrole-tab="${r.id}" type="button">${esc(r.name)}</button>`).join("")}
          </div>
          <div class="xs secondary">${esc(activeRoleObj?.desc || "")}</div>
          <div class="field">
            <label>Cuenta de acceso</label>
            <div class="k-dd k-dd-full ${ddOpen ? "open" : ""}">
              <button class="k-dd-trigger" id="loginAccTrigger" type="button" aria-expanded="${ddOpen ? "true" : "false"}">
                <span class="k-dd-trigger-label">${esc(activeOpt?.label || "")}</span>
                <span class="row" style="gap:8px;flex-wrap:nowrap"><span class="k-dd-meta">${esc(activeOpt?.meta || "")}</span>${chevSvg}</span>
              </button>
              ${ddOpen ? `
                <div class="k-dd-menu" role="listbox">
                  ${opts.map(o => `
                    <button class="k-dd-opt ${o.value === selAcc ? "selected" : ""}" data-lacc-val="${esc(o.value)}" type="button">
                      <span>${esc(o.label)}</span>
                      <span class="k-dd-meta">${esc(o.meta)}</span>
                    </button>
                  `).join("")}
                </div>
              ` : ""}
            </div>
          </div>
          <button class="btn btn-primary" id="confirmLoginBtn" type="button">Entrar como ${esc(activeOpt?.label || activeRoleObj?.name || "")}</button>
          <div class="row-between" style="padding-top:8px;border-top:1px solid var(--border)">
            <span class="xs muted">Sesión local de evaluación</span>
            <button class="btn btn-ghost btn-sm" id="resetDemoLoginBtn" type="button" style="font-size:0.74rem">Restablecer datos</button>
          </div>
        </div>
      `, { allowOverflow: true });
      $("closeLoginM").onclick = closeModal;
      if ($("resetDemoLoginBtn")) $("resetDemoLoginBtn").onclick = () => {
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        state = loadState();
        closeModal();
        toast("Datos locales restablecidos.");
        render();
      };
      document.querySelectorAll("[data-lrole-tab]").forEach(b => {
        b.onclick = () => { selRole = b.dataset.lroleTab; selAcc = (accountsByRole[selRole][0] || {}).value || ""; ddOpen = false; renderLoginBody(); };
      });
      $("loginAccTrigger").onclick = (e) => { e.stopPropagation(); ddOpen = !ddOpen; renderLoginBody(); };
      document.querySelectorAll("[data-lacc-val]").forEach(b => {
        b.onclick = () => { selAcc = b.dataset.laccVal; ddOpen = false; renderLoginBody(); };
      });
      $("confirmLoginBtn").onclick = () => loginAs(selRole, selAcc);
    };
    renderLoginBody();
  }

  function posterClass(cat) {
    if (cat === "Deporte") return "poster-sport";
    if (cat === "Cultura") return "poster-culture";
    return "poster-music";
  }

  function eventImage(ev) {
    if (!ev) return "./assets/event-music-1.jpg";
    const byId = {
      "evt-1": "./assets/event-music-1.jpg",
      "evt-2": "./assets/event-music-3.jpg",
      "evt-3": "./assets/event-music-2.jpg",
      "evt-4": "./assets/event-sport.jpg",
      "evt-5": "./assets/event-jazz-club.jpg",
      "evt-6": "./assets/event-outdoor-amphitheater.jpg",
      "evt-7": "./assets/event-basketball-crowd.jpg",
      "evt-8": "./assets/crowd-community.jpg",
      "evt-9": "./assets/event-club-night.jpg",
      "evt-10": "./assets/event-culture-2.jpg",
      "evt-11": "./assets/event-music-5.jpg",
      "evt-12": "./assets/event-sport-3.jpg",
      "evt-13": "./assets/event-football-stadium.jpg",
      "evt-14": "./assets/event-sport-2.jpg",
      "evt-15": "./assets/event-festival-sunset.jpg",
      "evt-16": "./assets/event-comedy-club.jpg",
      "evt-17": "./assets/event-comedy-club.jpg",
      "evt-18": "./assets/event-jazz-club.jpg"
    };
    if (byId[ev.id]) return byId[ev.id];
    if (ev.category === "Deporte") return "./assets/event-football-stadium.jpg";
    if (ev.category === "Festivales") return "./assets/event-festival-sunset.jpg";
    if (ev.category === "Comedia") return "./assets/event-comedy-club.jpg";
    if (ev.category === "Cultura") return "./assets/event-outdoor-amphitheater.jpg";
    return "./assets/event-club-night.jpg";
  }

  function orgImage(org) {
    if (!org) return "./assets/venue-apolo.jpg";
    if (org.id === "org-1") return "./assets/venue-apolo.jpg";
    if (org.id === "org-2") return "./assets/event-basketball-crowd.jpg";
    if (org.id === "org-3") return "./assets/event-outdoor-amphitheater.jpg";
    if (org.id === "org-4") return "./assets/event-football-stadium.jpg";
    if (org.id === "org-5") return "./assets/event-festival-sunset.jpg";
    if (org.id === "org-6") return "./assets/event-comedy-club.jpg";
    if (org.category === "Deporte") return "./assets/event-basketball-crowd.jpg";
    if (org.category === "Festivales") return "./assets/event-festival-sunset.jpg";
    if (org.category === "Comedia") return "./assets/event-comedy-club.jpg";
    return "./assets/venue-apolo.jpg";
  }

  function fanAvatarHtml(fan, sizeCls = "") {
    if (fan && fan.avatar) return `<img class="avatar ${sizeCls}" src="${esc(fan.avatar)}" alt="${esc(fan.name)}" loading="lazy" decoding="async"/>`;
    const parts = String(fan?.name || "KR").split(" ");
    const ini = ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase();
    const bg = fan?.avatarBg || "#EEE8FF";
    return `<span class="avatar avatar-initials ${sizeCls}" style="background:${bg};color:#17151F" aria-hidden="true">${esc(ini)}</span>`;
  }

  function fanSquircleHtml(fan) {
    if (fan && fan.avatar) return `<img class="profile-avatar-sq" src="${esc(fan.avatar)}" alt="${esc(fan.name)}" loading="lazy" decoding="async"/>`;
    const parts = String(fan?.name || "KR").split(" ");
    const ini = ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase();
    const bg = fan?.avatarBg || "#B8D4FF";
    return `<div class="profile-avatar-sq" style="background:${bg}" aria-hidden="true">${esc(ini)}</div>`;
  }

  const FAN_TIERS = [
    { name: "Explorer", badge: "Bronze", minLocked: 0 },
    { name: "Fan", badge: "Silver", minLocked: 100 },
    { name: "Elite", badge: "Gold", minLocked: 300 },
    { name: "Insider", badge: "Platinum", minLocked: 600 }
  ];

  function getFanTierInfo(fan) {
    const locked = Number(fan?.kwdLocked || 0);
    let idx = 0;
    for (let i = 0; i < FAN_TIERS.length; i++) {
      if (locked >= FAN_TIERS[i].minLocked) idx = i;
    }
    const curr = FAN_TIERS[idx];
    const next = FAN_TIERS[idx + 1] || null;
    const pct = next
      ? Math.min(100, Math.round(((locked - curr.minLocked) / (next.minLocked - curr.minLocked)) * 100))
      : 100;
    if (fan && fan.tier !== curr.name) fan.tier = curr.name;
    return { ...curr, next, locked, pct, needed: next ? Math.max(0, next.minLocked - locked) : 0 };
  }

  function fanTierBadge(fan) {
    return getFanTierInfo(fan).badge;
  }

  // Instagram-style scalloped K. verified seal (Bronze, Silver, Gold, Platinum)
  function tierBadgeHtml(tier, opts = {}) {
    const key = String(tier || "Bronze").toLowerCase();
    const palette = {
      bronze:   { fill: "#B86B35", stroke: "#E09A67", k: "#FFFFFF", dot: "#FCE5D0", label: "Bronze" },
      silver:   { fill: "#94A3B8", stroke: "#E2E8F0", k: "#15131C", dot: "#FFFFFF", label: "Silver" },
      gold:     { fill: "#E5A91A", stroke: "#FDE08D", k: "#15131C", dot: "#FFFFFF", label: "Gold" },
      platinum: { fill: "#DCE6F5", stroke: "#CBB8FF", k: "#15131C", dot: "#5A3FC0", label: "Platinum" }
    };
    const p = palette[key] || palette.bronze;
    const sizeCls = opts.size === "lg" ? "k-badge-lg" : (opts.size === "sm" ? "k-badge-sm" : "");
    const title = opts.score != null ? `Verificado ${p.label} · ${opts.score}/100` : `Verificado ${p.label}`;
    const meta = opts.showLabel ? `<span class="k-badge-meta">${esc(p.label)}${opts.score != null ? ` · ${opts.score}/100` : ""}</span>` : "";
    return `
      <span class="k-badge ${sizeCls}" title="${esc(title)}" aria-label="${esc(title)}">
        <span class="k-badge-seal">
          <svg viewBox="0 0 24 24" width="100%" height="100%" role="img" aria-hidden="true">
            <path d="M12 1.6l2.35 1.85 2.98-.35 1.15 2.77 2.77 1.15-.35 2.98L22.75 12l-1.85 2.35.35 2.98-2.77 1.15-1.15 2.77-2.98-.35L12 22.75l-2.35-1.85-2.98.35-1.15-2.77-2.77-1.15.35-2.98L1.25 12l1.85-2.35-.35-2.98 2.77-1.15 1.15-2.77 2.98.35L12 1.6z" fill="${p.fill}" stroke="${p.stroke}" stroke-width="0.9"/>
            <path d="M7.6 7.4h2.25v4.05L13.3 7.4h2.75l-3.75 4.35L16.25 16.7h-2.8l-2.9-3.72-.7.78v2.94H7.6V7.4z" fill="${p.k}"/>
            <circle cx="17.25" cy="15.55" r="1.35" fill="${p.dot}"/>
          </svg>
        </span>
        ${meta}
      </span>
    `;
  }

  function statusTag(status) {
    const m = { on_sale: ["A la venta", "tag-ok"], sold_out: ["Agotado", "tag-warn"], draft: ["Borrador", ""], live: ["Hoy", "tag-accent"], finished: ["Finalizado", ""], cancelled: ["Cancelado", "tag-danger"], postponed: ["Aplazado", "tag-warn"], suspended: ["Suspendido", "tag-danger"] };
    const [lbl, cls] = m[status] || [status, ""];
    return `<span class="tag ${cls}">${esc(lbl)}</span>`;
  }

  function qrMatrix(id, tick) {
    let seed = 0;
    const s = `${id}-${tick}`;
    for (let i = 0; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) >>> 0;
    let cells = "";
    for (let i = 0; i < 81; i++) {
      const r = Math.floor(i / 9), c = i % 9;
      const corner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const on = corner ? (r === 0 || r === 2 || r === 6 || r === 8 || c === 0 || c === 2 || c === 6 || c === 8 || (r === 1 && c === 1) || (r === 1 && c === 7) || (r === 7 && c === 1)) : ((seed & 1) === 1);
      cells += `<div class="qr-cell ${on ? "on" : ""}"></div>`;
    }
    return { cells, sig: ((seed >>> 0).toString(16)).padStart(8, "0") };
  }

  let liveSec = 42;
  setInterval(() => {
    liveSec = liveSec <= 0 ? 59 : liveSec - 1;
    document.querySelectorAll("[data-cd-sec]").forEach(el => { el.textContent = String(liveSec).padStart(2, "0"); });
    ui.qrCountdown -= 1;
    if (ui.qrCountdown <= 0) {
      ui.qrCountdown = 15;
      ui.qrCycleStart = Date.now();
      ui.qrTick += 1;
      document.querySelectorAll("[data-qr-cd]").forEach(el => { el.textContent = "15s"; });
      document.querySelectorAll("[data-qr-matrix]").forEach(el => {
        el.innerHTML = qrMatrix(el.dataset.qrMatrix, ui.qrTick).cells;
      });
      document.querySelectorAll("[data-qr-bar]").forEach(el => {
        el.style.animation = "none";
        void el.offsetWidth;
        el.style.animation = "qrDrain 15s linear infinite";
        el.style.animationDelay = "0ms";
      });
    } else {
      document.querySelectorAll("[data-qr-cd]").forEach(el => { el.textContent = `${ui.qrCountdown}s`; });
    }
  }, 1000);

  function qrBarHtml(h = 5) {
    const elapsed = Math.max(0, Math.min(14950, (Date.now() - ui.qrCycleStart) % 15000));
    return `<div class="qr-bar-track" style="height:${h}px"><div class="qr-bar-fill" data-qr-bar style="animation-delay:-${elapsed}ms"></div></div>`;
  }

  function themeSwitchHtml() {
    return `<button class="btn btn-ghost btn-sm" id="themeBtn" type="button" aria-label="Cambiar modo claro u oscuro">${themeIconSvg()}</button>`;
  }

  function floatInputHtml({ id, label, value = "", type = "text", mono = false, required = false }) {
    return `
      <div class="k-float-group">
        <input class="k-float-input ${mono ? "mono" : ""}" id="${id}" type="${type}" value="${esc(value)}" placeholder=" " autocomplete="off" ${required ? "required" : ""}/>
        <label class="k-float-label" for="${id}">${esc(label)}</label>
      </div>
    `;
  }

  function threeBodyLoaderHtml(label = "Cargando...") {
    return `
      <div class="k-loader-box">
        <div class="k-three-body" role="status" aria-label="${esc(label)}">
          <div class="k-three-body__dot"></div>
          <div class="k-three-body__dot"></div>
          <div class="k-three-body__dot"></div>
        </div>
        <div class="small muted">${esc(label)}</div>
      </div>
    `;
  }

  function withModalLoader(label, fn, delayMs = 680) {
    openModal(threeBodyLoaderHtml(label));
    setTimeout(() => {
      closeModal();
      fn();
    }, delayMs);
  }

  function spinnerSvg() {
    return `<svg class="k-spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`;
  }

  function withButtonLoading(btn, label, fn, pos = "end", delayMs = 420) {
    if (!btn || btn.classList.contains("is-loading")) return;
    const prevHtml = btn.innerHTML;
    btn.classList.add("is-loading");
    btn.disabled = true;
    btn.innerHTML = pos === "start" ? `${spinnerSvg()}<span>${esc(label)}</span>` : `<span>${esc(label)}</span>${spinnerSvg()}`;
    setTimeout(() => {
      try { fn(); } finally {
        if (document.body.contains(btn)) {
          btn.classList.remove("is-loading");
          btn.disabled = false;
          btn.innerHTML = prevHtml;
        }
      }
    }, delayMs);
  }

  function tipHtml(title, body, align = "center") {
    const cls = align === "right" ? "tip-right" : (align === "left" ? "tip-left" : "");
    return `<span class="k-tip-wrap ${cls}"><button class="k-tip-btn" type="button" aria-label="${esc(title)}" data-tip-btn>i</button><span class="k-tip-pop" role="tooltip"><span class="k-tip-title"><span class="k-tip-dot"></span>${esc(title)}</span><span class="k-tip-body">${esc(body)}</span></span></span>`;
  }

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadCsv(name, headers, rows) {
    const c = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    downloadFile(name, [headers.map(c).join(","), ...rows.map(r => r.map(c).join(","))].join("\n"), "text/csv;charset=utf-8;");
    toast(`Descargado ${name}`);
  }

  const ES_MONTHS_SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const ES_MONTHS_FULL = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  function parseIso(iso) {
    const [y, m, d] = (iso || "2026-12-11").split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }
  function toIso(dt) {
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }
  const MONTHS_BY_LANG = {
    es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
    ca: ["gen", "feb", "mar", "abr", "mai", "jun", "jul", "ago", "set", "oct", "nov", "des"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  };
  function fmtShortDate(iso) {
    const dt = parseIso(iso);
    const ms = MONTHS_BY_LANG[ui.lang] || ES_MONTHS_SHORT;
    return `${dt.getDate()} ${ms[dt.getMonth()]} ${dt.getFullYear()}`;
  }
  function diffDaysIso(a, b) {
    return Math.max(1, Math.round(Math.abs(parseIso(b) - parseIso(a)) / 86400000) + 1);
  }

  function rangeSeries(base, fromIso, toIso) {
    const days = diffDaysIso(fromIso, toIso);
    const months = Math.max(0.25, days / 30);
    const f = +(0.37 * months).toFixed(3);
    const pf = +(f * 0.84).toFixed(3);
    const label = `${fmtShortDate(fromIso)} - ${fmtShortDate(toIso)} (${days} d)`;
    const dFrom = parseIso(fromIso);
    if (days <= 10) {
      const count = Math.max(3, Math.min(7, days));
      const labels = [], curr = [], prev = [];
      for (let i = 0; i < count; i++) {
        const dt = new Date(dFrom.getFullYear(), dFrom.getMonth(), dFrom.getDate() + Math.round((i * (days - 1)) / Math.max(1, count - 1)));
        labels.push(`${dt.getDate()} ${ES_MONTHS_SHORT[dt.getMonth()]}`);
        const w = 0.8 + ((dt.getDate() * 7 + i * 3) % 5) * 0.12;
        curr.push(Math.round((base * f / count) * w));
        prev.push(Math.round((base * pf / count) * (w * 0.96)));
      }
      return { label, labels, curr, prev, f, pf, months, days };
    }
    if (days <= 45) {
      const count = Math.max(3, Math.min(6, Math.ceil(days / 7)));
      const weights = [0.21, 0.28, 0.24, 0.33, 0.29, 0.35];
      const labels = Array.from({ length: count }, (_, i) => `Sem ${i + 1}`);
      const curr = labels.map((_, i) => Math.round(base * f * (weights[i % weights.length] / (count * 0.26))));
      const prev = curr.map((v, i) => Math.round(v * (0.81 + (i % 3) * 0.04)));
      return { label, labels, curr, prev, f, pf, months, days };
    }
    const count = Math.max(3, Math.min(6, Math.round(days / 30)));
    const labels = [];
    for (let i = 0; i < count; i++) {
      const mIdx = (dFrom.getMonth() + Math.round((i * Math.max(1, months - 1)) / Math.max(1, count - 1))) % 12;
      labels.push(ES_MONTHS_SHORT[mIdx].replace(/^./, c => c.toUpperCase()));
    }
    const curr = labels.map((_, i) => Math.round((base * f / count) * (0.82 + i * 0.09)));
    const prev = curr.map(v => Math.round(v * 0.84));
    return { label, labels, curr, prev, f, pf, months, days };
  }

  function dateRangePickerHtml() {
    const days = diffDaysIso(ui.dateFrom, ui.dateTo);
    const activeFrom = ui.drpDraftFrom || ui.dateFrom;
    const activeTo = ui.drpDraftTo || (ui.drpDraftFrom ? ui.drpDraftFrom : ui.dateTo);
    const [vY, vM] = (ui.drpMonth || "2026-12").split("-").map(Number);
    const firstDow = (new Date(vY, vM - 1, 1).getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(vY, vM, 0).getDate();
    const prevMonthDays = new Date(vY, vM - 1, 0).getDate();
    const cells = [];
    for (let i = firstDow - 1; i >= 0; i--) {
      cells.push(`<button class="drp-day muted-day" type="button" disabled>${prevMonthDays - i}</button>`);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${vY}-${String(vM).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const isEdge = iso === activeFrom || iso === activeTo;
      const inRange = !isEdge && activeFrom && activeTo && iso > activeFrom && iso < activeTo;
      cells.push(`<button class="drp-day ${isEdge ? "edge" : (inRange ? "in-range" : "")}" data-drp-day="${iso}" type="button">${d}</button>`);
    }
    const presets = [
      { id: "7d", label: "Últimos 7 días", from: "2026-12-05", to: "2026-12-11" },
      { id: "30d", label: "Últimos 30 días", from: "2026-11-12", to: "2026-12-11" },
      { id: "90d", label: "Últimos 90 días", from: "2026-09-13", to: "2026-12-11" },
      { id: "q4", label: "Trimestre Q4", from: "2026-10-01", to: "2026-12-31" },
      { id: "ytd", label: "Año 2026", from: "2026-01-01", to: "2026-12-11" }
    ];
    return `
      <div class="drp-wrap ${ui.drpOpen ? "open" : ""}" id="drpWrap">
        <button class="drp-trigger" id="drpTrigger" type="button" aria-expanded="${ui.drpOpen}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>${fmtShortDate(ui.dateFrom)} – ${fmtShortDate(ui.dateTo)}</span>
          <span class="drp-days-pill">${days} d</span>
        </button>
        ${ui.drpOpen ? `
          <div class="drp-popover ${ui.drpJustOpened ? "drp-anim" : ""}" role="dialog" aria-label="Selector de rango de fechas">
            <div class="drp-body">
              <div class="drp-presets">
                ${presets.map(p => `<button class="drp-preset-btn ${ui.dateFrom === p.from && ui.dateTo === p.to && !ui.drpDraftFrom ? "active" : ""}" data-drp-preset="${p.from}|${p.to}" type="button">${p.label}</button>`).join("")}
              </div>
              <div class="drp-cal">
                <div class="drp-cal-head">
                  <button class="drp-nav-btn" data-drp-nav="-1" type="button" aria-label="Mes anterior">‹</button>
                  <span class="drp-month-label">${ES_MONTHS_FULL[vM - 1]} ${vY}</span>
                  <button class="drp-nav-btn" data-drp-nav="1" type="button" aria-label="Mes siguiente">›</button>
                </div>
                <div class="drp-weekdays"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
                <div class="drp-grid">${cells.join("")}</div>
              </div>
            </div>
            <div class="drp-foot">
              <span class="xs mono muted">${fmtShortDate(activeFrom)} · ${fmtShortDate(activeTo)}</span>
              <div class="row" style="gap:6px">
                <button class="btn btn-ghost btn-sm" id="drpCancel" type="button">Cancelar</button>
                <button class="btn btn-primary btn-sm" id="drpApply" type="button">Aplicar rango</button>
              </div>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function deltaHtml(curr, prev) {
    if (!ui.compare || !prev) return "";
    const pct = ((curr - prev) / prev) * 100;
    return `<span class="${pct >= 0 ? "delta-up" : "delta-down"}">${pct >= 0 ? "+" : ""}${pct.toFixed(1).replace(".", ",")}%</span>`;
  }

  function barChartSvg(labels, curr, prev, cmp) {
    const W = 620, H = 200, pL = 44, pR = 12, pT = 14, pB = 30;
    const maxV = Math.max(1, ...curr, ...(cmp ? prev : [0])) * 1.15;
    const iW = W - pL - pR, iH = H - pT - pB, step = iW / labels.length;
    const bw = cmp ? Math.min(24, step * 0.3) : Math.min(34, step * 0.44);
    const grid = [0, 0.5, 1].map(f => {
      const y = pT + iH * (1 - f), v = Math.round(maxV * f);
      return `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="var(--border)" stroke-width="1"/><text x="${pL - 8}" y="${y + 4}" text-anchor="end" fill="var(--ink-muted)" font-size="10" font-family="var(--font-mono)">${v >= 1000 ? `${Math.round(v / 1000)}k` : v}</text>`;
    }).join("");
    const bars = labels.map((l, i) => {
      const cx = pL + step * i + step / 2;
      const hc = (curr[i] / maxV) * iH, yc = pT + iH - hc;
      let prevR = "", xc = cx - bw / 2;
      if (cmp) {
        const hp = (prev[i] / maxV) * iH, yp = pT + iH - hp;
        prevR = `<rect x="${cx - bw - 2}" y="${yp}" width="${bw}" height="${Math.max(2, hp)}" rx="3" fill="var(--border-strong)"/>`;
        xc = cx + 2;
      }
      return `${prevR}<rect x="${xc}" y="${yc}" width="${bw}" height="${Math.max(2, hc)}" rx="3" fill="var(--accent)"/><text x="${cx}" y="${H - 10}" text-anchor="middle" fill="var(--ink-secondary)" font-size="11">${esc(l)}</text>`;
    }).join("");
    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}">${grid}${bars}</svg>`;
  }

  function calcSplit(nom, res, org) {
    const pl = getPlan(org.plan), pol = org.defaultPolicy;
    const pFee = +(res * (pl.feePct / 100) + pl.feeFixedEur).toFixed(2);
    let oRoy = +(res * (pol.orgRoyaltyPct / 100)).toFixed(2);
    if (pol.officialMarketplaceDiscount) oRoy = +(oRoy * 0.5).toFixed(2);
    const exc = Math.max(0, res - nom);
    let pen = 0;
    if (pol.tieredPenalty && exc > 0) pen = +(Math.min(exc, nom * 0.1) * 0.5 + Math.max(0, exc - nom * 0.1)).toFixed(2);
    let seller = +(res - pFee - oRoy - pen).toFixed(2);
    if (seller > nom) { oRoy = +(oRoy + (seller - nom)).toFixed(2); seller = nom; }
    return { pFee, oRoy: +(oRoy + pen).toFixed(2), seller: Math.max(0, seller) };
  }

  function requireKycL2(reason, next) {
    const fan = getFan();
    if (fan.kycLevel >= 2) { next(); return; }
    openModal(`
      <div class="stack">
        <div class="row-between"><h2>Confirma tu identidad</h2><button class="btn btn-ghost btn-sm" id="cKyc" type="button">Cerrar</button></div>
        <p class="small secondary">Te lo pedimos una sola vez para ${esc(reason)} y evitar la compra automatizada.</p>
        <div class="field"><label for="kycDni">DNI o NIE</label><input class="input mono" id="kycDni" value="47829104K"/></div>
        <button class="btn btn-primary" id="okKyc" type="button">Confirmar identidad</button>
      </div>
    `);
    $("cKyc").onclick = closeModal;
    $("okKyc").onclick = () => { fan.kycLevel = 2; fan.phoneVerified = true; save(); closeModal(); toast("Identidad verificada."); render(); next(); };
  }

  // =========================================================================
  // 1. PUBLIC SITE (REAL DEDICATED PAGES, ZERO #ANCHOR LINKS, LAZY BROWSING)
  // =========================================================================
  function renderRichEventCatalog(list) {
    const totalPub = state.events.filter(e => isEventPubliclyListed(e)).length;
    const catTitle = ui.category === "Todos" ? t("catActive") : `${t("catalogTitle")} · ${tCat(ui.category)}`;
    if (!list.length) {
      return `<div class="surface" style="text-align:center;padding:36px"><p class="muted">${esc(t("catNoRes"))}</p></div>`;
    }
    const rankStatus = (ev) => {
      if (ev.status === "live" || ev.status === "on_sale") return 0;
      if (ev.status === "postponed") return 1;
      if (ev.status === "sold_out") return 2;
      if (ev.status === "finished") return 3;
      return 4; // cancelled / suspended
    };
    const ordered = [...list].sort((a, b) => rankStatus(a) - rankStatus(b));
    return `
      <div class="ev-cat-frame sub-stage">
        <div class="ev-cat-head">
          <span class="small" style="font-weight:700">${esc(catTitle)}</span>
          <span class="xs mono muted">${esc(t("catShowing"))} ${ordered.length} ${esc(t("catOf"))} ${totalPub} ${esc(t("catEventsWord"))}</span>
          <span class="pgc-ch pgc-ch-l" aria-hidden="true"></span>
          <span class="pgc-ch pgc-ch-r" aria-hidden="true"></span>
        </div>
        <div class="ev-cat-grid">
          ${ordered.map(ev => {
            const org = getOrg(ev.orgId);
            const venue = (org.venues || []).find(v => v.id === ev.venueId) || (org.venues || [])[0];
            const venueLoc = venue ? `${venue.name} · ${org.city}` : org.city;
            const minP = Math.min(...ev.ticketTypes.map(t => t.price));
            const sold = ev.ticketTypes.reduce((a, b) => a + b.sold, 0);
            const quota = ev.ticketTypes.reduce((a, b) => a + b.quota, 0);
            const occ = Math.round((sold / Math.max(1, quota)) * 100);
            const left = Math.max(0, quota - sold);
            const isFinished = ev.status === "finished";
            const isCancelled = ev.status === "cancelled" || ev.status === "suspended";
            const isEnded = isFinished || isCancelled;
            const isPostponed = ev.status === "postponed";
            const isSoldOut = !isEnded && (ev.status === "sold_out" || left === 0);
            const isLow = !isEnded && !isSoldOut && (left <= 50 || occ >= 90);
            const cardCls = isEnded ? "is-ended" : (isSoldOut ? "is-sold-out" : "");
            const statusPill = isFinished
              ? `<span class="ev-rich-pill ev-rich-pill-neutral"><span class="ev-pill-dot"></span>${esc(t("stFinished"))}</span>`
              : isCancelled
              ? `<span class="ev-rich-pill ev-rich-pill-danger"><span class="ev-pill-dot"></span>${esc(t("stCancelled"))}</span>`
              : isPostponed
              ? `<span class="ev-rich-pill ev-rich-pill-warn"><span class="ev-pill-dot"></span>${esc(t("stPostponed"))}</span>`
              : isSoldOut
              ? `<span class="ev-rich-pill ev-rich-pill-danger"><span class="ev-pill-dot"></span>${esc(t("stSoldOut"))}</span>`
              : (isLow
                ? `<span class="ev-rich-pill ev-rich-pill-warn"><span class="ev-pill-dot"></span>${esc(t("stLast"))}</span>`
                : `<span class="ev-rich-pill ev-rich-pill-ok"><span class="ev-pill-dot"></span>${esc(t("stOnSale"))}</span>`);
            const map = state.seatMaps[ev.mapId];
            const thirdTag = org.id === "org-2" || org.id === "org-4"
              ? "SeatShare"
              : (ev.ticketTypes.some(t => t.nominal) ? "Nominal" : (ev.policy.resaleEnabled ? t("lblOffResale") : t("lblNonTransf")));
            const traits = [
              tCat(ev.category),
              map && map.mode === "seated" ? t("lblSeated") : t("lblStanding"),
              thirdTag
            ].slice(0, 3);
            const aforoText = isFinished
              ? t("stFinished")
              : isCancelled
              ? t("stCancelled")
              : isSoldOut
              ? t("lblSoldWait")
              : (isLow ? `${t("lblOnlyLeft")} ${left} ${t("lblFree")}` : `${left} ${t("lblFreeTix")}`);
            const aforoStyle = isEnded
              ? "color:var(--ink-muted)"
              : (isSoldOut ? "color:var(--danger)" : (isLow ? "color:var(--warn)" : ""));
            const ctaLabel = isEnded ? t("btnSummary") : (isSoldOut ? t("cardWaitlist") : t("cardSeeTickets"));
            return `
              <article class="ev-rich-card ${cardCls}">
                <div class="stack-sm" style="gap:12px">
                  <div class="ev-rich-media" data-open-ev="${ev.id}">
                    <img src="${eventImage(ev)}" alt="${esc(ev.title)}" loading="lazy" decoding="async"/>
                    <div class="ev-rich-media-top">
                      ${statusPill}
                    </div>
                  </div>
                  <div>
                    <div class="ev-rich-title" data-open-ev="${ev.id}">${esc(ev.title)}</div>
                    <div class="xs muted name-with-badge" style="margin-top:4px">${esc(org.name)} ${tierBadgeHtml(org.badge, { size: "sm", score: org.reputationScore })}</div>
                  </div>
                  <div class="ev-trait-row">
                    ${traits.map(tr => `<span class="ev-trait-chip">${esc(tr)}</span>`).join("")}
                  </div>
                  <div class="ev-meta-rows">
                    <div class="ev-meta-row"><span>${esc(t("lblDateTime"))}</span><span>${fmtShortDate(ev.date)} · ${esc(ev.time)}</span></div>
                    <div class="ev-meta-row"><span>${esc(t("lblVenue"))}</span><span style="font-family:var(--font-sans);font-weight:500">${esc(venueLoc)}</span></div>
                    <div class="ev-meta-row"><span>${esc(t("lblAvail"))}</span><span style="${aforoStyle}">${esc(aforoText)}</span></div>
                  </div>
                </div>
                <div class="ev-rich-foot">
                  <div>
                    <div class="xs muted">${esc(t("cardFrom"))}</div>
                    <div class="ev-rich-price">${eur(minP)}</div>
                  </div>
                  <button class="btn ${isSoldOut || isEnded ? "" : "btn-primary"} btn-sm" data-open-ev="${ev.id}" type="button">${esc(ctaLabel)}</button>
                </div>
              </article>
            `;
          }).join("")}
        </div>
        <div class="ev-cat-foot">
          <span>${esc(t("catFootL"))}</span>
          <span class="mono xs">${esc(t("catFootR"))}</span>
        </div>
      </div>
    `;
  }

  function renderSwipeDeck(events, opts = {}) {
    const id = opts.id || "swipeDeck";
    if (!events || !events.length) return `<p class="small muted">Sin eventos disponibles actualmente.</p>`;
    const isInf = !!opts.infinite && events.length >= 3;
    const renderItems = isInf ? [...events, ...events, ...events] : events;
    return `
      <div class="k-swipe-viewport" data-swipe-wrap="${id}">
        <div class="k-swipe-track" id="${id}" data-swipe-deck="${id}" ${isInf ? `data-swipe-infinite="${events.length}"` : ""} role="region" aria-label="${esc(opts.ariaLabel || "Carrusel de eventos")}">
          ${renderItems.map((ev, idx) => {
            const realIdx = idx % events.length;
            const org = getOrg(ev.orgId);
            const minP = Math.min(...ev.ticketTypes.map(t => t.price));
            const sold = ev.ticketTypes.reduce((a, b) => a + b.sold, 0);
            const quota = Math.max(1, ev.ticketTypes.reduce((a, b) => a + b.quota, 0));
            const pct = Math.round((sold / quota) * 100);
            const stText = ev.status === "sold_out" ? t("stSoldOut") : (pct >= 80 ? t("stLast") : t("stOnSale"));
            const stCls = ev.status === "sold_out" || pct >= 80 ? "warn" : "ok";
            return `
              <div class="k-swipe-slide ${idx === 0 ? "is-center" : ""}" data-swipe-idx="${idx}" data-real-idx="${realIdx}">
                <button class="k-swipe-card k-strat-card" data-open-ev="${ev.id}" type="button">
                  <img class="k-swipe-img" src="${eventImage(ev)}" alt="${esc(ev.title)}" loading="lazy" draggable="false"/>
                  <div class="k-strat-halftone" aria-hidden="true"></div>
                  <div class="k-swipe-scrim" aria-hidden="true"></div>
                  <div class="k-strat-sheen" aria-hidden="true"></div>
                  <div class="k-strat-top">
                    <span class="k-strat-loc">${esc((org ? org.city : "Barcelona").toUpperCase())} · ${esc(fmtShortDate(ev.date).toUpperCase())}</span>
                    <span class="k-strat-dot ${stCls}">${esc(stText)}</span>
                  </div>
                  <div class="k-swipe-body">
                    <div class="k-swipe-title">${esc(ev.title)}</div>
                    <div class="k-swipe-venue">${esc(org ? org.name : "")}</div>
                    <div class="k-swipe-foot">
                      <div><span class="k-strat-stat">${eur(minP)}</span><span class="k-strat-stat-sub">${esc(t("cardOfficial"))}</span></div>
                      <span class="k-swipe-cta">${esc(t("cardTickets"))} <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span>
                    </div>
                  </div>
                </button>
              </div>
            `;
          }).join("")}
        </div>
        ${events.length > 1 ? `
          <div class="k-swipe-dots" data-swipe-dots="${id}" role="tablist" aria-label="Indicadores de carrusel">
            ${events.map((ev, idx) => `<button class="k-swipe-dot ${idx === 0 ? "active" : ""}" data-swipe-go="${id}:${idx}" type="button" aria-label="Ver ${esc(ev.title)}"></button>`).join("")}
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderPublicShell(bodyHtml) {
    const pubNav = [
      { id: "events", label: t("navEvents") },
      { id: "venues", label: t("navVenues") },
      { id: "how-it-works", label: t("navHow") },
      { id: "for-orgs", label: t("navOrgs") }
    ];
    return `
      <header class="site-nav">
        <div class="site-nav-inner">
          <button class="brand" data-pub="home" type="button" aria-label="KROWD Inicio">${wordmarkHtml()}</button>
          <nav class="nav-links" aria-label="Navegación principal">
            ${pubNav.map(n => `<button class="nav-link ${ui.pubPage === n.id ? "active" : ""}" data-pub="${n.id}" type="button">${esc(n.label)}</button>`).join("")}
          </nav>
          <div class="row">
            ${themeSwitchHtml()}
            <button class="k-sweep-btn k-sweep-sm" id="openLoginBtn" type="button"><span>${esc(t("signIn"))}</span></button>
          </div>
        </div>
      </header>

      <div class="land-wrap view-enter">
        ${bodyHtml}
      </div>

      <footer class="krowd-footer-band" aria-label="Pie de página KROWD">
        <div class="krowd-footer-inner">
          <div class="krowd-footer-cols">
            <div class="krowd-footer-col">
              <div class="krowd-footer-col-title">${esc(t("colPlatform"))}</div>
              <button class="krowd-footer-link" data-pub="events" type="button">${esc(t("navEvents"))}</button>
              <button class="krowd-footer-link" data-pub="venues" type="button">${esc(t("navVenues"))}</button>
              <button class="krowd-footer-link" data-pub="how-it-works" type="button">${esc(t("navHow"))}</button>
              <button class="krowd-footer-link" data-pub="for-orgs" type="button">${esc(t("navOrgs"))}</button>
            </div>
            <div class="krowd-footer-col">
              <div class="krowd-footer-col-title">${esc(t("colCompany"))}</div>
              <button class="krowd-footer-link" data-fdoc="about" type="button">${esc(t("fAbout"))}</button>
              <button class="krowd-footer-link" data-fdoc="team" type="button">${esc(t("fTeam"))}</button>
              <button class="krowd-footer-link" data-fdoc="careers" type="button">${esc(t("fCareers"))}</button>
              <button class="krowd-footer-link" data-fdoc="contact" type="button">${esc(t("fContact"))}</button>
            </div>
            <div class="krowd-footer-col">
              <div class="krowd-footer-col-title">${esc(t("colSupport"))}</div>
              <button class="krowd-footer-link" data-fdoc="faqs" type="button">${esc(t("fFaqs"))}</button>
              <button class="krowd-footer-link" data-fdoc="help" type="button">${esc(t("fHelp"))}</button>
              <button class="krowd-footer-link" data-fdoc="status" type="button">${esc(t("fStatus"))}</button>
              <button class="krowd-footer-link" id="openLoginFooter" type="button">${esc(t("fInternal"))}</button>
            </div>
            <div class="krowd-footer-col">
              <div class="krowd-footer-col-title">${esc(t("colLegal"))}</div>
              <button class="krowd-footer-link" data-fdoc="privacy" type="button">${esc(t("fPrivacy"))}</button>
              <button class="krowd-footer-link" data-fdoc="cookies" type="button">${esc(t("fCookies"))}</button>
              <button class="krowd-footer-link" data-fdoc="terms" type="button">${esc(t("fTerms"))}</button>
              <button class="krowd-footer-link" data-fdoc="legal" type="button">${esc(t("fLegal"))}</button>
            </div>
          </div>

          <div class="krowd-footer-sig">
            <div class="row" style="gap:14px">
              ${wordmarkHtml()}
              <span class="xs mono" style="color:#A6A0BA">© 2026 KROWD · Barcelona</span>
            </div>
            <div class="row" style="gap:14px;flex-wrap:wrap">
              <div class="lang-switcher" role="group" aria-label="Idioma">
                ${["ca", "es", "en"].map(code => `<button class="lang-btn ${ui.lang === code ? "active" : ""}" data-lang="${code}" type="button" aria-pressed="${ui.lang === code}">${code.toUpperCase()}</button>`).join("")}
              </div>
              <button class="krowd-footer-link" data-fdoc="cookies" type="button" style="font-size:0.78rem">${esc(t("fCookiePref"))}</button>
              <ul class="k-social-list" aria-label="Redes sociales de KROWD">
                <li class="k-social-item">
                  <a class="k-social-link" data-social="linkedin" aria-label="LinkedIn" href="https://linkedin.com/" target="_blank" rel="noopener noreferrer">
                    <span class="k-social-fill" aria-hidden="true"></span>
                    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z"/></svg>
                  </a>
                  <span class="k-social-tip">LinkedIn</span>
                </li>
                <li class="k-social-item">
                  <a class="k-social-link" data-social="instagram" aria-label="Instagram" href="https://instagram.com/" target="_blank" rel="noopener noreferrer">
                    <span class="k-social-fill" aria-hidden="true"></span>
                    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.9 3.9 0 0 0-1.417.923A3.9 3.9 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.9 3.9 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.9 3.9 0 0 0-.923-1.417A3.9 3.9 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599s.453.546.598.92c.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.5 2.5 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.5 2.5 0 0 1-.92-.598 2.5 2.5 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233s.008-2.388.046-3.231c.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92s.546-.453.92-.598c.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92m-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217m0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334"/></svg>
                  </a>
                  <span class="k-social-tip">Instagram</span>
                </li>
                <li class="k-social-item">
                  <a class="k-social-link" data-social="youtube" aria-label="YouTube" href="https://youtube.com/" target="_blank" rel="noopener noreferrer">
                    <span class="k-social-fill" aria-hidden="true"></span>
                    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8.051 1.999h.089c.822.003 4.987.033 6.11.335a2.01 2.01 0 0 1 1.415 1.42c.101.38.172.883.22 1.402l.01.104.022.26.008.104c.065.914.073 1.77.074 1.957v.075c-.001.194-.01 1.108-.082 2.06l-.008.105-.009.104c-.05.572-.124 1.14-.235 1.558a2.01 2.01 0 0 1-1.415 1.42c-1.16.312-5.569.334-6.18.335h-.142c-.309 0-1.587-.006-2.927-.052l-.17-.006-.087-.004-.171-.007-.171-.007c-1.11-.049-2.167-.128-2.654-.26a2.01 2.01 0 0 1-1.415-1.419c-.111-.417-.185-.986-.235-1.558L.09 9.82l-.008-.104A31 31 0 0 1 0 7.68v-.123c.002-.215.01-.958.064-1.778l.007-.103.003-.052.008-.104.022-.26.01-.104c.048-.519.119-1.023.22-1.402a2.01 2.01 0 0 1 1.415-1.42c.487-.13 1.544-.21 2.654-.26l.17-.007.172-.006.086-.003.171-.007A100 100 0 0 1 7.858 2zM6.4 5.209v4.818l4.157-2.408z"/></svg>
                  </a>
                  <span class="k-social-tip">YouTube</span>
                </li>
              </ul>
            </div>
            <span class="krowd-footer-ch krowd-footer-ch-tl" aria-hidden="true"></span>
            <span class="krowd-footer-ch krowd-footer-ch-tr" aria-hidden="true"></span>
          </div>
        </div>
      </footer>

      <nav class="mobile-tabbar" aria-label="Menú inferior">
        <button class="mob-tab ${ui.pubPage === "home" && !ui.eventId && !ui.orgPublicId ? "active" : ""}" data-pub="home" type="button">${mobIconSvg("home")}<span>${esc(t("navHome"))}</span></button>
        <button class="mob-tab ${ui.pubPage === "events" || ui.eventId ? "active" : ""}" data-pub="events" type="button">${mobIconSvg("events")}<span>${esc(t("navEvents"))}</span></button>
        <button class="mob-tab ${ui.pubPage === "venues" || ui.orgPublicId ? "active" : ""}" data-pub="venues" type="button">${mobIconSvg("venues")}<span>${esc(t("navVenues"))}</span></button>
        <button class="mob-tab ${ui.pubPage === "how-it-works" || ui.pubPage === "resale" ? "active" : ""}" data-pub="how-it-works" type="button">${mobIconSvg("rules")}<span>${esc(t("navHowShort"))}</span></button>
        <button class="mob-tab ${ui.pubPage === "for-orgs" ? "active" : ""}" data-pub="for-orgs" type="button">${mobIconSvg("orgs")}<span>${esc(t("navOrgsShort"))}</span></button>
      </nav>
    `;
  }

  function renderEventsViewBar() {
    const icList = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`;
    const icCal = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2.5"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
    const icMap = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>`;
    return `
      <div class="ev-view-seg" role="tablist" aria-label="Modo de visualización de cartelera">
        <button class="ev-view-btn ${ui.evView === "list" ? "active" : ""}" data-ev-view="list" type="button">${icList}<span>${esc(t("viewList"))}</span></button>
        <button class="ev-view-btn ${ui.evView === "calendar" ? "active" : ""}" data-ev-view="calendar" type="button">${icCal}<span>${esc(t("viewCal"))}</span></button>
        <button class="ev-view-btn ${ui.evView === "map" ? "active" : ""}" data-ev-view="map" type="button">${icMap}<span>${esc(t("viewMap"))}</span></button>
      </div>
    `;
  }

  function getMyPersonalCalendarItems(fan) {
    if (!fan) return [];
    const items = [];
    const seenKeys = new Set();
    const myTix = state.tickets.filter(t => t.ownerFanId === fan.id);
    myTix.forEach(t => {
      const ev = getEvent(t.eventId);
      if (!ev) return;
      const org = getOrg(ev.orgId);
      const isPast = t.checkedIn || ev.status === "finished";
      const key = `${ev.date}::${ev.title}`;
      seenKeys.add(key);
      items.push({
        id: ev.id,
        ticketId: t.id,
        date: ev.date,
        time: ev.time || "21:00",
        title: ev.title,
        category: ev.category || "Directo",
        venue: org ? org.name : "KROWD",
        city: org ? org.city : "Barcelona",
        seatLabel: t.seatLabel,
        img: eventImage(ev),
        kind: isPast ? "attended" : "upcoming",
        minPrice: Math.min(...ev.ticketTypes.map(x => x.price))
      });
    });
    (fan.poaps || []).forEach(p => {
      const ev = state.events.find(e => e.title === p.eventTitle);
      const date = p.date || (ev ? ev.date : "2026-10-18");
      const key = `${date}::${p.eventTitle}`;
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      items.push({
        id: ev ? ev.id : null,
        ticketId: null,
        date,
        time: ev ? (ev.time || "21:00") : "21:00",
        title: p.eventTitle,
        category: "Recuerdo verificado",
        venue: p.venue || "KROWD",
        city: "Barcelona",
        seatLabel: "Asistencia validada",
        img: p.img || (ev ? eventImage(ev) : "./assets/crowd-community.jpg"),
        kind: "attended",
        minPrice: null
      });
    });
    return items.sort((a, b) => a.date.localeCompare(b.date));
  }

  function renderEventsCalendarView(list, opts = {}) {
    const isPersonal = !!opts.personalMode;
    const isFan = state.sessionRole === "fan";
    const fan = isFan ? getFan() : null;
    const mineActive = isPersonal || (isFan && ui.evCalMineOnly);
    const items = mineActive ? getMyPersonalCalendarItems(fan) : list.map(ev => {
      const org = getOrg(ev.orgId);
      return {
        id: ev.id,
        ticketId: null,
        date: ev.date,
        time: ev.time || "21:00",
        title: ev.title,
        category: ev.category,
        venue: org ? org.name : "",
        city: org ? org.city : "Barcelona",
        seatLabel: null,
        img: eventImage(ev),
        kind: ev.status === "finished" ? "attended" : "upcoming",
        status: ev.status,
        minPrice: Math.min(...ev.ticketTypes.map(t => t.price))
      };
    });

    const [yr, mo] = (ui.evCalMonth || "2026-12").split("-").map(Number);
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const dowNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    const firstDow = (new Date(yr, mo - 1, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(yr, mo, 0).getDate();
    const byDate = {};
    items.forEach(it => {
      if (!byDate[it.date]) byDate[it.date] = [];
      byDate[it.date].push(it);
    });
    const monthPrefix = `${yr}-${String(mo).padStart(2, "0")}`;
    const monthItems = items.filter(it => it.date.startsWith(monthPrefix)).sort((a, b) => a.date.localeCompare(b.date));
    const shownItems = ui.evCalDay ? (byDate[ui.evCalDay] || []) : monthItems;
    const grouped = [];
    shownItems.forEach(it => {
      let g = grouped.find(x => x.date === it.date);
      if (!g) { g = { date: it.date, items: [] }; grouped.push(g); }
      g.items.push(it);
    });
    const monthsWithEvs = [...new Set(items.map(e => e.date.slice(0, 7)))].sort();
    const nextUp = items.find(it => it.kind === "upcoming");
    const pastCount = items.filter(it => it.kind === "attended").length;
    const upCount = items.filter(it => it.kind === "upcoming").length;

    let cells = "";
    for (let i = 0; i < firstDow; i++) cells += `<span class="ev-cal-cell empty"></span>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${monthPrefix}-${String(d).padStart(2, "0")}`;
      const dayEvs = byDate[iso] || [];
      const isSel = ui.evCalDay === iso;
      const allPast = dayEvs.length > 0 && dayEvs.every(x => x.kind === "attended");
      cells += `
        <button class="ev-cal-cell ${dayEvs.length ? "has-ev" : ""} ${allPast ? "is-past" : ""} ${isSel ? "selected" : ""}" data-evcal-day="${iso}" type="button" aria-label="${d} de ${monthNames[mo - 1]}${dayEvs.length ? `, ${dayEvs.length} evento(s)` : ""}">
          ${dayEvs.length ? `<img class="ev-cal-cell-thumb" src="${dayEvs[0].img}" alt="" aria-hidden="true"/>` : ""}
          <span class="ev-cal-cell-num">${d}</span>
          ${dayEvs.length ? `<span class="ev-cal-cell-dot" aria-hidden="true"></span>` : ""}
        </button>
      `;
    }
    return `
      <div class="stack sub-stage">
        ${mineActive ? `
          <div class="grid-2">
            <div class="surface row-between" style="padding:16px 20px">
              <div>
                <div class="xs mono" style="color:var(--accent)">PRÓXIMO EVENTO</div>
                <div style="font-weight:700;font-size:1rem;margin-top:2px">${nextUp ? esc(nextUp.title) : "Sin entradas próximas"}</div>
                <div class="xs muted">${nextUp ? `${esc(nextUp.date)} · ${esc(nextUp.time)} · ${esc(nextUp.venue)}` : "Explora la cartelera para tu próxima cita."}</div>
              </div>
              ${nextUp && nextUp.ticketId ? `<button class="btn btn-primary btn-sm" data-open-qr="${nextUp.ticketId}" type="button">Ver QR</button>` : ""}
            </div>
            <div class="surface row-between" style="padding:16px 20px">
              <div>
                <div class="xs mono muted">TU HISTORIAL EN KROWD</div>
                <div style="font-weight:700;font-size:1rem;margin-top:2px">${upCount} ${upCount === 1 ? "próximo" : "próximos"} · ${pastCount} ${pastCount === 1 ? "asistido" : "asistidos"}</div>
                <div class="ev-cal-legend" style="margin-top:4px">
                  <span><i class="ev-cal-legend-dot" style="background:var(--accent)"></i>Próximo</span>
                  <span><i class="ev-cal-legend-dot" style="background:var(--ok)"></i>Asistido</span>
                </div>
              </div>
            </div>
          </div>
        ` : ""}
        <div class="ev-cal-layout">
          <aside class="ev-cal-panel">
            <div class="ev-cal-head">
              <button class="icon-btn" data-evcal-nav="-1" type="button" aria-label="Mes anterior">‹</button>
              <div class="ev-cal-month-title">${monthNames[mo - 1]} ${yr}</div>
              <button class="icon-btn" data-evcal-nav="1" type="button" aria-label="Mes siguiente">›</button>
            </div>
            <div class="ev-cal-dow"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
            <div class="ev-cal-grid">${cells}</div>
            <div class="row-between" style="padding-top:8px;border-top:1px solid var(--border)">
              <span class="xs muted">${monthItems.length} ${monthItems.length === 1 ? "cita" : "citas"} en ${monthNames[mo - 1].toLowerCase()}</span>
              ${ui.evCalDay ? `<button class="btn btn-ghost btn-sm" id="evCalClearDay" type="button">Ver todo el mes</button>` : ""}
            </div>
            ${!isPersonal && isFan ? `
              <label class="row small" style="gap:8px;padding-top:6px;border-top:1px solid var(--border);cursor:pointer">
                <input type="checkbox" id="evCalMineToggle" ${ui.evCalMineOnly ? "checked" : ""}/>
                <span><strong>Solo mis eventos</strong> (comprados y asistidos)</span>
              </label>
            ` : ""}
            ${monthsWithEvs.length > 0 ? `
              <div class="row" style="gap:6px">
                ${monthsWithEvs.map(ym => {
                  const [y2, m2] = ym.split("-").map(Number);
                  return `<button class="btn btn-sm ${ym === monthPrefix ? "btn-primary" : "btn-ghost"}" data-evcal-jump="${ym}" type="button">${monthNames[m2 - 1].slice(0, 3)} ${String(y2).slice(2)}</button>`;
                }).join("")}
              </div>
            ` : ""}
          </aside>
          <div class="ev-cal-agenda">
            <div class="row-between">
              <div>
                <h3>${ui.evCalDay ? `Agenda del ${ui.evCalDay}` : (mineActive ? `Tus eventos en ${monthNames[mo - 1]}` : `Próximas citas en ${monthNames[mo - 1]}`)}</h3>
                <p class="xs muted" style="margin-top:2px">${mineActive ? "Tus entradas compradas y conciertos o partidos a los que ya has asistido." : "Pulsa cualquier fecha en el calendario o abre directamente un evento."}</p>
              </div>
              <span class="tag">${shownItems.length} ${shownItems.length === 1 ? "evento" : "eventos"}</span>
            </div>
            ${grouped.length ? grouped.map(g => {
              const dt = new Date(`${g.date}T12:00:00`);
              const dayNum = String(dt.getDate()).padStart(2, "0");
              const dow = dowNames[dt.getDay()];
              return `
                <div class="ev-agenda-day">
                  <div class="ev-agenda-date">
                    <span class="ev-agenda-num">${dayNum}</span>
                    <span class="ev-agenda-dow">${dow}</span>
                  </div>
                  <div class="ev-agenda-cards">
                    ${g.items.map(it => `
                      <div class="ev-agenda-row" ${it.id ? `data-open-ev="${it.id}"` : ""} role="button" tabindex="0">
                        <div class="row" style="gap:12px;flex-wrap:nowrap;min-width:0">
                          <img class="ev-agenda-thumb" src="${it.img}" alt="${esc(it.title)}" loading="lazy"/>
                          <div style="min-width:0">
                            <div class="xs mono muted">${esc(it.time)} · ${esc(it.category)}</div>
                            <div style="font-weight:700;font-size:0.96rem;margin-top:2px">${esc(it.title)}</div>
                            <div class="xs muted">${esc(it.venue)} · ${esc(it.seatLabel || it.city)}</div>
                          </div>
                        </div>
                        <div class="row" style="gap:8px;flex-shrink:0">
                          ${mineActive
                            ? (it.kind === "attended"
                              ? `<span class="status-dot-pill status-dot-ok">Asistido</span>`
                              : (it.ticketId ? `<button class="btn btn-primary btn-sm" data-open-qr="${it.ticketId}" type="button">Ver QR</button>` : `<span class="tag tag-accent">Próximo</span>`))
                            : `${statusTag(it.status)}<span class="mono small" style="font-weight:700">Desde ${eur(it.minPrice)}</span>`}
                        </div>
                      </div>
                    `).join("")}
                  </div>
                </div>
              `;
            }).join("") : `
              <div class="surface stack-sm" style="text-align:center;padding:36px 20px">
                <strong>Sin eventos en ${ui.evCalDay ? ui.evCalDay : monthNames[mo - 1]}</strong>
                <p class="small muted">Prueba otro día o salta a un mes con citas registradas.</p>
                ${monthsWithEvs.length ? `<div style="margin-top:6px"><button class="btn btn-primary btn-sm" data-evcal-jump="${monthsWithEvs[0]}" type="button">Ir a ${monthNames[Number(monthsWithEvs[0].split("-")[1]) - 1]}</button></div>` : ""}
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function getMapVenuePins(list) {
    const coords = {
      "org-1": { lat: 41.3745, lng: 2.1695, distKm: 1.1, hood: "Poble-sec · Paral·lel" },
      "org-2": { lat: 41.4036, lng: 2.1565, distKm: 1.8, hood: "Vila de Gràcia" },
      "org-3": { lat: 41.3714, lng: 2.1575, distKm: 2.3, hood: "Montjuïc" },
      "org-4": { lat: 41.4106, lng: 2.1642, distKm: 2.6, hood: "Vila de Gràcia · Nou Sardenya" },
      "org-5": { lat: 41.4112, lng: 2.2255, distKm: 4.8, hood: "Parc del Fòrum · Besòs" },
      "org-6": { lat: 41.3752, lng: 2.1671, distKm: 1.2, hood: "Paral·lel · Poble-sec" }
    };
    const orgIds = [...new Set(list.map(e => e.orgId))];
    let pins = orgIds.map((oid, idx) => {
      const o = getOrg(oid);
      const evs = list.filter(e => e.orgId === oid);
      const c = coords[oid] || { lat: 41.39 + idx * 0.008, lng: 2.18 + idx * 0.008, distKm: 2.4, hood: o?.city || "Barcelona" };
      const minP = Math.min(...evs.flatMap(e => e.ticketTypes.map(t => t.price)));
      return { org: o, evs, minP, ...c };
    });
    if (ui.evMapRadius === "near") pins = pins.filter(p => p.distKm <= 2.0);
    return { pins, totalOrgs: orgIds.length };
  }

  function renderMapDrawerInner(activePin) {
    if (!activePin) return `<p class="small muted">No hay recintos en este radio con los filtros actuales.</p>`;
    return `
      <div class="row" style="gap:12px;flex-wrap:nowrap">
        <img class="avatar avatar-lg" src="${orgImage(activePin.org)}" alt="${esc(activePin.org.name)}" style="border-radius:14px"/>
        <div style="min-width:0">
          <div class="xs mono" style="color:var(--accent)">A ${String(activePin.distKm).replace(".", ",")} km de ti · ${esc(activePin.hood)}</div>
          <h3 class="name-with-badge" style="margin-top:2px">${esc(activePin.org.name)} ${tierBadgeHtml(activePin.org.badge, { size: "sm", score: activePin.org.reputationScore })}</h3>
          <div class="xs muted">${esc(activePin.org.category)} · ${activePin.evs.length} ${activePin.evs.length === 1 ? "evento" : "eventos"} activos</div>
        </div>
      </div>
      <div class="stack-sm" style="margin-top:4px">
        ${activePin.evs.map(ev => {
          const minP = Math.min(...ev.ticketTypes.map(t => t.price));
          return `
            <button class="ev-agenda-row" data-open-ev="${ev.id}" type="button">
              <div class="row" style="gap:10px;flex-wrap:nowrap;min-width:0">
                <img class="ev-agenda-thumb" src="${eventImage(ev)}" alt="${esc(ev.title)}" style="width:48px;height:48px"/>
                <div style="min-width:0">
                  <div class="xs mono muted">${esc(ev.date)} · ${esc(ev.time || "21:00")}</div>
                  <div style="font-weight:700;font-size:0.9rem;color:var(--ink-primary)">${esc(ev.title)}</div>
                  <div class="xs mono" style="color:var(--accent);font-weight:600">Desde ${eur(minP)}</div>
                </div>
              </div>
              ${statusTag(ev.status)}
            </button>
          `;
        }).join("")}
      </div>
      <button class="btn btn-sm" data-open-org="${activePin.org.id}" type="button" style="margin-top:auto">Ver ficha completa del recinto</button>
    `;
  }

  function renderEventsMapView(list) {
    const { pins, totalOrgs } = getMapVenuePins(list);
    const activePin = pins.find(p => p.org.id === ui.evMapOrgId) || pins[0];
    window.__krowdMapPayload = { pins, activeOrgId: activePin ? activePin.org.id : null };
    return `
      <div class="ev-map-layout sub-stage">
        <div class="k-city-map-card" role="region" aria-label="Mapa interactivo de eventos en Barcelona">
          <div id="krowdLeafletMap" class="k-leaflet-map"></div>
          <div class="k-map-top-bar">
            <div class="row" style="gap:6px">
              <button class="k-map-chip ${ui.evMapRadius === "all" ? "active" : ""}" data-map-rad="all" type="button">Toda Barcelona (${totalOrgs})</button>
              <button class="k-map-chip ${ui.evMapRadius === "near" ? "active" : ""}" data-map-rad="near" type="button">Cerca de ti (&lt; 2 km)</button>
            </div>
            <button class="k-map-chip" id="mapRecenterBtn" type="button">Centrar mapa</button>
          </div>
        </div>
        <aside class="k-map-drawer" id="kMapDrawer">
          ${renderMapDrawerInner(activePin)}
        </aside>
      </div>
    `;
  }

  function renderEventsCatalogByMode(list) {
    if (ui.evView === "calendar") return renderEventsCalendarView(list);
    if (ui.evView === "map") return renderEventsMapView(list);
    return renderRichEventCatalog(list);
  }

  function renderLanding() {
    if (ui.eventId) return renderPublicShell(`<div style="padding-top:32px">${renderEventDetail(ui.eventId)}</div>`);
    if (ui.orgPublicId) return renderPublicShell(`<div style="padding-top:32px">${renderOrgPublic(ui.orgPublicId)}</div>`);
    if (ui.fanPublicId) return renderPublicShell(`<div style="padding-top:32px">${renderPublicFanProfile(ui.fanPublicId)}</div>`);

    if (ui.pubPage === "events") {
      const cats = ["Todos", "Música", "Deporte", "Festivales", "Comedia", "Cultura"];
      const list = state.events.filter(e => isEventPubliclyListed(e) && (ui.category === "Todos" || e.category === ui.category) && (!ui.search || e.title.toLowerCase().includes(ui.search.toLowerCase())));
      return renderPublicShell(`
        <div style="padding-top:40px">
          <div class="page-head">
            <h1>${esc(t("catalogTitle"))}</h1>
            <input class="input" id="evSearch" placeholder="${esc(t("searchPh"))}" value="${esc(ui.search)}" style="width:240px;height:38px"/>
          </div>
          <div class="ev-toolbar-bar">
            <div class="row">
              ${cats.map(c => `<button class="btn btn-sm ${ui.category === c ? "btn-primary" : "btn-ghost"}" data-cat="${c}" type="button">${esc(tCat(c))}</button>`).join("")}
            </div>
            ${renderEventsViewBar()}
          </div>
          ${renderEventsCatalogByMode(list)}
        </div>
      `);
    }

    if (ui.pubPage === "venues") {
      const rkMult = { today: 0.14, week: 1, month: 4.1, all: 16.5 }[ui.rkPeriod] || 1;
      const rkTabs = [
        { id: "today", label: t("rkToday") },
        { id: "week", label: t("rkWeek") },
        { id: "month", label: t("rkMonth") },
        { id: "all", label: t("rkAll") }
      ];
      const ranked = [...state.organizers].sort((a, b) => b.financials.grossEur - a.financials.grossEur);
      const badgeBgs = ["#CBB8FF", "#B8D4FF", "#EEE8FF"];
      return renderPublicShell(`
        <div style="padding-top:44px" class="stack">
          <div>
            <h1 class="land-h1" style="font-size:clamp(2.2rem,4vw,3.1rem)">${esc(t("venuesTitle"))}<span class="dot">.</span></h1>
            <p class="land-lead" style="margin-top:10px">${esc(t("venuesSub"))}</p>
          </div>
          <div class="grid-3">
            ${state.organizers.map(o => {
              const evCount = state.events.filter(e => e.orgId === o.id && e.status !== "draft").length;
              return `
                <article class="venue-card">
                  <div class="venue-card-media">
                    <img src="${orgImage(o)}" alt="${esc(o.name)}" loading="lazy" decoding="async"/>
                  </div>
                  <div class="venue-card-body">
                    <div class="stack-sm">
                      <h3 class="name-with-badge">${esc(o.name)} ${tierBadgeHtml(o.badge, { score: o.reputationScore })}</h3>
                      <div class="small muted">${esc(tCat(o.category))} · ${esc(o.city)}</div>
                      <div class="xs muted">${evCount} ${esc(t("venActiveEvs"))} · ${o.followers.toLocaleString("es-ES")} ${esc(t("venFollowers"))}</div>
                    </div>
                    <div>
                      <button class="btn btn-sm" data-open-org="${o.id}" type="button" style="width:100%">${esc(t("venSeeLineup"))}</button>
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>

          <section style="padding-top:24px" class="stack">
            <div class="row-between">
              <div>
                <h2 class="section-accent">${esc(t("venTopH2"))}</h2>
                <p class="small secondary" style="margin-top:4px">${esc(t("venTopSub"))}</p>
              </div>
            </div>
            <div class="line-tabs" role="tablist">
              ${rkTabs.map(tab => `<button class="line-tab ${ui.rkPeriod === tab.id ? "active" : ""}" data-rk-period="${tab.id}" type="button">${esc(tab.label)}</button>`).join("")}
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th class="mono">#</th>
                    <th class="mono">${esc(t("thOrg"))}</th>
                    <th class="mono">${esc(t("thGrowth"))}</th>
                    <th class="mono">${esc(t("thTix"))}</th>
                    <th class="mono" style="text-align:right">${esc(t("thRep"))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${ranked.map((o, idx) => {
                    const ini = o.name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
                    const growth = Math.max(0.4, 3.4 - idx * 0.55).toFixed(1).replace(".", ",");
                    const tix = Math.max(120, Math.round(o.ticketsThisMonth * rkMult * 0.25));
                    return `
                      <tr style="cursor:pointer" data-open-org="${o.id}">
                        <td class="mono muted">${idx + 1}</td>
                        <td>
                          <div class="row" style="flex-wrap:nowrap">
                            <span style="width:40px;height:40px;border-radius:999px;background:${badgeBgs[idx % badgeBgs.length]};color:#17151F;display:inline-flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:0.85rem;font-weight:600;flex-shrink:0">${esc(ini)}</span>
                            <div>
                              <div class="name-with-badge" style="font-family:var(--font-display);font-weight:800;font-size:1rem">${esc(o.name)} ${tierBadgeHtml(o.badge, { size: "sm", score: o.reputationScore })}</div>
                              <div class="xs muted">${esc(o.category)} · ${esc(o.city)}</div>
                            </div>
                          </div>
                        </td>
                        <td class="mono" style="color:var(--accent);font-weight:600">+${growth}%</td>
                        <td class="mono">${tix.toLocaleString("es-ES")}+</td>
                        <td class="mono" style="text-align:right">${tierBadgeHtml(o.badge, { size: "sm", showLabel: true, score: o.reputationScore })}</td>
                      </tr>
                    `;
                  }).join("")}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      `);
    }

    if (ui.pubPage === "how-it-works" || ui.pubPage === "resale") {
      const HOW_I18N = {
        es: {
          kicker: "Guía para fans",
          ctaTag: "Acceso para fans registrados",
          ctaH2: "¿Buscas una entrada agotada o quieres acceder a la reventa oficial?",
          ctaBody: "Crea tu cuenta en segundos para entrar en el mercado oficial sin sobreprecio, apuntarte a listas de espera con prioridad y empezar a sumar Krowdies.",
          steps: [
            { n: "01", title: "Encuentra tu próximo directo y compra al precio oficial", body: "Explora conciertos, partidos y teatro en lista, calendario o mapa. El precio que ves al entrar es el que pagas al final, sin recargos sorpresa en el último paso.", note: "Pagas en segundos con tarjeta, Apple Pay, Google Pay o Bizum y tu entrada queda guardada en tu cuenta al instante." },
            { n: "02", title: "Entra en puerta con un QR dinámico que funciona sin cobertura", body: "El día del evento solo abres tu pase en el móvil. El código QR cambia cada 15 segundos para evitar capturas y se valida al instante en la puerta.", note: "Si la red falla por saturación en la sala, tu pase sigue funcionando sin conexión." },
            { n: "03", title: "Si cambian tus planes, revende al precio justo o cédela en dos toques", body: "Desde tu cuenta puedes poner tu entrada en la reventa oficial dentro del tope que marca la sala, regalarla a un amigo o ceder una jornada de tu abono con SeatShare.", note: "La reventa oficial, las subastas y las listas de espera son solo para usuarios registrados, así frenamos bots y damos prioridad a fans reales." },
            { n: "04", title: "Guarda tu historial real de directos en un mismo lugar", body: "Cada vez que el equipo de puerta valida tu acceso, ese concierto o partido queda registrado en tu perfil junto con recuerdos digitales y fotos de la noche.", note: "Tu recorrido en directo ordenado: salas a las que vuelves, artistas que sigues y amigos con los que coincides." },
            { n: "05", title: "Suma Krowdies y consigue ventajas por volver", body: "Asistir, participar y ceder tu plaza cuando no puedes ir suma Krowdies. Al subir de nivel (Explorer, Fan, Elite e Insider), accedes antes a preventas, encuestas y ventajas exclusivas.", note: "Beneficios directos de tus recintos y artistas habituales, sin intermediarios." }
          ],
          faqs: [
            { q: "¿Por qué tengo que registrarme para acceder a la reventa oficial y las subastas?", a: "Pedir registro en la reventa permite comprobar que eres una persona real, aplicar límites por cuenta, respetar el turno de las listas de espera y frenar revendedores automáticos." },
            { q: "¿Qué ocurre si no tengo conexión a internet en la puerta del recinto?", a: "Tu pase queda guardado en tu móvil antes del evento. El QR dinámico y el escáner de puerta validan tu entrada aunque no haya cobertura." },
            { q: "¿Qué pasa si el evento se aplaza o se cancela?", a: "Si el organizador aplaza la fecha, tus entradas siguen sirviendo para el nuevo día. Si se cancela definitivamente, devolvemos el importe automáticamente al mismo método de pago." },
            { q: "¿Puedo regalar una entrada o compartir mi abono de temporada (SeatShare)?", a: "Sí. Si el evento lo permite, transfieres una entrada gratis a un contacto en un clic. Con SeatShare puedes ceder tu asiento de abono para un partido concreto y recibir compensación más Krowdies." },
            { q: "¿Qué son los Krowdies y para qué sirven los niveles Explorer, Fan, Elite e Insider?", a: "Los Krowdies son puntos que ganas al asistir a eventos y participar en la comunidad. Si los bloqueas en tu perfil subes de nivel y consigues prioridad en preventas, acceso a clubes de artistas, descuentos y experiencias privadas." },
            { q: "¿Cuándo me pedirá KROWD verificar mi documento de identidad?", a: "Solo cuando hace falta. Para explorar y comprar entradas generales bastan tu correo y tu teléfono. Pedimos verificación de identidad solo en entradas nominales de alta demanda o para cobrar ventas en reventa." }
          ]
        },
        ca: {
          kicker: "Guia per a fans",
          ctaTag: "Accés per a fans registrats",
          ctaH2: "Busques una entrada exhaurida o vols accedir a la reventa oficial?",
          ctaBody: "Crea el teu compte en segons per entrar al mercat oficial sense sobrepreu, apuntar-te a llistes d'espera amb prioritat i començar a sumar Krowdies.",
          steps: [
            { n: "01", title: "Troba el teu pròxim directe i compra al preu oficial", body: "Explora concerts, partits i teatre en llista, calendari o mapa. El preu que veus en entrar és el que pagues al final, sense recàrrecs sorpresa.", note: "Pagues en segons amb targeta, Apple Pay, Google Pay o Bizum i l'entrada queda guardada al teu compte a l'instant." },
            { n: "02", title: "Entra a porta amb un QR dinàmic que funciona sense cobertura", body: "El dia de l'esdeveniment només obres el teu passi al mòbil. El codi QR canvia cada 15 segons per evitar captures i es valida a l'instant a la porta.", note: "Si la xarxa falla per saturació a la sala, el teu passi segueix funcionant sense connexió." },
            { n: "03", title: "Si canvien els plans, reven al preu just o cedeix-la en dos tocs", body: "Des del teu compte pots posar l'entrada a la reventa oficial dins el topall que marca la sala, regalar-la a un amic o cedir una jornada de l'abonament amb SeatShare.", note: "La reventa oficial, les subhastes i les llistes d'espera són només per a usuaris registrats per frenar bots i prioritzar fans reals." },
            { n: "04", title: "Guarda el teu historial real de directes en un mateix lloc", body: "Cada vegada que l'equip de porta valida el teu accés, aquell concert o partit queda registrat al teu perfil amb records digitals i fotos de la nit.", note: "El teu recorregut en directe ordenat: sales on tornes, artistes que segueixes i amics amb qui coincideixes." },
            { n: "05", title: "Suma Krowdies i aconsegueix avantatges per tornar", body: "Assistir, participar i cedir la plaça quan no pots anar suma Krowdies. En pujar de nivell (Explorer, Fan, Elite i Insider), accedeixes abans a prevendes, enquestes i avantatges exclusius.", note: "Beneficis directes dels teus recintes i artistes habituals, sense intermediaris." }
          ],
          faqs: [
            { q: "Per què m'he de registrar per accedir a la reventa oficial i les subhastes?", a: "Demanar registre a la reventa permet comprovar que ets una persona real, aplicar límits per compte, respectar el torn de les llistes d'espera i frenar revenedors automàtics." },
            { q: "Què passa si no tinc connexió a internet a la porta del recinte?", a: "El teu passi queda guardat al mòbil abans de l'esdeveniment. El QR dinàmic i l'escàner de porta validen l'entrada encara que no hi hagi cobertura." },
            { q: "Què passa si l'esdeveniment s'ajorna o es cancel·la?", a: "Si l'organitzador ajorna la data, les entrades segueixen servint per al nou dia. Si es cancel·la definitivament, retornem l'import automàticament al mateix mètode de pagament." },
            { q: "Puc regalar una entrada o compartir el meu abonament de temporada (SeatShare)?", a: "Sí. Si l'esdeveniment ho permet, transfereixes una entrada gratis a un contacte en un clic. Amb SeatShare pots cedir el seient d'abonament per a un partit concret i rebre compensació més Krowdies." },
            { q: "Què són els Krowdies i per a què serveixen Explorer, Fan, Elite i Insider?", a: "Els Krowdies són punts que guanyes en assistir a esdeveniments i participar a la comunitat. Si els bloqueges al perfil puges de nivell i guanyes prioritat en prevendes, clubs d'artistes, descomptes i experiències privades." },
            { q: "Quan em demanarà KROWD verificar el document d'identitat?", a: "Només quan cal. Per explorar i comprar entrades generals n'hi ha prou amb correu i telèfon. Demanem verificació només en entrades nominals d'alta demanda o per cobrar vendes en reventa." }
          ]
        },
        en: {
          kicker: "Fan guide",
          ctaTag: "Registered fans only",
          ctaH2: "Looking for a sold-out ticket or official face-value resale?",
          ctaBody: "Create your account in seconds to enter the official resale market with zero markup, join priority waitlists, and start earning Krowdies.",
          steps: [
            { n: "01", title: "Find your next live event and pay the official face value", body: "Browse concerts, matches, and theater by list, calendar, or map. The price shown upfront is the final price you pay, with zero checkout surprises.", note: "Pay in seconds with card, Apple Pay, Google Pay, or Bizum and your ticket lands in your account immediately." },
            { n: "02", title: "Scan at the door with a dynamic QR that works offline", body: "On event day, simply open your pass on your phone. The QR refreshes every 15 seconds to prevent screenshot fraud and scans instantly at the door.", note: "Even if venue signal drops, your pass keeps working offline on your device." },
            { n: "03", title: "Plans changed? Resell at face value or share in two taps", body: "List your ticket on the official resale market within the venue's price cap, gift it to a friend, or share a season-ticket seat for one match with SeatShare.", note: "Official resale, auctions, and waitlists require a verified account to stop bots and prioritize real fans." },
            { n: "04", title: "Keep your verified live-event history in one place", body: "Every door scan adds the show or match to your verified timeline alongside collectible memories and photos from the night.", note: "Your live journey organized: venues you return to, artists you follow, and friends you went with." },
            { n: "05", title: "Earn Krowdies and unlock real perks for showing up", body: "Attending, participating, and releasing unused seats earns Krowdies. Leveling up (Explorer, Fan, Elite, Insider) unlocks early presales, polls, and exclusive perks.", note: "Direct loyalty perks from your favorite venues and artists, with no middlemen." }
          ],
          faqs: [
            { q: "Why do I need an account to access official resale and auctions?", a: "Requiring registration lets us verify real fans, enforce per-account limits, honor waitlist queues, and keep automated scalpers out." },
            { q: "What happens if I lose mobile signal at the venue entrance?", a: "Your pass is cached securely on your phone before the show. Both the rotating QR and the door scanner validate tickets offline." },
            { q: "What if an event is postponed or cancelled?", a: "If rescheduled, your existing tickets stay valid automatically. If cancelled, refunds are issued automatically to your original payment method." },
            { q: "Can I gift a ticket or share my season membership (SeatShare)?", a: "Yes. When enabled by the organizer, you can transfer a ticket for free in one click. With SeatShare, season holders can release their seat for a single game and earn a payout plus Krowdies." },
            { q: "What are Krowdies and how do Explorer, Fan, Elite, and Insider tiers work?", a: "Krowdies are points earned by attending live events and engaging in the community. Locking Krowdies in your profile upgrades your tier for presale priority, artist clubs, discounts, and private perks." },
            { q: "When does KROWD ask for ID verification?", a: "Only when needed. Email and phone are enough for general tickets. ID verification is only requested for high-demand nominal tickets or receiving resale payouts." }
          ]
        }
      };
      const hc = HOW_I18N[ui.lang] || HOW_I18N.es;
      const steps = hc.steps;
      const faqs = hc.faqs;
      return renderPublicShell(`
        <div style="padding-top:44px;gap:48px" class="stack">
          <header class="stack-sm" style="max-width:780px">
            <span class="kicker" style="width:fit-content">${esc(hc.kicker)}</span>
            <h1 class="land-h1" style="font-size:clamp(2.2rem,4.2vw,3.3rem)">${esc(t("howTitle"))}<span class="dot">.</span></h1>
            <p class="land-lead" style="margin-top:6px">${esc(t("howSub"))}</p>
          </header>

          <section aria-label="Recorrido de una entrada en KROWD">
            <div class="how-story-list">
              ${steps.map(st => `
                <article class="how-step">
                  <span class="how-step-num">${st.n}</span>
                  <div class="stack-sm">
                    <h2 style="font-size:1.3rem">${esc(st.title)}</h2>
                    <p class="small secondary" style="line-height:1.6">${esc(st.body)}</p>
                  </div>
                  <div class="how-step-note">${esc(st.note)}</div>
                </article>
              `).join("")}
            </div>
          </section>

          <section class="how-cta-band" aria-label="Acceso al mercado de reventa y comunidad">
            <div class="stack-sm" style="max-width:640px">
              <span class="tag tag-accent" style="width:fit-content">${esc(hc.ctaTag)}</span>
              <h2>${esc(hc.ctaH2)}</h2>
              <p class="small secondary">${esc(hc.ctaBody)}</p>
            </div>
            <div class="row" style="gap:10px">
              <button class="k-sweep-btn k-sweep-sm" id="howSignInBtn" type="button"><span>${esc(t("loginCta"))}</span></button>
              <button class="btn" data-pub="events" type="button">${esc(t("heroPrimary"))}</button>
            </div>
          </section>

          <section class="stack" id="howQaSection" aria-label="Preguntas frecuentes">
            <div>
              <h2 class="section-accent">${esc(t("howFaqTitle"))}</h2>
              <p class="small secondary" style="margin-top:4px">${esc(t("howFaqSub"))}</p>
            </div>
            <div class="how-faq-list">
              ${faqs.map((item, idx) => `
                <details class="how-faq-item" ${idx === 0 ? "open" : ""}>
                  <summary>
                    <span>${esc(item.q)}</span>
                    <span class="how-faq-plus" aria-hidden="true">+</span>
                  </summary>
                  <div class="how-faq-body">${esc(item.a)}</div>
                </details>
              `).join("")}
            </div>
          </section>
        </div>
      `);
    }

    if (ui.pubPage === "for-orgs") {
      const planMeta = {
        free: {
          tag: "Para empezar",
          cta: "Empezar gratis"
        },
        pro: {
          tag: "Para salas y clubes",
          cta: "Probar plan Pro"
        },
        enterprise: {
          tag: "A gran escala",
          cta: "Probar Enterprise"
        }
      };

      const isAnnual = ui.billingCycle === "annual";
      const plans = state.platformConfig.plans;
      const planPrice = (pl) => pl.monthlyEur === 0 ? 0 : (isAnnual ? Math.round(pl.monthlyEur * 0.8) : pl.monthlyEur);

      // Live ROI / Plan Estimator
      const calcTix = ui.orgCalcTickets;
      const calcPx = ui.orgCalcPrice;
      const calcVol = calcTix * calcPx;
      const recPlan = calcTix <= 1000 ? plans[0] : (calcTix <= 15000 ? plans[1] : plans[2]);
      const krowdCost = Math.round(planPrice(recPlan) + calcVol * (recPlan.feePct / 100) + calcTix * recPlan.feeFixedEur);
      const legacyCost = Math.round(calcVol * 0.10 + calcTix * 1.20);
      const savedEur = Math.max(0, legacyCost - krowdCost);
      const tixPct = (((calcTix - 200) / (20000 - 200)) * 100).toFixed(1);
      const pxPct = (((calcPx - 10) / (80 - 10)) * 100).toFixed(1);

      // Grouped Comparison Matrix (shadcn pricing-grouped-comparison-table)
      const groups = [
        {
          id: "g-sales",
          title: "Venta y aforo",
          rows: [
            { label: "Entradas incluidas al mes", vals: ["1.000", "15.000", "Ilimitadas"] },
            { label: "Tarifa por entrada", vals: ["3,5% + 0,35 €", "2,2% + 0,25 €", "1,5% + 0,20 €"] },
            { label: "QR dinámico offline (rotación 15 s)", vals: [true, true, true] },
            { label: "Entradas nominales con validación de identidad", vals: [true, true, true] },
            { label: "Mapa interactivo de butacas y zonas", vals: [false, true, true] },
            { label: "Subastas (inglesa, holandesa y sobre cerrado)", vals: [false, true, true] }
          ]
        },
        {
          id: "g-resale",
          title: "Reventa y anti-especulación",
          rows: [
            { label: "Tope máximo al precio nominal", vals: [true, true, true] },
            { label: "Royalties automáticos en cada reventa", vals: [true, true, true] },
            { label: "Regalo directo a contactos verificados", vals: [true, true, true] },
            { label: "Comisión abusiva por tramos", tip: ["Freno anti-especulación", "Escala la comisión por encima del nominal para que revender con sobreprecio no sea rentable."], vals: [false, true, true] },
            { label: "Lista de espera prioritaria para fans fieles", vals: [false, true, true] }
          ]
        },
        {
          id: "g-community",
          title: "Abonos y comunidad",
          rows: [
            { label: "Publicaciones oficiales en Comunidad KROWD", vals: [true, true, true] },
            { label: "Recuerdos coleccionables y asistencia verificada", vals: [true, true, true] },
            { label: "Abonos de temporada con periodo de gracia", vals: [false, true, true] },
            { label: "Cesión temporal de plaza (SeatShare)", vals: [false, true, true] },
            { label: "Recompensas y drops canjeables por Krowdies", vals: [false, true, true] }
          ]
        },
        {
          id: "g-finance",
          title: "Finanzas, equipo y soporte",
          rows: [
            { label: "Reparto automático con artistas (splits)", vals: [true, true, true] },
            { label: "App de control de acceso Staff offline", vals: [true, true, true] },
            { label: "Analítica con calendario y exportación CSV/JSON", vals: [false, true, true] },
            { label: "Cobro anticipado progresivo según sello K.", tip: ["Cobros progresivos", "Organizadores Gold cobran 100 % al instante; Silver y Bronze liberan garantía progresivamente tras el evento."], vals: ["Bronze", "Hasta Gold", "Gold 100 %"] },
            { label: "Multi-recinto, API y soporte 24/7 en evento", vals: [false, false, true] }
          ]
        }
      ];

      const totalFeatures = groups.reduce((acc, g) => acc + g.rows.length, 0);
      const allCollapsed = groups.every(g => ui.pgcCollapsed[g.id]);
      const cellHtml = (v) => {
        if (v === true) return `<span class="pgc-check" aria-label="Incluido">✓</span>`;
        if (v === false) return `<span class="pgc-dash" aria-label="No incluido">—</span>`;
        return `<span class="pgc-val">${esc(v)}</span>`;
      };

      return renderPublicShell(`
        <div class="org-page-stack">
          <section class="org-hero-split">
            <div>
              <span class="org-eyebrow">${esc(t("orgEyebrow"))}</span>
              <h1 class="land-h1" style="font-size:clamp(2rem,3.6vw,2.85rem)">${esc(t("orgH1"))}</h1>
              <p class="land-lead">${esc(t("orgLead"))}</p>
              <div class="row" style="margin-top:24px">
                <button class="btn btn-primary" data-login-role="organizer" type="button">${esc(t("orgBtnOrg"))}</button>
                <button class="btn" data-login-role="artist" type="button">${esc(t("orgBtnArt"))}</button>
              </div>
            </div>

            <div class="org-calc-card" aria-label="Calculadora estimada de ahorro y plan">
              <div class="row-between">
                <h3 style="font-size:1.05rem;font-weight:800">${esc(t("orgCalcH3"))}</h3>
                <span class="tag tag-accent" id="calcRecBadge">${esc(t("orgCalcRec"))}: ${esc(recPlan.name)}</span>
              </div>
              <div class="stack-sm">
                <div class="row-between small">
                  <label for="orgCalcTix" class="muted">${esc(t("orgCalcTix"))}</label>
                  <strong class="mono" id="calcTixVal">${calcTix.toLocaleString("es-ES")}</strong>
                </div>
                <input class="org-range" id="orgCalcTix" type="range" min="200" max="20000" step="200" value="${calcTix}" style="--pct:${tixPct}%"/>
              </div>
              <div class="stack-sm">
                <div class="row-between small">
                  <label for="orgCalcPrice" class="muted">${esc(t("orgCalcPx"))}</label>
                  <strong class="mono" id="calcPxVal">${calcPx} €</strong>
                </div>
                <input class="org-range" id="orgCalcPrice" type="range" min="10" max="80" step="2" value="${calcPx}" style="--pct:${pxPct}%"/>
              </div>
              <div class="org-calc-result">
                <div class="row-between small">
                  <span class="muted">${esc(t("orgCalcVol"))}</span>
                  <strong class="mono" id="calcVolVal">${calcVol.toLocaleString("es-ES")} €</strong>
                </div>
                <div class="row-between small">
                  <span class="muted" id="calcPlanLabel">KROWD (${esc(recPlan.name)})</span>
                  <strong class="mono" id="calcCostVal">${krowdCost.toLocaleString("es-ES")} €/mes</strong>
                </div>
                <div class="row-between small" style="padding-top:6px;border-top:1px solid var(--border)">
                  <span style="font-weight:600;color:var(--ok)">${esc(t("orgCalcSave"))}</span>
                  <strong class="mono" id="calcSaveVal" style="color:var(--ok)">+${savedEur.toLocaleString("es-ES")} €/mes</strong>
                </div>
              </div>
            </div>
          </section>

          <section class="stack">
            <div>
              <h2 class="section-accent">${esc(t("orgWhyH2"))}</h2>
              <p class="small secondary" style="margin-top:4px">${esc(t("orgWhySub"))}</p>
            </div>
            <div class="org-benefits-grid">
              <article class="org-benefit-card">
                <span class="kpi-icon-box" aria-hidden="true">${mobIconSvg("resale")}</span>
                <h3>Control del mercado secundario y royalties</h3>
                <p class="small secondary">Decide las reglas de cada evento: elimina la reventa, fija un tope al precio oficial o cobra una comisión automática en cada transacción secundaria.</p>
              </article>
              <article class="org-benefit-card">
                <span class="kpi-icon-box" aria-hidden="true">${mobIconSvg("tickets")}</span>
                <h3>Cero butacas vacías con SeatShare</h3>
                <p class="small secondary">Gestiona abonos de temporada con renovación y periodo de gracia. Cuando un socio no puede asistir, cede su plaza en un clic y tu recinto sigue lleno.</p>
              </article>
              <article class="org-benefit-card">
                <span class="kpi-icon-box" aria-hidden="true">${mobIconSvg("community")}</span>
                <h3>Identifica y premia a tus fans más valiosos</h3>
                <p class="small secondary">Conoce quién asiste de verdad a tus eventos y recompensa su fidelidad con preventas exclusivas, descuentos, merch y drops sin hojas de cálculo.</p>
              </article>
              <article class="org-benefit-card">
                <span class="kpi-icon-box" aria-hidden="true">${mobIconSvg("orgs")}</span>
                <h3>Reparto automático y valor post-evento</h3>
                <p class="small secondary">Define el porcentaje de cada artista al invitarlo. Cada venta primaria o reventa se liquida sola, y puedes lanzar recuerdos o ventajas tras la fecha.</p>
              </article>
              <article class="org-benefit-card">
                <span class="kpi-icon-box" aria-hidden="true">${mobIconSvg("scan")}</span>
                <h3>Prevención de fraude en puerta sin cobertura</h3>
                <p class="small secondary">Cada entrada lleva un código QR dinámico que rota cada 15 segundos para impedir duplicados y capturas, y valida incluso sin conexión en sala.</p>
              </article>
              <article class="org-benefit-card">
                <span class="kpi-icon-box" aria-hidden="true">${mobIconSvg("analytics")}</span>
                <h3>Checkout propio y analítica en tiempo real</h3>
                <p class="small secondary">Integra la venta con tu marca, consulta ocupación e ingresos por calendario y descarga tu contabilidad lista en CSV y JSON con un clic.</p>
              </article>
            </div>
          </section>

          <section class="stack">
            <div>
              <h2 class="section-accent">De crear el evento a cobrar sin fricción</h2>
              <p class="small secondary" style="margin-top:4px">Un flujo diseñado para que tu equipo publique en minutos y mantenga el control de principio a fin.</p>
            </div>
            <div class="org-flow-grid">
              <div class="org-flow-step">
                <span class="mono xs" style="color:var(--accent);font-weight:700">01 · RECINTO</span>
                <h3>Configura tu plano</h3>
                <p class="small secondary">Define zonas generales o butacas numeradas una sola vez y reutiliza tu mapa en cada fecha de la temporada.</p>
              </div>
              <div class="org-flow-step">
                <span class="mono xs" style="color:var(--accent);font-weight:700">02 · REGLAS</span>
                <h3>Invita artistas y fija topes</h3>
                <p class="small secondary">Establece precios, aforos, reparto automático con artistas, límites de reventa y ventana de cierre previo.</p>
              </div>
              <div class="org-flow-step">
                <span class="mono xs" style="color:var(--accent);font-weight:700">03 · COMUNIDAD</span>
                <h3>Activa a tu audiencia</h3>
                <p class="small secondary">Publica novedades en Comunidad KROWD, abre listas prioritarias para habituales o lanza subastas oficiales.</p>
              </div>
              <div class="org-flow-step">
                <span class="mono xs" style="color:var(--accent);font-weight:700">04 · LIQUIDACIÓN</span>
                <h3>Valida y cobra</h3>
                <p class="small secondary">Controla la entrada con la app Staff y recibe tus ingresos de forma progresiva o al instante según tu nivel de confianza.</p>
              </div>
            </div>
          </section>

          <section class="stack">
            <div>
              <h2 class="section-accent">Tu historial acelera tus cobros</h2>
              <p class="small secondary" style="margin-top:4px">Los sellos verificados K. premian a los organizadores fiables con mayor visibilidad y liquidaciones más rápidas.</p>
            </div>
            <div class="org-repute-grid">
              <div class="surface stack-sm">
                <div class="row-between"><strong class="name-with-badge">Nivel Bronze ${tierBadgeHtml("Bronze", { size: "sm" })}</strong><span class="mono xs muted">30 % al vender</span></div>
                <p class="small secondary">Para recintos recién verificados. Recibes el 30 % al instante y el 70 % restante al finalizar el evento sin incidencias.</p>
              </div>
              <div class="surface stack-sm">
                <div class="row-between"><strong class="name-with-badge">Nivel Silver ${tierBadgeHtml("Silver", { size: "sm" })}</strong><span class="mono xs muted">50 % al vender</span></div>
                <p class="small secondary">Para organizadores con historial recurrente. Desbloquea liquidación del 50 % al momento y mejor posicionamiento en cartelera.</p>
              </div>
              <div class="surface stack-sm" style="border-color:var(--accent)">
                <div class="row-between"><strong class="name-with-badge">Nivel Gold ${tierBadgeHtml("Gold", { size: "sm" })}</strong><span class="mono xs" style="color:var(--accent);font-weight:700">100 % al instante</span></div>
                <p class="small secondary">Máxima confianza operativa. Cobras el 100 % de tus ventas al instante y accedes a posición destacada para nuevos públicos.</p>
              </div>
            </div>
          </section>

          <section class="stack">
            <div class="pgc-shell" aria-label="Planes y comparativa detallada por grupos">
              <div class="pgc-head-bar">
                <div>
                  <h2 style="font-size:clamp(1.35rem,2.4vw,1.8rem);font-weight:800">Planes transparentes, por grupo</h2>
                  <p class="small secondary" style="margin-top:4px"><strong>Abre solo los grupos que te importan.</strong> ${totalFeatures} funciones en ${groups.length} grupos, ${plans.length} planes sin permanencia.</p>
                </div>
                <div class="row" style="gap:10px">
                  <div class="seg-tabs" role="tablist" aria-label="Periodicidad de facturación">
                    <button class="seg-btn ${!isAnnual ? "active" : ""}" data-billing="monthly" type="button">Mensual</button>
                    <button class="seg-btn ${isAnnual ? "active" : ""}" data-billing="annual" type="button">Anual <span class="plan-save-pill">-20%</span></button>
                  </div>
                  <button class="btn btn-sm" id="pgcToggleAll" type="button">${allCollapsed ? "Expandir todo" : "Contraer todo"}</button>
                </div>
                <span class="pgc-ch pgc-ch-l" aria-hidden="true"></span>
                <span class="pgc-ch pgc-ch-r" aria-hidden="true"></span>
              </div>

              <div class="pgc-scroll">
                <table class="pgc-table">
                  <thead>
                    <tr>
                      <th class="pgc-col-feat" style="background:var(--bg-surface)"></th>
                      ${plans.map(pl => {
                        const m = planMeta[pl.id] || planMeta.free;
                        const featured = pl.id === "pro";
                        const pVal = planPrice(pl);
                        return `
                          <th class="pgc-col-plan pgc-plan-th ${featured ? "pgc-col-featured" : ""}">
                            <div class="pgc-plan-name">${esc(pl.name)}${featured ? `<span class="pgc-best-pill">Mejor valorado</span>` : ""}</div>
                            <div class="xs muted" style="margin-top:3px;font-weight:400">${esc(m.tag)}</div>
                            <div class="pgc-plan-price">${isAnnual && pl.monthlyEur > 0 ? `<span class="plan-price-old">${pl.monthlyEur} €</span>` : ""}${pVal} € <span class="pgc-plan-unit">/mes</span></div>
                            <button class="btn ${featured ? "btn-primary" : ""} btn-sm" style="width:100%;margin-top:12px" data-login-role="organizer" type="button">${esc(m.cta)}</button>
                          </th>
                        `;
                      }).join("")}
                    </tr>
                  </thead>
                  <tbody>
                    ${groups.map(g => {
                      const collapsed = Boolean(ui.pgcCollapsed[g.id]);
                      const counts = [0, 1, 2].map(ci => g.rows.filter(r => r.vals[ci] !== false).length);
                      return `
                        <tr class="pgc-group-row ${collapsed ? "collapsed" : ""}" data-pgc-group="${g.id}">
                          <td>
                            <button class="pgc-group-btn" type="button" aria-expanded="${!collapsed}">
                              <span class="pgc-chev" aria-hidden="true">▾</span>
                              <span>${esc(g.title)}</span>
                              <span class="pgc-count">${g.rows.length}</span>
                            </button>
                          </td>
                          ${counts.map((c, ci) => `<td class="pgc-col-plan ${ci === 1 ? "pgc-col-featured" : ""}"><span class="pgc-count">${c} de ${g.rows.length}</span></td>`).join("")}
                        </tr>
                        ${collapsed ? "" : g.rows.map(r => `
                          <tr class="pgc-feat-row">
                            <td>${esc(r.label)}${r.tip ? tipHtml(r.tip[0], r.tip[1], "left") : ""}</td>
                            ${r.vals.map((v, ci) => `<td class="pgc-col-plan ${ci === 1 ? "pgc-col-featured" : ""}">${cellHtml(v)}</td>`).join("")}
                          </tr>
                        `).join("")}
                      `;
                    }).join("")}
                  </tbody>
                </table>
              </div>
            </div>

            <div class="surface row-between" style="padding:18px 22px;flex-wrap:wrap;gap:12px">
              <div class="small secondary"><strong>¿Organizas solo un evento grande al año?</strong> Activa el pase puntual desde <strong class="mono">149 € / evento</strong> sin suscripción mensual.</div>
              <button class="btn btn-sm" data-login-role="organizer" type="button">Ver en el panel</button>
            </div>
          </section>

          <section class="stack">
            <div>
              <h2 class="section-accent">Preguntas frecuentes de organizadores</h2>
              <p class="small secondary" style="margin-top:4px">Respuestas directas sobre puesta en marcha, cobros y experiencia de tus asistentes.</p>
            </div>
            <div class="org-faq-grid">
              <div class="org-faq-card">
                <h3>¿Cuánto tardo en publicar mi primer evento?</h3>
                <p class="small secondary">Menos de 10 minutos. Verificas tu recinto, cargas tus zonas o plano de butacas, defines precios y reglas de reventa y tu evento ya está listo para vender.</p>
              </div>
              <div class="org-faq-card">
                <h3>¿Mis asistentes tienen que aprender algo nuevo?</h3>
                <p class="small secondary">No. Compran con tarjeta en segundos usando su correo electrónico, reciben el pase digital en el móvil y entran mostrando el código QR en la puerta.</p>
              </div>
              <div class="org-faq-card">
                <h3>¿Qué ocurre si tengo que aplazar o cancelar una fecha?</h3>
                <p class="small secondary">Si aplazas, todas las entradas siguen siendo válidas automáticamente. Si cancelas, el reembolso a los compradores se ejecuta de forma automática y ordenada desde tu panel.</p>
              </div>
              <div class="org-faq-card">
                <h3>¿Puedo usar KROWD para un único festival o gala anual?</h3>
                <p class="small secondary">Sí. Además del plan gratuito hasta 1.000 entradas al mes, puedes activar la modalidad puntual por evento sin cuota mensual recurrente.</p>
              </div>
            </div>
          </section>
        </div>
      `);
    }

    // Home page with Immersive Layered Parallax Hero + Kinetic Marquee + Horizontal Carousel + Asymmetric Bento
    const allFeatured = state.events.filter(e => e.status === "on_sale" || e.status === "sold_out");
    const homeCats = ["Todos", "Música", "Deporte", "Festivales", "Comedia", "Cultura"];
    const featured = ui.homeCat === "Todos" ? allFeatured : allFeatured.filter(e => e.category === ui.homeCat);
    const sampleQr = qrMatrix("TKT-9041", 2);
    const marqueeItems = [
      "Sala Apolo Barcelona", "Mushka", "Precio final claro", "The Tyets", "Reventa al precio oficial",
      "Club Bàsquet Gràcia", "Cala Vento", "SeatShare", "Teatre Lliure Montjuïc", "QR dinámico 15 s"
    ];
    const marqueeRow = marqueeItems.map(txt => `<span>${esc(txt)}</span><span class="marquee-dot">·</span>`).join("");
    return renderPublicShell(`
      <section class="hero-wow" id="heroWow">
        <img class="hero-wow-bg" id="heroParallaxBg" src="./assets/crowd-community.jpg" alt="" aria-hidden="true"/>
        <div class="hero-wow-glow" aria-hidden="true"></div>

        <div class="hero-wow-inner">
          <div>
            <div class="kicker"><span class="live-dot" aria-hidden="true"></span><span>${esc(t("heroKicker"))}</span></div>
            <h1 class="hero-wow-h1">${esc(t("heroH1a"))}<span class="dot">.</span><br/>${esc(t("heroH1b"))}<span class="dot">.</span></h1>
            <p class="hero-wow-lead">${esc(t("heroLead"))}</p>
            <div class="row" style="margin-top:28px">
              <button class="k-sweep-btn k-sweep-hero" data-pub="events" type="button"><span>${esc(t("heroPrimary"))}</span></button>
              <button class="btn hero-wow-cta-outline" id="heroEnterBtn" type="button">${esc(t("loginCta"))}</button>
            </div>
            <div class="hero-wow-proof">
              <div><div class="hero-wow-proof-val">0 €</div><div class="hero-wow-proof-lbl">${esc(t("proof1"))}</div></div>
              <div><div class="hero-wow-proof-val">100 %</div><div class="hero-wow-proof-lbl">${esc(t("proof2"))}</div></div>
              <div><div class="hero-wow-proof-val">15 s</div><div class="hero-wow-proof-lbl">${esc(t("proof3"))}</div></div>
            </div>
          </div>

          <div class="hero-stack-stage">
            <div class="ticket-back-layer" aria-hidden="true"></div>
            <div class="ticket-artifact" id="heroTicketCard" aria-label="Entrada KROWD interactiva">
              <div class="ticket-artifact-top">
                <img class="ticket-artifact-bg" src="./assets/event-music-1.jpg" alt="" aria-hidden="true"/>
                <div class="row-between">
                  <span class="mono xs" style="color:var(--lilac-300)">KROWD · ADMIT ONE</span>
                  <span class="mono xs" style="color:var(--sky-300)">#KR-9041</span>
                </div>
                <div>
                  <div style="font-family:var(--font-display);font-size:1.65rem;font-weight:800;letter-spacing:-0.025em;line-height:1.1">Mushka</div>
                  <div class="small" style="color:#D6D2E3;margin-top:6px">Sala Apolo 1 · Barcelona</div>
                  <div class="mono xs" style="color:#F3F1F8;margin-top:10px">19 DIC 26 · PUERTAS 21:00 · PISTA GA</div>
                </div>
              </div>
              <div class="ticket-perf"></div>
              <div class="ticket-artifact-bottom">
                <div class="stack-sm">
                  <span class="tag tag-sky" style="width:fit-content">${esc(t("tixOfficial"))}</span>
                  <div class="small" style="font-weight:600">${esc(t("tixIn"))}</div>
                  <div class="xs muted">${esc(t("tixPts"))}</div>
                </div>
                <div class="qr-grid" style="width:78px;height:78px;padding:4px">${sampleQr.cells}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="land-section reveal-up">
        <div class="row-between" style="margin-bottom:20px">
          <div>
            <h2 class="section-accent">${esc(t("newsTitle"))}</h2>
            <p class="small secondary" style="margin-top:4px">${esc(t("newsSub"))}</p>
          </div>
          <div class="row">
            <div class="carousel-nav">
              <button class="icon-btn" id="carPrev" type="button" aria-label="Anterior"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>
              <button class="icon-btn" id="carNext" type="button" aria-label="Siguiente"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>
            </div>
            <button class="btn btn-outline btn-sm" data-pub="events" type="button">${esc(t("seeAll"))}</button>
          </div>
        </div>
        <div class="${ui.homeCatJustSwitched ? "film-switch" : ""}">
          ${renderSwipeDeck(featured.length ? featured : allFeatured, { id: "homeCarousel", ariaLabel: t("newsTitle"), infinite: (featured.length >= 3) })}
        </div>
        <div class="k-ed-tabs" role="tablist" aria-label="Filtrar novedades por disciplina">
          ${homeCats.map(c => `<button class="k-ed-tab ${ui.homeCat === c ? "active" : ""}" data-home-cat="${c}" role="tab" aria-selected="${ui.homeCat === c}" type="button">${esc(tCat(c))}</button>`).join("")}
        </div>
      </section>

      <section class="land-section reveal-up">
        <div style="margin-bottom:24px">
          <h2 class="section-accent">${esc(t("bentoH2"))}</h2>
          <p class="small secondary" style="margin-top:4px">${esc(t("bentoSub"))}</p>
        </div>
        <div class="bento-grid">
          <div class="bento-tile bento-tall">
            <img class="bento-tall-img" src="./assets/crowd-community.jpg" alt="Público disfrutando de un concierto en directo" loading="lazy" decoding="async"/>
            <div class="bento-tall-content">
              <div class="avatar-stack">
                <img class="avatar" src="./assets/avatar-marc.jpg" alt="Marc Soler" loading="lazy" decoding="async"/>
                <img class="avatar" src="./assets/avatar-laia.jpg" alt="Laia Puig" loading="lazy" decoding="async"/>
                <span class="avatar avatar-initials" style="background:#CBB8FF;color:#17151F">+14k</span>
              </div>
              <h3 style="font-size:1.4rem;color:#FFFFFF;line-height:1.15">${esc(t("bento1H3"))}</h3>
              <p class="small" style="color:#D6D2E3">${esc(t("bento1P"))}</p>
            </div>
          </div>

          <div class="bento-tile bento-night">
            <div class="row-between">
              <span class="mono xs" style="color:#CBB8FF">${esc(t("bento2Tag"))}</span>
              <span class="live-dot" aria-hidden="true"></span>
            </div>
            <div>
              <div class="mono" style="font-size:2.6rem;font-weight:800;line-height:1;color:#FFFFFF">0 %</div>
              <div class="small" style="color:#B3AEC2;margin-top:8px">${esc(t("bento2P"))}</div>
            </div>
          </div>

          <div class="bento-tile bento-lilac">
            <span class="mono xs" style="color:var(--accent)">${esc(t("bento3Tag"))}</span>
            <div class="bento-seals-row">
              <span class="bento-seal-chip">${tierBadgeHtml("Bronze", { size: "sm" })} Explorer</span>
              <span class="bento-seal-chip">${tierBadgeHtml("Silver", { size: "sm" })} Fan</span>
              <span class="bento-seal-chip">${tierBadgeHtml("Gold", { size: "sm" })} Elite</span>
              <span class="bento-seal-chip">${tierBadgeHtml("Platinum", { size: "sm" })} Insider</span>
            </div>
            <div class="small" style="opacity:0.85">${esc(t("bento3P"))}</div>
          </div>

          <div class="bento-tile bento-wide">
            <div class="row-between" style="align-items:flex-end">
              <div class="stack-sm" style="max-width:440px">
                <span class="mono xs" style="color:var(--secondary-deep)">${esc(t("bento4Tag"))}</span>
                <h3 style="font-size:1.3rem">${esc(t("bento4H3"))}</h3>
                <p class="small" style="opacity:0.82">${esc(t("bento4P"))}</p>
              </div>
              <button class="btn btn-primary btn-sm" data-pub="how-it-works" type="button">${esc(t("bento4Btn"))}</button>
            </div>
          </div>
        </div>
      </section>

      <section class="land-section reveal-up">
        <div class="featured-banner">
          <img class="featured-banner-bg" src="./assets/event-club-night.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async"/>
          <div class="stack-sm" style="gap:14px">
            <span class="featured-pill">${esc(t("featTag"))}</span>
            <h2 style="font-size:clamp(1.9rem,3.6vw,2.9rem);font-weight:800;line-height:1.02;letter-spacing:-0.03em">Mushka · Noche de Sala</h2>
            <p style="color:#E9E3FF;max-width:48ch">${esc(t("featP"))}</p>
            <div style="margin-top:6px"><button class="btn btn-white" data-open-ev="evt-1" type="button">${esc(t("heroPrimary"))}</button></div>
          </div>
          <div class="countdown-box">
            <span class="mono xs" style="color:#B3AEC2">${esc(t("featStarts"))}</span>
            <div class="countdown-row">
              <div><div class="countdown-num">09</div><div class="countdown-unit">${esc(t("cdDays"))}</div></div>
              <span class="countdown-num" style="color:#F3F1F8">:</span>
              <div><div class="countdown-num">05</div><div class="countdown-unit">${esc(t("cdHours"))}</div></div>
              <span class="countdown-num" style="color:#F3F1F8">:</span>
              <div><div class="countdown-num">37</div><div class="countdown-unit">${esc(t("cdMin"))}</div></div>
              <span class="countdown-num" style="color:#F3F1F8">:</span>
              <div><div class="countdown-num" data-cd-sec>${String(liveSec).padStart(2, "0")}</div><div class="countdown-unit">${esc(t("cdSec"))}</div></div>
            </div>
          </div>
        </div>
      </section>

      <section class="land-section reveal-up">
        <div style="margin-bottom:24px">
          <h2 class="section-accent">${esc(t("catH2"))}</h2>
          <p class="small secondary" style="margin-top:4px">${esc(t("catSub"))}</p>
        </div>
        <div class="cat-grid">
          <button class="cat-card" data-jump-cat="Música" type="button">
            <div class="cat-card-top" style="background:#CBB8FF"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#17151F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></div>
            <div class="cat-card-label"><span>${esc(t("catMusica"))}</span><span class="xs mono muted">${esc(t("catMusSub"))}</span></div>
          </button>
          <button class="cat-card" data-jump-cat="Deporte" type="button">
            <div class="cat-card-top" style="background:#B8D4FF"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#17151F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg></div>
            <div class="cat-card-label"><span>${esc(t("catDeporte"))}</span><span class="xs mono muted">${esc(t("catDepSub"))}</span></div>
          </button>
          <button class="cat-card" data-jump-cat="Cultura" type="button">
            <div class="cat-card-top" style="background:#EEE8FF"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#17151F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v6a8 8 0 0 1-16 0z"/><path d="M9 10h.01M15 10h.01"/><path d="M9 14c1.5 1.3 4.5 1.3 6 0"/></svg></div>
            <div class="cat-card-label"><span>${esc(t("catCultura"))}</span><span class="xs mono muted">${esc(t("catCulSub"))}</span></div>
          </button>
          <button class="cat-card" data-pub="how-it-works" type="button">
            <div class="cat-card-top" style="background:#E6F0FF"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#17151F" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg></div>
            <div class="cat-card-label"><span>${esc(t("navHow"))}</span><span class="xs mono muted">${esc(t("catHowSub"))}</span></div>
          </button>
        </div>
      </section>

      <section class="land-section reveal-up">
        <div class="newsletter-card">
          <div class="community-photo-card" style="aspect-ratio:16/9">
            <img src="./assets/event-music-2.jpg" alt="Concierto en directo en sala de Barcelona" loading="lazy" decoding="async"/>
          </div>
          <div class="stack-sm">
            <h2>${esc(t("nlH2"))}<span class="dot">.</span></h2>
            <p class="secondary">${esc(t("nlP"))}</p>
            <form class="newsletter-pill-form" id="newsletterForm">
              <input class="input-pill" id="nlEmail" type="email" required placeholder="${esc(t("nlPh"))}"/>
              <button class="btn btn-primary" type="submit" style="height:46px;padding:0 24px">${esc(t("nlBtn"))}</button>
            </form>
          </div>
        </div>
      </section>

      <section class="land-section reveal-up">
        <div class="org-banner">
          <div style="max-width:520px">
            <h2>${esc(t("orgBandH2"))}</h2>
            <p style="margin-top:8px">${esc(t("orgBandP"))}</p>
          </div>
          <button class="btn btn-primary" data-pub="for-orgs" type="button">${esc(t("orgBandBtn"))}</button>
        </div>
      </section>
    `);
  }

  // =========================================================================
  // 2. FAN APP (5 CLEAN NAV ITEMS)
  // =========================================================================
  function renderFanShell() {
    const f = getFan();
    const tInfo = getFanTierInfo(f);
    const tixCount = state.tickets.filter(t => t.ownerFanId === f.id).length;
    const nav = [
      { id: "community", label: t("navCommunity") },
      { id: "events", label: t("navEvents") },
      { id: "tickets", label: t("navMyTickets"), count: tixCount },
      { id: "market", label: t("navMarket") }
    ];
    let body = "";
    if (ui.fanPublicId) body = renderPublicFanProfile(ui.fanPublicId);
    else if (ui.artistPublicId) body = renderArtistPublic(ui.artistPublicId);
    else if (ui.tab === "events") body = renderFanEvents();
    else if (ui.tab === "market") body = renderFanMarket();
    else if (ui.tab === "tickets") body = renderFanTickets();
    else if (ui.tab === "community") body = renderFanCommunity();
    else if (ui.tab === "settings") body = renderFanSettings();
    else body = renderFanProfile();

    const notifs = state.notifications || [];
    const unreadNotifs = notifs.filter(n => n.unread).length;
    const bellSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`;

    const mobTabAvatar = f.avatar
      ? `<img class="mob-tab-avatar" src="${esc(f.avatar)}" alt="${esc(f.name)}"/>`
      : `<span class="mob-tab-avatar" style="background:${f.avatarBg || "#EEE8FF"}" aria-hidden="true">${esc(f.name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase())}</span>`;

    return `
      <header class="site-nav fan-top-nav">
        <div class="site-nav-inner">
          <button class="brand" id="goFanHome" type="button" aria-label="KROWD Inicio">${wordmarkHtml()}</button>
          <nav class="nav-links">
            ${nav.map(n => `<button class="nav-link ${!ui.fanPublicId && ui.tab === n.id ? "active" : ""}" data-tab="${n.id}" type="button">${esc(n.label)}${n.count ? `<span class="nav-count">${n.count}</span>` : ""}</button>`).join("")}
          </nav>
          <div class="row">
            <div class="notif-wrap" id="notifWrap">
              <button class="notif-btn" id="notifBtn" type="button" aria-label="Notificaciones" aria-expanded="${ui.notifOpen ? "true" : "false"}">
                ${bellSvg}
                ${unreadNotifs ? `<span class="notif-dot">${unreadNotifs}</span>` : ""}
              </button>
              ${ui.notifOpen ? `
                <div class="notif-popover" role="dialog" aria-label="Notificaciones">
                  <div class="row-between">
                    <strong class="small">Notificaciones</strong>
                    ${unreadNotifs ? `<button class="btn btn-ghost btn-sm" id="markNotifsRead" type="button" style="padding:2px 8px;height:auto;font-size:0.74rem">Marcar leídas</button>` : `<span class="xs muted">Al día</span>`}
                  </div>
                  <div class="stack-sm" style="gap:6px;max-height:280px;overflow:auto">
                    ${notifs.map(n => `
                      <div class="notif-item ${n.unread ? "unread" : ""}">
                        <div class="row-between"><strong class="xs">${esc(n.title)}</strong><span class="xs muted">${esc(n.time)}</span></div>
                        <div class="xs secondary">${esc(n.body)}</div>
                      </div>
                    `).join("") || `<p class="xs muted">Sin avisos recientes.</p>`}
                  </div>
                </div>
              ` : ""}
            </div>
            ${themeSwitchHtml()}
            <div class="user-menu-wrap" id="userMenuWrap">
              <button class="user-menu-trigger" id="userMenuBtn" type="button" aria-haspopup="menu" aria-expanded="${ui.userMenuOpen ? "true" : "false"}">
                ${fanAvatarHtml(f, "avatar-sm")}
                <span class="name-with-badge"><span class="user-menu-name">${esc(f.name)}</span> ${tierBadgeHtml(tInfo.badge, { size: "sm" })}</span>
                <svg class="user-menu-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              ${ui.userMenuOpen ? `
                <div class="user-dropdown" role="menu">
                  <div class="user-dropdown-head">
                    <div class="small name-with-badge"><strong>${esc(f.name)}</strong> ${tierBadgeHtml(tInfo.badge, { size: "sm" })}</div>
                    <div class="xs muted">${esc(f.handle)} · Nivel ${esc(tInfo.name)}</div>
                    <div class="xs mono" style="color:var(--accent);margin-top:2px">${f.kwdLocked} pts bloqueados · ${f.kwdBalance} disponibles</div>
                  </div>
                  <button class="user-dropdown-item" id="ddOpenProfile" role="menuitem" type="button">
                    <span>${esc(t("ddProfile"))}</span>
                    <span class="xs muted">${esc(tInfo.badge)}</span>
                  </button>
                  <button class="user-dropdown-item" id="ddOpenTickets" role="menuitem" type="button">
                    <span>${esc(t("ddTickets"))}</span>
                    <span class="xs mono muted">${tixCount}</span>
                  </button>
                  <button class="user-dropdown-item" id="ddOpenSettings" role="menuitem" type="button">
                    <span>${esc(t("ddSettings"))}</span>
                  </button>
                  <div class="user-dropdown-sep"></div>
                  <button class="user-dropdown-item danger" id="logoutBtn" role="menuitem" type="button">
                    <span>${esc(t("ddLogout"))}</span>
                  </button>
                </div>
              ` : ""}
            </div>
          </div>
        </div>
      </header>
      <main class="main view-enter">${body}</main>
      <nav class="mobile-tabbar" aria-label="Menú inferior Fan">
        <button class="mob-tab ${ui.fanPublicId || ui.tab === "community" ? "active" : ""}" data-tab="community" type="button">${mobIconSvg("community")}<span>${esc(t("navCommunity"))}</span></button>
        <button class="mob-tab ${!ui.fanPublicId && ui.tab === "events" ? "active" : ""}" data-tab="events" type="button">${mobIconSvg("events")}<span>${esc(t("navEvents"))}</span></button>
        <button class="mob-tab ${!ui.fanPublicId && ui.tab === "tickets" ? "active" : ""}" data-tab="tickets" type="button">${mobIconSvg("tickets")}${tixCount ? `<span class="mob-tab-badge">${tixCount}</span>` : ""}<span>${esc(t("mobTickets"))}</span></button>
        <button class="mob-tab ${!ui.fanPublicId && ui.tab === "market" ? "active" : ""}" data-tab="market" type="button">${mobIconSvg("resale")}<span>${esc(t("mobMarket"))}</span></button>
        <button class="mob-tab ${!ui.fanPublicId && (ui.tab === "profile" || ui.tab === "settings") ? "active" : ""}" data-tab="profile" type="button">${mobTabAvatar}<span>${esc(t("mobProfile"))}</span></button>
      </nav>
    `;
  }

  function renderFanEvents() {
    if (ui.eventId) return renderEventDetail(ui.eventId);
    if (ui.orgPublicId) return renderOrgPublic(ui.orgPublicId);

    const subTabs = `<div class="seg-tabs"><button class="seg-btn ${ui.sub !== "orgs" ? "active" : ""}" data-sub="list" type="button">${esc(t("subLineup"))}</button><button class="seg-btn ${ui.sub === "orgs" ? "active" : ""}" data-sub="orgs" type="button">${esc(t("subVenues"))} (${state.organizers.length})</button></div>`;
    if (ui.sub === "orgs") {
      const f = getFan();
      return `
        <div class="row-between" style="margin-bottom:20px;flex-wrap:wrap;gap:12px">${subTabs}<span class="xs muted">${state.organizers.length} recintos verificados</span></div>
        <div class="grid-3">
          ${state.organizers.map(o => {
            const fol = f.followingOrgs.includes(o.id);
            return `
              <article class="venue-card">
                <div class="venue-card-media">
                  <img src="${orgImage(o)}" alt="${esc(o.name)}" loading="lazy"/>
                </div>
                <div class="venue-card-body">
                  <div class="stack-sm">
                    <h3 class="name-with-badge">${esc(o.name)} ${tierBadgeHtml(o.badge, { score: o.reputationScore })}</h3>
                    <div class="small muted">${esc(o.category)} · ${esc(o.city)} · ${o.followers.toLocaleString("es-ES")} seguidores</div>
                  </div>
                  <div class="row">
                    <button class="btn btn-sm" data-follow-org="${o.id}" type="button" style="flex:1">${fol ? "Siguiendo" : "Seguir"}</button>
                    <button class="btn btn-primary btn-sm" data-open-org="${o.id}" type="button" style="flex:1">Ver perfil</button>
                  </div>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      `;
    }

    const cats = ["Todos", "Música", "Deporte", "Festivales", "Comedia", "Cultura"];
    const list = state.events.filter(e => isEventPubliclyListed(e) && (ui.category === "Todos" || e.category === ui.category) && (!ui.search || e.title.toLowerCase().includes(ui.search.toLowerCase())));
    return `
      <div class="row-between" style="margin-bottom:18px;flex-wrap:wrap;gap:12px">
        ${subTabs}
        <input class="input" id="evSearch" placeholder="${esc(t("searchEvPh"))}" value="${esc(ui.search)}" style="width:260px;height:38px"/>
      </div>
      <div class="ev-toolbar-bar">
        <div class="row">
          ${cats.map(c => `<button class="btn btn-sm ${ui.category === c ? "btn-primary" : "btn-ghost"}" data-cat="${c}" type="button">${esc(tCat(c))}</button>`).join("")}
        </div>
        ${renderEventsViewBar()}
      </div>
      ${renderEventsCatalogByMode(list)}
    `;
  }

  function renderEventDetail(evId) {
    const ev = getEvent(evId), org = getOrg(ev.orgId), f = getFan();
    const venue = org.venues.find(v => v.id === ev.venueId) || org.venues[0];
    const map = state.seatMaps[ev.mapId];
    const isSeated = !!(map && map.mode === "seated");
    const resales = state.tickets.filter(t => t.eventId === ev.id && t.listedForResale);
    const evArtists = (ev.artistIds || []).map(id => getArtist(id)).filter(Boolean);
    if (!ui.ticketTypeId || !ev.ticketTypes.some(t => t.id === ui.ticketTypeId)) {
      ui.ticketTypeId = ev.ticketTypes[0].id;
      ui.qty = 1;
    }
    const activeTt = ev.ticketTypes.find(t => t.id === ui.ticketTypeId) || ev.ticketTypes[0];
    const maxQty = Math.min(activeTt.limitPerUser || 4, Math.max(1, activeTt.quota - activeTt.sold));
    if (ui.qty > maxQty) ui.qty = maxQty;
    const selectedSeat = isSeated && ui.seatId ? map.seats.find(s => s.id === ui.seatId) : null;
    const unitPrice = selectedSeat ? selectedSeat.price : activeTt.price;
    const effectiveQty = isSeated ? 1 : ui.qty;
    const totalPrice = unitPrice * effectiveQty;

    const shieldSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
    const qrSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v7h-3"/></svg>`;
    const tagSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.42 0l6.58-6.58a1 1 0 0 0 0-1.42z"/><circle cx="7" cy="7" r="1.5"/></svg>`;

    return `
      <div class="stack">
        <section class="ev-hero">
          <img class="ev-hero-img" src="${eventImage(ev)}" alt="${esc(ev.title)}"/>
          <div class="row-between">
            <button class="ev-glass-btn" id="backEvs" type="button">← Volver</button>
            <div class="row" style="gap:8px">
              <span class="tag tag-sky">${esc(ev.category)}</span>
              ${statusTag(ev.status)}
            </div>
          </div>
          <div class="stack-sm" style="gap:12px;margin-top:44px">
            <button class="ev-venue-pill" data-open-org="${org.id}" type="button">
              <img class="avatar avatar-sm" src="${orgImage(org)}" alt="" style="border:none"/>
              <span class="name-with-badge">${esc(org.name)} ${tierBadgeHtml(org.badge, { size: "sm", score: org.reputationScore })}</span>
            </button>
            <h1 class="ev-hero-title">${esc(ev.title)}</h1>
            <div class="ev-hero-meta">
              <span>${esc(ev.date)} · PUERTAS ${esc(ev.time)}</span>
              <span>·</span>
              <span>${esc(venue.name)}, ${esc(org.city)}</span>
              ${ev.minAge ? `<span>·</span><span>+${ev.minAge}</span>` : ""}
            </div>
          </div>
        </section>

        <div class="ev-layout">
          <div class="stack">
            <div class="stack-sm">
              <p class="secondary" style="font-size:1.02rem;line-height:1.6">${esc(ev.description)}</p>
              <div class="ev-trust-strip" style="margin-top:8px">
                <span class="ev-trust-pill">${tagSvg}<span>Precio final confirmado</span></span>
                <span class="ev-trust-pill">${shieldSvg}<span>${ev.policy.resaleEnabled ? `Reventa oficial limitada al ${ev.policy.maxResalePct}%` : "Reventa bloqueada"}</span></span>
                <span class="ev-trust-pill">${qrSvg}<span>QR dinámico 15 s · Bloqueo ${ev.policy.lockHoursBefore}h antes</span></span>
              </div>
            </div>

            ${evArtists.length ? `
              <div class="stack-sm">
                <span class="mono xs muted">EN CARTEL</span>
                ${evArtists.map(a => {
                  const folA = f.followingArtists.includes(a.id);
                  const ini = a.name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
                  return `
                    <div class="ev-artist-card">
                      <button class="user-link-btn" data-open-art="${a.id}" type="button" style="text-align:left">
                        ${a.id === "art-1"
                          ? `<img class="avatar" src="./assets/event-music-1.jpg" alt="${esc(a.name)}"/>`
                          : `<span class="avatar avatar-initials" style="background:#CBB8FF;color:#17151F">${esc(ini)}</span>`}
                        <div>
                          <div class="name-with-badge" style="font-weight:700">${esc(a.name)} ${tierBadgeHtml(a.badge || "Gold", { size: "sm" })}</div>
                          <div class="xs muted">${esc(a.genre)} · ${a.followers.toLocaleString("es-ES")} seguidores</div>
                        </div>
                      </button>
                      <button class="btn btn-sm ${folA ? "" : "btn-primary"}" data-follow-art="${a.id}" type="button">${folA ? "Siguiendo" : "Seguir"}</button>
                    </div>
                  `;
                }).join("")}
              </div>
            ` : ""}

            ${(ev.id === "evt-6" || ev.id === "evt-1") && ev.status === "on_sale" ? (() => {
              const sched = ev.id === "evt-6"
                ? [
                    { lbl: "Vie", num: "15", full: "Vie 15 ene", slots: [{ t: "18:00", free: false }, { t: "20:00", free: true }, { t: "22:00", free: true }] },
                    { lbl: "Sáb", num: "16", full: "Sáb 16 ene", slots: [{ t: "17:30", free: true }, { t: "20:00", free: false }, { t: "22:15", free: true }] },
                    { lbl: "Dom", num: "17", full: "Dom 17 ene", slots: [{ t: "12:00", free: true }, { t: "18:00", free: true }, { t: "20:30", free: false }] },
                    { lbl: "Jue", num: "21", full: "Jue 21 ene", slots: [{ t: "19:30", free: true }, { t: "21:30", free: true }, { t: "23:00", free: false }] }
                  ]
                : [
                    { lbl: "Sáb", num: "19", full: "Sáb 19 dic", slots: [{ t: "20:00", free: false }, { t: "21:00", free: true }, { t: "23:30", free: true }] },
                    { lbl: "Dom", num: "20", full: "Dom 20 dic", slots: [{ t: "19:30", free: true }, { t: "21:00", free: true }, { t: "23:00", free: false }] }
                  ];
              const dIdx = Math.min(sched.length - 1, ui.sessionDayIdx || 0);
              const dayObj = sched[dIdx];
              const freeCount = dayObj.slots.filter(s => s.free).length;
              const activeSlot = (ui.sessionSlot && dayObj.slots.some(s => s.t === ui.sessionSlot && s.free))
                ? ui.sessionSlot
                : (dayObj.slots.find(s => s.free)?.t || ev.time);
              return `
                <div class="session-picker-card" aria-label="Selector de fecha y pase">
                  <div class="session-picker-grid">
                    <div class="session-picker-left">
                      <div>
                        <h3>Elige fecha</h3>
                        <p class="xs muted" style="margin-top:2px">Varias funciones disponibles en ${esc(venue ? venue.name : org.name)}.</p>
                      </div>
                      <div class="session-day-row" style="grid-template-columns:repeat(${sched.length}, minmax(0,1fr))">
                        ${sched.map((d, i) => `
                          <button class="session-day-btn ${i === dIdx ? "active" : ""}" data-sess-day="${i}" type="button">
                            <span class="day-lbl">${esc(d.lbl)}</span>
                            <span class="day-num">${esc(d.num)}</span>
                          </button>
                        `).join("")}
                      </div>
                    </div>
                    <div class="session-picker-right">
                      <div>
                        <h3>Horarios · ${esc(dayObj.full)}</h3>
                        <p class="xs muted" style="margin-top:2px">${freeCount} de ${dayObj.slots.length} pases disponibles</p>
                      </div>
                      <div class="session-slot-grid">
                        ${dayObj.slots.map(s => `
                          <button class="session-slot-btn ${s.t === activeSlot ? "active" : ""}" data-sess-slot="${esc(s.t)}" ${s.free ? "" : "disabled"} type="button">
                            <span class="mono small" style="font-weight:700">${esc(s.t)}</span>
                            <span class="xs" style="opacity:0.8">${s.free ? "Libre" : "Completo"}</span>
                          </button>
                        `).join("")}
                      </div>
                    </div>
                  </div>
                  <div class="session-picker-foot">
                    <span class="muted">Sesión seleccionada</span>
                    <strong class="mono">${esc(dayObj.full)} · ${esc(activeSlot)} h</strong>
                  </div>
                </div>
              `;
            })() : ""}

            ${isSeated && ev.status === "on_sale" ? (() => {
              const isOutdoor = Boolean((venue && venue.outdoor) || (map && map.outdoor));
              const selZone = selectedSeat ? map.zones.find(z => z.id === selectedSeat.zoneId) : map.zones[0];
              const beamPct = Math.min(88, Math.max(12, ui.seatAngle ?? 50));
              const hourVal = 17 + ((beamPct - 12) / 76) * 4;
              const hh = Math.floor(hourVal);
              const mm = Math.round((hourVal - hh) * 60 / 15) * 15;
              const timeStr = `${String(mm === 60 ? hh + 1 : hh).padStart(2, "0")}:${String(mm === 60 ? 0 : mm).padStart(2, "0")}`;
              const isCovered = selZone ? selZone.covered !== false : false;
              const weatherLbl = !isOutdoor
                ? "Recinto interior · Acceso climatizado"
                : (isCovered
                  ? `Grada cubierta · Protegida de sol y lluvia (${timeStr})`
                  : (hourVal < 19.5 ? `Zona descubierta · Sol directo a las ${timeStr}` : `Zona descubierta · Sombra al atardecer (${timeStr})`));
              return `
                <div class="k-seat-stage-card" aria-label="Selector táctil de localidades">
                  <div class="row-between" style="flex-wrap:wrap;gap:8px">
                    <div>
                      <div class="small" style="font-weight:700">${esc(selZone ? selZone.name : "Platea")}${selectedSeat ? ` · Fila ${esc(selectedSeat.row)} · Butaca ${selectedSeat.num}` : " · Elige tu butaca"}</div>
                      <div class="xs muted">${selZone && selZone.gate ? `${esc(selZone.gate)}${selZone.boca ? ` · ${esc(selZone.boca)}` : ""}` : `${esc(venue ? venue.name : org.name)}`}</div>
                    </div>
                    <div class="seat-legend">
                      <span><span class="seat-dot seat-dot-free"></span>Libre</span>
                      <span><span class="seat-dot seat-dot-sel"></span>Tuya</span>
                      <span><span class="seat-dot seat-dot-ceded"></span>SeatShare</span>
                      <span><span class="seat-dot seat-dot-taken"></span>Ocupada</span>
                    </div>
                  </div>

                  <div class="k-seat-viewport" id="kSeatViewport" style="--beam-x:${beamPct}%">
                    ${isOutdoor ? `<div class="k-seat-beam is-sun" aria-hidden="true"></div>` : ""}
                    <div class="stage-arc">Escenario / Pista</div>
                    ${map.zones.map(z => `
                      <div class="seat-zone">
                        <div class="row-between xs" style="margin-bottom:4px">
                          <strong style="color:var(--ink-primary)">${esc(z.name)}${isOutdoor ? ` <span class="muted">· ${z.covered ? "Cubierta" : "Descubierta"}</span>` : (z.gate ? ` <span class="muted mono">(${esc(z.gate)})</span>` : "")}</strong>
                          <span class="mono" style="font-weight:700">${eur(z.price)}</span>
                        </div>
                        <div class="seat-grid" style="grid-template-columns:repeat(${z.cols}, minmax(0,1fr))">
                          ${map.seats.filter(s => s.zoneId === z.id).map(s => {
                            const sel = ui.seatId === s.id;
                            const dis = s.status === "sold" || s.status === "subscriber";
                            return `<button class="k-seat-tile ${sel ? "selected" : (s.status !== "available" ? s.status : "")}" data-seat="${s.id}" title="${esc(z.name)} · Fila ${s.row} · Butaca ${s.num} · ${eur(s.price)}" ${dis ? "disabled" : ""} type="button">${s.row}${s.num}</button>`;
                          }).join("")}
                        </div>
                      </div>
                    `).join("")}
                  </div>

                  ${isOutdoor ? `
                    <div class="k-seat-scrubber-wrap">
                      <div class="row-between xs muted">
                        <span>Orientación solar y cubierta (recinto al aire libre)</span>
                        <strong class="mono" id="seatTimeVal">${timeStr} h</strong>
                      </div>
                      <div class="k-seat-ticks" aria-hidden="true">${"<span></span>".repeat(25)}</div>
                      <input class="k-slider" id="seatAngleSlider" type="range" min="12" max="88" step="1" value="${beamPct}" style="--pct:${(((beamPct - 12) / 76) * 100).toFixed(1)}%" aria-label="Hora para consultar exposición solar"/>
                      <div class="row-between xs mono muted">
                        <span>17:00 (Sol)</span>
                        <span>19:00 (Atardecer)</span>
                        <span>21:00 (Noche)</span>
                      </div>
                    </div>
                  ` : ""}

                  <div class="k-seat-summary">
                    <div class="small" style="font-weight:600">
                      ${selectedSeat ? `${esc(selZone ? selZone.name : "")} · ${esc(selectedSeat.row)}${selectedSeat.num} · ${eur(selectedSeat.price)}` : "Toca una butaca libre para seleccionarla"}
                    </div>
                    <div class="xs mono" style="color:var(--accent);font-weight:600" id="seatDistLbl">${esc(weatherLbl)}</div>
                  </div>
                </div>
              `;
            })() : `
              <div class="surface stack-sm">
                <h3>Disponibilidad por zonas</h3>
                <div class="stack" style="gap:14px;margin-top:6px">
                  ${ev.ticketTypes.map(tt => {
                    const left = Math.max(0, tt.quota - tt.sold);
                    const pct = Math.min(100, Math.round((tt.sold / Math.max(1, tt.quota)) * 100));
                    return `
                      <div class="stack-sm" style="gap:6px">
                        <div class="row-between small">
                          <strong>${esc(tt.name)}</strong>
                          <span class="mono xs muted">${left > 0 ? `${left} libres de ${tt.quota}` : "Agotado"}</span>
                        </div>
                        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            `}

            ${resales.length ? `
              <div class="surface stack-sm">
                <div class="row-between">
                  <h3>Reventa oficial verificada (${resales.length})</h3>
                  <span class="tag tag-sky">Precio oficial</span>
                </div>
                <div class="list-clean">
                  ${resales.map(rt => {
                    const seller = getFan(rt.ownerFanId);
                    return `
                      <div class="list-row">
                        <div class="row" style="gap:10px;flex-wrap:nowrap">
                          <button class="user-link-btn" data-open-fan="${seller.id}" type="button">
                            ${fanAvatarHtml(seller, "avatar-sm")}
                            <div>
                              <div class="small" style="font-weight:600">${esc(rt.seatLabel)}</div>
                              <div class="xs muted name-with-badge">${esc(seller.name)} ${tierBadgeHtml(fanTierBadge(seller), { size: "sm" })}</div>
                            </div>
                          </button>
                        </div>
                        <div class="row"><strong class="mono">${eur(rt.resalePrice)}</strong><button class="btn btn-primary btn-sm" data-buy-resale="${rt.id}" type="button">Comprar</button></div>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            ` : ""}

            <div class="surface row-between">
              <div class="stack-sm">
                <span class="mono xs muted">RECINTO</span>
                <div class="name-with-badge" style="font-weight:700">${esc(venue.name)} ${tierBadgeHtml(org.badge, { size: "sm", score: org.reputationScore })}</div>
                <div class="small muted">${esc(venue.address)} · Aforo ${venue.capacity.toLocaleString("es-ES")}</div>
              </div>
              <button class="btn btn-sm" data-open-org="${org.id}" type="button">Ver recinto</button>
            </div>
          </div>

          <aside class="ev-checkout-card">
            <div class="row-between">
              <h3 style="font-size:1.15rem">Entradas oficiales</h3>
              <span class="tag tag-sky">Precio final</span>
            </div>

            ${ev.status === "on_sale" ? `
              <div class="stack-sm">
                ${ev.ticketTypes.map(tt => {
                  const sel = ui.ticketTypeId === tt.id;
                  const left = Math.max(0, tt.quota - tt.sold);
                  return `
                    <label class="tt-option ${sel ? "selected" : ""}">
                      <div class="row" style="gap:10px;flex-wrap:nowrap">
                        <input type="radio" name="ttP" value="${tt.id}" ${sel ? "checked" : ""}/>
                        <div>
                          <div class="small" style="font-weight:600">${esc(tt.name)}</div>
                          <div class="xs muted">${left} libres${tt.nominal ? " · Nominal (DNI)" : ""}</div>
                        </div>
                      </div>
                      <span class="mono" style="font-weight:700">${eur(tt.price)}</span>
                    </label>
                  `;
                }).join("")}
              </div>

              ${isSeated ? `
                <div class="row-between small" style="padding:10px 12px;border-radius:12px;background:var(--bg-subtle)">
                  <span class="muted">Asiento seleccionado</span>
                  <strong class="mono">${selectedSeat ? `${esc(selectedSeat.zoneName)} · ${selectedSeat.row}${selectedSeat.num}` : "Elige en el plano"}</strong>
                </div>
              ` : `
                <div class="row-between">
                  <div>
                    <div class="small" style="font-weight:600">Cantidad</div>
                    <div class="xs muted">Máx. ${maxQty} por persona</div>
                  </div>
                  <div class="qty-stepper">
                    <button class="qty-btn" id="qtyMinus" ${ui.qty <= 1 ? "disabled" : ""} type="button" aria-label="Menos">-</button>
                    <span class="mono" style="font-weight:700;min-width:18px;text-align:center">${ui.qty}</span>
                    <button class="qty-btn" id="qtyPlus" ${ui.qty >= maxQty ? "disabled" : ""} type="button" aria-label="Más">+</button>
                  </div>
                </div>
              `}

              <div class="checkout-summary small">
                <div class="row-between"><span class="muted">Entradas (×${effectiveQty})</span><span class="mono">${eur(totalPrice)}</span></div>
                <div class="row-between"><span class="muted">Gastos de gestión</span><span class="mono" style="color:var(--ok)">0,00 € (incl.)</span></div>
                <div class="row-between"><span class="muted">Puntos al asistir</span><span class="mono" style="color:var(--accent)">+${100 * effectiveQty} pts</span></div>
                <div class="row-between" style="padding-top:10px;margin-top:4px;border-top:1px solid var(--border);font-size:1.05rem">
                  <strong>Total</strong>
                  <strong class="mono" style="font-size:1.2rem">${eur(totalPrice)}</strong>
                </div>
              </div>

              <button class="k-sweep-btn k-sweep-full" id="buyBtn" type="button"><span>Comprar ahora · ${eur(totalPrice)}</span></button>
              <div class="xs muted" style="text-align:center">Tu entrada llega al móvil al instante. Reventa oficial disponible si cambian tus planes.</div>
            ` : `
              <div class="stack-sm">
                <p class="small secondary">Las entradas en venta primaria están agotadas. Apúntate a la lista de espera oficial y te avisaremos en cuanto alguien libere una entrada al precio nominal.</p>
                ${ev.policy.exclusiveListEnabled ? `<div class="tag tag-accent" style="width:fit-content">Prioridad para tier Fan, Elite e Insider</div>` : ""}
              </div>
              ${(state.waitlists || []).includes(ev.id)
                ? `<button class="btn" id="wlBtn" type="button" style="width:100%;height:46px">En lista de espera (salir)</button>`
                : `<button class="btn btn-primary" id="wlBtn" type="button" style="width:100%;height:46px">Apuntarme a la lista de espera</button>`}
            `}
          </aside>
        </div>
      </div>
    `;
  }

  function renderOrgPublic(oid) {
    const o = getOrg(oid), f = getFan(), fol = f.followingOrgs.includes(o.id);
    const evs = state.events.filter(e => e.orgId === o.id && e.status !== "draft");
    const nextEv = evs.find(e => e.status === "on_sale") || evs[0];
    return `
      <div class="stack">
        <div><button class="btn btn-ghost btn-sm" id="backOrgs" type="button">Volver a recintos</button></div>
        <div class="profile-cover">
          <img src="${orgImage(o)}" alt="${esc(o.name)}"/>
        </div>
        <div class="split-main">
          <div class="stack">
            <div class="row-between">
              <div>
                <h1 class="name-with-badge">${esc(o.name)} ${tierBadgeHtml(o.badge, { size: "lg", score: o.reputationScore })}</h1>
                <div class="small muted" style="margin-top:4px">${esc(o.category)} · ${esc(o.city)} · ${o.followers.toLocaleString("es-ES")} seguidores</div>
              </div>
              <button class="btn ${fol ? "" : "btn-primary"}" data-follow-org="${o.id}" type="button">${fol ? "Siguiendo" : "Seguir"}</button>
            </div>
            <div class="stack-sm">
              <span class="mono xs muted">SOBRE EL RECINTO</span>
              <p class="secondary">${esc(o.name)} programa eventos en directo en ${esc(o.city)} con entradas verificadas, precios transparentes y protección activa contra la reventa especulativa.</p>
            </div>
            <div class="row" style="gap:8px">
              ${tierBadgeHtml(o.badge, { showLabel: true, score: o.reputationScore })}
              <span class="tag tag-sky">${esc(o.category)}</span>
              <span class="tag">${esc(o.city)}</span>
              <span class="tag tag-sky">Reventa regulada</span>
            </div>
          </div>
          ${nextEv ? (() => {
            const diffMs = Math.max(0, new Date(`${nextEv.date}T${nextEv.time || "21:00"}:00`) - new Date("2026-12-12T12:00:00"));
            const dd = String(Math.floor(diffMs / 86400000)).padStart(2, "0");
            const hh = String(Math.floor((diffMs % 86400000) / 3600000)).padStart(2, "0");
            const mm = String(Math.floor((diffMs % 3600000) / 60000)).padStart(2, "0");
            return `
            <aside class="surface stack">
              <span class="mono xs muted">PRÓXIMO EVENTO EN</span>
              <div class="countdown-row">
                <div><div class="countdown-num" style="color:var(--accent)">${dd}</div><div class="countdown-unit">DÍAS</div></div>
                <span class="countdown-num" style="color:var(--ink-primary)">:</span>
                <div><div class="countdown-num" style="color:var(--accent)">${hh}</div><div class="countdown-unit">HORAS</div></div>
                <span class="countdown-num" style="color:var(--ink-primary)">:</span>
                <div><div class="countdown-num" style="color:var(--accent)">${mm}</div><div class="countdown-unit">MIN</div></div>
              </div>
              <div class="small muted">${esc(nextEv.title)} · ${esc(nextEv.date)}</div>
              <button class="btn btn-primary" data-open-ev="${nextEv.id}" type="button">Conseguir entradas</button>
            </aside>
          `; })() : ""}
        </div>
        <div class="stack-sm" style="margin-top:12px">
          <h2 class="section-accent">Próxima programación</h2>
          <div style="margin-top:8px">
            ${renderSwipeDeck(evs, { id: "venueCarousel", ariaLabel: "Próxima programación del recinto" })}
          </div>
        </div>
      </div>
    `;
  }

  function renderArtistPublic(aid) {
    const a = getArtist(aid), f = getFan(), fol = f.followingArtists.includes(a.id);
    const evs = state.events.filter(e => (e.artistIds || []).includes(a.id) && e.status !== "draft");
    const rews = state.rewards.filter(r => r.providerId === a.id || r.providerName === a.name);
    const ini = a.name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
    return `
      <div class="stack">
        <div><button class="btn btn-ghost btn-sm" id="backArtProf" type="button">← Volver</button></div>
        <div class="profile-cover">
          <img src="${a.id === "art-1" ? "./assets/event-music-1.jpg" : "./assets/event-music-2.jpg"}" alt="${esc(a.name)}"/>
        </div>
        <div class="split-main">
          <div class="stack">
            <div class="row-between">
              <div class="row" style="gap:14px;flex-wrap:nowrap">
                ${a.id === "art-1"
                  ? `<img class="avatar avatar-lg" src="./assets/event-music-1.jpg" alt="${esc(a.name)}"/>`
                  : `<span class="avatar avatar-lg avatar-initials" style="background:#CBB8FF;color:#17151F">${esc(ini)}</span>`}
                <div>
                  <h1 class="name-with-badge">${esc(a.name)} ${tierBadgeHtml(a.badge || "Gold", { size: "lg" })}</h1>
                  <div class="small muted">${esc(a.genre)} · ${a.followers.toLocaleString("es-ES")} seguidores</div>
                </div>
              </div>
              <button class="btn ${fol ? "" : "btn-primary"}" data-follow-art="${a.id}" type="button">${fol ? "Siguiendo" : "Seguir"}</button>
            </div>
            <p class="secondary" style="max-width:60ch">${esc(a.bio || `${a.name} conecta con su comunidad en KROWD con entradas al precio oficial, preventas para fans fieles y recompensas exclusivas.`)}</p>
          </div>
          <aside class="surface stack-sm">
            <span class="mono xs muted">RECOMPENSAS DEL ARTISTA</span>
            ${rews.length ? rews.map(r => `
              <div class="list-row">
                <div><div class="small" style="font-weight:600">${esc(r.title)}</div><div class="xs muted">${r.costKwd} Krowdies · Quedan ${r.stock}</div></div>
                <button class="btn btn-sm ${f.kwdBalance >= r.costKwd ? "btn-primary" : ""}" data-redeem="${r.id}" ${f.kwdBalance < r.costKwd || r.stock <= 0 ? "disabled" : ""} type="button">Canjear</button>
              </div>
            `).join("") : `<p class="xs muted">Aún no ha publicado recompensas activas.</p>`}
          </aside>
        </div>
        <div class="stack-sm">
          <h2 class="section-accent">Próximas fechas (${evs.length})</h2>
          <div style="margin-top:8px">
            ${evs.length ? renderSwipeDeck(evs, { id: "artistCarousel", ariaLabel: "Próximas fechas del artista" }) : `<p class="small muted">Sin fechas anunciadas actualmente.</p>`}
          </div>
        </div>
      </div>
    `;
  }

  function renderFanMarket() {
    if (ui.momentId) {
      const m = MOMENTS.find(x => x.id === ui.momentId) || MOMENTS[0];
      const org = getOrg(m.orgId);
      return `
        <div class="stack">
          <div><button class="btn btn-ghost btn-sm" id="backMkt" type="button">Volver al marketplace</button></div>
          <div class="split-main">
            <div class="stack-sm">
              <span class="tag tag-accent" style="width:fit-content">Edición ${esc(m.edition)}</span>
              <h1>${esc(m.title)}</h1>
              <p class="secondary">${esc(m.desc)}</p>
              <div class="list-clean" style="margin-top:16px">
                <div class="list-row"><span class="muted small">Artista / Recinto</span><span class="small">${esc(m.artist)} · ${esc(org.name)}</span></div>
                <div class="list-row"><span class="muted small">Reparto al artista</span><span class="small">${m.royArt}% en cada reventa</span></div>
                <div class="list-row"><span class="muted small">Autenticidad</span><span class="small">Certificado oficial verificado</span></div>
              </div>
            </div>
            <aside class="surface stack">
              <div class="mono" style="font-size:1.5rem;font-weight:700">${eur(m.priceEur)}</div>
              <button class="btn btn-primary" id="buyMomBtn" type="button">Comprar momento</button>
            </aside>
          </div>
        </div>
      `;
    }

    const resales = state.tickets.filter(t => t.listedForResale);
    return `
      <div class="row-between" style="margin-bottom:20px;flex-wrap:wrap;gap:12px">
        <div class="seg-tabs">
          <button class="seg-btn ${ui.sub !== "auctions" && ui.sub !== "moments" ? "active" : ""}" data-sub="resale" type="button">${esc(t("mktResale"))} (${resales.length})</button>
          <button class="seg-btn ${ui.sub === "auctions" ? "active" : ""}" data-sub="auctions" type="button">${esc(t("mktAuctions"))} (${state.auctions.length})</button>
          <button class="seg-btn ${ui.sub === "moments" ? "active" : ""}" data-sub="moments" type="button">${esc(t("mktMoments"))} (${MOMENTS.length})</button>
        </div>
        <span class="tag tag-sky">${esc(t("mktVerified"))}</span>
      </div>

      ${ui.sub === "auctions" ? `
        <div class="list-clean">
          ${state.auctions.map(a => `
            <div class="list-row">
              <div>
                <div style="font-weight:600">${esc(a.title)} <span class="tag" style="margin-left:6px">${esc(a.format)}</span></div>
                <div class="small muted">${esc(a.endsInLabel)} · ${a.bids.length} pujas</div>
              </div>
              <div class="row">
                <strong class="mono">${a.currency === "EUR" ? eur(a.currentBid ?? a.startPrice) : `${a.currentBid ?? a.startPrice} Krowdies`}</strong>
                <button class="btn btn-primary btn-sm" data-bid="${a.id}" type="button">${a.format === "dutch" ? "Comprar" : "Pujar"}</button>
              </div>
            </div>
          `).join("")}
        </div>
      ` : ui.sub === "moments" ? `
        <div class="list-clean">
          ${MOMENTS.map(m => `
            <div class="list-row">
              <div><div style="font-weight:600">${esc(m.title)}</div><div class="small muted">${esc(m.artist)} · Edición ${esc(m.edition)}</div></div>
              <div class="row"><strong class="mono">${eur(m.priceEur)}</strong><button class="btn btn-sm" data-open-mom="${m.id}" type="button">Ver ficha</button></div>
            </div>
          `).join("")}
        </div>
      ` : `
        <div class="mkt-resale-grid sub-stage">
          ${resales.map(rt => {
            const ev = getEvent(rt.eventId);
            const org = getOrg(ev.orgId);
            const seller = getFan(rt.ownerFanId);
            const sellerTier = getFanTierInfo(seller);
            const isMe = seller.id === getFan().id;
            return `
              <article class="mkt-resale-card">
                <div class="mkt-resale-head">
                  <img class="mkt-resale-thumb" src="${eventImage(ev)}" alt="${esc(ev.title)}" loading="lazy" decoding="async"/>
                  <div class="stack-sm" style="gap:4px;min-width:0;flex:1">
                    <div class="row-between" style="gap:6px">
                      <span class="xs mono muted">${fmtShortDate(ev.date)} · ${esc(ev.time || "")}</span>
                      <span class="tag tag-ok">${esc(t("mktNoMarkup"))}</span>
                    </div>
                    <strong style="font-size:1rem;line-height:1.25">${esc(ev.title)}</strong>
                    <div class="xs muted">${esc(org ? org.name : "")} · ${esc(rt.seatLabel)}</div>
                  </div>
                </div>
                <div class="mkt-seller-box">
                  <button class="user-link-btn" data-open-fan="${seller.id}" type="button" style="text-align:left;min-width:0">
                    ${fanAvatarHtml(seller, "avatar-sm")}
                    <div style="min-width:0">
                      <div class="small name-with-badge" style="font-weight:700">${esc(seller.name)} ${tierBadgeHtml(sellerTier.badge, { size: "sm" })}</div>
                      <div class="xs muted">${seller.eventsAttended} asistencias · En KROWD desde ${esc(seller.memberSince || "2025")}</div>
                    </div>
                  </button>
                  <span class="xs mono" style="color:var(--ok);font-weight:600;flex-shrink:0">${esc(t("mktSellerVer"))}</span>
                </div>
                <div class="mkt-resale-foot">
                  <div>
                    <div class="xs muted">Nominal ${eur(rt.nominalPrice)} · Pase #${esc(rt.id)}</div>
                    <div class="mono" style="font-size:1.2rem;font-weight:800">${eur(rt.resalePrice)}</div>
                  </div>
                  ${isMe
                    ? `<button class="btn btn-sm" data-unresale="${rt.id}" type="button">Retirar</button>`
                    : `<button class="btn btn-primary btn-sm" data-buy-resale="${rt.id}" type="button">${esc(t("mktBuyNow"))} · ${eur(rt.resalePrice)}</button>`}
                </div>
              </article>
            `;
          }).join("") || `<p class="muted">Sin entradas listadas ahora mismo.</p>`}
        </div>
      `}
    `;
  }

  function fileIconSvg(type) {
    const isCsv = type === "csv";
    const fill = isCsv ? "#15803D" : "#5A3FC0";
    const label = isCsv ? "CSV" : "JSON";
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 2v6h6" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="2" y="13" width="15" height="7" rx="2" fill="${fill}"/><text x="9.5" y="18.2" text-anchor="middle" fill="#FFFFFF" font-size="5.2" font-family="Inter,sans-serif" font-weight="700">${label}</text></svg>`;
  }

  function sparklineSvg(pts, positive = true) {
    const w = 76, h = 32, max = Math.max(...pts), min = Math.min(...pts), span = Math.max(1, max - min);
    const coords = pts.map((v, i) => `${((i / (pts.length - 1)) * w).toFixed(1)},${(h - 4 - ((v - min) / span) * (h - 8)).toFixed(1)}`);
    const color = positive ? "var(--accent)" : "var(--danger)";
    return `<svg class="kpi-spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${coords.join(" ")}"/></svg>`;
  }

  function kpiCardHtml({ label, val, trend, positive = true, icon, pts, sub }) {
    const trendHtml = trend ? `<span class="kpi-trend-pill ${positive ? "kpi-trend-up" : "kpi-trend-down"}">${positive ? "↑" : "↓"} ${esc(trend)}</span>` : "";
    return `
      <div class="kpi-card">
        <div class="row-between">
          <span class="metric-label">${esc(label)}</span>
          <span class="kpi-icon-box" aria-hidden="true">${icon}</span>
        </div>
        <div class="kpi-bottom">
          <div style="min-width:0">
            <div class="metric-val mono">${val}</div>
            <div class="row" style="gap:6px;margin-top:6px;flex-wrap:nowrap">${trendHtml}${sub ? `<span class="xs muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(sub)}</span>` : ""}</div>
          </div>
          ${pts ? sparklineSvg(pts, positive) : ""}
        </div>
      </div>
    `;
  }

  function openDoorPassModal(tid) {
    const t = state.tickets.find(x => x.id === tid);
    if (!t) return;
    const ev = getEvent(t.eventId), org = getOrg(ev.orgId), qr = qrMatrix(t.id, ui.qrTick);
    openModal(`
      <div class="stack" style="text-align:center">
        <div class="row-between">
          <span class="mono xs" style="color:var(--accent)">PASE DE PUERTA · OFFLINE OK</span>
          <button class="btn btn-ghost btn-sm" id="closeQrM" type="button">Cerrar</button>
        </div>
        <div>
          <h2>${esc(ev.title)}</h2>
          <div class="small muted" style="margin-top:4px">${esc(org.name)} · ${esc(ev.date)} ${esc(ev.time)}</div>
          <div class="mono xs" style="margin-top:6px;font-weight:600">${esc(t.seatLabel)} · #${esc(t.id)}</div>
        </div>
        <div style="display:flex;justify-content:center;padding:12px 0">
          <div class="qr-grid" data-qr-matrix="${esc(t.id)}" style="width:210px;height:210px;padding:12px;border-radius:16px;box-shadow:var(--shadow-md)">${qr.cells}</div>
        </div>
        <div class="stack-sm">
          ${qrBarHtml(6)}
          <div class="xs mono muted">Código seguro · rota en <strong data-qr-cd>${ui.qrCountdown}s</strong> ${tipHtml("QR dinámico offline", "El código se regenera criptográficamente cada 15 segundos para impedir capturas de pantalla y funciona sin cobertura en la puerta.")}</div>
        </div>
      </div>
    `);
    $("closeQrM").onclick = closeModal;
  }

  function renderFanTickets() {
    const f = getFan();
    const myTix = state.tickets.filter(t => t.ownerFanId === f.id);
    const myMems = state.memberships.filter(m => m.ownerFanId === f.id);
    const clubEvs = state.events.filter(e => e.orgId === "org-2" && e.status === "on_sale");
    const qrPct = Math.round((ui.qrCountdown / 15) * 100);
    return `
      <div class="row-between" style="margin-bottom:20px;flex-wrap:wrap;gap:12px">
        <div class="seg-tabs">
          <button class="seg-btn ${ui.sub !== "mems" && ui.sub !== "cal" ? "active" : ""}" data-sub="tix" type="button">${esc(t("tixTab"))} (${myTix.length})</button>
          <button class="seg-btn ${ui.sub === "mems" ? "active" : ""}" data-sub="mems" type="button">${esc(t("memTab"))} (${myMems.length})</button>
          <button class="seg-btn ${ui.sub === "cal" ? "active" : ""}" data-sub="cal" type="button">${esc(t("calTab"))}</button>
        </div>
        <span class="xs mono muted">QR 15 s · Offline</span>
      </div>

      ${ui.sub === "cal" ? renderEventsCalendarView([], { personalMode: true }) : ui.sub === "mems" ? `
        <div class="stack sub-stage">
          ${myMems.map(m => {
            const org = getOrg(m.orgId);
            return `
              <div class="stack">
                <div class="member-pass-card">
                  <div class="row-between">
                    <span class="mono xs" style="color:#CBB8FF">KROWD · ABONO DE TEMPORADA</span>
                    <span class="tag tag-ok">Activo · Personal</span>
                  </div>
                  <div>
                    <h2 style="color:#FFFFFF">${esc(m.name)}</h2>
                    <div class="small" style="color:#B3AEC2;margin-top:4px">${esc(org.name)} · ${esc(m.seatLabel)}</div>
                  </div>
                  <div class="row-between xs mono" style="color:#D6D2E3;padding-top:12px;border-top:1px solid rgba(243,241,248,0.14)">
                    <span>TITULAR: ${esc(f.name.toUpperCase())}</span>
                    <span>VENCE: ${esc(m.expiresAt)}</span>
                  </div>
                </div>
                <div class="surface stack-sm">
                  <div class="row-between">
                    <h3>SeatShare · Próximos partidos</h3>
                    <span class="xs muted">Cede tu plaza si no puedes asistir y recupera puntos</span>
                  </div>
                <div class="list-clean">
                  ${state.events.filter(e => e.orgId === m.orgId && e.status === "on_sale").map(ev => {
                    const ceded = m.cededForEvents.find(c => c.eventId === ev.id);
                    return `
                      <div class="list-row">
                        <div><div class="small" style="font-weight:600">${esc(ev.title)}</div><div class="xs muted mono">${esc(ev.date)} · ${esc(ev.time)}</div></div>
                        ${ceded ? `<span class="tag tag-ok">Cedida (${ceded.mode === "contact" ? `a ${esc(ceded.recipient || "contacto")}` : "Pool"} · +${ceded.compensationKwd} pts)</span>` : `<button class="btn btn-primary btn-sm" data-cede-m="${m.id}" data-cede-e="${ev.id}" type="button">Ceder plaza</button>`}
                      </div>
                    `;
                  }).join("")}
                </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      ` : `
        <div class="passes-grid sub-stage">
          ${myTix.map(t => {
            const ev = getEvent(t.eventId), org = getOrg(ev.orgId), qr = qrMatrix(t.id, ui.qrTick);
            const stPill = t.checkedIn ? `<span class="status-dot-pill">Validada</span>` : (t.listedForResale ? `<span class="status-dot-pill status-dot-warn">En reventa</span>` : `<span class="status-dot-pill status-dot-ok">Válida</span>`);
            return `
              <article class="wallet-pass">
                <div class="wallet-pass-top">
                  <img class="wallet-pass-bg" src="${eventImage(ev)}" alt="${esc(ev.title)}" loading="lazy"/>
                  <div class="row-between">
                    <span class="mono xs" style="color:#CBB8FF">KROWD · ADMIT ONE</span>
                    <span class="mono xs" style="color:#B8D4FF">#${esc(t.id)}</span>
                  </div>
                  <div>
                    <h3 style="font-size:1.35rem;font-weight:800;color:#FFFFFF;line-height:1.12">${esc(ev.title)}</h3>
                    <div class="small" style="color:#D6D2E3;margin-top:4px">${esc(org.name)} · ${esc(ev.date)} ${esc(ev.time)}</div>
                    <div class="mono xs" style="color:#F3F1F8;margin-top:8px">${esc(t.seatLabel)}</div>
                  </div>
                </div>
                <div class="pass-notch-row" aria-hidden="true"><div class="pass-notch-line"></div></div>
                <div class="wallet-pass-bottom">
                  <div class="pass-qr-row">
                    <div class="stack-sm" style="flex:1">
                      <div class="row" style="gap:8px">${stPill}<span class="xs mono muted">${eur(t.pricePaid)}</span></div>
                      <div style="margin-top:4px">${qrBarHtml(5)}</div>
                      <div class="xs mono muted">QR dinámico · rota en <strong data-qr-cd>${ui.qrCountdown}s</strong> ${tipHtml("Anti-duplicado", "Cada 15 segundos cambia la firma digital del pase. Las capturas de pantalla caducan al instante.", "left")}</div>
                      <div class="xs muted">Toca el QR para ampliar en puerta</div>
                    </div>
                    <button class="qr-btn-trigger" data-open-qr="${t.id}" type="button" aria-label="Ampliar código QR">
                      <div class="qr-grid" data-qr-matrix="${esc(t.id)}" style="width:94px;height:94px;padding:5px">${qr.cells}</div>
                    </button>
                  </div>
                  <div class="row-between" style="padding-top:10px;border-top:1px solid var(--border)">
                    <button class="btn btn-ghost btn-sm" data-open-qr="${t.id}" type="button">Ampliar QR</button>
                    <div class="row" style="gap:8px">
                      ${t.listedForResale && !t.checkedIn ? `<button class="btn btn-sm" data-unresale="${t.id}" type="button">Retirar de reventa</button>` : ""}
                      ${ev.policy.resaleEnabled && !t.checkedIn && !t.listedForResale ? `<button class="btn btn-primary btn-sm" data-resale="${t.id}" type="button">Revender</button>` : ""}
                      ${ev.policy.returnToOrgEnabled && !t.checkedIn && !t.listedForResale ? `<button class="btn btn-sm" data-return-org="${t.id}" type="button">Devolver</button>` : ""}
                      ${ev.policy.giftEnabled && !t.checkedIn && !t.listedForResale ? `<button class="btn btn-sm" data-gift="${t.id}" type="button">Regalar</button>` : ""}
                    </div>
                  </div>
                </div>
              </article>
            `;
          }).join("") || `<p class="muted">Aún no tienes entradas.</p>`}
        </div>
      `}
    `;
  }

  function fanSocialCounts(u) {
    const baseFollowers = 42 + ((u.eventsAttended || 3) * 14) + ((u.moments?.length || 0) * 19);
    const following = (u.followingFans?.length || 0) + (u.followingOrgs?.length || 0) + 12;
    return { followers: baseFollowers, following };
  }

  function renderMemoriesGallery(u) {
    const poapImg = (p, i) => {
      const imgs = ["./assets/event-music-2.jpg", "./assets/event-sport.jpg", "./assets/event-culture.jpg", "./assets/event-music-1.jpg", "./assets/event-music-5.jpg"];
      return imgs[i % imgs.length];
    };
    const momentImg = (m, i) => {
      const imgs = ["./assets/event-music-3.jpg", "./assets/event-sport-3.jpg", "./assets/event-music-4.jpg", "./assets/event-culture-2.jpg"];
      return imgs[i % imgs.length];
    };
    const cards = [
      ...(u.moments || []).map((m, i) => `
        <article class="moment-card">
          <div class="moment-card-media">
            <img src="${momentImg(m, i)}" alt="${esc(m.title)}" loading="lazy"/>
            <div class="ev-rich-media-top">
              <span class="ev-rich-pill ev-rich-pill-ok"><span class="ev-pill-dot"></span>Coleccionable</span>
              <span class="ev-rich-pill mono">Ed. ${esc(m.edition || "01/25")}</span>
            </div>
          </div>
          <div class="moment-card-body">
            <div class="stack-sm" style="gap:4px">
              <h3 style="font-size:1.02rem;font-weight:800">${esc(m.title)}</h3>
              <div class="xs muted">${esc(m.artist)} · Momento verificado</div>
            </div>
            <div class="moment-card-foot">
              <div>
                <div class="xs muted">Valor ref.</div>
                <div class="mono small" style="font-weight:700">${eur(m.floorEur || 45)}</div>
              </div>
              <span class="tag tag-accent">En tu vitrina</span>
            </div>
          </div>
        </article>
      `),
      ...(u.poaps || []).map((p, i) => `
        <article class="moment-card">
          <div class="moment-card-media">
            <img src="${poapImg(p, i)}" alt="${esc(p.eventTitle)}" loading="lazy"/>
            <div class="ev-rich-media-top">
              <span class="ev-rich-pill"><span class="ev-pill-dot"></span>Asistencia</span>
              <span class="ev-rich-pill mono">${esc(p.date || "2026")}</span>
            </div>
          </div>
          <div class="moment-card-body">
            <div class="stack-sm" style="gap:4px">
              <h3 style="font-size:1.02rem;font-weight:800">${esc(p.eventTitle)}</h3>
              <div class="xs muted">${esc(p.venue)}</div>
            </div>
            <div class="moment-card-foot">
              <span class="xs muted">Acceso validado en puerta</span>
              <span class="tag tag-sky">${esc(p.rarity || "Verificado")}</span>
            </div>
          </div>
        </article>
      `)
    ];
    if (!cards.length) return `<p class="muted small">Aún no hay recuerdos ni momentos coleccionables.</p>`;
    return `<div class="moment-grid sub-stage">${cards.join("")}</div>`;
  }

  function renderPublicFanProfile(fid) {
    const u = getFan(fid);
    const me = getFan();
    const isMe = state.sessionRole === "fan" && u.id === me.id;
    const isFollowing = me.followingFans.includes(u.id);
    const canSeeActivity = isMe || u.privacy !== "followers" || isFollowing;
    const userPosts = state.feedPosts.filter(p => p.fanId === u.id);
    const userResales = state.tickets.filter(t => t.ownerFanId === u.id && t.listedForResale);
    const memCount = (u.poaps?.length || 0) + (u.moments?.length || 0);
    const soc = fanSocialCounts(u);
    return `
      <div class="stack">
        <div><button class="btn btn-ghost btn-sm" id="backFanProf" type="button">Volver</button></div>
        <div>
          <div class="profile-cover">
            <img src="${esc(u.cover || "./assets/crowd-community.jpg")}" alt="Portada de ${esc(u.name)}"/>
          </div>
          ${fanSquircleHtml(u)}
        </div>
        <div class="row-between" style="margin-top:-6px;align-items:flex-start;flex-wrap:wrap;gap:16px">
          <div>
            <h1 class="name-with-badge">${esc(u.name)} ${tierBadgeHtml(fanTierBadge(u), { size: "lg" })}</h1>
            <div class="small muted">${esc(u.handle)} · ${esc(u.city)} · Nivel ${esc(u.tier)} · En KROWD desde ${esc(u.memberSince || "2025")}</div>
            <div class="prof-social-meta">
              <span><strong>${soc.followers}</strong> seguidores</span>
              <span><strong>${soc.following}</strong> seguidos</span>
            </div>
          </div>
          <div class="stack-sm" style="align-items:flex-end">
            <div class="row">
              ${!isMe ? `<button class="btn ${isFollowing ? "" : "btn-primary"} btn-sm" data-follow-fan="${u.id}" type="button">${isFollowing ? "Siguiendo" : "Seguir"}</button>` : `<span class="tag tag-ok">Tu perfil</span>`}
            </div>
            <div class="prof-stats-compact" aria-label="Resumen de actividad">
              <span class="prof-stat-chip"><strong>${u.eventsAttended}</strong> asistencias</span>
              <span class="prof-stat-sep" aria-hidden="true"></span>
              <span class="prof-stat-chip"><strong>${userResales.length}</strong> en venta</span>
              <span class="prof-stat-sep" aria-hidden="true"></span>
              <span class="prof-stat-chip"><strong>${memCount}</strong> recuerdos</span>
              <span class="prof-stat-sep" aria-hidden="true"></span>
              <span class="prof-stat-chip"><strong>${u.kmTraveled} km</strong> en directo</span>
            </div>
          </div>
        </div>
        <div class="stack-sm">
          <p class="secondary" style="max-width:68ch">${esc(u.bio || "")}</p>
          <div class="row" style="gap:8px;margin-top:4px">
            ${(u.tags || []).map((tg, idx) => `<span class="tag ${idx % 2 === 1 ? "tag-sky" : ""}">${esc(tg)}</span>`).join("")}
            ${u.privacy === "followers" ? `<span class="tag tag-warn">Perfil solo seguidores</span>` : ""}
          </div>
        </div>
        ${!canSeeActivity ? `
          <div class="privacy-lock-box">
            <h3>Esta cuenta es privada</h3>
            <p class="small secondary" style="max-width:44ch">${esc(u.name)} solo comparte sus publicaciones, entradas y recuerdos de asistencia con sus seguidores.</p>
            <button class="btn btn-primary btn-sm" data-follow-fan="${u.id}" type="button" style="margin-top:6px">Seguir a ${esc(u.name.split(" ")[0])}</button>
          </div>
        ` : `
        <div class="line-tabs" role="tablist">
            <button class="line-tab ${ui.pubFanTab === "posts" ? "active" : ""}" data-pub-fan-tab="posts" type="button">Publicaciones <span class="line-tab-count">${userPosts.length}</span></button>
            <button class="line-tab ${ui.pubFanTab === "forsale" ? "active" : ""}" data-pub-fan-tab="forsale" type="button">En venta <span class="line-tab-count">${userResales.length}</span></button>
            <button class="line-tab ${ui.pubFanTab === "memories" ? "active" : ""}" data-pub-fan-tab="memories" type="button">Recuerdos y Momentos <span class="line-tab-count">${memCount}</span></button>
          </div>
          ${ui.pubFanTab === "forsale" ? `
            <div class="grid-3 sub-stage">
              ${userResales.map(rt => {
                const ev = getEvent(rt.eventId);
                return `
                  <article class="resale-card">
                    <div class="resale-card-media">
                      <img src="${eventImage(ev)}" alt="${esc(ev.title)}" loading="lazy"/>
                      <span class="tag tag-sky" style="position:absolute;top:12px;left:12px">Precio oficial</span>
                    </div>
                    <div class="resale-card-body">
                      <div class="stack-sm">
                        <h3>${esc(ev.title)}</h3>
                        <div class="small muted">${esc(rt.seatLabel)}</div>
                      </div>
                      <div class="row-between" style="padding-top:10px;border-top:1px solid var(--border)">
                        <strong class="mono">${eur(rt.resalePrice)}</strong>
                        ${!isMe ? `<button class="btn btn-primary btn-sm" data-buy-resale="${rt.id}" type="button">Comprar</button>` : `<span class="xs muted">Tuya</span>`}
                      </div>
                    </div>
                  </article>
                `;
              }).join("") || `<p class="muted small">No tiene entradas listadas ahora mismo.</p>`}
            </div>
          ` : ui.pubFanTab === "memories" ? renderMemoriesGallery(u) : `
            <div class="feed-list sub-stage">
              ${userPosts.map(p => `
                <article class="feed-card">
                  <div class="small muted">${esc(p.venue || "KROWD")} · ${esc(p.date)}</div>
                  <p>${esc(p.text)}</p>
                  ${p.photo ? `<div class="feed-photo"><img src="${esc(p.photo)}" alt="Foto de ${esc(u.name)}" loading="lazy"/></div>` : ""}
                  <div class="feed-attachments">
                    ${p.eventId ? `<button class="attach-chip" data-feed-ev="${esc(p.eventId)}" type="button">${esc(p.eventTitle)}</button>` : ""}
                    ${p.poapLabel ? `<span class="attach-chip attach-chip-poap">${esc(p.poapLabel)}</span>` : ""}
                    ${p.rewardLabel ? `<span class="attach-chip attach-chip-reward">${esc(p.rewardLabel)}</span>` : ""}
                  </div>
                </article>
              `).join("") || `<p class="muted small">Aún no ha compartido publicaciones.</p>`}
            </div>
          `}
        `}
      </div>
    `;
  }

  function resolvePostAuthor(p) {
    const role = p.authorRole || "fan";
    if (role === "organizer") {
      const o = getOrg(p.authorId);
      return {
        role, id: o.id, name: o.name, badge: o.badge, roleLabel: "Organizador", roleCls: "role-pill-org",
        avatarHtml: `<img class="avatar" src="${esc(orgImage(o))}" alt="${esc(o.name)}"/>`,
        clickable: state.sessionRole === "fan" ? `data-open-org="${o.id}"` : ""
      };
    }
    if (role === "artist") {
      const a = getArtist(p.authorId);
      const ini = a.name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
      return {
        role, id: a.id, name: a.name, badge: a.badge || "Gold", roleLabel: "Artista", roleCls: "role-pill-art",
        avatarHtml: a.id === "art-1"
          ? `<img class="avatar" src="./assets/event-music-1.jpg" alt="${esc(a.name)}"/>`
          : `<span class="avatar avatar-initials" style="background:#CBB8FF;color:#17151F">${esc(ini)}</span>`,
        clickable: state.sessionRole === "fan" ? `data-open-art="${a.id}"` : ""
      };
    }
    if (role === "admin") {
      return {
        role, id: "admin", name: "Equipo KROWD", badge: "Platinum", roleLabel: "Oficial", roleCls: "role-pill-adm",
        avatarHtml: `<span class="avatar avatar-initials" style="background:#15131C;color:#CBB8FF">K.</span>`,
        clickable: ""
      };
    }
    const f = getFan(p.authorId || p.fanId);
    return {
      role: "fan", id: f.id, name: f.name, badge: fanTierBadge(f), roleLabel: null, roleCls: "",
      avatarHtml: fanAvatarHtml(f),
      clickable: state.sessionRole === "fan" ? `data-open-fan="${f.id}"` : ""
    };
  }

  function renderCommunityView(viewerRole) {
    const top = [...state.fans].sort((a, b) => b.eventsAttended - a.eventsAttended).slice(0, 6);
    const me = getFan();
    const featuredUsers = ["fan-1", "fan-2", "fan-3", "fan-6", "fan-5"].filter(id => viewerRole !== "fan" || id !== me.id).slice(0, 4).map(id => getFan(id));
    const clapSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4a1.5 1.5 0 0 1 2.12 0l6.36 6.36a4.5 4.5 0 0 1 0 6.36l-1.41 1.41a4.5 4.5 0 0 1-6.36 0L5.35 11.77a1.5 1.5 0 0 1 2.12-2.12L9 11.17"/><path d="M14.5 6.5 17 4M18 10l2.5-1.5"/></svg>`;
    const evSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
    const poapSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`;
    const rewSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>`;

    const ctaByRole = {
      fan: "Nueva publicación",
      organizer: "Publicar novedad / drop",
      artist: "Publicar para fans",
      admin: "Publicar comunicado"
    };
    const subByRole = {
      fan: "Sigue a recintos y artistas, descubre drops exclusivos y conecta con otros fans.",
      organizer: "Anuncia salidas a la venta, novedades del recinto, drops y avisos a tu comunidad.",
      artist: "Comparte ventajas exclusivas, preventas y momentos con tus seguidores.",
      admin: "Publica comunicados oficiales y supervisa la actividad de la comunidad."
    };
    const posts = state.feedPosts;
    const isPolls = ui.commSection === "polls";
    const pollsCount = (state.polls || []).length;

    return `
      <div class="comm-ig-bar">
        <div class="comm-ig-tabs" role="tablist" aria-label="Secciones de comunidad">
          <button class="comm-ig-tab ${!isPolls ? "active" : ""}" data-comm-sec="feed" role="tab" aria-selected="${!isPolls}" type="button">${esc(t("commTabFeed"))}</button>
          <button class="comm-ig-tab ${isPolls ? "active" : ""}" data-comm-sec="polls" role="tab" aria-selected="${isPolls}" type="button">${esc(t("commTabPolls"))} <span class="line-tab-count">${pollsCount}</span></button>
        </div>
        <button class="btn btn-primary btn-sm" id="newPostBtn" type="button">${esc(viewerRole === "fan" ? t("commNewPost") : (ctaByRole[viewerRole] || t("commNewPost")))}</button>
      </div>

      <div class="comm-swipe-shell" id="commSwipeShell">
        <div class="comm-swipe-track ${isPolls ? "show-polls" : ""}" id="commSwipeTrack">
          <div class="comm-swipe-pane">
            <div class="comm-ig-feed">
              ${posts.map(p => {
                const au = resolvePostAuthor(p);
                const authorHeader = au.clickable
                  ? `<button class="user-link-btn" ${au.clickable} type="button">${au.avatarHtml}<div><div class="small name-with-badge"><strong>${esc(au.name)}</strong> ${tierBadgeHtml(au.badge, { size: "sm" })}${au.roleLabel ? `<span class="tag ${au.roleCls}">${esc(au.roleLabel)}</span>` : ""}</div><div class="xs muted">${esc(p.venue || "KROWD")} · ${esc(p.date)}</div></div></button>`
                  : `<div class="row" style="gap:10px;flex-wrap:nowrap">${au.avatarHtml}<div><div class="small name-with-badge"><strong>${esc(au.name)}</strong> ${tierBadgeHtml(au.badge, { size: "sm" })}${au.roleLabel ? `<span class="tag ${au.roleCls}">${esc(au.roleLabel)}</span>` : ""}</div><div class="xs muted">${esc(p.venue || "KROWD")} · ${esc(p.date)}</div></div></div>`;
                return `
                  <article class="feed-card">
                    <div class="row-between">
                      ${authorHeader}
                      <div class="row" style="gap:8px">
                        ${p.postType ? `<span class="xs mono muted">${esc(p.postType)}</span>` : ""}
                        ${viewerRole === "admin" ? `<button class="btn btn-danger btn-sm" data-del-post="${p.id}" type="button">Eliminar</button>` : ""}
                      </div>
                    </div>
                    ${p.photo ? `<div class="feed-photo"><img src="${esc(p.photo)}" alt="Foto compartida por ${esc(au.name)}" loading="lazy" decoding="async"/></div>` : ""}
                    <p>${esc(p.text)}</p>
                    <div class="feed-attachments">
                      ${p.eventId ? (viewerRole === "fan"
                        ? `<button class="attach-chip" data-feed-ev="${esc(p.eventId)}" type="button">${evSvg}<span>${esc(p.eventTitle)}</span></button>`
                        : `<span class="attach-chip">${evSvg}<span>${esc(p.eventTitle)}</span></span>`
                      ) : (p.eventTitle ? `<span class="attach-chip">${evSvg}<span>${esc(p.eventTitle)}</span></span>` : "")}
                      ${p.poapLabel ? `<span class="attach-chip attach-chip-poap">${poapSvg}<span>${esc(p.poapLabel)}</span></span>` : ""}
                      ${p.rewardLabel ? `<span class="attach-chip attach-chip-reward">${rewSvg}<span>${esc(p.rewardLabel)}</span></span>` : ""}
                    </div>
                    <div class="feed-actions">
                      <button class="btn btn-sm ${p.kudosByMe ? "btn-primary" : ""}" data-kudos="${p.id}" type="button">${clapSvg}<span>Cheers · ${p.kudos}</span></button>
                      <span class="xs muted">${p.comments.length} ${p.comments.length === 1 ? "comentario" : "comentarios"}</span>
                    </div>
                    <div class="feed-comments">
                      ${p.comments.map(c => `<div class="xs"><strong>${esc(c.author)}</strong> <span class="secondary">${esc(c.text)}</span></div>`).join("")}
                      <form class="comment-inline-form" data-comment-form="${p.id}">
                        <input class="input" name="ctext" placeholder="Responder en este hilo..." required/>
                        <button class="btn btn-sm" type="submit">Enviar</button>
                      </form>
                    </div>
                  </article>
                `;
              }).join("") || `<p class="muted small">Aún no hay publicaciones.</p>`}
            </div>
          </div>

          <div class="comm-swipe-pane">
            <div class="comm-polls-grid">
              <div class="surface stack-sm">
                <h3>Encuestas y feedback activo</h3>
                <p class="xs muted">Tu voto influye en setlists, horarios y ventajas de tus salas y artistas.</p>
                <div class="stack" style="gap:16px;margin-top:6px">
                  ${(state.polls || []).map(pl => {
                    const total = Math.max(1, pl.options.reduce((a, b) => a + b.votes, 0));
                    return `
                      <div class="stack-sm" style="gap:6px">
                        <div class="row-between"><span class="xs" style="font-weight:700">${esc(pl.ownerName)}</span><span class="tag">${esc(pl.minTier)}+</span></div>
                        <div class="small" style="font-weight:600">${esc(pl.question)}</div>
                        ${pl.options.map(opt => {
                          const pct = Math.round((opt.votes / total) * 100);
                          const isV = pl.votedOptionId === opt.id;
                          return `
                            <button class="poll-opt-btn ${isV ? "voted" : ""}" data-vote-poll="${pl.id}" data-vote-opt="${opt.id}" type="button">
                              <span class="poll-opt-bar" style="width:${pl.votedOptionId ? pct : 0}%"></span>
                              <span class="poll-opt-content"><span>${isV ? "✓ " : ""}${esc(opt.label)}</span><span class="mono xs muted">${pl.votedOptionId ? `${pct}%` : ""}</span></span>
                            </button>
                          `;
                        }).join("")}
                        <div class="xs muted">${esc(pl.endsIn)} · ${total} votos</div>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>

              <div class="stack">
                <div class="surface stack-sm">
                  <h3>Clubes activos</h3>
                  <div class="list-clean">
                    ${state.communities.map(c => `<div class="list-row small"><button class="user-link-btn" data-open-club="${c.id}" type="button"><span><strong>${esc(c.ownerName)}</strong><div class="xs muted">Acceso ${esc(c.minTier)}+</div></span></button><span class="mono muted">${c.members}</span></div>`).join("")}
                  </div>
                </div>
                <div class="surface stack-sm">
                  <h3>Ranking 90 días</h3>
                  <div class="list-clean">
                    ${top.map((tf, i) => `<div class="list-row small">${viewerRole === "fan"
                      ? `<button class="user-link-btn" data-open-fan="${tf.id}" type="button"><span class="mono muted">#${i + 1}</span> <strong>${esc(tf.name)}</strong> ${tierBadgeHtml(fanTierBadge(tf), { size: "sm" })}</button>`
                      : `<span class="name-with-badge"><span class="mono muted">#${i + 1}</span> <strong>${esc(tf.name)}</strong> ${tierBadgeHtml(fanTierBadge(tf), { size: "sm" })}</span>`
                    }<span class="mono muted">${tf.eventsAttended} ev.</span></div>`).join("")}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFanCommunity() {
    return renderCommunityView("fan");
  }

  function openNewPostModal() {
    const role = state.sessionRole || "fan";
    const f = getFan(), org = getOrg(), art = getArtist();
    if (role === "staff") { toast("El perfil de puerta no puede publicar en la comunidad."); return; }
    if (role === "fan" && f && f.globalBanned) { toast("Tu cuenta está restringida y no puede publicar."); return; }
    const presets = [
      { id: "none", label: "Sin foto", src: "" },
      { id: "p1", label: "Concierto", src: "./assets/crowd-community.jpg" },
      { id: "p2", label: "Escenario", src: "./assets/event-music-1.jpg" },
      { id: "p3", label: "Pabellón", src: "./assets/event-sport.jpg" }
    ];
    let selectedPhoto = presets[1].src;

    const modalTitle = role === "organizer" ? `Publicar como ${org.name}`
      : role === "artist" ? `Publicar como ${art.name}`
      : role === "admin" ? "Publicar comunicado oficial KROWD"
      : "Nueva publicación";

    const placeholder = role === "organizer"
      ? "Anuncia una nueva salida a la venta, últimas entradas, horario de puertas o un drop para tu comunidad..."
      : role === "artist"
      ? "Comparte una preventa privada, prueba de sonido, merchandising o novedad de gira con tus fans..."
      : role === "admin"
      ? "Comunica nuevas salas verificadas, mejoras de la plataforma o avisos oficiales..."
      : "Cuenta cómo fue el directo, tu asiento o la recompensa que has desbloqueado...";

    const typeOptions = role === "organizer"
      ? ["Salida a la venta", "Novedad de evento", "Drop / Recompensa", "Aviso de recinto"]
      : role === "artist"
      ? ["Ventaja exclusiva", "Preventa Elite", "Prueba de sonido", "Novedad de gira"]
      : role === "admin"
      ? ["Comunicado oficial", "Nueva sala verificada", "Novedad KROWD"]
      : ["Asistencia", "Recomendación", "Recompensa"];

    const eventsList = role === "organizer"
      ? state.events.filter(e => e.orgId === org.id && e.status !== "draft")
      : state.events.filter(e => e.status !== "draft");

    const actorName = role === "organizer" ? org.name : (role === "artist" ? art.name : (role === "admin" ? "Equipo KROWD" : f.name));

    openModal(`
      <form class="stack" id="richPostForm">
        <div class="row-between">
          <h2>${esc(modalTitle)}</h2>
          <button class="btn btn-ghost btn-sm" id="closePostM" type="button">Cerrar</button>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="npType">Tipo de publicación</label>
            <select class="select" id="npType">
              ${typeOptions.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="npEv">Vincular evento</label>
            <select class="select" id="npEv">
              <option value="">Sin evento</option>
              ${eventsList.map(e => `<option value="${e.id}">${esc(e.title)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="field">
          <label for="npText">Mensaje</label>
          <textarea class="textarea" id="npText" required placeholder="${esc(placeholder)}"></textarea>
        </div>
        <div class="grid-2">
          ${role === "fan" ? `
            <div class="field">
              <label for="npPoap">Adjuntar recuerdo (POAP)</label>
              <select class="select" id="npPoap">
                <option value="">Ninguno</option>
                ${f.poaps.map(p => `<option value="Asistencia verificada · ${esc(p.venue)}">${esc(p.eventTitle)}</option>`).join("")}
                ${f.moments.map(m => `<option value="Momento ${esc(m.edition)} · ${esc(m.title)}">Momento: ${esc(m.title)}</option>`).join("")}
              </select>
            </div>
          ` : `
            <div class="field">
              <label for="npPoap">Audiencia / Exclusividad</label>
              <select class="select" id="npPoap">
                <option value="">Abierto a toda la comunidad</option>
                <option value="Solo tier Fan o superior">Solo tier Fan (Silver+)</option>
                <option value="Exclusivo Elite e Insider">Exclusivo Elite e Insider (Gold+)</option>
              </select>
            </div>
          `}
          <div class="field">
            <label for="npRew">${role === "fan" ? "Adjuntar recompensa" : "Adjuntar drop / ventaja"}</label>
            <select class="select" id="npRew">
              <option value="">Ninguna</option>
              ${state.rewards.map(r => `<option value="${role === "fan" ? "Recompensa" : "Drop"} · ${esc(r.title)}">${esc(r.title)} (${esc(r.providerName)})</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="field">
          <label>Foto (elige una o sube desde tu dispositivo)</label>
          <div class="photo-pick-grid" id="photoPickGrid">
            ${presets.map((pr, idx) => pr.src
              ? `<button class="photo-pick-btn ${idx === 1 ? "selected" : ""}" data-pick-photo="${pr.src}" type="button" title="${pr.label}"><img src="${pr.src}" alt="${pr.label}"/></button>`
              : `<button class="photo-pick-btn" data-pick-photo="" type="button" style="color:#F3F1F8;font-size:0.74rem;font-weight:600">Sin foto</button>`
            ).join("")}
          </div>
          <input class="input" id="npFile" type="file" accept="image/*" style="padding-top:7px;margin-top:6px"/>
        </div>
        <div class="row-between">
          <span class="xs muted">Se publicará como <strong>${esc(actorName)}</strong></span>
          <button class="btn btn-primary" type="submit">Publicar</button>
        </div>
      </form>
    `);
    $("closePostM").onclick = closeModal;
    document.querySelectorAll("[data-pick-photo]").forEach(btn => {
      btn.onclick = () => {
        selectedPhoto = btn.dataset.pickPhoto;
        document.querySelectorAll("[data-pick-photo]").forEach(x => x.classList.remove("selected"));
        btn.classList.add("selected");
      };
    });
    if ($("npFile")) {
      $("npFile").onchange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const okTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!okTypes.includes(file.type)) {
          toast("Formato no permitido. Usa JPG, PNG o WebP.");
          e.target.value = "";
          return;
        }
        if (file.size > 2 * 1024 * 1024) {
          toast("La imagen supera los 2 MB. Elige un archivo más ligero.");
          e.target.value = "";
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          selectedPhoto = String(reader.result || "");
          document.querySelectorAll("[data-pick-photo]").forEach(x => x.classList.remove("selected"));
          toast("Foto cargada para la publicación.");
        };
        reader.readAsDataURL(file);
      };
    }
    $("richPostForm").onsubmit = (e) => {
      e.preventDefault();
      const evId = $("npEv").value || null;
      const ev = evId ? getEvent(evId) : null;
      const evOrg = ev ? getOrg(ev.orgId) : null;
      const authorId = role === "organizer" ? org.id : (role === "artist" ? art.id : (role === "admin" ? "admin" : f.id));
      const venueLabel = role === "organizer" ? org.name : (role === "artist" ? `${art.name} · Oficial` : (role === "admin" ? "KROWD · Oficial" : (evOrg ? evOrg.name : f.city)));
      state.feedPosts.unshift({
        id: `p-${Date.now()}`,
        authorRole: role,
        authorId,
        fanId: role === "fan" ? f.id : null,
        postType: $("npType").value || "",
        eventId: evId,
        eventTitle: ev ? ev.title : "",
        venue: venueLabel,
        date: "Ahora mismo",
        text: ($("npText").value || "").trim(),
        photo: selectedPhoto || null,
        poapLabel: $("npPoap").value || null,
        rewardLabel: $("npRew").value || null,
        kudos: 1,
        kudosByMe: true,
        verifiedAttendance: role === "fan" && !!$("npPoap").value,
        comments: []
      });
      save();
      closeModal();
      toast(`Publicación compartida como ${actorName}.`);
      render();
    };
  }

  function openPackOpeningModal(pack) {
    if (state.sessionRole !== "fan") {
      toast("Inicia sesión como fan para abrir tus sobres KROWD.");
      return;
    }
    const p = pack || {
      id: `pack-${Date.now()}`,
      title: "Mushka · Noche de Sala",
      artist: "Mushka",
      venue: "Sala Apolo 1",
      edition: "#14 / 50",
      kwd: 100,
      kind: "Recuerdo verificado",
      img: "./assets/event-music-1.jpg"
    };
    const fan = getFan();
    let rafId = null;
    const stopFx = () => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } };

    const startStage = () => {
      stopFx();
      let phase = "sealed"; // sealed | bursting | revealed
      let tearP = 0;
      let dragging = false;
      let dragStartX = 0;
      let rayAlpha = 0;
      let rayAngle = 0;
      const particles = [];
      const motes = Array.from({ length: 28 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        r: 1 + (i % 3) * 0.7,
        vy: -0.0005 - Math.random() * 0.0009,
        a: 0.25 + Math.random() * 0.45,
        c: i % 2 ? "#CBB8FF" : "#B8D4FF"
      }));

      openModal(`
        <div class="k-pack-stage" id="kPackStage">
          <canvas class="k-pack-fx-canvas" id="kPackFxCanvas"></canvas>
          <div class="k-pack-topbar">
            <span class="k-pack-pill-kwd"><span class="k-pack-pill-dot"></span><span id="kPackKwdTxt">${fan.kwdBalance} Krowdies</span></span>
            <div class="row" style="gap:6px">
              <button class="btn btn-ghost btn-sm" id="replayPackM" type="button" style="color:#C4BFD4;display:none">Repetir</button>
              <button class="btn btn-ghost btn-sm" id="closePackM" type="button" style="color:#F3F1F8">Cerrar</button>
            </div>
          </div>

          <div class="k-pack-center" id="kPackCenter">
            <div class="k-pouch-scene" id="kPouchScene">
              <div class="k-pouch-body" id="kPouchBody">
                <img class="k-pouch-img" src="./assets/krowd-foil-pack.jpg" alt="Sobre coleccionable KROWD" draggable="false"/>
              </div>
              <div class="k-pouch-cavity" id="kPouchCavity" aria-hidden="true"></div>
              <div class="k-pouch-top" id="kPouchTop">
                <img class="k-pouch-img" src="./assets/krowd-foil-pack.jpg" alt="" aria-hidden="true" draggable="false"/>
              </div>
              <div class="k-tear-hotspot" id="kTearHotspot" role="button" tabindex="0" aria-label="Desliza o pulsa para rasgar el sobre">
                <div class="k-tear-guide">
                  <div class="k-tear-knob" id="kTearKnob">→</div>
                </div>
              </div>
            </div>
          </div>

          <div class="k-pack-hint" id="kPackHint">Desliza para rasgar el sobre</div>
          <div class="k-pack-actions" id="kPackActions" style="display:none">
            <button class="k-pack-btn-dark" id="packClaimBtn" type="button">Guardar en perfil</button>
            <button class="k-pack-btn-bright" id="packShareBtn" type="button">Compartir en comunidad</button>
          </div>
        </div>
      `);

      const closeClean = () => { stopFx(); closeModal(); };
      $("closePackM").onclick = closeClean;
      $("replayPackM").onclick = startStage;

      const stage = $("kPackStage");
      const canvas = $("kPackFxCanvas");
      const ctx = canvas ? canvas.getContext("2d") : null;
      let cw = 420, ch = 540;
      const resizeCanvas = () => {
        if (!canvas || !stage) return;
        const r = stage.getBoundingClientRect();
        cw = Math.max(300, r.width);
        ch = Math.max(460, r.height);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resizeCanvas();

      const spawnTearSparks = (normX) => {
        const sx = cw * (0.28 + normX * 0.44);
        const sy = ch * 0.31;
        const palette = ["#FFFFFF", "#CBB8FF", "#B8D4FF", "#5A3FC0"];
        for (let i = 0; i < 4; i++) {
          const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
          const spd = 1.6 + Math.random() * 3.4;
          particles.push({
            x: sx, y: sy,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.8,
            size: 2.5 + Math.random() * 3.5,
            rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.25,
            life: 1, decay: 0.032 + Math.random() * 0.025,
            color: palette[Math.floor(Math.random() * palette.length)],
            shape: "spark"
          });
        }
      };

      const spawnBurst = () => {
        const cx = cw * 0.5, cy = ch * 0.42;
        const palette = ["#CBB8FF", "#5A3FC0", "#B8D4FF", "#2F5FB3", "#FFFFFF"];
        for (let i = 0; i < 88; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 2.4 + Math.random() * 8.6;
          particles.push({
            x: cx + (Math.random() - 0.5) * 32,
            y: cy + (Math.random() - 0.5) * 20,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 1.4,
            size: i % 3 === 0 ? (6 + Math.random() * 6) : (3 + Math.random() * 4),
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.22,
            life: 1,
            decay: 0.011 + Math.random() * 0.014,
            color: palette[i % palette.length],
            shape: i % 4 === 0 ? "star" : "cube"
          });
        }
      };

      const drawStar = (x, y, r, rot, color, alpha) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          ctx.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45);
          ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.36, Math.sin(a + Math.PI / 4) * r * 0.36);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      const tickFx = () => {
        if (!ctx || !$("kPackFxCanvas")) { stopFx(); return; }
        ctx.clearRect(0, 0, cw, ch);

        // Floor perspective rings (sealed phase)
        if (phase === "sealed") {
          ctx.save();
          ctx.strokeStyle = "rgba(203, 184, 255, 0.2)";
          ctx.lineWidth = 1;
          for (let i = 0; i < 3; i++) {
            ctx.globalAlpha = 0.28 - i * 0.08;
            ctx.beginPath();
            ctx.ellipse(cw * 0.5, ch * 0.72, 108 + i * 38, 22 + i * 9, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Volumetric rotating Lilac & Sky god-rays during burst & reveal
        if (phase === "bursting" || phase === "revealed") {
          rayAlpha = Math.min(phase === "bursting" ? 0.55 : 0.32, rayAlpha + 0.035);
          rayAngle += 0.0045;
          ctx.save();
          ctx.translate(cw * 0.5, ch * 0.46);
          ctx.rotate(rayAngle);
          for (let i = 0; i < 12; i++) {
            ctx.rotate((Math.PI * 2) / 12);
            const g = ctx.createLinearGradient(0, 0, 0, -cw * 0.72);
            g.addColorStop(0, i % 2 ? `rgba(203, 184, 255, ${rayAlpha})` : `rgba(184, 212, 255, ${rayAlpha * 0.85})`);
            g.addColorStop(1, "rgba(8, 8, 14, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-22, -cw * 0.72);
            ctx.lineTo(22, -cw * 0.72);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        // Ambient floating stardust motes
        motes.forEach(m => {
          m.y += m.vy;
          if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
          ctx.save();
          ctx.globalAlpha = m.a;
          ctx.fillStyle = m.c;
          ctx.beginPath();
          ctx.arc(m.x * cw, m.y * ch, m.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Physics burst particles (3D tumbling cubes + stars)
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.vx *= 0.975;
          pt.vy = pt.vy * 0.975 + 0.08;
          pt.rot += pt.vr;
          pt.life -= pt.decay;
          if (pt.life <= 0) { particles.splice(i, 1); continue; }
          if (pt.shape === "star") {
            drawStar(pt.x, pt.y, pt.size, pt.rot, pt.color, pt.life);
          } else {
            ctx.save();
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.rot);
            ctx.globalAlpha = pt.life;
            ctx.fillStyle = pt.color;
            ctx.fillRect(-pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size * 0.72);
            ctx.restore();
          }
        }

        rafId = requestAnimationFrame(tickFx);
      };
      rafId = requestAnimationFrame(tickFx);

      const pouchScene = $("kPouchScene");
      const pouchTop = $("kPouchTop");
      const pouchCavity = $("kPouchCavity");
      const tearHotspot = $("kTearHotspot");
      const tearKnob = $("kTearKnob");

      const applyTearProgress = (pVal) => {
        tearP = Math.max(0, Math.min(1, pVal));
        if (pouchTop) {
          pouchTop.style.transition = dragging ? "none" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)";
          pouchTop.style.transform = `translate(${(tearP * 14).toFixed(1)}px, ${(-tearP * 22).toFixed(1)}px) rotate(${(tearP * 26).toFixed(1)}deg) skewX(${(-tearP * 8).toFixed(1)}deg)`;
        }
        if (pouchCavity) {
          pouchCavity.style.opacity = String(Math.min(1, tearP * 1.4));
          pouchCavity.style.transform = `scaleX(${(0.15 + tearP * 0.95).toFixed(2)})`;
        }
        if (tearKnob) {
          tearKnob.style.left = `${(tearP * 100).toFixed(1)}%`;
        }
      };

      const completeTear = () => {
        if (phase !== "sealed") return;
        phase = "bursting";
        dragging = false;
        if (tearHotspot) tearHotspot.style.display = "none";
        if (pouchTop) pouchTop.classList.add("is-torn-away");
        if (pouchCavity) { pouchCavity.style.opacity = "1"; pouchCavity.style.transform = "scaleX(1.1)"; }
        if ($("kPackHint")) $("kPackHint").textContent = "Abriendo recuerdo...";
        spawnBurst();

        setTimeout(() => {
          if (pouchScene) {
            pouchScene.classList.add("is-dropping");
            setTimeout(() => { if (pouchScene.parentNode) pouchScene.remove(); }, 560);
          }
          const center = $("kPackCenter");
          if (center) {
            const cardWrap = document.createElement("div");
            cardWrap.className = "k-holo-card";
            cardWrap.id = "holoRevealCard";
            cardWrap.innerHTML = `
              <div class="k-holo-foil" aria-hidden="true"></div>
              <img class="k-holo-img" src="${esc(p.img)}" alt="${esc(p.title)}"/>
              <div class="k-holo-body">
                <div class="row-between">
                  <span class="mono" style="font-size:0.68rem;color:#CBB8FF">${esc(p.kind)}</span>
                  <span class="mono" style="font-size:0.68rem;color:#B8D4FF;font-weight:700">${esc(p.edition)}</span>
                </div>
                <div style="font-family:var(--font-display);font-size:1.14rem;font-weight:800;color:#FFFFFF;line-height:1.2">${esc(p.title)}</div>
                <div class="xs" style="color:#C4BFD4">${esc(p.artist)} · ${esc(p.venue)}</div>
              </div>
            `;
            center.appendChild(cardWrap);
            setTimeout(() => {
              phase = "revealed";
              cardWrap.classList.add("is-settled");
              if ($("kPackKwdTxt")) $("kPackKwdTxt").textContent = `${fan.kwdBalance + p.kwd} Krowdies (+${p.kwd})`;
              if ($("kPackHint")) $("kPackHint").style.display = "none";
              if ($("kPackActions")) $("kPackActions").style.display = "flex";
              if ($("replayPackM")) $("replayPackM").style.display = "inline-flex";
              cardWrap.addEventListener("pointermove", (e) => {
                if (e.pointerType === "touch") return;
                const r = cardWrap.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width;
                const py = (e.clientY - r.top) / r.height;
                cardWrap.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
                cardWrap.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
                cardWrap.style.setProperty("--rx", `${((0.5 - py) * 16).toFixed(2)}deg`);
                cardWrap.style.setProperty("--ry", `${((px - 0.5) * 18).toFixed(2)}deg`);
              });
              cardWrap.addEventListener("pointerleave", () => {
                cardWrap.style.setProperty("--rx", "0deg");
                cardWrap.style.setProperty("--ry", "-4deg");
              });
            }, 720);
          }
        }, 180);
      };

      // Live 3D tilt when hovering sealed pouch
      if (pouchScene) {
        pouchScene.addEventListener("pointermove", (e) => {
          if (phase !== "sealed" || dragging || e.pointerType === "touch") return;
          const r = pouchScene.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          pouchScene.style.setProperty("--rx", `${((0.5 - py) * 10).toFixed(2)}deg`);
          pouchScene.style.setProperty("--ry", `${((px - 0.5) * 12).toFixed(2)}deg`);
        });
        pouchScene.addEventListener("pointerleave", () => {
          if (!dragging) {
            pouchScene.style.setProperty("--rx", "0deg");
            pouchScene.style.setProperty("--ry", "0deg");
          }
        });
      }

      // Physical drag-to-rip across the top seam (plus single-click fallback)
      if (tearHotspot) {
        let moved = false;
        tearHotspot.addEventListener("pointerdown", (e) => {
          if (phase !== "sealed") return;
          dragging = true;
          moved = false;
          dragStartX = e.clientX;
          tearHotspot.setPointerCapture(e.pointerId);
        });
        tearHotspot.addEventListener("pointermove", (e) => {
          if (!dragging || phase !== "sealed") return;
          const dx = e.clientX - dragStartX;
          if (Math.abs(dx) > 6) moved = true;
          const w = Math.max(120, tearHotspot.getBoundingClientRect().width);
          const nextP = Math.max(0, Math.min(1, dx / (w * 0.78)));
          applyTearProgress(nextP);
          if (nextP > 0.08) spawnTearSparks(nextP);
          if (nextP >= 0.76) completeTear();
        });
        const finishDrag = () => {
          if (!dragging || phase !== "sealed") return;
          dragging = false;
          if (!moved) {
            // Smooth animated rip on direct tap/click
            let prog = 0;
            const autoRip = () => {
              prog += 0.09;
              applyTearProgress(Math.min(1, prog));
              spawnTearSparks(Math.min(1, prog));
              if (prog < 0.85) requestAnimationFrame(autoRip);
              else completeTear();
            };
            requestAnimationFrame(autoRip);
          } else if (tearP >= 0.62) {
            completeTear();
          } else {
            applyTearProgress(0);
          }
        };
        tearHotspot.addEventListener("pointerup", finishDrag);
        tearHotspot.addEventListener("pointercancel", finishDrag);
        tearHotspot.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); completeTear(); }
        });
      }

      const claimPack = () => {
        fan.kwdBalance += p.kwd;
        if (!fan.moments.some(m => m.id === p.id)) {
          fan.moments.unshift({ id: p.id, title: p.title, artist: p.artist, edition: p.edition, floorEur: 38 });
        }
        ui.unopenedPacks = (ui.unopenedPacks || []).filter(x => x.id !== p.id);
        ui.profTab = "memories";
        save();
      };
      $("packClaimBtn").onclick = () => {
        claimPack();
        closeClean();
        toast(`«${p.title}» guardado en tu perfil (+${p.kwd} Krowdies).`);
        render();
      };
      $("packShareBtn").onclick = () => {
        claimPack();
        closeClean();
        openNewPostModal();
      };
    };

    startStage();
  }

  function renderFanProfile() {
    const f = getFan();
    const tInfo = getFanTierInfo(f);
    const soc = fanSocialCounts(f);
    const demoFans = ["fan-1", "fan-2", "fan-3", "fan-6", "fan-5"].map(id => getFan(id));
    const gearSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
    const kindBadgeCls = (k) => {
      if (k === "Experiencia") return "ev-rich-pill-ok";
      if (k === "Descuento") return "ev-rich-pill-warn";
      return "";
    };
    return `
      <div class="stack">
        <div>
          <div class="profile-cover">
            <img src="${esc(f.cover || "./assets/crowd-community.jpg")}" alt="Portada de comunidad KROWD"/>
          </div>
          ${fanSquircleHtml(f)}
        </div>
        <div class="prof-top-split">
          <div class="stack" style="gap:16px">
            <div>
              <h1 class="name-with-badge" id="profNameHeading">${esc(f.name)} ${tierBadgeHtml(tInfo.badge, { size: "lg" })}</h1>
              <div class="small muted" id="profTierSub">${esc(f.handle)} · ${esc(f.city)} · Nivel ${esc(tInfo.name)} (${esc(tInfo.badge)})</div>
              <div class="prof-social-meta">
                <span><strong>${soc.followers}</strong> seguidores</span>
                <span><strong>${soc.following}</strong> seguidos</span>
                <span><strong>${f.eventsAttended}</strong> asistencias</span>
              </div>
            </div>
            <p class="secondary" style="max-width:56ch">${esc(f.bio || "")}</p>
            ${(f.tags && f.tags.length) ? `<div class="row" style="gap:8px">${f.tags.map((tg, idx) => `<span class="tag ${idx % 2 === 1 ? "tag-sky" : ""}">${esc(tg)}</span>`).join("")}</div>` : ""}
            <div class="row" style="gap:10px;padding-top:4px">
              <button class="btn btn-sm" id="openSettingsBtn" type="button" aria-label="Configuración">${gearSvg}<span>Configuración</span></button>
            </div>
          </div>

          ${(() => {
            const tierSub = {
              Explorer: "Historial verificado y recompensas básicas",
              Fan: "Listas prioritarias y descuentos en abonos",
              Elite: "Preventas 24 h antes y votaciones de comunidad",
              Insider: "Pruebas de sonido, Meet & Greet y drops privados"
            };
            const maxTierPts = FAN_TIERS[FAN_TIERS.length - 1].minLocked;
            const overallPct = Math.min(100, Math.round((f.kwdLocked / maxTierPts) * 1000) / 10);
            return `
              <aside class="tier-v-card" aria-label="Escalera de nivel">
                <div>
                  <div class="row-between">
                    <h3 style="font-size:1.05rem;font-weight:800">Sube de nivel</h3>
                    <span class="xs mono muted" id="tierBalLabel">${f.kwdBalance} pts disp.</span>
                  </div>
                  <p class="xs muted" style="margin-top:3px">Bloquea puntos sin gastarlos para desbloquear ventajas.</p>
                </div>

                <div class="stack-sm" style="gap:6px">
                  <div class="tier-v-prog-row">
                    <div class="tier-v-bar-track"><div class="tier-v-bar-fill" id="tierBarFill" style="width:${overallPct}%"></div></div>
                    <span class="xs mono" id="tierPtsLabel" style="font-weight:600;white-space:nowrap">${f.kwdLocked} / ${maxTierPts} pts</span>
                  </div>
                  <div class="xs muted" id="tierNextHint">${tInfo.next ? `${tInfo.needed} pts más desbloquean: ${esc(tInfo.next.name)} (${esc(tInfo.next.badge)}).` : "Nivel máximo Insider alcanzado."}</div>
                </div>

                <div class="tier-v-list">
                  ${FAN_TIERS.map((t, idx) => {
                    const reached = f.kwdLocked >= t.minLocked;
                    const isNext = tInfo.next && tInfo.next.name === t.name;
                    return `
                      <div class="tier-v-rung ${reached ? "reached" : ""} ${isNext ? "next-up" : ""}" data-tier-idx="${idx}">
                        <div class="tier-v-rail" aria-hidden="true">
                          <span class="tier-v-node">${reached ? "✓" : idx + 1}</span>
                          <span class="tier-v-line"></span>
                        </div>
                        <div class="tier-v-text">
                          <div class="row-between" style="gap:8px">
                            <span class="name-with-badge small" style="font-weight:700">${tierBadgeHtml(t.badge, { size: "sm" })}${esc(t.name)}</span>
                            <span class="xs mono muted">${t.minLocked}+ pts</span>
                          </div>
                          <div class="xs muted">${esc(tierSub[t.name] || "")}</div>
                        </div>
                      </div>
                    `;
                  }).join("")}
                </div>

                <div class="tier-v-foot">
                  <button class="btn btn-sm" id="unlockKwd" ${f.kwdLocked < 100 ? "disabled" : ""} type="button">Desbloquear -100</button>
                  <button class="btn btn-primary btn-sm" id="lockKwd" ${f.kwdBalance < 100 ? "disabled" : ""} type="button">Bloquear +100</button>
                </div>
              </aside>
            `;
          })()}
        </div>
        ${(() => {
          const ref = state.referrals || { code: "MARC-KWD-2026", invited: [] };
          return `
            <div class="surface stack-sm">
              <div class="row-between">
                <div>
                  <h3>Invita a amigos y gana Krowdies</h3>
                  <p class="xs muted" style="margin-top:2px">+30 pts al registrarse, +50 pts en su primera compra y +70 pts al asistir.</p>
                </div>
                <span class="tag tag-accent">${ref.invited.length} invitados</span>
              </div>
              <div class="grid-2" style="align-items:center;margin-top:6px">
                <div class="ref-code-box">
                  <span class="mono small" style="font-weight:700">${esc(ref.code)}</span>
                  <button class="btn btn-primary btn-sm" id="copyRefCode" type="button">Copiar enlace</button>
                </div>
                <div class="list-clean">
                  ${ref.invited.map(inv => `<div class="list-row small"><strong>${esc(inv.name)}</strong><span class="xs muted">${esc(inv.status)}</span></div>`).join("")}
                </div>
              </div>
            </div>
          `;
        })()}
        ${(ui.unopenedPacks || []).length > 0 ? `
          <div class="k-pack-banner">
            <div class="row" style="gap:14px;flex-wrap:nowrap">
              <div class="k-pack-mini" aria-hidden="true">K.</div>
              <div>
                <div style="font-family:var(--font-display);font-weight:800;font-size:1.05rem">
                  Tienes ${ui.unopenedPacks.length} ${ui.unopenedPacks.length === 1 ? "sobre KROWD" : "sobres KROWD"} sin abrir
                </div>
                <div class="xs" style="color:#C4BFD4;margin-top:2px">
                  Siguiente: ${esc(ui.unopenedPacks[0].title)} (${esc(ui.unopenedPacks[0].edition)} · +${ui.unopenedPacks[0].kwd} Krowdies)
                </div>
              </div>
            </div>
            <button class="btn btn-primary btn-sm" id="openPackModalBtn" type="button">Abrir sobre</button>
          </div>
        ` : ""}

        <div class="line-tabs" role="tablist">
          <button class="line-tab ${ui.profTab !== "memories" ? "active" : ""}" data-prof-tab="rewards" type="button">Recompensas <span class="line-tab-count">${state.rewards.length}</span></button>
          <button class="line-tab ${ui.profTab === "memories" ? "active" : ""}" data-prof-tab="memories" type="button">Recuerdos y Momentos <span class="line-tab-count">${f.poaps.length + f.moments.length}</span></button>
        </div>
        ${ui.profTab === "memories" ? renderMemoriesGallery(f) : `
          <div class="reward-grid sub-stage">
            ${state.rewards.map(r => `
              <article class="reward-card">
                <div class="reward-card-media">
                  <img src="${esc(r.img || "./assets/venue-apolo.jpg")}" alt="${esc(r.title)}" loading="lazy"/>
                  <div class="ev-rich-media-top">
                    <span class="ev-rich-pill ${kindBadgeCls(r.kind)}"><span class="ev-pill-dot"></span>${esc(r.kind || "Recompensa")}</span>
                    <span class="ev-rich-pill mono">Quedan ${r.stock}</span>
                  </div>
                </div>
                <div class="reward-card-body">
                  <div class="stack-sm" style="gap:6px">
                    <div class="row-between">
                      <span class="xs muted" style="font-weight:600">${esc(r.providerName)}</span>
                      <span class="tag">${esc(r.minTier || "Explorer")}+</span>
                    </div>
                    <h3 style="font-size:1.02rem;font-weight:800">${esc(r.title)}</h3>
                    <p class="xs secondary">${esc(r.desc || "Ventaja exclusiva para miembros verificados de KROWD.")}</p>
                  </div>
                  <div class="reward-card-foot">
                    <div>
                      <div class="xs muted">Coste</div>
                      <div class="mono small" style="font-weight:700">${r.costKwd} Krowdies</div>
                    </div>
                    <button class="btn ${f.kwdBalance >= r.costKwd ? "btn-primary" : ""} btn-sm" data-redeem="${r.id}" ${f.kwdBalance < r.costKwd || r.stock <= 0 ? "disabled" : ""} type="button">Canjear</button>
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
        `}
      </div>
    `;
  }

  function renderFanSettings() {
    const f = getFan();
    const prefs = f.prefs || {
      showInRankings: true,
      allowOrgPresales: true,
      notifWaitlist: true,
      notifDrops: true,
      notifCommunity: true,
      lang: "es",
      phone: "+34 612 345 678",
      cardLast4: "4242",
      ibanMask: "ES91 **** **** 8841"
    };
    const toggleHtml = (key, checked, label) => `
      <label class="toggle-switch" aria-label="${esc(label)}">
        <input type="checkbox" data-pref-toggle="${key}" ${checked ? "checked" : ""}/>
        <span class="toggle-slider"></span>
      </label>
    `;
    return `
      <div class="settings-wrap">
        <div class="row-between">
          <div class="stack-sm">
            <div><button class="btn btn-ghost btn-sm" id="backFromSettings" type="button" style="padding-left:0">← Volver al perfil</button></div>
            <h1>Configuración</h1>
            <p class="small secondary">Gestiona tus datos personales, privacidad, apariencia, pagos y seguridad de cuenta.</p>
          </div>
        </div>

        <form class="surface stack" id="settingsProfileForm">
          <h3>Datos personales y perfil</h3>
          <div class="grid-2">
            ${floatInputHtml({ id: "setName", label: "Nombre completo", value: f.name, required: true })}
            ${floatInputHtml({ id: "setHandle", label: "Usuario", value: f.handle, mono: true, required: true })}
          </div>
          <div class="grid-2">
            ${floatInputHtml({ id: "setEmail", label: "Correo electrónico", value: f.email, type: "email", required: true })}
            ${floatInputHtml({ id: "setPhone", label: "Teléfono", value: prefs.phone, mono: true })}
          </div>
          ${floatInputHtml({ id: "setCity", label: "Ciudad", value: f.city })}
          <div class="field"><label for="setBio">Biografía</label><textarea class="textarea" id="setBio">${esc(f.bio || "")}</textarea></div>
          <div class="row-between">
            <span class="xs muted">Los cambios se reflejan al instante en tu perfil y comunidad.</span>
            <button class="btn btn-primary btn-sm" type="submit">Guardar cambios</button>
          </div>
        </form>

        <div class="surface stack">
          <h3>Privacidad y visibilidad</h3>
          <div class="list-clean">
            <div class="list-row">
              <div style="flex:1;min-width:200px">
                <div class="small" style="font-weight:600">Nivel de privacidad del perfil ${tipHtml("Privacidad del perfil", "En modo Solo seguidores o Privado ocultamos tus publicaciones, recuerdos y entradas en reventa al resto de usuarios.", "left")}</div>
                <div class="xs muted">Define quién puede ver tus publicaciones, entradas en venta y recuerdos.</div>
              </div>
              <select class="select" id="setPrivacy" style="width:190px;height:36px;font-size:0.86rem">
                <option value="public" ${f.privacy === "public" ? "selected" : ""}>Público (todos)</option>
                <option value="followers" ${f.privacy === "followers" ? "selected" : ""}>Solo seguidores</option>
                <option value="private" ${f.privacy === "private" ? "selected" : ""}>Privado (solo yo)</option>
              </select>
            </div>
            <div class="list-row">
              <div><div class="small" style="font-weight:600">Aparecer en el ranking de 90 días ${tipHtml("Ranking verificado", "Solo cuentan asistencias validadas en puerta. Desactivarlo te saca de las tablas públicas sin perder tus puntos.", "left")}</div><div class="xs muted">Muestra tus asistencias verificadas en las listas de la comunidad.</div></div>
              ${toggleHtml("showInRankings", prefs.showInRankings, "Aparecer en el ranking")}
            </div>
            <div class="list-row">
              <div><div class="small" style="font-weight:600">Preventas de recintos y artistas seguidos ${tipHtml("Acceso prioritario", "Comparte únicamente tu nivel (Explorer, Fan, Elite o Insider) con los organizadores que sigues, nunca tu correo.", "left")}</div><div class="xs muted">Comparte tu nivel de fidelidad para recibir accesos prioritarios.</div></div>
              ${toggleHtml("allowOrgPresales", prefs.allowOrgPresales, "Preventas de recintos seguidos")}
            </div>
          </div>
        </div>

        <div class="surface stack">
          <h3>Apariencia e idioma</h3>
          <div class="list-clean">
            <div class="list-row">
              <div><div class="small" style="font-weight:600">Tema de la aplicación</div><div class="xs muted">Alterna entre modo claro (Cloud) y oscuro (Night).</div></div>
              <div class="seg-tabs" role="tablist" aria-label="Tema de la aplicación">
                <button class="seg-btn ${currentTheme === "light" ? "active" : ""}" data-set-theme="light" type="button">Claro</button>
                <button class="seg-btn ${currentTheme === "dark" ? "active" : ""}" data-set-theme="dark" type="button">Oscuro</button>
              </div>
            </div>
            <div class="list-row">
              <div><div class="small" style="font-weight:600">Idioma</div><div class="xs muted">Idioma de la interfaz y comunicaciones.</div></div>
              <select class="select" id="setLang" style="width:160px;height:36px;font-size:0.86rem">
                <option value="es" ${prefs.lang === "es" ? "selected" : ""}>Español</option>
                <option value="ca" ${prefs.lang === "ca" ? "selected" : ""}>Català</option>
                <option value="en" ${prefs.lang === "en" ? "selected" : ""}>English</option>
              </select>
            </div>
          </div>
        </div>

        <div class="surface stack">
          <h3>Información de pago y cobro</h3>
          <div class="list-clean">
            <div class="list-row">
              <div>
                <div class="small" style="font-weight:600">Tarjeta para compras</div>
                <div class="xs mono muted">Visa ···· ${esc(prefs.cardLast4)} · Predeterminada</div>
              </div>
              <button class="btn btn-sm" id="editCardBtn" type="button">Actualizar tarjeta</button>
            </div>
            <div class="list-row">
              <div>
                <div class="small" style="font-weight:600">Cuenta bancaria para cobros de reventa ${tipHtml("Cobros y verificación", "Necesaria para recibir ingresos cuando revendes una entrada o cedes tu abono en SeatShare. Requiere KYC completo.", "left")}</div>
                <div class="xs mono muted">${esc(prefs.ibanMask)} · Verificada</div>
              </div>
              <button class="btn btn-sm" id="editIbanBtn" type="button">Cambiar IBAN</button>
            </div>
          </div>
        </div>

        <div class="surface stack">
          <h3>Notificaciones</h3>
          <div class="list-clean">
            <div class="list-row">
              <div><div class="small" style="font-weight:600">Lista de espera oficial</div><div class="xs muted">Avísame al instante cuando se libere una entrada agotada.</div></div>
              ${toggleHtml("notifWaitlist", prefs.notifWaitlist, "Avisos de lista de espera")}
            </div>
            <div class="list-row">
              <div><div class="small" style="font-weight:600">Drops y ventajas exclusivas</div><div class="xs muted">Novedades de los artistas y salas que sigues.</div></div>
              ${toggleHtml("notifDrops", prefs.notifDrops, "Drops y ventajas")}
            </div>
            <div class="list-row">
              <div><div class="small" style="font-weight:600">Interacciones en Comunidad</div><div class="xs muted">Respuestas y cheers en tus publicaciones.</div></div>
              ${toggleHtml("notifCommunity", prefs.notifCommunity, "Actividad en comunidad")}
            </div>
          </div>
        </div>

        <div class="surface stack">
          <h3>Verificación y sesión</h3>
          <div class="list-clean">
            <div class="list-row">
              <div>
                <div class="small" style="font-weight:600">Verificación de identidad</div>
                <div class="xs muted">${f.kycLevel >= 2 ? "Verificada con documento oficial (acceso completo a nominales y reventa)." : "Nivel básico (teléfono). Verifica tu DNI para entradas nominales y reventa."}</div>
              </div>
              ${f.kycLevel < 2 ? `<button class="btn btn-primary btn-sm" id="upKycBtn" type="button">Verificar DNI</button>` : `<span class="tag tag-ok">Verificada</span>`}
            </div>
            <div class="list-row">
              <div><div class="small" style="font-weight:600">Cerrar sesión</div><div class="xs muted">Salir de la cuenta de ${esc(f.name)} en este dispositivo.</div></div>
              <button class="btn btn-sm" data-prof-logout type="button">Cerrar sesión</button>
            </div>
          </div>
        </div>

        <div class="surface stack danger-zone">
          <div class="row-between">
            <div>
              <h3 style="color:var(--danger)">Eliminar cuenta</h3>
              <p class="xs muted" style="margin-top:4px">Esta acción desactiva tu perfil y elimina tus datos personales conforme al RGPD. Las entradas activas deberán transferirse antes.</p>
            </div>
            <button class="btn btn-danger btn-sm" id="deleteAccountBtn" type="button">Eliminar cuenta</button>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 3. SIDEBAR WORKSPACES (ORGANIZER, ARTIST, ADMIN) + STAFF
  // =========================================================================
  function wsMobIcon(tabId) {
    if (tabId.includes("analytics")) return mobIconSvg("analytics");
    if (tabId.includes("events") || tabId.includes("splits")) return mobIconSvg("events");
    if (tabId.includes("rules") || tabId.includes("disputes") || tabId.includes("crm")) return mobIconSvg("rules");
    if (tabId.includes("comm") || tabId.includes("feed")) return mobIconSvg("community");
    if (tabId.includes("plan") || tabId.includes("rewards")) return mobIconSvg("plan");
    if (tabId.includes("orgs") || tabId.includes("team")) return mobIconSvg("venues");
    return mobIconSvg("home");
  }

  function wsShortLabel(label) {
    const map = {
      "Resumen": "Resumen",
      "Analítica y finanzas": "Analítica",
      "Eventos y plano": "Eventos",
      "Reventa y abonos": "Reglas",
      "Reventa, subastas y abonos": "Reglas",
      "Recompensas y recuerdos": "Premios",
      "Comunidad": "Comunidad",
      "CRM y seguridad": "CRM",
      "Equipo y artistas": "Equipo",
      "Plan": "Plan",
      "Eventos y reparto": "Eventos",
      "Perfil y encuestas": "Perfil",
      "Premios (Krowdies)": "Premios",
      "Organizers": "Recintos",
      "Usuarios y eventos": "Usuarios",
      "Planes y fees": "Planes",
      "Planes y parámetros": "Parámetros",
      "Disputas y auditoría": "Auditoría",
      "Disputas": "Disputas"
    };
    return map[label] || label;
  }

  function renderWorkspace(roleLabel, contextSelectHtml, navItems, contentHtml, mobGroups = null) {
    const caretUpSvg = `<svg class="mob-tab-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>`;
    const mobBarHtml = mobGroups ? mobGroups.map(g => {
      if (!g.items) {
        return `<button class="mob-tab ${ui.tab === g.id ? "active" : ""}" data-tab="${g.id}" type="button">${wsMobIcon(g.icon || g.id)}<span class="mob-tab-lbl">${esc(g.label)}</span></button>`;
      }
      const isOpen = ui.openMobGroup === g.groupId;
      const hasActive = g.items.some(it => it.id === ui.tab);
      return `
        <div class="mob-tab-wrap" data-mob-wrap="${g.groupId}">
          ${isOpen ? `
            <div class="mob-dropup ${g.align === "right" ? "align-right" : ""}" role="menu" aria-label="${esc(g.label)}">
              <div class="mob-dropup-head">${esc(g.label)}</div>
              ${g.items.map(it => `
                <button class="mob-dropup-item ${ui.tab === it.id ? "active" : ""}" data-tab="${it.id}" role="menuitem" type="button">
                  <span class="mob-dropup-item-left">${wsMobIcon(it.id)}<span>${esc(it.label)}</span></span>
                  ${ui.tab === it.id ? `<span class="mob-dropup-dot" aria-hidden="true"></span>` : ""}
                </button>
              `).join("")}
            </div>
          ` : ""}
          <button class="mob-tab ${hasActive || isOpen ? "active" : ""} ${isOpen ? "is-open" : ""}" data-mob-group="${g.groupId}" aria-expanded="${isOpen}" aria-haspopup="menu" type="button">
            ${caretUpSvg}
            ${wsMobIcon(g.icon || g.items[0].id)}
            <span class="mob-tab-lbl">${esc(g.label)}</span>
          </button>
        </div>
      `;
    }).join("") : navItems.map(n => `<button class="mob-tab ${ui.tab === n.id ? "active" : ""}" data-tab="${n.id}" type="button">${wsMobIcon(n.id)}${n.count ? `<span class="mob-tab-badge">${n.count}</span>` : ""}<span>${esc(wsShortLabel(n.label))}</span></button>`).join("");
    return `
      <div class="ws-shell">
        <aside class="ws-sidebar">
          <div class="row-between">
            <button class="brand" id="wsBrand" type="button" aria-label="KROWD Inicio">${wordmarkHtml()}</button>
            <div class="row" style="gap:6px">
              ${themeSwitchHtml()}
              <button class="btn btn-ghost btn-sm" data-ws-logout type="button" aria-label="Cerrar sesión" style="padding:0 10px">Salir</button>
            </div>
          </div>
          <div>
            <div class="xs muted" style="margin-bottom:6px">${esc(roleLabel)}</div>
            ${contextSelectHtml}
          </div>
          <nav class="ws-nav">
            ${navItems.map(n => `<button class="ws-nav-btn ${ui.tab === n.id ? "active" : ""}" data-tab="${n.id}" type="button"><span>${esc(n.label)}</span>${n.count ? `<span class="mono xs">${n.count}</span>` : ""}</button>`).join("")}
          </nav>
          <button class="btn btn-ghost btn-sm" id="logoutBtn" type="button" style="justify-content:flex-start">Cerrar sesión</button>
        </aside>
        <main class="ws-main view-enter">${contentHtml}</main>
      </div>
      <nav class="mobile-tabbar ${!mobGroups && navItems.length > 5 ? "scrollable" : ""}" aria-label="Menú inferior ${esc(roleLabel)}">
        ${mobBarHtml}
      </nav>
    `;
  }

  function anRadialGaugeSvg(pct, label, leftEnd = "0%", rightEnd = "100%") {
    const cx = 140, cy = 128, radii = [108, 96, 84];
    const dotsPerRing = 28;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    let dots = "";
    radii.forEach((r, ri) => {
      for (let i = 0; i < dotsPerRing; i++) {
        const frac = i / (dotsPerRing - 1);
        const ang = Math.PI + frac * Math.PI;
        const x = (cx + r * Math.cos(ang)).toFixed(1);
        const y = (cy + r * Math.sin(ang)).toFixed(1);
        const active = frac * 100 <= clamped;
        const fill = active ? (ri === 0 ? "#FFFFFF" : (ri === 1 ? "#CBB8FF" : "#93C5FD")) : "rgba(255,255,255,0.16)";
        const rad = active ? (ri === 0 ? 2.5 : 2.1) : 1.7;
        dots += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"/>`;
      }
    });
    return `
      <div class="an-gauge-center">
        <svg class="an-gauge-svg" viewBox="0 0 280 152" aria-label="${esc(label)}: ${clamped}%">
          ${dots}
          <text x="20" y="146" fill="#9E98B3" font-size="10" font-family="JetBrains Mono,monospace">${esc(leftEnd)}</text>
          <text x="260" y="146" text-anchor="end" fill="#9E98B3" font-size="10" font-family="JetBrains Mono,monospace">${esc(rightEnd)}</text>
        </svg>
        <div class="an-gauge-overlay">
          <div class="an-gauge-sub">${esc(label)}</div>
          <div class="an-gauge-val">${clamped}%</div>
        </div>
      </div>
    `;
  }

  function anDualSplineSvg(labels, curr, prev, showPrev, unit = "€") {
    const w = 640, h = 210, padL = 42, padR = 16, padT = 22, padB = 30;
    const plotW = w - padL - padR, plotH = h - padT - padB;
    const allVals = showPrev ? [...curr, ...prev] : [...curr];
    const maxV = Math.max(10, ...allVals) * 1.14;
    const minV = 0;
    const pts = (arr) => arr.map((v, i) => ({
      x: +(padL + (arr.length > 1 ? (i / (arr.length - 1)) * plotW : plotW / 2)).toFixed(1),
      y: +(padT + plotH - ((v - minV) / Math.max(1, maxV - minV)) * plotH).toFixed(1),
      v
    }));
    const smoothPath = (p) => {
      if (!p.length) return "";
      let d = `M ${p[0].x} ${p[0].y}`;
      for (let i = 0; i < p.length - 1; i++) {
        const cpx = +((p[i].x + p[i + 1].x) / 2).toFixed(1);
        d += ` C ${cpx} ${p[i].y}, ${cpx} ${p[i + 1].y}, ${p[i + 1].x} ${p[i + 1].y}`;
      }
      return d;
    };
    const pC = pts(curr), pP = pts(prev);
    const dC = smoothPath(pC);
    const areaC = pC.length ? `${dC} L ${pC[pC.length - 1].x} ${padT + plotH} L ${pC[0].x} ${padT + plotH} Z` : "";
    const peakIdx = curr.reduce((best, v, i) => (v > curr[best] ? i : best), 0);
    const peakPt = pC[peakIdx] || { x: w / 2, y: h / 2, v: 0 };
    const gridLines = [0, 0.33, 0.66, 1].map(f => {
      const y = (padT + plotH * (1 - f)).toFixed(1);
      const val = Math.round(maxV * f);
      const txt = val >= 1000 ? `${(val / 1000).toFixed(1).replace(".0", "")}k` : String(val);
      return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 4"/><text x="${padL - 8}" y="${Number(y) + 3}" text-anchor="end" fill="var(--ink-muted)" font-size="10" font-family="JetBrains Mono,monospace">${txt}</text>`;
    }).join("");
    const xLabels = labels.map((lb, i) => `<text x="${pC[i].x}" y="${h - 8}" text-anchor="middle" fill="var(--ink-muted)" font-size="10" font-family="JetBrains Mono,monospace">${esc(lb)}</text>`).join("");
    const colW = labels.length > 1 ? plotW / (labels.length - 1) : plotW;
    const hitBands = pC.map((pt, i) => {
      const pv = pP[i] ? pP[i].v : 0;
      const diff = pv ? `${pt.v >= pv ? "+" : ""}${Math.round(((pt.v - pv) / pv) * 100)}%` : "";
      const tipTxt = `${labels[i]} · Actual: ${pt.v.toLocaleString("es-ES")} ${unit}${showPrev && pv ? ` · Anterior: ${pv.toLocaleString("es-ES")} ${unit} (${diff})` : ""}`;
      const hx = Math.max(padL, pt.x - colW / 2);
      const hw = Math.min(w - padR - hx, colW);
      return `<rect class="an-spline-hit" x="${hx.toFixed(1)}" y="${padT}" width="${Math.max(12, hw).toFixed(1)}" height="${plotH}" data-an-tip="${esc(tipTxt)}" data-spline-idx="${i}"/>`;
    }).join("");
    return `
      <div class="an-spline-wrap">
        <svg class="an-spline-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Curva de evolución">
          <defs>
            <linearGradient id="kSplineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#5A3FC0" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#5A3FC0" stop-opacity="0.01"/>
            </linearGradient>
          </defs>
          ${gridLines}
          ${areaC ? `<path d="${areaC}" fill="url(#kSplineGrad)"/>` : ""}
          ${showPrev ? `<path d="${smoothPath(pP)}" fill="none" stroke="var(--secondary-deep)" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/>` : ""}
          <path d="${dC}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round"/>
          ${pC.map((pt, i) => `<circle class="an-spline-dot" data-spline-dot="${i}" cx="${pt.x}" cy="${pt.y}" r="${i === peakIdx ? 5 : 3.5}" fill="${i === peakIdx ? "var(--accent)" : "var(--bg-surface)"}" stroke="var(--accent)" stroke-width="2"/>`).join("")}
          ${hitBands}
          ${xLabels}
        </svg>
      </div>
    `;
  }

  function anHeatmapHtml(seedOffset = 0) {
    const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    const slots = ["10h", "14h", "18h", "20h", "22h"];
    const matrix = [
      [1, 1, 1, 2, 2, 2, 1],
      [1, 2, 2, 2, 3, 3, 2],
      [2, 2, 3, 4, 4, 4, 3],
      [2, 3, 3, 4, 4, 4, 2],
      [1, 1, 2, 3, 4, 3, 1]
    ];
    return `
      <div class="an-heatmap">
        <span></span>${days.map(d => `<span class="xs mono muted" style="text-align:center">${d}</span>`).join("")}
        ${slots.map((sl, ri) => `
          <span class="xs mono muted">${sl}</span>
          ${days.map((d, ci) => {
            const lvl = Math.max(1, Math.min(4, ((matrix[ri][ci] + seedOffset + ci) % 4) + 1));
            const est = lvl * 28 + ri * 7 + ci * 4;
            const conv = (2.4 + lvl * 1.1).toFixed(1).replace(".", ",");
            return `<div class="an-hm-cell an-hm-lvl-${lvl}" data-an-tip="${d} ${sl} · ${est} entradas · Conv. ${conv}%"></div>`;
          }).join("")}
        `).join("")}
      </div>
    `;
  }

  function anRingSvg(pct, color = "var(--accent)") {
    const r = 15, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return `
      <svg class="an-ring-svg" viewBox="0 0 38 38" aria-label="${pct}%">
        <circle cx="19" cy="19" r="${r}" fill="none" stroke="var(--bg-subtle)" stroke-width="3.2"/>
        <circle cx="19" cy="19" r="${r}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 19 19)"/>
        <text x="19" y="22" text-anchor="middle" fill="var(--ink-primary)" font-size="9.5" font-weight="700" font-family="JetBrains Mono,monospace">${pct}%</text>
      </svg>
    `;
  }

  const AN_PANEL_CATALOG = [
    { id: "gauge", name: "Indicador radial destacado", desc: "Panel principal con ocupación o retención y 2 métricas clave", defaultSpan: 12, fields: [{ k: "leftKpi", l: "KPI principal izquierdo" }, { k: "rightKpi", l: "KPI secundario derecho" }, { k: "trendPill", l: "Etiqueta de variación" }] },
    { id: "kpis", name: "Tarjetas KPI seleccionables", desc: "Cuadrícula flexible con los KPIs que elijas ver", defaultSpan: 12, fields: [{ k: "gross", l: "Volumen bruto / GMV" }, { k: "tickets", l: "Entradas procesadas" }, { k: "avgTicket", l: "Ticket medio" }, { k: "resale", l: "Ingresos reventa" }, { k: "retention", l: "Recurrencia 90d" }, { k: "escrow", l: "Saldo en garantía / Margen" }] },
    { id: "spline", name: "Curva de evolución", desc: "Comparativa temporal suavizada con pico de ingresos", defaultSpan: 8, fields: [{ k: "showArea", l: "Relleno degradado bajo curva" }, { k: "showPeak", l: "Etiqueta en el pico máximo" }] },
    { id: "heatmap", name: "Mapa de calor (Picos de compra)", desc: "Franjas horarias y días con mayor conversión", defaultSpan: 4, fields: [] },
    { id: "channels", name: "Rendimiento por canal", desc: "Barra segmentada por canal más 3 mini-KPIs operativos", defaultSpan: 7, fields: [{ k: "mini1", l: "Mini-KPI 1 (Recurrencia / Reventa)" }, { k: "mini2", l: "Mini-KPI 2 (Asistencia / Canje)" }, { k: "mini3", l: "Mini-KPI 3 (Garantía / Gas)" }] },
    { id: "funnel", name: "Embudo de conversión", desc: "De visita a ficha hasta asistencia validada en puerta", defaultSpan: 6, fields: [{ k: "showWaitlist", l: "Mostrar cola / lista de espera" }] },
    { id: "topList", name: "Top perfiles con anillos", desc: "Superfans más activos u organizadores por reputación", defaultSpan: 5, fields: [] },
    { id: "table", name: "Desglose contable y liquidaciones", desc: "Tabla detallada lista para exportar a CSV/JSON", defaultSpan: 12, fields: [{ k: "colOcc", l: "Columna Ocupación" }, { k: "colFee", l: "Columna Comisión KROWD" }, { k: "colPay", l: "Columna Liquidación" }, { k: "colNet", l: "Columna Neto" }] }
  ];

  function getAnalyticsPolicy(scope, org) {
    if (scope === "organizer" && org) {
      if (org.plan === "free") return { canCustomize: false, maxViews: 0, planName: "Free" };
      if (org.plan === "pro") return { canCustomize: true, maxViews: 3, planName: "Pro" };
      return { canCustomize: true, maxViews: 5, planName: "Enterprise" };
    }
    return { canCustomize: true, maxViews: 5, planName: scope === "admin" ? "Superadmin" : "Artist" };
  }

  function defaultAnalyticsViews() {
    return [
      {
        id: "v-general",
        name: "Vista General",
        items: [
          { id: "gauge", span: 12, fields: {} },
          { id: "spline", span: 8, fields: {} },
          { id: "heatmap", span: 4, fields: {} },
          { id: "channels", span: 7, fields: {} },
          { id: "topList", span: 5, fields: {} },
          { id: "table", span: 12, fields: {} }
        ]
      },
      {
        id: "v-finance",
        name: "Dirección Financiera",
        items: [
          { id: "kpis", span: 12, fields: {} },
          { id: "spline", span: 6, fields: {} },
          { id: "funnel", span: 6, fields: {} },
          { id: "table", span: 12, fields: {} }
        ]
      }
    ];
  }

  function getActiveAnView(scope, policy) {
    if (!state.anViews) state.anViews = {};
    if (!state.anViews[scope] || !state.anViews[scope].length) {
      state.anViews[scope] = defaultAnalyticsViews();
    }
    if (!policy.canCustomize) return defaultAnalyticsViews()[0];
    const views = state.anViews[scope];
    const activeId = (ui.anActiveView && ui.anActiveView[scope]) || views[0].id;
    return views.find(v => v.id === activeId) || views[0];
  }

  function openPanelLibraryModal(scope, policy) {
    const view = getActiveAnView(scope, policy);
    const activeIds = new Set(view.items.map(it => it.id));
    openModal(`
      <div class="stack">
        <div class="row-between"><h3>Biblioteca de paneles (${esc(view.name)})</h3><button class="btn btn-ghost btn-sm" id="closeWdgM" type="button">Cerrar</button></div>
        <p class="xs muted">Añade o quita paneles predefinidos en esta vista. Después puedes arrastrarlos o ajustar su ancho (1/3, 1/2, 2/3 o Full).</p>
        <div class="list-clean" style="max-height:360px;overflow:auto">
          ${AN_PANEL_CATALOG.map(p => {
            const on = activeIds.has(p.id);
            return `
              <div class="list-row">
                <div><div class="small" style="font-weight:600">${esc(p.name)}</div><div class="xs muted">${esc(p.desc)}</div></div>
                <button class="btn btn-sm ${on ? "" : "btn-primary"}" data-lib-toggle="${p.id}" type="button">${on ? "Quitar" : "+ Añadir"}</button>
              </div>
            `;
          }).join("")}
        </div>
        <div class="row-between">
          <button class="btn btn-ghost btn-sm" id="resetWdgBtn" type="button">Restaurar vista por defecto</button>
          <button class="btn btn-primary btn-sm" id="doneWdgBtn" type="button">Listo</button>
        </div>
      </div>
    `);
    $("closeWdgM").onclick = closeModal;
    $("doneWdgBtn").onclick = closeModal;
    $("resetWdgBtn").onclick = () => {
      const def = defaultAnalyticsViews()[0];
      view.items = JSON.parse(JSON.stringify(def.items));
      save(); closeModal(); render();
    };
    document.querySelectorAll("[data-lib-toggle]").forEach(btn => {
      btn.onclick = () => {
        const pid = btn.dataset.libToggle;
        const idx = view.items.findIndex(x => x.id === pid);
        if (idx >= 0) view.items.splice(idx, 1);
        else {
          const cat = AN_PANEL_CATALOG.find(c => c.id === pid);
          view.items.push({ id: pid, span: cat ? cat.defaultSpan : 6, fields: {} });
        }
        if (ui.anEditMode) ui.anDirty = true; else save();
        render(); openPanelLibraryModal(scope, policy);
      };
    });
  }

  function openPanelFieldsModal(scope, policy, pid) {
    const view = getActiveAnView(scope, policy);
    const item = view.items.find(x => x.id === pid);
    const cat = AN_PANEL_CATALOG.find(c => c.id === pid);
    if (!item || !cat) return;
    if (!item.fields) item.fields = {};
    openModal(`
      <div class="stack">
        <div class="row-between"><h3>Métricas de: ${esc(cat.name)}</h3><button class="btn btn-ghost btn-sm" id="closeFldM" type="button">Cerrar</button></div>
        <p class="xs muted">Elige qué KPIs o columnas quieres mostrar dentro de este panel.</p>
        ${cat.fields.length ? `
          <div class="list-clean">
            ${cat.fields.map(fl => `
              <label class="list-row" style="cursor:pointer">
                <span class="small" style="font-weight:500">${esc(fl.l)}</span>
                <input type="checkbox" data-fld-toggle="${fl.k}" ${item.fields[fl.k] !== false ? "checked" : ""}/>
              </label>
            `).join("")}
          </div>
        ` : `<p class="small muted">Este panel usa una visualización compacta fija.</p>`}
        <button class="btn btn-primary btn-sm" id="doneFldM" type="button">Aplicar métricas</button>
      </div>
    `);
    $("closeFldM").onclick = closeModal;
    $("doneFldM").onclick = closeModal;
    document.querySelectorAll("[data-fld-toggle]").forEach(cb => {
      cb.onchange = () => { item.fields[cb.dataset.fldToggle] = cb.checked; if (ui.anEditMode) ui.anDirty = true; else save(); render(); openPanelFieldsModal(scope, policy, pid); };
    });
  }

  function openUnsavedAlertModal(onContinue) {
    const sc = ui.anSnapshotScope || (state.sessionRole === "admin" ? "admin" : (state.sessionRole === "artist" ? "artist" : "organizer"));
    const pol = getAnalyticsPolicy(sc, sc === "organizer" ? getOrg() : null);
    $("modalRoot").innerHTML = `
      <div class="k-apple-backdrop" id="appleAlertBg" role="alertdialog" aria-modal="true" aria-labelledby="appleAlertTitle">
        <div class="k-apple-alert">
          <div class="k-apple-head">
            <div class="k-apple-title" id="appleAlertTitle">¿Guardar cambios en la vista?</div>
            <div class="k-apple-desc">Has modificado el orden, tamaño o métricas de los paneles. Si sales ahora sin guardar, se perderán estos cambios.</div>
          </div>
          <div class="k-apple-btns">
            <button class="k-apple-btn k-apple-btn-primary" id="appleAlertSave" type="button">Guardar</button>
            <button class="k-apple-btn k-apple-btn-danger" id="appleAlertDiscard" type="button">Descartar</button>
            <button class="k-apple-btn k-apple-btn-neutral" id="appleAlertCancel" type="button">Cancelar</button>
          </div>
        </div>
      </div>
    `;
    $("appleAlertSave").onclick = () => {
      ui.anDirty = false;
      ui.anEditMode = false;
      ui.anSnapshot = null;
      save();
      closeModal();
      toast("Vista guardada correctamente.");
      if (onContinue) onContinue();
    };
    $("appleAlertDiscard").onclick = () => {
      if (ui.anSnapshot && state.anViews && state.anViews[sc]) {
        const snap = JSON.parse(ui.anSnapshot);
        const idx = state.anViews[sc].findIndex(v => v.id === snap.id);
        if (idx >= 0) state.anViews[sc][idx] = snap;
      }
      ui.anDirty = false;
      ui.anEditMode = false;
      ui.anSnapshot = null;
      closeModal();
      toast("Cambios descartados.");
      if (onContinue) onContinue();
    };
    $("appleAlertCancel").onclick = closeModal;
    $("appleAlertBg").onclick = (e) => { if (e.target.id === "appleAlertBg") closeModal(); };
  }

  function openConfirmModal({ title, desc, meta = "", confirmLabel = "Confirmar", cancelLabel = "", tone = "primary", onConfirm }) {
    const btnCls = tone === "danger" ? "k-apple-btn-danger" : "k-apple-btn-primary";
    const cLbl = cancelLabel || t("confirmCancel");
    $("modalRoot").innerHTML = `
      <div class="k-apple-backdrop" id="kConfirmBg" role="alertdialog" aria-modal="true" aria-labelledby="kConfirmTitle">
        <div class="k-apple-alert">
          <div class="k-apple-head">
            <div class="k-apple-title" id="kConfirmTitle">${esc(title)}</div>
            <div class="k-apple-desc">${esc(desc)}</div>
          </div>
          ${meta ? `<div class="k-apple-meta">${esc(meta)}</div>` : ""}
          <div class="k-apple-btns">
            <button class="k-apple-btn ${btnCls}" id="kConfirmOk" type="button">${esc(confirmLabel)}</button>
            <button class="k-apple-btn k-apple-btn-neutral" id="kConfirmCancel" type="button">${esc(cLbl)}</button>
          </div>
        </div>
      </div>
    `;
    $("kConfirmOk").onclick = () => {
      closeModal();
      if (onConfirm) onConfirm();
    };
    $("kConfirmCancel").onclick = closeModal;
    $("kConfirmBg").onclick = (e) => { if (e.target.id === "kConfirmBg") closeModal(); };
    setTimeout(() => { if ($("kConfirmCancel")) $("kConfirmCancel").focus(); }, 20);
  }

  function guardUnsavedAnalytics(nextFn) {
    if (ui.anEditMode && ui.anDirty) {
      openUnsavedAlertModal(nextFn);
      return;
    }
    if (ui.anEditMode) { ui.anEditMode = false; ui.anSnapshot = null; }
    nextFn();
  }

  function renderAnViewsHeader(scope, policy) {
    const views = (state.anViews && state.anViews[scope]) || defaultAnalyticsViews();
    const active = getActiveAnView(scope, policy);
    if (!policy.canCustomize) {
      return `
        <div class="an-plan-lock-banner">
          <div class="small"><strong>Plan Free · Vista estándar fija.</strong> Personalizar paneles, mover widgets y guardar vistas está disponible desde Plan Pro (hasta 3 vistas) y Enterprise (hasta 5 vistas).</div>
          <button class="btn btn-primary btn-sm" data-tab="org-plan" type="button">Ver planes Pro / Enterprise</button>
        </div>
      `;
    }
    const canAddMore = views.length < policy.maxViews;
    return `
      <div class="an-views-bar">
        <div class="an-views-tabs">
          ${views.map(v => `<button class="an-view-pill ${v.id === active.id ? "active" : ""}" data-an-view="${v.id}" data-an-scope="${scope}" type="button">${esc(v.name)}</button>`).join("")}
          <button class="an-view-pill dashed" id="newAnViewBtn" data-an-scope="${scope}" type="button" title="${canAddMore ? "Crear nueva vista personalizada" : `Límite de ${policy.maxViews} vistas en plan ${policy.planName}`}">+ Nueva vista (${views.length}/${policy.maxViews})</button>
        </div>
        <div class="row" style="gap:8px">
          ${ui.anEditMode ? `
            <button class="btn btn-ghost btn-sm" id="renAnViewBtn" data-an-scope="${scope}" type="button">Renombrar</button>
            ${views.length > 1 ? `<button class="btn btn-ghost btn-sm" id="delAnViewBtn" data-an-scope="${scope}" type="button" style="color:var(--danger)">Borrar vista</button>` : ""}
          ` : ""}
          <button class="btn btn-sm ${ui.anEditMode ? "btn-primary" : ""}" id="toggleAnEditBtn" data-an-scope="${scope}" type="button">${ui.anEditMode ? (ui.anDirty ? "✓ Guardar cambios" : "✓ Listo") : "Editar paneles"}</button>
        </div>
      </div>
    `;
  }

  function wrapAnPanel(item, idx, total, editing, scope, contentHtml) {
    const cat = AN_PANEL_CATALOG.find(c => c.id === item.id) || { name: item.id, fields: [] };
    const span = [4, 6, 8, 12].includes(item.span) ? item.span : 12;
    const bar = editing ? `
      <div class="an-wdg-bar">
        <span class="an-drag-handle" title="Arrastra para reordenar">⋮⋮ ${esc(cat.name)}</span>
        <div class="row" style="gap:6px">
          <div class="an-size-pills" role="group" aria-label="Ancho del panel">
            ${[{ s: 4, l: "1/3" }, { s: 6, l: "1/2" }, { s: 8, l: "2/3" }, { s: 12, l: "Full" }].map(sz => `<button class="an-size-btn ${span === sz.s ? "active" : ""}" data-wdg-span="${sz.s}" data-wdg-id="${item.id}" data-an-scope="${scope}" type="button">${sz.l}</button>`).join("")}
          </div>
          ${cat.fields.length ? `<button class="an-wdg-icon-btn" data-wdg-fields="${item.id}" data-an-scope="${scope}" type="button">Métricas</button>` : ""}
          <button class="an-wdg-icon-btn" data-wdg-move="-1" data-wdg-id="${item.id}" data-an-scope="${scope}" ${idx === 0 ? "disabled" : ""} type="button" aria-label="Mover atrás">←</button>
          <button class="an-wdg-icon-btn" data-wdg-move="1" data-wdg-id="${item.id}" data-an-scope="${scope}" ${idx === total - 1 ? "disabled" : ""} type="button" aria-label="Mover adelante">→</button>
          <button class="an-wdg-icon-btn danger" data-wdg-del="${item.id}" data-an-scope="${scope}" type="button" aria-label="Quitar panel">×</button>
        </div>
      </div>
    ` : "";
    return `
      <div class="an-wdg-wrap an-span-${span}" data-wdg-wrap="${item.id}" data-an-scope="${scope}" ${editing ? `draggable="true"` : ""}>
        ${bar}
        ${contentHtml}
      </div>
    `;
  }

  function renderAnFunnelCard(steps, showWaitlist = true) {
    return `
      <div class="an-card" style="height:100%">
        <div class="row-between"><h3>Embudo de conversión</h3><span class="tag tag-sky">Checkout 3 pasos</span></div>
        <div class="stack-sm" style="gap:12px">
          ${steps.map(st => `
            <div class="an-funnel-step">
              <div class="row-between small"><span>${esc(st.label)}</span><span class="mono xs"><strong>${st.val.toLocaleString("es-ES")}</strong> (${st.pct}%)</span></div>
              <div class="an-funnel-bar"><div class="an-funnel-fill" style="width:${st.pct}%"></div></div>
            </div>
          `).join("")}
        </div>
        ${showWaitlist ? `<div class="xs muted" style="padding-top:8px;border-top:1px solid var(--border)">Lista de espera activa: <strong>418 fans</strong> · Conversión de turno 15 min: <strong>79%</strong></div>` : ""}
      </div>
    `;
  }

  function renderOrganizerApp() {
    const org = getOrg();
    const sel = `
      <div class="ws-identity-card">
        <img class="avatar avatar-sm" src="${orgImage(org)}" alt="${esc(org.name)}"/>
        <div class="ws-id-body">
          <div class="small name-with-badge" style="font-weight:700"><span class="ws-id-name">${esc(org.name)}</span>${tierBadgeHtml(org.badge, { size: "sm" })}</div>
          <div class="xs muted">Plan ${esc(getPlan(org.plan).name)}</div>
        </div>
      </div>
    `;
    const nav = [
      { id: "org-overview", label: "Resumen" },
      { id: "org-analytics", label: "Analítica y finanzas" },
      { id: "org-events", label: "Eventos y plano" },
      { id: "org-rules", label: "Reventa y abonos" },
      { id: "org-rewards", label: "Recompensas" },
      { id: "org-comm", label: "Comunidad" },
      { id: "org-crm", label: "CRM y seguridad" },
      { id: "org-team", label: "Equipo y artistas" },
      { id: "org-plan", label: "Plan" }
    ];
    let body = "";
    if (ui.tab === "org-overview") {
      const pl = getPlan(org.plan);
      const pct = Math.min(100, Math.round((org.ticketsThisMonth / pl.limitTicketsMonth) * 100));
      const evs = state.events.filter(e => e.orgId === org.id);
      const liveEv = evs.find(e => e.status === "on_sale" || e.status === "live") || evs[0];
      const liveTix = liveEv ? state.tickets.filter(t => t.eventId === liveEv.id) : [];
      const liveIn = liveTix.filter(t => t.checkedIn).length;
      const kybDone = org.kybStatus !== "pending";
      body = `
        <div class="page-head">
          <div><h1 class="name-with-badge">${esc(org.name)} ${tierBadgeHtml(org.badge, { size: "lg", score: org.reputationScore })}</h1><div class="small muted">Nivel ${esc(org.badge)} (${org.reputationScore}/100) · Cobro inmediato ${org.escrowInstantPct}% · Plan ${esc(pl.name)}</div></div>
          <div class="row">
            <button class="btn btn-sm" id="openKybBtn" type="button">${kybDone ? "Verificación KYB (Verificada)" : "Completar verificación KYB"}</button>
            <button class="btn btn-primary btn-sm" id="goNewEv" type="button">Crear evento</button>
          </div>
        </div>
        ${org.badge === "Bronze" || !kybDone ? `
          <div class="an-plan-lock-banner">
            <div class="small"><strong>Verificación de empresa (KYB):</strong> ${kybDone ? "Completada (Nivel Bronze · cobro anticipado del 30 %). Completa 5 eventos sin incidencias para subir a Silver (50 %)." : "Pendiente. Tus fondos se retienen al 100 % hasta finalizar el evento."}</div>
            <button class="btn btn-primary btn-sm" id="openKybBannerBtn" type="button">Revisar KYB y cobros</button>
          </div>
        ` : ""}
        <div class="kpi-grid">
          ${kpiCardHtml({ label: "Ventas brutas", val: eur(org.financials.grossEur), trend: "+18,4%", positive: true, icon: mobIconSvg("analytics"), pts: [38, 44, 41, 56, 62, 74] })}
          ${kpiCardHtml({ label: "Saldo en garantía", val: eur(org.financials.escrowHeldEur), trend: `${org.escrowInstantPct}% inst.`, positive: true, icon: mobIconSvg("rules"), pts: [20, 20, 18, 16, 15, 14] })}
          ${kpiCardHtml({ label: "Ingresos reventa", val: eur(org.financials.royaltiesEarnedEur), trend: "+11,2%", positive: true, icon: mobIconSvg("resale"), pts: [12, 16, 15, 22, 26, 31] })}
          ${kpiCardHtml({ label: `Plan ${pl.name}`, val: `${pct}%`, sub: `${org.ticketsThisMonth.toLocaleString("es-ES")} / ${pl.limitTicketsMonth.toLocaleString("es-ES")}`, icon: mobIconSvg("plan"), pts: [24, 30, 38, 45, 52, pct] })}
        </div>
        <div class="grid-2" style="margin-bottom:20px">
          <div class="surface stack-sm">
            <div class="row-between"><h3>Control de acceso en vivo</h3><span class="status-dot-pill status-dot-ok">Puertas listas</span></div>
            <div class="small muted">${liveEv ? esc(liveEv.title) : "Sin evento activo"}</div>
            <div class="an-mini-kpis">
              <div class="an-mini-kpi"><span class="xs muted">Escaneadas</span><span class="an-mini-kpi-val">${liveIn + 142}</span><span class="xs muted">de ${liveTix.length + 210} hoy</span></div>
              <div class="an-mini-kpi"><span class="xs muted">Ritmo puerta</span><span class="an-mini-kpi-val">28/min</span><span class="xs muted">2 accesos activos</span></div>
              <div class="an-mini-kpi"><span class="xs muted">Incidencias</span><span class="an-mini-kpi-val">0</span><span class="xs muted">0 duplicados</span></div>
            </div>
          </div>
          <div class="surface stack-sm">
            <div class="row-between"><h3>Estado de liquidación y garantía</h3><span class="tag tag-sky">${esc(org.badge)}</span></div>
            <div class="list-clean small">
              <div class="list-row"><span>Cuenta de cobro (Stripe Connect)</span><span class="status-dot-pill status-dot-ok">Conectada</span></div>
              <div class="list-row"><span>Cobro anticipado permitido</span><strong class="mono">${org.escrowInstantPct}%</strong></div>
              <div class="list-row"><span>Liberación automática tras evento</span><strong class="mono">48 horas</strong></div>
            </div>
          </div>
        </div>
        <div class="surface stack-sm">
          <div class="row-between"><h3>Eventos activos (${evs.length})</h3><button class="btn btn-ghost btn-sm" data-tab="org-analytics" type="button">Ver analítica completa</button></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Evento</th><th>Estado</th><th>Ocupación</th><th style="text-align:right">Bruto</th></tr></thead>
              <tbody>
                ${evs.map(ev => {
                  const s = ev.ticketTypes.reduce((a, b) => a + b.sold, 0), q = ev.ticketTypes.reduce((a, b) => a + b.quota, 0);
                  const occ = Math.round((s / Math.max(1, q)) * 100);
                  const gr = ev.ticketTypes.reduce((a, b) => a + b.sold * b.price, 0);
                  const dotCls = ev.status === "on_sale" ? "status-dot-ok" : (ev.status === "sold_out" || ev.status === "postponed" ? "status-dot-warn" : (ev.status === "cancelled" ? "status-dot-danger" : ""));
                  const stLabel = ev.status === "on_sale" ? "A la venta" : (ev.status === "sold_out" ? "Agotado" : (ev.status === "draft" ? "Borrador" : (ev.status === "finished" ? "Finalizado" : (ev.status === "postponed" ? "Aplazado" : (ev.status === "cancelled" ? "Cancelado" : esc(ev.status))))));
                  return `<tr><td><div style="font-weight:600">${esc(ev.title)}</div><div class="xs mono muted">${esc(ev.date)}</div></td><td><span class="status-dot-pill ${dotCls}">${stLabel}</span></td><td style="min-width:140px"><div class="row-between xs mono"><span>${s}/${q}</span><span>${occ}%</span></div><div class="bar-track" style="margin-top:4px"><div class="bar-fill" style="width:${occ}%"></div></div></td><td class="mono small" style="text-align:right"><strong>${eur(gr)}</strong></td></tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (ui.tab === "org-analytics") {
      const pl = getPlan(org.plan);
      const allEvs = state.events.filter(e => e.orgId === org.id);
      const evs = ui.anOrgEvId === "all" ? allEvs : allEvs.filter(e => e.id === ui.anOrgEvId);
      const chFactor = ui.anOrgChannel === "primary" ? 0.72 : (ui.anOrgChannel === "resale" ? 0.19 : (ui.anOrgChannel === "seatshare" ? 0.09 : 1));
      const evGrossSum = evs.reduce((acc, ev) => acc + ev.ticketTypes.reduce((a, b) => a + b.sold * b.price, 0), 0);
      const baseGross = ui.anOrgEvId === "all" ? org.financials.grossEur : Math.max(evGrossSum, 480);
      const ser = rangeSeries(Math.round(baseGross * chFactor), ui.dateFrom, ui.dateTo);
      const gC = Math.round(baseGross * chFactor * ser.f), gP = Math.round(baseGross * chFactor * ser.pf);
      const soldSum = evs.reduce((acc, ev) => acc + ev.ticketTypes.reduce((a, b) => a + b.sold, 0), 0);
      const quotaSum = Math.max(1, evs.reduce((acc, ev) => acc + ev.ticketTypes.reduce((a, b) => a + b.quota, 0), 0));
      const occPct = Math.min(100, Math.round((soldSum / quotaSum) * 100));
      const tC = Math.max(1, Math.round((ui.anOrgEvId === "all" ? org.ticketsThisMonth * ser.months : soldSum) * chFactor));
      const rC = Math.round(org.financials.royaltiesEarnedEur * ser.f * (ui.anOrgEvId === "all" ? 1 : 0.35));
      const gPct = gP ? `+${(((gC - gP) / gP) * 100).toFixed(1).replace(".", ",")}%` : "";
      const topFans = [...state.fans].sort((a, b) => b.eventsAttended - a.eventsAttended).slice(0, 4);
      const policy = getAnalyticsPolicy("organizer", org);
      const activeView = getActiveAnView("organizer", policy);
      const editing = policy.canCustomize && ui.anEditMode;
      const renderOrgPanel = (item) => {
        const fl = item.fields || {};
        if (item.id === "gauge") {
          return `
            <section class="an-hero-gauge">
              ${fl.leftKpi !== false ? `
                <div class="an-hero-side">
                  <span class="an-hero-kicker">Volumen bruto (${esc(ser.label)})</span>
                  <div class="an-hero-big">${eur(gC)}</div>
                  ${fl.trendPill !== false ? `<span class="an-hero-pill pos">↑ ${gPct || "+14,2%"} vs periodo anterior</span>` : ""}
                  <div class="xs" style="color:#B3AEC2">${tC.toLocaleString("es-ES")} entradas · Ticket medio ${eur(gC / tC)}</div>
                </div>
              ` : `<div></div>`}
              ${anRadialGaugeSvg(occPct, "Ocupación media", "0%", "100%")}
              ${fl.rightKpi !== false ? `
                <div class="an-hero-side right">
                  <span class="an-hero-kicker">Ingresos reventa oficial</span>
                  <div class="an-hero-big">${eur(rC)}</div>
                  ${fl.trendPill !== false ? `<span class="an-hero-pill">Cobro inmediato ${org.escrowInstantPct}% (${esc(org.badge)})</span>` : ""}
                  <div class="xs" style="color:#B3AEC2">Prima media reventa: 1,00× (sin sobreprecio)</div>
                </div>
              ` : `<div></div>`}
            </section>
          `;
        }
        if (item.id === "kpis") {
          const cards = [
            fl.gross !== false ? kpiCardHtml({ label: "Volumen bruto", val: eur(gC), trend: ui.compare ? gPct : "", positive: true, icon: mobIconSvg("analytics"), pts: ser.curr }) : "",
            fl.tickets !== false ? kpiCardHtml({ label: "Entradas emitidas", val: tC.toLocaleString("es-ES"), trend: "+12,4%", positive: true, icon: mobIconSvg("tickets"), pts: [32, 41, 48, 60] }) : "",
            fl.avgTicket !== false ? kpiCardHtml({ label: "Ticket medio", val: eur(gC / tC), sub: "Importe medio/entrada", icon: mobIconSvg("plan"), pts: [22, 23, 24, 24] }) : "",
            fl.resale !== false ? kpiCardHtml({ label: "Ingresos reventa", val: eur(rC), trend: "+11,2%", positive: true, icon: mobIconSvg("resale"), pts: [12, 16, 21, 29] }) : "",
            fl.retention !== false ? kpiCardHtml({ label: "Recurrencia 90d", val: "64%", sub: "≥ 2 eventos / 90d", icon: mobIconSvg("community"), pts: [48, 52, 59, 64] }) : "",
            fl.escrow !== false ? kpiCardHtml({ label: "Saldo en garantía", val: eur(org.financials.escrowHeldEur), sub: `Libera +48h (${org.escrowInstantPct}% inst.)`, icon: mobIconSvg("rules"), pts: [20, 18, 15, 12] }) : ""
          ].filter(Boolean);
          return `<div class="kpi-grid" style="margin:0">${cards.join("") || `<p class="xs muted">Activa al menos un KPI en Métricas.</p>`}</div>`;
        }
        if (item.id === "spline") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between">
                <div><h3>Evolución de ingresos</h3><div class="xs muted">${esc(ser.label)} · ${ui.anOrgEvId === "all" ? "Cartera completa" : esc(evs[0]?.title || "")}</div></div>
                <div class="row xs muted" style="gap:12px">
                  <span class="row" style="gap:5px"><span style="width:8px;height:8px;border-radius:50%;background:var(--accent)"></span>Actual</span>
                  ${ui.compare ? `<span class="row" style="gap:5px"><span style="width:8px;height:8px;border-radius:50%;background:var(--secondary-deep)"></span>Anterior</span>` : ""}
                </div>
              </div>
              ${anDualSplineSvg(ser.labels, ser.curr, ser.prev, ui.compare, "€")}
            </div>
          `;
        }
        if (item.id === "heatmap") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between">
                <div><h3>Picos de compra</h3><div class="xs muted">Día y hora de mayor conversión</div></div>
                <span class="tag tag-sky">Jue–Sáb 20h</span>
              </div>
              ${anHeatmapHtml(ui.anOrgEvId === "all" ? 0 : 2)}
            </div>
          `;
        }
        if (item.id === "channels") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between">
                <div><h3>Rendimiento por canal</h3><div class="xs muted">Reparto de entradas emitidas en el periodo</div></div>
                <span class="mono xs muted">100 % oficial</span>
              </div>
              <div class="an-seg-bar" role="img" aria-label="68% Primaria, 21% Reventa oficial, 11% SeatShare">
                <div class="an-seg-piece an-seg-c1" style="width:68%" title="Venta primaria: 68%"></div>
                <div class="an-seg-piece an-seg-c2" style="width:21%" title="Reventa oficial: 21%"></div>
                <div class="an-seg-piece an-seg-c3" style="width:11%" title="SeatShare y abonos: 11%"></div>
              </div>
              <div class="row xs muted" style="gap:16px">
                <span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:var(--accent)"></span>Primaria <strong>68%</strong></span>
                <span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:var(--secondary-deep)"></span>Reventa oficial <strong>21%</strong></span>
                <span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:#15803D"></span>SeatShare / Abonos <strong>11%</strong></span>
              </div>
              <div class="an-mini-kpis">
                ${fl.mini1 !== false ? `<div class="an-mini-kpi"><span class="xs muted">Fans recurrentes</span><span class="an-mini-kpi-val">64%</span><span class="xs muted">≥ 2 eventos / 90d</span></div>` : ""}
                ${fl.mini2 !== false ? `<div class="an-mini-kpi"><span class="xs muted">Asistencia puerta</span><span class="an-mini-kpi-val">94%</span><span class="xs muted">No-show 6%</span></div>` : ""}
                ${fl.mini3 !== false ? `<div class="an-mini-kpi"><span class="xs muted">Saldo en garantía</span><span class="an-mini-kpi-val">${eur(org.financials.escrowHeldEur)}</span><span class="xs muted">Libera +48h</span></div>` : ""}
              </div>
            </div>
          `;
        }
        if (item.id === "funnel") {
          return renderAnFunnelCard([
            { label: "Visitas a ficha de evento", val: Math.round(tC * 4.4), pct: 100 },
            { label: "Checkout iniciado", val: Math.round(tC * 1.45), pct: 33 },
            { label: "Compra completada", val: tC, pct: 23 },
            { label: "Asistencia validada en puerta", val: Math.round(tC * 0.94), pct: 21 }
          ], fl.showWaitlist !== false);
        }
        if (item.id === "topList") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between"><h3>Superfans más activos</h3><span class="xs muted">Índice de fidelidad</span></div>
              <div>
                ${topFans.map((tf, i) => {
                  const score = Math.min(98, 54 + tf.eventsAttended * 3 - i * 2);
                  return `
                    <div class="an-ring-row">
                      <div class="row" style="gap:10px;flex-wrap:nowrap;min-width:0">
                        ${fanAvatarHtml(tf, "avatar-sm")}
                        <div style="min-width:0">
                          <div class="small name-with-badge" style="font-weight:600">${esc(tf.name)} ${tierBadgeHtml(fanTierBadge(tf), { size: "sm" })}</div>
                          <div class="xs muted">${tf.eventsAttended} asistencias · ${esc(getFanTierInfo(tf).name)}</div>
                        </div>
                      </div>
                      ${anRingSvg(score, i === 0 ? "var(--accent)" : "var(--secondary-deep)")}
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          `;
        }
        return `
          <div class="an-card" style="height:100%">
            <div class="row-between"><h3>Desglose contable y liquidaciones</h3><span class="xs muted">${evs.length} ${evs.length === 1 ? "evento" : "eventos"} en vista</span></div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Evento</th><th>Estado</th>${fl.colOcc !== false ? `<th>Ocupación</th>` : ""}<th>Bruto</th>${fl.colFee !== false ? `<th>Comisión KROWD</th>` : ""}${fl.colPay !== false ? `<th>Liquidación</th>` : ""}${fl.colNet !== false ? `<th style="text-align:right">Neto</th>` : ""}</tr></thead>
                <tbody>
                  ${evs.map(ev => {
                    const s = ev.ticketTypes.reduce((a, b) => a + b.sold, 0), q = ev.ticketTypes.reduce((a, b) => a + b.quota, 0);
                    const occ = Math.round((s / Math.max(1, q)) * 100);
                    const gr = ev.ticketTypes.reduce((a, b) => a + b.sold * b.price, 0);
                    const fee = +(gr * (pl.feePct / 100) + s * pl.feeFixedEur).toFixed(2);
                    const dotCls = ev.status === "on_sale" ? "status-dot-ok" : (ev.status === "sold_out" ? "status-dot-warn" : (ev.status === "cancelled" ? "status-dot-danger" : ""));
                    const stLabel = ev.status === "on_sale" ? "Activo" : (ev.status === "sold_out" ? "Agotado" : (ev.status === "draft" ? "Borrador" : (ev.status === "finished" ? "Finalizado" : (ev.status === "cancelled" ? "Cancelado" : esc(ev.status)))));
                    const payStatus = ev.status === "finished" ? `<span class="status-dot-pill status-dot-ok">Liquidado</span>` : (ev.status === "cancelled" ? `<span class="status-dot-pill status-dot-danger">Reembolsado</span>` : `<span class="status-dot-pill status-dot-warn">En garantía</span>`);
                    return `<tr><td><strong>${esc(ev.title)}</strong><div class="xs mono muted">${esc(ev.date)}</div></td><td><span class="status-dot-pill ${dotCls}">${stLabel}</span></td>${fl.colOcc !== false ? `<td style="min-width:130px"><div class="row-between xs mono"><span>${s}/${q}</span><span>${occ}%</span></div><div class="bar-track" style="margin-top:4px"><div class="bar-fill" style="width:${occ}%"></div></div></td>` : ""}<td class="mono small">${eur(gr)}</td>${fl.colFee !== false ? `<td class="mono small muted">${eur(fee)}</td>` : ""}${fl.colPay !== false ? `<td>${payStatus}</td>` : ""}${fl.colNet !== false ? `<td class="mono small" style="text-align:right"><strong>${eur(gr - fee)}</strong></td>` : ""}</tr>`;
                  }).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;
      };
      body = `
        <div class="page-head">
          <div><h1>Analítica y finanzas</h1><p class="small muted" style="margin-top:2px">Panel dinámico por evento, canal y periodo para ${esc(org.name)} · Plan ${esc(pl.name)}.</p></div>
          <div class="row">
            ${policy.canCustomize ? `<button class="btn btn-sm" id="openWdgBtn" data-an-scope="organizer" type="button">+ Añadir panel</button>` : ""}
            <button class="btn btn-sm file-btn" id="orgCsv" type="button">${fileIconSvg("csv")}<span>CSV</span></button>
            <button class="btn btn-sm file-btn" id="orgJson" type="button">${fileIconSvg("json")}<span>JSON</span></button>
          </div>
        </div>
        ${renderAnViewsHeader("organizer", policy)}
        <div class="an-toolbar">
          <div class="an-toolbar-group">
            ${kDropdownHtml({
              id: "anOrgEvSel",
              value: ui.anOrgEvId,
              ariaLabel: "Filtrar por evento",
              options: [
                { value: "all", label: "Todos los eventos", meta: `${allEvs.length} ev.` },
                ...allEvs.map(ev => {
                  const s = ev.ticketTypes.reduce((a, b) => a + b.sold, 0), q = Math.max(1, ev.ticketTypes.reduce((a, b) => a + b.quota, 0));
                  return { value: ev.id, label: ev.title, meta: `${Math.round((s / q) * 100)}%` };
                })
              ]
            })}
            ${kDropdownHtml({
              id: "anOrgChSel",
              value: ui.anOrgChannel,
              ariaLabel: "Filtrar por canal",
              options: [
                { value: "all", label: "Todos los canales", meta: "100%" },
                { value: "primary", label: "Venta primaria", meta: "68%" },
                { value: "resale", label: "Reventa oficial", meta: "21%" },
                { value: "seatshare", label: "SeatShare / Abonos", meta: "11%" }
              ]
            })}
          </div>
          <div class="an-toolbar-group">
            ${dateRangePickerHtml()}
            <label class="row small" style="gap:6px"><input type="checkbox" id="anCmp" ${ui.compare ? "checked" : ""}/>Comparar ${tipHtml("Comparativa automática", "Superpone la curva y variación del tramo inmediatamente anterior.", "right")}</label>
          </div>
        </div>
        <div class="an-bento-grid ${editing ? "is-editing" : ""}" data-an-grid="organizer">
          ${activeView.items.map((item, idx) => wrapAnPanel(item, idx, activeView.items.length, editing, "organizer", renderOrgPanel(item))).join("")}
          ${policy.canCustomize ? `
            <button class="an-add-widget-card an-span-12" id="addWdgSlotBtn" data-an-scope="organizer" type="button">
              <span class="an-add-plus">+</span>
              <span class="small" style="font-weight:600">Añadir o quitar paneles en «${esc(activeView.name)}» (${activeView.items.length}/${AN_PANEL_CATALOG.length})</span>
            </button>
          ` : ""}
        </div>
      `;
    } else if (ui.tab === "org-events") {
      const evs = state.events.filter(e => e.orgId === org.id);
      const activeVenue = org.venues.find(v => v.id === ui.orgVenueId) || org.venues[0];
      const tplIds = ensureVenueTemplates(activeVenue);
      const activeTplId = tplIds.includes(ui.orgTplId) ? ui.orgTplId : tplIds[0];
      const map = state.seatMaps[activeTplId];
      const archId = getMapArchetype(map);
      const archMeta = SPACE_ARCHETYPES.find(a => a.id === archId) || SPACE_ARCHETYPES[1];
      const activePreset = EVENT_PRESETS[ui.newEvPreset] || EVENT_PRESETS.standard;
      const evVenue = org.venues.find(v => v.id === ui.newEvVenueId) || org.venues[0];
      const evTplIds = ensureVenueTemplates(evVenue);
      const evTplId = evTplIds.includes(ui.newEvTplId) ? ui.newEvTplId : evTplIds[0];
      const wlEv = evs.find(e => e.id === ui.wlEvId) || evs[0];
      const isEnterprise = org.plan === "enterprise";
      const wlPrice = wlEv ? Math.min(...wlEv.ticketTypes.map(tt => tt.price)) : 24;
      const wlSnippet = `<div data-krowd-checkout\n  data-event="${wlEv ? wlEv.id : "evt-1"}"\n  data-accent="${ui.wlColor}"\n  data-theme="${ui.wlTheme}"\n  data-radius="${ui.wlRadius}px"\n  data-brand="${ui.wlHideBrand ? "hidden" : "minimal"}"></div>\n<script async src="https://checkout.krowd.app/embed.js"></script>`;
      body = `
        <div class="page-head">
          <h1>Eventos y plano</h1>
          <div class="seg-tabs">
            <button class="seg-btn ${ui.sub !== "map" && ui.sub !== "embed" ? "active" : ""}" data-sub="list" type="button">Eventos (${evs.length})</button>
            <button class="seg-btn ${ui.sub === "map" ? "active" : ""}" data-sub="map" type="button">Plantillas (${tplIds.length})</button>
            <button class="seg-btn ${ui.sub === "embed" ? "active" : ""}" data-sub="embed" type="button">Checkout white-label</button>
          </div>
        </div>
        ${ui.sub === "embed" ? (
          !isEnterprise ? `
            <div class="wl-lock-box">
              <div class="row" style="gap:8px">
                <span class="tag tag-accent">Exclusivo plan Enterprise</span>
                <span class="xs muted">Tu plan actual: ${esc(getPlan(org.plan).name)}</span>
              </div>
              <h2>Checkout white-label embebible en tu propia web</h2>
              <p class="small secondary">Incrusta el proceso de compra completo dentro de tu dominio (WordPress, Webflow, Shopify o web propia) con tu paleta de colores, sin redirigir fuera y con cumplimiento PCI-DSS gestionado por KROWD.</p>
              <ul class="plan-feat-list" style="margin:0">
                <li><span class="plan-feat-check">✓</span><span>Snippet ligero (<code>&lt;script&gt;</code> + <code>&lt;div&gt;</code>) con iframe aislado y soporte Apple Pay, Google Pay y Bizum.</span></li>
                <li><span class="plan-feat-check">✓</span><span>Personalización total de color, tema claro/oscuro, radios y ocultación de marca KROWD.</span></li>
                <li><span class="plan-feat-check">✓</span><span>Lista blanca de dominios autorizados (CSP <code>frame-ancestors</code>) y webhooks directos a tu CRM.</span></li>
              </ul>
              <div class="row" style="gap:10px">
                <button class="btn btn-primary" id="wlUpgradeBtn" type="button">Ver plan Enterprise</button>
                <span class="xs muted">Activa Enterprise en la pestaña Plan para probar el configurador en directo.</span>
              </div>
            </div>
          ` : `
            <div class="split-main">
              <div class="surface stack">
                <div class="row-between">
                  <div>
                    <h3>Configurador white-label</h3>
                    <p class="xs muted" style="margin-top:2px">Adapta el checkout embebible a la identidad visual de ${esc(org.name)}.</p>
                  </div>
                  <span class="tag tag-ok">Enterprise activo</span>
                </div>
                <div class="field">
                  <label for="wlEvSel">Evento a embeber</label>
                  <select class="select" id="wlEvSel">${evs.map(e => `<option value="${e.id}" ${wlEv && e.id === wlEv.id ? "selected" : ""}>${esc(e.title)} (${esc(e.date)})</option>`).join("")}</select>
                </div>
                <div class="grid-2">
                  <div class="field">
                    <label for="wlDomain">Dominio autorizado (CSP)</label>
                    <input class="input mono" id="wlDomain" value="${esc(ui.wlDomain)}" placeholder="entradas.turecinto.com"/>
                  </div>
                  <div class="field">
                    <label for="wlTheme">Tema del widget</label>
                    <select class="select" id="wlTheme">
                      <option value="light" ${ui.wlTheme === "light" ? "selected" : ""}>Claro</option>
                      <option value="dark" ${ui.wlTheme === "dark" ? "selected" : ""}>Oscuro</option>
                    </select>
                  </div>
                </div>
                <div class="grid-2">
                  <div class="field">
                    <label>Color de marca</label>
                    <div class="row" style="gap:8px;margin-top:4px">
                      ${["#5A3FC0", "#17151F", "#E11D48", "#0F766E", "#2563EB"].map(col => `<button class="wl-swatch ${ui.wlColor === col ? "active" : ""}" data-wl-color="${col}" type="button" style="background:${col}" aria-label="Color ${col}"></button>`).join("")}
                      <input type="color" id="wlColorPicker" value="${esc(ui.wlColor)}" style="width:28px;height:28px;border:none;background:none;cursor:pointer" aria-label="Color personalizado"/>
                    </div>
                  </div>
                  <div class="field">
                    <label for="wlRadius">Radio de esquinas (${ui.wlRadius} px)</label>
                    <input class="k-slider" id="wlRadius" type="range" min="4" max="24" step="2" value="${ui.wlRadius}" style="--pct:${(((ui.wlRadius - 4) / 20) * 100).toFixed(0)}%"/>
                  </div>
                </div>
                <label class="row small" style="gap:8px"><input type="checkbox" id="wlHideBrand" ${ui.wlHideBrand ? "checked" : ""}/> Ocultar badge visible de KROWD (modo 100 % marca blanca)</label>
                <div class="stack-sm">
                  <div class="row-between">
                    <span class="xs muted" style="font-weight:600">Código embebible para tu web</span>
                    <button class="btn btn-sm btn-primary" id="wlCopyBtn" type="button">Copiar código</button>
                  </div>
                  <pre class="wl-code-box" id="wlCodeBox">${esc(wlSnippet)}</pre>
                </div>
              </div>

              <div class="wl-preview-shell">
                <div class="wl-preview-browser">
                  <span class="wl-preview-dot"></span><span class="wl-preview-dot"></span><span class="wl-preview-dot"></span>
                  <span>https://${esc(ui.wlDomain || "entradas.turecinto.com")}/checkout</span>
                </div>
                <div class="wl-preview-card" style="border-radius:${ui.wlRadius}px;background:${ui.wlTheme === "dark" ? "#15131C" : "#FFFFFF"};color:${ui.wlTheme === "dark" ? "#F3F1F8" : "#17151F"};border:1px solid ${ui.wlTheme === "dark" ? "#34303F" : "#E6E3EF"}">
                  <div class="row-between">
                    <strong style="font-size:0.95rem">${esc(org.name)}</strong>
                    <span class="xs mono" style="opacity:0.72">${wlEv ? esc(wlEv.date) : ""}</span>
                  </div>
                  <div>
                    <div style="font-family:var(--font-display);font-size:1.25rem;font-weight:800;line-height:1.2">${wlEv ? esc(wlEv.title) : "Selecciona un evento"}</div>
                    <div class="xs" style="opacity:0.75;margin-top:4px">Entrada oficial sin comisiones ocultas · Pago en 1 paso</div>
                  </div>
                  <div class="row-between" style="padding:12px;border-radius:${Math.max(6, ui.wlRadius - 4)}px;background:${ui.wlTheme === "dark" ? "#221F2D" : "#F3F1F8"}">
                    <div>
                      <div class="small" style="font-weight:600">${wlEv && wlEv.ticketTypes[0] ? esc(wlEv.ticketTypes[0].name) : "Entrada General"}</div>
                      <div class="xs" style="opacity:0.72">Disponibilidad inmediata</div>
                    </div>
                    <strong class="mono">${eur(wlPrice)}</strong>
                  </div>
                  <button type="button" style="width:100%;height:42px;border:none;cursor:pointer;font-weight:700;font-size:0.9rem;color:#FFFFFF;background:${esc(ui.wlColor)};border-radius:${Math.max(6, ui.wlRadius - 2)}px">Comprar ahora · ${eur(wlPrice)}</button>
                  <div class="row-between xs" style="opacity:0.68">
                    <span>Apple Pay · Google Pay · Tarjeta · Bizum</span>
                    ${ui.wlHideBrand ? `<span>Pago seguro SSL</span>` : `<span>Powered by KROWD.</span>`}
                  </div>
                </div>
              </div>
            </div>
          `
        ) : (ui.sub === "map" ? `
          <div class="split-main">
            <div class="surface stack">
              <div class="row-between" style="align-items:flex-start">
                <div>
                  <h3>${esc(map.name)}</h3>
                  <div class="xs muted">${esc(activeVenue.name)} · Aforo ${activeVenue.capacity} · <strong>${esc(archMeta.label)}</strong> (${esc(archMeta.sub)})</div>
                </div>
                <div class="row" style="gap:6px">
                  <button class="btn btn-primary btn-sm" id="saveTplBtn" type="button">+ Guardar como plantilla</button>
                  ${tplIds.length > 1 ? `<button class="btn btn-ghost btn-sm" id="delTplBtn" type="button">Eliminar</button>` : ""}
                </div>
              </div>
              <div class="grid-2">
                <div class="field">
                  <label for="orgMapVenueSel">Recinto</label>
                  <select class="select" id="orgMapVenueSel">${org.venues.map(v => `<option value="${v.id}" ${v.id === activeVenue.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select>
                </div>
                <div class="field">
                  <label for="orgMapTplSel">Plantilla guardada (${tplIds.length})</label>
                  <select class="select" id="orgMapTplSel">${tplIds.map(tid => {
                    const tm = state.seatMaps[tid];
                    const ta = SPACE_ARCHETYPES.find(x => x.id === getMapArchetype(tm));
                    return `<option value="${tid}" ${tid === activeTplId ? "selected" : ""}>${esc(tm.name)} (${esc(ta ? ta.label : "Zonas")})</option>`;
                  }).join("")}</select>
                </div>
              </div>
              <div class="stack-sm">
                <div class="xs mono muted">ARQUETIPO FÍSICO DE ESTA PLANTILLA</div>
                <div class="k-arch-pills">
                  ${SPACE_ARCHETYPES.map(a => `<button class="k-arch-pill ${archId === a.id ? "active" : ""}" data-space-arch="${a.id}" type="button">${esc(a.label)}</button>`).join("")}
                </div>
                <div class="xs muted">
                  ${archId === "ga" ? "Pista abierta o tramos de precio (Early Bird, General, VIP). Puedes editar, eliminar o añadir zonas numeradas si lo necesitas."
                    : (archId === "zoned" ? "Combina áreas con aforo independiente (Pista, Galería, Palco) y activa numeración en cualquier zona concreta."
                    : (archId === "theater" ? "Sectores numerados por fila y butaca (Platea, Anfiteatro, Palcos). Edita filas, precios o elimina cualquier bloque."
                    : "Jerarquía completa de estadio: Grada / Sector, Puerta de acceso, Boca, Fila y Butaca. Totalmente editable por bloque."))}
                </div>
              </div>
              <div class="stage-bar">${archId === "stadium" ? "Terreno de juego / Pista central" : (archId === "theater" ? "Escenario · Telón" : "Escenario / Pista")}</div>
              <div class="stack-sm">
                ${map.zones.map((z, zi) => {
                  const zSeats = (map.seats || []).filter(s => s.zoneId === z.id);
                  const showSeats = zSeats.length > 0 && (archMeta.numbered || z.numbered);
                  if (showSeats) {
                    return `
                      <div class="seat-zone">
                        <div class="row-between small" style="flex-wrap:wrap;gap:8px">
                          <div class="row" style="gap:8px">
                            <strong>${esc(z.name)}</strong>
                            ${(archId === "stadium" || z.gate || z.boca) ? `<span class="tag tag-sky">${esc(z.gate || "Puerta 14")} · ${esc(z.boca || "Boca 204")}</span>` : ""}
                            <span class="xs muted">${zSeats.length} asientos</span>
                          </div>
                          <div class="zone-actions">
                            <span class="mono" style="font-weight:700">${eur(z.price)}</span>
                            <button class="btn btn-ghost btn-sm" data-edit-zone="${zi}" type="button">Editar</button>
                            <button class="btn btn-ghost btn-sm" data-del-zone="${zi}" type="button" style="color:var(--danger)">Eliminar</button>
                          </div>
                        </div>
                        <div class="seat-grid" style="grid-template-columns:repeat(${z.cols || 6}, minmax(0,1fr))">
                          ${zSeats.map(s => {
                            const accessTip = (archId === "stadium" || z.gate)
                              ? `${z.name} · ${z.gate || "Puerta 14"} · ${z.boca || "Boca 204"} · Fila ${s.row} · Asiento ${s.num}`
                              : `${z.name} · Fila ${s.row} · Butaca ${s.num}`;
                            return `<button class="seat-btn ${s.status !== "available" ? s.status : ""}" data-edit-seat="${s.id}" title="${esc(accessTip)}" type="button">${s.row}${s.num}</button>`;
                          }).join("")}
                        </div>
                      </div>
                    `;
                  }
                  return `
                    <div class="seat-zone">
                      <div class="row-between" style="flex-wrap:wrap;gap:8px">
                        <div>
                          <div class="row" style="gap:8px">
                            <strong>${esc(z.name)}</strong>
                            ${(z.gate || z.boca) ? `<span class="tag tag-sky">${esc(z.gate || "")}${z.gate && z.boca ? " · " : ""}${esc(z.boca || "")}</span>` : ""}
                          </div>
                          <div class="xs muted">${z.capacity} plazas · ${archId === "ga" ? "Tramo de admisión general" : "Zona libre con aforo"}</div>
                        </div>
                        <div class="zone-actions">
                          <span class="mono small" style="font-weight:700">${eur(z.price)}</span>
                          <button class="btn btn-ghost btn-sm" data-edit-zone="${zi}" type="button">Editar</button>
                          <button class="btn btn-ghost btn-sm" data-del-zone="${zi}" type="button" style="color:var(--danger)">Eliminar</button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join("") || `<p class="small muted">Esta plantilla no tiene zonas todavía. Añade la primera desde el panel derecho.</p>`}
              </div>
            </div>
            <form class="surface stack" id="addZoneForm">
              <h3>${archId === "stadium" ? "Añadir grada / palco" : (archId === "theater" ? "Añadir sector numerado" : (archId === "ga" ? "Añadir tramo o zona" : "Añadir zona o palco"))}</h3>
              <p class="xs muted">Configura libremente aforo, precio, accesos y si la zona es numerada o de pie.</p>
              <div class="field"><label for="znName">Nombre</label><input class="input" id="znName" required placeholder="${archId === "stadium" ? "Ej. Gol Norte / Palco 4" : (archId === "theater" ? "Ej. Platea Central" : (archId === "ga" ? "Ej. Early Bird / General" : "Ej. Palco VIP / Galería"))}"/></div>
              <div class="grid-2">
                <div class="field"><label for="znGate">Puerta (opc.)</label><input class="input mono" id="znGate" value="${archId === "stadium" ? "Puerta 14" : ""}" placeholder="Puerta 14"/></div>
                <div class="field"><label for="znBoca">Boca / Acceso</label><input class="input mono" id="znBoca" value="${archId === "stadium" ? "Boca 204" : ""}" placeholder="Boca 204"/></div>
              </div>
              <label class="row small" style="gap:8px"><input type="checkbox" id="znNumbered" ${archMeta.numbered ? "checked" : ""}/> Zona numerada (con filas y butacas)</label>
              <div class="grid-2">
                <div class="field"><label for="znRows">Filas (si num.)</label><input class="input mono" id="znRows" type="number" min="1" max="8" value="2"/></div>
                <div class="field"><label for="znCols">Butacas / fila</label><input class="input mono" id="znCols" type="number" min="4" max="10" value="6"/></div>
              </div>
              <div class="grid-2">
                <div class="field"><label for="znCap">Plazas (si libre)</label><input class="input mono" id="znCap" type="number" min="10" value="120"/></div>
                <div class="field"><label for="znPr">Precio (€)</label><input class="input mono" id="znPr" type="number" min="1" value="30"/></div>
              </div>
              <button class="btn btn-primary" type="submit">Añadir a la plantilla</button>
            </form>
          </div>
        ` : `
          <div class="split-main">
            <div class="list-clean">
              ${evs.map(ev => `<div class="list-row"><div><strong>${esc(ev.title)}</strong><div class="xs muted mono">${esc(ev.date)} ${esc(ev.time || "")} · ${ev.standard === "ERC-721" ? "Asiento numerado" : "Admisión general / zonas"}</div></div><div class="row">${statusTag(ev.status)}${ev.status === "on_sale" ? `<button class="btn btn-sm" data-postpone-ev="${ev.id}" type="button">Aplazar</button><button class="btn btn-danger btn-sm" data-cancel-ev="${ev.id}" type="button">Cancelar</button>` : ""}</div></div>`).join("")}
            </div>
            <form class="surface stack" id="newEvForm">
              <div>
                <h3>Publicar evento en 30 segundos</h3>
                <p class="xs muted" style="margin-top:2px">Elige espacio y modo preconfigurado; el resto se ajusta solo.</p>
              </div>
              <div class="field"><label for="neT">Título del evento</label><input class="input" id="neT" required placeholder="Ej. Concierto Fin de Gira"/></div>
              <div class="grid-2">
                <div class="field"><label for="neCat">Categoría</label><select class="select" id="neCat"><option value="Música">Música</option><option value="Deporte">Deporte</option><option value="Festivales">Festivales</option><option value="Comedia">Comedia</option><option value="Cultura">Cultura</option></select></div>
                <div class="field"><label for="neVenue">Recinto</label><select class="select" id="neVenue">${org.venues.map(v => `<option value="${v.id}" ${v.id === evVenue.id ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select></div>
              </div>
              <div class="field">
                <label for="neTpl">Plantilla de plano guardada (${evTplIds.length})</label>
                <select class="select" id="neTpl">${evTplIds.map(tid => {
                  const tm = state.seatMaps[tid];
                  const ta = SPACE_ARCHETYPES.find(x => x.id === getMapArchetype(tm));
                  return `<option value="${tid}" ${tid === evTplId ? "selected" : ""}>${esc(tm.name)} · ${esc(ta ? ta.label : "Zonas")}</option>`;
                }).join("")}</select>
              </div>
              <div class="grid-3">
                <div class="field"><label for="neD">Fecha</label><input class="input mono" id="neD" type="date" value="2027-02-20"/></div>
                <div class="field"><label for="neTime">Hora</label><input class="input mono" id="neTime" type="time" value="21:00"/></div>
                <div class="field"><label for="neP">Precio (€)</label><input class="input mono" id="neP" type="number" min="0" value="24"/></div>
              </div>
              <div class="stack-sm">
                <label class="xs muted" style="font-weight:600">Modo de venta</label>
                <div class="k-preset-grid">
                  ${Object.values(EVENT_PRESETS).map(pr => `
                    <button class="k-preset-btn ${ui.newEvPreset === pr.id ? "active" : ""}" data-ev-preset="${pr.id}" type="button">
                      <span class="k-preset-title">${esc(pr.title)}</span>
                      <span class="k-preset-desc">${esc(pr.desc)}</span>
                    </button>
                  `).join("")}
                </div>
              </div>
              <details class="k-adv-box">
                <summary>Personalizar reglas avanzadas (opcional)</summary>
                <div class="k-adv-body">
                  <div class="grid-2">
                    <div class="field"><label for="neTtName">Tipo de entrada</label><input class="input" id="neTtName" value="General"/></div>
                    <div class="field"><label for="neQuota">Cupo total</label><input class="input mono" id="neQuota" type="number" min="10" value="400"/></div>
                  </div>
                  <div class="grid-2">
                    <div class="field"><label for="neLim">Límite / persona</label><input class="input mono" id="neLim" type="number" min="1" max="10" value="${activePreset.maxPerUser}"/></div>
                    <div class="field"><label for="neVis">Visibilidad</label><select class="select" id="neVis"><option value="public" ${activePreset.visibility === "public" ? "selected" : ""}>Pública</option><option value="presale" ${activePreset.visibility === "presale" ? "selected" : ""}>Preventa Fan+</option><option value="hidden" ${activePreset.visibility === "hidden" ? "selected" : ""}>Oculta con enlace</option></select></div>
                  </div>
                  <div class="field"><label for="neArt">Artista vinculado</label><select class="select" id="neArt"><option value="">Sin artista</option>${state.artists.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join("")}</select></div>
                  <label class="row small" style="gap:8px"><input type="checkbox" id="neNom" ${activePreset.nominal ? "checked" : ""}/> Entrada nominal (requiere DNI verificado)</label>
                </div>
              </details>
              <button class="btn btn-primary" type="submit">Publicar evento</button>
            </form>
          </div>
        `)}
      `;
    } else if (ui.tab === "org-rules") {
      const p = org.defaultPolicy, sim = calcSplit(ui.simNom, ui.simRes, org);
      const mems = state.memberships.filter(m => m.orgId === org.id);
      const orgAucs = state.auctions.filter(a => a.orgId === org.id);
      const memWaitlist = state.memWaitlist || [
        { id: "mw-1", fanId: "fan-3", name: "Pau Vidal", tier: "Explorer", since: "Nov 2026" },
        { id: "mw-2", fanId: "fan-6", name: "Núria Martí", tier: "Insider", since: "Oct 2026" }
      ];
      body = `
        <div class="page-head"><h1>Reventa, subastas y abonos</h1></div>
        <div class="split-main">
          <div class="surface stack">
            <div>
              <h3>Reglas anti-especulación por defecto</h3>
              <p class="xs muted" style="margin-top:2px">Aplica un modo en un clic o despliega los ajustes avanzados.</p>
            </div>
            <div class="k-preset-grid">
              ${Object.values(EVENT_PRESETS).map(pr => `
                <button class="k-preset-btn ${p.resaleEnabled === pr.policy.resaleEnabled && p.exclusiveListEnabled === pr.policy.exclusiveListEnabled ? "active" : ""}" data-pol-preset="${pr.id}" type="button">
                  <span class="k-preset-title">${esc(pr.title)}</span>
                  <span class="k-preset-desc">${esc(pr.desc)}</span>
                </button>
              `).join("")}
            </div>
            <details class="k-adv-box">
              <summary>Personalizar reglas al detalle</summary>
              <div class="k-adv-body">
                <div class="list-clean">
                  <label class="list-row"><span>Reventa oficial activa ${tipHtml("Reventa controlada", "Permite a tus fans revender dentro de KROWD respetando tus límites de precio y royalties automáticos.", "left")}</span><input type="checkbox" data-pol="resaleEnabled" ${p.resaleEnabled ? "checked" : ""}/></label>
                  <label class="list-row"><span>Regalo a contactos ${tipHtml("Transferencia sin coste", "Autoriza ceder una entrada gratis a un amigo verificado sin pasar por el mercado secundario.", "left")}</span><input type="checkbox" data-pol="giftEnabled" ${p.giftEnabled ? "checked" : ""}/></label>
                  <label class="list-row"><span>Comisión abusiva por tramos ${tipHtml("Freno anti-especulación", "Si alguien intenta revender por encima del precio nominal, la comisión escala de forma punitiva.", "left")}</span><input type="checkbox" data-pol="tieredPenalty" ${p.tieredPenalty ? "checked" : ""}/></label>
                  <label class="list-row"><span>Devolución voluntaria al organizer ${tipHtml("Retorno a taquilla", "Permite al comprador devolver la entrada al organizador (85 %) para recolocarla.", "left")}</span><input type="checkbox" data-pol="returnToOrgEnabled" ${p.returnToOrgEnabled ? "checked" : ""}/></label>
                  <label class="list-row"><span>Lista de espera exclusiva (Fan+)</span><input type="checkbox" data-pol="exclusiveListEnabled" ${p.exclusiveListEnabled ? "checked" : ""}/></label>
                </div>
                <div class="grid-2">
                  <div class="field"><label for="polMaxPct">Tope máximo de reventa</label><select class="select" id="polMaxPct"><option value="100" ${(p.maxResalePct || 100) === 100 ? "selected" : ""}>100 % (precio nominal)</option><option value="110" ${p.maxResalePct === 110 ? "selected" : ""}>110 % (+10 %)</option><option value="120" ${p.maxResalePct === 120 ? "selected" : ""}>120 % (+20 %)</option></select></div>
                  <div class="field"><label for="polLockH">Bloqueo antes del evento</label><select class="select" id="polLockH"><option value="12" ${p.lockHoursBefore === 12 ? "selected" : ""}>12 horas antes</option><option value="24" ${(p.lockHoursBefore || 24) === 24 ? "selected" : ""}>24 horas antes</option><option value="48" ${p.lockHoursBefore === 48 ? "selected" : ""}>48 horas antes</option></select></div>
                </div>
              </div>
            </details>
          </div>
          <div class="surface stack">
            <h3>Simulador de reventa</h3>
            <div class="grid-2">
              <div class="field"><label for="sNom">Nominal (€)</label><input class="input mono" id="sNom" type="number" value="${ui.simNom}"/></div>
              <div class="field"><label for="sRes">Reventa (€)</label><input class="input mono" id="sRes" type="number" value="${ui.simRes}"/></div>
            </div>
            <div class="list-clean small">
              <div class="list-row"><span>Vendedor</span><strong class="mono">${eur(sim.seller)}</strong></div>
              <div class="list-row"><span>${esc(org.name)}</span><strong class="mono">${eur(sim.oRoy)}</strong></div>
              <div class="list-row"><span>KROWD</span><span class="mono">${eur(sim.pFee)}</span></div>
            </div>
          </div>
        </div>

        <div class="split-main" style="margin-top:24px">
          <div class="surface stack-sm">
            <h3>Subastas activas (${orgAucs.length})</h3>
            <div class="list-clean">
              ${orgAucs.map(a => `<div class="list-row"><div><strong>${esc(a.title)}</strong><div class="xs muted">${esc(a.format)} · ${esc(a.currency)} · ${a.bids.length} pujas</div></div><span class="mono small">${a.currency === "EUR" ? eur(a.currentBid ?? a.startPrice) : `${a.currentBid ?? a.startPrice} Krowdies`}</span></div>`).join("") || `<p class="xs muted">Aún no has creado subastas.</p>`}
            </div>
          </div>
          <form class="surface stack" id="newAucForm">
            <h3>Crear nueva subasta</h3>
            <div class="field"><label for="naTitle">Artículo o experiencia</label><input class="input" id="naTitle" required placeholder="Ej. Acceso backstage + 2 entradas VIP"/></div>
            <div class="grid-2">
              <div class="field"><label for="naFmt">Formato</label><select class="select" id="naFmt"><option value="english">Inglesa (ascendente)</option><option value="dutch">Holandesa (descendente)</option><option value="sealed">Sellada (puja oculta)</option></select></div>
              <div class="field"><label for="naCur">Moneda</label><select class="select" id="naCur"><option value="EUR">Euros (€)</option><option value="KWD">Krowdies</option></select></div>
            </div>
            <div class="field"><label for="naPrice">Precio inicial</label><input class="input mono" id="naPrice" type="number" min="1" value="90"/></div>
            <button class="btn btn-primary" type="submit">Publicar subasta</button>
          </form>
        </div>

        <div class="split-main" style="margin-top:24px">
          <div class="surface stack-sm">
            <h3>Abonos de socio (${mems.length})</h3>
            <div class="list-clean">
              ${mems.map(m => `<div class="list-row"><div><strong>${esc(getFan(m.ownerFanId).name)}</strong> <span class="xs muted mono">${esc(m.id)} · ${esc(m.seatLabel)} · ${esc(m.status)}</span></div><div class="row">${m.status === "active" ? `<button class="btn btn-sm" data-mact="retain" data-mid="${m.id}" type="button">Retirar</button>` : `<button class="btn btn-primary btn-sm" data-mact="restore" data-mid="${m.id}" type="button">Devolver</button>`}<button class="btn btn-danger btn-sm" data-mact="burn" data-mid="${m.id}" type="button">Quemar</button></div></div>`).join("") || `<p class="xs muted">Este recinto aún no tiene abonos emitidos.</p>`}
            </div>
            <h4 style="margin-top:14px">Lista de espera de abonos (${memWaitlist.length})</h4>
            <div class="list-clean">
              ${memWaitlist.map(w => `<div class="list-row small"><div><strong>${esc(w.name)}</strong> <span class="tag">${esc(w.tier)}</span><div class="xs muted">En espera desde ${esc(w.since)}</div></div><button class="btn btn-primary btn-sm" data-assign-mem="${w.id}" type="button">Asignar abono</button></div>`).join("")}
            </div>
          </div>
          <form class="surface stack" id="newMemForm">
            <h3>Emitir nuevo abono</h3>
            <div class="field"><label for="nmName">Nombre del abono</label><input class="input" id="nmName" required value="Abono Temporada 2026-27"/></div>
            <div class="field"><label for="nmSeat">Localidad fija</label><input class="input" id="nmSeat" required placeholder="Ej. Tribuna Central · Fila C · Asiento 12"/></div>
            <div class="grid-2">
              <div class="field"><label for="nmPer">Periodicidad</label><select class="select" id="nmPer"><option value="Anual">Anual (30 d gracia)</option><option value="Mensual">Mensual (7 d gracia)</option></select></div>
              <div class="field"><label for="nmFee">Cuota (€)</label><input class="input mono" id="nmFee" type="number" min="10" value="195"/></div>
            </div>
            <button class="btn btn-primary" type="submit">Emitir abono al socio</button>
          </form>
        </div>
      `;
    } else if (ui.tab === "org-rewards") {
      const orgRews = state.rewards.filter(r => r.providerId === org.id || r.providerName === org.name);
      const orgEvs = state.events.filter(e => e.orgId === org.id);
      body = `
        <div class="page-head"><h1>Recompensas, recuerdos y momentos</h1></div>
        <div class="split-main">
          <div class="surface stack-sm">
            <h3>Catálogo activo de ${esc(org.name)} (${orgRews.length})</h3>
            <div class="list-clean">
              ${orgRews.map(r => `<div class="list-row"><div><strong>${esc(r.title)}</strong><div class="xs muted">${esc(r.kind || "Recompensa")} · Nivel ${esc(r.minTier)}+ · Quedan ${r.stock}</div></div><span class="mono small">${r.costKwd} Krowdies</span></div>`).join("") || `<p class="xs muted">Publica tu primera recompensa para premiar la recurrencia.</p>`}
            </div>
          </div>
          <form class="surface stack" id="orgRewForm">
            <h3>Publicar recompensa (Krowdies)</h3>
            <div class="field"><label for="orTitle">Título</label><input class="input" id="orTitle" required placeholder="Ej. Acceso rápido sin cola para 2"/></div>
            <div class="grid-2">
              <div class="field"><label for="orKind">Tipo</label><select class="select" id="orKind"><option value="Acceso exclusivo">Acceso exclusivo</option><option value="Descuento">Descuento</option><option value="Objeto físico">Objeto físico</option><option value="Experiencia">Experiencia</option><option value="Coleccionable">Coleccionable</option></select></div>
              <div class="field"><label for="orTier">Nivel mínimo</label><select class="select" id="orTier"><option value="Explorer">Explorer+</option><option value="Fan">Fan+</option><option value="Elite">Elite+</option><option value="Insider">Insider</option></select></div>
            </div>
            <div class="grid-2">
              <div class="field"><label for="orCost">Coste (Krowdies)</label><input class="input mono" id="orCost" type="number" min="10" value="150"/></div>
              <div class="field"><label for="orStock">Unidades</label><input class="input mono" id="orStock" type="number" min="1" value="30"/></div>
            </div>
            <button class="btn btn-primary" type="submit">Publicar en catálogo</button>
          </form>
        </div>
        <form class="surface stack" id="orgColForm" style="margin-top:24px;max-width:760px">
          <h3>Subir recuerdo de asistencia o momento coleccionable</h3>
          <p class="xs muted">KROWD guarda la imagen y la entrega automáticamente a los asistentes validados en puerta, sin pasos técnicos.</p>
          <div class="grid-2">
            <div class="field"><label for="ocType">Formato</label><select class="select" id="ocType"><option value="poap">Recuerdo de asistencia (para todos los asistentes)</option><option value="moment">Momento edición limitada (sorteo o venta con royalty)</option></select></div>
            <div class="field"><label for="ocEv">Evento asociado</label><select class="select" id="ocEv">${orgEvs.map(e => `<option value="${e.id}">${esc(e.title)}</option>`).join("")}</select></div>
          </div>
          <div class="field"><label for="ocTitle">Título del recuerdo o momento</label><input class="input" id="ocTitle" required placeholder="Ej. Bis acústico en directo · Sala Apolo"/></div>
          <label class="row small" style="gap:8px"><input type="checkbox" required/> Declaro contar con los derechos de imagen necesarios para publicar este contenido.</label>
          <button class="btn btn-primary" type="submit" style="width:fit-content">Guardar recuerdo en el evento</button>
        </form>
      `;
    } else if (ui.tab === "org-crm") {
      const bl = org.blacklist || [{ id: "bl-1", name: "Cuenta bot #8912", reason: "Intento de compra masiva automatizada", date: "2026-11-28" }];
      const antiSw = org.antiSeatWaste !== false;
      body = `
        <div class="page-head"><h1>CRM agregado y seguridad del recinto</h1></div>
        <div class="kpi-grid">
          ${kpiCardHtml({ label: "Asistentes únicos", val: "3.420", trend: "+14%", positive: true, icon: mobIconSvg("community"), pts: [22, 26, 30, 34] })}
          ${kpiCardHtml({ label: "Recurrencia 90d", val: "64%", trend: "+6%", positive: true, icon: mobIconSvg("analytics"), pts: [48, 54, 59, 64] })}
          ${kpiCardHtml({ label: "Consentimiento marketing", val: "71%", sub: "RGPD revocable", icon: mobIconSvg("plan"), pts: [65, 67, 69, 71] })}
          ${kpiCardHtml({ label: "Tasa no-show", val: "4,8%", trend: "-2,1%", positive: true, icon: mobIconSvg("rules"), pts: [9, 7, 6, 5] })}
        </div>
        <div class="grid-2">
          <div class="surface stack-sm">
            <h3>Demografía agregada (sin exponer datos privados)</h3>
            <div class="list-clean small">
              <div class="list-row"><span>18 – 24 años</span><strong class="mono">34 %</strong></div>
              <div class="list-row"><span>25 – 34 años</span><strong class="mono">42 %</strong></div>
              <div class="list-row"><span>35 – 44 años</span><strong class="mono">17 %</strong></div>
              <div class="list-row"><span>45+ años</span><strong class="mono">7 %</strong></div>
              <div class="list-row"><span>Ciudad principal</span><strong>Barcelona (78 %) · Girona (9 %) · Madrid (6 %)</strong></div>
            </div>
            <label class="list-row" style="margin-top:10px;border-top:1px solid var(--border);padding-top:12px">
              <span><strong>Control anti-seat-waste</strong><div class="xs muted">Reduce prioridad en preventas tras 2 ausencias injustificadas seguidas.</div></span>
              <input type="checkbox" id="orgAntiSw" ${antiSw ? "checked" : ""}/>
            </label>
          </div>
          <div class="surface stack">
            <h3>Blacklist del recinto (${bl.length})</h3>
            <p class="xs muted">Las cuentas bloqueadas no pueden comprar entradas ni acceder por puerta en ${esc(org.name)}.</p>
            <div class="list-clean">
              ${bl.map(b => `<div class="list-row small"><div><strong>${esc(b.name)}</strong><div class="xs muted">${esc(b.reason)} · ${esc(b.date)}</div></div><button class="btn btn-ghost btn-sm" data-unban="${b.id}" type="button">Quitar</button></div>`).join("") || `<p class="xs muted">Ninguna cuenta bloqueada.</p>`}
            </div>
            <form class="stack-sm" id="addBanForm" style="padding-top:8px;border-top:1px solid var(--border)">
              <div class="grid-2">
                <input class="input" id="banName" required placeholder="Usuario o correo"/>
                <input class="input" id="banReason" required placeholder="Motivo (ej. conducta indebida)"/>
              </div>
              <button class="btn btn-danger btn-sm" type="submit" style="width:fit-content">Bloquear en este recinto</button>
            </form>
          </div>
        </div>
      `;
    } else if (ui.tab === "org-team") {
      const orgEvs = state.events.filter(e => e.orgId === org.id);
      body = `
        <div class="page-head"><h1>Equipo y artistas</h1></div>
        <div class="grid-2">
          <div class="surface stack">
            <h3>Miembros del equipo (${org.team.length})</h3>
            <div class="list-clean">${org.team.map(m => `<div class="list-row"><div><strong>${esc(m.name)}</strong><div class="xs muted">${esc(m.email)}</div></div><span class="tag">${esc(m.role)}</span></div>`).join("")}</div>
            <form class="stack-sm" id="inviteTeamForm" style="padding-top:10px;border-top:1px solid var(--border)">
              <div class="small" style="font-weight:700">Invitar miembro</div>
              <div class="grid-2">
                <input class="input" id="tmName" required placeholder="Nombre"/>
                <input class="input" id="tmMail" type="email" required placeholder="correo@recinto.com"/>
              </div>
              <div class="row" style="gap:8px">
                <select class="select" id="tmRole" style="flex:1"><option value="Admin">Admin</option><option value="Finanzas">Finanzas</option><option value="Marketing">Marketing</option><option value="Staff">Staff de puerta</option></select>
                <button class="btn btn-primary btn-sm" type="submit">Enviar invitación</button>
              </div>
            </form>
          </div>
          <div class="surface stack">
            <h3>Artistas y acuerdos de reparto</h3>
            <div class="list-clean">${state.artists.map(a => `<div class="list-row"><div><strong>${esc(a.name)}</strong><div class="xs muted">${a.splits[0].externalPayout ? "Pago externo" : `${a.splits[0].primaryPct}% primaria · ${a.splits[0].secondaryPct}% secundario`}</div></div><span class="tag ${a.splits[0].accepted ? "tag-ok" : "tag-warn"}">${a.splits[0].accepted ? "Aceptado" : "Pendiente"}</span></div>`).join("")}</div>
            <form class="stack-sm" id="inviteArtForm" style="padding-top:10px;border-top:1px solid var(--border)">
              <div class="small" style="font-weight:700">Invitar artista a un evento</div>
              <div class="grid-2">
                <select class="select" id="iaArt">${state.artists.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join("")}</select>
                <select class="select" id="iaEv">${orgEvs.map(e => `<option value="${e.id}">${esc(e.title)}</option>`).join("")}</select>
              </div>
              <div class="grid-2">
                <input class="input mono" id="iaPrim" type="number" min="0" max="95" value="65" placeholder="% primaria"/>
                <input class="input mono" id="iaSec" type="number" min="0" max="50" value="10" placeholder="% secundario"/>
              </div>
              <button class="btn btn-primary btn-sm" type="submit">Enviar propuesta de reparto</button>
            </form>
          </div>
        </div>
      `;
    } else if (ui.tab === "org-comm") {
      body = renderCommunityView("organizer");
    } else {
      const plans = state.platformConfig.plans;
      const curPl = getPlan(org.plan);
      const isAnn = ui.billingCycle === "annual";
      const mult = ui.orgPlanSimPeriod === "annual" ? 12 : (ui.orgPlanSimPeriod === "quarterly" ? 3 : 1);
      const periodLbl = ui.orgPlanSimPeriod === "annual" ? "al año" : (ui.orgPlanSimPeriod === "quarterly" ? "al trimestre" : "al mes");
      const tixM = ui.orgPlanSimTix;
      const px = ui.orgPlanSimPx;
      const calcPlanPeriod = (pl) => {
        const subM = pl.monthlyEur === 0 ? 0 : (isAnn ? Math.round(pl.monthlyEur * 0.8) : pl.monthlyEur);
        const fixedTotal = subM * mult;
        const varTotal = Math.round((tixM * px * (pl.feePct / 100) + tixM * pl.feeFixedEur) * mult);
        const total = fixedTotal + varTotal;
        const perTicket = total / Math.max(1, tixM * mult);
        return { subM, fixedTotal, varTotal, total, perTicket };
      };
      const costs = plans.map(pl => ({ pl, ...calcPlanPeriod(pl) }));
      const bestCost = costs.reduce((a, b) => (b.total < a.total ? b : a), costs[0]);
      const curCost = costs.find(c => c.pl.id === org.plan) || costs[0];
      const saveVsCur = Math.max(0, curCost.total - bestCost.total);
      const usagePct = Math.min(100, Math.round((org.ticketsThisMonth / curPl.limitTicketsMonth) * 100));
      const planDetails = {
        free: {
          sub: "Ideal para salas locales y ciclos emergentes",
          feats: [
            "Hasta 1.000 entradas emitidas al mes",
            "Plantillas de plano básicas (Pista y Zonas)",
            "Reventa oficial al 100 % nominal + QR offline",
            "Analítica estándar (sin edición de paneles)",
            "App de control de acceso Staff incluida",
            "Cobro anticipado Bronze (30 %) tras KYB"
          ]
        },
        pro: {
          sub: "Para salas recurrentes, teatros y clubes activos",
          feats: [
            "Hasta 15.000 entradas al mes con comisión reducida",
            "Plantillas ilimitadas (Teatro, Estadio con Puerta/Boca)",
            "Abonos de temporada, SeatShare y 3 formatos de subasta",
            "Analítica editable: hasta 3 vistas guardadas + CSV/JSON",
            "Recompensas en Krowdies y listas prioritarias Fan+",
            "Cobro anticipado hasta Gold (100 %) según reputación"
          ]
        },
        enterprise: {
          sub: "Estadios, grandes festivales y grupos multi-recinto",
          feats: [
            "Entradas ilimitadas y comisión mínima negociable",
            "Multi-recinto, checkout embebible white-label y API",
            "Analítica avanzada: hasta 5 vistas personalizadas",
            "Sala de espera virtual de alta concurrencia + anti-bots",
            "Soporte dedicado 24/7 en día de evento y SLA 99,9 %",
            "Liquidación inmediata Gold 100 % y cuenta dedicada"
          ]
        }
      };
      const tixPct = Math.min(100, Math.max(0, ((tixM - 200) / (150000 - 200)) * 100)).toFixed(1);
      const pxPct = Math.min(100, Math.max(0, ((px - 10) / (300 - 10)) * 100)).toFixed(1);
      body = `
        <div class="page-head">
          <div>
            <h1>Planes y simulador de costes</h1>
          </div>
          <div class="seg-tabs" role="tablist" aria-label="Ciclo de facturación">
            <button class="seg-btn ${!isAnn ? "active" : ""}" data-billing="monthly" type="button">Mensual</button>
            <button class="seg-btn ${isAnn ? "active" : ""}" data-billing="annual" type="button">Anual (-20 %)</button>
          </div>
        </div>

        <div class="surface row-between" style="margin-bottom:20px;flex-wrap:wrap;gap:14px">
          <div style="flex:1;min-width:220px">
            <div class="row" style="gap:8px">
              <span class="tag tag-accent">Plan actual: ${esc(curPl.name)}</span>
              <span class="xs mono muted">${org.ticketsThisMonth.toLocaleString("es-ES")} / ${curPl.limitTicketsMonth.toLocaleString("es-ES")} entradas este mes (${usagePct} %)</span>
            </div>
            <div class="bar-track" style="margin-top:10px;max-width:460px"><div class="bar-fill" style="width:${usagePct}%"></div></div>
          </div>
          <div class="xs muted">Comisión activa: <strong class="mono">${curPl.feePct} % + ${eur(curPl.feeFixedEur)}</strong> / entrada</div>
        </div>

        <section class="plan-sim-card" style="margin-bottom:24px" aria-label="Simulador de costes y ahorro">
          <div class="row-between" style="flex-wrap:wrap;gap:10px">
            <div>
              <h3>Simulador de costes y ahorro</h3>
              <p class="xs muted" style="margin-top:2px">Ajusta tu volumen mensual y precio medio (hasta 150.000 entradas y 300 €) o escribe la cifra exacta.</p>
            </div>
            <div class="seg-tabs" role="tablist" aria-label="Periodo de simulación">
              <button class="seg-btn ${ui.orgPlanSimPeriod === "monthly" ? "active" : ""}" data-sim-period="monthly" type="button">Mensual</button>
              <button class="seg-btn ${ui.orgPlanSimPeriod === "quarterly" ? "active" : ""}" data-sim-period="quarterly" type="button">Trimestral</button>
              <button class="seg-btn ${ui.orgPlanSimPeriod === "annual" ? "active" : ""}" data-sim-period="annual" type="button">Anual</button>
            </div>
          </div>

          <div class="grid-2">
            <div class="stack-sm">
              <div class="row-between small">
                <span>Volumen estimado / mes</span>
                <label class="plan-sim-num-wrap">
                  <input class="plan-sim-num" id="orgPlanSimTixNum" type="number" min="200" max="500000" step="100" value="${tixM}" aria-label="Entradas al mes"/>
                  <span class="xs muted">entradas</span>
                </label>
              </div>
              <input class="k-slider" id="orgPlanSimTix" type="range" min="200" max="150000" step="500" value="${Math.min(150000, tixM)}" style="--pct:${tixPct}%"/>
            </div>
            <div class="stack-sm">
              <div class="row-between small">
                <span>Precio medio de entrada</span>
                <label class="plan-sim-num-wrap">
                  <input class="plan-sim-num" id="orgPlanSimPxNum" type="number" min="5" max="1000" step="1" value="${px}" aria-label="Precio medio en euros"/>
                  <span class="xs muted">€</span>
                </label>
              </div>
              <input class="k-slider" id="orgPlanSimPx" type="range" min="10" max="300" step="2" value="${Math.min(300, px)}" style="--pct:${pxPct}%"/>
            </div>
          </div>

          <div class="plan-cmp-grid" id="planSimGrid">
            ${costs.map(c => {
              const isBest = c.pl.id === bestCost.pl.id;
              const diffVsCur = curCost.total - c.total;
              return `
                <div class="plan-cmp-col ${isBest ? "is-best" : ""}" data-psim-col="${c.pl.id}">
                  <div class="row-between">
                    <strong>Plan ${esc(c.pl.name)}</strong>
                    <span class="tag ${isBest ? "tag-ok" : ""}" data-psim-badge="${c.pl.id}">${isBest ? "Óptimo" : (c.pl.id === org.plan ? "Tu plan" : "Comparativa")}</span>
                  </div>
                  <div class="plan-cmp-total mono" data-psim-total="${c.pl.id}">${c.total.toLocaleString("es-ES")} €</div>
                  <div class="xs muted" data-psim-sub="${c.pl.id}">Total ${periodLbl} · ${eur(c.perTicket)} / entrada</div>
                  <div class="xs muted" data-psim-break="${c.pl.id}">Cuota ${c.fixedTotal.toLocaleString("es-ES")} € + Fees ${c.varTotal.toLocaleString("es-ES")} €</div>
                  <div class="xs" style="font-weight:600;color:${diffVsCur > 0 ? "var(--ok)" : "var(--ink-muted)"}" data-psim-save="${c.pl.id}">
                    ${c.pl.id === org.plan ? "Referencia (tu plan actual)" : (diffVsCur > 0 ? `Ahorras ${diffVsCur.toLocaleString("es-ES")} € ${periodLbl}` : `+${Math.abs(diffVsCur).toLocaleString("es-ES")} € frente a tu plan`)}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
          <div class="xs muted" id="psimVerdict">
            ${saveVsCur > 0
              ? `Con ${tixM.toLocaleString("es-ES")} entradas/mes a ${px} €, cambiar a <strong>${esc(bestCost.pl.name)}</strong> te ahorra <strong>${saveVsCur.toLocaleString("es-ES")} € ${periodLbl}</strong>.`
              : `Con ${tixM.toLocaleString("es-ES")} entradas/mes a ${px} €, tu plan actual (<strong>${esc(curPl.name)}</strong>) ya es la opción más económica.`}
          </div>
        </section>

        <div class="grid-3">
          ${costs.map(c => {
            const pl = c.pl;
            const det = planDetails[pl.id] || { sub: "", feats: [] };
            const isCur = org.plan === pl.id;
            return `
              <article class="plan-rich-card ${isCur ? "is-current" : ""}">
                <div>
                  <div class="row-between">
                    <h3>${esc(pl.name)}</h3>
                    ${isCur ? `<span class="tag tag-accent">Plan activo</span>` : (pl.id === bestCost.pl.id ? `<span class="tag tag-ok">Recomendado</span>` : "")}
                  </div>
                  <p class="xs muted" style="margin-top:4px">${esc(det.sub)}</p>
                </div>
                <div>
                  <div class="mono" style="font-size:1.7rem;font-weight:800;line-height:1">${c.subM} €<span class="xs muted" style="font-weight:500">/mes${isAnn && pl.monthlyEur > 0 ? " (fact. anual)" : ""}</span></div>
                  <div class="xs muted" style="margin-top:6px">Comisión: <strong class="mono">${pl.feePct} % + ${eur(pl.feeFixedEur)}</strong> / entrada</div>
                </div>
                <ul class="plan-feat-list">
                  ${det.feats.map(ft => `<li><span class="plan-feat-check">✓</span><span>${esc(ft)}</span></li>`).join("")}
                </ul>
                <button class="btn ${isCur ? "" : "btn-primary"}" data-pplan="${pl.id}" ${isCur ? "disabled" : ""} type="button">${isCur ? "Tu plan actual" : `Cambiar a ${pl.name}`}</button>
              </article>
            `;
          }).join("")}
        </div>
      `;
    }
    const orgMobGroups = [
      { id: "org-overview", label: "Resumen", icon: "org-overview" },
      { id: "org-analytics", label: "Analítica", icon: "org-analytics" },
      { id: "org-events", label: "Eventos", icon: "org-events" },
      {
        groupId: "org-grp-comm",
        label: "Comunidad",
        icon: "org-comm",
        align: "right",
        items: [
          { id: "org-comm", label: "Comunidad" },
          { id: "org-rewards", label: "Recompensas y recuerdos" },
          { id: "org-crm", label: "CRM y seguridad" }
        ]
      },
      {
        groupId: "org-grp-cfg",
        label: "Config.",
        icon: "org-rules",
        align: "right",
        items: [
          { id: "org-rules", label: "Reventa, subastas y abonos" },
          { id: "org-team", label: "Equipo y artistas" },
          { id: "org-plan", label: "Plan y facturación" }
        ]
      }
    ];
    return renderWorkspace("Organizer", sel, nav, body, orgMobGroups);
  }

  function renderArtistApp() {
    const art = getArtist();
    const sel = `
      <div class="ws-identity-card">
        ${art.id === "art-1"
          ? `<img class="avatar avatar-sm" src="./assets/event-music-1.jpg" alt="${esc(art.name)}"/>`
          : `<span class="avatar avatar-sm avatar-initials" style="background:#CBB8FF;color:#17151F">${esc(art.name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase())}</span>`}
        <div class="ws-id-body">
          <div class="small name-with-badge" style="font-weight:700"><span class="ws-id-name">${esc(art.name)}</span>${tierBadgeHtml(art.badge || "Gold", { size: "sm" })}</div>
          <div class="xs muted">${esc(art.genre)}</div>
        </div>
      </div>
    `;
    const nav = [
      { id: "art-splits", label: "Eventos y reparto" },
      { id: "art-analytics", label: "Analítica e ingresos" },
      { id: "art-feed", label: "Comunidad" },
      { id: "art-comm", label: "Premios (Krowdies)" },
      { id: "art-profile", label: "Perfil y encuestas" }
    ];
    let body = "";
    if (ui.tab === "art-feed") {
      body = renderCommunityView("artist");
    } else if (ui.tab === "art-analytics") {
      const artEvs = state.events.filter(e => (e.artistIds || []).includes(art.id));
      const evs = ui.anArtEvId === "all" ? artEvs : artEvs.filter(e => e.id === ui.anArtEvId);
      const sp0 = art.splits[0] || { primaryPct: 60, secondaryPct: 5 };
      const grossAll = evs.reduce((acc, ev) => acc + ev.ticketTypes.reduce((a, b) => a + b.sold * b.price, 0), 0);
      const myEarn = Math.round(grossAll * ((sp0.primaryPct || 60) / 100));
      const myRoy = Math.round(grossAll * 0.045);
      const ser = rangeSeries(Math.max(900, myEarn + myRoy), ui.dateFrom, ui.dateTo);
      const topFans = [...state.fans].sort((a, b) => b.eventsAttended - a.eventsAttended).slice(0, 4);
      const policy = getAnalyticsPolicy("artist", null);
      const activeView = getActiveAnView("artist", policy);
      const editing = ui.anEditMode;
      const renderArtPanel = (item) => {
        const fl = item.fields || {};
        if (item.id === "gauge") {
          return `
            <section class="an-hero-gauge">
              ${fl.leftKpi !== false ? `
                <div class="an-hero-side">
                  <span class="an-hero-kicker">Tus ingresos estimados (Split ${sp0.primaryPct || 60}%)</span>
                  <div class="an-hero-big">${eur(Math.round(myEarn * ser.f))}</div>
                  ${fl.trendPill !== false ? `<span class="an-hero-pill pos">↑ +22,4% vs gira anterior</span>` : ""}
                  <div class="xs" style="color:#B3AEC2">${art.followers.toLocaleString("es-ES")} seguidores verificados</div>
                </div>
              ` : `<div></div>`}
              ${anRadialGaugeSvg(91, "Asistencia real", "0%", "100%")}
              ${fl.rightKpi !== false ? `
                <div class="an-hero-side right">
                  <span class="an-hero-kicker">Royalties de reventa</span>
                  <div class="an-hero-big">${eur(Math.round(myRoy * ser.f))}</div>
                  ${fl.trendPill !== false ? `<span class="an-hero-pill">Split secundario ${sp0.secondaryPct || 5}%</span>` : ""}
                  <div class="xs" style="color:#B3AEC2">Cobro directo sin intermediarios</div>
                </div>
              ` : `<div></div>`}
            </section>
          `;
        }
        if (item.id === "kpis") {
          const cards = [
            fl.gross !== false ? kpiCardHtml({ label: "Ingresos primaria", val: eur(Math.round(myEarn * ser.f)), trend: "+22,4%", positive: true, icon: mobIconSvg("analytics"), pts: ser.curr }) : "",
            fl.resale !== false ? kpiCardHtml({ label: "Royalties reventa", val: eur(Math.round(myRoy * ser.f)), trend: "+14,1%", positive: true, icon: mobIconSvg("resale"), pts: [14, 18, 22, 29] }) : "",
            fl.retention !== false ? kpiCardHtml({ label: "Seguidores", val: art.followers.toLocaleString("es-ES"), trend: "+8,6%", positive: true, icon: mobIconSvg("community"), pts: [60, 68, 75, 84] }) : "",
            fl.tickets !== false ? kpiCardHtml({ label: "Eventos en cartera", val: String(evs.length), sub: "Activos y pasados", icon: mobIconSvg("tickets"), pts: [1, 2, 3, evs.length] }) : ""
          ].filter(Boolean);
          return `<div class="kpi-grid" style="margin:0">${cards.join("")}</div>`;
        }
        if (item.id === "spline") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between"><h3>Evolución de tus liquidaciones</h3><span class="xs muted">${esc(ser.label)}</span></div>
              ${anDualSplineSvg(ser.labels, ser.curr, ser.prev, ui.compare, "€")}
            </div>
          `;
        }
        if (item.id === "heatmap") {
          return `<div class="an-card" style="height:100%"><div class="row-between"><div><h3>Picos de compra de tus fans</h3><div class="xs muted">Franjas de mayor actividad</div></div><span class="tag tag-sky">Vie–Sáb 20h</span></div>${anHeatmapHtml(3)}</div>`;
        }
        if (item.id === "channels") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between"><h3>Origen de tus ingresos</h3><span class="mono xs muted">Split automático</span></div>
              <div class="an-seg-bar">
                <div class="an-seg-piece an-seg-c1" style="width:78%" data-an-tip="Venta primaria: 78% (${eur(Math.round(myEarn * ser.f))})"></div>
                <div class="an-seg-piece an-seg-c2" style="width:16%" data-an-tip="Royalties reventa: 16% (${eur(Math.round(myRoy * ser.f))})"></div>
                <div class="an-seg-piece an-seg-c3" style="width:6%" data-an-tip="Momentos coleccionables: 6%"></div>
              </div>
              <div class="row xs muted" style="gap:16px">
                <span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:var(--accent)"></span>Primaria <strong>78%</strong></span>
                <span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:var(--secondary-deep)"></span>Reventa <strong>16%</strong></span>
                <span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:#15803D"></span>Momentos <strong>6%</strong></span>
              </div>
            </div>
          `;
        }
        if (item.id === "funnel") {
          return renderAnFunnelCard([
            { label: "Seguidores notificados", val: art.followers, pct: 100 },
            { label: "Visitas a preventa", val: Math.round(art.followers * 0.42), pct: 42 },
            { label: "Entradas compradas", val: Math.round(art.followers * 0.16), pct: 16 },
            { label: "Asistencia validada", val: Math.round(art.followers * 0.145), pct: 15 }
          ], fl.showWaitlist !== false);
        }
        if (item.id === "topList") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between"><h3>Top superfans de ${esc(art.name)}</h3><span class="xs muted">Recurrencia</span></div>
              <div>
                ${topFans.map((tf, i) => `
                  <div class="an-ring-row" data-an-tip="${esc(tf.name)} · ${tf.eventsAttended} directos · Índice ${92 - i * 9}%">
                    <div class="row" style="gap:10px;flex-wrap:nowrap">
                      ${fanAvatarHtml(tf, "avatar-sm")}
                      <div><div class="small name-with-badge" style="font-weight:600">${esc(tf.name)} ${tierBadgeHtml(fanTierBadge(tf), { size: "sm" })}</div><div class="xs muted">${tf.eventsAttended} directos · ${esc(getFanTierInfo(tf).name)}</div></div>
                    </div>
                    ${anRingSvg(92 - i * 9)}
                  </div>
                `).join("")}
              </div>
            </div>
          `;
        }
        return `
          <div class="an-card" style="height:100%">
            <h3>Liquidaciones por evento (${evs.length})</h3>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Evento</th><th>Fecha</th><th>Split primaria</th><th style="text-align:right">Tu parte estimada</th></tr></thead>
                <tbody>
                  ${evs.map(ev => {
                    const gr = ev.ticketTypes.reduce((a, b) => a + b.sold * b.price, 0);
                    return `<tr><td><strong>${esc(ev.title)}</strong></td><td class="mono xs muted">${esc(ev.date)}</td><td class="mono small">${sp0.primaryPct || 60}%</td><td class="mono small" style="text-align:right"><strong>${eur(Math.round(gr * ((sp0.primaryPct || 60) / 100)))}</strong></td></tr>`;
                  }).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;
      };
      body = `
        <div class="page-head">
          <div><h1>Analítica e ingresos</h1><p class="small muted" style="margin-top:2px">Reparto de entradas, royalties de reventa y comunidad activa de ${esc(art.name)}.</p></div>
          <div class="row">
            <button class="btn btn-sm" id="openWdgBtn" data-an-scope="artist" type="button">+ Añadir panel</button>
            <button class="btn btn-sm file-btn" id="artCsv" type="button">${fileIconSvg("csv")}<span>CSV</span></button>
          </div>
        </div>
        ${renderAnViewsHeader("artist", policy)}
        <div class="an-toolbar">
          <div class="an-toolbar-group">
            ${kDropdownHtml({
              id: "anArtEvSel",
              value: ui.anArtEvId,
              ariaLabel: "Filtrar por evento",
              options: [
                { value: "all", label: "Todos mis eventos", meta: `${artEvs.length} ev.` },
                ...artEvs.map(ev => ({ value: ev.id, label: ev.title, meta: ev.date }))
              ]
            })}
          </div>
          <div class="an-toolbar-group">
            ${dateRangePickerHtml()}
            <label class="row small" style="gap:6px"><input type="checkbox" id="anCmp" ${ui.compare ? "checked" : ""}/>Comparar</label>
          </div>
        </div>
        <div class="an-bento-grid ${editing ? "is-editing" : ""}" data-an-grid="artist">
          ${activeView.items.map((item, idx) => wrapAnPanel(item, idx, activeView.items.length, editing, "artist", renderArtPanel(item))).join("")}
          <button class="an-add-widget-card an-span-12" id="addWdgSlotBtn" data-an-scope="artist" type="button">
            <span class="an-add-plus">+</span>
            <span class="small" style="font-weight:600">Añadir o quitar paneles en «${esc(activeView.name)}» (${activeView.items.length}/${AN_PANEL_CATALOG.length})</span>
          </button>
        </div>
      `;
    } else if (ui.tab === "art-splits") {
      body = `
        <div class="page-head"><h1>${esc(art.name)}</h1><span class="tag">${art.followers.toLocaleString("es-ES")} seguidores</span></div>
        <div class="list-clean">
          ${art.splits.map((sp, i) => {
            const ev = getEvent(sp.eventId);
            return `<div class="list-row"><div><strong>${esc(ev.title)}</strong><div class="small muted">${sp.externalPayout ? "Pago fuera de KROWD" : `${sp.primaryPct}% primaria · ${sp.secondaryPct}% secundario`}</div></div>${sp.accepted ? `<span class="tag tag-ok">Aceptado</span>` : `<button class="btn btn-primary btn-sm" data-acc-sp="${i}" type="button">Aceptar reparto</button>`}</div>`;
          }).join("")}
        </div>
      `;
    } else if (ui.tab === "art-profile") {
      const artPolls = (state.polls || []).filter(p => p.authorId === art.id || p.author === art.name);
      body = `
        <div class="page-head"><h1>Perfil público y encuestas</h1><span class="tag">${art.followers.toLocaleString("es-ES")} seguidores</span></div>
        <div class="grid-2">
          <form class="surface stack" id="artProfileForm">
            <h3>Editar ficha pública de ${esc(art.name)}</h3>
            <p class="xs muted">Los cambios se muestran al instante en tu página pública y en las fichas de eventos.</p>
            <div class="field"><label for="apGenre">Género / Disciplina</label><input class="input" id="apGenre" required value="${esc(art.genre || "")}"/></div>
            <div class="field"><label for="apBio">Biografía pública</label><textarea class="textarea" id="apBio">${esc(art.bio || `${art.name} conecta con su comunidad en KROWD con entradas al precio oficial, preventas para fans fieles y recompensas exclusivas.`)}</textarea></div>
            <div class="grid-2">
              <div class="field"><label for="apIg">Instagram</label><input class="input" id="apIg" value="${esc(art.instagram || `@${art.name.toLowerCase().replace(/\s+/g, "")}`)}" placeholder="@usuario"/></div>
              <div class="field"><label for="apSpot">Spotify / Web</label><input class="input" id="apSpot" value="${esc(art.spotify || "open.spotify.com/artist/krowd")}" placeholder="URL"/></div>
            </div>
            <button class="btn btn-primary" type="submit">Guardar perfil público</button>
          </form>
          <div class="surface stack">
            <h3>Encuestas para fans verificados</h3>
            <p class="xs muted">Las encuestas aparecen en Comunidad para fans con asistencia o nivel mínimo verificado.</p>
            <form class="stack-sm" id="newArtPollForm">
              <div class="field"><label for="apPollQ">Pregunta</label><input class="input" id="apPollQ" required placeholder="Ej. ¿Qué tema abrimos en el bis de Barcelona?"/></div>
              <div class="grid-2">
                <div class="field"><label for="apOpt1">Opción 1</label><input class="input" id="apOpt1" required placeholder="Ej. Acústico inédito"/></div>
                <div class="field"><label for="apOpt2">Opción 2</label><input class="input" id="apOpt2" required placeholder="Ej. Clásico del primer disco"/></div>
              </div>
              <div class="grid-2">
                <div class="field"><label for="apOpt3">Opción 3 (opcional)</label><input class="input" id="apOpt3" placeholder="Ej. Colaboración sorpresa"/></div>
                <div class="field"><label for="apTier">Nivel mínimo</label><select class="select" id="apTier"><option value="Explorer">Explorer (todos)</option><option value="Fan" selected>Fan+</option><option value="Elite">Elite+</option></select></div>
              </div>
              <button class="btn btn-primary btn-sm" type="submit" style="width:fit-content">Publicar encuesta</button>
            </form>
            <div class="list-clean" style="margin-top:8px;border-top:1px solid var(--border);padding-top:10px">
              ${(state.polls || []).slice(0, 4).map(pl => {
                const tot = pl.options.reduce((a, b) => a + b.votes, 0);
                return `<div class="list-row small"><div><strong>${esc(pl.question)}</strong><div class="xs muted">${esc(pl.author)} · ${tot} votos · Nivel ${esc(pl.minTier || "Explorer")}+</div></div><span class="tag">${pl.options.length} opc.</span></div>`;
              }).join("")}
            </div>
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="page-head"><h1>Publicar recompensa (Krowdies)</h1></div>
        <form class="surface stack" id="artRewF" style="max-width:480px">
          <div class="field"><label for="arT">Recompensa</label><input class="input" id="arT" required placeholder="Prueba de sonido para 2"/></div>
          <div class="grid-2"><div class="field"><label for="arC">Coste (Krowdies)</label><input class="input mono" id="arC" type="number" value="250"/></div><div class="field"><label for="arS">Stock</label><input class="input mono" id="arS" type="number" value="10"/></div></div>
          <button class="btn btn-primary" type="submit">Publicar</button>
        </form>
      `;
    }
    return renderWorkspace("Artist", sel, nav, body);
  }

  function renderStaffApp() {
    const ev = getEvent(ui.staffEventId) || state.events[0];
    const tix = state.tickets.filter(t => t.eventId === ev.id);
    const mems = state.memberships.filter(m => m.orgId === ev.orgId && m.status === "active");
    const q = state.offlineScanQueue || [];
    return `
      <header class="site-nav">
        <div class="site-nav-inner">
          <div class="brand">${wordmarkHtml()}<span class="tag" style="margin-left:8px">Staff</span></div>
          <div class="row">
            <button class="btn btn-sm ${ui.staffOffline ? "btn-primary" : ""}" id="offBtn" type="button">${ui.staffOffline ? "Modo Offline activo" : "Online"}</button>
            ${themeSwitchHtml()}
            <button class="btn btn-ghost btn-sm" id="logoutBtn" type="button">Salir</button>
          </div>
        </div>
      </header>
      <main class="main" style="max-width:780px">
        <div class="page-head">
          <div>
            <h1>Control de acceso en puerta</h1>
          </div>
          <span class="mono small">${tix.filter(t => t.checkedIn).length} / ${tix.length} dentro</span>
        </div>
        ${ui.staffOffline || q.length ? `
          <div class="an-plan-lock-banner" style="margin-bottom:16px">
            <div class="small">
              <strong>${ui.staffOffline ? "Sin conexión (caché local activa):" : "Escaneos pendientes de sincronizar:"}</strong>
              ${q.length} ${q.length === 1 ? "lectura en cola" : "lecturas en cola"}. Los duplicados locales se bloquean al instante.
            </div>
            ${q.length ? `<button class="btn btn-primary btn-sm" id="syncOfflineBtn" type="button">Sincronizar cola (${q.length})</button>` : `<span class="tag tag-warn">Caché lista</span>`}
          </div>
        ` : ""}
        <div class="surface stack">
          <div class="field">
            <label for="stEv">Evento activo en puerta</label>
            <select class="select" id="stEv">${state.events.filter(e => ["live", "on_sale", "sold_out"].includes(e.status)).map(e => `<option value="${e.id}" ${e.id === ev.id ? "selected" : ""}>${esc(e.title)}</option>`).join("")}</select>
          </div>
          <form class="row" id="scanF">
            <input class="input mono" id="scanIn" placeholder="ID entrada o abono (ej. TKT-9042 o MEM-401)" style="flex:1"/>
            <button class="btn btn-primary" type="submit">Validar acceso</button>
          </form>
          <div class="stack-sm">
            <div class="xs muted">Accesos rápidos del evento (${mems.length ? "entradas y abonos" : "entradas"}):</div>
            <div class="row">
              ${tix.map(t => `<button class="btn btn-sm mono" data-qscan="${t.id}" type="button">${esc(t.id)} (${t.checkedIn ? "usada" : (t.nominal ? "nominal" : "ok")})</button>`).join("")}
              ${mems.map(m => `<button class="btn btn-sm mono" data-qscan="${m.id}" type="button">${esc(m.id)} (Abono / SeatShare)</button>`).join("")}
            </div>
          </div>
          ${ui.staffLastScan ? `
            <div style="padding:14px 16px;border-radius:var(--r-md);background:${ui.staffLastScan.ok ? "var(--ok-soft)" : "var(--danger-soft)"};color:${ui.staffLastScan.ok ? "var(--ok)" : "var(--danger)"};border:1px solid currentColor">
              <div class="row-between">
                <strong>${esc(ui.staffLastScan.t)}</strong>
                ${ui.staffLastScan.dniCheck ? `<span class="tag tag-warn">Comprobar DNI físico</span>` : ""}
              </div>
              <div class="small" style="margin-top:4px">${esc(ui.staffLastScan.d)}</div>
            </div>
          ` : ""}
          ${q.length ? `
            <div class="stack-sm" style="border-top:1px solid var(--border);padding-top:12px">
              <div class="xs mono muted">COLA OFFLINE PENDIENTE (${q.length})</div>
              <div class="list-clean small">
                ${q.map(item => `<div class="list-row"><span class="mono"><strong>${esc(item.code)}</strong> · ${esc(item.holder)}</span><span class="xs muted">${esc(item.ts)}</span></div>`).join("")}
              </div>
            </div>
          ` : ""}
        </div>
      </main>
    `;
  }

  function renderAdminApp() {
    const openDisputes = state.disputes.filter(d => d.status === "open").length;
    const nav = [
      { id: "adm-analytics", label: "Analítica y finanzas" },
      { id: "adm-orgs", label: "Organizers" },
      { id: "adm-users", label: "Usuarios y eventos" },
      { id: "adm-comm", label: "Comunidad" },
      { id: "adm-plans", label: "Planes y parámetros" },
      { id: "adm-disputes", label: "Disputas y auditoría", count: openDisputes }
    ];
    const admMobGroups = [
      { id: "adm-analytics", label: "Analítica", icon: "adm-analytics" },
      { id: "adm-orgs", label: "Recintos", icon: "adm-orgs" },
      { id: "adm-users", label: "Usuarios", icon: "adm-users" },
      { id: "adm-comm", label: "Comunidad", icon: "adm-comm" },
      {
        groupId: "adm-grp-cfg",
        label: "Admin",
        icon: "adm-plans",
        align: "right",
        items: [
          { id: "adm-plans", label: "Planes y parámetros" },
          { id: "adm-disputes", label: `Disputas y auditoría${openDisputes ? ` (${openDisputes})` : ""}` }
        ]
      }
    ];
    let body = "";
    if (ui.tab === "adm-analytics") {
      const orgsFiltered = state.organizers.filter(o =>
        (ui.anAdmOrgId === "all" || o.id === ui.anAdmOrgId) &&
        (ui.anAdmPlan === "all" || o.plan === ui.anAdmPlan)
      );
      const listOrgs = orgsFiltered.length ? orgsFiltered : state.organizers;
      const gBase = listOrgs.reduce((a, o) => a + o.financials.grossEur, 0);
      const fBase = listOrgs.reduce((a, o) => a + o.financials.feesPaidEur, 0);
      const saasM = listOrgs.reduce((a, o) => a + getPlan(o.plan).monthlyEur, 0);
      const tixM = listOrgs.reduce((a, o) => a + o.ticketsThisMonth, 0);
      const ser = rangeSeries(Math.max(400, fBase + saasM * 3), ui.dateFrom, ui.dateTo);
      const gmv = Math.round(gBase * ser.f), gmvP = Math.round(gBase * ser.pf);
      const rev = Math.round(fBase * ser.f) + Math.round(saasM * ser.months), revP = Math.round(rev * 0.83);
      const cost = Math.round(gmv * 0.008 + tixM * ser.months * 0.06 + 240 * ser.months);
      const margin = rev - cost;
      const gPct = gmvP ? `+${(((gmv - gmvP) / gmvP) * 100).toFixed(1).replace(".", ",")}%` : "";
      const rPct = revP ? `+${(((rev - revP) / revP) * 100).toFixed(1).replace(".", ",")}%` : "";
      const northStarPct = Math.round((state.fans.filter(f => f.eventsAttended >= 2).length / Math.max(1, state.fans.length)) * 100);
      const policy = getAnalyticsPolicy("admin", null);
      const activeView = getActiveAnView("admin", policy);
      const editing = ui.anEditMode;
      const renderAdmPanel = (item) => {
        const fl = item.fields || {};
        if (item.id === "gauge") {
          return `
            <section class="an-hero-gauge">
              ${fl.leftKpi !== false ? `
                <div class="an-hero-side">
                  <span class="an-hero-kicker">Volumen total (GMV)</span>
                  <div class="an-hero-big">${eur(gmv)}</div>
                  ${fl.trendPill !== false ? `<span class="an-hero-pill pos">↑ ${gPct || "+16,8%"} vs tramo previo</span>` : ""}
                  <div class="xs" style="color:#B3AEC2">${Math.round(tixM * ser.months).toLocaleString("es-ES")} entradas procesadas</div>
                </div>
              ` : `<div></div>`}
              ${anRadialGaugeSvg(northStarPct, "Recurrencia 90d", "0%", "100%")}
              ${fl.rightKpi !== false ? `
                <div class="an-hero-side right">
                  <span class="an-hero-kicker">Margen operativo neto</span>
                  <div class="an-hero-big">${eur(margin)}</div>
                  ${fl.trendPill !== false ? `<span class="an-hero-pill ${margin >= 0 ? "pos" : ""}">Ingresos ${eur(rev)} (${rPct || "+20%"})</span>` : ""}
                  <div class="xs" style="color:#B3AEC2">Coste variable + paymaster: ${eur(cost)}</div>
                </div>
              ` : `<div></div>`}
            </section>
          `;
        }
        if (item.id === "kpis") {
          const cards = [
            fl.gross !== false ? kpiCardHtml({ label: "Volumen total (GMV)", val: eur(gmv), trend: ui.compare ? gPct : "", positive: true, icon: mobIconSvg("analytics"), pts: ser.curr }) : "",
            fl.tickets !== false ? kpiCardHtml({ label: "Ingresos KROWD", val: eur(rev), trend: ui.compare ? rPct : "", positive: true, icon: mobIconSvg("plan"), pts: [22, 28, 31, 42] }) : "",
            fl.avgTicket !== false ? kpiCardHtml({ label: "Costes variables", val: eur(cost), sub: "Pagos + paymaster", icon: mobIconSvg("rules"), pts: [12, 14, 15, 17] }) : "",
            fl.escrow !== false ? kpiCardHtml({ label: "Margen operativo", val: eur(margin), trend: margin >= 0 ? "Positivo" : "Negativo", positive: margin >= 0, icon: mobIconSvg("tickets"), pts: [10, 14, 16, 25] }) : ""
          ].filter(Boolean);
          return `<div class="kpi-grid" style="margin:0">${cards.join("") || `<p class="xs muted">Activa al menos un KPI en Métricas.</p>`}</div>`;
        }
        if (item.id === "spline") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between">
                <div><h3>Ingresos netos KROWD</h3><div class="xs muted">${esc(ser.label)} · Comisiones + suscripciones SaaS</div></div>
                <div class="row xs muted" style="gap:12px">
                  <span class="row" style="gap:5px"><span style="width:8px;height:8px;border-radius:50%;background:var(--accent)"></span>Actual</span>
                  ${ui.compare ? `<span class="row" style="gap:5px"><span style="width:8px;height:8px;border-radius:50%;background:var(--secondary-deep)"></span>Anterior</span>` : ""}
                </div>
              </div>
              ${anDualSplineSvg(ser.labels, ser.curr, ser.prev, ui.compare, "€")}
            </div>
          `;
        }
        if (item.id === "heatmap") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between"><div><h3>Actividad de plataforma</h3><div class="xs muted">Volumen de transacciones por franja</div></div><span class="tag tag-sky">Pico Vie 20h</span></div>
              ${anHeatmapHtml(1)}
            </div>
          `;
        }
        if (item.id === "channels") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between"><h3>Mix de ingresos KROWD</h3><span class="mono xs muted">Modelo freemium</span></div>
              <div class="an-seg-bar">
                <div class="an-seg-piece an-seg-c1" style="width:62%" title="Fees primaria: 62%"></div>
                <div class="an-seg-piece an-seg-c2" style="width:26%" title="Suscripciones SaaS: 26%"></div>
                <div class="an-seg-piece an-seg-c3" style="width:12%" title="Fees reventa y SeatShare: 12%"></div>
              </div>
              <div class="row xs muted" style="gap:16px">
                <span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:var(--accent)"></span>Fees primaria <strong>62%</strong></span>
                <span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:var(--secondary-deep)"></span>SaaS Pro/Ent. <strong>26%</strong></span>
                <span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:#15803D"></span>Reventa oficial <strong>12%</strong></span>
              </div>
              <div class="an-mini-kpis">
                ${fl.mini1 !== false ? `<div class="an-mini-kpi"><span class="xs muted">Reventa interna</span><span class="an-mini-kpi-val">96%</span><span class="xs muted">Prima media 1,00×</span></div>` : ""}
                ${fl.mini2 !== false ? `<div class="an-mini-kpi"><span class="xs muted">Canje Krowdies</span><span class="an-mini-kpi-val">41%</span><span class="xs muted">Salud economía</span></div>` : ""}
                ${fl.mini3 !== false ? `<div class="an-mini-kpi"><span class="xs muted">Gas / entrada</span><span class="an-mini-kpi-val">0,018 €</span><span class="xs muted">Objetivo &lt; 0,05 €</span></div>` : ""}
              </div>
            </div>
          `;
        }
        if (item.id === "funnel") {
          return renderAnFunnelCard([
            { label: "Sesiones públicas", val: 38400, pct: 100 },
            { label: "Fans registrados (L0/L1)", val: 14200, pct: 37 },
            { label: "Compradores verificados", val: 7820, pct: 20 },
            { label: "Recurrentes (≥ 2 eventos)", val: 4910, pct: 13 }
          ], fl.showWaitlist !== false);
        }
        if (item.id === "topList") {
          return `
            <div class="an-card" style="height:100%">
              <div class="row-between"><h3>Salud de organizadores</h3><span class="xs muted">Reputación</span></div>
              <div>
                ${listOrgs.map(o => `
                  <div class="an-ring-row">
                    <div class="row" style="gap:10px;flex-wrap:nowrap">
                      <img class="avatar avatar-sm" src="${orgImage(o)}" alt="${esc(o.name)}"/>
                      <div>
                        <div class="small name-with-badge" style="font-weight:600">${esc(o.name)} ${tierBadgeHtml(o.badge, { size: "sm", score: o.reputationScore })}</div>
                        <div class="xs muted">Plan ${esc(o.plan)} · ${eur(o.financials.grossEur)} GMV</div>
                      </div>
                    </div>
                    ${anRingSvg(o.reputationScore, o.reputationScore >= 90 ? "#15803D" : "var(--accent)")}
                  </div>
                `).join("")}
              </div>
            </div>
          `;
        }
        return `
          <div class="an-card" style="height:100%">
            <h3>Organizadores activos (${listOrgs.length})</h3>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Organizador</th><th>Plan</th><th>Volumen (GMV)</th>${fl.colFee !== false ? `<th>Comisiones</th>` : ""}${fl.colNet !== false ? `<th style="text-align:right">Garantía</th>` : ""}</tr></thead>
                <tbody>
                  ${listOrgs.map(o => `<tr><td><div class="row" style="gap:10px;flex-wrap:nowrap"><img class="avatar avatar-sm" src="${orgImage(o)}" alt="${esc(o.name)}"/><span class="name-with-badge"><strong>${esc(o.name)}</strong> ${tierBadgeHtml(o.badge, { size: "sm", score: o.reputationScore })}</span></div></td><td><span class="tag">${esc(o.plan)}</span></td><td class="mono small">${eur(o.financials.grossEur)}</td>${fl.colFee !== false ? `<td class="mono small">${eur(o.financials.feesPaidEur)}</td>` : ""}${fl.colNet !== false ? `<td class="mono small" style="text-align:right">${eur(o.financials.escrowHeldEur)}</td>` : ""}</tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;
      };
      body = `
        <div class="page-head">
          <div><h1>Analítica y finanzas</h1><p class="small muted" style="margin-top:2px">Visión consolidada y personalizable de GMV, recurrencia, ingresos SaaS y margen.</p></div>
          <div class="row">
            <button class="btn btn-sm" id="openWdgBtn" data-an-scope="admin" type="button">+ Añadir panel</button>
            <button class="btn btn-sm file-btn" id="admCsv" type="button">${fileIconSvg("csv")}<span>CSV</span></button>
            <button class="btn btn-sm file-btn" id="admJson" type="button">${fileIconSvg("json")}<span>JSON</span></button>
          </div>
        </div>
        ${renderAnViewsHeader("admin", policy)}
        <div class="an-toolbar">
          <div class="an-toolbar-group">
            ${kDropdownHtml({
              id: "anAdmOrgSel",
              value: ui.anAdmOrgId,
              ariaLabel: "Filtrar por organizador",
              options: [
                { value: "all", label: "Todos los organizadores", meta: `${state.organizers.length} orgs` },
                ...state.organizers.map(o => ({ value: o.id, label: o.name, meta: `Plan ${getPlan(o.plan).name}` }))
              ]
            })}
            ${kDropdownHtml({
              id: "anAdmPlanSel",
              value: ui.anAdmPlan,
              ariaLabel: "Filtrar por plan",
              options: [
                { value: "all", label: "Todos los planes", meta: `${state.organizers.length}` },
                { value: "free", label: "Plan Free", meta: "0 €/mes" },
                { value: "pro", label: "Plan Pro", meta: "99 €/mes" },
                { value: "enterprise", label: "Plan Enterprise", meta: "490 €/mes" }
              ]
            })}
          </div>
          <div class="an-toolbar-group">
            ${dateRangePickerHtml()}
            <label class="row small" style="gap:6px"><input type="checkbox" id="anCmp" ${ui.compare ? "checked" : ""}/>Comparar ${tipHtml("Comparativa automática", "Compara GMV e ingresos del rango activo contra el tramo previo.", "right")}</label>
          </div>
        </div>
        <div class="an-bento-grid ${editing ? "is-editing" : ""}" data-an-grid="admin">
          ${activeView.items.map((item, idx) => wrapAnPanel(item, idx, activeView.items.length, editing, "admin", renderAdmPanel(item))).join("")}
          <button class="an-add-widget-card an-span-12" id="addWdgSlotBtn" data-an-scope="admin" type="button">
            <span class="an-add-plus">+</span>
            <span class="small" style="font-weight:600">Añadir o quitar paneles en «${esc(activeView.name)}» (${activeView.items.length}/${AN_PANEL_CATALOG.length})</span>
          </button>
        </div>
      `;
    } else if (ui.tab === "adm-orgs") {
      body = `
        <div class="page-head"><h1>Organizers</h1><button class="btn ${state.platformConfig.contractsPaused ? "btn-primary" : "btn-danger"} btn-sm" id="pauseBtn" type="button">${state.platformConfig.contractsPaused ? "Reanudar contratos (emisión activa)" : "Pausa emergencia (detener emisión)"}</button></div>
        <div class="list-clean">
          ${state.organizers.map(o => `<div class="list-row"><div><strong class="name-with-badge">${esc(o.name)} ${tierBadgeHtml(o.badge, { size: "sm", score: o.reputationScore })}</strong><div class="xs muted">${esc(o.badge)} · ${o.reputationScore}/100 · Cobro inmediato ${o.escrowInstantPct}%</div></div><div class="row"><button class="btn btn-danger btn-sm" data-slash="${o.id}" type="button">Penalizar -15</button><button class="btn btn-sm" data-boost="${o.id}" type="button">+10</button></div></div>`).join("")}
        </div>
      `;
    } else if (ui.tab === "adm-users") {
      body = `
        <div class="page-head"><h1>Usuarios, moderación de eventos y blacklist global</h1></div>
        <div class="grid-2">
          <div class="surface stack-sm">
            <h3>Moderación de eventos (${state.events.length})</h3>
            <p class="xs muted">Suspender detiene la venta primaria y reventa; ocultar retira el evento de la cartelera pública.</p>
            <div class="list-clean">
              ${state.events.slice(0, 8).map(ev => {
                const org = getOrg(ev.orgId);
                const isSusp = ev.status === "suspended";
                const isHid = ev.visibility === "hidden";
                return `
                  <div class="list-row small">
                    <div>
                      <strong>${esc(ev.title)}</strong>
                      <div class="xs muted">${esc(org ? org.name : "")} · ${esc(ev.date)} · ${isSusp ? "Suspendido" : (isHid ? "Oculto" : esc(ev.status))}</div>
                    </div>
                    <div class="row" style="gap:6px">
                      <button class="btn btn-sm" data-adm-ev-vis="${ev.id}" type="button">${isHid ? "Mostrar" : "Ocultar"}</button>
                      <button class="btn ${isSusp ? "btn-primary" : "btn-danger"} btn-sm" data-adm-ev-status="${ev.id}" type="button">${isSusp ? "Reactivar" : "Suspender"}</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
          <div class="surface stack-sm">
            <h3>Cuentas de fans y blacklist global (${state.fans.length})</h3>
            <p class="xs muted">Una cuenta en blacklist global queda bloqueada para comprar, revender o pasar control de puerta en toda la plataforma.</p>
            <div class="list-clean">
              ${state.fans.map(f => {
                const tInfo = getFanTierInfo(f);
                return `
                  <div class="list-row small">
                    <div class="row" style="gap:10px;flex-wrap:nowrap">
                      ${fanAvatarHtml(f, "avatar-sm")}
                      <div>
                        <strong class="name-with-badge">${esc(f.name)} ${tierBadgeHtml(tInfo.badge, { size: "sm" })}</strong>
                        <div class="xs muted">${esc(f.email)} · ${esc(tInfo.name)} · ${f.globalBanned ? "Bloqueado global" : "Activo"}</div>
                      </div>
                    </div>
                    <button class="btn ${f.globalBanned ? "btn-primary" : "btn-danger"} btn-sm" data-adm-ban-fan="${f.id}" type="button">${f.globalBanned ? "Desbloquear" : "Bloquear global"}</button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;
    } else if (ui.tab === "adm-comm") {
      body = renderCommunityView("admin");
    } else if (ui.tab === "adm-plans") {
      const kycThr = state.platformConfig.kycThresholdEur ?? 200;
      const escHrs = state.platformConfig.escrowReleaseHours ?? 48;
      body = `
        <div class="page-head"><h1>Planes, tarifas y parámetros globales</h1></div>
        <div class="grid-3">
          ${state.platformConfig.plans.map((pl, i) => `
            <div class="surface stack">
              <h3>${esc(pl.name)}</h3>
              <div class="field"><label>Cuota (€/mes)</label><input class="input mono" type="number" data-pi="${i}" data-pf="monthlyEur" value="${pl.monthlyEur}"/></div>
              <div class="field"><label>Fee (%)</label><input class="input mono" type="number" step="0.1" data-pi="${i}" data-pf="feePct" value="${pl.feePct}"/></div>
              <div class="field"><label>Fee fijo (€)</label><input class="input mono" type="number" step="0.05" data-pi="${i}" data-pf="feeFixedEur" value="${pl.feeFixedEur}"/></div>
            </div>
          `).join("")}
        </div>
        <div class="grid-2" style="margin-top:24px">
          <form class="surface stack" id="admGlobalCfgForm">
            <h3>Reglas de cumplimiento y garantía</h3>
            <p class="xs muted">Parámetros transversales de verificación de identidad (KYC) y liberación de fondos en garantía (escrow).</p>
            <div class="grid-2">
              <div class="field"><label for="cfgKycThr">Umbral KYC completo (€)</label><input class="input mono" id="cfgKycThr" type="number" min="50" value="${kycThr}"/></div>
              <div class="field"><label for="cfgEscHrs">Liberación garantía tras evento (h)</label><input class="input mono" id="cfgEscHrs" type="number" min="12" max="168" value="${escHrs}"/></div>
            </div>
            <button class="btn btn-primary btn-sm" type="submit" style="width:fit-content">Guardar parámetros globales</button>
          </form>
          <div class="surface stack-sm">
            <h3>Presupuesto mensual de Krowdies</h3>
            <p class="xs muted">Asigna cupos de emisión mensual de Krowdies según la relevancia y actividad de cada recinto.</p>
            <div class="list-clean">
              ${state.organizers.map(o => `
                <div class="list-row small">
                  <div><strong>${esc(o.name)}</strong><div class="xs muted">Nivel ${esc(o.badge)} · ${o.followers.toLocaleString("es-ES")} seguidores</div></div>
                  <div class="row" style="gap:6px">
                    <input class="input mono" type="number" step="500" style="width:110px;height:34px" data-org-kwd-budget="${o.id}" value="${o.kwdBudget ?? 15000}"/>
                    <span class="xs mono muted">Krowdies</span>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    } else {
      const logs = state.auditLog || [
        { id: "al-1", ts: "2026-12-12 09:14", actor: "Superadmin KROWD", action: "Verificación KYB aprobada", detail: "Sala Apolo Barcelona pasó a nivel Gold (cobro inmediato 100 %)." },
        { id: "al-2", ts: "2026-12-11 18:42", actor: "Superadmin KROWD", action: "Tarifa Plan Pro revisada", detail: "Fee variable confirmado en 2,0 % + 0,25 € por entrada." },
        { id: "al-3", ts: "2026-12-10 11:05", actor: "Sistema automático", action: "Liberación de garantía (escrow)", detail: "Liquidados 30.000 € de Cala Vento (48 h tras cierre sin disputas)." }
      ];
      body = `
        <div class="page-head"><h1>Disputas y registro de auditoría</h1></div>
        <div class="surface stack-sm" style="margin-bottom:24px">
          <h3>Disputas abiertas y resueltas (${state.disputes.length})</h3>
          <div class="list-clean">
            ${state.disputes.map(d => `<div class="list-row"><div><strong>${esc(d.id)} · ${eur(d.amountEur)}</strong><div class="small muted">${esc(d.reason)}</div><div class="xs mono muted">${esc(d.proof)}</div></div>${d.status === "open" ? `<button class="btn btn-primary btn-sm" data-resd="${d.id}" type="button">Resolver</button>` : `<span class="tag tag-ok">Resuelta</span>`}</div>`).join("")}
          </div>
        </div>
        <div class="surface stack-sm">
          <div class="row-between"><h3>Registro de auditoría inmutable (${logs.length})</h3><span class="tag tag-sky">Solo lectura</span></div>
          <p class="xs muted">Cada intervención administrativa (pausa de contratos, sanciones, cambios de tarifas, suspensiones o bloqueos) queda registrada con marca temporal.</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Fecha / Hora</th><th>Actor</th><th>Acción</th><th>Detalle</th></tr></thead>
              <tbody>
                ${logs.map(l => `<tr><td class="mono xs muted" style="white-space:nowrap">${esc(l.ts || l.date || l.time || "2026-12-10 10:00")}</td><td class="small"><strong>${esc(l.actor || "KROWD Admin")}</strong></td><td><span class="tag">${esc(l.action || "")}</span></td><td class="small muted">${esc(l.detail || l.target || "Registro histórico verificado")}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }
    return renderWorkspace("KROWD Admin", `<div class="small" style="font-weight:600">Superadmin</div>`, nav, body, admMobGroups);
  }

  // =========================================================================
  // RENDER & EVENT WIRING
  // =========================================================================
  function updateGutterScroll() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    const fill = $("gutterFill");
    if (fill) fill.style.transform = `scaleY(${Math.max(0.06, ratio).toFixed(3)})`;
    const pct = $("gutterPct");
    if (pct) pct.textContent = `${String(Math.round(ratio * 100)).padStart(2, "0")}%`;
    const activePip = Math.min(3, Math.floor(ratio * 4));
    document.querySelectorAll("[data-gpip]").forEach(el => {
      el.classList.toggle("active", Number(el.dataset.gpip) === activePip);
    });
    const topBtn = $("gutterTopBtn");
    if (topBtn) topBtn.classList.toggle("visible", window.scrollY > 240);
  }

  if (!window.__krowdGutterBound) {
    window.__krowdGutterBound = true;
    window.addEventListener("scroll", updateGutterScroll, { passive: true });
    window.addEventListener("resize", updateGutterScroll, { passive: true });
    const topBtn = $("gutterTopBtn");
    if (topBtn) topBtn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Live Flickering Grid Background (whole-pixel snapped, theme-reactive, pointer glow, mobile-safe)
  function initFlickeringGrid() {
    if (window.__krowdFlickerInit) return;
    const canvas = $("krowdFlickerCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    window.__krowdFlickerInit = true;

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const CELL_CSS = 4;
    const GAP_CSS = 7;
    const PITCH_CSS = CELL_CSS + GAP_CSS;

    let dpr = 1, cssW = 0, cssH = 0, cols = 0, rows = 0;
    let cellPx = 4, pitchPx = 11;
    let vals = new Float32Array(0);
    let targets = new Float32Array(0);
    let speeds = new Float32Array(0);
    let accentMask = new Uint8Array(0); // 0 = ink/neutral, 1 = lilac, 2 = sky
    let pointerX = -9999, pointerY = -9999, pointerActive = false;
    let rafId = 0, lastTs = 0;

    function hash(i) {
      let x = (i ^ 0x9e3779b9) >>> 0;
      x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
      x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
      return ((x ^ (x >>> 16)) >>> 0) / 4294967295;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = window.innerWidth;
      cssH = window.innerHeight;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      cellPx = Math.max(2, Math.round(CELL_CSS * dpr));
      pitchPx = Math.max(4, Math.round(PITCH_CSS * dpr));
      cols = Math.ceil(canvas.width / pitchPx) + 1;
      rows = Math.ceil(canvas.height / pitchPx) + 1;
      const n = cols * rows;
      vals = new Float32Array(n);
      targets = new Float32Array(n);
      speeds = new Float32Array(n);
      accentMask = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        const h1 = hash(i * 3 + 1), h2 = hash(i * 3 + 2), h3 = hash(i * 3 + 3);
        vals[i] = h1 * 0.45;
        targets[i] = h2 > 0.78 ? 0.55 + h1 * 0.45 : h1 * 0.25;
        speeds[i] = 0.55 + h3 * 1.15;
        accentMask[i] = h3 > 0.74 ? (h2 > 0.30 ? 1 : 2) : 0; // 70% Lilac, 30% Sky sparks
      }
      drawFrame(performance.now(), 0);
    }

    function drawFrame(ts, dt) {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Brand-aligned RGB channels (Light Cloud vs Dark Night)
      const baseRgb = dark ? "168,162,188" : "108,101,128";
      const lilacRgb = dark ? "203,184,255" : "90,63,192";
      const skyRgb = dark ? "184,212,255" : "47,95,179";

      const t = ts * 0.001;
      const isWide = cssW >= 1100;
      const halfCenter = 590 * dpr;
      const midX = canvas.width * 0.5;
      const ptrX = pointerX * dpr;
      const ptrY = pointerY * dpr;
      const ptrRadius = 155 * dpr;
      const ptrRadSq = ptrRadius * ptrRadius;
      const maxAlpha = dark ? 0.36 : 0.34;
      const restAlpha = dark ? 0.075 : 0.068;

      for (let r = 0; r < rows; r++) {
        const y = r * pitchPx;
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const x = c * pitchPx;

          // Update smooth per-cell flicker easing
          if (dt > 0) {
            const diff = targets[idx] - vals[idx];
            vals[idx] += diff * Math.min(1, dt * speeds[idx] * 2.1);
            if (Math.abs(diff) < 0.025 && Math.random() < dt * 0.85) {
              const lit = Math.random() < 0.22;
              targets[idx] = lit ? (0.55 + Math.random() * 0.45) : (Math.random() * 0.22);
            }
          }

          // Slow drifting organic patches (wave)
          const wave = 0.5 + 0.5 * Math.sin(c * 0.11 + t * 0.38) * Math.cos(r * 0.11 - t * 0.31);
          let energy = vals[idx] * (0.45 + 0.55 * wave);

          // Pointer proximity glow (desktop mouse only)
          let nearPtr = 0;
          if (pointerActive && !reducedMotion) {
            const dx = x - ptrX;
            const dy = y - ptrY;
            const d2 = dx * dx + dy * dy;
            if (d2 < ptrRadSq) {
              nearPtr = 1 - Math.sqrt(d2) / ptrRadius;
              nearPtr = nearPtr * nearPtr;
              energy = Math.min(1, energy + nearPtr * 0.85);
            }
          }

          // Side-gutter weighting on wide desktop (ultra-transparent center); gentle texture on mobile
          let maskWeight = isWide ? 0.045 : 0.24;
          if (isWide) {
            const distFromCenter = Math.abs(x - midX);
            if (distFromCenter > halfCenter) {
              maskWeight = Math.min(1, 0.42 + ((distFromCenter - halfCenter) / (150 * dpr)) * 0.58);
            }
          }
          if (nearPtr > 0 && (!isWide || Math.abs(x - midX) > halfCenter * 0.88)) {
            maskWeight = Math.min(1, maskWeight + nearPtr * 0.55);
          }

          const alpha = (restAlpha + energy * (maxAlpha - restAlpha)) * maskWeight;
          if (alpha < 0.015) continue;

          const useAccent = nearPtr > 0.12 || (energy > 0.42 && accentMask[idx] > 0);
          const rgb = useAccent ? (accentMask[idx] === 2 && nearPtr <= 0.12 ? skyRgb : lilacRgb) : baseRgb;
          ctx.fillStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
          ctx.fillRect(x, y, cellPx, cellPx);
        }
      }
    }

    function loop(ts) {
      if (document.hidden) { rafId = 0; return; }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      if (!document.body.classList.contains("krowd-auth-mode")) drawFrame(ts, dt);
      if (!reducedMotion) rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (reducedMotion || rafId || document.hidden) return;
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
    }, { passive: true });
    window.addEventListener("pointerleave", () => { pointerActive = false; }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
      else start();
    });

    resize();
    start();
  }
  initFlickeringGrid();

  let lastRouteKey = "";
  let lastSubKey = "";
  function render() {
    const routeKey = [state.sessionRole || "pub", ui.pubPage, ui.tab, ui.eventId || "", ui.orgPublicId || "", ui.fanPublicId || ""].join("|");
    const subKey = [ui.resaleTab, ui.sub, ui.profTab, ui.pubFanTab, ui.category, ui.rkPeriod, ui.commFilter].join("|");
    const isRouteChange = routeKey !== lastRouteKey;
    const isSubChange = !isRouteChange && subKey !== lastSubKey;
    lastRouteKey = routeKey;
    lastSubKey = subKey;
    const isAuth = Boolean(state.sessionRole);
    const isWs = isAuth && state.sessionRole !== "fan";
    document.body.classList.toggle("krowd-auth-mode", isAuth);
    document.body.classList.toggle("krowd-ws-mode", isWs);
    document.body.classList.toggle("krowd-no-enter", !isRouteChange);
    document.body.classList.toggle("krowd-no-sub-enter", !isRouteChange && !isSubChange);
    try {
      let html = "";
      if (!state.sessionRole) html = renderLanding();
      else if (state.sessionRole === "fan") html = renderFanShell();
      else if (state.sessionRole === "organizer") html = renderOrganizerApp();
      else if (state.sessionRole === "artist") html = renderArtistApp();
      else if (state.sessionRole === "staff") html = renderStaffApp();
      else html = renderAdminApp();
      $("root").innerHTML = html;
      wire();
      requestAnimationFrame(updateGutterScroll);
    } catch (err) {
      console.error("KROWD render error:", err);
      $("root").innerHTML = `<div class="land-wrap" style="padding-top:64px"><div class="surface stack" style="max-width:480px;margin:0 auto"><h2>Algo no cargó como esperábamos</h2><p class="small secondary">Puedes reiniciar los datos locales de la demo para volver a empezar sin pérdida.</p><button class="btn btn-primary" id="errResetBtn" type="button">Reiniciar vista</button></div></div>`;
      if ($("errResetBtn")) $("errResetBtn").onclick = () => { try { localStorage.removeItem(STORAGE_KEY); } catch (e) {} location.reload(); };
    }
  }

  function wire() {
    if ($("themeBtn")) $("themeBtn").onclick = toggleTheme;
    if ($("openLoginBtn")) $("openLoginBtn").onclick = openLoginModal;
    if ($("openLoginFooter")) $("openLoginFooter").onclick = openLoginModal;
    if ($("heroEnterBtn")) $("heroEnterBtn").onclick = openLoginModal;
    if ($("howSignInBtn")) $("howSignInBtn").onclick = openLoginModal;
    const confirmLogoutAction = () => guardUnsavedAnalytics(() => {
      ui.userMenuOpen = false;
      openConfirmModal({
        title: t("confirmLogoutTitle"),
        desc: t("confirmLogoutDesc"),
        confirmLabel: t("confirmLogoutBtn"),
        tone: "danger",
        onConfirm: () => logout()
      });
    });
    if ($("logoutBtn")) $("logoutBtn").onclick = confirmLogoutAction;
    document.querySelectorAll("[data-ws-logout], [data-prof-logout]").forEach(b => { b.onclick = confirmLogoutAction; });
    document.querySelectorAll("[data-set-theme]").forEach(b => {
      b.onclick = (e) => switchTheme(b.dataset.setTheme, e);
    });
    if ($("userMenuBtn")) $("userMenuBtn").onclick = (e) => { e.stopPropagation(); ui.userMenuOpen = !ui.userMenuOpen; render(); };
    if ($("ddOpenProfile")) $("ddOpenProfile").onclick = () => { ui.userMenuOpen = false; ui.fanPublicId = null; ui.tab = "profile"; window.scrollTo(0, 0); render(); };
    if ($("ddOpenTickets")) $("ddOpenTickets").onclick = () => { ui.userMenuOpen = false; ui.fanPublicId = null; ui.tab = "tickets"; window.scrollTo(0, 0); render(); };
    if ($("ddOpenSettings")) $("ddOpenSettings").onclick = () => { ui.userMenuOpen = false; ui.fanPublicId = null; ui.tab = "settings"; window.scrollTo(0, 0); render(); };
    if ($("openSettingsBtn")) $("openSettingsBtn").onclick = () => { ui.fanPublicId = null; ui.tab = "settings"; window.scrollTo(0, 0); render(); };
    if ($("backFromSettings")) $("backFromSettings").onclick = () => { ui.tab = "profile"; window.scrollTo(0, 0); render(); };
    if ($("settingsProfileForm")) $("settingsProfileForm").onsubmit = (e) => {
      e.preventDefault();
      const f = getFan();
      f.name = ($("setName").value || f.name).trim();
      f.handle = ($("setHandle").value || f.handle).trim();
      f.email = ($("setEmail").value || f.email).trim();
      f.city = ($("setCity").value || f.city).trim();
      f.bio = ($("setBio").value || "").trim();
      f.prefs = f.prefs || { showInRankings: true, allowOrgPresales: true, notifWaitlist: true, notifDrops: true, notifCommunity: true, lang: "es", phone: "+34 612 345 678", cardLast4: "4242", ibanMask: "ES91 **** **** 8841" };
      f.prefs.phone = ($("setPhone").value || f.prefs.phone).trim();
      save();
      toast("Datos de perfil guardados.");
      render();
    };
    if ($("setPrivacy")) $("setPrivacy").onchange = (e) => {
      const f = getFan();
      f.privacy = e.target.value;
      save();
      toast(`Privacidad actualizada: ${e.target.options[e.target.selectedIndex].text}.`);
    };
    if ($("setLang")) $("setLang").onchange = (e) => {
      const f = getFan();
      const code = e.target.value;
      f.prefs = f.prefs || { showInRankings: true, allowOrgPresales: true, notifWaitlist: true, notifDrops: true, notifCommunity: true, lang: "es", phone: "+34 612 345 678", cardLast4: "4242", ibanMask: "ES91 **** **** 8841" };
      f.prefs.lang = code;
      if (I18N[code]) {
        ui.lang = code;
        try { localStorage.setItem("krowd_lang_v1", code); } catch (err) {}
        document.documentElement.setAttribute("lang", code);
      }
      save();
      toast(t("langChanged"));
      render();
    };
    document.querySelectorAll("[data-pref-toggle]").forEach(cb => {
      cb.onchange = () => {
        const f = getFan();
        f.prefs = f.prefs || { showInRankings: true, allowOrgPresales: true, notifWaitlist: true, notifDrops: true, notifCommunity: true, lang: "es", phone: "+34 612 345 678", cardLast4: "4242", ibanMask: "ES91 **** **** 8841" };
        f.prefs[cb.dataset.prefToggle] = cb.checked;
        save();
        toast("Preferencia actualizada.");
      };
    });
    if ($("editCardBtn")) $("editCardBtn").onclick = () => {
      const f = getFan();
      f.prefs = f.prefs || { showInRankings: true, allowOrgPresales: true, notifWaitlist: true, notifDrops: true, notifCommunity: true, lang: "es", phone: "+34 612 345 678", cardLast4: "4242", ibanMask: "ES91 **** **** 8841" };
      openModal(`
        <form class="stack" id="cardForm">
          <div class="row-between"><h2>Actualizar tarjeta</h2><button class="btn btn-ghost btn-sm" id="cCardM" type="button">Cerrar</button></div>
          <div class="field"><label for="cDigits">Últimos 4 dígitos</label><input class="input mono" id="cDigits" maxlength="4" pattern="[0-9]{4}" required value="${esc(f.prefs.cardLast4)}"/></div>
          <button class="btn btn-primary" type="submit">Guardar tarjeta</button>
        </form>
      `);
      $("cCardM").onclick = closeModal;
      $("cardForm").onsubmit = (ev) => { ev.preventDefault(); f.prefs.cardLast4 = $("cDigits").value; save(); closeModal(); toast("Tarjeta actualizada."); render(); };
    };
    if ($("editIbanBtn")) $("editIbanBtn").onclick = () => {
      toast("La verificación bancaria para cobros de reventa está activa.");
    };
    if ($("deleteAccountBtn")) $("deleteAccountBtn").onclick = () => {
      const f = getFan();
      const activeTix = state.tickets.filter(t => t.ownerFanId === f.id && !t.checkedIn).length;
      openModal(`
        <div class="stack">
          <div class="row-between"><h2 style="color:var(--danger)">Eliminar cuenta</h2><button class="btn btn-ghost btn-sm" id="cDelM" type="button">Cancelar</button></div>
          <p class="small secondary">¿Seguro que quieres solicitar la eliminación de la cuenta de <strong>${esc(f.name)}</strong>?</p>
          ${activeTix ? `<div style="padding:12px;border-radius:var(--r-md);background:var(--warn-soft);color:var(--warn)" class="small">Tienes <strong>${activeTix} entradas activas</strong>. Transfiérelas o véndelas antes de cerrar la cuenta de forma definitiva.</div>` : ""}
          <div class="row-between">
            <button class="btn btn-sm" id="cDelM2" type="button">Mantener cuenta</button>
            <button class="btn btn-danger btn-sm" id="confirmDelAcc" type="button">Confirmar eliminación</button>
          </div>
        </div>
      `);
      $("cDelM").onclick = closeModal;
      $("cDelM2").onclick = closeModal;
      $("confirmDelAcc").onclick = () => { closeModal(); toast("Solicitud de eliminación enviada. Recibirás confirmación por correo."); logout(); };
    };
    if (ui.userMenuOpen) {
      const closeMenu = (e) => {
        if (!$("userMenuWrap") || !$("userMenuWrap").contains(e.target)) {
          ui.userMenuOpen = false;
          document.removeEventListener("click", closeMenu);
          render();
        }
      };
      setTimeout(() => document.addEventListener("click", closeMenu), 0);
    }
    if ($("wsBrand")) $("wsBrand").onclick = logout;
    if ($("goFanHome")) $("goFanHome").onclick = () => { ui.tab = "community"; ui.eventId = null; ui.fanPublicId = null; ui.orgPublicId = null; ui.artistPublicId = null; render(); };
    if ($("resetBtn")) $("resetBtn").onclick = () => { localStorage.removeItem(STORAGE_KEY); state = loadState(); toast("Datos reiniciados."); render(); };

    document.querySelectorAll("[data-pub]").forEach(b => {
      b.onclick = () => { ui.pubPage = b.dataset.pub; ui.eventId = null; ui.orgPublicId = null; ui.fanPublicId = null; window.scrollTo(0, 0); render(); };
    });
    document.querySelectorAll("[data-lang]").forEach(b => {
      b.onclick = () => {
        const code = b.dataset.lang;
        if (!I18N[code] || ui.lang === code) return;
        ui.lang = code;
        try { localStorage.setItem("krowd_lang_v1", code); } catch (e) {}
        document.documentElement.setAttribute("lang", code);
        toast(t("langChanged"));
        render();
      };
    });
    if ($("wlUpgradeBtn")) $("wlUpgradeBtn").onclick = () => { ui.tab = "org-plan"; ui.sub = "list"; window.scrollTo(0, 0); render(); };
    if ($("wlEvSel")) $("wlEvSel").onchange = (e) => { ui.wlEvId = e.target.value; render(); };
    if ($("wlTheme")) $("wlTheme").onchange = (e) => { ui.wlTheme = e.target.value; render(); };
    if ($("wlDomain")) $("wlDomain").oninput = (e) => { ui.wlDomain = e.target.value.trim(); };
    if ($("wlDomain")) $("wlDomain").onchange = () => render();
    if ($("wlRadius")) $("wlRadius").oninput = (e) => { ui.wlRadius = Number(e.target.value); render(); };
    if ($("wlHideBrand")) $("wlHideBrand").onchange = (e) => { ui.wlHideBrand = e.target.checked; render(); };
    if ($("wlColorPicker")) $("wlColorPicker").onchange = (e) => { ui.wlColor = e.target.value; render(); };
    document.querySelectorAll("[data-wl-color]").forEach(b => { b.onclick = () => { ui.wlColor = b.dataset.wlColor; render(); }; });
    if ($("wlCopyBtn")) $("wlCopyBtn").onclick = () => {
      const code = $("wlCodeBox") ? $("wlCodeBox").textContent : "";
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(() => {});
      toast("Código del checkout white-label copiado al portapapeles.");
    };
    const footerDocs = {
      about: { title: "Sobre KROWD", body: `<p class="small secondary">KROWD es una plataforma de ticketing y comunidad nacida en Barcelona para devolver el control de las entradas a recintos, artistas y fans.</p><p class="small secondary">Combinamos acceso digital verificable, reventa regulada y programas de fidelidad transparentes en una experiencia diseñada para el uso diario.</p>` },
      team: { title: "Equipo", body: `<div class="list-clean"><div class="list-row"><div><strong>Producto y Diseño</strong><div class="xs muted">Barcelona · Experiencia Fan y Organizadores</div></div><span class="tag">Core</span></div><div class="list-row"><div><strong>Ingeniería e Infraestructura</strong><div class="xs muted">Remoto UE · Ticketing, pagos y verificación</div></div><span class="tag">Core</span></div><div class="list-row"><div><strong>Alianzas con Recintos</strong><div class="xs muted">Barcelona / Madrid · Salas, teatros y clubes</div></div><span class="tag">Growth</span></div></div>` },
      careers: { title: "Empleo (Careers)", body: `<p class="small secondary">Buscamos personas con obsesión por el producto limpio y la música, cultura y deporte en directo.</p><div class="list-clean"><div class="list-row"><div><strong>Senior Full-Stack Engineer (TypeScript / Next.js)</strong><div class="xs muted">Híbrido Barcelona · Jornada completa</div></div><span class="tag tag-accent">Abierta</span></div><div class="list-row"><div><strong>Product Designer (Design Systems & Mobile)</strong><div class="xs muted">Remoto UE · Jornada completa</div></div><span class="tag tag-accent">Abierta</span></div><div class="list-row"><div><strong>Venue Partnerships Lead</strong><div class="xs muted">Barcelona / Madrid · Jornada completa</div></div><span class="tag tag-accent">Abierta</span></div></div>` },
      contact: { title: "Contacto", body: `<form class="stack" id="fContactForm">${floatInputHtml({ id: "fcMail", label: "Tu correo electrónico", type: "email", required: true })}<div class="field"><label for="fcMsg">Mensaje</label><textarea class="textarea" id="fcMsg" required placeholder="Cuéntanos en qué podemos ayudarte..."></textarea></div><div class="row-between"><span class="xs muted">hola@krowd.app · Respuesta en &lt; 24 h</span><button class="btn btn-primary btn-sm" type="submit">Enviar</button></div></form>` },
      faqs: { title: "Preguntas frecuentes (FAQs)", body: `<div class="list-clean"><div class="list-row"><div class="stack-sm"><strong>¿Cómo funciona el código QR en la puerta?</strong><span class="xs secondary">Tu entrada genera un QR que rota cada 15 segundos y funciona incluso sin cobertura móvil.</span></div></div><div class="list-row"><div class="stack-sm"><strong>¿Puedo revender o ceder mi entrada si no puedo ir?</strong><span class="xs secondary">Sí, desde Mis entradas puedes listarla en la reventa oficial respetando las reglas del organizador o regalarla a un contacto.</span></div></div><div class="list-row"><div class="stack-sm"><strong>¿Cuándo se solicita verificación de identidad (KYC)?</strong><span class="xs secondary">Solo de forma progresiva: correo al registrarte, teléfono al comprar y documento únicamente en entradas nominales o cobros de reventa.</span></div></div></div>` },
      help: { title: "Centro de ayuda", body: `<p class="small secondary">Resolvemos incidencias con entradas, abonos SeatShare, cobros de reventa y acceso de organizadores.</p><div class="list-clean"><div class="list-row"><span>Soporte Fans</span><strong class="mono small">soporte@krowd.app</strong></div><div class="list-row"><span>Urgencias día de evento (Organizadores)</span><strong class="mono small">24/7 en panel Pro / Enterprise</strong></div></div>` },
      status: { title: "Estado del servicio", body: `<div class="list-clean"><div class="list-row"><span>Checkout y emisión de pases</span><span class="status-dot-pill status-dot-ok">Operativo</span></div><div class="list-row"><span>Validación QR en puerta (Staff)</span><span class="status-dot-pill status-dot-ok">Operativo</span></div><div class="list-row"><span>Mercado de reventa y SeatShare</span><span class="status-dot-pill status-dot-ok">Operativo</span></div><div class="list-row"><span>Liquidaciones y pagos</span><span class="status-dot-pill status-dot-ok">Operativo</span></div></div>` },
      privacy: { title: "Política de privacidad", body: `<p class="small secondary">KROWD trata tus datos personales conforme al Reglamento General de Protección de Datos (RGPD) y la LOPDGDD. Únicamente recogemos los datos necesarios para emitir tus entradas, prevenir el fraude y gestionar pagos.</p><p class="small secondary">Puedes ejercer tus derechos de acceso, rectificación, portabilidad y supresión en cualquier momento desde Configuración o escribiendo a privacidad@krowd.app.</p>` },
      cookies: { title: "Política y preferencias de cookies", body: `<div class="list-clean"><div class="list-row"><div><strong class="small">Cookies técnicas esenciales</strong><div class="xs muted">Necesarias para sesión, seguridad y preferencia de tema.</div></div><span class="status-dot-pill status-dot-ok">Siempre activas</span></div><div class="list-row"><div><strong class="small">Analítica agregada</strong><div class="xs muted">Ayuda a mejorar tiempos de carga sin rastreo publicitario.</div></div><input type="checkbox" checked/></div></div>` },
      terms: { title: "Términos y condiciones", body: `<p class="small secondary">El uso de KROWD implica la aceptación de las reglas de compra, reventa controlada y acceso fijadas por cada organizador verificado. Las entradas no son reembolsables salvo cancelación oficial del evento, en cuyo caso se ejecuta la devolución automática.</p>` },
      legal: { title: "Aviso legal", body: `<p class="small secondary">Titular: KROWD Technologies S.L. (en constitución) · Domicilio social: Barcelona, España · Contacto legal: legal@krowd.app.</p>` }
    };
    document.querySelectorAll("[data-fdoc]").forEach(b => {
      b.onclick = () => {
        const doc = footerDocs[b.dataset.fdoc];
        if (!doc) return;
        openModal(`<div class="stack"><div class="row-between"><h2>${esc(doc.title)}</h2><button class="btn btn-ghost btn-sm" id="closeFdoc" type="button">Cerrar</button></div>${doc.body}</div>`);
        $("closeFdoc").onclick = closeModal;
        if ($("fContactForm")) $("fContactForm").onsubmit = (e) => { e.preventDefault(); closeModal(); toast("Mensaje enviado al equipo de KROWD."); };
      };
    });
    document.querySelectorAll("[data-jump-cat]").forEach(b => {
      b.onclick = () => { ui.pubPage = "events"; ui.category = b.dataset.jumpCat; ui.eventId = null; ui.orgPublicId = null; window.scrollTo(0, 0); render(); };
    });
    document.querySelectorAll("[data-resale-tab]").forEach(b => { b.onclick = () => { ui.resaleTab = b.dataset.resaleTab; render(); }; });
    if ($("resaleSearch")) $("resaleSearch").oninput = (e) => { ui.resaleSearch = e.target.value; render(); $("resaleSearch")?.focus(); };
    document.querySelectorAll("[data-rk-period]").forEach(b => { b.onclick = () => { ui.rkPeriod = b.dataset.rkPeriod; render(); }; });
    document.querySelectorAll("[data-billing]").forEach(b => { b.onclick = () => { ui.billingCycle = b.dataset.billing; render(); }; });
    const updateOrgCalcDom = () => {
      const plans = state.platformConfig.plans;
      const isAnnual = ui.billingCycle === "annual";
      const calcTix = ui.orgCalcTickets;
      const calcPx = ui.orgCalcPrice;
      const calcVol = calcTix * calcPx;
      const recPlan = calcTix <= 1000 ? plans[0] : (calcTix <= 15000 ? plans[1] : plans[2]);
      const pPrice = recPlan.monthlyEur === 0 ? 0 : (isAnnual ? Math.round(recPlan.monthlyEur * 0.8) : recPlan.monthlyEur);
      const krowdCost = Math.round(pPrice + calcVol * (recPlan.feePct / 100) + calcTix * recPlan.feeFixedEur);
      const legacyCost = Math.round(calcVol * 0.10 + calcTix * 1.20);
      const savedEur = Math.max(0, legacyCost - krowdCost);
      if ($("calcRecBadge")) $("calcRecBadge").textContent = `Recomendado: ${recPlan.name}`;
      if ($("calcTixVal")) $("calcTixVal").textContent = `${calcTix.toLocaleString("es-ES")} entradas`;
      if ($("calcPxVal")) $("calcPxVal").textContent = `${calcPx} €`;
      if ($("calcVolVal")) $("calcVolVal").textContent = `${calcVol.toLocaleString("es-ES")} €`;
      if ($("calcPlanLabel")) $("calcPlanLabel").textContent = `Coste total KROWD (${recPlan.name})`;
      if ($("calcCostVal")) $("calcCostVal").textContent = `${krowdCost.toLocaleString("es-ES")} €/mes`;
      if ($("calcSaveVal")) $("calcSaveVal").textContent = `+${savedEur.toLocaleString("es-ES")} €/mes`;
      if ($("orgCalcTix")) $("orgCalcTix").style.setProperty("--pct", `${(((calcTix - 200) / (20000 - 200)) * 100).toFixed(1)}%`);
      if ($("orgCalcPrice")) $("orgCalcPrice").style.setProperty("--pct", `${(((calcPx - 10) / (80 - 10)) * 100).toFixed(1)}%`);
    };
    if ($("orgCalcTix")) $("orgCalcTix").oninput = (e) => { ui.orgCalcTickets = Number(e.target.value); updateOrgCalcDom(); };
    if ($("orgCalcPrice")) $("orgCalcPrice").oninput = (e) => { ui.orgCalcPrice = Number(e.target.value); updateOrgCalcDom(); };
    document.querySelectorAll("[data-pgc-group]").forEach(row => {
      row.onclick = () => {
        const id = row.dataset.pgcGroup;
        ui.pgcCollapsed[id] = !ui.pgcCollapsed[id];
        render();
      };
    });
    if ($("pgcToggleAll")) $("pgcToggleAll").onclick = () => {
      const ids = ["g-sales", "g-resale", "g-community", "g-finance"];
      const allClosed = ids.every(id => ui.pgcCollapsed[id]);
      ids.forEach(id => { ui.pgcCollapsed[id] = !allClosed; });
      render();
    };
    document.querySelectorAll("[data-prof-tab]").forEach(b => { b.onclick = () => { ui.profTab = b.dataset.profTab; render(); }; });
    if ($("newsletterForm")) $("newsletterForm").onsubmit = (e) => { e.preventDefault(); const v = ($("nlEmail")?.value || "").trim(); if (v) { $("nlEmail").value = ""; toast(`Suscrito ${v} a la lista de preventas KROWD.`); } };
    document.querySelectorAll("[data-login-role]").forEach(b => { b.onclick = () => loginAs(b.dataset.loginRole); });
    document.querySelectorAll("[data-land-enter-ev]").forEach(b => { b.onclick = () => { state.sessionRole = "fan"; ui.tab = "events"; ui.eventId = b.dataset.landEnterEv; save(); render(); }; });

    // 3D Center-Focus Perspective Swipe Carousels (infinite loop + touch swipe + mouse drag + arrows + dots)
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll("[data-swipe-deck]").forEach(track => {
      const deckId = track.dataset.swipeDeck;
      const infN = Number(track.dataset.swipeInfinite || 0);
      const isInf = infN >= 3;
      const slides = [...track.querySelectorAll(".k-swipe-slide")];
      const dots = [...document.querySelectorAll(`[data-swipe-dots="${deckId}"] .k-swipe-dot`)];
      if (!slides.length) return;

      const getStepWidth = () => {
        if (slides.length >= 2) return slides[1].offsetLeft - slides[0].offsetLeft;
        return (slides[0].offsetWidth || 320) + 22;
      };

      const updatePerspective = () => {
        const trackRect = track.getBoundingClientRect();
        const centerX = trackRect.left + trackRect.width / 2;
        const stepW = Math.max(1, getStepWidth());
        let closestIdx = 0;
        let minAbs = Infinity;
        slides.forEach((sl, idx) => {
          const r = sl.getBoundingClientRect();
          const slCenter = r.left + r.width / 2;
          const rawD = (slCenter - centerX) / stepW;
          const clampedD = Math.max(-1.6, Math.min(1.6, rawD));
          const absD = Math.min(1.3, Math.abs(rawD));
          if (!reducedMotion) {
            sl.style.setProperty("--d", clampedD.toFixed(3));
            sl.style.setProperty("--abs-d", absD.toFixed(3));
          }
          if (Math.abs(rawD) < minAbs) {
            minAbs = Math.abs(rawD);
            closestIdx = idx;
          }
        });
        const realIdx = isInf ? (closestIdx % infN) : closestIdx;
        slides.forEach((sl, idx) => sl.classList.toggle("is-center", idx === closestIdx));
        dots.forEach((dt, idx) => dt.classList.toggle("active", idx === realIdx));
        track.dataset.activeIdx = String(closestIdx);
        track.dataset.realIdx = String(realIdx);
      };

      const scrollToIdx = (idx, smooth = true) => {
        const clamped = Math.max(0, Math.min(slides.length - 1, idx));
        const sl = slides[clamped];
        if (!sl) return;
        const targetLeft = sl.offsetLeft - (track.clientWidth - sl.offsetWidth) / 2;
        track.scrollTo({ left: Math.max(0, targetLeft), behavior: smooth ? "smooth" : "auto" });
      };

      const normalizeInfiniteLoop = () => {
        if (!isInf) return;
        const active = Number(track.dataset.activeIdx || infN);
        const setWidth = infN * getStepWidth();
        if (active < infN) {
          const prevBehavior = track.style.scrollBehavior;
          track.style.scrollBehavior = "auto";
          track.scrollLeft += setWidth;
          track.style.scrollBehavior = prevBehavior;
          updatePerspective();
        } else if (active >= infN * 2) {
          const prevBehavior = track.style.scrollBehavior;
          track.style.scrollBehavior = "auto";
          track.scrollLeft -= setWidth;
          track.style.scrollBehavior = prevBehavior;
          updatePerspective();
        }
      };

      let rafPending = false;
      let idleTimer = null;
      track.addEventListener("scroll", () => {
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(() => {
            rafPending = false;
            updatePerspective();
          });
        }
        if (isInf) {
          clearTimeout(idleTimer);
          idleTimer = setTimeout(normalizeInfiniteLoop, 140);
        }
      }, { passive: true });

      if (deckId === "homeCarousel") {
        if ($("carPrev")) $("carPrev").onclick = () => {
          normalizeInfiniteLoop();
          scrollToIdx(Number(track.dataset.activeIdx || infN) - 1, true);
        };
        if ($("carNext")) $("carNext").onclick = () => {
          normalizeInfiniteLoop();
          scrollToIdx(Number(track.dataset.activeIdx || infN) + 1, true);
        };
      }

      dots.forEach((dt, idx) => {
        dt.onclick = () => scrollToIdx(isInf ? infN + idx : idx, true);
      });

      // Desktop mouse drag (distinguishes drag vs click so cards open cleanly)
      let isDown = false, startX = 0, scrollStart = 0, movedPx = 0;
      track.addEventListener("mousedown", (e) => {
        isDown = true;
        movedPx = 0;
        track.classList.add("dragging");
        startX = e.pageX;
        scrollStart = track.scrollLeft;
      });
      const stopDrag = () => {
        if (!isDown) return;
        isDown = false;
        track.classList.remove("dragging");
        if (movedPx > 8) {
          scrollToIdx(Number(track.dataset.activeIdx || 0), true);
        }
      };
      track.addEventListener("mouseleave", stopDrag);
      track.addEventListener("mouseup", stopDrag);
      track.addEventListener("mousemove", (e) => {
        if (!isDown) return;
        e.preventDefault();
        const dx = e.pageX - startX;
        movedPx = Math.max(movedPx, Math.abs(dx));
        track.scrollLeft = scrollStart - dx * 1.15;
      });
      track.addEventListener("click", (e) => {
        if (movedPx > 8) {
          e.preventDefault();
          e.stopPropagation();
          movedPx = 0;
        }
      }, true);

      // Center initial showcase card (in the middle cloned set if infinite)
      const baseInit = (slides.length >= 3 && window.innerWidth > 680) ? 1 : 0;
      const initIdx = isInf ? infN + baseInit : baseInit;
      requestAnimationFrame(() => {
        scrollToIdx(initIdx, false);
        updatePerspective();
      });
    });

    // Mobile 5-tab inverse drop-up menus
    document.querySelectorAll("[data-mob-group]").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const gid = btn.dataset.mobGroup;
        ui.openMobGroup = ui.openMobGroup === gid ? null : gid;
        render();
      };
    });
    if (!window.__krowdMobGrpDocBound) {
      window.__krowdMobGrpDocBound = true;
      document.addEventListener("click", (e) => {
        if (ui.openMobGroup && !e.target.closest("[data-mob-wrap]")) {
          ui.openMobGroup = null;
          render();
        }
      });
    }

    // Multi-Plane Parallax + Specular Sheen on Hero Ticket Stack
    const heroWow = $("heroWow");
    const heroBg = $("heroParallaxBg");
    const ticketCard = $("heroTicketCard");
    if (!reducedMotion && heroWow && heroBg) {
      heroWow.addEventListener("mousemove", (e) => {
        const r = heroWow.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        heroBg.style.transform = `translate3d(${(-nx * 18).toFixed(1)}px, ${(-ny * 14).toFixed(1)}px, 0) scale(1.03)`;
      });
      heroWow.addEventListener("mouseleave", () => { heroBg.style.transform = ""; });
    }
    if (!reducedMotion && ticketCard) {
      ticketCard.addEventListener("mousemove", (e) => {
        const r = ticketCard.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        ticketCard.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        ticketCard.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        ticketCard.style.transform = `rotateY(${((x - 0.5) * 12).toFixed(2)}deg) rotateX(${(-(y - 0.5) * 10).toFixed(2)}deg) translateY(-4px)`;
      });
      ticketCard.addEventListener("mouseleave", () => { ticketCard.style.transform = ""; });
    }

    // Scroll-Reveal Choreography via IntersectionObserver
    const reveals = document.querySelectorAll(".reveal-up");
    if (reveals.length) {
      if (reducedMotion || typeof IntersectionObserver === "undefined") {
        reveals.forEach(el => el.classList.add("is-visible"));
      } else {
        const io = new IntersectionObserver((entries) => {
          entries.forEach(en => {
            if (en.isIntersecting) {
              en.target.classList.add("is-visible");
              io.unobserve(en.target);
            }
          });
        }, { threshold: 0.08 });
        reveals.forEach(el => io.observe(el));
      }
    }

    document.querySelectorAll("[data-tab]").forEach(b => { b.onclick = () => guardUnsavedAnalytics(() => { ui.tab = b.dataset.tab; ui.sub = "list"; ui.eventId = null; ui.orgPublicId = null; ui.artistPublicId = null; ui.fanPublicId = null; ui.momentId = null; ui.notifOpen = false; ui.openDd = null; ui.openMobGroup = null; render(); }); });
    document.querySelectorAll("[data-sub]").forEach(b => { b.onclick = () => { ui.sub = b.dataset.sub; render(); }; });
    document.querySelectorAll("[data-cat]").forEach(b => { b.onclick = () => { ui.category = b.dataset.cat; render(); }; });
    document.querySelectorAll("[data-ev-view]").forEach(b => { b.onclick = () => { ui.evView = b.dataset.evView; render(); }; });
    document.querySelectorAll("[data-evcal-nav]").forEach(b => {
      b.onclick = () => {
        const [y, m] = (ui.evCalMonth || "2026-12").split("-").map(Number);
        const dt = new Date(y, m - 1 + Number(b.dataset.evcalNav), 1);
        ui.evCalMonth = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
        ui.evCalDay = null;
        render();
      };
    });
    document.querySelectorAll("[data-evcal-jump]").forEach(b => { b.onclick = () => { ui.evCalMonth = b.dataset.evcalJump; ui.evCalDay = null; render(); }; });
    document.querySelectorAll("[data-evcal-day]").forEach(b => { b.onclick = () => { ui.evCalDay = ui.evCalDay === b.dataset.evcalDay ? null : b.dataset.evcalDay; render(); }; });
    if ($("evCalClearDay")) $("evCalClearDay").onclick = () => { ui.evCalDay = null; render(); };
    if ($("evCalMineToggle")) $("evCalMineToggle").onchange = (e) => { ui.evCalMineOnly = e.target.checked; ui.evCalDay = null; render(); };
    document.querySelectorAll("[data-map-org]").forEach(b => { b.onclick = () => { ui.evMapOrgId = b.dataset.mapOrg; render(); }; });
    document.querySelectorAll("[data-map-rad]").forEach(b => { b.onclick = () => { ui.evMapRadius = b.dataset.mapRad; render(); }; });

    // Clean POI-Free Interactive Leaflet Map (Esri Light/Dark Gray Canvas + smooth in-place flyTo)
    const mapEl = $("krowdLeafletMap");
    if (window.__krowdMap) {
      try { window.__krowdMap.remove(); } catch (e) {}
      window.__krowdMap = null;
    }
    if (mapEl && window.L && window.__krowdMapPayload) {
      const { pins, activeOrgId } = window.__krowdMapPayload;
      const isDark = currentTheme === "dark";
      const map = window.L.map(mapEl, {
        center: [41.3855, 2.165],
        zoom: 13,
        minZoom: 11,
        maxZoom: 16,
        zoomControl: true,
        scrollWheelZoom: true,
        zoomAnimation: true,
        fadeAnimation: true,
        markerZoomAnimation: true,
        inertia: true,
        inertiaDeceleration: 2400
      });
      window.__krowdMap = map;
      const baseLayer = isDark
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        : "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
      const refLayer = isDark
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
        : "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}";
      window.L.tileLayer(baseLayer, { maxZoom: 16, attribution: "&copy; Esri" }).addTo(map);
      window.L.tileLayer(refLayer, { maxZoom: 16, pane: "overlayPane" }).addTo(map);

      // User location marker (Pl. Catalunya)
      const meIcon = window.L.divIcon({
        className: "k-leaflet-me-wrap",
        html: `<div class="k-map-me-dot"><span class="k-map-me-pulse"></span><span class="k-map-me-lbl">Tú · Pl. Catalunya</span></div>`,
        iconSize: [120, 40],
        iconAnchor: [60, 20]
      });
      window.L.marker([41.3870, 2.1700], { icon: meIcon, interactive: false }).addTo(map);

      // Venue interactive pins (in-place update + smooth flyTo, zero map reload)
      const boundsPts = [[41.3870, 2.1700]];
      const markerRefs = [];
      const bindDrawerLinks = () => {
        const drawer = $("kMapDrawer");
        if (!drawer) return;
        drawer.querySelectorAll("[data-open-ev]").forEach(b => { b.onclick = () => openEventWithMorph(b.dataset.openEv, b); });
        drawer.querySelectorAll("[data-open-org]").forEach(b => { b.onclick = () => { ui.orgPublicId = b.dataset.openOrg; ui.eventId = null; window.scrollTo(0, 0); render(); }; });
      };
      pins.forEach(p => {
        boundsPts.push([p.lat, p.lng]);
        const isAct = p.org.id === activeOrgId;
        const pinIcon = window.L.divIcon({
          className: "k-leaflet-pin-wrap",
          html: `<div class="k-map-pin ${isAct ? "active" : ""}" data-pin-oid="${p.org.id}"><img class="k-map-pin-thumb" src="${orgImage(p.org)}" alt=""/><span>${eur(p.minP)} · ${p.evs.length} ev.</span></div>`,
          iconSize: [150, 42],
          iconAnchor: [0, 0]
        });
        const mk = window.L.marker([p.lat, p.lng], { icon: pinIcon, zIndexOffset: isAct ? 600 : 100 }).addTo(map);
        markerRefs.push({ oid: p.org.id, mk, pin: p });
        mk.on("click", () => {
          ui.evMapOrgId = p.org.id;
          markerRefs.forEach(r => {
            const el = r.mk.getElement()?.querySelector(".k-map-pin");
            if (el) el.classList.toggle("active", r.oid === p.org.id);
            r.mk.setZIndexOffset(r.oid === p.org.id ? 600 : 100);
          });
          const drawer = $("kMapDrawer");
          if (drawer) {
            drawer.innerHTML = renderMapDrawerInner(p);
            bindDrawerLinks();
          }
          map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 14), { duration: 0.65, easeLinearity: 0.25 });
        });
      });

      if (boundsPts.length > 1) {
        map.fitBounds(boundsPts, { padding: [70, 56], maxZoom: 14, animate: false });
      }
      if ($("mapRecenterBtn")) {
        $("mapRecenterBtn").onclick = () => {
          if (boundsPts.length > 1) map.flyToBounds(boundsPts, { padding: [70, 56], maxZoom: 14, duration: 0.65 });
          else map.flyTo([41.3855, 2.165], 13, { duration: 0.65 });
        };
      }
    }
    if ($("evSearch")) $("evSearch").oninput = (e) => { ui.search = e.target.value; render(); $("evSearch")?.focus(); };

    if ($("notifBtn")) $("notifBtn").onclick = (e) => { e.stopPropagation(); ui.notifOpen = !ui.notifOpen; ui.userMenuOpen = false; render(); };
    if ($("markNotifsRead")) $("markNotifsRead").onclick = (e) => { e.stopPropagation(); (state.notifications || []).forEach(n => { n.unread = false; }); save(); render(); };
    if (!window.__krowdNotifDocBound) {
      window.__krowdNotifDocBound = true;
      document.addEventListener("click", (e) => {
        if (ui.notifOpen && !e.target.closest("#notifWrap")) { ui.notifOpen = false; render(); }
      });
    }

    const openEventWithMorph = (evId, triggerEl) => {
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let srcImg = triggerEl ? triggerEl.querySelector("img") : null;
      if (!srcImg && triggerEl) {
        const card = triggerEl.closest(".ev-rich-card, .k-swipe-card, .ev-agenda-row, .featured-banner");
        if (card) srcImg = card.querySelector("img");
      }
      const srcRect = (!reduced && srcImg) ? srcImg.getBoundingClientRect() : null;
      const srcUrl = srcImg ? srcImg.currentSrc || srcImg.src : null;
      const srcRadius = srcImg ? getComputedStyle(srcImg.closest(".k-swipe-card, .ev-rich-media, .ev-agenda-thumb") || srcImg).borderRadius : "18px";

      ui.eventId = evId;
      ui.orgPublicId = null;
      ui.fanPublicId = null;
      ui.artistPublicId = null;
      ui.seatId = null;
      ui.homeCatJustSwitched = false;
      window.scrollTo(0, 0);
      render();

      if (srcRect && srcUrl && srcRect.width > 20 && srcRect.height > 20) {
        const destHero = document.querySelector(".ev-hero");
        const destImg = document.querySelector(".ev-hero-img");
        if (destHero && destImg) {
          const destRect = destHero.getBoundingClientRect();
          const destRadius = getComputedStyle(destHero).borderRadius || "22px";
          destImg.style.opacity = "0";
          const clone = document.createElement("img");
          clone.src = srcUrl;
          clone.className = "k-morph-clone";
          clone.style.left = `${srcRect.left}px`;
          clone.style.top = `${srcRect.top}px`;
          clone.style.width = `${srcRect.width}px`;
          clone.style.height = `${srcRect.height}px`;
          clone.style.borderRadius = srcRadius;
          document.body.appendChild(clone);
          const anim = clone.animate([
            { left: `${srcRect.left}px`, top: `${srcRect.top}px`, width: `${srcRect.width}px`, height: `${srcRect.height}px`, borderRadius: srcRadius, opacity: 1 },
            { left: `${destRect.left}px`, top: `${destRect.top}px`, width: `${destRect.width}px`, height: `${destRect.height}px`, borderRadius: destRadius, opacity: 0.92 }
          ], { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
          anim.onfinish = () => {
            destImg.style.transition = "opacity 160ms ease-out";
            destImg.style.opacity = "1";
            clone.remove();
          };
        }
      }
    };
    document.querySelectorAll("[data-home-cat]").forEach(b => {
      b.onclick = () => {
        if (ui.homeCat === b.dataset.homeCat) return;
        ui.homeCat = b.dataset.homeCat;
        ui.homeCatJustSwitched = true;
        render();
        setTimeout(() => { ui.homeCatJustSwitched = false; }, 380);
      };
    });
    document.querySelectorAll("[data-open-ev]").forEach(b => { b.onclick = () => openEventWithMorph(b.dataset.openEv, b); });
    document.querySelectorAll("[data-open-org]").forEach(b => { b.onclick = () => { ui.orgPublicId = b.dataset.openOrg; ui.fanPublicId = null; ui.artistPublicId = null; render(); }; });
    document.querySelectorAll("[data-open-art]").forEach(b => { b.onclick = () => { ui.artistPublicId = b.dataset.openArt; ui.fanPublicId = null; ui.eventId = null; window.scrollTo(0, 0); render(); }; });
    if ($("backArtProf")) $("backArtProf").onclick = () => { ui.artistPublicId = null; render(); };
    document.querySelectorAll("[data-open-fan]").forEach(b => { b.onclick = () => { ui.fanPublicId = b.dataset.openFan; ui.artistPublicId = null; ui.pubFanTab = "posts"; window.scrollTo(0, 0); render(); }; });
    document.querySelectorAll("[data-pub-fan-tab]").forEach(b => { b.onclick = () => { ui.pubFanTab = b.dataset.pubFanTab; render(); }; });
    document.querySelectorAll("[data-follow-fan]").forEach(b => {
      b.onclick = () => {
        const me = getFan(), tid = b.dataset.followFan, target = getFan(tid);
        if (me.followingFans.includes(tid)) { me.followingFans = me.followingFans.filter(x => x !== tid); toast(`Has dejado de seguir a ${target.name}.`); }
        else { me.followingFans.push(tid); toast(`Ahora sigues a ${target.name}.`); }
        save(); render();
      };
    });
    document.querySelectorAll("[data-switch-fan]").forEach(b => {
      b.onclick = () => {
        state.sessionRole = "fan"; state.activeFanId = b.dataset.switchFan; ui.fanPublicId = null; ui.tab = "profile";
        save(); toast(`Sesión cambiada a ${getFan().name}.`); render();
      };
    });
    if ($("fanAccountSel")) $("fanAccountSel").onchange = (e) => { state.activeFanId = e.target.value; save(); toast(`Perfil activo: ${getFan().name}.`); render(); };
    if ($("backFanProf")) $("backFanProf").onclick = () => { ui.fanPublicId = null; render(); };
    document.querySelectorAll("[data-open-mom]").forEach(b => { b.onclick = () => { ui.momentId = b.dataset.openMom; render(); }; });
    if ($("backEvs")) $("backEvs").onclick = () => { ui.eventId = null; render(); };
    if ($("backOrgs")) $("backOrgs").onclick = () => { ui.orgPublicId = null; render(); };
    if ($("backMkt")) $("backMkt").onclick = () => { ui.momentId = null; render(); };

    document.querySelectorAll("input[name='ttP']").forEach(r => { r.onchange = () => { ui.ticketTypeId = r.value; ui.qty = 1; render(); }; });
    if ($("qtyMinus")) $("qtyMinus").onclick = () => { if (ui.qty > 1) { ui.qty -= 1; render(); } };
    if ($("qtyPlus")) $("qtyPlus").onclick = () => { ui.qty += 1; render(); };
    document.querySelectorAll("[data-follow-art]").forEach(b => {
      b.onclick = () => {
        const f = getFan(), aid = b.dataset.followArt, a = getArtist(aid);
        if (f.followingArtists.includes(aid)) { f.followingArtists = f.followingArtists.filter(x => x !== aid); a.followers -= 1; toast(`Has dejado de seguir a ${a.name}.`); }
        else { f.followingArtists.push(aid); a.followers += 1; toast(`Ahora sigues a ${a.name}.`); }
        save(); render();
      };
    });
    document.querySelectorAll("[data-sess-day]").forEach(b => { b.onclick = () => { ui.sessionDayIdx = Number(b.dataset.sessDay); ui.sessionSlot = null; render(); }; });
    document.querySelectorAll("[data-sess-slot]").forEach(b => { b.onclick = () => { ui.sessionSlot = b.dataset.sessSlot; render(); }; });
    if ($("openPackModalBtn")) $("openPackModalBtn").onclick = () => openPackOpeningModal((ui.unopenedPacks || [])[0] || null);
    if ($("seatAngleSlider")) $("seatAngleSlider").oninput = (e) => {
      const val = Number(e.target.value || 50);
      ui.seatAngle = val;
      e.target.style.setProperty("--pct", `${(((val - 12) / 76) * 100).toFixed(1)}%`);
      const vp = $("kSeatViewport");
      if (vp) vp.style.setProperty("--beam-x", `${val}%`);
      const hourVal = 17 + ((val - 12) / 76) * 4;
      const hh = Math.floor(hourVal);
      const mm = Math.round((hourVal - hh) * 60 / 15) * 15;
      const timeStr = `${String(mm === 60 ? hh + 1 : hh).padStart(2, "0")}:${String(mm === 60 ? 0 : mm).padStart(2, "0")}`;
      if ($("seatTimeVal")) $("seatTimeVal").textContent = `${timeStr} h`;
      const ev = getEvent(ui.eventId);
      const map = ev ? state.seatMaps[ev.mapId] : null;
      const selSeat = map && ui.seatId ? map.seats.find(s => s.id === ui.seatId) : null;
      const selZone = map ? (selSeat ? map.zones.find(z => z.id === selSeat.zoneId) : map.zones[0]) : null;
      const isCovered = selZone ? selZone.covered !== false : false;
      const lbl = isCovered
        ? `Grada cubierta · Protegida de sol y lluvia (${timeStr})`
        : (hourVal < 19.5 ? `Zona descubierta · Sol directo a las ${timeStr}` : `Zona descubierta · Sombra al atardecer (${timeStr})`);
      if ($("seatDistLbl")) $("seatDistLbl").textContent = lbl;
    };
    if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll(".k-strat-card").forEach(card => {
        card.addEventListener("pointermove", (e) => {
          if (e.pointerType === "touch") return;
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
          card.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
          card.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
        });
        card.addEventListener("pointerleave", () => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        });
      });
    }
    document.querySelectorAll("[data-seat]").forEach(b => { b.onclick = () => { ui.seatId = ui.seatId === b.dataset.seat ? null : b.dataset.seat; render(); }; });

    if ($("buyBtn")) $("buyBtn").onclick = () => {
      const ev = getEvent(ui.eventId);
      if (!checkTransactionAllowed(ev)) return;
      const tt = ev.ticketTypes.find(t => t.id === ui.ticketTypeId) || ev.ticketTypes[0];
      const map = state.seatMaps[ev.mapId];
      const isSeated = !!(map && map.mode === "seated");
      const seat = isSeated ? map.seats.find(s => s.id === ui.seatId) : null;
      if (isSeated && !seat) { toast("Selecciona un asiento en el plano."); return; }
      const qty = isSeated ? 1 : Math.max(1, ui.qty || 1);
      const unitP = seat ? seat.price : tt.price;
      const baseTotal = unitP * qty;
      const openPayModal = () => {
        let payMethod = "card";
        let discountPct = 0;
        const renderPayBody = () => {
          const finalTotal = +(baseTotal * (1 - discountPct / 100)).toFixed(2);
          openModal(`
            <div class="stack">
              <div class="row-between"><h3>Confirmar compra</h3><button class="btn btn-ghost btn-sm" id="closePayM" type="button">Cerrar</button></div>
              <div class="surface stack-sm" style="padding:14px">
                <div class="small" style="font-weight:700">${esc(ev.title)}</div>
                <div class="xs muted">${esc(ev.date)} · ${seat ? `${esc(seat.zoneName)} ${seat.row}${seat.num}` : `${esc(tt.name)} ×${qty}`}</div>
                <div class="row-between small" style="padding-top:8px;border-top:1px solid var(--border)">
                  <span>Total a pagar${discountPct ? ` (-${discountPct}%)` : ""}</span>
                  <strong class="mono">${eur(finalTotal)}</strong>
                </div>
              </div>
              <div class="stack-sm">
                <label class="xs muted" style="font-weight:600">Método de pago</label>
                <div class="pay-method-grid">
                  ${[
                    { id: "card", label: "Tarjeta ···· 4242" },
                    { id: "apple", label: "Apple Pay" },
                    { id: "google", label: "Google Pay" },
                    { id: "bizum", label: "Bizum" }
                  ].map(pm => `<button class="pay-method-opt ${payMethod === pm.id ? "active" : ""}" data-pm="${pm.id}" type="button">${esc(pm.label)}</button>`).join("")}
                </div>
              </div>
              <div class="row" style="gap:8px">
                <input class="input" id="promoIn" placeholder="Código promo (KROWD10 o INVITADO)" style="flex:1"/>
                <button class="btn btn-sm" id="applyPromoBtn" type="button">Aplicar</button>
              </div>
              <button class="btn btn-primary" id="confirmPayBtn" type="button">Pagar ${eur(finalTotal)}</button>
            </div>
          `);
          $("closePayM").onclick = closeModal;
          document.querySelectorAll("[data-pm]").forEach(b => { b.onclick = () => { payMethod = b.dataset.pm; renderPayBody(); }; });
          $("applyPromoBtn").onclick = () => {
            const code = ($("promoIn").value || "").trim().toUpperCase();
            if (code === "KROWD10") { discountPct = 10; toast("Descuento del 10 % aplicado."); renderPayBody(); }
            else if (code === "INVITADO") { discountPct = 100; toast("Invitación aplicada (0,00 €)."); renderPayBody(); }
            else { toast("Código promocional no válido o caducado."); }
          };
          $("confirmPayBtn").onclick = () => {
            closeModal();
            const run = () => {
              if (!state.sessionRole) { state.sessionRole = "fan"; }
              let lastId = "";
              for (let i = 0; i < qty; i++) {
                lastId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
                state.tickets.unshift({ id: lastId, eventId: ev.id, ticketTypeId: tt.id, ownerFanId: getFan().id, pricePaid: +(unitP * (1 - discountPct / 100)).toFixed(2), nominalPrice: unitP, nominal: tt.nominal, seatLabel: seat ? `${seat.zoneName} ${seat.row}${seat.num}` : tt.name, status: "valid", checkedIn: false, listedForResale: false, resalePrice: null });
              }
              if (seat) { seat.status = "sold"; ui.seatId = null; }
              tt.sold += qty; getOrg(ev.orgId).financials.grossEur += finalTotal;
              state.notifications = state.notifications || [];
              state.notifications.unshift({ id: `not-${Date.now()}`, unread: true, time: "Ahora", title: `Entrada confirmada: ${ev.title}`, body: `Pago completado (${eur(finalTotal)}). Pase #${lastId} listo en Mis entradas.` });
              ui.qty = 1;
              save(); ui.eventId = null; ui.tab = "tickets"; toast(qty > 1 ? `Ya estás dentro. ${qty} entradas listas en tu móvil.` : `Ya estás dentro. Entrada ${lastId} lista.`); render();
            };
            withModalLoader("Emitiendo tu pase digital...", run, 680);
          };
        };
        renderPayBody();
      };
      if (tt.nominal || baseTotal >= 250) requireKycL2("comprar esta entrada nominal", openPayModal); else openPayModal();
    };
    if ($("wlBtn")) $("wlBtn").onclick = () => {
      state.waitlists = state.waitlists || [];
      const idx = state.waitlists.indexOf(ui.eventId);
      if (idx >= 0) { state.waitlists.splice(idx, 1); toast("Has salido de la lista de espera."); }
      else { state.waitlists.push(ui.eventId); toast("Apuntado a la lista de espera exclusiva. Te avisaremos por turno de 15 min."); }
      save(); render();
    };

    document.querySelectorAll("[data-buy-resale]").forEach(b => {
      b.onclick = () => {
        const tkt = state.tickets.find(x => x.id === b.dataset.buyResale);
        const ev = tkt ? getEvent(tkt.eventId) : null;
        if (!tkt || !checkTransactionAllowed(ev)) return;
        const seller = getFan(tkt.ownerFanId);
        const run = () => { if (!state.sessionRole) state.sessionRole = "fan"; tkt.ownerFanId = getFan().id; tkt.listedForResale = false; tkt.status = "valid"; save(); ui.tab = "tickets"; ui.eventId = null; toast(`Ya estás dentro. Entrada ${tkt.id} comprada.`); render(); };
        openConfirmModal({
          title: t("confirmBuyResaleTitle"),
          desc: `${ev ? ev.title : tkt.id} · Vendedor: ${seller ? seller.name : "Fan verificado"}. El importe se transfiere al instante y el pase queda a tu nombre.`,
          meta: `${eur(tkt.resalePrice)} · ${t("mktNoMarkup")} · #${tkt.id}`,
          confirmLabel: `${t("confirmBuyResaleBtn")} · ${eur(tkt.resalePrice)}`,
          tone: "primary",
          onConfirm: () => { if (tkt.nominal) requireKycL2("comprar entrada nominal en reventa", run); else run(); }
        });
      };
    });
    if ($("buyMomBtn")) $("buyMomBtn").onclick = () => {
      const m = MOMENTS.find(x => x.id === ui.momentId);
      if (!m) return;
      openConfirmModal({
        title: "¿Confirmar compra de Momento?",
        desc: `Añadirás «${m.title}» (${m.artist}) a tu colección verificada de perfil.`,
        meta: `${eur(m.priceEur)} · Edición ${m.edition}`,
        confirmLabel: `Comprar · ${eur(m.priceEur)}`,
        tone: "primary",
        onConfirm: () => {
          getFan().moments.unshift({ id: m.id, title: m.title, artist: m.artist, edition: m.edition, floorEur: m.priceEur });
          save(); toast("Momento añadido a tu perfil."); ui.momentId = null; render();
        }
      });
    };

    document.querySelectorAll("[data-open-qr]").forEach(b => { b.onclick = (e) => { e.stopPropagation(); openDoorPassModal(b.dataset.openQr); }; });
    document.querySelectorAll("[data-unresale]").forEach(b => {
      b.onclick = () => {
        const tkt = state.tickets.find(x => x.id === b.dataset.unresale);
        if (!tkt || tkt.ownerFanId !== getFan().id) { toast("Solo el titular puede retirar esta entrada."); return; }
        const ev = getEvent(tkt.eventId);
        openConfirmModal({
          title: t("confirmUnresaleTitle"),
          desc: t("confirmUnresaleDesc"),
          meta: `${ev ? ev.title : tkt.id} · #${tkt.id}`,
          confirmLabel: t("confirmUnresaleBtn"),
          tone: "primary",
          onConfirm: () => {
            tkt.listedForResale = false; tkt.resalePrice = null; tkt.status = "valid";
            save(); toast(`Entrada ${tkt.id} retirada de la reventa oficial.`); render();
          }
        });
      };
    });
    document.querySelectorAll("[data-resale]").forEach(b => {
      b.onclick = () => requireKycL2("revender tu entrada", () => {
        const t = state.tickets.find(x => x.id === b.dataset.resale);
        const ev = t ? getEvent(t.eventId) : null;
        if (!t || t.ownerFanId !== getFan().id) { toast("Solo el titular puede revender esta entrada."); return; }
        if (!checkTransactionAllowed(ev)) return;
        const org = getOrg(ev.orgId);
        const maxPrice = +(t.nominalPrice * ((ev.policy.maxResalePct || 100) / 100)).toFixed(2);
        openModal(`
          <form class="stack" id="resaleF">
            <div class="row-between"><h3>Revender entrada #${esc(t.id)}</h3><button class="btn btn-ghost btn-sm" id="closeResM" type="button">Cerrar</button></div>
            <div class="small muted">${esc(ev.title)} · Precio nominal ${eur(t.nominalPrice)} · Tope máximo ${eur(maxPrice)}</div>
            <div class="field"><label for="resP">Precio de venta (€)</label><input class="input mono" id="resP" type="number" step="0.5" min="1" max="${maxPrice}" value="${t.nominalPrice}" required/></div>
            <div class="field"><label for="resDest">Canal</label><select class="select" id="resDest"><option value="market">Marketplace oficial KROWD (prioridad lista de espera)</option><option value="contact">Enlace privado para un contacto</option></select></div>
            <div class="surface stack-sm small" id="resSplitBox" style="padding:12px"></div>
            <button class="btn btn-primary" type="submit">Publicar en reventa</button>
          </form>
        `);
        const updateSplit = () => {
          const val = Math.min(maxPrice, Math.max(1, Number($("resP").value || t.nominalPrice)));
          const sp = calcSplit(t.nominalPrice, val, org);
          $("resSplitBox").innerHTML = `<div class="row-between"><span>Recibirás</span><strong class="mono">${eur(sp.seller)}</strong></div><div class="row-between xs muted"><span>Royalty ${esc(org.name)}</span><span class="mono">${eur(sp.oRoy)}</span></div><div class="row-between xs muted"><span>Gestión KROWD</span><span class="mono">${eur(sp.pFee)}</span></div>`;
        };
        updateSplit();
        $("resP").oninput = updateSplit;
        $("closeResM").onclick = closeModal;
        $("resaleF").onsubmit = (e) => {
          e.preventDefault();
          const val = Math.min(maxPrice, Math.max(1, Number($("resP").value || t.nominalPrice)));
          t.listedForResale = true; t.resalePrice = val; t.status = "listed";
          save(); closeModal(); toast(`Entrada ${t.id} listada a ${eur(val)}.`); render();
        };
      });
    });
    document.querySelectorAll("[data-return-org]").forEach(b => {
      b.onclick = () => {
        const t = state.tickets.find(x => x.id === b.dataset.returnOrg);
        const ev = getEvent(t.eventId), org = getOrg(ev.orgId);
        const refund = +(t.pricePaid * 0.85).toFixed(2);
        openModal(`
          <div class="stack">
            <div class="row-between"><h3>Devolver entrada a ${esc(org.name)}</h3><button class="btn btn-ghost btn-sm" id="closeRetM" type="button">Cerrar</button></div>
            <p class="small secondary">El organizador tiene activa la devolución voluntaria. Recibirás el 85 % (${eur(refund)}) y tu plaza volverá a la taquilla oficial.</p>
            <div class="row" style="justify-content:flex-end"><button class="btn btn-sm" id="cancelRetM" type="button">Cancelar</button><button class="btn btn-primary btn-sm" id="confirmRetM" type="button">Confirmar devolución (${eur(refund)})</button></div>
          </div>
        `);
        $("closeRetM").onclick = closeModal;
        $("cancelRetM").onclick = closeModal;
        $("confirmRetM").onclick = () => {
          state.tickets = state.tickets.filter(x => x.id !== t.id);
          const tt = ev.ticketTypes.find(x => x.id === t.ticketTypeId);
          if (tt && tt.sold > 0) tt.sold -= 1;
          save(); closeModal(); toast(`Entrada ${t.id} devuelta. Reembolso de ${eur(refund)} en proceso.`); render();
        };
      };
    });
    document.querySelectorAll("[data-gift]").forEach(b => {
      b.onclick = () => {
        const t = state.tickets.find(x => x.id === b.dataset.gift);
        const ev = getEvent(t.eventId), me = getFan();
        const others = state.fans.filter(x => x.id !== me.id).slice(0, 8);
        openModal(`
          <form class="stack" id="giftF">
            <div class="row-between"><h3>Regalar entrada #${esc(t.id)}</h3><button class="btn btn-ghost btn-sm" id="closeGiftM" type="button">Cerrar</button></div>
            <div class="small muted">${esc(ev.title)} · ${esc(t.seatLabel)} (transferencia sin coste)</div>
            <div class="field"><label for="giftSel">Elegir contacto en KROWD</label><select class="select" id="giftSel">${others.map(u => `<option value="${u.id}">${esc(u.name)} (${esc(u.handle)})</option>`).join("")}</select></div>
            <button class="btn btn-primary" type="submit">Transferir entrada</button>
          </form>
        `);
        $("closeGiftM").onclick = closeModal;
        $("giftF").onsubmit = (e) => {
          e.preventDefault();
          const target = getFan($("giftSel").value);
          t.ownerFanId = target.id;
          save(); closeModal(); toast(`Entrada ${t.id} regalada a ${target.name}.`); render();
        };
      };
    });
    document.querySelectorAll("[data-cede-m]").forEach(b => {
      b.onclick = () => requireKycL2("ceder tu plaza SeatShare", () => {
        const m = state.memberships.find(x => x.id === b.dataset.cedeM);
        const ev = getEvent(b.dataset.cedeE);
        const others = state.fans.filter(x => x.id !== getFan().id).slice(0, 6);
        openModal(`
          <form class="stack" id="cedeF">
            <div class="row-between"><h3>SeatShare · Ceder plaza</h3><button class="btn btn-ghost btn-sm" id="closeCedeM" type="button">Cerrar</button></div>
            <div class="small muted">${esc(ev.title)} · ${esc(m.seatLabel)}</div>
            <div class="field"><label for="cedeMode">Modo de cesión</label><select class="select" id="cedeMode"><option value="pool">Al pool del club (lista de espera oficial)</option><option value="contact">A un contacto concreto</option></select></div>
            <div class="field" id="cedeRecWrap" style="display:none"><label for="cedeRec">Contacto</label><select class="select" id="cedeRec">${others.map(u => `<option value="${esc(u.name)}">${esc(u.name)}</option>`).join("")}</select></div>
            <div class="field"><label for="cedePrice">Precio de cesión (€ · rango ${m.minCedeEur}–${m.maxCedeEur} €)</label><input class="input mono" id="cedePrice" type="number" min="${m.minCedeEur}" max="${m.maxCedeEur}" value="${m.maxCedeEur}"/></div>
            <button class="btn btn-primary" type="submit">Confirmar cesión (+120 pts)</button>
          </form>
        `);
        $("closeCedeM").onclick = closeModal;
        $("cedeMode").onchange = () => { $("cedeRecWrap").style.display = $("cedeMode").value === "contact" ? "" : "none"; };
        $("cedeF").onsubmit = (e) => {
          e.preventDefault();
          const mode = $("cedeMode").value;
          const price = Number($("cedePrice").value || m.maxCedeEur);
          m.cededForEvents.push({ eventId: ev.id, mode, recipient: mode === "contact" ? $("cedeRec").value : null, priceEur: price, compensationKwd: 120 });
          const map = state.seatMaps[ev.mapId];
          if (map && map.seats) {
            const subSeat = map.seats.find(s => s.status === "subscriber");
            if (subSeat) { subSeat.status = "ceded"; subSeat.price = price; }
          }
          getFan().kwdBalance += 120;
          save(); closeModal(); toast("Plaza cedida con SeatShare (+120 Krowdies). Ya aparece disponible en el plano."); render();
        };
      });
    });
    document.querySelectorAll("[data-bid]").forEach(b => {
      b.onclick = () => requireKycL2("participar en subasta", () => {
        const a = state.auctions.find(x => x.id === b.dataset.bid);
        const ev = a ? getEvent(a.eventId) : null;
        if (!a || !checkTransactionAllowed(ev)) return;
        const f = getFan();
        if (a.closed) { toast("Esta subasta ya ha finalizado."); return; }
        const minVal = a.format === "english" ? (a.currentBid + a.minIncrement) : (a.format === "dutch" ? (a.currentBid ?? a.startPrice) : a.startPrice);
        const fmtLabel = a.format === "english" ? "Subasta inglesa (ascendente)" : (a.format === "dutch" ? "Subasta holandesa (compra directa)" : "Subasta sellada (puja oculta)");
        openModal(`
          <form class="stack" id="aucF">
            <div class="row-between"><h3>${esc(a.title)}</h3><button class="btn btn-ghost btn-sm" id="closeAucM" type="button">Cerrar</button></div>
            <div class="xs muted">${fmtLabel} · Moneda: ${esc(a.currency)}${a.antiSnipingMin ? ` · Extensión anti-sniping +${a.antiSnipingMin} min` : ""}</div>
            ${a.format === "dutch"
              ? `<div class="surface small" style="padding:12px">Precio actual de cierre inmediato: <strong class="mono">${eur(minVal)}</strong></div>`
              : `<div class="field"><label for="aucVal">${a.format === "sealed" ? `Tu puja secreta (mín. ${minVal} ${a.currency})` : `Tu puja (mín. ${minVal} ${a.currency})`}</label><input class="input mono" id="aucVal" type="number" min="${minVal}" value="${minVal}" required/></div>`}
            ${a.currency === "KWD" ? `<div class="xs muted">Saldo disponible: <strong>${f.kwdBalance} Krowdies</strong> (se reservan al pujar).</div>` : `<div class="xs muted">Preautorización en tarjeta. El tope de reventa posterior seguirá siendo el precio nominal.</div>`}
            <button class="btn btn-primary" type="submit">${a.format === "dutch" ? `Comprar ahora por ${eur(minVal)}` : (a.format === "sealed" ? "Enviar puja oculta" : "Confirmar puja")}</button>
          </form>
        `);
        $("closeAucM").onclick = closeModal;
        $("aucF").onsubmit = (e) => {
          e.preventDefault();
          const val = a.format === "dutch" ? minVal : Number($("aucVal").value || minVal);
          if (a.currency === "KWD" && f.kwdBalance < val) { toast("No tienes suficientes Krowdies disponibles."); return; }
          if (a.currency === "KWD") f.kwdBalance -= val;
          if (a.format === "english") a.currentBid = val;
          if (a.format === "dutch") { a.closed = true; a.endsInLabel = "Adjudicada"; }
          a.bids.push({ fanId: f.id, amount: val, revealed: a.format !== "sealed", time: "Ahora" });
          save(); closeModal();
          toast(a.format === "dutch" ? `Adjudicado por ${eur(val)}.` : (a.format === "sealed" ? `Puja oculta de ${val} ${a.currency} registrada.` : `Puja de ${val} ${a.currency} registrada.`));
          render();
        };
      });
    });

    document.querySelectorAll("[data-vote-poll]").forEach(b => {
      b.onclick = () => {
        const pl = (state.polls || []).find(x => x.id === b.dataset.votePoll);
        if (!pl) return;
        const opt = pl.options.find(o => o.id === b.dataset.voteOpt);
        if (!opt) return;
        if (pl.votedOptionId === opt.id) return;
        if (pl.votedOptionId) {
          const prev = pl.options.find(o => o.id === pl.votedOptionId);
          if (prev && prev.votes > 0) prev.votes -= 1;
        }
        pl.votedOptionId = opt.id;
        opt.votes += 1;
        save(); toast("Voto registrado en la encuesta."); render();
      };
    });
    document.querySelectorAll("[data-open-club]").forEach(b => {
      b.onclick = () => {
        const c = state.communities.find(x => x.id === b.dataset.openClub);
        if (!c) return;
        const tierOrder = ["Explorer", "Fan", "Elite", "Insider"];
        const f = getFan();
        const unlocked = state.sessionRole !== "fan" || tierOrder.indexOf(getFanTierInfo(f).name) >= tierOrder.indexOf(c.minTier);
        openModal(`
          <div class="stack">
            <div class="row-between"><h3>${esc(c.ownerName)}</h3><button class="btn btn-ghost btn-sm" id="closeClubM" type="button">Cerrar</button></div>
            <div class="xs muted">${c.members.toLocaleString("es-ES")} miembros · Nivel mínimo: ${esc(c.minTier)}</div>
            ${unlocked ? `
              <div class="stack-sm" style="max-height:260px;overflow:auto">
                ${c.posts.map(p => `<div class="surface stack-sm" style="padding:12px"><div class="row-between xs"><strong>${esc(p.author)}</strong><span class="muted">${esc(p.date)}</span></div><p class="small">${esc(p.text)}</p></div>`).join("")}
              </div>
              <form class="row" id="clubPostF"><input class="input" id="clubTxt" placeholder="Escribe en este club..." style="flex:1" required/><button class="btn btn-primary btn-sm" type="submit">Publicar</button></form>
            ` : `<div class="surface small" style="padding:14px">Este club requiere nivel <strong>${esc(c.minTier)}</strong> o superior. Bloquea Krowdies en tu perfil para desbloquear el acceso.</div>`}
          </div>
        `);
        $("closeClubM").onclick = closeModal;
        if ($("clubPostF")) $("clubPostF").onsubmit = (e) => {
          e.preventDefault();
          const txt = ($("clubTxt").value || "").trim();
          if (!txt) return;
          const author = state.sessionRole === "organizer" ? getOrg().name : (state.sessionRole === "artist" ? getArtist().name : getFan().name);
          c.posts.unshift({ author, date: "Ahora", text: txt });
          save(); closeModal(); toast(`Publicado en ${c.ownerName}.`); render();
        };
      };
    });
    if ($("copyRefCode")) $("copyRefCode").onclick = () => {
      const code = state.referrals?.code || "MARC-KWD-2026";
      if (navigator.clipboard) navigator.clipboard.writeText(`https://krowd.app/invite/${code}`).catch(() => {});
      toast(`Enlace de invitación copiado (${code}).`);
    };
    if ($("simRefBtn")) $("simRefBtn").onclick = () => {
      const f = getFan();
      state.referrals = state.referrals || { code: "MARC-KWD-2026", invited: [] };
      const pending = state.referrals.invited.find(i => i.stage < 3);
      if (pending) { pending.stage = 3; pending.rewardPts = 150; pending.status = "Asistencia validada (+150 pts)"; }
      else { state.referrals.invited.unshift({ name: "Carla Bosch", stage: 3, rewardPts: 150, status: "Asistencia validada (+150 pts)" }); }
      f.kwdBalance += 70;
      save(); toast("+70 Krowdies liberados por asistencia verificada de tu invitado."); render();
    };

    document.querySelectorAll("[data-kudos]").forEach(b => { b.onclick = () => { const p = state.feedPosts.find(x => x.id === b.dataset.kudos); p.kudosByMe = !p.kudosByMe; p.kudos += p.kudosByMe ? 1 : -1; save(); render(); }; });
    document.querySelectorAll("[data-comm-sec]").forEach(b => {
      b.onclick = () => {
        ui.commSection = b.dataset.commSec;
        const tr = $("commSwipeTrack");
        if (tr) tr.classList.toggle("show-polls", ui.commSection === "polls");
        document.querySelectorAll("[data-comm-sec]").forEach(x => {
          const active = x.dataset.commSec === ui.commSection;
          x.classList.toggle("active", active);
          x.setAttribute("aria-selected", active ? "true" : "false");
        });
      };
    });
    if ($("commSwipeShell")) {
      let csx = 0, csy = 0;
      $("commSwipeShell").addEventListener("touchstart", (e) => {
        const t0 = e.touches?.[0];
        if (!t0) return;
        csx = t0.clientX; csy = t0.clientY;
      }, { passive: true });
      $("commSwipeShell").addEventListener("touchend", (e) => {
        const t1 = e.changedTouches?.[0];
        if (!t1) return;
        const dx = t1.clientX - csx;
        const dy = t1.clientY - csy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          const next = dx < 0 ? "polls" : "feed";
          if (next !== ui.commSection) {
            ui.commSection = next;
            const tr = $("commSwipeTrack");
            if (tr) tr.classList.toggle("show-polls", ui.commSection === "polls");
            document.querySelectorAll("[data-comm-sec]").forEach(x => {
              const active = x.dataset.commSec === ui.commSection;
              x.classList.toggle("active", active);
              x.setAttribute("aria-selected", active ? "true" : "false");
            });
          }
        }
      }, { passive: true });
    }
    document.querySelectorAll("[data-comm-filter]").forEach(b => { b.onclick = () => { ui.commFilter = b.dataset.commFilter; render(); }; });
    document.querySelectorAll("[data-del-post]").forEach(b => {
      b.onclick = () => {
        openConfirmModal({
          title: "¿Eliminar publicación?",
          desc: "Esta publicación y sus comentarios se eliminarán de forma permanente de la comunidad.",
          confirmLabel: "Eliminar publicación",
          tone: "danger",
          onConfirm: () => { state.feedPosts = state.feedPosts.filter(x => x.id !== b.dataset.delPost); save(); toast("Publicación eliminada."); render(); }
        });
      };
    });
    document.querySelectorAll("[data-comment-form]").forEach(form => {
      form.onsubmit = (e) => {
        e.preventDefault();
        const txt = (form.querySelector("input[name='ctext']")?.value || "").trim();
        if (!txt) return;
        const p = state.feedPosts.find(x => x.id === form.dataset.commentForm);
        if (!p) return;
        const r = state.sessionRole || "fan";
        const author = r === "organizer" ? getOrg().name : (r === "artist" ? getArtist().name : (r === "admin" ? "Equipo KROWD" : getFan().name));
        p.comments.push({ author, text: txt });
        save();
        render();
      };
    });
    document.querySelectorAll("[data-feed-ev]").forEach(b => { b.onclick = () => { ui.tab = "events"; ui.fanPublicId = null; ui.eventId = b.dataset.feedEv; window.scrollTo(0, 0); render(); }; });
    if ($("newPostBtn")) $("newPostBtn").onclick = openNewPostModal;
    if ($("upKycBtn")) $("upKycBtn").onclick = () => requireKycL2("subir a L2", () => {});
    const updateTierLadderSmooth = (f, prevLocked, prevBal) => {
      const after = getFanTierInfo(f);
      const maxTierPts = FAN_TIERS[FAN_TIERS.length - 1].minLocked;
      const overallPct = Math.min(100, Math.round((f.kwdLocked / maxTierPts) * 1000) / 10);
      const barFill = $("tierBarFill");
      if (barFill) {
        barFill.classList.remove("is-animating");
        void barFill.offsetWidth;
        barFill.style.width = `${overallPct}%`;
        barFill.classList.add("is-animating");
      }
      // Smooth numeric interpolation for locked and available points
      if (window._krowdTierAnimRaf) cancelAnimationFrame(window._krowdTierAnimRaf);
      const ptsEl = $("tierPtsLabel");
      const balEl = $("tierBalLabel");
      const startTime = performance.now();
      const duration = 520;
      const tickNums = (now) => {
        const p = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const curLocked = Math.round(prevLocked + (f.kwdLocked - prevLocked) * eased);
        const curBal = Math.round(prevBal + (f.kwdBalance - prevBal) * eased);
        if (ptsEl) ptsEl.textContent = `${curLocked} / ${maxTierPts} pts`;
        if (balEl) balEl.textContent = `${curBal} pts disp.`;
        if (p < 1) window._krowdTierAnimRaf = requestAnimationFrame(tickNums);
      };
      window._krowdTierAnimRaf = requestAnimationFrame(tickNums);

      if ($("tierNextHint")) {
        $("tierNextHint").textContent = after.next
          ? `${after.needed} pts más desbloquean: ${after.next.name} (${after.next.badge}).`
          : "Nivel máximo Insider alcanzado.";
      }
      document.querySelectorAll(".tier-v-rung[data-tier-idx]").forEach(rung => {
        const idx = Number(rung.dataset.tierIdx);
        const t = FAN_TIERS[idx];
        if (!t) return;
        const wasReached = prevLocked >= t.minLocked;
        const reached = f.kwdLocked >= t.minLocked;
        const isNext = after.next && after.next.name === t.name;
        rung.classList.toggle("reached", reached);
        rung.classList.toggle("next-up", !!isNext);
        rung.classList.remove("just-unlocked");
        if (reached && !wasReached) {
          void rung.offsetWidth;
          rung.classList.add("just-unlocked");
        }
        const node = rung.querySelector(".tier-v-node");
        if (node) node.textContent = reached ? "✓" : String(idx + 1);
      });
      if ($("unlockKwd")) $("unlockKwd").disabled = f.kwdLocked < 100;
      if ($("lockKwd")) $("lockKwd").disabled = f.kwdBalance < 100;
      if ($("profNameHeading")) $("profNameHeading").innerHTML = `${esc(f.name)} ${tierBadgeHtml(after.badge, { size: "lg" })}`;
      if ($("profTierSub")) $("profTierSub").textContent = `${f.handle} · ${f.city} · Nivel ${after.name} (${after.badge})`;
      const selOpt = document.querySelector(`#fanAccountSel option[value="${f.id}"]`);
      if (selOpt) selOpt.textContent = `Ver como: ${f.name} (${after.badge})`;
      const navBadge = document.querySelector("#userMenuBtn .k-seal");
      if (navBadge) navBadge.outerHTML = tierBadgeHtml(after.badge, { size: "sm" });
      document.querySelectorAll("[data-redeem]").forEach(btn => {
        const r = state.rewards.find(x => x.id === btn.dataset.redeem);
        if (!r) return;
        const canRedeem = f.kwdBalance >= r.costKwd && r.stock > 0;
        btn.disabled = !canRedeem;
        btn.classList.toggle("btn-primary", f.kwdBalance >= r.costKwd);
      });
    };
    if ($("lockKwd")) $("lockKwd").onclick = () => {
      const f = getFan();
      if (f.kwdBalance >= 100) {
        const prevLocked = f.kwdLocked, prevBal = f.kwdBalance;
        const before = getFanTierInfo(f).badge;
        f.kwdBalance -= 100; f.kwdLocked += 100;
        const after = getFanTierInfo(f);
        save();
        updateTierLadderSmooth(f, prevLocked, prevBal);
        toast(after.badge !== before ? `Has subido a nivel ${after.name} (${after.badge}).` : `+100 pts bloqueados (${f.kwdLocked} total).`);
      }
    };
    if ($("unlockKwd")) $("unlockKwd").onclick = () => {
      const f = getFan();
      if (f.kwdLocked >= 100) {
        const prevLocked = f.kwdLocked, prevBal = f.kwdBalance;
        const before = getFanTierInfo(f).badge;
        f.kwdLocked -= 100; f.kwdBalance += 100;
        const after = getFanTierInfo(f);
        save();
        updateTierLadderSmooth(f, prevLocked, prevBal);
        toast(after.badge !== before ? `Nivel actualizado a ${after.name} (${after.badge}).` : `100 pts liberados a tu saldo.`);
      }
    };
    document.querySelectorAll("[data-redeem]").forEach(b => {
      b.onclick = () => {
        const r = state.rewards.find(x => x.id === b.dataset.redeem), f = getFan();
        if (!r || f.kwdBalance < r.costKwd || r.stock <= 0) return;
        openConfirmModal({
          title: t("confirmRedeemTitle"),
          desc: `Vas a canjear «${r.title}» (${r.providerName}). Los Krowdies se descontarán de tu saldo disponible.`,
          meta: `-${r.costKwd} Krowdies · Saldo tras canje: ${f.kwdBalance - r.costKwd}`,
          confirmLabel: t("confirmRedeemBtn"),
          tone: "primary",
          onConfirm: () => { f.kwdBalance -= r.costKwd; r.stock -= 1; save(); toast(`Canjeado: ${r.title}`); render(); }
        });
      };
    });
    document.querySelectorAll("[data-follow-org]").forEach(b => { b.onclick = () => { const f = getFan(), oid = b.dataset.followOrg, o = getOrg(oid); if (f.followingOrgs.includes(oid)) { f.followingOrgs = f.followingOrgs.filter(x => x !== oid); o.followers -= 1; } else { f.followingOrgs.push(oid); o.followers += 1; } save(); render(); }; });

    // Organizer / Artist / Staff / Admin
    if ($("orgSel")) $("orgSel").onchange = (e) => { state.activeOrgId = e.target.value; save(); render(); };
    if ($("artSel")) $("artSel").onchange = (e) => { state.activeArtistId = e.target.value; save(); render(); };
    if ($("goNewEv")) $("goNewEv").onclick = () => { ui.tab = "org-events"; render(); };
    // TipKit interactive tooltips (tap/click toggle for touch & keyboard)
    document.querySelectorAll("[data-tip-btn]").forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const wrap = btn.closest(".k-tip-wrap");
        const wasOpen = wrap.classList.contains("open");
        document.querySelectorAll(".k-tip-wrap.open").forEach(w => w.classList.remove("open"));
        if (!wasOpen) wrap.classList.add("open");
      };
    });
    if (!window.__krowdTipDocBound) {
      window.__krowdTipDocBound = true;
      document.addEventListener("click", (e) => {
        if (!e.target.closest(".k-tip-wrap")) {
          document.querySelectorAll(".k-tip-wrap.open").forEach(w => w.classList.remove("open"));
        }
      });
    }

    // Interactive Calendar Date Range Picker (Analytics & Finance)
    if ($("drpTrigger")) {
      $("drpTrigger").onclick = (e) => {
        e.stopPropagation();
        ui.drpOpen = !ui.drpOpen;
        ui.drpJustOpened = ui.drpOpen;
        if (ui.drpOpen) {
          ui.drpDraftFrom = null;
          ui.drpDraftTo = null;
          ui.drpMonth = ui.dateTo.slice(0, 7);
        }
        render();
      };
    }
    if (ui.drpOpen) {
      const pop = document.querySelector(".drp-popover");
      if (pop) pop.onclick = (e) => e.stopPropagation();
      document.querySelectorAll("[data-drp-preset]").forEach(b => {
        b.onclick = (e) => {
          e.stopPropagation();
          const [f, t] = b.dataset.drpPreset.split("|");
          ui.dateFrom = f; ui.dateTo = t;
          ui.drpDraftFrom = null; ui.drpDraftTo = null;
          ui.drpOpen = false; ui.drpJustOpened = false;
          render();
        };
      });
      document.querySelectorAll("[data-drp-nav]").forEach(b => {
        b.onclick = (e) => {
          e.stopPropagation();
          ui.drpJustOpened = false;
          const [y, m] = ui.drpMonth.split("-").map(Number);
          const dt = new Date(y, m - 1 + Number(b.dataset.drpNav), 1);
          ui.drpMonth = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
          render();
        };
      });
      document.querySelectorAll("[data-drp-day]").forEach(b => {
        b.onclick = (e) => {
          e.stopPropagation();
          ui.drpJustOpened = false;
          const iso = b.dataset.drpDay;
          if (!ui.drpDraftFrom || (ui.drpDraftFrom && ui.drpDraftTo)) {
            ui.drpDraftFrom = iso;
            ui.drpDraftTo = null;
          } else {
            if (iso < ui.drpDraftFrom) {
              ui.drpDraftTo = ui.drpDraftFrom;
              ui.drpDraftFrom = iso;
            } else {
              ui.drpDraftTo = iso;
            }
          }
          render();
        };
      });
      if ($("drpCancel")) $("drpCancel").onclick = (e) => { e.stopPropagation(); ui.drpOpen = false; ui.drpDraftFrom = null; ui.drpDraftTo = null; render(); };
      if ($("drpApply")) $("drpApply").onclick = (e) => {
        e.stopPropagation();
        if (ui.drpDraftFrom) {
          ui.dateFrom = ui.drpDraftFrom;
          ui.dateTo = ui.drpDraftTo || ui.drpDraftFrom;
        }
        ui.drpDraftFrom = null; ui.drpDraftTo = null; ui.drpOpen = false;
        render();
      };
    }
    if (!window.__krowdDrpDocBound) {
      window.__krowdDrpDocBound = true;
      document.addEventListener("click", (e) => {
        if (ui.drpOpen && !e.target.closest("#drpWrap")) {
          ui.drpOpen = false;
          render();
        }
      });
    }

    if ($("anCmp")) $("anCmp").onchange = (e) => { ui.compare = e.target.checked; render(); };
    if ($("anOrgEvSel")) $("anOrgEvSel").onchange = (e) => { ui.anOrgEvId = e.target.value; render(); };
    if ($("anOrgChSel")) $("anOrgChSel").onchange = (e) => { ui.anOrgChannel = e.target.value; render(); };
    if ($("anAdmOrgSel")) $("anAdmOrgSel").onchange = (e) => { ui.anAdmOrgId = e.target.value; render(); };
    if ($("anAdmPlanSel")) $("anAdmPlanSel").onchange = (e) => { ui.anAdmPlan = e.target.value; render(); };
    if ($("anArtEvSel")) $("anArtEvSel").onchange = (e) => { ui.anArtEvId = e.target.value; render(); };
    // Custom Pill Dropdowns (kDropdownHtml)
    document.querySelectorAll("[data-kdd-toggle]").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.kddToggle;
        ui.openDd = ui.openDd === id ? null : id;
        render();
      };
    });
    document.querySelectorAll("[data-kdd-val]").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.kddId, val = btn.dataset.kddVal;
        if (id === "anOrgEvSel") ui.anOrgEvId = val;
        else if (id === "anOrgChSel") ui.anOrgChannel = val;
        else if (id === "anAdmOrgSel") ui.anAdmOrgId = val;
        else if (id === "anAdmPlanSel") ui.anAdmPlan = val;
        else if (id === "anArtEvSel") ui.anArtEvId = val;
        ui.openDd = null;
        render();
      };
    });
    if (!window.__krowdDdDocBound) {
      window.__krowdDdDocBound = true;
      document.addEventListener("click", (e) => {
        if (ui.openDd && !e.target.closest("[data-kdd-wrap]")) { ui.openDd = null; render(); }
      });
    }

    // Live interactive hover tooltip for all Analytics charts & widgets
    let floatTip = document.getElementById("anFloatTip");
    if (!floatTip) {
      floatTip = document.createElement("div");
      floatTip.id = "anFloatTip";
      floatTip.className = "an-float-tip";
      document.body.appendChild(floatTip);
    }
    document.querySelectorAll("[data-an-tip]").forEach(el => {
      el.onmouseenter = (e) => {
        floatTip.textContent = el.dataset.anTip;
        floatTip.classList.add("visible");
        floatTip.style.left = `${e.clientX}px`;
        floatTip.style.top = `${e.clientY}px`;
        if (el.dataset.splineIdx !== undefined) {
          const svg = el.closest("svg");
          const dot = svg && svg.querySelector(`[data-spline-dot="${el.dataset.splineIdx}"]`);
          if (dot) dot.setAttribute("r", "6");
        }
      };
      el.onmousemove = (e) => {
        floatTip.style.left = `${e.clientX}px`;
        floatTip.style.top = `${e.clientY}px`;
      };
      el.onmouseleave = () => {
        floatTip.classList.remove("visible");
        if (el.dataset.splineIdx !== undefined) {
          const svg = el.closest("svg");
          const dot = svg && svg.querySelector(`[data-spline-dot="${el.dataset.splineIdx}"]`);
          if (dot) dot.setAttribute("r", "3.5");
        }
      };
    });

    const anScopePolicy = (sc) => getAnalyticsPolicy(sc, sc === "organizer" ? getOrg() : null);
    if ($("openWdgBtn")) $("openWdgBtn").onclick = () => { const sc = $("openWdgBtn").dataset.anScope || "organizer"; openPanelLibraryModal(sc, anScopePolicy(sc)); };
    if ($("addWdgSlotBtn")) $("addWdgSlotBtn").onclick = () => { const sc = $("addWdgSlotBtn").dataset.anScope || "organizer"; openPanelLibraryModal(sc, anScopePolicy(sc)); };
    if ($("toggleAnEditBtn")) $("toggleAnEditBtn").onclick = () => {
      const sc = $("toggleAnEditBtn").dataset.anScope || "organizer";
      const pol = anScopePolicy(sc);
      if (!ui.anEditMode) {
        ui.anEditMode = true;
        ui.anDirty = false;
        ui.anSnapshotScope = sc;
        ui.anSnapshot = JSON.stringify(getActiveAnView(sc, pol));
        render();
      } else {
        ui.anEditMode = false;
        if (ui.anDirty) { save(); toast("Cambios de la vista guardados."); }
        ui.anDirty = false;
        ui.anSnapshot = null;
        render();
      }
    };
    document.querySelectorAll("[data-an-view]").forEach(b => {
      b.onclick = () => guardUnsavedAnalytics(() => { ui.anActiveView[b.dataset.anScope] = b.dataset.anView; render(); });
    });
    if ($("newAnViewBtn")) $("newAnViewBtn").onclick = () => {
      const sc = $("newAnViewBtn").dataset.anScope || "organizer";
      const pol = anScopePolicy(sc);
      const views = state.anViews[sc] || defaultAnalyticsViews();
      if (views.length >= pol.maxViews) {
        toast(`Límite alcanzado: el plan ${pol.planName} permite hasta ${pol.maxViews} vistas guardadas.`);
        return;
      }
      openModal(`
        <form class="stack" id="newViewF">
          <div class="row-between"><h3>Nueva vista personalizada</h3><button class="btn btn-ghost btn-sm" id="closeNvM" type="button">Cerrar</button></div>
          <div class="field"><label for="nvName">Nombre de la vista</label><input class="input" id="nvName" required placeholder="Ej. Control de puerta y reventa" maxlength="32"/></div>
          <button class="btn btn-primary" type="submit">Crear vista (${views.length + 1}/${pol.maxViews})</button>
        </form>
      `);
      $("closeNvM").onclick = closeModal;
      $("newViewF").onsubmit = (e) => {
        e.preventDefault();
        const name = ($("nvName").value || "").trim();
        if (!name) return;
        const curr = getActiveAnView(sc, pol);
        const nv = { id: `v-${Date.now()}`, name, items: JSON.parse(JSON.stringify(curr.items)) };
        views.push(nv);
        ui.anActiveView[sc] = nv.id;
        ui.anEditMode = true;
        ui.anDirty = false;
        ui.anSnapshotScope = sc;
        ui.anSnapshot = JSON.stringify(nv);
        save(); closeModal(); toast(`Vista «${name}» creada.`); render();
      };
    };
    if ($("renAnViewBtn")) $("renAnViewBtn").onclick = () => {
      const sc = $("renAnViewBtn").dataset.anScope || "organizer";
      const pol = anScopePolicy(sc), v = getActiveAnView(sc, pol);
      openModal(`
        <form class="stack" id="renViewF">
          <div class="row-between"><h3>Renombrar vista</h3><button class="btn btn-ghost btn-sm" id="closeRvM" type="button">Cerrar</button></div>
          <div class="field"><label for="rvName">Nuevo nombre</label><input class="input" id="rvName" required value="${esc(v.name)}" maxlength="32"/></div>
          <button class="btn btn-primary" type="submit">Guardar nombre</button>
        </form>
      `);
      $("closeRvM").onclick = closeModal;
      $("renViewF").onsubmit = (e) => { e.preventDefault(); v.name = ($("rvName").value || v.name).trim(); ui.anDirty = true; closeModal(); render(); };
    };
    if ($("delAnViewBtn")) $("delAnViewBtn").onclick = () => {
      const sc = $("delAnViewBtn").dataset.anScope || "organizer";
      const views = state.anViews[sc];
      if (!views || views.length <= 1) return;
      const activeId = ui.anActiveView[sc];
      const vObj = views.find(v => v.id === activeId);
      openConfirmModal({
        title: "¿Eliminar vista guardada?",
        desc: `Se borrará la configuración personalizada «${vObj ? vObj.name : "Vista"}». Esta acción no se puede deshacer.`,
        confirmLabel: "Eliminar vista",
        tone: "danger",
        onConfirm: () => {
          state.anViews[sc] = views.filter(v => v.id !== activeId);
          ui.anActiveView[sc] = state.anViews[sc][0].id;
          ui.anEditMode = false; ui.anDirty = false; ui.anSnapshot = null;
          save(); toast("Vista eliminada."); render();
        }
      });
    };
    document.querySelectorAll("[data-wdg-span]").forEach(b => {
      b.onclick = () => {
        const sc = b.dataset.anScope, v = getActiveAnView(sc, anScopePolicy(sc));
        const it = v.items.find(x => x.id === b.dataset.wdgId);
        if (it) { it.span = Number(b.dataset.wdgSpan); ui.anDirty = true; render(); }
      };
    });
    document.querySelectorAll("[data-wdg-move]").forEach(b => {
      b.onclick = () => {
        const sc = b.dataset.anScope, v = getActiveAnView(sc, anScopePolicy(sc));
        const i = v.items.findIndex(x => x.id === b.dataset.wdgId);
        const j = i + Number(b.dataset.wdgMove);
        if (i >= 0 && j >= 0 && j < v.items.length) {
          const [moved] = v.items.splice(i, 1);
          v.items.splice(j, 0, moved);
          ui.anDirty = true; render();
        }
      };
    });
    document.querySelectorAll("[data-wdg-del]").forEach(b => {
      b.onclick = () => {
        const sc = b.dataset.anScope, v = getActiveAnView(sc, anScopePolicy(sc));
        v.items = v.items.filter(x => x.id !== b.dataset.wdgDel);
        ui.anDirty = true; toast("Panel quitado (recuerda guardar)."); render();
      };
    });
    document.querySelectorAll("[data-wdg-fields]").forEach(b => {
      b.onclick = () => openPanelFieldsModal(b.dataset.anScope, anScopePolicy(b.dataset.anScope), b.dataset.wdgFields);
    });
    let dragWdgId = null;
    document.querySelectorAll(".an-wdg-wrap[draggable='true']").forEach(el => {
      el.ondragstart = (e) => { dragWdgId = el.dataset.wdgWrap; el.classList.add("is-dragging"); e.dataTransfer.effectAllowed = "move"; };
      el.ondragend = () => { el.classList.remove("is-dragging"); document.querySelectorAll(".an-drop-over").forEach(x => x.classList.remove("an-drop-over")); };
      el.ondragover = (e) => { e.preventDefault(); if (dragWdgId && dragWdgId !== el.dataset.wdgWrap) el.classList.add("an-drop-over"); };
      el.ondragleave = () => el.classList.remove("an-drop-over");
      el.ondrop = (e) => {
        e.preventDefault();
        el.classList.remove("an-drop-over");
        const targetId = el.dataset.wdgWrap;
        if (!dragWdgId || dragWdgId === targetId) return;
        const sc = el.dataset.anScope, v = getActiveAnView(sc, anScopePolicy(sc));
        const fromIdx = v.items.findIndex(x => x.id === dragWdgId);
        const toIdx = v.items.findIndex(x => x.id === targetId);
        if (fromIdx >= 0 && toIdx >= 0) {
          const [moved] = v.items.splice(fromIdx, 1);
          v.items.splice(toIdx, 0, moved);
          ui.anDirty = true; render();
        }
      };
    });
    if ($("artCsv")) $("artCsv").onclick = () => withButtonLoading($("artCsv"), "Descargando", () => { const a = getArtist(); downloadCsv(`krowd-${a.id}-${ui.dateFrom}_${ui.dateTo}.csv`, ["Evento", "Split Primaria %", "Split Secundario %"], a.splits.map(sp => [getEvent(sp.eventId)?.title || sp.eventId, sp.primaryPct, sp.secondaryPct])); }, "end");
    if ($("orgCsv")) $("orgCsv").onclick = () => withButtonLoading($("orgCsv"), "Descargando", () => { const o = getOrg(), pl = getPlan(o.plan); downloadCsv(`krowd-${o.id}-${ui.dateFrom}_${ui.dateTo}.csv`, ["Evento", "Vendidas", "Bruto", "Fee"], state.events.filter(e => e.orgId === o.id).map(ev => { const s = ev.ticketTypes.reduce((a, b) => a + b.sold, 0), g = ev.ticketTypes.reduce((a, b) => a + b.sold * b.price, 0); return [ev.title, s, g, +(g * (pl.feePct / 100) + s * pl.feeFixedEur).toFixed(2)]; })); }, "end");
    if ($("orgJson")) $("orgJson").onclick = () => withButtonLoading($("orgJson"), "Generando", () => { downloadFile(`krowd-${getOrg().id}-${ui.dateFrom}_${ui.dateTo}.json`, JSON.stringify({ range: { from: ui.dateFrom, to: ui.dateTo }, ...getOrg().financials }, null, 2), "application/json"); toast("JSON descargado."); }, "start");
    if ($("admCsv")) $("admCsv").onclick = () => withButtonLoading($("admCsv"), "Descargando", () => downloadCsv(`krowd-admin-${ui.dateFrom}_${ui.dateTo}.csv`, ["Organizer", "Plan", "GMV", "Fees", "Escrow"], state.organizers.map(o => [o.name, o.plan, o.financials.grossEur, o.financials.feesPaidEur, o.financials.escrowHeldEur])), "end");
    if ($("admJson")) $("admJson").onclick = () => withButtonLoading($("admJson"), "Generando", () => { downloadFile(`krowd-admin.json`, JSON.stringify(state.organizers.map(o => ({ name: o.name, financials: o.financials })), null, 2), "application/json"); toast("JSON descargado."); }, "start");

    const openKybModal = (org) => {
      const kybDone = org.kybStatus !== "pending";
      openModal(`
        <form class="stack" id="kybForm">
          <div class="row-between">
            <div>
              <h3>Verificación de empresa (KYB) y cobros</h3>
              <p class="xs muted" style="margin-top:2px">Obligatoria para publicar eventos de pago y habilitar liquidaciones automáticas vía Stripe Connect.</p>
            </div>
            <button class="btn btn-ghost btn-sm" id="closeKybM" type="button">Cerrar</button>
          </div>
          <div class="list-clean small">
            <div class="list-row"><span>Estado actual</span><span class="status-dot-pill ${kybDone ? "status-dot-ok" : "status-dot-warn"}">${kybDone ? "Verificada" : "Pendiente"}</span></div>
            <div class="list-row"><span>Nivel de confianza</span><strong>${esc(org.badge)} (${org.reputationScore}/100)</strong></div>
            <div class="list-row"><span>Cobro anticipado permitido</span><strong class="mono">${org.escrowInstantPct}%</strong></div>
          </div>
          <div class="grid-2">
            <div class="field"><label for="kybCif">CIF / NIF empresa</label><input class="input mono" id="kybCif" required value="${esc(org.cif || "B64829104")}"/></div>
            <div class="field"><label for="kybRep">Representante legal</label><input class="input" id="kybRep" required value="${esc(org.legalRep || (org.team[0]?.name || "Dirección General"))}"/></div>
          </div>
          <div class="field"><label for="kybIban">Cuenta bancaria de liquidación (IBAN)</label><input class="input mono" id="kybIban" required value="${esc(org.iban || "ES91 2100 0418 4502 0005 1332")}"/></div>
          <div class="row-between">
            <span class="xs muted">Bronze: 30% inst. · Silver: 50% inst. · Gold: 100% inst.</span>
            <button class="btn btn-primary" type="submit">${kybDone ? "Actualizar datos KYB" : "Confirmar verificación KYB"}</button>
          </div>
        </form>
      `);
      $("closeKybM").onclick = closeModal;
      $("kybForm").onsubmit = (e) => {
        e.preventDefault();
        org.cif = ($("kybCif").value || "").trim();
        org.legalRep = ($("kybRep").value || "").trim();
        org.iban = ($("kybIban").value || "").trim();
        org.kybStatus = "verified";
        if (org.escrowInstantPct < 30) org.escrowInstantPct = 30;
        save();
        closeModal();
        toast("Verificación KYB y cuenta Stripe Connect actualizadas.");
        render();
      };
    };
    if ($("openKybBtn")) $("openKybBtn").onclick = () => openKybModal(getOrg());
    if ($("openKybBannerBtn")) $("openKybBannerBtn").onclick = () => openKybModal(getOrg());

    if ($("neVenue")) $("neVenue").onchange = (e) => { ui.newEvVenueId = e.target.value; ui.newEvTplId = null; render(); };
    if ($("neTpl")) $("neTpl").onchange = (e) => { ui.newEvTplId = e.target.value; };
    if ($("newEvForm")) $("newEvForm").onsubmit = (e) => {
      e.preventDefault();
      const o = getOrg();
      const vId = $("neVenue") ? $("neVenue").value : o.venues[0].id;
      const v = o.venues.find(x => x.id === vId) || o.venues[0];
      const chosenMapId = ($("neTpl") && $("neTpl").value) || v.mapId;
      const map = state.seatMaps[chosenMapId] || state.seatMaps[v.mapId];
      const artId = $("neArt") && $("neArt").value ? [$("neArt").value] : [];
      const price = Math.max(0, Number($("neP").value || 0));
      const quota = Math.max(10, Number($("neQuota") ? $("neQuota").value : 300));
      const ttName = ($("neTtName") && $("neTtName").value.trim()) || "General";
      const nominal = !!($("neNom") && $("neNom").checked);
      state.events.unshift({
        id: `evt-${Date.now()}`,
        title: ($("neT").value || "").trim(),
        category: $("neCat") ? $("neCat").value : "Música",
        orgId: o.id,
        venueId: v.id,
        mapId: chosenMapId,
        artistIds: artId,
        date: $("neD").value,
        time: $("neTime") ? $("neTime").value : "21:00",
        status: "on_sale",
        visibility: $("neVis") ? $("neVis").value : "public",
        maxPerUser: Number($("neLim") ? $("neLim").value : 6),
        description: `Evento publicado en ${v.name} usando la plantilla «${map ? map.name : "Estándar"}».`,
        image: "./assets/venue-apolo.jpg",
        standard: map && map.mode === "seated" ? "ERC-721" : "ERC-1155",
        policy: { ...o.defaultPolicy, ...(EVENT_PRESETS[ui.newEvPreset]?.policy || {}) },
        ticketTypes: [{ id: `tt-${Date.now()}`, name: ttName, price, nominal, quota, sold: 0 }]
      });
      save();
      toast(`Evento publicado con la plantilla «${map ? map.name : "Estándar"}».`);
      render();
    };
    document.querySelectorAll("[data-postpone-ev]").forEach(b => {
      b.onclick = () => {
        const ev = getEvent(b.dataset.postponeEv);
        if (!ev) return;
        ev.status = "postponed";
        save();
        toast(`Evento «${ev.title}» aplazado. Se ha abierto ventana de reembolso de 14 días a compradores.`);
        render();
      };
    });
    document.querySelectorAll("[data-cancel-ev]").forEach(b => {
      b.onclick = () => {
        const ev = getEvent(b.dataset.cancelEv);
        if (!ev) return;
        const soldCnt = (ev.ticketTypes || []).reduce((a, b) => a + (b.sold || 0), 0);
        openConfirmModal({
          title: "¿Cancelar este evento?",
          desc: `Se cancelará «${ev.title}» y se disparará el reembolso automático del 100 % a todos los compradores. Esta acción no se puede revertir.`,
          meta: `${soldCnt} entradas vendidas · Reembolso automático`,
          confirmLabel: "Sí, cancelar evento",
          tone: "danger",
          onConfirm: () => { ev.status = "cancelled"; save(); toast("Evento cancelado. Reembolso automático disparado."); render(); }
        });
      };
    });
    const getActiveOrgMap = () => {
      const o = getOrg();
      const activeVenue = o.venues.find(v => v.id === ui.orgVenueId) || o.venues[0];
      const tplIds = ensureVenueTemplates(activeVenue);
      const activeTplId = tplIds.includes(ui.orgTplId) ? ui.orgTplId : tplIds[0];
      return { o, activeVenue, tplIds, activeTplId, map: state.seatMaps[activeTplId] };
    };
    if ($("orgMapVenueSel")) $("orgMapVenueSel").onchange = (e) => { ui.orgVenueId = e.target.value; ui.orgTplId = null; render(); };
    if ($("orgMapTplSel")) $("orgMapTplSel").onchange = (e) => { ui.orgTplId = e.target.value; render(); };
    if ($("saveTplBtn")) $("saveTplBtn").onclick = () => {
      const { activeVenue, map } = getActiveOrgMap();
      openModal(`
        <form class="stack" id="saveTplForm">
          <div class="row-between"><h3>Guardar como nueva plantilla</h3><button class="btn btn-ghost btn-sm" id="closeTplM" type="button">Cerrar</button></div>
          <p class="xs muted">Se guardará una copia independiente de la configuración actual en <strong>${esc(activeVenue.name)}</strong> para reutilizarla en futuros eventos (ej. Liga vs Champions, 3 palcos vs 4 palcos).</p>
          <div class="field"><label for="tplNewName">Nombre de la plantilla</label><input class="input" id="tplNewName" required placeholder="Ej. Partido Champions · 4 Palcos VIP" maxlength="48"/></div>
          <button class="btn btn-primary" type="submit">Guardar plantilla</button>
        </form>
      `);
      $("closeTplM").onclick = closeModal;
      $("saveTplForm").onsubmit = (e) => {
        e.preventDefault();
        const name = ($("tplNewName").value || "").trim();
        if (!name || !map) return;
        const newId = `map-${Date.now()}`;
        const clone = JSON.parse(JSON.stringify(map));
        clone.id = newId;
        clone.name = name;
        state.seatMaps[newId] = clone;
        activeVenue.templateIds.push(newId);
        ui.orgTplId = newId;
        save();
        closeModal();
        toast(`Plantilla «${name}» guardada en ${activeVenue.name}.`);
        render();
      };
    };
    if ($("delTplBtn")) $("delTplBtn").onclick = () => {
      const { activeVenue, tplIds, activeTplId, map } = getActiveOrgMap();
      if (tplIds.length <= 1) return;
      openConfirmModal({
        title: "¿Eliminar plantilla de plano?",
        desc: `Se eliminará la plantilla «${map?.name || ""}» de ${activeVenue.name}. Los eventos ya publicados conservarán su plano.`,
        confirmLabel: "Eliminar plantilla",
        tone: "danger",
        onConfirm: () => {
          activeVenue.templateIds = activeVenue.templateIds.filter(id => id !== activeTplId);
          if (activeVenue.mapId === activeTplId) activeVenue.mapId = activeVenue.templateIds[0];
          ui.orgTplId = activeVenue.templateIds[0];
          save();
          toast(`Plantilla «${map?.name || ""}» eliminada.`);
          render();
        }
      });
    };
    document.querySelectorAll("[data-edit-seat]").forEach(b => {
      b.onclick = () => {
        const { map } = getActiveOrgMap();
        const s = map?.seats?.find(x => x.id === b.dataset.editSeat);
        if (!s) return;
        const ord = ["available", "subscriber", "sold"];
        s.status = ord[(ord.indexOf(s.status) + 1) % ord.length];
        save(); render();
      };
    });
    document.querySelectorAll("[data-zprice]").forEach(b => {
      b.onclick = () => {
        const { map } = getActiveOrgMap();
        const z = map?.zones?.[Number(b.dataset.zprice)];
        if (z) { z.price = Number(z.price || 0) + 2; save(); toast(`Precio de «${z.name}» actualizado a ${eur(z.price)}.`); render(); }
      };
    });
    document.querySelectorAll("[data-ev-preset]").forEach(b => {
      b.onclick = () => { ui.newEvPreset = b.dataset.evPreset; render(); };
    });
    document.querySelectorAll("[data-pol-preset]").forEach(b => {
      b.onclick = () => {
        const pr = EVENT_PRESETS[b.dataset.polPreset];
        if (!pr) return;
        Object.assign(getOrg().defaultPolicy, pr.policy);
        save();
        toast(`Modo «${pr.title}» aplicado a las reglas por defecto.`);
        render();
      };
    });
    document.querySelectorAll("[data-space-arch]").forEach(b => {
      b.onclick = () => {
        const { map } = getActiveOrgMap();
        if (!map) return;
        const arch = b.dataset.spaceArch;
        map.archetype = arch;
        const numbered = arch === "theater" || arch === "stadium";
        map.mode = numbered ? "seated" : "ga";
        if (numbered && (!map.seats || !map.seats.length)) {
          map.seats = [];
          map.zones.forEach((z, zi) => {
            z.cols = z.cols || 6;
            if (arch === "stadium") { z.gate = z.gate || `Puerta ${12 + zi * 2}`; z.boca = z.boca || `Boca ${202 + zi * 2}`; }
            const rowL = String.fromCharCode(65 + zi);
            for (let i = 1; i <= z.cols; i++) {
              map.seats.push({ id: `${z.id || `z${zi}`}-${rowL}${i}`, zoneId: z.id || `z${zi}`, row: rowL, num: i, status: "available" });
            }
          });
        } else if (arch === "stadium") {
          map.zones.forEach((z, zi) => { z.gate = z.gate || `Puerta ${12 + zi * 2}`; z.boca = z.boca || `Boca ${202 + zi * 2}`; });
        }
        save();
        const lbl = SPACE_ARCHETYPES.find(x => x.id === arch)?.label || arch;
        toast(`Plantilla adaptada a «${lbl}».`);
        render();
      };
    });
    const openEditZoneModal = (zi) => {
      const { activeVenue, map } = getActiveOrgMap();
      const z = map?.zones?.[zi];
      if (!z) return;
      const zSeats = (map.seats || []).filter(s => s.zoneId === z.id);
      const isNum = zSeats.length > 0 || !!z.numbered;
      const curRows = isNum ? Math.max(1, [...new Set(zSeats.map(s => s.row))].length) : 2;
      const curCols = z.cols || 6;
      openModal(`
        <form class="stack" id="editZoneForm">
          <div class="row-between"><h3>Editar zona / sector</h3><button class="btn btn-ghost btn-sm" id="closeEzM" type="button">Cerrar</button></div>
          <div class="field"><label for="ezName">Nombre</label><input class="input" id="ezName" required value="${esc(z.name)}"/></div>
          <div class="grid-2">
            <div class="field"><label for="ezGate">Puerta (opcional)</label><input class="input mono" id="ezGate" value="${esc(z.gate || "")}" placeholder="Puerta 14"/></div>
            <div class="field"><label for="ezBoca">Boca / Acceso</label><input class="input mono" id="ezBoca" value="${esc(z.boca || "")}" placeholder="Boca 204"/></div>
          </div>
          <label class="row small" style="gap:8px"><input type="checkbox" id="ezNumbered" ${isNum ? "checked" : ""}/> Zona numerada (con filas y butacas)</label>
          <div class="grid-2">
            <div class="field"><label for="ezRows">Filas (si num.)</label><input class="input mono" id="ezRows" type="number" min="1" max="8" value="${curRows}"/></div>
            <div class="field"><label for="ezCols">Butacas / fila</label><input class="input mono" id="ezCols" type="number" min="4" max="10" value="${curCols}"/></div>
          </div>
          <div class="grid-2">
            <div class="field"><label for="ezCap">Plazas (si libre)</label><input class="input mono" id="ezCap" type="number" min="10" value="${z.capacity || 100}"/></div>
            <div class="field"><label for="ezPr">Precio (€)</label><input class="input mono" id="ezPr" type="number" min="1" value="${z.price || 25}"/></div>
          </div>
          <button class="btn btn-primary" type="submit">Guardar cambios</button>
        </form>
      `);
      $("closeEzM").onclick = closeModal;
      $("editZoneForm").onsubmit = (e) => {
        e.preventDefault();
        const prevCap = Number(z.capacity || zSeats.length || 0);
        z.name = ($("ezName").value || z.name).trim();
        z.price = Math.max(1, Number($("ezPr").value || z.price));
        z.gate = ($("ezGate").value || "").trim() || null;
        z.boca = ($("ezBoca").value || "").trim() || null;
        const nextNum = !!$("ezNumbered").checked;
        z.numbered = nextNum;
        map.seats = (map.seats || []).filter(s => s.zoneId !== z.id);
        if (nextNum) {
          const rows = Math.max(1, Math.min(8, Number($("ezRows").value || 2)));
          const cols = Math.max(4, Math.min(10, Number($("ezCols").value || 6)));
          z.cols = cols;
          z.capacity = rows * cols;
          for (let r = 0; r < rows; r++) {
            const rowLetter = String.fromCharCode(65 + ((zi + r) % 26));
            for (let i = 1; i <= cols; i++) {
              map.seats.push({ id: `${z.id}-${rowLetter}${i}`, zoneId: z.id, row: rowLetter, num: i, status: "available" });
            }
          }
        } else {
          z.capacity = Math.max(10, Number($("ezCap").value || 100));
        }
        activeVenue.capacity = Math.max(0, Number(activeVenue.capacity || 0) - prevCap + z.capacity);
        save();
        closeModal();
        toast(`Zona «${z.name}» actualizada.`);
        render();
      };
    };
    document.querySelectorAll("[data-edit-zone]").forEach(b => { b.onclick = () => openEditZoneModal(Number(b.dataset.editZone)); });
    document.querySelectorAll("[data-del-zone]").forEach(b => {
      b.onclick = () => {
        const { activeVenue, map } = getActiveOrgMap();
        const zi = Number(b.dataset.delZone);
        const z = map?.zones?.[zi];
        if (!z) return;
        const zSeats = (map.seats || []).filter(s => s.zoneId === z.id);
        const remCap = Number(z.capacity || zSeats.length || 0);
        openConfirmModal({
          title: "¿Eliminar zona del plano?",
          desc: `Se eliminará «${z.name}» junto con sus ${remCap} plazas de la plantilla actual.`,
          confirmLabel: "Eliminar zona",
          tone: "danger",
          onConfirm: () => {
            map.zones.splice(zi, 1);
            map.seats = (map.seats || []).filter(s => s.zoneId !== z.id);
            activeVenue.capacity = Math.max(0, Number(activeVenue.capacity || 0) - remCap);
            save();
            toast(`Zona «${z.name}» eliminada de la plantilla.`);
            render();
          }
        });
      };
    });
    if ($("addZoneForm")) $("addZoneForm").onsubmit = (e) => {
      e.preventDefault();
      const { activeVenue, map } = getActiveOrgMap();
      const numbered = !!($("znNumbered") && $("znNumbered").checked);
      const name = ($("znName").value || "").trim();
      const price = Math.max(1, Number($("znPr").value || 30));
      const gate = ($("znGate")?.value || "").trim() || null;
      const boca = ($("znBoca")?.value || "").trim() || null;
      if (!map || !name) return;
      const zid = `z-${Date.now()}`;
      let addedCap = 0;
      if (numbered) {
        const rows = Math.max(1, Math.min(8, Number($("znRows")?.value || 2)));
        const cols = Math.max(4, Math.min(10, Number($("znCols")?.value || 6)));
        addedCap = rows * cols;
        map.zones.push({ id: zid, name, cols, price, capacity: addedCap, gate, boca, numbered: true });
        map.seats = map.seats || [];
        for (let r = 0; r < rows; r++) {
          const rowLetter = String.fromCharCode(65 + ((map.zones.length + r) % 26));
          for (let i = 1; i <= cols; i++) {
            map.seats.push({ id: `${zid}-${rowLetter}${i}`, zoneId: zid, row: rowLetter, num: i, status: "available" });
          }
        }
      } else {
        addedCap = Math.max(10, Number($("znCap")?.value || 100));
        map.zones.push({ id: zid, name, capacity: addedCap, price, gate, boca, numbered: false });
      }
      activeVenue.capacity = Number(activeVenue.capacity || 0) + addedCap;
      save();
      toast(`«${name}» (${addedCap} plazas) guardado en plantilla «${map.name}».`);
      render();
    };

    // Organizer Plan Cost Simulator (zero full re-render on slider/number input)
    const updateOrgPlanSimDom = () => {
      const o = getOrg();
      const plans = state.platformConfig.plans;
      const isAnn = ui.billingCycle === "annual";
      const mult = ui.orgPlanSimPeriod === "annual" ? 12 : (ui.orgPlanSimPeriod === "quarterly" ? 3 : 1);
      const periodLbl = ui.orgPlanSimPeriod === "annual" ? "al año" : (ui.orgPlanSimPeriod === "quarterly" ? "al trimestre" : "al mes");
      const tixM = Math.max(100, Number(ui.orgPlanSimTix || 200));
      const px = Math.max(1, Number(ui.orgPlanSimPx || 10));
      if ($("orgPlanSimTix")) {
        $("orgPlanSimTix").value = String(Math.min(150000, tixM));
        $("orgPlanSimTix").style.setProperty("--pct", `${Math.min(100, Math.max(0, ((tixM - 200) / (150000 - 200)) * 100)).toFixed(1)}%`);
      }
      if ($("orgPlanSimPx")) {
        $("orgPlanSimPx").value = String(Math.min(300, px));
        $("orgPlanSimPx").style.setProperty("--pct", `${Math.min(100, Math.max(0, ((px - 10) / (300 - 10)) * 100)).toFixed(1)}%`);
      }
      if ($("orgPlanSimTixNum") && document.activeElement !== $("orgPlanSimTixNum")) $("orgPlanSimTixNum").value = String(tixM);
      if ($("orgPlanSimPxNum") && document.activeElement !== $("orgPlanSimPxNum")) $("orgPlanSimPxNum").value = String(px);
      const costs = plans.map(pl => {
        const subM = pl.monthlyEur === 0 ? 0 : (isAnn ? Math.round(pl.monthlyEur * 0.8) : pl.monthlyEur);
        const fixedTotal = subM * mult;
        const varTotal = Math.round((tixM * px * (pl.feePct / 100) + tixM * pl.feeFixedEur) * mult);
        const total = fixedTotal + varTotal;
        const perTicket = total / Math.max(1, tixM * mult);
        return { pl, fixedTotal, varTotal, total, perTicket };
      });
      const bestCost = costs.reduce((a, b) => (b.total < a.total ? b : a), costs[0]);
      const curCost = costs.find(c => c.pl.id === o.plan) || costs[0];
      costs.forEach(c => {
        const id = c.pl.id;
        const isBest = id === bestCost.pl.id;
        const diffVsCur = curCost.total - c.total;
        const col = document.querySelector(`[data-psim-col="${id}"]`);
        if (col) col.classList.toggle("is-best", isBest);
        const badge = document.querySelector(`[data-psim-badge="${id}"]`);
        if (badge) { badge.textContent = isBest ? "Óptimo" : (id === o.plan ? "Tu plan" : "Comparativa"); badge.className = `tag ${isBest ? "tag-ok" : ""}`; }
        const totEl = document.querySelector(`[data-psim-total="${id}"]`);
        if (totEl) totEl.textContent = `${c.total.toLocaleString("es-ES")} €`;
        const subEl = document.querySelector(`[data-psim-sub="${id}"]`);
        if (subEl) subEl.textContent = `Total ${periodLbl} · ${eur(c.perTicket)} / entrada`;
        const brkEl = document.querySelector(`[data-psim-break="${id}"]`);
        if (brkEl) brkEl.textContent = `Cuota ${c.fixedTotal.toLocaleString("es-ES")} € + Fees ${c.varTotal.toLocaleString("es-ES")} €`;
        const savEl = document.querySelector(`[data-psim-save="${id}"]`);
        if (savEl) {
          savEl.style.color = diffVsCur > 0 ? "var(--ok)" : "var(--ink-muted)";
          savEl.textContent = id === o.plan ? "Referencia (tu plan actual)" : (diffVsCur > 0 ? `Ahorras ${diffVsCur.toLocaleString("es-ES")} € ${periodLbl}` : `+${Math.abs(diffVsCur).toLocaleString("es-ES")} € frente a tu plan`);
        }
      });
      const saveVsCur = Math.max(0, curCost.total - bestCost.total);
      if ($("psimVerdict")) {
        $("psimVerdict").innerHTML = saveVsCur > 0
          ? `Con ${tixM.toLocaleString("es-ES")} entradas/mes a ${px} €, cambiar a <strong>${esc(bestCost.pl.name)}</strong> te ahorra <strong>${saveVsCur.toLocaleString("es-ES")} € ${periodLbl}</strong>.`
          : `Con ${tixM.toLocaleString("es-ES")} entradas/mes a ${px} €, tu plan actual (<strong>${esc(curCost.pl.name)}</strong>) ya es la opción más económica.`;
      }
    };
    if ($("orgPlanSimTix")) $("orgPlanSimTix").oninput = (e) => { ui.orgPlanSimTix = Number(e.target.value); updateOrgPlanSimDom(); };
    if ($("orgPlanSimPx")) $("orgPlanSimPx").oninput = (e) => { ui.orgPlanSimPx = Number(e.target.value); updateOrgPlanSimDom(); };
    if ($("orgPlanSimTixNum")) $("orgPlanSimTixNum").oninput = (e) => { const v = Number(e.target.value); if (v >= 100) { ui.orgPlanSimTix = v; updateOrgPlanSimDom(); } };
    if ($("orgPlanSimPxNum")) $("orgPlanSimPxNum").oninput = (e) => { const v = Number(e.target.value); if (v >= 1) { ui.orgPlanSimPx = v; updateOrgPlanSimDom(); } };
    document.querySelectorAll("[data-sim-period]").forEach(b => { b.onclick = () => { ui.orgPlanSimPeriod = b.dataset.simPeriod; render(); }; });
    document.querySelectorAll("[data-pol]").forEach(cb => { cb.onchange = () => { getOrg().defaultPolicy[cb.dataset.pol] = cb.checked; save(); render(); }; });
    if ($("polMaxPct")) $("polMaxPct").onchange = (e) => { getOrg().defaultPolicy.maxResalePct = Number(e.target.value); save(); toast(`Tope de reventa fijado al ${e.target.value} %.`); render(); };
    if ($("polLockH")) $("polLockH").onchange = (e) => { getOrg().defaultPolicy.lockHoursBefore = Number(e.target.value); save(); toast(`Bloqueo de transferencias fijado a ${e.target.value} h antes.`); render(); };
    if ($("sNom")) $("sNom").oninput = (e) => { ui.simNom = Number(e.target.value || 1); render(); };
    if ($("sRes")) $("sRes").oninput = (e) => { ui.simRes = Number(e.target.value || 1); render(); };
    if ($("newAucForm")) $("newAucForm").onsubmit = (e) => {
      e.preventDefault();
      const o = getOrg();
      const title = ($("naTitle").value || "").trim();
      const format = $("naFmt").value;
      const currency = $("naCur").value;
      const startPrice = Math.max(1, Number($("naPrice").value || 50));
      state.auctions.unshift({
        id: `auc-${Date.now()}`,
        orgId: o.id,
        eventId: state.events.find(ev => ev.orgId === o.id)?.id || "evt-1",
        title,
        format,
        currency,
        startPrice,
        currentBid: format === "dutch" ? startPrice : null,
        nominalCapEur: currency === "EUR" ? Math.min(startPrice, 120) : 60,
        endsIn: "48h",
        eligibleTiers: ["Explorer", "Fan", "Elite", "Insider"],
        status: "active",
        bids: []
      });
      save();
      toast(`Subasta «${title}» publicada en el mercado oficial.`);
      render();
    };
    if ($("newMemForm")) $("newMemForm").onsubmit = (e) => {
      e.preventDefault();
      const o = getOrg();
      const seatLabel = ($("nmSeat").value || "").trim();
      const period = $("nmPer").value;
      const feeEur = Math.max(10, Number($("nmFee").value || 180));
      const targetFan = state.fans[0];
      state.memberships.unshift({
        id: `MEM-${String(Date.now()).slice(-4)}`,
        orgId: o.id,
        venueName: o.venues[0]?.name || o.name,
        ownerFanId: targetFan.id,
        name: ($("nmName").value || "Abono Temporada").trim(),
        seatLabel,
        period,
        graceDays: period === "Anual" ? 30 : 7,
        feeEur,
        status: "active",
        seatSharePriceRange: [Math.round(feeEur * 0.08), Math.round(feeEur * 0.22)],
        nextRenewal: "2027-09-01"
      });
      save();
      toast(`Abono emitido para ${targetFan.name} (${seatLabel}).`);
      render();
    };
    document.querySelectorAll("[data-assign-mem]").forEach(b => {
      b.onclick = () => {
        const o = getOrg();
        if (!state.memWaitlist) {
          state.memWaitlist = [
            { id: "mw-1", fanId: "fan-3", name: "Pau Vidal", tier: "Explorer", since: "Nov 2026" },
            { id: "mw-2", fanId: "fan-6", name: "Núria Martí", tier: "Insider", since: "Oct 2026" }
          ];
        }
        const entry = state.memWaitlist.find(w => w.id === b.dataset.assignMem);
        if (!entry) return;
        state.memberships.unshift({
          id: `MEM-${String(Date.now()).slice(-4)}`,
          orgId: o.id,
          venueName: o.venues[0]?.name || o.name,
          ownerFanId: entry.fanId,
          name: `Abono Temporada ${o.name}`,
          seatLabel: "Grada Preferente · Fila D · Asiento 14",
          period: "Anual",
          graceDays: 30,
          feeEur: 195,
          status: "active",
          seatSharePriceRange: [15, 35],
          nextRenewal: "2027-09-01"
        });
        state.memWaitlist = state.memWaitlist.filter(w => w.id !== entry.id);
        save();
        toast(`Abono asignado a ${entry.name} desde la lista de espera.`);
        render();
      };
    });
    if ($("orgRewForm")) $("orgRewForm").onsubmit = (e) => {
      e.preventDefault();
      const o = getOrg();
      const title = ($("orTitle").value || "").trim();
      state.rewards.unshift({
        id: `rew-${Date.now()}`,
        providerId: o.id,
        providerName: o.name,
        title,
        kind: $("orKind").value,
        minTier: $("orTier").value,
        costKwd: Math.max(10, Number($("orCost").value || 150)),
        stock: Math.max(1, Number($("orStock").value || 20)),
        desc: `Ventaja oficial emitida por ${o.name} para miembros verificados.`,
        img: "./assets/venue-apolo.jpg"
      });
      save();
      toast(`Recompensa «${title}» publicada en el catálogo de fans.`);
      render();
    };
    if ($("orgColForm")) $("orgColForm").onsubmit = (e) => {
      e.preventDefault();
      const o = getOrg();
      const type = $("ocType").value;
      const ev = getEvent($("ocEv").value);
      const title = ($("ocTitle").value || "").trim();
      if (type === "moment") {
        const f = getFan();
        f.moments.unshift({
          id: `mom-${Date.now()}`,
          title,
          venue: o.name,
          edition: "#01 / 25",
          img: "./assets/crowd-community.jpg"
        });
      }
      save();
      toast(type === "poap"
        ? `Recuerdo de asistencia «${title}» vinculado a ${ev ? ev.title : o.name}. Se entregará al validar en puerta.`
        : `Momento edición limitada «${title}» guardado y listo para sorteo entre asistentes.`);
      $("ocTitle").value = "";
    };
    if ($("orgAntiSw")) $("orgAntiSw").onchange = (e) => {
      getOrg().antiSeatWaste = e.target.checked;
      save();
      toast(e.target.checked ? "Control anti-seat-waste activado." : "Control anti-seat-waste desactivado.");
    };
    if ($("addBanForm")) $("addBanForm").onsubmit = (e) => {
      e.preventDefault();
      const o = getOrg();
      if (!o.blacklist) o.blacklist = [{ id: "bl-1", name: "Cuenta bot #8912", reason: "Intento de compra masiva automatizada", date: "2026-11-28" }];
      const name = ($("banName").value || "").trim();
      const reason = ($("banReason").value || "").trim();
      o.blacklist.unshift({ id: `bl-${Date.now()}`, name, reason, date: new Date().toISOString().slice(0, 10) });
      save();
      toast(`«${name}» bloqueado en ${o.name}.`);
      render();
    };
    document.querySelectorAll("[data-unban]").forEach(b => {
      b.onclick = () => {
        const o = getOrg();
        if (!o.blacklist) o.blacklist = [{ id: "bl-1", name: "Cuenta bot #8912", reason: "Intento de compra masiva automatizada", date: "2026-11-28" }];
        const item = o.blacklist.find(x => x.id === b.dataset.unban);
        openConfirmModal({
          title: "¿Retirar de la blacklist?",
          desc: `${item ? item.name : "Esta cuenta"} volverá a poder comprar entradas en los eventos de ${o.name}.`,
          confirmLabel: "Retirar bloqueo",
          tone: "primary",
          onConfirm: () => {
            o.blacklist = o.blacklist.filter(x => x.id !== b.dataset.unban);
            save();
            toast("Cuenta retirada de la blacklist del recinto.");
            render();
          }
        });
      };
    });
    if ($("inviteTeamForm")) $("inviteTeamForm").onsubmit = (e) => {
      e.preventDefault();
      const o = getOrg();
      const name = ($("tmName").value || "").trim();
      const email = ($("tmMail").value || "").trim();
      const role = $("tmRole").value;
      o.team.push({ name, email, role });
      save();
      toast(`Invitación enviada a ${name} (${role}).`);
      render();
    };
    if ($("inviteArtForm")) $("inviteArtForm").onsubmit = (e) => {
      e.preventDefault();
      const a = getArtist($("iaArt").value);
      const evId = $("iaEv").value;
      const primaryPct = Math.max(0, Math.min(95, Number($("iaPrim").value || 65)));
      const secondaryPct = Math.max(0, Math.min(50, Number($("iaSec").value || 10)));
      if (!a) return;
      a.splits.unshift({ eventId: evId, primaryPct, secondaryPct, accepted: false, externalPayout: false });
      save();
      toast(`Propuesta de reparto (${primaryPct}% / ${secondaryPct}%) enviada a ${a.name}.`);
      render();
    };
    document.querySelectorAll("[data-mact]").forEach(b => {
      b.onclick = () => {
        const m = state.memberships.find(x => x.id === b.dataset.mid);
        if (!m) return;
        const act = b.dataset.mact;
        const isBurn = act !== "retain" && act !== "restore";
        openConfirmModal({
          title: isBurn ? "¿Anular abono permanentemente?" : (act === "retain" ? "¿Retener este abono?" : "¿Restaurar abono?"),
          desc: isBurn
            ? `El abono «${m.title}» quedará invalidado de forma irreversible.`
            : (act === "retain" ? `El abono «${m.title}» quedará retenido temporalmente hasta nueva orden.` : `El abono «${m.title}» volverá a estar activo para el titular.`),
          confirmLabel: isBurn ? "Anular abono" : (act === "retain" ? "Retener abono" : "Restaurar"),
          tone: isBurn ? "danger" : "primary",
          onConfirm: () => {
            m.status = act === "retain" ? "retained" : (act === "restore" ? "active" : "burned");
            save(); render();
          }
        });
      };
    });
    document.querySelectorAll("[data-pplan]").forEach(b => {
      b.onclick = () => {
        const pl = getPlan(b.dataset.pplan);
        openConfirmModal({
          title: `¿Cambiar al plan ${pl ? pl.name : b.dataset.pplan}?`,
          desc: "Las nuevas comisiones y límites de vistas se aplicarán de inmediato a tu cuenta de organizador.",
          meta: pl ? `${pl.monthlyEur} €/mes · ${pl.pct}% + ${pl.fixedEur.toFixed(2).replace(".", ",")} € / entrada` : "",
          confirmLabel: `Activar ${pl ? pl.name : "plan"}`,
          tone: "primary",
          onConfirm: () => { getOrg().plan = b.dataset.pplan; save(); toast("Plan actualizado."); render(); }
        });
      };
    });

    // Artist Profile & Verified Polls
    document.querySelectorAll("[data-acc-sp]").forEach(b => { b.onclick = () => { const sp = getArtist().splits[Number(b.dataset.accSp)]; sp.accepted = true; const ev = getEvent(sp.eventId); if (ev && ev.status === "draft") ev.status = "on_sale"; save(); toast("Reparto aceptado."); render(); }; });
    if ($("artRewF")) $("artRewF").onsubmit = (e) => { e.preventDefault(); state.rewards.unshift({ id: `r-${Date.now()}`, providerId: getArtist().id, providerName: getArtist().name, title: $("arT").value, costKwd: Number($("arC").value), stock: Number($("arS").value), minTier: "Explorer", kind: "Experiencia", img: "./assets/event-music-1.jpg" }); save(); toast("Recompensa publicada."); render(); };
    if ($("artProfileForm")) $("artProfileForm").onsubmit = (e) => {
      e.preventDefault();
      const a = getArtist();
      a.genre = ($("apGenre").value || a.genre).trim();
      a.bio = ($("apBio").value || "").trim();
      a.instagram = ($("apIg").value || "").trim();
      a.spotify = ($("apSpot").value || "").trim();
      save();
      toast(`Perfil público de ${a.name} actualizado.`);
      render();
    };
    if ($("newArtPollForm")) $("newArtPollForm").onsubmit = (e) => {
      e.preventDefault();
      const a = getArtist();
      const q = ($("apPollQ").value || "").trim();
      const opts = [($("apOpt1").value || "").trim(), ($("apOpt2").value || "").trim(), ($("apOpt3").value || "").trim()].filter(Boolean);
      if (!q || opts.length < 2) return;
      if (!state.polls) state.polls = [];
      state.polls.unshift({
        id: `poll-${Date.now()}`,
        authorId: a.id,
        author: a.name,
        minTier: $("apTier").value || "Fan",
        question: q,
        options: opts.map((label, i) => ({ id: `opt-${i + 1}`, label, votes: 0 })),
        votedBy: {}
      });
      save();
      toast("Encuesta publicada en Comunidad para fans verificados.");
      render();
    };

    // Staff Door Scanner (tickets + memberships/SeatShare + nominal/random DNI + real offline queue + auto-POAP)
    const deliverAttendancePoap = (fan, ev) => {
      if (!fan || !ev) return false;
      const org = getOrg(ev.orgId);
      const already = (fan.poaps || []).some(p => p.eventTitle === ev.title);
      if (!already) {
        fan.poaps = fan.poaps || [];
        fan.poaps.unshift({
          id: `poap-${Date.now()}`,
          eventTitle: ev.title,
          venue: org ? org.name : "KROWD",
          date: ev.date,
          img: eventImage(ev)
        });
        return true;
      }
      return false;
    };
    if ($("offBtn")) $("offBtn").onclick = () => {
      ui.staffOffline = !ui.staffOffline;
      toast(ui.staffOffline ? "Modo offline activado. Lecturas guardadas en caché local." : "Conexión restablecida.");
      render();
    };
    if ($("stEv")) $("stEv").onchange = (e) => { ui.staffEventId = e.target.value; ui.staffLastScan = null; render(); };
    const doScan = (rawCode) => {
      const code = (rawCode || "").trim().toUpperCase();
      if (!code) return;
      const ev = getEvent(ui.staffEventId) || state.events[0];
      state.offlineScanQueue = state.offlineScanQueue || [];
      const dupOffline = state.offlineScanQueue.some(q => q.code === code);
      if (dupOffline) {
        ui.staffLastScan = { ok: false, t: "Duplicado en cola offline", d: `${code} ya fue escaneado sin conexión.` };
        render(); return;
      }
      // Check Membership / SeatShare pass
      const mem = state.memberships.find(m => m.id.toUpperCase() === code && m.orgId === ev.orgId);
      if (mem) {
        const f = getFan(mem.ownerFanId);
        if (f && f.globalBanned) {
          ui.staffLastScan = { ok: false, t: "Acceso denegado (Blacklist global)", d: `${f.name} está bloqueado en plataforma.` };
          render(); return;
        }
        if (mem.status !== "active") {
          ui.staffLastScan = { ok: false, t: "Abono inactivo", d: `${mem.id} está en estado ${mem.status}.` };
          render(); return;
        }
        if (ui.staffOffline) {
          state.offlineScanQueue.push({ code: mem.id, kind: "membership", holder: f.name, eventId: ev.id, ts: new Date().toTimeString().slice(0, 8) });
          save();
          ui.staffLastScan = { ok: true, t: `Abono OK (en cola offline): ${f.name}`, d: `${mem.seatLabel} · Se sincronizará al volver la red.` };
          render(); return;
        }
        f.eventsAttended += 1; f.kwdBalance += 100;
        const poapAdded = deliverAttendancePoap(f, ev);
        save();
        ui.staffLastScan = { ok: true, t: `Acceso Abono / SeatShare OK: ${f.name}`, d: `${mem.seatLabel} · +100 Krowdies${poapAdded ? " · Recuerdo entregado" : ""}`, dniCheck: true };
        render(); return;
      }
      // Check regular ticket
      const t = state.tickets.find(x => x.id.toUpperCase() === code && x.eventId === ev.id);
      if (!t) {
        ui.staffLastScan = { ok: false, t: "Entrada no válida para este evento", d: code };
      } else if (t.checkedIn) {
        ui.staffLastScan = { ok: false, t: "Entrada ya escaneada", d: `${t.id} · Posible intento duplicado` };
      } else {
        const f = getFan(t.ownerFanId);
        if (f && f.globalBanned) {
          ui.staffLastScan = { ok: false, t: "Acceso denegado (Blacklist global)", d: `${f.name} tiene el acceso bloqueado.` };
          render(); return;
        }
        const needDni = !!t.nominal || (Math.random() < 0.35);
        if (ui.staffOffline) {
          state.offlineScanQueue.push({ code: t.id, kind: "ticket", holder: f.name, eventId: ev.id, ts: new Date().toTimeString().slice(0, 8) });
          save();
          ui.staffLastScan = { ok: true, t: `Acceso OK (cola offline): ${f.name}`, d: `${t.seatLabel} · Pendiente de sincronizar`, dniCheck: needDni };
        } else {
          t.checkedIn = true;
          f.eventsAttended += 1; f.kwdBalance += 100;
          const poapAdded = deliverAttendancePoap(f, ev);
          save();
          ui.staffLastScan = { ok: true, t: `Acceso OK: ${f.name}`, d: `${t.seatLabel} · +100 Krowdies${poapAdded ? " · Recuerdo entregado" : ""}`, dniCheck: needDni };
        }
      }
      render();
    };
    if ($("scanF")) $("scanF").onsubmit = (e) => { e.preventDefault(); doScan(($("scanIn").value || "").trim()); };
    document.querySelectorAll("[data-qscan]").forEach(b => { b.onclick = () => doScan(b.dataset.qscan); });
    if ($("syncOfflineBtn")) $("syncOfflineBtn").onclick = () => {
      const q = state.offlineScanQueue || [];
      let synced = 0, dups = 0;
      q.forEach(item => {
        const ev = getEvent(item.eventId);
        if (item.kind === "ticket") {
          const t = state.tickets.find(x => x.id === item.code);
          if (t && !t.checkedIn) {
            t.checkedIn = true;
            const f = getFan(t.ownerFanId);
            f.eventsAttended += 1; f.kwdBalance += 100;
            deliverAttendancePoap(f, ev);
            synced += 1;
          } else { dups += 1; }
        } else if (item.kind === "membership") {
          const m = state.memberships.find(x => x.id === item.code);
          if (m) {
            const f = getFan(m.ownerFanId);
            f.eventsAttended += 1; f.kwdBalance += 100;
            deliverAttendancePoap(f, ev);
            synced += 1;
          }
        }
      });
      state.offlineScanQueue = [];
      ui.staffOffline = false;
      save();
      toast(`Cola sincronizada: ${synced} accesos confirmados${dups ? `, ${dups} duplicados bloqueados` : ""}.`);
      render();
    };

    // KROWD Admin + Immutable Audit Log
    const logAdminAction = (action, detail) => {
      if (!state.auditLog) {
        state.auditLog = [
          { id: "al-1", ts: "2026-12-12 09:14", actor: "Superadmin KROWD", action: "Verificación KYB aprobada", detail: "Sala Apolo Barcelona pasó a nivel Gold (cobro inmediato 100 %)." },
          { id: "al-2", ts: "2026-12-11 18:42", actor: "Superadmin KROWD", action: "Tarifa Plan Pro revisada", detail: "Fee variable confirmado en 2,0 % + 0,25 € por entrada." },
          { id: "al-3", ts: "2026-12-10 11:05", actor: "Sistema automático", action: "Liberación de garantía (escrow)", detail: "Liquidados 30.000 € de Cala Vento (48 h tras cierre sin disputas)." }
        ];
      }
      const now = new Date();
      const ts = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
      state.auditLog.unshift({ id: `al-${Date.now()}`, ts, actor: "Superadmin KROWD", action, detail });
    };
    if ($("pauseBtn")) $("pauseBtn").onclick = () => {
      const willPause = !state.platformConfig.contractsPaused;
      openConfirmModal({
        title: willPause ? "¿Activar pausa global de emergencia?" : "¿Reanudar emisión global?",
        desc: willPause
          ? "Se bloqueará inmediatamente la compra, reventa y transferencia de entradas en toda la plataforma KROWD."
          : "Se reactivará la emisión, compra y reventa de entradas en toda la plataforma.",
        confirmLabel: willPause ? "Activar pausa global" : "Reanudar emisión",
        tone: willPause ? "danger" : "primary",
        onConfirm: () => {
          state.platformConfig.contractsPaused = willPause;
          logAdminAction(willPause ? "Pausa emergencia activada" : "Emisión reanudada", "Interruptor global de emisión de entradas.");
          save(); render();
        }
      });
    };
    document.querySelectorAll("[data-slash]").forEach(b => {
      b.onclick = () => {
        const o = getOrg(b.dataset.slash);
        if (!o) return;
        openConfirmModal({
          title: "¿Penalizar reputación (-15 pts)?",
          desc: `Se reducirá la puntuación de ${o.name}, lo que puede rebajar su nivel de badge y su porcentaje de cobro instantáneo.`,
          meta: `Actual: ${o.reputationScore}/100 (${o.badge}) -> Nuevo: ${Math.max(0, o.reputationScore - 15)}/100`,
          confirmLabel: "Aplicar penalización",
          tone: "danger",
          onConfirm: () => {
            o.reputationScore = Math.max(0, o.reputationScore - 15);
            o.badge = o.reputationScore >= 90 ? "Gold" : (o.reputationScore >= 80 ? "Silver" : "Bronze");
            o.escrowInstantPct = o.badge === "Gold" ? 100 : (o.badge === "Silver" ? 50 : 30);
            logAdminAction("Penalización reputación (-15)", `${o.name} pasa a ${o.badge} (${o.reputationScore}/100, cobro inst. ${o.escrowInstantPct}%).`);
            save(); render();
          }
        });
      };
    });
    document.querySelectorAll("[data-boost]").forEach(b => {
      b.onclick = () => {
        const o = getOrg(b.dataset.boost);
        o.reputationScore = Math.min(100, o.reputationScore + 10);
        o.badge = o.reputationScore >= 90 ? "Gold" : (o.reputationScore >= 80 ? "Silver" : "Bronze");
        o.escrowInstantPct = o.badge === "Gold" ? 100 : (o.badge === "Silver" ? 50 : 30);
        logAdminAction("Mejora reputación (+10)", `${o.name} pasa a ${o.badge} (${o.reputationScore}/100, cobro inst. ${o.escrowInstantPct}%).`);
        save(); render();
      };
    });
    document.querySelectorAll("[data-adm-ev-status]").forEach(b => {
      b.onclick = () => {
        const ev = getEvent(b.dataset.admEvStatus);
        if (!ev) return;
        const wasSusp = ev.status === "suspended";
        openConfirmModal({
          title: wasSusp ? "¿Reactivar evento?" : "¿Suspender evento?",
          desc: wasSusp
            ? `«${ev.title}» volverá a estar a la venta en la cartelera.`
            : `«${ev.title}» quedará suspendido y se detendrá su venta inmediatamente.`,
          confirmLabel: wasSusp ? "Reactivar evento" : "Suspender evento",
          tone: wasSusp ? "primary" : "danger",
          onConfirm: () => {
            ev.status = wasSusp ? "on_sale" : "suspended";
            logAdminAction(wasSusp ? "Evento reactivado" : "Evento suspendido", `${ev.title} (${ev.id}).`);
            save(); toast(wasSusp ? `Evento «${ev.title}» reactivado.` : `Evento «${ev.title}» suspendido.`); render();
          }
        });
      };
    });
    document.querySelectorAll("[data-adm-ev-vis]").forEach(b => {
      b.onclick = () => {
        const ev = getEvent(b.dataset.admEvVis);
        if (!ev) return;
        const wasHid = ev.visibility === "hidden";
        ev.visibility = wasHid ? "public" : "hidden";
        logAdminAction(wasHid ? "Evento visible en cartelera" : "Evento ocultado", `${ev.title} (${ev.id}).`);
        save(); toast(wasHid ? `Evento «${ev.title}» visible.` : `Evento «${ev.title}» ocultado.`); render();
      };
    });
    document.querySelectorAll("[data-adm-ban-fan]").forEach(b => {
      b.onclick = () => {
        const f = getFan(b.dataset.admBanFan);
        if (!f) return;
        const willBan = !f.globalBanned;
        openConfirmModal({
          title: willBan ? "¿Bloquear cuenta globalmente?" : "¿Desbloquear cuenta?",
          desc: willBan
            ? `${f.name} (${f.email}) no podrá comprar, revender ni transferir entradas en ningún recinto de KROWD.`
            : `${f.name} recuperará el acceso completo a compras y reventa en KROWD.`,
          confirmLabel: willBan ? "Aplicar bloqueo global" : "Desbloquear cuenta",
          tone: willBan ? "danger" : "primary",
          onConfirm: () => {
            f.globalBanned = willBan;
            logAdminAction(willBan ? "Blacklist global aplicada" : "Blacklist global retirada", `${f.name} (${f.email}).`);
            save(); toast(willBan ? `${f.name} añadido a la blacklist global.` : `${f.name} desbloqueado.`); render();
          }
        });
      };
    });
    document.querySelectorAll("[data-pi]").forEach(inp => {
      inp.onchange = () => {
        const pl = state.platformConfig.plans[Number(inp.dataset.pi)];
        pl[inp.dataset.pf] = Number(inp.value);
        logAdminAction("Tarifa de plan modificada", `Plan ${pl.name}: ${inp.dataset.pf} = ${inp.value}.`);
        save(); toast("Tarifa guardada y registrada en auditoría.");
      };
    });
    if ($("admGlobalCfgForm")) $("admGlobalCfgForm").onsubmit = (e) => {
      e.preventDefault();
      state.platformConfig.kycThresholdEur = Math.max(50, Number($("cfgKycThr").value || 200));
      state.platformConfig.escrowReleaseHours = Math.max(12, Number($("cfgEscHrs").value || 48));
      logAdminAction("Parámetros globales actualizados", `Umbral KYC: ${state.platformConfig.kycThresholdEur} € · Liberación garantía: ${state.platformConfig.escrowReleaseHours} h.`);
      save(); toast("Parámetros globales guardados."); render();
    };
    document.querySelectorAll("[data-org-kwd-budget]").forEach(inp => {
      inp.onchange = () => {
        const o = getOrg(inp.dataset.orgKwdBudget);
        if (!o) return;
        o.kwdBudget = Math.max(0, Number(inp.value || 0));
        logAdminAction("Presupuesto Krowdies ajustado", `${o.name}: ${o.kwdBudget.toLocaleString("es-ES")} Krowdies/mes.`);
        save(); toast(`Presupuesto Krowdies de ${o.name} actualizado.`);
      };
    });
    document.querySelectorAll("[data-resd]").forEach(b => {
      b.onclick = () => {
        const d = state.disputes.find(x => x.id === b.dataset.resd);
        if (!d) return;
        d.status = "resolved";
        logAdminAction("Disputa resuelta", `${d.id} (${eur(d.amountEur)}) marcada como resuelta.`);
        save(); render();
      };
    });
  }

  render();
})();
