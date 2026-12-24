/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: 'car-sport' | 'cash' | 'receipt' | 'document-text' | 'cloud-download' | 'people'; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'flota',
    titulo: 'Vehículos y choferes',
    icono: 'car-sport',
    preguntas: [
      { pregunta: '¿Cómo asigno un chofer a un vehículo?', respuesta: 'Abre la ficha del vehículo y toca «Asignar chofer». Elige el chofer, el turno (día, noche o completo) y lo que entrega por día. La asignación anterior queda en el historial.' },
      { pregunta: '¿Puede un vehículo tener dos choferes?', respuesta: 'No en el mismo turno: un vehículo no tiene dos choferes a la vez. Sí puede tener un chofer de día y otro de noche. El turno completo ocupa todo el día.' },
      { pregunta: '¿Para qué sirven los vencimientos?', respuesta: 'Si anotas cuándo vence el seguro y la revisión técnica, la app te avisa 30 días antes en Avisos.' },
    ],
  },
  {
    clave: 'entregas',
    titulo: 'Entrega diaria',
    icono: 'cash',
    preguntas: [
      { pregunta: '¿Cómo registro lo que entregó el chofer?', respuesta: 'Toca el botón central «Entrega» de la barra. Verás cada asignación del día con lo pactado; toca una, escribe cuánto entregó y verás la diferencia al momento.' },
      { pregunta: '¿Qué pasa si no trabajó un día?', respuesta: 'Marca «Día libre». Un día libre no genera faltante ni deuda.' },
      { pregunta: '¿Y si trabaja a porcentaje?', respuesta: 'En la asignación elige «Porcentaje». Al registrar la entrega escribes lo producido del día y la app calcula lo que te toca a ti.' },
    ],
  },
  {
    clave: 'gastos',
    titulo: 'Gastos',
    icono: 'receipt',
    preguntas: [
      { pregunta: '¿Quién asume un gasto?', respuesta: 'Al registrarlo eliges «Dueño» (se resta de tu ganancia) o «Chofer» (se suma a lo que debe el chofer).' },
      { pregunta: '¿Cómo evito cargar dos veces el mismo gasto?', respuesta: 'Escribe el número de comprobante: la app no deja repetirlo en el mismo vehículo, y te avisa si cargas otro gasto igual el mismo día. Un gasto ya liquidado no se vuelve a descontar.' },
    ],
  },
  {
    clave: 'liquidar',
    titulo: 'Deudas y liquidación',
    icono: 'document-text',
    preguntas: [
      { pregunta: '¿Cómo se calcula la deuda del chofer?', respuesta: 'Suma los faltantes de sus entregas, los gastos a su cargo, los adelantos y otras deudas, y resta los sobrantes y los pagos. Si queda negativo, tiene saldo a favor.' },
      { pregunta: '¿Puede pagar más de lo que debe?', respuesta: 'No. Un pago no supera la deuda: la app te dice el máximo.' },
      { pregunta: '¿Cómo cierro la liquidación?', respuesta: 'En «Liquidar» eliges el chofer y el período (hoy, la semana o tus fechas), revisas la vista previa y tocas «Cerrar liquidación». Sale un PDF con entregas, descuentos y saldo, y puedes mandarlo por WhatsApp.' },
      { pregunta: '¿Puedo liquidar dos veces los mismos días?', respuesta: 'No: un período ya liquidado no se vuelve a sumar. Si te equivocaste, el dueño puede anular la liquidación y hacerla de nuevo.' },
    ],
  },
  {
    clave: 'datos',
    titulo: 'Tus datos',
    icono: 'cloud-download',
    preguntas: [
      { pregunta: '¿Necesito internet?', respuesta: 'No. Todo se guarda en este teléfono. Solo necesitas internet para mandar mensajes por WhatsApp o compartir archivos.' },
      { pregunta: '¿Cómo no pierdo los datos si cambio de teléfono?', respuesta: 'En Cuenta, «Respaldo de datos», guarda un archivo cada semana y mándalo a tu correo o a la nube. En el teléfono nuevo lo restauras desde la misma pantalla.' },
    ],
  },
  {
    clave: 'equipo',
    titulo: 'Encargados y choferes',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Qué puede hacer un encargado?', respuesta: 'Registra entregas, gastos, adelantos y pagos, y liquida. No borra, no ve la ganancia ni administra usuarios: eso queda para el dueño.' },
      { pregunta: '¿Qué ve un chofer?', respuesta: 'Solo su propia cuenta: lo que debe o tiene a favor, sus entregas, los gastos a su cargo y sus liquidaciones. No puede cambiar nada.' },
      { pregunta: 'Olvidé mi contraseña', respuesta: 'Pídele al dueño que te ponga una nueva desde «Usuarios». Si eres el dueño y no la recuerdas, solo se recuperan los datos con un respaldo.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
