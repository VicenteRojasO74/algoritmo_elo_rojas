// =========================================================
// LITERATUREMASH
// Adaptación del algoritmo CourseMash
//
// Lógica:
// Obras literarias
//      ↓
// Comparación A/B
//      ↓
// Decisión humana
//      ↓
// Actualización Elo
//      ↓
// Ranking por perfil + contexto
// =========================================================


// =========================================================
// 1) DATOS
// =========================================================

// Colección ampliada de grandes obras clásicas
// de la literatura occidental.

const obras = [

  {
    id: "iliada",
    titulo: "La Ilíada",
    autor: "Homero"
  },

  {
    id: "odisea",
    titulo: "La Odisea",
    autor: "Homero"
  },

  {
    id: "edipo",
    titulo: "Edipo Rey",
    autor: "Sófocles"
  },

  {
    id: "eneida",
    titulo: "La Eneida",
    autor: "Virgilio"
  },

  {
    id: "confesiones",
    titulo: "Confesiones",
    autor: "San Agustín"
  },

  {
    id: "divina-comedia",
    titulo: "La Divina Comedia",
    autor: "Dante Alighieri"
  },

  {
    id: "decameron",
    titulo: "El Decamerón",
    autor: "Giovanni Boccaccio"
  },

  {
    id: "canterbury",
    titulo: "Los cuentos de Canterbury",
    autor: "Geoffrey Chaucer"
  },

  {
    id: "principe",
    titulo: "El príncipe",
    autor: "Nicolás Maquiavelo"
  },

  {
    id: "quijote",
    titulo: "Don Quijote de la Mancha",
    autor: "Miguel de Cervantes"
  },

  {
    id: "hamlet",
    titulo: "Hamlet",
    autor: "William Shakespeare"
  },

  {
    id: "otelo",
    titulo: "Otelo",
    autor: "William Shakespeare"
  },

  {
    id: "macbeth",
    titulo: "Macbeth",
    autor: "William Shakespeare"
  },

  {
    id: "romeo-julieta",
    titulo: "Romeo y Julieta",
    autor: "William Shakespeare"
  },

  {
    id: "reylear",
    titulo: "El rey Lear",
    autor: "William Shakespeare"
  },

  {
    id: "fausto",
    titulo: "Fausto",
    autor: "Johann Wolfgang von Goethe"
  },

  {
    id: "robinson",
    titulo: "Robinson Crusoe",
    autor: "Daniel Defoe"
  },

  {
    id: "viajes-gulliver",
    titulo: "Los viajes de Gulliver",
    autor: "Jonathan Swift"
  },

  {
    id: "orgullo-prejuicio",
    titulo: "Orgullo y prejuicio",
    autor: "Jane Austen"
  },

  {
    id: "frankenstein",
    titulo: "Frankenstein",
    autor: "Mary Shelley"
  },

  {
    id: "conde-montecristo",
    titulo: "El conde de Montecristo",
    autor: "Alexandre Dumas"
  },

  {
    id: "madame-bovary",
    titulo: "Madame Bovary",
    autor: "Gustave Flaubert"
  },

  {
    id: "les-miserables",
    titulo: "Los miserables",
    autor: "Victor Hugo"
  },

  {
    id: "rojo-negro",
    titulo: "Rojo y negro",
    autor: "Stendhal"
  },

  {
    id: "crimen-castigo",
    titulo: "Crimen y castigo",
    autor: "Fiódor Dostoyevski"
  },

  {
    id: "hermanos-karamazov",
    titulo: "Los hermanos Karamázov",
    autor: "Fiódor Dostoyevski"
  },

  {
    id: "guerra-paz",
    titulo: "Guerra y paz",
    autor: "León Tolstói"
  },

  {
    id: "anna-karenina",
    titulo: "Anna Karénina",
    autor: "León Tolstói"
  },

  {
    id: "dracula",
    titulo: "Drácula",
    autor: "Bram Stoker"
  },

  {
    id: "metamorfosis",
    titulo: "La metamorfosis",
    autor: "Franz Kafka"
  }

];


// =========================================================
// 2) SEGMENTOS / PERFILES
// =========================================================

const segmentos = {

  "A":
    "Interés: Antigüedad y mundo clásico",

  "M":
    "Interés: Edad Media y Renacimiento",

  "D":
    "Interés: Drama, tragedia y teatro",

  "N":
    "Interés: Novela y narrativa",

  "F":
    "Interés: Filosofía, ideas y condición humana",

  "H":
    "Interés: Historia y sociedad"

};


// =========================================================
// 3) CONTEXTOS
// =========================================================

const contextos = {

  "T":
    "¿Cuál obra recomiendas más para comprender la tradición literaria occidental?",

  "I":
    "¿Cuál obra recomiendas más para comenzar a estudiar los grandes clásicos?",

  "H":
    "¿Cuál obra recomiendas más por su capacidad para reflexionar sobre problemas humanos?",

  "L":
    "¿Cuál obra recomendarías más por su importancia literaria y cultural?"

};


