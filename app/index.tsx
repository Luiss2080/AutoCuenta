import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, Pressable, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaEvento, rutaEvento } from '../src/components/FilaEvento';
import { Text } from '../src/components/Texto';
import { InicioChofer } from '../src/components/inicio/InicioChofer';
import { HoyFlota } from '../src/components/inicio/HoyFlota';
import { AccesosInicio, DatoChip, FavoritosInicio } from '../src/components/inicio/Piezas';
import { useAvisos } from '../src/components/useAvisos';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, ContadorMonto, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { leerAjuste } from '../src/db/ajustes';
import { listarEventos, type Evento } from '../src/db/historial';
import { resumenDia, serieDias, type Dia, type ResumenDia } from '../src/db/reportes';
import { listarVehiculos, type VehiculoResumen } from '../src/db/vehiculos';
import { textoAvisoDiario } from '../src/lib/avisoDiario';
import { saludo } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { NOMBRE } from '../src/theme';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { programarAvisoDiario } from '../src/ui/notificaciones';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Datos = { flota: string; dia: ResumenDia; semana: Dia[]; vehiculos: VehiculoResumen[]; ultimos: Evento[] };

export default function Inicio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, salir, puede, nombreRol } = useSesion();
  const { confirmar } = useDialogos();
  const { ocultarMontos, avisoDiario, horaAviso } = usePreferencias();
  const { esTablet } = useDiseno();
  const { sinLeer, cargar: cargarAvisos } = useAvisos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [verMontos, setVerMontos] = useState<boolean | null>(null);
  const hoy = hoyISO();
  const oculto = verMontos == null ? ocultarMontos : !verMontos;
  const equipo = puede('ver_flota');

  const cargar = useCallback(async () => {
    if (!equipo) return;
    setError(false);
    try {
      const d = hoyISO();
      const [flota, dia, semana, vehiculos, ultimos, avisos] = await Promise.all([
        leerAjuste(db, 'flota_nombre'),
        resumenDia(db, d),
        serieDias(db, d, 7),
        listarVehiculos(db, d, `${d.slice(0, 7)}-01`),
        listarEventos(db, { filtro: 'todos', limite: 5 }),
        cargarAvisos(),
      ]);
      // El aviso diario se reprograma con lo pendiente de hoy (sin volver a pedir permiso).
      if (avisoDiario) void programarAvisoDiario(horaAviso, textoAvisoDiario(avisos), false);
      setDatos({ flota: flota ?? NOMBRE, dia, semana, vehiculos, ultimos });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, equipo, cargarAvisos, avisoDiario, horaAviso]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  if (!usuario) return null;

  async function confirmarSalida() {
    if (await confirmar({ titulo: 'Cerrar sesión', mensaje: `¿Quieres salir de ${NOMBRE}? Los datos quedan guardados en el teléfono.`, icono: 'log-out-outline', textoAceptar: 'Salir' })) void salir();
  }

  const encabezado = (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${nombreRol}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pressable onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel={`Perfil de ${usuario.nombre}`} className="rounded-pildora border-[2.5px] border-white/85">
          <Avatar nombre={usuario.nombre} clave={usuario.avatar} tamano={56} />
        </Pressable>
      }
      acciones={
        <>
          {equipo ? <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={sinLeer} onPress={() => router.push('/avisos')} /> : null}
          <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={confirmarSalida} />
        </>
      }
    />
  );

  const refresco = (
    <RefreshControl
      refreshing={refrescando}
      onRefresh={async () => {
        setRefrescando(true);
        await cargar();
        setRefrescando(false);
      }}
      tintColor={pal.acento}
    />
  );

  if (!equipo) return <InicioChofer encabezado={encabezado} oculto={oculto} />;

  const favoritos = datos?.vehiculos.filter((v) => v.activo && v.favorito) ?? [];

  return (
    <Pantalla encabezado={encabezado} solape={36} barra="inicio" refreshControl={refresco}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer los datos de la flota. Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : (
        <>
          {/* Resumen principal, como el saldo de CrucePass */}
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-m">
              <View className="flex-row items-center gap-m">
                <Image source={imagenes.logo} style={{ width: 56, height: 56, borderRadius: 16 }} accessibilityIgnoresInvertColors />
                <View className="flex-1">
                  <Text className="font-extra text-[19px] text-tinta" numberOfLines={1}>
                    {datos.flota}
                  </Text>
                  <Text className="text-[14px] text-gris">{puede('ver_ganancia') ? 'Ganancia del mes' : 'Entregado hoy'}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={oculto ? 'Mostrar montos' : 'Ocultar montos'}
                  onPress={() => setVerMontos(oculto)}
                  hitSlop={8}
                  className="h-11 w-11 items-center justify-center rounded-pildora bg-marca-suave"
                >
                  <Ionicons name={oculto ? 'eye-off' : 'eye'} size={21} color={pal.acento} />
                </Pressable>
              </View>
              <ContadorMonto
                valor={puede('ver_ganancia') ? datos.dia.gananciaMes : datos.dia.entregado}
                oculto={oculto}
                className="font-extra text-[42px] tracking-[-1px] text-tinta"
                adjustsFontSizeToFit
                numberOfLines={1}
              />
              <View className="flex-row gap-s">
                <DatoChip icono="car-sport" etiqueta="Vehículos" valor={`${datos.dia.vehiculosActivos} activos`} />
                <DatoChip icono="wallet" etiqueta="Choferes con deuda" valor={String(datos.dia.choferesConDeuda)} alerta={datos.dia.choferesConDeuda > 0} />
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <AccesosInicio dueno={puede('ver_ganancia')} esTablet={esTablet} />
          </Aparece>

          {datos.vehiculos.length === 0 ? (
            <Aparece indice={2}>
              <Aviso
                titulo="Tu flota está vacía"
                mensaje={puede('flota') ? 'Agrega tu primer vehículo y su chofer para empezar a registrar las entregas.' : 'El dueño todavía no cargó vehículos.'}
                imagen={imagenes.vacios.vehiculos}
                accion={puede('flota') ? 'Agregar vehículo' : undefined}
                iconoAccion="add-circle"
                onAccion={() => router.push('/nuevo')}
              />
            </Aparece>
          ) : (
            <>
              <Aparece indice={2} className="gap-m">
                <TituloSeccion titulo="Favoritos" subtitulo="Tus vehículos de siempre" accion="Flota" onAccion={() => router.push('/vehiculos-y-choferes')} />
                <FavoritosInicio favoritos={favoritos} oculto={oculto} />
              </Aparece>

              <HoyFlota hoy={hoy} dia={datos.dia} semana={datos.semana} oculto={oculto} esTablet={esTablet} />

              <Aparece indice={5} className="gap-m">
                <TituloSeccion titulo="Últimos movimientos" accion="Historial" onAccion={() => router.push('/historial')} />
                {datos.ultimos.length === 0 ? (
                  <Aviso titulo="Todavía no hay movimientos" mensaje="Registra la primera entrega con el botón Entrega." imagen={imagenes.vacios.entregas} accion="Entrega del día" iconoAccion="cash" onAccion={() => router.push('/entrega-diaria')} />
                ) : (
                  <Hoja relleno={espacios.m}>
                    {datos.ultimos.map((e, i) => {
                      const ruta = rutaEvento(e);
                      return (
                        <View key={e.clave}>
                          {i > 0 ? <Separador /> : null}
                          <FilaEvento evento={e} ocultarMonto={oculto} onPress={ruta ? () => router.push(ruta as never) : undefined} />
                        </View>
                      );
                    })}
                  </Hoja>
                )}
              </Aparece>
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}
