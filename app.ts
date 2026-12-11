import {
    BookMetadata,
    AuthSession,
    subscribeToCloudBooks,
    publishBookToFirebase,
    deleteCloudBookById,
    loginWithGoogle,
    loginAsGuest,
    loginAsAdmin,
    logoutSession,
    subscribeToAuthChanges,
    fetchUserReadBooks,
    saveUserReadBooks,
    checkIsAdminEmail
} from "./firebaseConfig";

// Catálogo base de 20 obras peruanas emblemáticas con portadas y enlaces web oficiales de lectura
const INITIAL_PERUVIAN_BOOKS: BookMetadata[] = [
    {
        id: "pe-01",
        title: "Los ríos profundos",
        author: "José María Arguedas",
        year: 1958,
        rating: "9.9",
        category: "Indigenismo",
        views: 4820,
        cultureMotif: "Andina • Quechua",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456614M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/obra-visor/los-rios-profundos--0/html/",
        description: "Obra maestra del indigenismo peruano que explora la conexión espiritual con la naturaleza andina, los cantos quechuas y la dignidad de los pueblos originarios.",
        readingExcerpt: "Era el muro incaico del Cusco el que tocaba con mis manos. Las piedras bullían bajo la luz del atardecer guardando el rumor de los ríos profundos..."
    },
    {
        id: "pe-02",
        title: "La ciudad y los perros",
        author: "Mario Vargas Llosa",
        year: 1963,
        rating: "9.8",
        category: "Novela",
        views: 5310,
        cultureMotif: "Lima • Realismo",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL24334729M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/mario_vargas_llosa/",
        description: "Ambientada en el Colegio Militar Leoncio Prado de Lima, expone con maestría técnica los códigos de honor y supervivencia de un grupo de cadetes.",
        readingExcerpt: "Cuatro —dijo el Jaguar. La neblina de La Perla cubría los patios del colegio militar frente al océano Pacífico..."
    },
    {
        id: "pe-03",
        title: "Tradiciones peruanas",
        author: "Ricardo Palma",
        year: 1872,
        rating: "9.7",
        category: "Cuento",
        views: 4190,
        cultureMotif: "Lima • Virreinato",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL24189520M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/obra-visor/tradiciones-peruanas-primera-serie--0/html/",
        description: "Relatos breves que combinan rigor histórico, humor criollo y picardía para retratar la vida del Perú desde el Tahuantinsuyo hasta la República.",
        readingExcerpt: "Don Dimas de la Tijereta, escribano de número de la Real Audiencia de Lima, tenía fama de tener más triquiñuelas que un pleito de herencia..."
    },
    {
        id: "pe-04",
        title: "Comentarios Reales de los Incas",
        author: "Inca Garcilaso de la Vega",
        year: 1609,
        rating: "9.9",
        category: "Historia y Ensayo",
        views: 4950,
        cultureMotif: "Tahuantinsuyo • Cusco",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL24229743M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/obra-visor/comentarios-reales-de-los-incas--0/html/",
        description: "Obra fundacional de las letras peruanas que narra la historia, leyes, arquitectura y cosmovisión del Imperio Incaico.",
        readingExcerpt: "Nuestro Padre el Sol puso estos dos hijos suyos en la laguna Titicaca con una barrilla de oro para fundar el Cusco imperial..."
    },
    {
        id: "pe-05",
        title: "El mundo es ancho y ajeno",
        author: "Ciro Alegría",
        year: 1941,
        rating: "9.8",
        category: "Indigenismo",
        views: 3890,
        cultureMotif: "Sierra Norte • Rumi",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456615M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/ciro_alegria/",
        description: "Narra la lucha de la comunidad campesina de Rumi, liderada por Rosendo Maqui, por defender sus tierras ancestrales.",
        readingExcerpt: "Para el comunero de Rumi, la tierra no es mercancía ni papel sellado; la tierra es madre que alimenta al que la trabaja con amor..."
    },
    {
        id: "pe-06",
        title: "Un mundo para Julius",
        author: "Alfredo Bryce Echenique",
        year: 1970,
        rating: "9.6",
        category: "Novela",
        views: 3420,
        cultureMotif: "Lima • Narrativa Moderna",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456616M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/alfredo_bryce_echenique/",
        description: "Retrato con humor sutil y melancolía de la Lima de mediados del siglo XX a través de la mirada inocente del pequeño Julius.",
        readingExcerpt: "Julius nació en un palacio de la avenida Salaverry, con jardines inmensos y un ejército de empleados que lo querían mucho más de lo que sus propios padres tenían tiempo de quererlo..."
    },
    {
        id: "pe-07",
        title: "Trilce",
        author: "César Vallejo",
        year: 1922,
        rating: "9.9",
        category: "Poesía",
        views: 4100,
        cultureMotif: "Vanguardia • Santiago de Chuco",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL24334731M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/obra-visor/trilce--0/html/",
        description: "Poemario revolucionario de la lengua española donde Vallejo reinventa la sintaxis para expresar la orfandad y la condición humana.",
        readingExcerpt: "Las personas mayores ¿a qué hora volverán? Da las seis el ciego Santiago, y ya está muy oscuro..."
    },
    {
        id: "pe-08",
        title: "Los heraldos negros",
        author: "César Vallejo",
        year: 1918,
        rating: "9.9",
        category: "Poesía",
        views: 4680,
        cultureMotif: "Andes • Humanismo",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL24334730M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/obra-visor/los-heraldos-negros--0/html/",
        description: "Primer poemario de César Vallejo donde late la sensibilidad andina, la solidaridad con el sufrimiento humano y la nostalgia del hogar.",
        readingExcerpt: "Hay golpes en la vida, tan fuertes... ¡Yo no sé! Golpes como del odio de Dios..."
    },
    {
        id: "pe-09",
        title: "Aves sin nido",
        author: "Clorinda Matto de Turner",
        year: 1889,
        rating: "9.5",
        category: "Indigenismo",
        views: 3150,
        cultureMotif: "Cusco • Precursora",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL24229744M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/obra-visor/aves-sin-nido--0/html/",
        description: "Novela pionera del indigenismo ambientada en Kíllac que denuncia con valentía los abusos contra las poblaciones andinas.",
        readingExcerpt: "En el pintoresco pueblo de Kíllac, Lucía Marín abrió las puertas de su casa para proteger a Marcela Yupanqui y a sus pequeñas hijas..."
    },
    {
        id: "pe-10",
        title: "Siete ensayos de interpretación de la realidad peruana",
        author: "José Carlos Mariátegui",
        year: 1928,
        rating: "9.8",
        category: "Historia y Ensayo",
        views: 3740,
        cultureMotif: "Pensamiento Peruano • Amauta",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456617M-L.jpg",
        webReadUrl: "https://www.marxists.org/espanol/mariateg/1928/7ensayos/",
        description: "Obra fundamental del ensayo latinoamericano que analiza la economía, la tierra, la educación y la literatura del Perú.",
        readingExcerpt: "En el proceso de nuestra literatura, la aparición de voces genuinamente peruanas marca el paso hacia una expresión nacional propia..."
    },
    {
        id: "pe-11",
        title: "La palabra del mudo",
        author: "Julio Ramón Ribeyro",
        year: 1973,
        rating: "9.9",
        category: "Cuento",
        views: 4410,
        cultureMotif: "Lima • Cuento Urbano",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456618M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/julio_ramon_ribeyro/",
        description: "Recopilación magistral de cuentos que dan voz a los marginados y habitantes silenciosos de la Lima del siglo XX.",
        readingExcerpt: "En la mayoría de mis cuentos se expresan aquellos que en la vida están privados de la palabra, los olvidados..."
    },
    {
        id: "pe-12",
        title: "Yawar Fiesta",
        author: "José María Arguedas",
        year: 1941,
        rating: "9.7",
        category: "Indigenismo",
        views: 3290,
        cultureMotif: "Puquio • Ayacucho",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456619M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/jose_maria_arguedas/",
        description: "Relata la celebración del turupukllay en Puquio, símbolo de la fuerza telúrica de los ayllus andinos.",
        readingExcerpt: "En julio empiezan a sonar los wakawak’ras anunciando por las cuatro quebradas de Puquio que se acerca el Yawar Fiesta..."
    },
    {
        id: "pe-13",
        title: "Conversación en La Catedral",
        author: "Mario Vargas Llosa",
        year: 1969,
        rating: "9.8",
        category: "Novela",
        views: 3980,
        cultureMotif: "Lima • Novela Política",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL24334732M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/mario_vargas_llosa/",
        description: "Fresco monumental sobre la sociedad y la política peruana a partir de un diálogo en un bar limeño.",
        readingExcerpt: "Desde la puerta de La Crónica Santiago mira la avenida Tacna, sin amor..."
    },
    {
        id: "pe-14",
        title: "Los perros hambrientos",
        author: "Ciro Alegría",
        year: 1939,
        rating: "9.6",
        category: "Indigenismo",
        views: 3120,
        cultureMotif: "Puna • Naturaleza Andina",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456620M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/ciro_alegria/",
        description: "Conmovedora historia sobre los pastores de la puna y sus perros ovejeros frente a una implacable sequía.",
        readingExcerpt: "El ladrido monótono y largo llenaba la puna donde Antuca pastoreaba sus ovejas acompañada por Wanka, Zambo y Pellejo..."
    },
    {
        id: "pe-15",
        title: "La serpiente de oro",
        author: "Ciro Alegría",
        year: 1935,
        rating: "9.6",
        category: "Novela",
        views: 2890,
        cultureMotif: "Río Marañón • Calemar",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456621M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/ciro_alegria/",
        description: "Canto épico a la vida de los balseros del valle de Calemar frente a las caudalosas aguas del río Marañón.",
        readingExcerpt: "Por donde el Marañón rompe las cordilleras en cañones profundos, el río brilla al sol como una inmensa serpiente de oro..."
    },
    {
        id: "pe-16",
        title: "El zorro de arriba y el zorro de abajo",
        author: "José María Arguedas",
        year: 1971,
        rating: "9.7",
        category: "Novela",
        views: 2950,
        cultureMotif: "Chimbote • Moche y Ande",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456622M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/jose_maria_arguedas/",
        description: "Novela que entrelaza los diarios del autor con el retrato del puerto de Chimbote bajo la mirada mítica de los zorros de Huarochirí.",
        readingExcerpt: "El zorro de arriba bajó desde las lagunas frías de las alturas para encontrarse con el zorro de abajo junto al mar..."
    },
    {
        id: "pe-17",
        title: "Cuentos andinos",
        author: "Enrique López Albújar",
        year: 1920,
        rating: "9.5",
        category: "Cuento",
        views: 2780,
        cultureMotif: "Huánuco • Justicia Andina",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456623M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/literatura_peruana/",
        description: "Incluye relatos inolvidables como Ushanan-Jampi y Los tres jircas, retratando las leyes comunales de Huánuco.",
        readingExcerpt: "Tres cerros tutelares custodian el valle de Huánuco: Marabamba, Rondos y Paucarbamba..."
    },
    {
        id: "pe-18",
        title: "Redoble por Rancas",
        author: "Manuel Scorza",
        year: 1970,
        rating: "9.7",
        category: "Indigenismo",
        views: 3180,
        cultureMotif: "Cerro de Pasco • Realismo Mágico",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456624M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/literatura_peruana/",
        description: "Narra con realismo mágico andino la resistencia de los comuneros de Rancas frente a un misterioso cerco de alambre.",
        readingExcerpt: "El cerco apareció una mañana en las pampas de Junín como una culebra de alambre de púas que avanzaba sin descanso..."
    },
    {
        id: "pe-19",
        title: "Abril rojo",
        author: "Santiago Roncagliolo",
        year: 2006,
        rating: "9.5",
        category: "Thriller",
        views: 3560,
        cultureMotif: "Ayacucho • Novela Negra",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456625M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/literatura_peruana/",
        description: "Thriller policial ambientado en Ayacucho durante la Semana Santa del año 2000.",
        readingExcerpt: "Las procesiones iluminaban las iglesias de Ayacucho mientras el fiscal Félix Chacaltana redactaba su informe..."
    },
    {
        id: "pe-20",
        title: "Los gallinazos sin plumas",
        author: "Julio Ramón Ribeyro",
        year: 1955,
        rating: "9.9",
        category: "Cuento",
        views: 4990,
        cultureMotif: "Lima • Clásico Escolar",
        coverUrl: "https://covers.openlibrary.org/b/olid/OL7456626M-L.jpg",
        webReadUrl: "https://www.cervantesvirtual.com/portales/julio_ramon_ribeyro/",
        description: "Conmovedora historia de los hermanos Efraín y Enrique en los muladares de Lima.",
        readingExcerpt: "A las seis de la mañana la ciudad se levanta de puntillas y comienza a dar sus primeros pasos..."
    }
];

