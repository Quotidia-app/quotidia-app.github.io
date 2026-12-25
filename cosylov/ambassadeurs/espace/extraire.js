// Sur le téléphone de l'ambassadeur : 10 images réduites + le son (8 kHz, mono). La vidéo elle-même n'est jamais envoyée.
const enBase64 = (buf) => { const o = new Uint8Array(buf); let s = ''; for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode.apply(null, o.subarray(i, i + 32768)); return btoa(s); };
function wav(ech, hz) {
  const b = new ArrayBuffer(44 + ech.length * 2), v = new DataView(b), t = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  t(0, 'RIFF'); v.setUint32(4, 36 + ech.length * 2, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, ech.length * 2, true);
  for (let i = 0; i < ech.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, ech[i])) * 32767, true);
  return b;
}
async function extraire(fichier, avance) {
  const url = URL.createObjectURL(fichier), v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  const attendre = (ev) => new Promise((ok, non) => { const m = setTimeout(() => non({ code: 'illisible' }), 20000); v.addEventListener(ev, () => { clearTimeout(m); ok(); }, { once: true }); v.addEventListener('error', () => { clearTimeout(m); non({ code: 'illisible' }); }, { once: true }); });
  try {
    const pret = attendre('loadeddata'); v.src = url; v.load(); await pret;
    const duree = v.duration;
    if (!isFinite(duree) || !v.videoWidth) throw { code: 'illisible' };
    if (duree > 121) throw { code: 'trop_long' };
    const e = Math.min(1, 480 / Math.min(v.videoWidth, v.videoHeight)), c = document.createElement('canvas');
    c.width = Math.round(v.videoWidth * e); c.height = Math.round(v.videoHeight * e);
    const images = [], N = 10;
    for (let i = 0; i < N; i++) {
      const p = attendre('seeked'); v.currentTime = Math.max(0.01, duree * (i + 0.4) / N); await p;
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      images.push(c.toDataURL('image/jpeg', 0.6).split(',')[1]); avance(Math.round((i + 1) * 80 / N));
    }
    let son = '';
    try {
      const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext, HZ = 8000;
      const brut = await new Ctx(1, 1, 44100).decodeAudioData(await fichier.arrayBuffer());
      const o = new Ctx(1, Math.ceil(Math.min(brut.duration, 121) * HZ), HZ), s = o.createBufferSource(); s.buffer = brut; s.connect(o.destination); s.start();
      son = enBase64(wav((await o.startRendering()).getChannelData(0), HZ));
    } catch {} // pas de piste son, ou illisible : une personne vérifiera
    avance(100);
    return { images, son, duree: Math.round(duree * 10) / 10 };
  } finally { URL.revokeObjectURL(url); }
}
