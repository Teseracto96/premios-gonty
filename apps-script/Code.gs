/**
 * Premios GONTY · Receptor de votos
 * Proyecto de Apps Script independiente que escribe en el Sheet SHEET_ID.
 * Guarda una fila por votante en la hoja "Votos" y mantiene el conteo en "Resultados".
 */
const SHEET_ID = '1O131cDc6rBK2BftiNtp6_4sSEdKHY8zkJhvUKyjPGzQ'; // Google Sheet "GONTY Votos 2026"
const libro_ = () => SpreadsheetApp.openById(SHEET_ID);

const CATEGORIAS = [
  ['juego_del_anio',     'Juego del año'],
  ['juego_de_chill',     'Juego de chill'],
  ['juego_singleplayer', 'Juego singleplayer'],
  ['juego_competitivo',  'Juego competitivo'],
  ['miembro_del_anio',   'Miembro del año'],
  ['momento_gamer',      'Momento gamer del año'],
  ['momento_comunidad',  'Momento de la comunidad'],
];

function hoja_() {
  const ss = libro_();
  let sh = ss.getSheetByName('Votos');
  if (!sh) {
    sh = ss.insertSheet('Votos');
    sh.appendRow(['Fecha', 'Votante', 'Votante (normalizado)', ...CATEGORIAS.map(c => c[1]), 'Navegador']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function normaliza_(s) {
  return String(s || '').trim().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const votante = String(data.votante || '').trim().slice(0, 40);
    const key = normaliza_(votante);
    if (key.length < 2) return json_({ ok: false, error: 'nombre' });

    const sh = hoja_();
    const last = sh.getLastRow();
    if (last > 1) {
      const ya = sh.getRange(2, 3, last - 1, 1).getValues().some(r => r[0] === key);
      if (ya) return json_({ ok: false, error: 'duplicado' });
    }

    const votos = CATEGORIAS.map(([id]) => String((data.votos || {})[id] || '').slice(0, 120));
    if (votos.some(v => !v)) return json_({ ok: false, error: 'incompleto' });

    sh.appendRow([new Date(), votante, key, ...votos, String(data.agente || '')]);
    actualizaResultados_();
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Útil para probar que la URL responde (ábrela en el navegador).
function doGet() {
  return json_({ ok: true, mensaje: 'Receptor GONTY activo' });
}

// Conteo por categoría en la hoja "Resultados" (ordenado de más a menos votos).
function actualizaResultados_() {
  const ss = libro_();
  const sh = hoja_();
  const last = sh.getLastRow();
  let res = ss.getSheetByName('Resultados') || ss.insertSheet('Resultados');
  res.clear();
  if (last < 2) return;
  const rows = sh.getRange(2, 4, last - 1, CATEGORIAS.length).getValues();
  const total = rows.length;
  const out = [['Categoría', 'Nominado', 'Votos', '% de los votos']];
  CATEGORIAS.forEach(([, nombre], i) => {
    const cuenta = {};
    rows.forEach(r => { const v = r[i]; if (v) cuenta[v] = (cuenta[v] || 0) + 1; });
    Object.entries(cuenta).sort((a, b) => b[1] - a[1])
      .forEach(([nom, n]) => out.push([nombre, nom, n, Math.round(n * 100 / total) + ' %']));
    out.push(['', '', '', '']);
  });
  res.getRange(1, 1, out.length, 4).setValues(out);
  res.getRange(1, 1, 1, 4).setFontWeight('bold');
}