let cloudBooks: BookMetadata[] = [];
let allBooks: BookMetadata[] = [...INITIAL_PERUVIAN_BOOKS];
let currentCategory = "Todos";
let currentSession: AuthSession | null = null;
let readBookIds: Set<string> = new Set();

function isAdminUser(): boolean {
    return Boolean(currentSession && currentSession.isAdmin);
}

// ==================== GENERADOR DE PORTADAS SVG CULTURALES (RESPALDO) ====================
function getCulturalFallbackSvg(title: string, motif: string): string {
    return `
        <div class="w-full h-full bg-gradient-to-br from-peruBlue-900 via-peruBlue-800 to-peruBlue-950 flex flex-col items-center justify-center p-4 text-center relative border-2 border-peruGold-400/50">
            <div class="w-12 h-12 rounded-full border-2 border-peruGold-400 flex items-center justify-center text-peruGold-400 mb-3">
                <i class="fa-solid fa-sun text-xl"></i>
            </div>
            <span class="font-cultural text-[10px] uppercase tracking-widest text-peruGold-300 block mb-1.5">${motif}</span>
            <p class="text-white font-extrabold text-xs sm:text-sm leading-snug line-clamp-3">${title}</p>
        </div>
    `;
}

// ==================== ACTUALIZAR PERMISOS VISUALES DE ADMIN (DESKTOP + MÓVIL) ====================
function updateAdminUI(): void {
    const desktopUploadBtn = document.getElementById("navUploadBtn");
    const mobileUploadBtn = document.getElementById("mobileUploadBtn");

    if (isAdminUser()) {
        desktopUploadBtn?.classList.remove("hidden");
        mobileUploadBtn?.classList.remove("hidden");
    } else {
        desktopUploadBtn?.classList.add("hidden");
        mobileUploadBtn?.classList.add("hidden");
    }
}

