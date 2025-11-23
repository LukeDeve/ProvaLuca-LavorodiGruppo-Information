// Prima pagina intro con p5
let lcdFont;
let introCaratteriVisibili = 0; // quanti caratteri mostrare dell'intro
let introTestoCompleto = 'LA SITUAZIONE DEGLI INCIDENTI STRADALI\nIN ITALIA È PIÚ GRANDE DI CIÒ CHE PENSIAMO';
let sottotitoloOpacita = 0; // opacità del sottotitolo (0-255)
let scrollY = 0; // posizione dello scroll
let introOpacita = 255; // opacità della prima schermata (255 = visibile, 0 = invisibile)
let quadratoDimensione = 0; // dimensione del quadrato bianco che appare
let quadratoCaratteriVisibili = 0; // caratteri visibili del testo del quadrato
let quadratoTestoCompleto = 'QUESTO QUADRATO RAPPRESENTA\n300 INCIDENTI';
let quadratoFrecciaOpacita = 0; // opacità della freccia sotto al quadrato
let scrollTarget = -1; // target dello scroll automatico (-1 = nessuno scroll automatico)
let scrollVelocita = 15; // velocità dello scroll automatico
// Terza sezione: fade out quadrato + nuova scritta
let terzaSezioneTitoloOpacita = 0; // "MA SAI QUANTI SONO OGNI ANNO?"
let terzaSezioneSottotitoloOpacita = 0; // "Prova a scorrere..."
let terzaSezioneCaratteriVisibili = 0; // caratteri visibili del titolo terza sezione
let terzaSezioneTestoCompleto = 'MA SAI QUANTI SONO OGNI ANNO?';
// Quarta sezione: griglia di quadratini
let csvData;
let numeroTotaleQuadratini = 0;
let numeroTotaleIncidenti = 0;
let counterAttuale = 0; // il counter che sale da 0
// Quinta sezione: nuovo testo dopo griglia
let quintaSezioneCaratteriVisibili = 0;
let quintaSezioneTestoCompleto = 'E OGNUNO DI QUESTI HA PROVOCATO\n10 MORTI E 780 FERITI';
let cuboRotazione = 0; // progressione animazione cubo (0-1)

function preload() {
  // carica il font fornito
  lcdFont = loadFont('Assets/Fonts/LCD5x7VF.ttf');
  // carica il CSV
  csvData = loadTable('Assets/Datasets/Incidenti-totale.csv', 'csv', 'header');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont(lcdFont);
  textAlign(CENTER, CENTER);
  
  // prendi i valori dalla riga Totale del CSV
  for (let i = 0; i < csvData.getRowCount(); i++) {
    let classe = csvData.getString(i, 'Classe');
    if (classe === 'Totale') {
      numeroTotaleQuadratini = int(csvData.getString(i, 'I/300'));
      let incidentiStringa = csvData.getString(i, 'Incidenti').replace(/\s/g, '');
      numeroTotaleIncidenti = int(incidentiStringa);
      break;
    }
  }
  
  // rendi la pagina scrollabile
  document.body.style.height = '3500px';
  document.body.style.overflow = 'auto';
}

function mouseWheel(event) {
  // aggiorna scrollY quando l'utente scrolla
  scrollY += event.delta;
  scrollY = constrain(scrollY, 0, 5000); // limita lo scroll
  return false; // previene scroll di default
}

