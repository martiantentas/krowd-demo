// KROWD F0 Prototype - Realistic Mock Dataset (Spain / Catalonia focus)
// Covers: 3 organizers, 6 artists, 12 events, 40 fans, seat maps, tickets,
// resale & waitlists, memberships (abonos) & SeatShare, 3 auction types,
// POAPs, Moments, Krowdies ledger, rewards, social feed, communities, disputes & audit log.

window.KROWD_INITIAL_DATA = (() => {
  const firstNames = [
    "Marc", "Laia", "Pau", "Marta", "Jordi", "Núria", "Pol", "Clàudia", "Arnau", "Aina",
    "Oriol", "Berta", "Nil", "Carla", "Eric", "Alba", "Biel", "Irene", "Jan", "Paula",
    "Hugo", "Lucía", "Mateo", "Sofía", "Daniel", "Valeria", "Alejandro", "Elena", "David", "Sara",
    "Adrià", "Mireia", "Roger", "Gemma", "Guillem", "Ona", "Sergi", "Queralt", "Xavi", "Marina"
  ];
  const lastNames = [
    "Soler", "Puig", "Vidal", "Roca", "Serra", "Martí", "Ferrer", "Costa", "Font", "Pujol",
    "Vila", "Mas", "Sánchez", "García", "López", "Torres", "Ramos", "Navarro", "Molina", "Gil",
    "Camps", "Prat", "Bosch", "Ribas", "Casals", "Rius", "Pla", "Roig", "Solà", "Domènech",
    "Blanch", "Pons", "Sala", "Mateu", "Moreno", "Ruiz", "Ortega", "Rubio", "Cano", "Méndez"
  ];
  const cities = ["Barcelona", "Girona", "Tarragona", "Sabadell", "Terrassa", "Badalona", "Madrid", "València", "Lleida", "Mataró"];

  const customProfiles = {
    "fan-1": {
      bio: "Guitarras fuertes, salas pequeñas y baloncesto los domingos. Abonado del CB Gràcia y fijo en Sala Apolo. Si cambian mis planes, libero mi entrada al precio oficial.",
      tags: ["Indie Rock", "Baloncesto", "Sala Apolo", "Barcelona"],
      cover: "./assets/crowd-community.jpg",
      avatar: "./assets/avatar-marc.jpg",
      memberSince: "Mar 2025",
      privacy: "public",
      kwdBalance: 520,
      kwdLocked: 200
    },
    "fan-2": {
      bio: "Primera fila en directos de música urbana y pop catalán. Colecciono recuerdos de gira y suelo apuntarme a pruebas de sonido en Apolo y La (2).",
      tags: ["Urbana", "Pop", "Mushka", "Elite"],
      cover: "./assets/event-music-1.jpg",
      avatar: "./assets/avatar-laia.jpg",
      memberSince: "Ene 2025",
      privacy: "public",
      eventsAttended: 11,
      kycLevel: 2,
      kwdBalance: 410,
      kwdLocked: 350
    },
    "fan-3": {
      bio: "Abonado de Tribuna en el Pavelló Nord y habitual de conciertos indie los viernes. Uso SeatShare siempre que viajo por trabajo.",
      tags: ["Baloncesto", "SeatShare", "Indie", "Gràcia"],
      cover: "./assets/event-sport.jpg",
      avatar: "./assets/avatars/u-2.webp",
      avatarBg: "#B8D4FF",
      memberSince: "May 2025",
      privacy: "public",
      eventsAttended: 9,
      kycLevel: 2,
      kwdBalance: 320,
      kwdLocked: 50
    },
    "fan-5": {
      bio: "Teatro contemporáneo, jazz y conciertos de aforo reducido. Perfil visible solo para seguidores.",
      tags: ["Teatro", "Cultura", "Teatre Lliure"],
      cover: "./assets/event-culture.jpg",
      avatar: "./assets/avatars/u-7.webp",
      avatarBg: "#E6F0FF",
      memberSince: "Sep 2025",
      privacy: "followers",
      eventsAttended: 8,
      kycLevel: 2,
      kwdBalance: 290,
      kwdLocked: 150
    },
    "fan-6": {
      bio: "17 directos en los últimos 90 días. Si hay un concierto en Barcelona, probablemente estoy cerca de la mesa de sonido. Siempre intercambio a precio oficial.",
      tags: ["Insider", "Música en vivo", "Preventas", "Barcelona"],
      cover: "./assets/event-music-2.jpg",
      avatar: "./assets/avatars/u-1.webp",
      avatarBg: "#CBB8FF",
      memberSince: "Nov 2024",
      privacy: "public",
      eventsAttended: 17,
      kycLevel: 2,
      kwdBalance: 1240,
      kwdLocked: 650
    }
  };

  const fans = firstNames.map((fn, i) => {
    const ln = lastNames[i];
    const id = `fan-${i + 1}`;
    const cp = customProfiles[id] || {};
    const eventsAttended = cp.eventsAttended ?? (i === 0 ? 7 : Math.max(1, (i * 3 + 2) % 18));
    const kycLevel = cp.kycLevel ?? (i === 0 ? 1 : (i % 5 === 0 ? 0 : (i % 3 === 0 ? 1 : 2)));
    const kwdBalance = cp.kwdBalance ?? (i === 0 ? 480 : 120 + ((i * 85) % 1400));
    const kwdLocked = cp.kwdLocked ?? (i === 0 ? 200 : (i % 2 === 0 ? 100 + ((i * 50) % 600) : 0));
    const tier = kwdLocked >= 600 ? "Insider" : (kwdLocked >= 300 ? "Elite" : (kwdLocked >= 100 ? "Fan" : "Explorer"));
    return {
      id,
      name: `${fn} ${ln}`,
      handle: `@${fn.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}${ln.toLowerCase().slice(0, 3)}`,
      email: `${fn.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}.${ln.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}@mail.es`,
      city: cities[i % cities.length],
      bio: cp.bio || `Asistente habitual a directos y eventos culturales en ${cities[i % cities.length]}.`,
      tags: cp.tags || ["Directos", cities[i % cities.length], tier],
      cover: cp.cover || "./assets/crowd-community.jpg",
      avatar: cp.avatar || `./assets/avatars/u-${(i % 20) + 1}.webp`,
      avatarBg: cp.avatarBg || (i % 2 === 0 ? "#EEE8FF" : "#E6F0FF"),
      memberSince: cp.memberSince || "2025",
      kycLevel, // 0: email, 1: SMS, 2: DNI+selfie
      phoneVerified: kycLevel >= 1,
      dniHash: kycLevel === 2 ? `ES-DNI-${1000 + i * 37}` : null,
      walletShort: `0x${(0x71a0 + i * 193).toString(16)}...${(0x4b00 + i * 71).toString(16)}`,
      privacy: cp.privacy || (i % 4 === 0 ? "followers" : "public"),
      eventsAttended,
      kmTraveled: eventsAttended * (18 + (i % 7) * 14),
      kwdBalance,
      kwdLocked,
      tier,
      followingOrgs: i === 0 ? ["org-1", "org-2"] : [`org-${(i % 3) + 1}`],
      followingArtists: i === 0 ? ["art-1", "art-2", "art-3"] : [`art-${(i % 6) + 1}`],
      followingFans: i === 0 ? ["fan-2", "fan-3", "fan-6"] : [`fan-${((i + 1) % 10) + 1}`],
      crmConsentOrgs: i === 0 ? ["org-1"] : (i % 2 === 0 ? ["org-1"] : []),
      poaps: [
        { id: `poap-${i}-1`, eventTitle: "Cala Vento - Gira Casa Linda", venue: "Sala Apolo", date: "2026-10-18", rarity: "Asistencia" },
        ...(eventsAttended >= 5 ? [{ id: `poap-${i}-2`, eventTitle: "CB Gràcia vs Joventut B", venue: "Pavelló Nord", date: "2026-11-08", rarity: "Asistencia" }] : []),
        ...(eventsAttended >= 12 ? [{ id: `poap-${i}-3`, eventTitle: "Mushka - Preventa Sala 1", venue: "Sala Apolo", date: "2026-11-28", rarity: "Elite" }] : [])
      ],
      moments: (i === 0 || i === 1 || i === 5) ? [
        { id: `mom-${i}-1`, title: "Bis acústico 'Abril' - Sala 1", eventTitle: "Cala Vento - Gira Casa Linda", edition: `${14 - i} / 50`, floorEur: 45, artist: "Cala Vento" }
      ] : [],
      achievements: [
        "Primera asistencia",
        ...(eventsAttended >= 5 ? ["5 noches en directo"] : []),
        ...(eventsAttended >= 10 ? ["Veterano de sala"] : [])
      ]
    };
  });

  // Helper to generate seats for a venue seat map
  function makeSeats(zones) {
    const seats = [];
    zones.forEach(z => {
      for (let r = 0; r < z.rows; r++) {
        const rowLabel = String.fromCharCode(65 + r);
        for (let s = 1; s <= z.cols; s++) {
          const idx = r * z.cols + s;
          let status = "available";
          if (z.subscriberPct && idx % Math.round(100 / z.subscriberPct) === 0) status = "subscriber";
          else if (idx % 5 === 0 || idx % 7 === 0) status = "sold";
          seats.push({
            id: `${z.id}-${rowLabel}${s}`,
            zoneId: z.id,
            zoneName: z.name,
            row: rowLabel,
            num: s,
            price: z.price,
            status // available | sold | subscriber | ceded | selected
          });
        }
      }
    });
    return seats;
  }

  const seatMaps = {
    "map-apolo-1": {
      id: "map-apolo-1",
      venueId: "ven-1",
      name: "Sala Apolo 1 - Concierto (Zonas)",
      mode: "zones",
      zones: [
        { id: "z-pista", name: "Pista General", type: "ga", capacity: 950, price: 24, color: "#E03E1A" },
        { id: "z-balcon", name: "Balcón Preferente", type: "ga", capacity: 250, price: 38, color: "#141413" },
        { id: "z-pmr", name: "Movilidad Reducida", type: "ga", capacity: 20, price: 24, color: "#15803D" }
      ],
      seats: []
    },
    "map-gracia-1": {
      id: "map-gracia-1",
      venueId: "ven-3",
      name: "Pavelló Nord - Pista Baloncesto",
      mode: "seated",
      zones: [
        { id: "z-tribuna", name: "Tribuna Central", rows: 4, cols: 10, price: 22, subscriberPct: 40 },
        { id: "z-lateral", name: "Grada Lateral", rows: 3, cols: 10, price: 14, subscriberPct: 25 }
      ],
      seats: makeSeats([
        { id: "z-tribuna", name: "Tribuna Central", rows: 4, cols: 10, price: 22, subscriberPct: 40 },
        { id: "z-lateral", name: "Grada Lateral", rows: 3, cols: 10, price: 14, subscriberPct: 25 }
      ])
    },
    "map-lliure-1": {
      id: "map-lliure-1",
      venueId: "ven-4",
      name: "Sala Fabià Puigserver - Platea y Anfiteatro",
      mode: "seated",
      zones: [
        { id: "z-platea", name: "Platea", rows: 4, cols: 9, price: 32, subscriberPct: 15, covered: true },
        { id: "z-anfi", name: "Anfiteatro", rows: 3, cols: 9, price: 20, subscriberPct: 0, covered: true }
      ],
      seats: makeSeats([
        { id: "z-platea", name: "Platea", rows: 4, cols: 9, price: 32, subscriberPct: 15 },
        { id: "z-anfi", name: "Anfiteatro", rows: 3, cols: 9, price: 20, subscriberPct: 0 }
      ])
    },
    "map-outdoor-1": {
      id: "map-outdoor-1",
      venueId: "ven-5",
      name: "Anfiteatro Montjuïc - Aire libre",
      mode: "seated",
      archetype: "theater",
      outdoor: true,
      zones: [
        { id: "z-out-platea", name: "Platea Descubierta", rows: 4, cols: 9, price: 32, subscriberPct: 15, gate: "Puerta Jardín", boca: "Acceso A", covered: false },
        { id: "z-out-cubierta", name: "Grada Cubierta", rows: 3, cols: 9, price: 24, subscriberPct: 0, gate: "Puerta Norte", boca: "Acceso B", covered: true }
      ],
      seats: makeSeats([
        { id: "z-out-platea", name: "Platea Descubierta", rows: 4, cols: 9, price: 32, subscriberPct: 15 },
        { id: "z-out-cubierta", name: "Grada Cubierta", rows: 3, cols: 9, price: 24, subscriberPct: 0 }
      ])
    },
    "map-stad-1": {
      id: "map-stad-1",
      venueId: "ven-6",
      name: "Nou Sardenya - Estadio (Exterior)",
      mode: "seated",
      archetype: "stadium",
      outdoor: true,
      zones: [
        { id: "z-stad-tribuna", name: "Tribuna Cubierta", rows: 4, cols: 10, price: 26, subscriberPct: 45, gate: "Puerta 1", boca: "Boca 102", covered: true },
        { id: "z-stad-gol", name: "Gol Nord (Sol)", rows: 3, cols: 10, price: 15, subscriberPct: 30, gate: "Puerta 4", boca: "Boca 208", covered: false }
      ],
      seats: makeSeats([
        { id: "z-stad-tribuna", name: "Tribuna Cubierta", rows: 4, cols: 10, price: 26, subscriberPct: 45 },
        { id: "z-stad-gol", name: "Gol Nord (Sol)", rows: 3, cols: 10, price: 15, subscriberPct: 30 }
      ])
    },
    "map-forum-1": {
      id: "map-forum-1",
      venueId: "ven-7",
      name: "Parc del Fòrum - Escenario Mar",
      mode: "zones",
      archetype: "zoned",
      outdoor: true,
      zones: [
        { id: "z-for-ga", name: "Pista General", type: "ga", capacity: 6500, price: 42, color: "#5A3FC0" },
        { id: "z-for-front", name: "Front Stage", type: "ga", capacity: 1500, price: 68, color: "#2F5FB3" },
        { id: "z-for-vip", name: "Terraza Mar VIP", type: "ga", capacity: 500, price: 115, color: "#17151F" }
      ],
      seats: []
    },
    "map-molino-1": {
      id: "map-molino-1",
      venueId: "ven-8",
      name: "El Molino - Platea y Mesas",
      mode: "seated",
      archetype: "theater",
      outdoor: false,
      zones: [
        { id: "z-mol-mesas", name: "Mesas Primera Fila", rows: 3, cols: 8, price: 28, subscriberPct: 10, gate: "Acceso Paral·lel", boca: "Sala Principal", covered: true },
        { id: "z-mol-platea", name: "Platea Cabaret", rows: 3, cols: 8, price: 19, subscriberPct: 0, gate: "Acceso Paral·lel", boca: "Anfiteatro", covered: true }
      ],
      seats: makeSeats([
        { id: "z-mol-mesas", name: "Mesas Primera Fila", rows: 3, cols: 8, price: 28, subscriberPct: 10 },
        { id: "z-mol-platea", name: "Platea Cabaret", rows: 3, cols: 8, price: 19, subscriberPct: 0 }
      ])
    }
  };
  // Mark one seat as ceded via SeatShare in Pavelló Nord
  const cededSeat = seatMaps["map-gracia-1"].seats.find(s => s.id === "z-tribuna-B4");
  if (cededSeat) cededSeat.status = "ceded";

  return {
    currentRole: "fan", // fan | organizer | artist | staff | admin
    activeFanId: "fan-1",
    activeOrgId: "org-1",
    activeArtistId: "art-1",
    platformConfig: {
      plans: [
        { id: "free", name: "Free", monthlyEur: 0, limitTicketsMonth: 1000, feePct: 3.5, feeFixedEur: 0.35, oneShotEur: 149 },
        { id: "pro", name: "Pro", monthlyEur: 99, limitTicketsMonth: 15000, feePct: 2.2, feeFixedEur: 0.25, oneShotEur: 0 },
        { id: "enterprise", name: "Enterprise", monthlyEur: 490, limitTicketsMonth: 999999, feePct: 1.5, feeFixedEur: 0.20, oneShotEur: 0 }
      ],
      kycHighValueThresholdEur: 250,
      defaultResaleLockHours: 24,
      escrowReleaseHoursAfterEvent: 48,
      contractsPaused: false
    },
    organizers: [
      {
        id: "org-1",
        name: "Sala Apolo Barcelona",
        category: "Música en vivo",
        city: "Barcelona",
        kybStatus: "verified",
        badge: "Gold",
        reputationScore: 96,
        escrowInstantPct: 100,
        plan: "pro",
        ticketsThisMonth: 4280,
        followers: 14820,
        kwdBudget: 12000,
        defaultPolicy: {
          resaleEnabled: true,
          giftEnabled: true,
          hardLock: false,
          maxResalePct: 100, // 100% = nominal
          tieredPenalty: true,
          lockHoursBefore: 24,
          officialMarketplaceDiscount: true,
          returnToOrgEnabled: false,
          returnRefundPct: 80,
          waitlistEnabled: true,
          exclusiveListEnabled: true,
          orgRoyaltyPct: 5
        },
        venues: [
          { id: "ven-1", name: "Sala Apolo (1)", capacity: 1300, address: "C/ Nou de la Rambla 113, Barcelona", mapId: "map-apolo-1" },
          { id: "ven-2", name: "La (2) de Apolo", capacity: 600, address: "C/ Nou de la Rambla 113, Barcelona", mapId: "map-apolo-1" }
        ],
        team: [
          { email: "direccio@sala-apolo.com", name: "Albert Guijarro", role: "Admin" },
          { email: "finances@sala-apolo.com", name: "Núria Prats", role: "Finanzas" },
          { email: "comunicacio@sala-apolo.com", name: "Berta Valls", role: "Marketing" },
          { email: "porta@sala-apolo.com", name: "Pau Ferrer", role: "Staff" }
        ],
        financials: { grossEur: 118420, escrowHeldEur: 0, releasedEur: 112140, feesPaidEur: 3820, royaltiesEarnedEur: 1460 }
      },
      {
        id: "org-2",
        name: "Club Bàsquet Gràcia",
        category: "Deporte",
        city: "Barcelona",
        kybStatus: "verified",
        badge: "Silver",
        reputationScore: 88,
        escrowInstantPct: 50,
        plan: "pro",
        ticketsThisMonth: 1890,
        followers: 6340,
        kwdBudget: 6500,
        defaultPolicy: {
          resaleEnabled: true,
          giftEnabled: true,
          hardLock: false,
          maxResalePct: 100,
          tieredPenalty: false,
          lockHoursBefore: 12,
          officialMarketplaceDiscount: true,
          returnToOrgEnabled: true,
          returnRefundPct: 75,
          waitlistEnabled: true,
          exclusiveListEnabled: false,
          orgRoyaltyPct: 6
        },
        venues: [
          { id: "ven-3", name: "Pavelló Nord Gràcia", capacity: 2400, address: "Travessera de Dalt 48, Barcelona", mapId: "map-gracia-1" }
        ],
        team: [
          { email: "gerencia@cbgracia.cat", name: "Oriol Casals", role: "Admin" },
          { email: "accessos@cbgracia.cat", name: "Sergi Pla", role: "Staff" }
        ],
        financials: { grossEur: 52300, escrowHeldEur: 14200, releasedEur: 36100, feesPaidEur: 1480, royaltiesEarnedEur: 520 }
      },
      {
        id: "org-3",
        name: "Teatre Lliure Montjuïc",
        category: "Cultura y teatro",
        city: "Barcelona",
        kybStatus: "verified",
        badge: "Bronze",
        reputationScore: 81,
        escrowInstantPct: 30,
        plan: "free",
        ticketsThisMonth: 740,
        followers: 9120,
        kwdBudget: 4000,
        defaultPolicy: {
          resaleEnabled: false,
          giftEnabled: true,
          hardLock: false,
          maxResalePct: 100,
          tieredPenalty: false,
          lockHoursBefore: 24,
          officialMarketplaceDiscount: false,
          returnToOrgEnabled: false,
          returnRefundPct: 70,
          waitlistEnabled: false,
          exclusiveListEnabled: false,
          orgRoyaltyPct: 5
        },
        venues: [
          { id: "ven-4", name: "Sala Fabià Puigserver", capacity: 750, address: "Passeig de Santa Madrona 40, Barcelona", mapId: "map-lliure-1", outdoor: false },
          { id: "ven-5", name: "Anfiteatro Montjuïc (Aire libre)", capacity: 920, address: "Passeig de Santa Madrona 36, Barcelona", mapId: "map-outdoor-1", outdoor: true }
        ],
        team: [
          { email: "produccio@teatrelliure.com", name: "Gemma Ribas", role: "Admin" }
        ],
        financials: { grossEur: 24100, escrowHeldEur: 15800, releasedEur: 7200, feesPaidEur: 1100, royaltiesEarnedEur: 0 }
      },
      {
        id: "org-4",
        name: "CE Europa Futbol",
        category: "Deporte",
        city: "Barcelona",
        kybStatus: "verified",
        badge: "Silver",
        reputationScore: 91,
        escrowInstantPct: 75,
        plan: "pro",
        ticketsThisMonth: 6420,
        followers: 11250,
        kwdBudget: 8500,
        defaultPolicy: {
          resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false,
          lockHoursBefore: 12, officialMarketplaceDiscount: true, returnToOrgEnabled: true, returnRefundPct: 80,
          waitlistEnabled: true, exclusiveListEnabled: false, orgRoyaltyPct: 5
        },
        venues: [
          { id: "ven-6", name: "Nou Sardenya (Estadio)", capacity: 4200, address: "C/ Camèlies 32, Gràcia, Barcelona", mapId: "map-stad-1", outdoor: true }
        ],
        team: [
          { email: "club@ceeuropa.cat", name: "Hèctor Ibarz", role: "Admin" },
          { email: "portes@ceeuropa.cat", name: "Arnau Bosch", role: "Staff" }
        ],
        financials: { grossEur: 94800, escrowHeldEur: 12400, releasedEur: 78500, feesPaidEur: 2940, royaltiesEarnedEur: 890 }
      },
      {
        id: "org-5",
        name: "Fòrum Live & Festivals",
        category: "Festivales",
        city: "Barcelona",
        kybStatus: "verified",
        badge: "Gold",
        reputationScore: 97,
        escrowInstantPct: 100,
        plan: "enterprise",
        ticketsThisMonth: 18400,
        followers: 28900,
        kwdBudget: 24000,
        defaultPolicy: {
          resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: true,
          lockHoursBefore: 24, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0,
          waitlistEnabled: true, exclusiveListEnabled: true, orgRoyaltyPct: 5
        },
        venues: [
          { id: "ven-7", name: "Parc del Fòrum · Escenario Mar", capacity: 8500, address: "Plaça del Fòrum 1, Barcelona", mapId: "map-forum-1", outdoor: true }
        ],
        team: [
          { email: "ops@forumlive.es", name: "Clàudia Ferrer", role: "Admin" },
          { email: "ticketing@forumlive.es", name: "Pol Serra", role: "Finanzas" }
        ],
        financials: { grossEur: 412600, escrowHeldEur: 0, releasedEur: 398200, feesPaidEur: 9420, royaltiesEarnedEur: 4180 }
      },
      {
        id: "org-6",
        name: "El Molino Comedy & Club",
        category: "Comedia",
        city: "Barcelona",
        kybStatus: "verified",
        badge: "Silver",
        reputationScore: 93,
        escrowInstantPct: 60,
        plan: "pro",
        ticketsThisMonth: 2340,
        followers: 8740,
        kwdBudget: 5200,
        defaultPolicy: {
          resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false,
          lockHoursBefore: 6, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0,
          waitlistEnabled: true, exclusiveListEnabled: false, orgRoyaltyPct: 5
        },
        venues: [
          { id: "ven-8", name: "El Molino · Paral·lel", capacity: 320, address: "C/ Vila i Vilà 99, Barcelona", mapId: "map-molino-1", outdoor: false }
        ],
        team: [
          { email: "programacio@elmolinobcn.com", name: "Marta Solà", role: "Admin" }
        ],
        financials: { grossEur: 48900, escrowHeldEur: 6200, releasedEur: 41100, feesPaidEur: 1620, royaltiesEarnedEur: 410 }
      }
    ],
    artists: [
      { id: "art-1", name: "Mushka", genre: "Urbana / Catalán", kycStatus: "verified", badge: "Gold", followers: 22400, bio: "Directos en salas pequeñas y festivales de toda Cataluña. Comunidad oficial con preventas y ensayos abiertos.", kwdBudget: 4200, splits: [{ eventId: "evt-1", primaryPct: 70, secondaryPct: 50, accepted: true, externalPayout: false }] },
      { id: "art-2", name: "The Tyets", genre: "Pop / Urbano", kycStatus: "verified", badge: "Gold", followers: 31800, bio: "Gira de invierno en salas con aforo limitado y prueba de sonido para nivel Elite.", kwdBudget: 5000, splits: [{ eventId: "evt-2", primaryPct: 65, secondaryPct: 40, accepted: true, externalPayout: false }] },
      { id: "art-3", name: "Cala Vento", genre: "Indie Rock", kycStatus: "verified", badge: "Silver", followers: 18500, bio: "Dúo de guitarra y batería. Sin reventa especulativa en ninguna fecha de gira.", kwdBudget: 3100, splits: [{ eventId: "evt-3", primaryPct: 60, secondaryPct: 50, accepted: true, externalPayout: false }] },
      { id: "art-4", name: "CB Gràcia Primer Equip", genre: "Baloncesto LEB", kycStatus: "verified", badge: "Silver", followers: 5900, bio: "Temporada 2026-27 en el Pavelló Nord. Abonados con SeatShare oficial.", kwdBudget: 2800, splits: [{ eventId: "evt-4", primaryPct: 0, secondaryPct: 0, accepted: true, externalPayout: true }] },
      { id: "art-5", name: "Rigoberta Bandini", genre: "Pop", kycStatus: "verified", badge: "Gold", followers: 48200, bio: "Sesión especial acústica en Barcelona.", kwdBudget: 6000, splits: [{ eventId: "evt-5", primaryPct: 75, secondaryPct: 50, accepted: false, externalPayout: false }] },
      { id: "art-6", name: "Companyia La Brutal", genre: "Teatro contemporáneo", kycStatus: "verified", badge: "Bronze", followers: 4100, bio: "Producción residente en el Teatre Lliure.", kwdBudget: 1800, splits: [{ eventId: "evt-6", primaryPct: 55, secondaryPct: 30, accepted: true, externalPayout: false }] },
      { id: "art-7", name: "CE Europa Primer Equip", genre: "Fútbol 1ª RFEF", kycStatus: "verified", badge: "Silver", followers: 11200, bio: "Partidos oficiales en el Nou Sardenya con abono SeatShare para socios.", kwdBudget: 3500, splits: [{ eventId: "evt-13", primaryPct: 0, secondaryPct: 0, accepted: true, externalPayout: true }] },
      { id: "art-8", name: "La Ruina Show", genre: "Comedia / Podcast live", kycStatus: "verified", badge: "Gold", followers: 39400, bio: "Grabaciones en directo con público y ventajas para seguidores habituales.", kwdBudget: 4400, splits: [{ eventId: "evt-17", primaryPct: 70, secondaryPct: 40, accepted: true, externalPayout: false }] },
      { id: "art-9", name: "Balkan Paradise & Friends", genre: "Festival / Directo", kycStatus: "verified", badge: "Gold", followers: 26700, bio: "Sesiones al atardecer frente al mar en el Parc del Fòrum.", kwdBudget: 5600, splits: [{ eventId: "evt-15", primaryPct: 68, secondaryPct: 45, accepted: true, externalPayout: false }] }
    ],
    seatMaps,
    events: [
      {
        id: "evt-1", title: "Mushka - Noche de Sala", category: "Música", orgId: "org-1", venueId: "ven-1", mapId: "map-apolo-1",
        artistIds: ["art-1"], date: "2026-12-19", time: "21:00", status: "on_sale", minAge: 16,
        description: "Concierto especial de cierre de año en Sala Apolo 1. Reventa limitada al precio nominal y lista exclusiva para fans con 3 o más asistencias.",
        standard: "ERC-1155", queueEnabled: false,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: true, lockHoursBefore: 24, officialMarketplaceDiscount: true, returnToOrgEnabled: true, returnRefundPct: 80, waitlistEnabled: true, exclusiveListEnabled: true, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-1a", name: "Pista General (Tramo 2)", zoneId: "z-pista", price: 24, nominal: false, quota: 950, sold: 812, limitPerUser: 4, visibility: "public" },
          { id: "tt-1b", name: "Balcón Preferente (Nominal)", zoneId: "z-balcon", price: 38, nominal: true, quota: 250, sold: 210, limitPerUser: 2, visibility: "public" }
        ]
      },
      {
        id: "evt-2", title: "The Tyets - Sold Out Especial", category: "Música", orgId: "org-1", venueId: "ven-1", mapId: "map-apolo-1",
        artistIds: ["art-2"], date: "2026-12-27", time: "20:30", status: "sold_out", minAge: 16,
        description: "Entradas agotadas en venta primaria. Activa la lista de espera oficial y el marketplace verificado al precio nominal.",
        standard: "ERC-1155", queueEnabled: true,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: true, lockHoursBefore: 24, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: true, exclusiveListEnabled: true, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-2a", name: "Pista General", zoneId: "z-pista", price: 28, nominal: true, quota: 950, sold: 950, limitPerUser: 4, visibility: "public" }
        ]
      },
      {
        id: "evt-3", title: "Cala Vento - Aniversario La (2)", category: "Música", orgId: "org-1", venueId: "ven-2", mapId: "map-apolo-1",
        artistIds: ["art-3"], date: "2027-01-15", time: "21:30", status: "on_sale", minAge: 18,
        description: "Formato íntimo para 600 personas. Incluye prueba de sonido subastable en Krowdies.",
        standard: "ERC-1155", queueEnabled: false,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 105, tieredPenalty: true, lockHoursBefore: 24, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: true, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-3a", name: "Entrada General", zoneId: "z-pista", price: 22, nominal: false, quota: 600, sold: 440, limitPerUser: 4, visibility: "public" }
        ]
      },
      {
        id: "evt-4", title: "CB Gràcia vs Bàsquet Girona B", category: "Deporte", orgId: "org-2", venueId: "ven-3", mapId: "map-gracia-1",
        artistIds: ["art-4"], date: "2026-12-20", time: "18:30", status: "on_sale", minAge: 0,
        description: "Jornada 14 de liga en el Pavelló Nord. Selección de asiento numerado y plazas liberadas por abonados mediante SeatShare.",
        standard: "ERC-721", queueEnabled: false,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 12, officialMarketplaceDiscount: true, returnToOrgEnabled: true, returnRefundPct: 75, waitlistEnabled: true, exclusiveListEnabled: false, orgRoyaltyPct: 6 },
        ticketTypes: [
          { id: "tt-4a", name: "Tribuna Central (Asiento)", zoneId: "z-tribuna", price: 22, nominal: false, quota: 40, sold: 24, limitPerUser: 6, visibility: "public" },
          { id: "tt-4b", name: "Grada Lateral (Asiento)", zoneId: "z-lateral", price: 14, nominal: false, quota: 30, sold: 14, limitPerUser: 6, visibility: "public" }
        ]
      },
      {
        id: "evt-5", title: "Rigoberta Bandini - Sesión Secreta", category: "Música", orgId: "org-1", venueId: "ven-2", mapId: "map-apolo-1",
        artistIds: ["art-5"], date: "2027-02-06", time: "21:00", status: "draft", minAge: 18,
        description: "Pendiente de aceptación de reparto por parte del artista (75 % primaria / 50 % secundario).",
        standard: "ERC-1155", queueEnabled: true,
        policy: { resaleEnabled: false, giftEnabled: false, hardLock: true, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 24, officialMarketplaceDiscount: false, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: true, exclusiveListEnabled: true, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-5a", name: "Acceso Único (Intransferible)", zoneId: "z-pista", price: 45, nominal: true, quota: 500, sold: 0, limitPerUser: 2, visibility: "restricted" }
        ]
      },
      {
        id: "evt-6", title: "La Brutal - Hamlet en Montjuïc", category: "Cultura", orgId: "org-3", venueId: "ven-5", mapId: "map-outdoor-1",
        artistIds: ["art-6"], date: "2026-12-22", time: "18:30", status: "on_sale", minAge: 12,
        description: "Función al aire libre con asiento numerado en el Anfiteatro de Montjuïc. Reventa desactivada por defecto; puedes regalar tu entrada a un contacto.",
        standard: "ERC-721", queueEnabled: false,
        policy: { resaleEnabled: false, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 24, officialMarketplaceDiscount: false, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: false, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-6a", name: "Platea Descubierta (Asiento)", zoneId: "z-out-platea", price: 32, nominal: false, quota: 36, sold: 18, limitPerUser: 6, visibility: "public" },
          { id: "tt-6b", name: "Grada Cubierta (Asiento)", zoneId: "z-out-cubierta", price: 24, nominal: false, quota: 27, sold: 11, limitPerUser: 6, visibility: "public" }
        ]
      },
      {
        id: "evt-7", title: "CB Gràcia vs Mataró - Copa Catalunya", category: "Deporte", orgId: "org-2", venueId: "ven-3", mapId: "map-gracia-1",
        artistIds: ["art-4"], date: "2026-12-09", time: "20:30", status: "live", minAge: 0,
        description: "Partido en curso hoy. Puertas abiertas con validación de QR dinámico y modo offline activo.",
        standard: "ERC-721", queueEnabled: false,
        policy: { resaleEnabled: false, giftEnabled: false, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 12, officialMarketplaceDiscount: false, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: false, exclusiveListEnabled: false, orgRoyaltyPct: 6 },
        ticketTypes: [
          { id: "tt-7a", name: "Tribuna Central", zoneId: "z-tribuna", price: 18, nominal: false, quota: 40, sold: 38, limitPerUser: 4, visibility: "public" }
        ]
      },
      {
        id: "evt-8", title: "Cala Vento - Gira Casa Linda", category: "Música", orgId: "org-1", venueId: "ven-1", mapId: "map-apolo-1",
        artistIds: ["art-3"], date: "2026-10-18", time: "21:00", status: "finished", minAge: 16,
        description: "Evento finalizado. 1.248 asistencias verificadas, POAPs emitidos y 50 Momentos coleccionables sorteados.",
        standard: "ERC-1155", queueEnabled: false,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: true, lockHoursBefore: 24, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: true, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [{ id: "tt-8a", name: "Pista General", zoneId: "z-pista", price: 24, nominal: false, quota: 1250, sold: 1250, limitPerUser: 4, visibility: "public" }]
      },
      {
        id: "evt-9", title: "Noche Electrónica Apolo (Cancelado)", category: "Música", orgId: "org-1", venueId: "ven-2", mapId: "map-apolo-1",
        artistIds: ["art-1"], date: "2026-11-28", time: "23:59", status: "cancelled", minAge: 18,
        description: "Evento cancelado por el organizador. Reembolso automático completado desde el escrow al medio de pago original.",
        standard: "ERC-1155", queueEnabled: false,
        policy: { resaleEnabled: false, giftEnabled: false, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 24, officialMarketplaceDiscount: false, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: false, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [{ id: "tt-9a", name: "Entrada Club", zoneId: "z-pista", price: 18, nominal: false, quota: 500, sold: 210, limitPerUser: 4, visibility: "public" }]
      },
      {
        id: "evt-10", title: "La Brutal - Lectura Dramatizada (Aplazado)", category: "Cultura", orgId: "org-3", venueId: "ven-4", mapId: "map-lliure-1",
        artistIds: ["art-6"], date: "2027-01-29", time: "19:30", status: "postponed", minAge: 12,
        description: "Nueva fecha confirmada. Las entradas siguen siendo válidas; plazo abierto de 14 días para solicitar reembolso.",
        standard: "ERC-721", queueEnabled: false,
        policy: { resaleEnabled: false, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 24, officialMarketplaceDiscount: false, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: false, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [{ id: "tt-10a", name: "Platea", zoneId: "z-platea", price: 20, nominal: false, quota: 36, sold: 22, limitPerUser: 4, visibility: "public" }]
      },
      {
        id: "evt-11", title: "Showcase Talento Local BCN", category: "Música", orgId: "org-1", venueId: "ven-2", mapId: "map-apolo-1",
        artistIds: ["art-1", "art-3"], date: "2027-01-22", time: "20:00", status: "on_sale", minAge: 16,
        description: "Tres bandas emergentes en La (2). Entrada asequible para validar el fee mixto con parte fija.",
        standard: "ERC-1155", queueEnabled: false,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 24, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: false, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [{ id: "tt-11a", name: "Entrada Única", zoneId: "z-pista", price: 10, nominal: false, quota: 400, sold: 145, limitPerUser: 4, visibility: "public" }]
      },
      {
        id: "evt-12", title: "CB Gràcia vs Sant Josep - Derbi", category: "Deporte", orgId: "org-2", venueId: "ven-3", mapId: "map-gracia-1",
        artistIds: ["art-4"], date: "2027-01-10", time: "19:00", status: "on_sale", minAge: 0,
        description: "Partido de máxima afluencia. Preventa abierta para abonados y tier Fan o superior.",
        standard: "ERC-721", queueEnabled: true,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: true, lockHoursBefore: 12, officialMarketplaceDiscount: true, returnToOrgEnabled: true, returnRefundPct: 75, waitlistEnabled: true, exclusiveListEnabled: true, orgRoyaltyPct: 6 },
        ticketTypes: [{ id: "tt-12a", name: "Tribuna Central", zoneId: "z-tribuna", price: 25, nominal: true, quota: 40, sold: 32, limitPerUser: 2, visibility: "public" }]
      },
      {
        id: "evt-13", title: "CE Europa vs UE Sant Andreu · Derbi", category: "Deporte", orgId: "org-4", venueId: "ven-6", mapId: "map-stad-1",
        artistIds: ["art-7"], date: "2027-01-17", time: "17:30", status: "on_sale", minAge: 0,
        description: "El gran derbi barcelonés en el Nou Sardenya. Estadio exterior con tribuna cubierta y plazas liberadas por socios con SeatShare.",
        standard: "ERC-721", queueEnabled: true,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 12, officialMarketplaceDiscount: true, returnToOrgEnabled: true, returnRefundPct: 80, waitlistEnabled: true, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-13a", name: "Tribuna Cubierta", zoneId: "z-stad-tribuna", price: 26, nominal: false, quota: 40, sold: 31, limitPerUser: 4, visibility: "public" },
          { id: "tt-13b", name: "Gol Nord (Sol)", zoneId: "z-stad-gol", price: 15, nominal: false, quota: 30, sold: 24, limitPerUser: 4, visibility: "public" }
        ]
      },
      {
        id: "evt-14", title: "Barcelona Padel Open · Final", category: "Deporte", orgId: "org-2", venueId: "ven-3", mapId: "map-gracia-1",
        artistIds: ["art-4"], date: "2027-01-24", time: "18:00", status: "on_sale", minAge: 0,
        description: "Final masculina y femenina del circuito catalán de pádel en pista central cubierta.",
        standard: "ERC-721", queueEnabled: false,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 12, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: true, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-14a", name: "Tribuna Pista Central", zoneId: "z-tribuna", price: 29, nominal: false, quota: 40, sold: 26, limitPerUser: 4, visibility: "public" },
          { id: "tt-14b", name: "Grada Lateral", zoneId: "z-lateral", price: 18, nominal: false, quota: 30, sold: 16, limitPerUser: 4, visibility: "public" }
        ]
      },
      {
        id: "evt-15", title: "Fòrum Sunset Fest · Edición Invierno", category: "Festivales", orgId: "org-5", venueId: "ven-7", mapId: "map-forum-1",
        artistIds: ["art-9", "art-1"], date: "2027-01-30", time: "17:00", status: "on_sale", minAge: 18,
        description: "Dos escenarios frente al mar en el Parc del Fòrum con seis bandas y sesiones electrónicas hasta medianoche.",
        standard: "ERC-1155", queueEnabled: true,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: true, lockHoursBefore: 24, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: true, exclusiveListEnabled: true, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-15a", name: "Pista General", zoneId: "z-for-ga", price: 42, nominal: false, quota: 6500, sold: 5120, limitPerUser: 6, visibility: "public" },
          { id: "tt-15b", name: "Front Stage", zoneId: "z-for-front", price: 68, nominal: true, quota: 1500, sold: 1290, limitPerUser: 4, visibility: "public" }
        ]
      },
      {
        id: "evt-16", title: "Noche de Stand-up · Club El Molino", category: "Comedia", orgId: "org-6", venueId: "ven-8", mapId: "map-molino-1",
        artistIds: ["art-8"], date: "2027-01-14", time: "21:00", status: "on_sale", minAge: 16,
        description: "Cuatro cómicos en formato club con mesas cercanas al escenario y consumición opcional en sala.",
        standard: "ERC-721", queueEnabled: false,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 6, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: true, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-16a", name: "Mesas Primera Fila", zoneId: "z-mol-mesas", price: 28, nominal: false, quota: 24, sold: 19, limitPerUser: 4, visibility: "public" },
          { id: "tt-16b", name: "Platea Cabaret", zoneId: "z-mol-platea", price: 19, nominal: false, quota: 24, sold: 14, limitPerUser: 4, visibility: "public" }
        ]
      },
      {
        id: "evt-17", title: "La Ruina Live · Especial Barcelona", category: "Comedia", orgId: "org-6", venueId: "ven-8", mapId: "map-molino-1",
        artistIds: ["art-8"], date: "2027-01-23", time: "20:00", status: "on_sale", minAge: 16,
        description: "Grabación en directo con público en El Molino. Reventa oficial limitada al 100 % para evitar sobreprecios.",
        standard: "ERC-721", queueEnabled: true,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: true, lockHoursBefore: 6, officialMarketplaceDiscount: true, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: true, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-17a", name: "Mesas Primera Fila", zoneId: "z-mol-mesas", price: 30, nominal: true, quota: 24, sold: 22, limitPerUser: 2, visibility: "public" },
          { id: "tt-17b", name: "Platea Cabaret", zoneId: "z-mol-platea", price: 22, nominal: false, quota: 24, sold: 20, limitPerUser: 4, visibility: "public" }
        ]
      },
      {
        id: "evt-18", title: "Jazz & Acústico al Atardecer", category: "Música", orgId: "org-3", venueId: "ven-5", mapId: "map-outdoor-1",
        artistIds: ["art-3"], date: "2027-02-05", time: "18:00", status: "on_sale", minAge: 0,
        description: "Cuarteto de jazz contemporáneo al aire libre en Montjuïc con opción de grada cubierta.",
        standard: "ERC-721", queueEnabled: false,
        policy: { resaleEnabled: true, giftEnabled: true, hardLock: false, maxResalePct: 100, tieredPenalty: false, lockHoursBefore: 24, officialMarketplaceDiscount: false, returnToOrgEnabled: false, returnRefundPct: 0, waitlistEnabled: false, exclusiveListEnabled: false, orgRoyaltyPct: 5 },
        ticketTypes: [
          { id: "tt-18a", name: "Platea Descubierta", zoneId: "z-out-platea", price: 26, nominal: false, quota: 36, sold: 14, limitPerUser: 6, visibility: "public" },
          { id: "tt-18b", name: "Grada Cubierta", zoneId: "z-out-cubierta", price: 22, nominal: false, quota: 27, sold: 12, limitPerUser: 6, visibility: "public" }
        ]
      }
    ],
    tickets: [
      { id: "TKT-9041", eventId: "evt-1", ticketTypeId: "tt-1a", ownerFanId: "fan-1", pricePaid: 24, nominalPrice: 24, nominal: false, seatLabel: "Pista General", status: "valid", checkedIn: false, listedForResale: false, resalePrice: null },
      { id: "TKT-9042", eventId: "evt-7", ticketTypeId: "tt-7a", ownerFanId: "fan-1", pricePaid: 18, nominalPrice: 18, nominal: false, seatLabel: "Tribuna Central · Fila A · Asiento 3", status: "valid", checkedIn: false, listedForResale: false, resalePrice: null },
      { id: "TKT-9043", eventId: "evt-2", ticketTypeId: "tt-2a", ownerFanId: "fan-2", pricePaid: 28, nominalPrice: 28, nominal: true, seatLabel: "Pista General", status: "listed", checkedIn: false, listedForResale: true, resalePrice: 28 },
      { id: "TKT-9044", eventId: "evt-2", ticketTypeId: "tt-2a", ownerFanId: "fan-3", pricePaid: 28, nominalPrice: 28, nominal: true, seatLabel: "Pista General", status: "listed", checkedIn: false, listedForResale: true, resalePrice: 28 },
      { id: "TKT-9045", eventId: "evt-7", ticketTypeId: "tt-7a", ownerFanId: "fan-4", pricePaid: 18, nominalPrice: 18, nominal: false, seatLabel: "Tribuna Central · Fila B · Asiento 2", status: "valid", checkedIn: true, listedForResale: false, resalePrice: null }
    ],
    waitlists: [
      { eventId: "evt-2", exclusiveFanIds: ["fan-1", "fan-5"], generalFanIds: ["fan-6", "fan-7", "fan-8"] }
    ],
    memberships: [
      {
        id: "MEM-401", orgId: "org-2", name: "Abono Temporada 2026-27 · Tribuna", ownerFanId: "fan-1",
        seatLabel: "Tribuna Central · Fila B · Asiento 4", periodicity: "Anual", feeEur: 195,
        status: "active", // active | grace | retained | burned
        expiresAt: "2027-06-30", graceDays: 30,
        seientLliureEnabled: true, minCedeEur: 12, maxCedeEur: 22, orgRoyaltyPct: 15,
        cededForEvents: [] // [{ eventId, priceEur, tempUserFanId, compensationKwd }]
      },
      {
        id: "MEM-402", orgId: "org-2", name: "Abono Temporada 2026-27 · Tribuna", ownerFanId: "fan-2",
        seatLabel: "Tribuna Central · Fila B · Asiento 5", periodicity: "Anual", feeEur: 195,
        status: "grace", expiresAt: "2026-12-01", graceDays: 30,
        seientLliureEnabled: true, minCedeEur: 12, maxCedeEur: 22, orgRoyaltyPct: 15,
        cededForEvents: []
      },
      {
        id: "MEM-403", orgId: "org-2", name: "Abono Temporada 2026-27 · Lateral", ownerFanId: "fan-5",
        seatLabel: "Grada Lateral · Fila A · Asiento 8", periodicity: "Mensual", feeEur: 22,
        status: "retained", expiresAt: "2026-11-15", graceDays: 7,
        seientLliureEnabled: true, minCedeEur: 8, maxCedeEur: 14, orgRoyaltyPct: 15,
        cededForEvents: []
      }
    ],
    auctions: [
      {
        id: "auc-1", title: "Meet & Greet + 2 entradas Balcón - Mushka", eventId: "evt-1", orgId: "org-1",
        itemType: "Experiencia", format: "english", currency: "EUR",
        startPrice: 80, currentBid: 135, minIncrement: 10, nominalCapEur: 38,
        restrictedTo: "KYC L2", endsInLabel: "04h 18m", antiSnipingMin: 2,
        bids: [
          { fanId: "fan-2", amount: 110, time: "Hace 2 h" },
          { fanId: "fan-5", amount: 135, time: "Hace 24 min" }
        ]
      },
      {
        id: "auc-2", title: "Lote 4 entradas Primera Fila - CB Gràcia", eventId: "evt-12", orgId: "org-2",
        itemType: "Entradas", format: "dutch", currency: "EUR",
        startPrice: 90, currentBid: 54, floorPrice: 25, nominalCapEur: 25,
        restrictedTo: "Abierta (KYC L2)", endsInLabel: "Baja 2 € cada 10 min", antiSnipingMin: 0,
        bids: []
      },
      {
        id: "auc-3", title: "Prueba de sonido privada - Cala Vento", eventId: "evt-3", orgId: "org-1",
        itemType: "Experiencia", format: "sealed", currency: "KWD",
        startPrice: 150, currentBid: null, minIncrement: 25, nominalCapEur: 0,
        restrictedTo: "Tier Fan o superior", endsInLabel: "18h 05m (puja oculta)", antiSnipingMin: 0,
        bids: [
          { fanId: "fan-3", amount: 260, commitHash: "0x9f4a...82c1", revealed: false, time: "Hace 3 h" }
        ]
      }
    ],
    rewards: [
      { id: "rew-1", kind: "Acceso exclusivo", providerType: "organizer", providerId: "org-1", providerName: "Sala Apolo", title: "Acceso prioritario sin cola", desc: "Entrada preferente por carril rápido para ti y un acompañante en cualquier fecha.", img: "./assets/venue-apolo.jpg", costKwd: 120, minTier: "Explorer", stock: 45, redeemedCount: 18 },
      { id: "rew-2", kind: "Objeto físico", providerType: "artist", providerId: "art-1", providerName: "Mushka", title: "Camiseta edición gira 2026", desc: "Algodón orgánico numerada, recogida directa en taquilla el día del concierto.", img: "./assets/event-music-1.jpg", costKwd: 320, minTier: "Fan", stock: 15, redeemedCount: 9 },
      { id: "rew-3", kind: "Objeto físico", providerType: "artist", providerId: "art-3", providerName: "Cala Vento", title: "Vinilo firmado 'Casa Linda'", desc: "Edición limitada 180g firmada a mano por el grupo tras el aniversario en La (2).", img: "./assets/event-music-2.jpg", costKwd: 450, minTier: "Fan", stock: 8, redeemedCount: 5 },
      { id: "rew-4", kind: "Descuento", providerType: "organizer", providerId: "org-2", providerName: "CB Gràcia", title: "15 € en renovación de abono", desc: "Descuento directo aplicable al renovar tu abono de temporada 2026-27.", img: "./assets/event-sport-2.jpg", costKwd: 280, minTier: "Fan", stock: 30, redeemedCount: 11 },
      { id: "rew-5", kind: "Experiencia", providerType: "artist", providerId: "art-1", providerName: "Mushka", title: "Prueba de sonido + Meet & Greet", desc: "Acceso privado 90 minutos antes de puertas con foto y saludo en sala.", img: "./assets/event-music-3.jpg", costKwd: 550, minTier: "Elite", stock: 6, redeemedCount: 4 },
      { id: "rew-6", kind: "Coleccionable", providerType: "organizer", providerId: "org-1", providerName: "Sala Apolo", title: "Pase conmemorativo Apolo 2026", desc: "Pieza digital edición limitada (100 uds.) que desbloquea preventas de temporada.", img: "./assets/event-music-4.jpg", costKwd: 180, minTier: "Explorer", stock: 24, redeemedCount: 76 }
    ],
    kwdLedger: [
      { id: "led-1", fanId: "fan-1", date: "2026-11-20", concept: "Asistencia verificada: Cala Vento", delta: +120 },
      { id: "led-2", fanId: "fan-1", date: "2026-11-22", concept: "Logro: 5 noches en directo", delta: +100 },
      { id: "led-3", fanId: "fan-1", date: "2026-12-01", concept: "Bloqueo para tier Fan (90 días)", delta: -200 },
      { id: "led-4", fanId: "fan-1", date: "2026-12-05", concept: "Drop comunidad Sala Apolo", delta: +60 }
    ],
    feedPosts: [
      {
        id: "post-org-1", authorRole: "organizer", authorId: "org-1", fanId: null, postType: "Salida a la venta",
        eventId: "evt-1", eventTitle: "Mushka - Noche de Sala", venue: "Sala Apolo Barcelona", date: "Hace 1 hora",
        text: "Últimas 138 entradas de Pista General para el cierre de año con Mushka. Reventa bloqueada al precio oficial y acceso prioritario para fans con 3 o más asistencias en Apolo.",
        photo: "./assets/event-music-1.jpg",
        poapLabel: null,
        rewardLabel: "Drop · 40 accesos sin cola (120 pts)",
        kudos: 68, kudosByMe: false, verifiedAttendance: false,
        comments: [{ author: "Núria Martí", text: "Ya tengo la mía lista en el móvil!" }]
      },
      {
        id: "post-art-1", authorRole: "artist", authorId: "art-1", fanId: null, postType: "Ventaja exclusiva",
        eventId: "evt-1", eventTitle: "Mushka - Noche de Sala", venue: "Mushka · Oficial", date: "Hace 2 horas",
        text: "Para los que venís el 19 a Sala Apolo: hemos abierto 10 plazas para la prueba de sonido privada y merchandising firmado en el catálogo de recompensas. Nos vemos delante!",
        photo: "./assets/crowd-community.jpg",
        poapLabel: "Solo tier Fan o superior",
        rewardLabel: "Ventaja · Prueba de sonido privada",
        kudos: 94, kudosByMe: true, verifiedAttendance: false,
        comments: [{ author: "Laia Puig", text: "Canjeada la camiseta, qué ganas del 19!" }]
      },
      {
        id: "post-4", authorRole: "fan", authorId: "fan-6", fanId: "fan-6", postType: "Asistencia",
        eventId: "evt-2", eventTitle: "The Tyets - Sold Out Especial", venue: "Sala Apolo", date: "Hace 3 horas",
        text: "Preventa Elite asegurada sin colas virtuales eternas. Quién más viene el 27 a Apolo?",
        photo: "./assets/event-music-2.jpg",
        poapLabel: "Insider · 17 asistencias",
        rewardLabel: null,
        kudos: 42, kudosByMe: false, verifiedAttendance: true,
        comments: [{ author: "Marc Soler", text: "Yo estoy en lista de espera oficial, a ver si cae una!" }]
      },
      {
        id: "post-1", authorRole: "fan", authorId: "fan-2", fanId: "fan-2", postType: "Asistencia",
        eventId: "evt-3", eventTitle: "Cala Vento - Gira Casa Linda", venue: "Sala Apolo", date: "Hace 2 días",
        text: "Sonido impecable desde el balcón. El bis acústico de 'Abril' se queda para siempre en el recuerdo.",
        photo: "./assets/event-music-2.jpg",
        poapLabel: "Asistencia verificada · Sala Apolo",
        rewardLabel: "Acceso prioritario sin cola",
        kudos: 24, kudosByMe: false, verifiedAttendance: true,
        comments: [{ author: "Pau Vidal", text: "Qué noche, repetimos en enero en La (2)." }]
      },
      {
        id: "post-2", authorRole: "fan", authorId: "fan-3", fanId: "fan-3", postType: "SeatShare",
        eventId: "evt-7", eventTitle: "CB Gràcia vs Joventut B", venue: "Pavelló Nord", date: "Hace 5 días",
        text: "Cedí mi asiento el domingo pasado porque estaba fuera y un aficionado de la lista de espera pudo venir. Así da gusto.",
        photo: "./assets/event-sport.jpg",
        poapLabel: "Abonado · SeatShare",
        rewardLabel: null,
        kudos: 31, kudosByMe: true, verifiedAttendance: true,
        comments: []
      }
    ],
    communities: [
      { id: "com-1", ownerName: "Sala Apolo Barcelona", minTier: "Explorer", members: 3420, posts: [{ author: "Sala Apolo", date: "Hoy, 11:20", text: "Hemos liberado 40 accesos prioritarios en el catálogo de recompensas por 120 Krowdies." }] },
      { id: "com-2", ownerName: "Mushka - Club Elite", minTier: "Fan", members: 890, posts: [{ author: "Mushka", date: "Ayer, 19:05", text: "Preventa privada para la fecha de febrero abierta el lunes a las 12:00 solo aquí." }] },
      { id: "com-3", ownerName: "Abonats CB Gràcia", minTier: "Explorer", members: 612, posts: [{ author: "CB Gràcia", date: "Hace 2 días", text: "Recordatorio: el servicio SeatShare para el derbi del 10 de enero cierra 12 h antes del salto inicial." }] }
    ],
    disputes: [
      { id: "DSP-104", orgId: "org-3", fanName: "Hugo Sánchez", reason: "Contracargo tarjeta en evento finalizado (asistencia verificada on-chain / registro inmutable de puerta)", amountEur: 32, status: "open", proof: "Escaneo puerta 1 · 19:54 · Hash 0x8a3c...19f0 (firma criptográfica de acceso)" },
      { id: "DSP-103", orgId: "org-2", fanName: "Lucía García", reason: "Incidencia con código de cesión en puerta 2", amountEur: 14, status: "resolved", proof: "Resuelto: acceso validado manualmente y 50 Krowdies compensatorios" }
    ],
    waitlists: [],
    polls: [
      {
        id: "poll-1", ownerName: "Mushka", ownerRole: "artist", minTier: "Fan",
        question: "¿Qué tema quieres en el bis acústico de Sala Apolo?",
        endsIn: "Cierra en 2 días", votedOptionId: null,
        options: [
          { id: "opt-1", label: "SexeSexy (versión acústica)", votes: 142 },
          { id: "opt-2", label: "Sembla mentida", votes: 98 },
          { id: "opt-3", label: "Tas Loko (a capela)", votes: 64 }
        ]
      },
      {
        id: "poll-2", ownerName: "Sala Apolo Barcelona", ownerRole: "organizer", minTier: "Explorer",
        question: "Color de la camiseta edición aniversario 2026",
        endsIn: "Cierra en 5 días", votedOptionId: null,
        options: [
          { id: "opt-a", label: "Negro lavado + tipografía lila", votes: 215 },
          { id: "opt-b", label: "Blanco hueso + tinta grafito", votes: 131 }
        ]
      }
    ],
    notifications: [
      { id: "not-1", unread: true, time: "Hace 18 min", title: "Tu entrada para Mushka está lista", body: "El QR dinámico se activará automáticamente al llegar a Sala Apolo." },
      { id: "not-2", unread: true, time: "Hace 2 h", title: "Nueva encuesta de Mushka", body: "Tu nivel Fan te permite votar el bis acústico del 19 de diciembre." },
      { id: "not-3", unread: false, time: "Ayer", title: "+60 Krowdies recibidos", body: "Drop de comunidad enviado por Sala Apolo Barcelona." }
    ],
    referrals: {
      code: "MARC-KWD-2026",
      invited: [
        { name: "Oriol Ferrer", stage: 3, rewardPts: 150, status: "Asistencia validada (+150 pts)" },
        { name: "Berta Vila", stage: 2, rewardPts: 80, status: "Primera compra (+80 pts · +70 al asistir)" },
        { name: "Nil Mas", stage: 1, rewardPts: 30, status: "Registro verificado (+30 pts)" }
      ]
    },
    auditLog: [
      { time: "2026-12-09 18:10", actor: "KROWD Admin", action: "Verificó KYB y asignó badge Bronze a Teatre Lliure Montjuïc" },
      { time: "2026-12-08 14:42", actor: "KROWD Admin", action: "Aprobó presupuesto mensual de 12.000 Krowdies para Sala Apolo Barcelona" }
    ],
    fans
  };
})();