// =========================================================
// 4) CONFIGURACIÓN ELO
// =========================================================

const RATING_INICIAL = 1000;

const K = 32;


// =========================================================
// 5) STORAGE
// =========================================================

const STORAGE_KEY =
  "literaturemash_state_v1";


// =========================================================
// 6) ESTADO INICIAL
// =========================================================

function defaultState() {

  const buckets = {};

  for (const seg of Object.keys(segmentos)) {

    for (const ctx of Object.keys(contextos)) {

      const key =
        `${seg}__${ctx}`;

      buckets[key] = {};

      obras.forEach(obra => {

        buckets[key][obra.id] =
          RATING_INICIAL;

      });

    }

  }

  return {

    buckets,

    votes: []

  };

}


// =========================================================
// 7) CARGAR ESTADO
// =========================================================

function loadState() {

  const raw =
    localStorage.getItem(STORAGE_KEY);

  if (!raw) {

    return defaultState();

  }

  try {

    return JSON.parse(raw);

  } catch {

    return defaultState();

  }

}


// =========================================================
// 8) GUARDAR ESTADO
// =========================================================

function saveState() {

  localStorage.setItem(

    STORAGE_KEY,

    JSON.stringify(state)

  );

}


let state =
  loadState();


// =========================================================
// 9) UTILIDADES
// =========================================================

function getObra(id) {

  return obras.find(
    obra => obra.id === id
  );

}


function getNombreObra(id) {

  const obra =
    getObra(id);

  if (!obra) return id;

  return obra.titulo;

}


function getAutorObra(id) {

  const obra =
    getObra(id);

  if (!obra) return "";

  return obra.autor;

}


// =========================================================
// 10) ELO
// =========================================================

function expectedScore(ra, rb) {

  return 1 /
    (
      1 +
      Math.pow(
        10,
        (rb - ra) / 400
      )
    );

}


function updateElo(
  bucket,
  obraA,
  obraB,
  winner
) {

  const ra =
    bucket[obraA];

  const rb =
    bucket[obraB];


  const ea =
    expectedScore(
      ra,
      rb
    );


  const eb =
    expectedScore(
      rb,
      ra
    );


  const sa =
    winner === "A"
      ? 1
      : 0;


  const sb =
    winner === "B"
      ? 1
      : 0;


  bucket[obraA] =
    ra +
    K * (sa - ea);


  bucket[obraB] =
    rb +
    K * (sb - eb);

}


// =========================================================
// 11) GENERAR DUELO
// =========================================================

function randomPair() {

  const a =
    obras[
      Math.floor(
        Math.random() *
        obras.length
      )
    ];


  let b = a;


  while (b.id === a.id) {

    b =
      obras[
        Math.floor(
          Math.random() *
          obras.length
        )
      ];

  }


  return [
    a.id,
    b.id
  ];

}


// =========================================================
// 12) BUCKET
// =========================================================

function bucketKey(
  seg,
  ctx
) {

  return `${seg}__${ctx}`;

}


// =========================================================
// 13) TOP N
// =========================================================

function topN(
  bucket,
  n = 10
) {

  const arr =
    Object.entries(bucket)
      .map(
        ([id, rating]) => ({
          id,
          rating
        })
      );


  arr.sort(
    (x, y) =>
      y.rating -
      x.rating
  );


  return arr.slice(
    0,
    n
  );

}


// =========================================================
// 14) ELEMENTOS HTML
// =========================================================

const segmentSelect =
  document.getElementById(
    "segmentSelect"
  );


const contextSelect =
  document.getElementById(
    "contextSelect"
  );


const questionEl =
  document.getElementById(
    "question"
  );


const labelA =
  document.getElementById(
    "labelA"
  );


const labelB =
  document.getElementById(
    "labelB"
  );


const btnA =
  document.getElementById(
    "btnA"
  );


const btnB =
  document.getElementById(
    "btnB"
  );


const btnNewPair =
  document.getElementById(
    "btnNewPair"
  );


const btnShowTop =
  document.getElementById(
    "btnShowTop"
  );


const topBox =
  document.getElementById(
    "topBox"
  );


const btnReset =
  document.getElementById(
    "btnReset"
  );


const btnExport =
  document.getElementById(
    "btnExport"
  );


// =========================================================
// 15) SELECTS
// =========================================================

function fillSelect(
  selectEl,
  obj
) {

  selectEl.innerHTML = "";

  for (
    const [key, value]
    of Object.entries(obj)
  ) {

    const option =
      document.createElement(
        "option"
      );


    option.value =
      key;


    option.textContent =
      value;


    selectEl.appendChild(
      option
    );

  }

}


fillSelect(
  segmentSelect,
  segmentos
);


fillSelect(
  contextSelect,
  contextos
);


// =========================================================
// 16) VALORES INICIALES
// =========================================================

segmentSelect.value =
  "A";

contextSelect.value =
  "T";


// =========================================================
// 17) ESTADO DEL DUELO
// =========================================================

let currentA =
  null;

let currentB =
  null;


