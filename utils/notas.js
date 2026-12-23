// Lógica de negocio: funciones puras, sin dependencias de React Native

export const CRITERIOS = [
  { id: 'parcial', nombre: 'Examen parcial', peso: 30 },
  { id: 'trabajos', nombre: 'Trabajos', peso: 20 },
  { id: 'practicas', nombre: 'Prácticas', peso: 20 },
  { id: 'final', nombre: 'Examen final', peso: 30 },
];

export const NOTA_MINIMA = 11; // ajustar según el reglamento del curso

export function calcularPromedio(notas) {
  let suma = 0;
  for (const c of CRITERIOS) {
    const nota = parseFloat(String(notas[c.id]).replace(',', '.'));
    if (isNaN(nota) || nota < 0 || nota > 20) {
      return {
        ok: false,
        error: `Revisa «${c.nombre}»: ingresa una nota entre 0 y 20.`,
      };
    }
    suma += nota * c.peso;
  }
  return { ok: true, promedio: suma / 100 };
}

// Aporte de cada criterio al promedio final (para mostrar desglose)
export function desgloseAportes(notas) {
  return CRITERIOS.map((c) => {
    const nota = parseFloat(String(notas[c.id]).replace(',', '.'));
    return {
      id: c.id,
      nombre: c.nombre,
      peso: c.peso,
      nota,
      aporte: (nota * c.peso) / 100,
    };
  });
}