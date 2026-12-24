import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Avatar, Aviso, BarraRanking, BarrasDobles, Cargando, Chips, ContadorMonto, Dona, EncabezadoApp, Hoja, IconoMarca, Leyenda, Pantalla, Pulsa, TituloSeccion } from '../src/components/ui';
import { listarChoferes, type ChoferResumen } from '../src/db/choferes';
import { gastosPorCategoria, serieDias, serieMeses, type Mes } from '../src/db/reportes';
import { mesCorto, nombreMes, sumarMeses } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoCorto } from '../src/lib/format';
import { colores } from '../src/theme';
import { nombreCategoria } from '../src/ui/categorias';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

/** Colores de las porciones de la dona (ámbar, grafito y tonos de estado). */
const TONOS = [colores.primario, colores.secundario, colores.deuda, colores.oscuro, colores.exito, colores.aviso, '#78716c', '#a8a29e'];

type Datos = { meses: Mes[]; categorias: { categoria: string; total: number }[]; deudores: ChoferResumen[]; pactado30: number; entregado30: number };

/** Estadísticas con gráficos: entregas y gastos por mes, gastos por categoría, cumplimiento y choferes con deuda. */
export default function Estadisticas() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { esTablet, anchoUtil } = useDiseno();
  const [rango, setRango] = useState<3 | 6 | 12>(6);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const dia = hoyISO();
    const [meses, categorias, choferes, dias] = await Promise.all([serieMeses(db, dia, rango), gastosPorCategoria(db, sumarMeses(dia, -(rango - 1)), dia), listarChoferes(db, dia), serieDias(db, dia, 30)]);
    setDatos({
      meses,
      categorias,
      deudores: choferes.filter((c) => c.saldo > 0.004).sort((a, b) => b.saldo - a.saldo).slice(0, 5),
      pactado30: dias.reduce((s, d) => s + d.pactado, 0),
      entregado30: dias.reduce((s, d) => s + d.entregado, 0),
    });
  }, [db, rango]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const entregas = datos?.meses.reduce((s, m) => s + m.entregas, 0) ?? 0;
  const gastos = datos?.meses.reduce((s, m) => s + m.gastos, 0) ?? 0;
  const cumplimiento = datos && datos.pactado30 > 0 ? Math.round((datos.entregado30 / datos.pactado30) * 100) : null;
  const totalCat = datos?.categorias.reduce((s, c) => s + c.total, 0) ?? 0;
  const mitad = esTablet ? anchoCelda(anchoUtil, 2) : undefined;
  const resumen = [
    { icono: 'cash' as const, etiqueta: `Entregado en ${rango} meses`, valor: entregas },
    { icono: 'receipt' as const, etiqueta: 'Gastos del dueño', valor: gastos, oscuro: true },
    { icono: 'trophy' as const, etiqueta: 'Ganancia', valor: entregas - gastos },
    { icono: 'speedometer' as const, etiqueta: 'Cumplimiento (30 días)', texto: cumplimiento == null ? 'Sin entregas' : `${cumplimiento} %`, oscuro: true },
  ];

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Estadísticas" subtitulo="Cómo va tu flota" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja relleno={12}>
          <Chips<3 | 6 | 12>
            etiqueta="Período"
            valor={rango}
            onCambiar={setRango}
            opciones={[
              { valor: 3, texto: '3 meses' },
              { valor: 6, texto: '6 meses' },
              { valor: 12, texto: '12 meses' },
            ]}
          />
        </Hoja>
      </Aparece>
      {!datos ? (
        <Cargando filas={4} />
      ) : entregas === 0 && gastos === 0 ? (
        <Aviso titulo="Todavía no hay datos" mensaje="Cuando registres entregas y gastos, aquí ves cómo rinde tu flota mes a mes." imagen={imagenes.vacios.reporte} accion="Entrega del día" iconoAccion="cash" onAccion={() => router.push('/entrega-diaria')} />
      ) : (
        <>
          <View className="flex-row flex-wrap gap-m">
            {resumen.map((r, i) => (
              <Aparece key={r.etiqueta} indice={i} style={{ width: anchoCelda(anchoUtil, esTablet ? 4 : 2, 12) }}>
                <Hoja className="gap-s" relleno={14}>
                  <IconoMarca icono={r.icono} tamano={40} variante={r.oscuro ? 'oscuro' : 'marca'} />
                  {r.valor != null ? <ContadorMonto valor={r.valor} className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit /> : <Text className="font-extra text-[18px] text-tinta">{r.texto}</Text>}
                  <Text className="text-[12.5px] text-gris" numberOfLines={2}>
                    {r.etiqueta}
                  </Text>
                </Hoja>
              </Aparece>
            ))}
          </View>

          <Aparece indice={2}>
            <Hoja className="gap-m">
              <TituloSeccion titulo="Entregas y gastos por mes" subtitulo={`De ${nombreMes(datos.meses[0].mes)} a hoy`} />
              <BarrasDobles
                datos={datos.meses.map((m) => ({ etiqueta: mesCorto(m.mes), a: m.gastos, b: m.entregas, resaltada: m.mes.slice(0, 7) === hoy.slice(0, 7) }))}
                describir={(d) => `${d.etiqueta}: entregado ${formatearMonto(d.b)}, gastos ${formatearMonto(d.a)}`}
                alto={esTablet ? 200 : 150}
              />
              <View className="flex-row justify-center gap-l">
                <Leyenda color={pal.deuda} texto={`Gastos ${montoCorto(gastos)}`} />
                <Leyenda color={colores.primario} texto={`Entregado ${montoCorto(entregas)}`} />
              </View>
            </Hoja>
          </Aparece>

          <View className={esTablet ? 'flex-row gap-l' : 'gap-l'}>
            <Aparece indice={3} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m" curva>
                <TituloSeccion titulo="Gastos por categoría" subtitulo="De todos los vehículos" />
                {datos.categorias.length === 0 ? (
                  <Text className="text-[14px] text-gris">Sin gastos en el período.</Text>
                ) : (
                  <>
                    <View className="items-center">
                      <Dona centro={montoCorto(totalCat)} subtitulo="en gastos" porciones={datos.categorias.map((c, i) => ({ clave: c.categoria, texto: nombreCategoria(c.categoria), valor: c.total, color: TONOS[i % TONOS.length] }))} />
                    </View>
                    <View className="gap-s">
                      {datos.categorias.map((c, i) => (
                        <View key={c.categoria} className="flex-row items-center justify-between">
                          <Leyenda color={TONOS[i % TONOS.length]} texto={nombreCategoria(c.categoria)} />
                          <Text className="font-extra text-[14px] text-tinta">{formatearMonto(c.total)}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                )}
              </Hoja>
            </Aparece>

            <Aparece indice={4} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Choferes que más deben" subtitulo="Los 5 saldos más altos" accion="Deudas" onAccion={() => router.push('/deudas-y-adelantos')} />
                {datos.deudores.length === 0 ? (
                  <Text className="text-[14px] text-gris">Nadie debe por ahora.</Text>
                ) : (
                  datos.deudores.map((c, i) => (
                    <Pulsa key={c.id} onPress={() => router.push(`/chofer/${c.id}`)} accessibilityLabel={`${c.nombre}, debe ${formatearMonto(c.saldo)}`} className="gap-[6px]">
                      <View className="flex-row items-center gap-m">
                        <Avatar nombre={c.nombre} tamano={36} />
                        <Text className="flex-1 font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                          {c.nombre}
                        </Text>
                        <Text className="font-extra text-[14.5px] text-deuda dark:text-deuda-claro">{formatearMonto(c.saldo)}</Text>
                      </View>
                      <BarraRanking fraccion={c.saldo / datos.deudores[0].saldo} retraso={i * 80} color={pal.deuda} />
                    </Pulsa>
                  ))
                )}
              </Hoja>
            </Aparece>
          </View>
        </>
      )}
    </Pantalla>
  );
}