// ==================== GESTIÓN DE LIBROS LEÍDOS (ESTILO TMO) ====================
function getLocalReadKey(): string {
    return currentSession ? `qhapaq_read_${currentSession.uid}` : "qhapaq_read_guest";
}

function loadLocalReadBooks(): void {
    try {
        const raw = localStorage.getItem(getLocalReadKey());
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) {
                readBookIds = new Set(arr);
                return;
            }
        }
    } catch {
        // Ignorar errores de parseo
    }
    readBookIds = new Set();
}

async function syncUserReadBooks(): Promise<void> {
    loadLocalReadBooks();
    if (currentSession && !currentSession.isGuest && currentSession.uid !== "admin-local-uid") {
        const cloudIds = await fetchUserReadBooks(currentSession.uid);
        cloudIds.forEach((id) => readBookIds.add(id));
        localStorage.setItem(getLocalReadKey(), JSON.stringify(Array.from(readBookIds)));
    }
    updateReadProgressBadge();
    filterAndRender();
}

async function toggleBookReadStatus(bookId: string, bookTitle?: string): Promise<void> {
    if (!currentSession) {
        showToast("Inicia sesión con Google o como Invitado para marcar libros leídos.", "info");
        document.getElementById("authModal")?.classList.remove("hidden");
        return;
    }

    const wasRead = readBookIds.has(bookId);
    if (wasRead) {
        readBookIds.delete(bookId);
        showToast(`"${bookTitle || "Libro"}" desmarcado como no leído.`, "info");
    } else {
        readBookIds.add(bookId);
        showToast(`¡"${bookTitle || "Libro"}" marcado como leído!`, "success");
    }

    const updatedArray = Array.from(readBookIds);
    localStorage.setItem(getLocalReadKey(), JSON.stringify(updatedArray));
    updateReadProgressBadge();
    filterAndRender();

    if (!currentSession.isGuest && currentSession.uid !== "admin-local-uid") {
        try {
            await saveUserReadBooks(currentSession.uid, updatedArray);
        } catch (err) {
            console.warn("No se pudo guardar progreso en Firestore:", err);
        }
    }
}

