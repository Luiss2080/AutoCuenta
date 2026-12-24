/** Inicio: «Hoy en la flota» y el gráfico de los últimos 7 días (pactado contra entregado). */
import { router } from 'expo-router';
import { View } from 'react-native';

import type { Dia, ResumenDia } from '../../db/reportes';
import { inicialDia } from '../../lib/fechas';
import { formatearMonto, montoCorto } from '../../lib/format';
import { colores } from '../../theme';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Aparece, BarrasDobles, Hoja, IconoMarca, Leyenda, TituloSeccion } from '../ui';
import { Estadistica } from './Piezas';

type Props = { hoy: string; dia: ResumenDia; semana: Dia[]; oculto: boolean; esTablet: boolean };

export function HoyFlota({ hoy, dia, semana, oculto, esTablet }: Props) {
  const pal = usePaleta();
  const monto = (n: number) => (oculto ? '•••' : formatearMonto(n));
  return (
    <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
      <Aparece indice={3} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
        <View className="flex-row items-center gap-m">
          <IconoMarca icono="today" tamano={46} />
          <View className="flex-1">
            <Text className="font-extra text-[20px] text-tinta">Hoy en la flota</Text>
            <Text className="text-[13.5px] text-gris">Lo pactado y lo que ya entregaron</Text>
          </View>
        </View>
        <Hoja relleno={espacios.l} curva>
          <View className="flex-row gap-m">
            <Estadistica icono="flag" valor={monto(dia.pactado)} etiqueta="pactado" />
            <Estadistica icono="cash" valor={monto(dia.entregado)} etiqueta={`entregado · ${dia.registradas}`} oscuro />
          </View>
          <View className="my-m h-px bg-linea" />
          <View className="flex-row gap-m">
            <Estadistica icono="trending-down" valor={monto(dia.faltante)} etiqueta="faltante" oscuro />
            <Estadistica icono="hourglass" valor={String(dia.pendientes)} etiqueta={dia.pendientes === 1 ? 'pendiente' : 'pendientes'} />
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={4} className={esTablet ? 'flex-1' : undefined}>
        <Hoja relleno={espacios.l} className="gap-m">
          <TituloSeccion titulo="Últimos 7 días" subtitulo="Pactado y entregado por día" accion="Estadísticas" onAccion={() => router.push('/estadisticas')} />
          <BarrasDobles
            alto={96}
            datos={semana.map((d) => ({ etiqueta: inicialDia(d.fecha), a: d.pactado, b: d.entregado, resaltada: d.fecha === hoy }))}
            describir={(d) => `${d.etiqueta}: pactado ${formatearMonto(d.a)}, entregado ${formatearMonto(d.b)}`}
          />
          <View className="flex-row justify-center gap-l">
            <Leyenda color={pal.gris} texto={`Pactado ${oculto ? '•••' : montoCorto(semana.reduce((s, d) => s + d.pactado, 0))}`} />
            <Leyenda color={colores.primario} texto={`Entregado ${oculto ? '•••' : montoCorto(semana.reduce((s, d) => s + d.entregado, 0))}`} />
          </View>
        </Hoja>
      </Aparece>
    </View>
  );
}
