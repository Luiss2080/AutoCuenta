import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Estadistica } from '../src/components/inicio/Piezas';
import { Aparece, Aviso, BarraRanking, BotonDegradado, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { leerAjuste } from '../src/db/ajustes';
import { gananciaDelMes } from '../src/db/reportes';
import { compartirPdf, compartirTexto } from '../src/lib/archivos';
import { csvGanancia, htmlGanancia } from '../src/lib/documentos';
import { inicioMes, nombreMes, sumarMeses } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { margen, totalesRanking, type FilaGanancia } from '../src/lib/ganancia';
import { NOMBRE, colores } from '../src/theme';
import { imagenTipo, imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

/** Ganancia por vehículo (HU-06): ranking del mes con entregas menos gastos del dueño, en PDF o CSV. */
export default function GananciaVehiculo() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { ocultarMontos } = usePreferencias();
  const { avisar } = useDialogos();
  const actual = inicioMes(hoyISO());
  const [mes, setMes] = useState(actual);
  const [filas, setFilas] = useState<FilaGanancia[] | null>(null);
  const [trabajando, setTrabajando] = useState<'pdf' | 'csv' | null>(null);
  const m = (n: number) => (ocultarMontos ? '•••' : formatearMonto(n));

  const cargar = useCallback(async () => {
    setFilas(null);
    setFilas(await gananciaDelMes(db, mes));
  }, [db, mes]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function exportar(tipo: 'pdf' | 'csv') {
    if (!filas) return;
    setTrabajando(tipo);
    try {
      const flota = (await leerAjuste(db, 'flota_nombre')) ?? NOMBRE;
      if (tipo === 'pdf') await compartirPdf(htmlGanancia(flota, mes, filas, new Date().toLocaleString('es-BO')), `Ganancia ${nombreMes(mes)}`);
      else await compartirTexto(`ganancia-${mes.slice(0, 7)}.csv`, csvGanancia(filas), 'text/csv');
    } catch (e) {
      void avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  const t = filas ? totalesRanking(filas) : null;
  const maximo = Math.max(1, ...(filas ?? []).map((f) => Math.abs(f.ganancia)));
  const conMovimientos = filas?.some((f) => f.entregas || f.gastosDueno);

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Ganancia por vehículo" subtitulo="Entregas menos gastos del dueño" onAtras={router.canGoBack() ? () => router.back() : undefined} />}>
      <Aparece>
        <Hoja relleno={espacios.l} curva className="gap-m">
          <View className="flex-row items-center justify-between">
            <Pulsa onPress={() => setMes(sumarMeses(mes, -1))} accessibilityLabel="Mes anterior" className="h-11 w-11 items-center justify-center rounded-pildora bg-marca-suave">
              <Ionicons name="chevron-back" size={22} color={pal.acento} />
            </Pulsa>
            <Text className="font-extra text-[18px] text-tinta" accessibilityRole="header">
              {nombreMes(mes).charAt(0).toUpperCase() + nombreMes(mes).slice(1)}
            </Text>
            <Pulsa onPress={() => setMes(sumarMeses(mes, 1))} disabled={mes >= actual} accessibilityLabel="Mes siguiente" className={`h-11 w-11 items-center justify-center rounded-pildora bg-marca-suave ${mes >= actual ? 'opacity-40' : ''}`}>
              <Ionicons name="chevron-forward" size={22} color={pal.acento} />
            </Pulsa>
          </View>
          {t ? (
            <>
              <View className="flex-row gap-m">
                <Estadistica icono="cash" valor={m(t.entregas)} etiqueta="entregado" />
                <Estadistica icono="receipt" valor={m(t.gastosDueno)} etiqueta="gastos del dueño" oscuro />
              </View>
              <View className="h-px bg-linea" />
              <Estadistica icono="trophy" valor={m(t.ganancia)} etiqueta="ganancia del mes" />
            </>
          ) : null}
        </Hoja>
      </Aparece>

      {!filas ? (
        <Cargando />
      ) : filas.length === 0 ? (
        <Aviso titulo="Sin vehículos" mensaje="Carga tus vehículos para ver cuánto deja cada uno." imagen={imagenes.vacios.vehiculos} accion="Agregar vehículo" iconoAccion="add-circle" onAccion={() => router.push('/nuevo')} />
      ) : (
        <>
          {!conMovimientos ? <Aviso titulo="Sin movimientos este mes" mensaje="Los vehículos sin entregas ni gastos aparecen con Bs 0." imagen={imagenes.vacios.reporte} /> : null}
          <Aparece indice={1} className="gap-m">
            <TituloSeccion titulo="Ranking del mes" subtitulo="Del que más deja al que menos" />
            <Hoja relleno={espacios.m}>
              {filas.map((f, i) => {
                const mg = margen(f);
                return (
                  <View key={f.id}>
                    {i > 0 ? <Separador /> : null}
                    <Pulsa onPress={() => router.push(`/detalle/${f.id}`)} accessibilityLabel={`Puesto ${f.puesto}, ${f.placa}, ganancia ${formatearMonto(f.ganancia)}`} className="gap-s py-m">
                      <View className="flex-row items-center gap-m">
                        <Text className="w-6 text-center font-extra text-[16px] text-acento">{f.puesto}</Text>
                        <Image source={imagenTipo(f.tipo)} style={{ width: 40, height: 40 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                        <View className="flex-1">
                          <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
                            {f.placa} · {f.modelo}
                          </Text>
                          <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                            {m(f.entregas)} − {m(f.gastosDueno)} · {f.dias} días · {m(f.porDia)}/día{mg === null ? '' : ` · margen ${mg} %`}
                          </Text>
                        </View>
                        <Text className={`font-extra text-[15px] ${f.ganancia < 0 ? 'text-peligro dark:text-peligro-claro' : 'text-tinta'}`}>{m(f.ganancia)}</Text>
                      </View>
                      <BarraRanking fraccion={Math.abs(f.ganancia) / maximo} color={f.ganancia < 0 ? colores.peligro : colores.primario} retraso={i * 60} />
                    </Pulsa>
                  </View>
                );
              })}
            </Hoja>
          </Aparece>
          <Aparece indice={2} className="flex-row gap-m">
            <BotonDegradado className="flex-1" texto="PDF" icono="document-text-outline" onPress={() => void exportar('pdf')} cargando={trabajando === 'pdf'} />
            <BotonDegradado className="flex-1" variante="contorno" texto="CSV" icono="grid-outline" onPress={() => void exportar('csv')} cargando={trabajando === 'csv'} />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
