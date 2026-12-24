/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/ (ícono, splash, PDF), cabeceras/, decor/, ilustraciones/, bienvenida/, vacios/,
 * tipos/ (tipos de vehículo) y categorias/ (categorías de gasto).
 */
import type { ImageSourcePropType } from 'react-native';

import type { TipoVehiculo } from '../lib/flota';
import type { Categoria } from './categorias';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    vehiculos: require('../../assets/images/vacios/vacio-vehiculos.png'),
    choferes: require('../../assets/images/vacios/vacio-choferes.png'),
    entregas: require('../../assets/images/vacios/vacio-entregas.png'),
    gastos: require('../../assets/images/vacios/vacio-gastos.png'),
    saldos: require('../../assets/images/vacios/vacio-saldos.png'),
    liquidaciones: require('../../assets/images/vacios/vacio-liquidaciones.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    reporte: require('../../assets/images/vacios/vacio-reporte.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
    usuarios: require('../../assets/images/vacios/vacio-usuarios.png'),
  },
  bienvenida: {
    flota: require('../../assets/images/bienvenida/bienvenida-flota.png'),
    entrega: require('../../assets/images/bienvenida/bienvenida-entrega.png'),
    ganancia: require('../../assets/images/bienvenida/bienvenida-ganancia.png'),
  },
  ilustraciones: {
    flota: require('../../assets/images/ilustraciones/bienvenida-flota.png'),
    liquidacion: require('../../assets/images/ilustraciones/liquidacion.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    ganancia: require('../../assets/images/ilustraciones/ganancia.png'),
  },
} as const;

/** Tipos de vehículo: una ilustración por tipo. */
const TIPOS: Record<TipoVehiculo, ImageSourcePropType> = {
  taxi: require('../../assets/images/tipos/taxi.png'),
  micro: require('../../assets/images/tipos/micro.png'),
  moto: require('../../assets/images/tipos/moto.png'),
  camioneta: require('../../assets/images/tipos/camioneta.png'),
};

export const imagenTipo = (tipo: string): ImageSourcePropType => TIPOS[tipo as TipoVehiculo] ?? TIPOS.taxi;

/** Categorías de gasto: una ilustración por categoría. */
const CATEGORIAS: Record<Categoria, ImageSourcePropType> = {
  combustible: require('../../assets/images/categorias/combustible.png'),
  mantenimiento: require('../../assets/images/categorias/mantenimiento.png'),
  repuestos: require('../../assets/images/categorias/repuestos.png'),
  llantas: require('../../assets/images/categorias/llantas.png'),
  lavado: require('../../assets/images/categorias/lavado.png'),
  seguro: require('../../assets/images/categorias/seguro.png'),
  impuestos: require('../../assets/images/categorias/impuestos.png'),
  multas: require('../../assets/images/categorias/multas.png'),
  parqueo: require('../../assets/images/categorias/parqueo.png'),
  otros: require('../../assets/images/categorias/otros.png'),
};

export const imagenCategoria = (categoria: string): ImageSourcePropType => CATEGORIAS[categoria as Categoria] ?? CATEGORIAS.otros;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