// =========================================================
// 18) PREGUNTA
// =========================================================

function refreshQuestion() {

  questionEl.textContent =
    contextos[
      contextSelect.value
    ];

}


// =========================================================
// 19) MOSTRAR OBRAS
// =========================================================

function renderDuel() {

  const obraA =
    getObra(currentA);

  const obraB =
    getObra(currentB);


  labelA.innerHTML =
    `
      <strong>
        ${obraA.titulo}
      </strong>
      <br>
      <small>
        ${obraA.autor}
      </small>
    `;


  labelB.innerHTML =
    `
      <strong>
        ${obraB.titulo}
      </strong>
      <br>
      <small>
        ${obraB.autor}
      </small>
    `;

}


// =========================================================
// 20) NUEVO DUELO
// =========================================================

function newDuel() {

  [
    currentA,
    currentB
  ] = randomPair();


  renderDuel();

  refreshQuestion();

}


// =========================================================
// 21) RENDER DEL RANKING
// =========================================================

function renderTop() {

  const seg =
    segmentSelect.value;


  const ctx =
    contextSelect.value;


  const bucket =
    state.buckets[
      bucketKey(
        seg,
        ctx
      )
    ];


  const rows =
    topN(
      bucket,
      10
    );


  topBox.innerHTML =
    rows
      .map(
        (row, index) => {

          const obra =
            getObra(row.id);


          return `

            <div class="toprow">

              <div class="rank-title">

                <span class="rank-number">
                  ${index + 1}.
                </span>

                <strong>
                  ${obra.titulo}
                </strong>

                <span class="rank-author">
                  ${obra.autor}
                </span>

              </div>

              <div class="rating">
                ${row.rating.toFixed(1)}
              </div>

            </div>

          `;

        }
      )
      .join("");

}


// =========================================================
// 22) VOTAR
// =========================================================

function vote(winner) {

  const seg =
    segmentSelect.value;


  const ctx =
    contextSelect.value;


  const key =
    bucketKey(
      seg,
      ctx
    );


  const bucket =
    state.buckets[key];


  updateElo(
    bucket,
    currentA,
    currentB,
    winner
  );


  const ganador =
    winner === "A"
      ? currentA
      : currentB;


  const perdedor =
    winner === "A"
      ? currentB
      : currentA;


  state.votes.push({

    ts:
      new Date()
        .toISOString(),

    segmento:
      segmentos[seg],

    contexto:
      contextos[ctx],

    A:
      getNombreObra(
        currentA
      ),

    B:
      getNombreObra(
        currentB
      ),

    ganador:
      getNombreObra(
        ganador
      ),

    perdedor:
      getNombreObra(
        perdedor
      )

  });


  saveState();

  renderTop();

  newDuel();

}


// =========================================================
// 23) EVENTOS
// =========================================================

btnA.addEventListener(
  "click",
  () => vote("A")
);


btnB.addEventListener(
  "click",
  () => vote("B")
);


btnNewPair.addEventListener(
  "click",
  () => newDuel()
);


btnShowTop.addEventListener(
  "click",
  () => renderTop()
);


segmentSelect.addEventListener(
  "change",
  () => {

    renderTop();

    refreshQuestion();

  }
);


contextSelect.addEventListener(
  "change",
  () => {

    renderTop();

    refreshQuestion();

  }
);


// =========================================================
// 24) REINICIAR
// =========================================================

btnReset.addEventListener(
  "click",
  () => {

    const confirmed =
      confirm(
        "Esto borrará todos los rankings y votos guardados en este navegador. ¿Continuar?"
      );


    if (!confirmed) return;


    state =
      defaultState();


    saveState();

    renderTop();

    newDuel();

  }
);


// =========================================================
// 25) EXPORTAR CSV
// =========================================================

btnExport.addEventListener(
  "click",
  () => {

    if (
      state.votes.length === 0
    ) {

      alert(
        "Aún no hay votos para exportar."
      );

      return;

    }


    const headers = [

      "ts",
      "segmento",
      "contexto",
      "A",
      "B",
      "ganador",
      "perdedor"

    ];


    const lines = [

      headers.join(",")

    ];


    for (
      const vote
      of state.votes
    ) {

      const row =
        headers
          .map(
            header => {

              const value =
                String(
                  vote[header] ??
                  ""
                )
                .replaceAll(
                  '"',
                  '""'
                );


              return `"${value}"`;

            }
          )
          .join(",");


      lines.push(row);

    }


    const blob =
      new Blob(
        [
          lines.join("\n")
        ],
        {
          type:
            "text/csv;charset=utf-8;"
        }
      );


    const url =
      URL.createObjectURL(
        blob
      );


    const a =
      document.createElement(
        "a"
      );


    a.href =
      url;


    a.download =
      "literaturemash_votos.csv";


    document.body.appendChild(a);

    a.click();

    a.remove();


    URL.revokeObjectURL(
      url
    );

  }
);


// =========================================================
// 26) INICIO
// =========================================================

newDuel();

renderTop();

refreshQuestion();
