import { Timestamp, GeoPoint, DocumentReference } from 'firebase-admin/firestore';

function codificarCopiaFirestore(value, depth = 0) {
  if (depth > 40) throw new Error('Profundidad de copia no admitida.');
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') {
    if (Number.isNaN(value)) return {t:'numero',v:'NaN'};
    if (!Number.isFinite(value)) return {t:'numero',v:value > 0 ? 'Infinity' : '-Infinity'};
    if (Object.is(value,-0)) return {t:'numero',v:'-0'};
    if (Number.isInteger(value) && !Number.isSafeInteger(value)) throw new Error('Entero fuera de precisión segura.');
    return value;
  }
  if (value instanceof Timestamp) return {t:'timestamp',s:value.seconds,n:value.nanoseconds};
  if (value instanceof GeoPoint) return {t:'geo',lat:value.latitude,lng:value.longitude};
  if (Buffer.isBuffer(value) || value instanceof Uint8Array) return {t:'bytes',v:Buffer.from(value).toString('base64')};
  if (value instanceof DocumentReference) throw new Error('Referencia documental no admitida en copia deportiva.');
  if (Array.isArray(value)) return {t:'array',v:value.map(x=>codificarCopiaFirestore(x,depth+1))};
  if (value && (Object.getPrototypeOf(value)===Object.prototype || Object.getPrototypeOf(value)===null)) return {t:'mapa',v:Object.entries(value).map(([k,v])=>[k,codificarCopiaFirestore(v,depth+1)])};
  throw new Error('Tipo de dato no admitido en copia deportiva.');
}

function decodificarCopiaFirestore(value, depth = 0) {
  const invalid = () => { throw new Error('Dato tipado de copia no válido.'); };
  if (depth > 40) return invalid();
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) && (!Number.isInteger(value) || Number.isSafeInteger(value)) ? value : invalid();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return invalid();
  switch(value.t) {
    case 'numero': {
      const numbers = new Map([['NaN',NaN],['Infinity',Infinity],['-Infinity',-Infinity],['-0',-0]]);
      return numbers.has(value.v) ? numbers.get(value.v) : invalid();
    }
    case 'timestamp':
      if (!Number.isSafeInteger(value.s) || !Number.isInteger(value.n) || value.n < 0 || value.n >= 1000000000) return invalid();
      return new Timestamp(value.s,value.n);
    case 'geo':
      if (!Number.isFinite(value.lat) || !Number.isFinite(value.lng)) return invalid();
      return new GeoPoint(value.lat,value.lng);
    case 'bytes': {
      if (typeof value.v !== 'string') return invalid();
      const bytes = Buffer.from(value.v,'base64');
      return bytes.toString('base64') === value.v ? bytes : invalid();
    }
    case 'array':
      return Array.isArray(value.v) ? value.v.map(x=>decodificarCopiaFirestore(x,depth+1)) : invalid();
    case 'mapa': {
      if (!Array.isArray(value.v)) return invalid();
      const entries = [], keys = new Set();
      for (const pair of value.v) {
        if (!Array.isArray(pair) || pair.length !== 2 || typeof pair[0] !== 'string' || keys.has(pair[0]) || Buffer.from(pair[0],'utf8').toString('utf8') !== pair[0]) return invalid();
        keys.add(pair[0]);
        entries.push([pair[0],decodificarCopiaFirestore(pair[1],depth+1)]);
      }
      return Object.fromEntries(entries);
    }
    default: return invalid();
  }
}

function decodificarDocumentoCopia(value) {
  if (!value || value.t !== 'mapa') throw new Error('El documento debe contener un mapa de campos.');
  return decodificarCopiaFirestore(value);
}

function identificadoresCopiaValidos(documentos) {
  if (!Array.isArray(documentos)) return false;
  const ids = new Set();
  for (const d of documentos) {
    if (typeof d?.id !== 'string' || !d.id || d.id.includes('/') || d.id === '.' || d.id === '..' || /^__[\s\S]*__$/.test(d.id) || Buffer.from(d.id,'utf8').toString('utf8') !== d.id || Buffer.byteLength(d.id, 'utf8') > 1500 || ids.has(d.id) || !d.datos || typeof d.datos !== 'object' || Array.isArray(d.datos)) return false;
    ids.add(d.id);
  }
  return true;
}

export { codificarCopiaFirestore, decodificarCopiaFirestore, decodificarDocumentoCopia, identificadoresCopiaValidos };