function updateReadProgressBadge(): void {
    const badge = document.getElementById("readProgressBadge");
    if (badge) {
        badge.innerHTML = `<i class="fa-solid fa-eye mr-1"></i>Leídos: ${readBookIds.size}`;
    }
}

// ==================== GESTIÓN DE SESIÓN (GOOGLE, INVITADO O ADMIN) ====================
const savedLocalSession = localStorage.getItem("qhapaq_active_session");
if (savedLocalSession) {
    try {
        currentSession = JSON.parse(savedLocalSession);
        loadLocalReadBooks();
    } catch {
        localStorage.removeItem("qhapaq_active_session");
    }
}

subscribeToAuthChanges(async (firebaseUser) => {
    if (firebaseUser) {
        const isAdmin = checkIsAdminEmail(firebaseUser.email);
        currentSession = {
            uid: firebaseUser.uid,
            displayName: isAdmin
                ? "Administrador"
                : firebaseUser.isAnonymous
                ? "Lector Invitado"
                : firebaseUser.displayName || "Lector Google",
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL,
            isGuest: firebaseUser.isAnonymous,
            isAdmin
        };
        localStorage.setItem("qhapaq_active_session", JSON.stringify(currentSession));
        await syncUserReadBooks();
    }
    updateAdminUI();
    renderAuthHeader();
});

function renderAuthHeader(): void {
    const desktopContainer = document.getElementById("userAuthContainer");
    const mobileContainer = document.getElementById("mobileAuthContainer");

    const renderInto = (container: HTMLElement | null, isMobile: boolean) => {
        if (!container) return;

        if (!currentSession) {
            container.innerHTML = `
                <button class="open-auth-trigger px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold bg-white text-peruBlue-900 hover:bg-peruBlue-50 shadow transition flex items-center gap-1.5">
                    <i class="fa-solid fa-user-circle text-peruBlue-700 text-sm"></i>
                    <span>Acceder</span>
                </button>
            `;
            container.querySelector(".open-auth-trigger")?.addEventListener("click", () => {
                document.getElementById("authModal")?.classList.remove("hidden");
            });
            return;
        }

        const avatarHtml = currentSession.isAdmin
            ? `<span class="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-extrabold"><i class="fa-solid fa-shield-halved"></i></span>`
            : currentSession.photoURL
            ? `<img src="${currentSession.photoURL}" alt="Avatar" class="w-6 h-6 rounded-full border border-peruGold-400">`
            : `<span class="w-6 h-6 rounded-full bg-peruGold-400 text-peruBlue-950 flex items-center justify-center text-xs font-extrabold"><i class="fa-solid fa-user"></i></span>`;

        const nameMaxClass = isMobile ? "max-w-[72px]" : "max-w-[115px]";
        const badgeBorder = currentSession.isAdmin ? "border-emerald-400" : "border-blue-700";

        container.innerHTML = `
            <div class="flex items-center gap-1.5 bg-peruBlue-950/90 border ${badgeBorder} px-2 py-1 rounded-xl">
                ${avatarHtml}
                <span class="text-[11px] sm:text-xs font-bold text-white ${nameMaxClass} truncate">${currentSession.displayName}</span>
                <button title="Cerrar sesión" class="logout-trigger ml-0.5 text-blue-300 hover:text-red-400 text-xs transition">
                    <i class="fa-solid fa-right-from-bracket"></i>
                </button>
            </div>
        `;

        container.querySelector(".logout-trigger")?.addEventListener("click", async () => {
            await logoutSession();
            localStorage.removeItem("qhapaq_active_session");
            currentSession = null;
            readBookIds = new Set();
            updateAdminUI();
            updateReadProgressBadge();
            renderAuthHeader();
            filterAndRender();
            showToast("Sesión cerrada correctamente.", "info");
        });
    };

    renderInto(desktopContainer, false);
    renderInto(mobileContainer, true);
}

// ==================== CATÁLOGO Y FILTRADO ====================
subscribeToCloudBooks(
    (fetchedCloudBooks) => {
        cloudBooks = fetchedCloudBooks;
        mergeAndRenderBooks();
    },
    (error) => {
        console.warn("Aviso de Firestore:", error.message);
        mergeAndRenderBooks();
    }
);

