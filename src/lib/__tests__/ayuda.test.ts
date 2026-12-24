import { AYUDA, buscarAyuda } from '../ayuda';

describe('ayuda', () => {
  it('sin texto devuelve todos los temas', () => {
    expect(buscarAyuda('')).toHaveLength(AYUDA.length);
  });
  it('busca sin importar tildes ni mayúsculas', () => {
    const r = buscarAyuda('LIQUIDACION');
    expect(r.length).toBeGreaterThan(0);
    expect(r.flatMap((t) => t.preguntas).every((p) => /liquidaci[óo]n/i.test(p.pregunta + p.respuesta))).toBe(true);
  });
  it('sin coincidencias no devuelve temas vacíos', () => {
    expect(buscarAyuda('zzzz')).toEqual([]);
  });
});
