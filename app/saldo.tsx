import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Selector } from '../src/components/flota/Selector';
import { Aparece, Avatar, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { listarChoferes, type ChoferResumen } from '../src/db/choferes';
import { registrarSaldo } from '../src/db/gastos';
import { TIPOS_SALDO, textoSaldo, validarPago, type TipoSaldo } from '../src/lib/cuenta';
import { formatearMonto, hoyISO, montoParaCampo } from '../src/lib/format';
import { validarMonto } from '../src/lib/validacion';
import { espacios } from '../src/ui/tokens';

/** Adelanto, otra deuda o pago del chofer (HU-04, RP-04): el pago no puede pasar la deuda. */
export default function RegistrarSaldo() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, toast } = useDialogos();
  const params = useLocalSearchParams<{ chofer?: string; tipo?: string }>();
  const hoy = hoyISO();
  const [choferes, setChoferes] = useState<ChoferResumen[] | null>(null);
  const [choferId, setChoferId] = useState<number | null>(params.chofer ? Number(params.chofer) : null);
  const [tipo, setTipo] = useState<TipoSaldo>(params.tipo === 'pago' ? 'pago' : params.tipo === 'deuda' ? 'deuda' : 'adelanto');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState<string | null>(hoy);
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void listarChoferes(db, hoy).then(setChoferes);
  }, [db, hoy]);

  const chofer = choferes?.find((c) => c.id === choferId) ?? null;
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/deudas-y-adelantos'));
  const info = TIPOS_SALDO.find((t) => t.valor === tipo)!;

  async function guardar() {
    const e: Record<string, string | undefined> = {};
    if (!choferId) e.chofer = 'Elige el chofer';
    const r = validarMonto(monto, { maximo: 100000 });
    if ('error' in r) e.monto = r.error;
    else if (tipo === 'pago' && chofer) {
      const motivo = validarPago(r.valor, chofer.saldo);
      if (motivo) e.monto = motivo;
    }
    if (nota.length > 200) e.nota = 'Usa como máximo 200 caracteres';
    setErrores(e);
    if (Object.values(e).some(Boolean) || 'error' in r) return;
    setGuardando(true);
    try {
      await registrarSaldo(db, { conductor_id: choferId!, tipo, monto: r.valor, fecha: fecha ?? hoy, nota: nota || null, usuario: usuario?.nombre ?? '' }, hoy);
      toast({ texto: `${info.texto} de ${formatearMonto(r.valor)} guardado`, icono: 'checkmark-circle' });
      volver();
    } catch (err) {
      void avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo="Adelanto o pago" subtitulo="Movimientos de la cuenta del chofer" onAtras={volver} />}>
        {!choferes ? (
          <Cargando filas={2} />
        ) : (
          <Aparece>
            <Hoja relleno={espacios.xl} className="gap-l">
              <TituloSeccion titulo="Qué registras" subtitulo={info.ayuda} />
              <Chips opciones={TIPOS_SALDO.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))} valor={tipo} onCambiar={setTipo} etiqueta="Tipo" />
              <Selector
                etiqueta="Chofer"
                icono="person"
                vacio="Elegir chofer"
                items={choferes.filter((c) => c.activo || c.id === choferId).map((c) => ({ id: c.id, texto: c.nombre, detalle: `${textoSaldo(c.saldo).texto}${c.saldo ? ` ${formatearMonto(Math.abs(c.saldo))}` : ''}`, inicio: <Avatar nombre={c.nombre} /> }))}
                valor={choferId}
                onCambiar={setChoferId}
                error={errores.chofer}
              />
              {chofer ? (
                <Text className="text-[13.5px] text-gris">
                  {chofer.saldo > 0 ? `Debe ${formatearMonto(chofer.saldo)}.` : chofer.saldo < 0 ? `Tiene ${formatearMonto(-chofer.saldo)} a favor.` : 'Está al día.'}
                  {tipo === 'pago' && chofer.saldo > 0 ? ' Ese es el máximo que puede pagar.' : ''}
                </Text>
              ) : null}
              <Campo etiqueta="Monto" icono="cash" placeholder="Ej.: 100" value={monto} onChangeText={setMonto} error={errores.monto} keyboardType="decimal-pad" sufijo="Bs" />
              {tipo === 'pago' && chofer && chofer.saldo > 0 ? <BotonDegradado variante="contorno" texto={`Paga todo (${formatearMonto(chofer.saldo)})`} icono="checkmark-done-outline" onPress={() => setMonto(montoParaCampo(chofer.saldo))} /> : null}
              <SelectorFecha etiqueta="Fecha" valor={fecha} onCambiar={setFecha} maximo={hoy} minimo="2000-01-01" />
              <Campo etiqueta="Nota (opcional)" icono="create" placeholder={tipo === 'deuda' ? 'Ej.: choque del retrovisor' : 'Ej.: para la cuota del colegio'} value={nota} onChangeText={setNota} error={errores.nota} multiline />
              <BotonDegradado texto={`Guardar ${info.texto.toLowerCase()}`} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
            </Hoja>
          </Aparece>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
