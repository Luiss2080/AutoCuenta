import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { Text } from '../../src/components/Texto';
import { EntregasLiquidacion, ResumenLiquidacion, datosComprobante, nombreTurnoLiq } from '../../src/components/liquidacion/Detalle';
import { Aparece, Aviso, BotonDegradado, Cargando, ContadorMonto, EncabezadoApp, Hoja, Insignia, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { anularLiquidacion, obtenerLiquidacion, type EntregaLiq, type Liquidacion } from '../../src/db/liquidaciones';
import { compartirPdf } from '../../src/lib/archivos';
import { htmlLiquidacion, type DatosComprobante } from '../../src/lib/documentos';
import { fechaCorta } from '../../src/lib/fechas';
import { mensajeLiquidacion } from '../../src/lib/liquidacion';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';
import { mandarWhatsApp } from '../../src/ui/whatsapp';

type Datos = { l: Liquidacion; comprobante: DatosComprobante; entregas: EntregaLiq[] };

/** Comprobante de una liquidación cerrada: resumen, entregas, PDF, WhatsApp y anulación (solo el dueño). */
export default function VerLiquidacion() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario, puede } = useSesion();
  const { confirmar, avisar, toast } = useDialogos();
  const [datos, setDatos] = useState<Datos | null | undefined>(undefined);
  const [trabajando, setTrabajando] = useState(false);

  const cargar = useCallback(async () => {
    const l = await obtenerLiquidacion(db, Number(id));
    // El chofer solo ve sus propias liquidaciones.
    if (!l || (!puede('ver_flota') && l.conductor_id !== usuario?.conductor_id)) return setDatos(null);
    const { datos: comprobante, entregas } = await datosComprobante(db, l);
    setDatos({ l, comprobante, entregas });
  }, [db, id, puede, usuario?.conductor_id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  if (!datos)
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Liquidación" onAtras={volver} />}>
        {datos === undefined ? <Cargando filas={3} /> : <Aviso titulo="No existe" mensaje="Esta liquidación ya no está disponible." imagen={imagenes.vacios.liquidaciones} />}
      </Pantalla>
    );

  const { l, comprobante } = datos;

  async function pdf() {
    setTrabajando(true);
    try {
      await compartirPdf(htmlLiquidacion(comprobante, new Date().toLocaleString('es-BO')), `Liquidación ${l.chofer}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo generar el PDF', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setTrabajando(false);
    }
  }

  async function whatsapp() {
    const motivo = await mandarWhatsApp({ nombre: l.chofer, telefono: l.telefono }, mensajeLiquidacion({ flota: comprobante.flota, chofer: l.chofer.split(' ')[0], desde: l.desde, hasta: l.hasta, calculo: comprobante.calculo }));
    if (motivo) void avisar({ titulo: 'No se puede mandar', mensaje: motivo, tipo: 'aviso' });
  }

  async function anular() {
    const ok = await confirmar({
      titulo: '¿Anular esta liquidación?',
      mensaje: 'Queda en el historial como anulada y sus entregas, gastos y adelantos vuelven a quedar sin liquidar para corregirlos. No se puede deshacer.',
      icono: 'close-circle-outline',
      textoAceptar: 'Anular',
      peligro: true,
    });
    if (!ok) return;
    await anularLiquidacion(db, l.id);
    toast({ texto: 'Liquidación anulada', icono: 'close-circle' });
    void cargar();
  }

  const c = comprobante.calculo;
  return (
    <Pantalla encabezado={<EncabezadoApp titulo={`Liquidación N.° ${l.id}`} subtitulo={`${l.chofer} · ${nombreTurnoLiq(l.turno)}`} onAtras={volver} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-s">
          <View className="flex-row items-center justify-between gap-m">
            <Text className="text-[14px] text-gris">{l.desde === l.hasta ? `Día ${fechaCorta(l.desde)}` : `Del ${fechaCorta(l.desde)} al ${fechaCorta(l.hasta)}`}</Text>
            <Insignia texto={l.anulada ? 'Anulada' : 'Cerrada'} tono={l.anulada ? 'peligro' : 'exito'} icono={l.anulada ? 'close-circle' : 'lock-closed'} />
          </View>
          <Text className="text-[14px] text-gris">{c.saldoFinal > 0 ? 'Saldo final: debe' : c.saldoFinal < 0 ? 'Saldo final: a favor' : 'Saldo final'}</Text>
          <ContadorMonto valor={Math.abs(c.saldoFinal)} className={`font-extra text-[38px] tracking-[-1px] text-tinta ${l.anulada ? 'line-through' : ''}`} adjustsFontSizeToFit numberOfLines={1} />
        </Hoja>
      </Aparece>
      <Aparece indice={1} className="gap-m">
        <BotonDegradado texto="Compartir comprobante PDF" icono="document-attach-outline" onPress={pdf} cargando={trabajando} />
        {puede('ver_flota') ? <BotonDegradado variante="contorno" texto="Mandar por WhatsApp" icono="logo-whatsapp" onPress={() => void whatsapp()} /> : null}
      </Aparece>
      <Aparece indice={2} className="gap-m">
        <TituloSeccion titulo="Resumen" />
        <ResumenLiquidacion calculo={c} />
      </Aparece>
      {datos.entregas.length ? (
        <Aparece indice={3} className="gap-m">
          <TituloSeccion titulo="Entregas" subtitulo={`${datos.entregas.length} registros`} />
          <EntregasLiquidacion entregas={datos.entregas} />
        </Aparece>
      ) : null}
      {puede('anular_liquidacion') && !l.anulada ? <BotonDegradado variante="peligro" texto="Anular liquidación" icono="close-circle-outline" onPress={anular} /> : null}
    </Pantalla>
  );
}