function draw() {
  background(0); // nero
  
  // gestisce lo scroll automatico
  if (scrollTarget > -1) {
    if (abs(scrollY - scrollTarget) > scrollVelocita) {
      // muovi verso il target
      if (scrollY < scrollTarget) {
        scrollY += scrollVelocita;
      } else {
        scrollY -= scrollVelocita;
      }
    } else {
      // raggiunto il target
      scrollY = scrollTarget;
      scrollTarget = -1; // ferma lo scroll automatico
    }
  }
  
  // calcola opacità intro e dimensione quadrato in base allo scroll
  if (scrollY > 50) {
    // fa scomparire l'intro
    introOpacita = map(scrollY, 50, 300, 255, 0);
    introOpacita = constrain(introOpacita, 0, 255);
    
    // fa crescere il quadrato
    quadratoDimensione = map(scrollY, 300, 600, 0, 200);
    quadratoDimensione = constrain(quadratoDimensione, 0, 200);
  }
  
  // calcola opacità navbar (appare insieme al quadrato)
  let navbarOpacita = map(scrollY, 300, 600, 0, 255);
  navbarOpacita = constrain(navbarOpacita, 0, 255);
  
  // disegna il testo intro con opacità variabile
  fill(255, 122, 0, introOpacita); // arancione con opacità
  
  // aumenta il numero di caratteri visibili ogni 2 frame (regola velocità)
  if (frameCount % 2 == 0 && introCaratteriVisibili < introTestoCompleto.length) {
    introCaratteriVisibili++;
  }
  
  // mostra solo i primi caratteri dell'intro
  let testoMostrato = introTestoCompleto.substring(0, introCaratteriVisibili);
  
  // calcola dimensione del testo
  let txtSize = width * 0.025;
  txtSize = constrain(txtSize, 12, 60);
  textSize(txtSize);
  textLeading(txtSize * 1.4); // aumenta interlinea (1.4 volte la dimensione del testo)
  
  // disegna il testo centrato
  text(testoMostrato, width / 2, height / 2);
  
  // quando l'animazione principale finisce, fai apparire il sottotitolo
  if (introCaratteriVisibili >= introTestoCompleto.length && sottotitoloOpacita < 255) {
    sottotitoloOpacita += 1; // aumenta opacità gradualmente
  }
  
  // disegna il sottotitolo in basso con Helvetica
  if (sottotitoloOpacita > 0) {
    push();
    textFont('Helvetica');
    textSize(16);
    // usa il minimo tra sottotitoloOpacita e introOpacita per fade out
    fill(255, 255, 255, min(sottotitoloOpacita, introOpacita)); // bianco con opacità variabile
    text('Scoprila analizzando i dati ISTAT del 2024', width / 2, height - 70);
    
    // disegna freccia triangolare sotto al sottotitolo con oscillazione
    let oscillazione = sin(frameCount * 0.05) * 5; // movimento su e giù
    let frecciaY = height - 45 + oscillazione;
    fill(255, 255, 255, min(sottotitoloOpacita, introOpacita));
    triangle(
      width / 2, frecciaY + 10,        // punta in basso (centro)
      width / 2 - 8, frecciaY,         // angolo sinistro
      width / 2 + 8, frecciaY          // angolo destro
    );
    pop();
  }
  
  // disegna la navbar in alto
  if (navbarOpacita > 0) {
    push();
    textFont('Helvetica');
    textSize(14);
    textAlign(CENTER, TOP);
    
    // calcola spaziatura tra i capitoli
    let spaziatura = width / 5;
    let startX = width / 5;
    
    // determina quale sezione è attiva in base allo scroll
    let sezioneAttiva = 0; // 0=Intro, 1=Incidenti, 2=Responsabilità, 3=Circonstanze
    if (scrollY < 1200) sezioneAttiva = 0; // Intro copre fino a quando finisce il testo del quadrato
    else if (scrollY < 3100) sezioneAttiva = 1;
    else if (scrollY < 2600) sezioneAttiva = 2;
    else sezioneAttiva = 3;
    
    // disegna i capitoli con colore diverso se attivi
    fill(sezioneAttiva == 0 ? color(255, 122, 0, navbarOpacita) : color(255, 255, 255, navbarOpacita));
    text('Intro', startX, 20);
    
    fill(sezioneAttiva == 1 ? color(255, 122, 0, navbarOpacita) : color(255, 255, 255, navbarOpacita));
    text('Incidenti', startX + spaziatura, 20);
    
    fill(sezioneAttiva == 2 ? color(255, 122, 0, navbarOpacita) : color(255, 255, 255, navbarOpacita));
    text('Responsabilità', startX + spaziatura * 2, 20);
    
    fill(sezioneAttiva == 3 ? color(255, 122, 0, navbarOpacita) : color(255, 255, 255, navbarOpacita));
    text('Circonstanze', startX + spaziatura * 3, 20);
    pop();
  }
  
  // calcola opacità per fade out del quadrato e testo quando scrolli oltre
  let quadratoFadeOut = 255;
  if (scrollY > 900) {
    quadratoFadeOut = map(scrollY, 900, 1000, 255, 0);
    quadratoFadeOut = constrain(quadratoFadeOut, 0, 255);
  }
  
  // disegna il quadrato bianco che cresce dal centro (con fade out)
  if (quadratoDimensione > 0) {
    push();
    rectMode(CENTER);
    fill(255, 255, 255, quadratoFadeOut); // bianco con opacità
    rect(width / 2, height / 2, quadratoDimensione, quadratoDimensione);
    pop();
  }
  
  // calcola opacità del testo del quadrato in base allo scroll
  let quadratoTestoOpacita = 0;
  if (quadratoDimensione >= 200) {
    // quando il quadrato è completo, il testo appare gradualmente
    quadratoTestoOpacita = map(scrollY, 600, 800, 0, 255);
    quadratoTestoOpacita = constrain(quadratoTestoOpacita, 0, 255);
    
    // aumenta caratteri visibili ogni 2 frame
    if (frameCount % 2 == 0 && quadratoCaratteriVisibili < quadratoTestoCompleto.length) {
      quadratoCaratteriVisibili++;
    }
  } else {
    // se scorri indietro e il quadrato si rimpicciolisce, riporta i caratteri a 0
    quadratoCaratteriVisibili = 0;
  }
  
  // disegna il testo sotto al quadrato con opacità (con fade out)
  if (quadratoCaratteriVisibili > 0 && quadratoTestoOpacita > 0) {
    push();
    textFont(lcdFont);
    textAlign(CENTER, TOP);
    let txtSize = width * 0.018;
    txtSize = constrain(txtSize, 12, 30);
    textSize(txtSize);
    textLeading(txtSize * 1.3);
    fill(255, 122, 0, min(quadratoTestoOpacita, quadratoFadeOut)); // arancione con fade out
    let testoMostrato = quadratoTestoCompleto.substring(0, quadratoCaratteriVisibili);
    text(testoMostrato, width / 2, height / 2 + quadratoDimensione / 2 + 20);
    pop();
  }
  
  // quando il testo del quadrato è completo, fai apparire la freccia
  if (quadratoCaratteriVisibili >= quadratoTestoCompleto.length && quadratoFrecciaOpacita < 255) {
    quadratoFrecciaOpacita += 3; // aumenta opacità gradualmente
  } else if (quadratoCaratteriVisibili < quadratoTestoCompleto.length) {
    quadratoFrecciaOpacita = 0; // reset se scorri indietro
  }
  
  // disegna la freccia in basso (stessa posizione della prima) con fade out
  if (quadratoFrecciaOpacita > 0) {
    push();
    let oscillazione = sin(frameCount * 0.05) * 5; // movimento su e giù
    let frecciaY = height - 45 + oscillazione;
    fill(255, 255, 255, min(quadratoFrecciaOpacita, quadratoTestoOpacita, quadratoFadeOut));
    triangle(
      width / 2, frecciaY + 10,        // punta in basso (centro)
      width / 2 - 8, frecciaY,         // angolo sinistro
      width / 2 + 8, frecciaY          // angolo destro
    );
    pop();
  }
  
  // TERZA SEZIONE: nuova scritta che appare quando quadrato scompare
  if (scrollY > 1100 && scrollY < 1300) {
    terzaSezioneTitoloOpacita = map(scrollY, 1100, 1300, 0, 255);
    terzaSezioneTitoloOpacita = constrain(terzaSezioneTitoloOpacita, 0, 255);
    
    // animazione scrittura carattere per carattere
    if (frameCount % 2 === 0 && terzaSezioneCaratteriVisibili < terzaSezioneTestoCompleto.length) {
      terzaSezioneCaratteriVisibili++;
    }
    
    terzaSezioneSottotitoloOpacita = map(scrollY, 1200, 1400, 0, 255);
    terzaSezioneSottotitoloOpacita = constrain(terzaSezioneSottotitoloOpacita, 0, 255);
  } else if (scrollY >= 1300) {
    terzaSezioneTitoloOpacita = 255;
    terzaSezioneCaratteriVisibili = terzaSezioneTestoCompleto.length;
    
    terzaSezioneSottotitoloOpacita = map(scrollY, 1200, 1400, 0, 255);
    terzaSezioneSottotitoloOpacita = constrain(terzaSezioneSottotitoloOpacita, 0, 255);
  } else {
    terzaSezioneTitoloOpacita = 0;
    terzaSezioneCaratteriVisibili = 0;
    terzaSezioneSottotitoloOpacita = 0;
  }
  
  // calcola fade out per i testi della terza sezione
  let terzaSezioneFadeOut = 255;
  if (scrollY > 1500) {
    terzaSezioneFadeOut = map(scrollY, 1500, 1600, 255, 0);
    terzaSezioneFadeOut = constrain(terzaSezioneFadeOut, 0, 255);
  }
  
  // disegna il titolo della terza sezione con animazione carattere per carattere (con fade out)
  if (terzaSezioneCaratteriVisibili > 0 && terzaSezioneTitoloOpacita > 0) {
    push();
    textFont(lcdFont);
    textAlign(CENTER, CENTER);
    let txtSize = width * 0.03;
    txtSize = constrain(txtSize, 16, 70);
    textSize(txtSize);
    fill(255, 122, 0, min(terzaSezioneTitoloOpacita, terzaSezioneFadeOut)); // arancione con fade out
    let testoMostrato = terzaSezioneTestoCompleto.substring(0, terzaSezioneCaratteriVisibili);
    text(testoMostrato, width / 2, height / 2 - 30);
    pop();
  }
  if (scrollY > 1500) {
    terzaSezioneFadeOut = map(scrollY, 1500, 1600, 255, 0);
    terzaSezioneFadeOut = constrain(terzaSezioneFadeOut, 0, 255);
  }
  
  // usa il fade out anche per il sottotitolo
  // disegna il sottotitolo della terza sezione (con fade out)
  if (terzaSezioneSottotitoloOpacita > 0) {
    push();
    textFont('Helvetica');
    textAlign(CENTER, CENTER);
    textSize(16);
    fill(255, 255, 255, min(terzaSezioneSottotitoloOpacita, terzaSezioneFadeOut)); // bianco con fade out
    text('Prova a scorrere...', width / 2, height / 2 + 30);
    pop();
  }
  
  // QUARTA SEZIONE: counter e griglia di quadratini
  // calcola quanti quadratini mostrare in base allo scroll
  let numeroQuadratiniVisibili = 0;
  if (scrollY > 1600 && scrollY < 2800) {
    // il counter sale gradualmente verso il totale incidenti
    let progressione = map(scrollY, 1600, 2800, 0, numeroTotaleIncidenti);
    counterAttuale = floor(progressione);
    // i quadratini salgono verso il loro totale
    let progressioneQuadratini = map(scrollY, 1600, 2800, 0, numeroTotaleQuadratini);
    numeroQuadratiniVisibili = floor(progressioneQuadratini);
  } else if (scrollY >= 2800) {
    numeroQuadratiniVisibili = numeroTotaleQuadratini;
    counterAttuale = numeroTotaleIncidenti;
  } else {
    numeroQuadratiniVisibili = 0;
    counterAttuale = 0;
  }
  
  // calcola la griglia di quadratini prima per sapere dove posizionare il counter
  let dimensioneQuadratino = width * 0.008; // responsive in base alla larghezza
  dimensioneQuadratino = constrain(dimensioneQuadratino, 8, 15); // tra 8 e 15 px
  let spaziatura = dimensioneQuadratino * 0.5; // spaziatura proporzionale
  let quadratiniPerRiga = floor(width * 0.4 / (dimensioneQuadratino + spaziatura)); // 40% della larghezza
  quadratiniPerRiga = constrain(quadratiniPerRiga, 30, 60); // tra 30 e 60 quadratini per riga
  let numeroRighe = ceil(numeroTotaleQuadratini / quadratiniPerRiga);
  
  // calcola posizione centrata della griglia
  let larghezzaGriglia = quadratiniPerRiga * (dimensioneQuadratino + spaziatura);
  let altezzaGriglia = numeroRighe * (dimensioneQuadratino + spaziatura);
  let startX = (width - larghezzaGriglia) / 2;
  let startY = (height - altezzaGriglia) / 2; // centrata verticalmente
  
  // calcola fade out per griglia e counter
  let grigliaFadeOut = 255;
  if (scrollY > 2900) {
    grigliaFadeOut = map(scrollY, 2900, 3000, 255, 0);
    grigliaFadeOut = constrain(grigliaFadeOut, 0, 255);
  }
  
  // disegna il counter poco sopra la griglia (con fade out)
  if (counterAttuale > 0) {
    push();
    textFont(lcdFont);
    textAlign(CENTER, BOTTOM);
    let txtSize = width * 0.04;
    txtSize = constrain(txtSize, 20, 80);
    textSize(txtSize);
    fill(255, 122, 0, grigliaFadeOut); // arancione con fade out
    // formatta il numero con il punto delle migliaia
    let numeroFormattato = counterAttuale.toLocaleString('it-IT');
    text(numeroFormattato, width / 2, startY - 20); // 20px sopra la griglia
    pop();
  }
  
  // disegna la griglia di quadratini (con fade out)
  if (numeroQuadratiniVisibili > 0) {
    
    // disegna i quadratini
    push();
    fill(255, 255, 255, grigliaFadeOut); // bianco con fade out
    noStroke();
    
    for (let i = 0; i < numeroQuadratiniVisibili; i++) {
      let riga = floor(i / quadratiniPerRiga);
      let colonna = i % quadratiniPerRiga;
      
      // riempi in ordine da sinistra a destra, riga per riga
      let x = startX + colonna * (dimensioneQuadratino + spaziatura);
      let y = startY + riga * (dimensioneQuadratino + spaziatura);
      
      rect(x, y, dimensioneQuadratino, dimensioneQuadratino);
    }
    pop();
  }
  
  // QUINTA SEZIONE: nuovo testo dopo la griglia
  let quintaSezioneOpacita = 0;
  if (scrollY > 3000 && scrollY < 3400) {
    quintaSezioneOpacita = map(scrollY, 3000, 3400, 0, 255);
    quintaSezioneOpacita = constrain(quintaSezioneOpacita, 0, 255);
    
    // animazione scrittura carattere per carattere
    if (frameCount % 2 === 0 && quintaSezioneCaratteriVisibili < quintaSezioneTestoCompleto.length) {
      quintaSezioneCaratteriVisibili++;
    }
    
    // animazione cubo durante la scrittura del testo (più smooth con range più ampio)
    cuboRotazione = map(scrollY, 3000, 3400, 0, 1);
    cuboRotazione = constrain(cuboRotazione, 0, 1);
  } else if (scrollY >= 3400) {
    quintaSezioneOpacita = 255;
    quintaSezioneCaratteriVisibili = quintaSezioneTestoCompleto.length;
    cuboRotazione = 1; // cubo completamente formato
  } else {
    quintaSezioneOpacita = 0;
    quintaSezioneCaratteriVisibili = 0;
    cuboRotazione = 0;
  }
  
  // disegna il cubo isometrico (appare durante il testo)
  if (cuboRotazione > 0) {
    push();
    translate(width / 2, height / 2 + 80); // centro schermo, sotto al testo
    
    let dimensioneCubo = 100;
    
    // FASE 1 (0-0.5): il quadrato ruota e diventa rombo
    let rotazioneFase = cuboRotazione <= 0.5 ? cuboRotazione * 2 : 1; // 0 a 1
    let iso = 0.5 * rotazioneFase; // cresce da 0 a 0.5 (da quadrato a rombo)
    
    // calcola i punti della faccia superiore
    let topA = { x: 0, y: -dimensioneCubo * iso };
    let topB = { x: dimensioneCubo, y: 0 };
    let topC = { x: 0, y: dimensioneCubo * iso };
    let topD = { x: -dimensioneCubo, y: 0 };
    
    // FASE 2 (0.5-1): appaiono le facce laterali posteriori crescendo da sinistra
    if (cuboRotazione > 0.5) {
      let altezzaFaccia = dimensioneCubo * 1.2;
      let progressioneFacce = map(cuboRotazione, 0.5, 1, 0, 1); // 0 a 1
      
      // disegna faccia posteriore sinistra (gialla) - cresce da sinistra
      if (progressioneFacce > 0) {
        fill(255, 215, 0); // giallo
        // calcola quanto della faccia è visibile
        let puntoCresc = {
          x: topD.x + (topC.x - topD.x) * progressioneFacce,
          y: topD.y + (topC.y - topD.y) * progressioneFacce
        };
        quad(
          topD.x, topD.y,
          puntoCresc.x, puntoCresc.y,
          puntoCresc.x, puntoCresc.y + altezzaFaccia,
          topD.x, topD.y + altezzaFaccia
        );
      }
      
      // disegna faccia posteriore destra (rossa/gialla) - cresce da DESTRA verso sinistra
      if (progressioneFacce > 0) {
        // calcola punto intermedio tra C e B (90% per la divisione rosso/giallo)
        let puntoRossoGiallo = {
          x: topB.x - (topB.x - topC.x) * 0.1,
          y: topB.y - (topB.y - topC.y) * 0.1
        };
        
        // parte rossa (10%) - appare per prima da destra, cresce fino al punto intermedio
        if (progressioneFacce <= 0.9) {
          let progressioneRosso = progressioneFacce / 0.9;
          let puntoCrescRosso = {
            x: topB.x - (topB.x - puntoRossoGiallo.x) * progressioneRosso,
            y: topB.y - (topB.y - puntoRossoGiallo.y) * progressioneRosso
          };
          fill(255, 0, 0); // rosso
          quad(
            puntoCrescRosso.x, puntoCrescRosso.y,
            topB.x, topB.y,
            topB.x, topB.y + altezzaFaccia,
            puntoCrescRosso.x, puntoCrescRosso.y + altezzaFaccia
          );
        }
        // quando il rosso è completo, cresce anche la parte gialla
        else {
          // disegna tutta la parte rossa
          fill(255, 0, 0);
          quad(
            puntoRossoGiallo.x, puntoRossoGiallo.y,
            topB.x, topB.y,
            topB.x, topB.y + altezzaFaccia,
            puntoRossoGiallo.x, puntoRossoGiallo.y + altezzaFaccia
          );
          
          // poi la parte gialla che cresce
          let progressioneGiallo = (progressioneFacce - 0.9) / 0.1;
          let puntoCrescGiallo = {
            x: puntoRossoGiallo.x - (puntoRossoGiallo.x - topC.x) * progressioneGiallo,
            y: puntoRossoGiallo.y - (puntoRossoGiallo.y - topC.y) * progressioneGiallo
          };
          fill(255, 215, 0); // giallo
          quad(
            puntoCrescGiallo.x, puntoCrescGiallo.y,
            puntoRossoGiallo.x, puntoRossoGiallo.y,
            puntoRossoGiallo.x, puntoRossoGiallo.y + altezzaFaccia,
            puntoCrescGiallo.x, puntoCrescGiallo.y + altezzaFaccia
          );
        }
      }
    }
    
    // disegna faccia superiore (da quadrato a rombo bianco) - sempre sopra
    fill(255, 255, 255, quintaSezioneOpacita); // bianco
    quad(topA.x, topA.y, topB.x, topB.y, topC.x, topC.y, topD.x, topD.y);
    
    pop();
  }
  
  // disegna il testo della quinta sezione (sopra al cubo)
  if (quintaSezioneCaratteriVisibili > 0 && quintaSezioneOpacita > 0) {
    push();
    textFont(lcdFont);
    textAlign(CENTER, CENTER);
    let txtSize = width * 0.03;
    txtSize = constrain(txtSize, 16, 70);
    textSize(txtSize);
    textLeading(txtSize * 1.4);
    fill(255, 122, 0, quintaSezioneOpacita); // arancione
    let testoMostrato = quintaSezioneTestoCompleto.substring(0, quintaSezioneCaratteriVisibili);
    text(testoMostrato, width / 2, height / 2 - 50); // più in alto per lasciare spazio al cubo
    pop();
  }
  
  // DEBUG: mostra scrollY in basso a destra
  push();
  textFont('Courier');
  textAlign(RIGHT, BOTTOM);
  textSize(14);
  fill(255, 122, 0, 150); // arancione semi-trasparente
  text('scrollY: ' + floor(scrollY), width - 10, height - 10);
  pop();
}

function mouseClicked() {
  // posizione delle frecce
  let frecciaY = height - 45;
  let distanza = dist(mouseX, mouseY, width / 2, frecciaY);
  
  // se clicchi sulla freccia quando è visibile
  if (distanza < 20) {
    // prima freccia (intro) - visibile quando sottotitolo è visibile
    if (sottotitoloOpacita > 100 && quadratoFrecciaOpacita < 50) {
      scrollTarget = 800; // scroll verso la fine dell'animazione quadrato
    }
    // seconda freccia (quadrato) - visibile quando testo quadrato è completo
    else if (quadratoFrecciaOpacita > 100) {
      scrollTarget = 1400; // scroll verso la terza sezione (MA SAI QUANTI...)
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  document.body.style.height = (windowHeight * 3) + 'px';
}