function mergeAndRenderBooks(): void {
    const cloudTitles = new Set(cloudBooks.map((b) => b.title.toLowerCase()));
    const baseRemaining = INITIAL_PERUVIAN_BOOKS.filter(
        (b) => !cloudTitles.has(b.title.toLowerCase())
    );
    allBooks = [...cloudBooks, ...baseRemaining];
    filterAndRender();
}

function filterAndRender(): void {
    const searchInput = document.getElementById("searchInput") as HTMLInputElement | null;
    const sortSelect = document.getElementById("sortSelect") as HTMLSelectElement | null;
    const term = (searchInput?.value || "").toLowerCase().trim();
    const sortBy = sortSelect?.value || "newest";

    const filtered = allBooks.filter((book) => {
        const isRead = book.id ? readBookIds.has(book.id) : false;
        const matchCat =
            currentCategory === "Todos" ||
            (currentCategory === "Leídos" ? isRead : book.category === currentCategory);
        const matchText =
            book.title.toLowerCase().includes(term) ||
            book.author.toLowerCase().includes(term) ||
            book.description.toLowerCase().includes(term);
        return matchCat && matchText;
    });

    if (sortBy === "title") {
        filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "popular") {
        filtered.sort((a, b) => (b.views || 0) - (a.views || 0));
    }

    renderBooksGrid(filtered);
}

function renderBooksGrid(books: BookMetadata[]): void {
    const grid = document.getElementById("booksGrid");
    const countLabel = document.getElementById("resultsCount");
    if (!grid) return;

    if (countLabel) {
        countLabel.textContent = `${books.length} ${books.length === 1 ? "libro" : "libros"}`;
    }

    grid.innerHTML = books
        .map((book) => {
            const isRead = book.id ? readBookIds.has(book.id) : false;
            const eyeBtnClass = isRead
                ? "bg-emerald-500 text-white border-emerald-300 shadow-md"
                : "bg-peruBlue-950/85 text-slate-300 hover:text-white border-white/25";
            const cardBorderClass = isRead
                ? "border-emerald-400 ring-2 ring-emerald-200"
                : "border-slate-200 hover:border-peruGold-400";
            const badgeFormat = book.pdfUrl ? "PDF" : book.webReadUrl ? "WEB" : "E-BOOK";

            return `
        <article data-book-id="${book.id}" class="book-card tmo-card group bg-white rounded-2xl overflow-hidden border ${cardBorderClass} shadow-sm cursor-pointer flex flex-col">
            <div class="relative aspect-[2/3] w-full bg-peruBlue-900 overflow-hidden">
                ${
                    book.coverUrl
                        ? `<img src="${book.coverUrl}" alt="${book.title}" loading="lazy" class="w-full h-full object-cover ${isRead ? "opacity-80" : ""}">`
                        : getCulturalFallbackSvg(book.title, book.cultureMotif || "Patrimonio Cultural")
                }
                <span class="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-peruGold-400 text-peruBlue-950 font-extrabold text-[10px] shadow">
                    ${badgeFormat}
                </span>
                <span class="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-peruBlue-950/85 text-white font-semibold text-[10px] max-w-[65%] truncate">
                    ${book.category}
                </span>

                <!-- Botón Ojito Estilo TuMangaOnline para marcar como Leído -->
                <button type="button" data-read-id="${book.id}" title="${isRead ? "Marcado como leído" : "Marcar como ya leído"}"
                        class="toggle-read-btn absolute bottom-2 right-2 z-20 w-8 h-8 rounded-full border flex items-center justify-center transition transform active:scale-95 hover:scale-110 ${eyeBtnClass}">
                    <i class="fa-solid ${isRead ? "fa-eye" : "fa-eye-slash"} text-xs"></i>
                </button>

                ${
                    isRead
                        ? `<span class="absolute bottom-2 left-2 z-10 px-2 py-0.5 rounded-md bg-emerald-600/95 text-white font-extrabold text-[10px] uppercase tracking-wide shadow">
                            <i class="fa-solid fa-check mr-0.5"></i> Leído
                           </span>`
                        : ""
                }

                <div class="tmo-synopsis hidden sm:flex absolute inset-0 bg-peruBlue-950/95 p-3.5 flex-col justify-end text-white">
                    <p class="text-xs text-blue-100 line-clamp-4 mb-3">${book.description}</p>
                    <span class="w-full py-2 rounded-lg bg-peruGold-400 text-peruBlue-950 font-extrabold text-xs text-center">Ver Ficha</span>
                </div>
            </div>
            <div class="p-2.5 sm:p-3.5 bg-white">
                <h3 class="font-bold text-xs sm:text-sm text-peruBlue-900 truncate">${book.title}</h3>
                <p class="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">${book.author} (${book.year})</p>
            </div>
        </article>`;
        })
        .join("");

    grid.querySelectorAll<HTMLButtonElement>(".toggle-read-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const bookId = btn.dataset.readId;
            if (!bookId) return;
            const found = allBooks.find((b) => b.id === bookId);
            toggleBookReadStatus(bookId, found?.title);
        });
    });

    grid.querySelectorAll<HTMLElement>(".book-card").forEach((card) => {
        card.addEventListener("click", () => {
            const bookId = card.dataset.bookId;
            const found = allBooks.find((b) => b.id === bookId);
            if (found) openBookDetail(found);
        });
    });
}

function updateDetailReadButton(bookId: string): void {
    const toggleDetailBtn = document.getElementById("toggleReadDetailBtn") as HTMLButtonElement | null;
    if (!toggleDetailBtn) return;

    const isRead = readBookIds.has(bookId);
    if (isRead) {
        toggleDetailBtn.className =
            "px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow";
        toggleDetailBtn.innerHTML = `<i class="fa-solid fa-eye"></i> <span>Ya leído ✓</span>`;
    } else {
        toggleDetailBtn.className =
            "px-4 py-3 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2";
        toggleDetailBtn.innerHTML = `<i class="fa-solid fa-eye-slash"></i> <span>Marcar como leído</span>`;
    }
}

function openBookDetail(book: BookMetadata): void {
    const modal = document.getElementById("bookDetailModal");
    if (!modal) return;

    (document.getElementById("detailBadge") as HTMLElement).textContent = book.category;
    (document.getElementById("detailTitle") as HTMLElement).textContent = book.title;
    (document.getElementById("detailAuthor") as HTMLElement).textContent = `${book.author} • ${book.year}`;
    (document.getElementById("detailDescription") as HTMLElement).textContent = book.description;

    const coverBox = document.getElementById("detailCoverBox");
    if (coverBox) {
        coverBox.innerHTML = book.coverUrl
            ? `<img src="${book.coverUrl}" alt="${book.title}" class="w-full h-full object-cover">`
            : getCulturalFallbackSvg(book.title, book.cultureMotif || book.category);
    }

    const readBtn = document.getElementById("readPdfBtn") as HTMLButtonElement;
    readBtn.onclick = () => openReader(book);

    const webLinkBtn = document.getElementById("externalWebBookLink") as HTMLAnchorElement;
    const targetWebUrl = book.webReadUrl || book.pdfUrl;
    if (targetWebUrl) {
        webLinkBtn.href = targetWebUrl;
        webLinkBtn.classList.remove("hidden");
    } else {
        webLinkBtn.classList.add("hidden");
    }

    const toggleDetailBtn = document.getElementById("toggleReadDetailBtn") as HTMLButtonElement;
    if (book.id) {
        updateDetailReadButton(book.id);
        toggleDetailBtn.onclick = async () => {
            await toggleBookReadStatus(book.id!, book.title);
            updateDetailReadButton(book.id!);
        };
    }

    const deleteBtn = document.getElementById("deleteCloudBookBtn") as HTMLButtonElement;
    if (book.isCloud && book.id && isAdminUser()) {
        deleteBtn.classList.remove("hidden");
        deleteBtn.onclick = async () => {
            await deleteCloudBookById(book.id!);
            modal.classList.add("hidden");
            showToast("Libro eliminado por el Administrador.", "info");
        };
    } else {
        deleteBtn.classList.add("hidden");
    }

    modal.classList.remove("hidden");
}

function openReader(book: BookMetadata): void {
    document.getElementById("bookDetailModal")?.classList.add("hidden");
    const readerModal = document.getElementById("pdfReaderModal");
    const iframe = document.getElementById("pdfIframe") as HTMLIFrameElement;
    const editorialWrapper = document.getElementById("editorialReaderWrapper");
    const editorialBody = document.getElementById("editorialBookBody");
    const extTabLink = document.getElementById("readerExternalTabLink") as HTMLAnchorElement;

    (document.getElementById("readerTitle") as HTMLElement).textContent = `${book.title} — ${book.author}`;

    const directWebUrl = book.webReadUrl || book.pdfUrl;
    if (directWebUrl) {
        extTabLink.href = directWebUrl;
        extTabLink.classList.remove("hidden");
    } else {
        extTabLink.classList.add("hidden");
    }

    if (book.pdfUrl) {
        iframe.classList.remove("hidden");
        editorialWrapper?.classList.add("hidden");
        iframe.src = book.pdfUrl;
    } else {
        iframe.classList.add("hidden");
        editorialWrapper?.classList.remove("hidden");
        if (editorialBody) {
            editorialBody.innerHTML = `
                <h2 class="text-xl sm:text-2xl font-bold text-peruBlue-900">${book.title}</h2>
                <p class="text-xs font-semibold text-peruBlue-700">${book.author} (${book.year})</p>
                <p>${book.readingExcerpt || book.description}</p>
                ${
                    book.webReadUrl
                        ? `<div class="pt-4"><a href="${book.webReadUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-peruBlue-900 text-peruGold-400 font-bold text-xs sm:text-sm shadow">
                            <i class="fa-solid fa-up-right-from-square"></i> Leer obra completa en portal web oficial
                           </a></div>`
                        : ""
                }
            `;
        }
    }

    readerModal?.classList.remove("hidden");
}

function showToast(message: string, type: "success" | "error" | "info" = "info"): void {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    const bgClass =
        type === "error"
            ? "bg-red-700 border-red-300"
            : "bg-peruBlue-900 border-peruGold-400";
    toast.className = `pointer-events-auto px-4 py-3 rounded-xl border-l-4 text-white text-xs sm:text-sm font-semibold shadow-xl ${bgClass}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => toast.remove(), 4000);
}

// Registro de eventos del DOM
document.addEventListener("DOMContentLoaded", () => {
    updateAdminUI();
    renderAuthHeader();
    updateReadProgressBadge();
    filterAndRender();

    if (!currentSession) {
        document.getElementById("authModal")?.classList.remove("hidden");
    }

    // Menú móvil para celulares
    const mobilePanel = document.getElementById("mobileMenuPanel");
    document.getElementById("mobileMenuToggleBtn")?.addEventListener("click", () => {
        mobilePanel?.classList.toggle("hidden");
    });

    document.getElementById("mobileCatalogBtn")?.addEventListener("click", () => {
        mobilePanel?.classList.add("hidden");
        document.getElementById("catalogSection")?.scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("mobileGenresBtn")?.addEventListener("click", () => {
        mobilePanel?.classList.add("hidden");
        document.getElementById("categoriesBar")?.scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("mobileUploadBtn")?.addEventListener("click", () => {
        mobilePanel?.classList.add("hidden");
        if (isAdminUser()) document.getElementById("uploadModal")?.classList.remove("hidden");
    });

    // Alternar pestañas del formulario Admin (Archivo PDF vs Link Web)
    let bookSourceMode: "file" | "link" = "file";
    const bookSourceFileBtn = document.getElementById("bookSourceFileBtn");
    const bookSourceLinkBtn = document.getElementById("bookSourceLinkBtn");
    const bookFileWrapper = document.getElementById("bookFileWrapper");
    const bookLinkWrapper = document.getElementById("bookLinkWrapper");

    bookSourceFileBtn?.addEventListener("click", () => {
        bookSourceMode = "file";
        bookSourceFileBtn.className = "px-2.5 py-1 bg-peruBlue-900 text-peruGold-400";
        if (bookSourceLinkBtn) bookSourceLinkBtn.className = "px-2.5 py-1 bg-white text-peruBlue-900";
        bookFileWrapper?.classList.remove("hidden");
        bookLinkWrapper?.classList.add("hidden");
    });

    bookSourceLinkBtn?.addEventListener("click", () => {
        bookSourceMode = "link";
        bookSourceLinkBtn.className = "px-2.5 py-1 bg-peruBlue-900 text-peruGold-400";
        if (bookSourceFileBtn) bookSourceFileBtn.className = "px-2.5 py-1 bg-white text-peruBlue-900";
        bookLinkWrapper?.classList.remove("hidden");
        bookFileWrapper?.classList.add("hidden");
    });

    // Alternar pestañas de portada Admin (Link Imagen vs Foto del Dispositivo)
    let coverSourceMode: "link" | "file" = "link";
    const coverSourceLinkBtn = document.getElementById("coverSourceLinkBtn");
    const coverSourceFileBtn = document.getElementById("coverSourceFileBtn");
    const coverLinkWrapper = document.getElementById("coverLinkWrapper");
    const coverFileWrapper = document.getElementById("coverFileWrapper");

    coverSourceLinkBtn?.addEventListener("click", () => {
        coverSourceMode = "link";
        coverSourceLinkBtn.className = "px-2.5 py-1 bg-peruBlue-900 text-peruGold-400";
        if (coverSourceFileBtn) coverSourceFileBtn.className = "px-2.5 py-1 bg-white text-peruBlue-900";
        coverLinkWrapper?.classList.remove("hidden");
        coverFileWrapper?.classList.add("hidden");
    });

    coverSourceFileBtn?.addEventListener("click", () => {
        coverSourceMode = "file";
        coverSourceFileBtn.className = "px-2.5 py-1 bg-peruBlue-900 text-peruGold-400";
        if (coverSourceLinkBtn) coverSourceLinkBtn.className = "px-2.5 py-1 bg-white text-peruBlue-900";
        coverFileWrapper?.classList.remove("hidden");
        coverLinkWrapper?.classList.add("hidden");
    });

    // Autenticación
    document.getElementById("closeAuthModalBtn")?.addEventListener("click", () => {
        document.getElementById("authModal")?.classList.add("hidden");
    });

    document.getElementById("googleLoginBtn")?.addEventListener("click", async () => {
        const btn = document.getElementById("googleLoginBtn") as HTMLButtonElement;
        btn.disabled = true;
        try {
            const session = await loginWithGoogle();
            currentSession = session;
            localStorage.setItem("qhapaq_active_session", JSON.stringify(session));
            await syncUserReadBooks();
            updateAdminUI();
            renderAuthHeader();
            document.getElementById("authModal")?.classList.add("hidden");
            showToast(`¡Bienvenido, ${session.displayName}!`, "success");
        } catch (err) {
            console.error(err);
            showToast("No se pudo iniciar con Google. Habilita Google en Firebase Authentication.", "error");
        } finally {
            btn.disabled = false;
        }
    });

    document.getElementById("guestLoginBtn")?.addEventListener("click", async () => {
        const session = await loginAsGuest();
        currentSession = session;
        localStorage.setItem("qhapaq_active_session", JSON.stringify(session));
        await syncUserReadBooks();
        updateAdminUI();
        renderAuthHeader();
        document.getElementById("authModal")?.classList.add("hidden");
        showToast("Has ingresado en Modo Invitado.", "info");
    });

    document.getElementById("adminLoginForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = (document.getElementById("adminEmailInput") as HTMLInputElement).value;
        const pass = (document.getElementById("adminPasswordInput") as HTMLInputElement).value;
        const submitBtn = document.getElementById("adminLoginSubmitBtn") as HTMLButtonElement;

        submitBtn.disabled = true;
        try {
            const session = await loginAsAdmin(email, pass);
            currentSession = session;
            localStorage.setItem("qhapaq_active_session", JSON.stringify(session));
            await syncUserReadBooks();
            updateAdminUI();
            renderAuthHeader();
            (document.getElementById("adminLoginForm") as HTMLFormElement).reset();
            document.getElementById("authModal")?.classList.add("hidden");
            showToast("Acceso concedido: Sesión de Administrador activa.", "success");
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Credenciales inválidas.";
            showToast(msg, "error");
        } finally {
            submitBtn.disabled = false;
        }
    });

    document.getElementById("searchInput")?.addEventListener("input", filterAndRender);
    document.getElementById("sortSelect")?.addEventListener("change", filterAndRender);

    document.getElementById("logoResetBtn")?.addEventListener("click", () => {
        const searchInput = document.getElementById("searchInput") as HTMLInputElement | null;
        if (searchInput) searchInput.value = "";
        currentCategory = "Todos";
        filterAndRender();
    });

    document.getElementById("navCatalogBtn")?.addEventListener("click", () => {
        document.getElementById("catalogSection")?.scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("navGenresBtn")?.addEventListener("click", () => {
        document.getElementById("categoriesBar")?.scrollIntoView({ behavior: "smooth" });
    });

    document.querySelectorAll<HTMLButtonElement>(".cat-pill").forEach((btn) => {
        btn.addEventListener("click", () => {
            currentCategory = btn.dataset.cat || "Todos";
            document.querySelectorAll(".cat-pill").forEach((b) => {
                b.className =
                    b === btn
                        ? "cat-pill active shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-peruBlue-900 text-peruGold-400 shadow-sm transition"
                        : "cat-pill shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white border border-slate-200 text-peruBlue-900 hover:bg-peruBlue-50 transition";
            });
            filterAndRender();
        });
    });

    document.getElementById("mineduMenuBtn")?.addEventListener("click", () => {
        document.getElementById("mineduDropdown")?.classList.toggle("hidden");
        document.getElementById("mineduChevron")?.classList.toggle("rotate-180");
    });

    document.getElementById("navUploadBtn")?.addEventListener("click", () => {
        if (!isAdminUser()) {
            showToast("Acceso denegado: Solo el administrador puede subir libros.", "error");
            return;
        }
        document.getElementById("uploadModal")?.classList.remove("hidden");
    });

    document.getElementById("closeUploadModalBtn")?.addEventListener("click", () => {
        document.getElementById("uploadModal")?.classList.add("hidden");
    });
    document.getElementById("closeDetailModalBtn")?.addEventListener("click", () => {
        document.getElementById("bookDetailModal")?.classList.add("hidden");
    });
    document.getElementById("closeReaderBtn")?.addEventListener("click", () => {
        document.getElementById("pdfReaderModal")?.classList.add("hidden");
        const iframe = document.getElementById("pdfIframe") as HTMLIFrameElement;
        if (iframe) iframe.src = "";
    });

    // Formulario de publicación de libro (Archivo PDF o Link Web + Foto o Link Portada)
    document.getElementById("uploadForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!isAdminUser()) {
            showToast("Solo el administrador puede publicar libros.", "error");
            return;
        }

        const pdfFile =
            bookSourceMode === "file"
                ? (document.getElementById("pdfFileInput") as HTMLInputElement).files?.[0] || null
                : null;
        const externalBookUrl =
            bookSourceMode === "link"
                ? (document.getElementById("bookExternalUrlInput") as HTMLInputElement).value.trim()
                : "";

        if (!pdfFile && !externalBookUrl) {
            showToast("Selecciona un archivo PDF o pega un link web del libro.", "error");
            return;
        }

        const coverImageFile =
            coverSourceMode === "file"
                ? (document.getElementById("coverImageFileInput") as HTMLInputElement).files?.[0] || null
                : null;
        const externalCoverUrl =
            coverSourceMode === "link"
                ? (document.getElementById("bookCoverInput") as HTMLInputElement).value.trim()
                : "";

        const yearRaw = (document.getElementById("bookYearInput") as HTMLInputElement).value.trim();

        const submitBtn = document.getElementById("submitUploadBtn") as HTMLButtonElement;
        submitBtn.disabled = true;
        submitBtn.textContent = "Publicando...";

        try {
            await publishBookToFirebase({
                pdfFile,
                externalBookUrl,
                coverImageFile,
                externalCoverUrl,
                metadata: {
                    title: (document.getElementById("bookTitleInput") as HTMLInputElement).value.trim(),
                    author: (document.getElementById("bookAuthorInput") as HTMLInputElement).value.trim(),
                    category: (document.getElementById("bookCategoryInput") as HTMLSelectElement).value,
                    year: yearRaw ? parseInt(yearRaw, 10) : new Date().getFullYear(),
                    description: (document.getElementById("bookDescInput") as HTMLTextAreaElement).value.trim(),
                    views: 1,
                    cultureMotif: "Edición Oficial Admin"
                }
            });

            showToast("¡Libro publicado exitosamente en la Biblioteca!", "success");
            (document.getElementById("uploadForm") as HTMLFormElement).reset();
            document.getElementById("uploadModal")?.classList.add("hidden");
        } catch (err) {
            console.error(err);
            showToast("Error al publicar en Firebase. Revisa las reglas de Storage y Firestore.", "error");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "Publicar en Biblioteca";
        }
    });
});