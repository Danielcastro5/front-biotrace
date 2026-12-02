import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { UiStateService } from './ui-state.service';
import { driver, Driver, DriveStep } from 'driver.js';

@Injectable({
  providedIn: 'root'
})
export class TourService {
  private router = inject(Router);
  private ui = inject(UiStateService);

  /**
   * Enrutador contextual de guías interactivas según la ruta activa.
   * Evalúa this.router.url sin parámetros de búsqueda (?query) ni fragmentos (#hash).
   */
  async iniciarGuiaPrincipal(): Promise<void> {
    const rawUrl = this.router.url;
    const currentPath = rawUrl.split(/[?#]/)[0];

    switch (currentPath) {
      case '/trazabilidad/inicio':
        await this.iniciarGuiaInicio();
        break;
      case '/trazabilidad/comercial/clientes':
      case '/trazabilidad/comercial/clientes/registros':
        await this.iniciarGuiaClientesRegistros();
        break;
      case '/trazabilidad/comercial/clientes/formato':
        await this.iniciarGuiaClientesFormato();
        break;
      case '/trazabilidad/comercial/productos':
      case '/trazabilidad/comercial/productos/registros':
        await this.iniciarGuiaProductosRegistros();
        break;
      case '/trazabilidad/comercial/productos/formato':
        await this.iniciarGuiaProductosFormato();
        break;
      case '/trazabilidad/comercial/pedidos':
      case '/trazabilidad/comercial/pedidos/registros':
        await this.iniciarGuiaPedidosRegistros();
        break;
      case '/trazabilidad/comercial/pedidos/formato':
        await this.iniciarGuiaPedidosFormato();
        break;
      case '/trazabilidad/estaciones/materia-prima/ingreso':
      case '/trazabilidad/estaciones/materia-prima/ingreso/registros':
        await this.iniciarGuiaIngresoRegistros();
        break;
      case '/trazabilidad/estaciones/materia-prima/ingreso/formato':
        await this.iniciarGuiaIngresoFormato();
        break;
      case '/trazabilidad/estaciones/materia-prima/consumo':
      case '/trazabilidad/estaciones/materia-prima/consumo/registros':
        await this.iniciarGuiaConsumoRegistros();
        break;
      case '/trazabilidad/estaciones/materia-prima/consumo/formato':
        await this.iniciarGuiaConsumoFormato();
        break;
      case '/trazabilidad/estaciones/materia-prima/inventario':
        await this.iniciarGuiaInventario();
        break;
      case '/trazabilidad/estaciones/fabricacion':
      case '/trazabilidad/estaciones/fabricacion/lotes':
      case '/trazabilidad/estaciones/fabricacion/registros':
        await this.iniciarGuiaFabricacionRegistros();
        break;
      case '/trazabilidad/estaciones/fabricacion/ordenes':
      case '/trazabilidad/estaciones/fabricacion/formato':
        await this.iniciarGuiaFabricacionFormato();
        break;
      case '/trazabilidad/estaciones/control-calidad':
      case '/trazabilidad/estaciones/control-calidad/liberacion':
      case '/trazabilidad/estaciones/control-calidad/registros':
        await this.iniciarGuiaCalidadRegistros();
        break;
      case '/trazabilidad/estaciones/control-calidad/formato':
        await this.iniciarGuiaCalidadFormato();
        break;
      case '/trazabilidad/estaciones/trazabilidad-360':
      case '/trazabilidad/estaciones/trazabilidad-360/backward':
      case '/trazabilidad/estaciones/trazabilidad-360/forward':
        await this.iniciarGuiaTrazabilidad360();
        break;
      default:
        this.mostrarAvisoGuiaNoDisponible();
        break;
    }
  }

  /**
   * Recorrido general de orientación (12 pasos) para el Panel Principal.
   * Ruta: /trazabilidad/inicio
   */
  async iniciarGuiaInicio(): Promise<void> {
    const currentPath = this.router.url.split(/[?#]/)[0];
    if (currentPath !== '/trazabilidad/inicio') {
      await this.router.navigateByUrl('/trazabilidad/inicio');
    }
    await this.esperarElemento('.welcome-header', 2000);

    // Esperar también (máximo ~2 s) a .kpi-section y .stations-section
    await Promise.all([
      this.esperarElemento('.kpi-section', 2000),
      this.esperarElemento('.stations-section', 2000)
    ]);

    // Si el sidebar está colapsado, expandirlo y esperar 350 ms para la animación
    if (!this.ui.sidebarExpanded()) {
      this.ui.setSidebar(true);
      await new Promise(resolve => setTimeout(resolve, 350));
    }

    let driverObj!: Driver;

    // Definición de los 12 pasos de orientación
    const allSteps: DriveStep[] = [
      // Paso 1
      {
        element: '.welcome-header',
        popover: {
          title: 'Panel de Trazabilidad y Control de Calidad',
          description: 'Este es tu centro de control principal. Desde aquí supervisas el estado general de la planta y accedes a todas las operaciones bajo normativa GMP.'
        }
      },
      // Paso 2
      {
        element: '.search-box-container',
        popover: {
          title: 'Buscador Rápido',
          description: 'Escribe el nombre de cualquier estación, formato o módulo para saltar directamente a él sin navegar por los menús.'
        }
      },
      // Paso 3
      {
        element: 'button[title="Inicio"]',
        popover: {
          title: 'Panel Principal',
          description: 'Usa este acceso en cualquier momento para regresar a esta vista general.'
        }
      },
      // Paso 4
      {
        element: 'button[title="Ventas, Clientes y Pedidos"]',
        popover: {
          title: '1. Módulo Comercial',
          description: 'El flujo operativo inicia aquí, registrando clientes, productos y pedidos. Haz clic en Siguiente para desplegar sus secciones.',
          onNextClick: async () => {
            await this.asegurarAcordeonAbierto('button[title="Ventas, Clientes y Pedidos"]');
            driverObj.refresh();
            driverObj.moveNext();
          }
        }
      },
      // Paso 5: contenedor anidado comercial (función, NO filtrar de antemano)
      {
        element: () => document.querySelector('button[title="Ventas, Clientes y Pedidos"] + .lap-sidebar-nested-container') as Element,
        popover: {
          title: 'Clientes, Productos y Pedidos',
          description: 'Crea primero los clientes, administra el catálogo de productos terminados y genera las órdenes de pedido y salida.'
        }
      },
      // Paso 6
      {
        element: 'button[title="Estaciones de Producción"]',
        popover: {
          title: '2. Estaciones de Producción',
          description: 'Con los pedidos definidos, aquí se ejecutan las etapas productivas y de control. Haz clic en Siguiente para desplegar los módulos.',
          onNextClick: async () => {
            await this.asegurarAcordeonAbierto('button[title="Estaciones de Producción"]');
            driverObj.refresh();
            driverObj.moveNext();
          },
          onPrevClick: async () => {
            await this.asegurarAcordeonAbierto('button[title="Ventas, Clientes y Pedidos"]');
            driverObj.refresh();
            driverObj.movePrevious();
          }
        }
      },
      // Paso 7: contenedor anidado estaciones (función, NO filtrar de antemano)
      {
        element: () => document.querySelector('button[title="Estaciones de Producción"] + .lap-sidebar-nested-container') as Element,
        popover: {
          title: 'Módulos de Planta y Trazabilidad',
          description: 'Encontrarás Materias Primas (ingreso, consumo e inventario), Fabricación, Control de Calidad y la vista integral de Trazabilidad 360°.'
        }
      },
      // Paso 8
      {
        element: '.user-badge',
        popover: {
          title: 'Tu Perfil y Rol Activo',
          description: 'Muestra el usuario con sesión iniciada y el rol operativo asignado.',
          onPrevClick: async () => {
            await this.asegurarAcordeonAbierto('button[title="Estaciones de Producción"]');
            driverObj.refresh();
            driverObj.movePrevious();
          }
        }
      },
      // Paso 9
      {
        element: 'button.gear-btn',
        popover: {
          title: 'Opciones y Administración',
          description: 'Accede a la configuración general del sistema y herramientas administrativas.'
        }
      },
      // Paso 10
      {
        element: '.kpi-section',
        popover: {
          title: 'Indicadores Operativos de Planta',
          description: 'Monitorea en tiempo real los lotes de materia prima ingresados, dosificaciones en reactor, órdenes de fabricación y porcentaje de conformidad.'
        }
      },
      // Paso 11
      {
        element: '.stations-section',
        popover: {
          title: 'Accesos Directos a Estaciones',
          description: 'Desde estas tarjetas puedes entrar directamente a las 4 estaciones principales (EST-01 a EST-04) sin usar el menú lateral.'
        }
      },
      // Paso 12
      {
        element: '.stations-grid > .station-card:nth-child(1)',
        popover: {
          title: 'Llenar Formato vs. Ver Registros',
          description: 'Cada estación ofrece dos acciones rápidas: \'Llenar formato\' para capturar un nuevo registro operativo, y \'Ver registros\' para consultar el historial.'
        }
      }
    ];

    // Filtrar con document.querySelector SOLO los pasos cuyo elemento existe desde el inicio.
    // NO filtrar los pasos 5 y 7 que son funciones diferidas tras expandir acordeones.
    const activeSteps: DriveStep[] = allSteps.filter(step => {
      if (typeof step.element === 'string') {
        return !!document.querySelector(step.element);
      }
      return true;
    });

    if (activeSteps.length === 0) {
      return;
    }

    driverObj = driver({
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Finalizar',
      showProgress: true,
      allowClose: true,
      steps: activeSteps
    });

    driverObj.drive();
  }

  /**
   * Recorrido contextual para Directorio de Clientes (Registros).
   * Ruta: /trazabilidad/comercial/clientes/registros
   */
  async iniciarGuiaClientesRegistros(): Promise<void> {
    await this.esperarElemento('[data-tour="clientes-registros-header"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="clientes-registros-header"]') as Element,
        popover: {
          title: 'Directorio de Clientes',
          description: 'En esta pantalla puedes consultar el directorio de clientes, buscar, editar o eliminar registros y abrir el formulario para crear uno nuevo.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="clientes-search"]') as Element,
        popover: {
          title: 'Búsqueda en Tiempo Real',
          description: 'Escribe aquí para buscar por razón social, NIT, persona de contacto, correo electrónico o código; los resultados se filtran automáticamente mientras escribes.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="clientes-filtro-ciudad"]') as Element,
        popover: {
          title: 'Filtro por Ciudad',
          description: 'Selecciona una ciudad en el menú para acotar la lista a una sede específica. Usa el botón "Limpiar" para restablecer todos los filtros.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="clientes-tabla-header"]') as Element,
        popover: {
          title: 'Columnas del Directorio',
          description: 'Consulta los datos principales de cada cuenta: código asignado, datos fiscales, persona de contacto, correo, ciudad, categoría comercial y estado (Activo o Inactivo).'
        }
      },
      {
        element: () => document.querySelector('[data-tour="clientes-tabla-acciones"]') as Element,
        popover: {
          title: 'Acciones Disponibles',
          description: 'Cada cliente cuenta con tres acciones rápidas en su fila:<br>• <strong>Ver detalle (ojo):</strong> abre una ficha con la dirección de despacho y datos comerciales.<br>• <strong>Editar (lápiz):</strong> modifica la información del cliente sin salir de esta pantalla.<br>• <strong>Eliminar (papelera):</strong> da de baja la cuenta del directorio previa confirmación.'
        }
      }
    ];

    const activeSteps: DriveStep[] = allSteps.filter(step => {
      if (typeof step.element === 'function') {
        return !!(step.element as () => Element | null)();
      }
      if (typeof step.element === 'string') {
        return !!document.querySelector(step.element);
      }
      return true;
    });

    if (activeSteps.length === 0) {
      return;
    }

    const driverObj = driver({
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Finalizar',
      showProgress: true,
      allowClose: true,
      steps: activeSteps
    });

    driverObj.drive();
  }

  /**
   * Recorrido contextual para Alta de Clientes (Formato).
   * Ruta: /trazabilidad/comercial/clientes/formato
   */
  async iniciarGuiaClientesFormato(): Promise<void> {
    await this.esperarElemento('[data-tour="clientes-form-datos"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="clientes-form-datos"]') as Element,
        popover: {
          title: 'Datos de la Empresa / Razón Social',
          description: 'Diligencia la información comercial y fiscal de la empresa antes de guardar. Debes completar todos los campos obligatorios:<br><br>• <strong>Obligatorios (*):</strong> Razón Social, NIT, Persona de Contacto, Correo Electrónico, Teléfono/PBX, Ciudad/Departamento y Dirección de Despacho.<br>• <strong>Preseleccionado:</strong> Categoría Comercial (<em>Cliente Magistral VIP</em>), puedes cambiarla según el perfil.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-form-datos'
        }
      },
      {
        element: () => document.querySelector('[data-tour="cliente-btn-cancelar"]') as Element,
        popover: {
          title: 'Cancelar Registro',
          description: 'Si no quieres continuar o no te corresponde hacer este registro, haz clic en Cancelar. Descarta lo escrito sin pedir confirmación y te devuelve al directorio de clientes.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="cliente-btn-guardar"]') as Element,
        popover: {
          title: 'Guardar Cliente',
          description: 'Haz clic aquí una vez completados los campos obligatorios. Al guardar, BioTrace genera el código del cliente (CLI-2026-XXX), lo deja Activo para pedidos y te lleva al directorio.'
        }
      }
    ];

    const activeSteps: DriveStep[] = allSteps.filter(step => {
      if (typeof step.element === 'function') {
        return !!(step.element as () => Element | null)();
      }
      if (typeof step.element === 'string') {
        return !!document.querySelector(step.element);
      }
      return true;
    });

    if (activeSteps.length === 0) {
      return;
    }

    const driverObj = driver({
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Finalizar',
      showProgress: true,
      allowClose: true,
      steps: activeSteps
    });

    driverObj.drive();
  }

  /**
   * Recorrido contextual para Catálogo de Productos (Registros).
   * Ruta: /trazabilidad/comercial/productos/registros
   */
  async iniciarGuiaProductosRegistros(): Promise<void> {
    await this.esperarElemento('[data-tour="productos-registros-header"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="productos-registros-header"]') as Element,
        popover: {
          title: 'Catálogo de Productos',
          description: 'En esta pantalla puedes consultar las fórmulas galénicas autorizadas, buscar, editar o eliminar productos y abrir el formulario para registrar una nueva formulación.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="productos-search"]') as Element,
        popover: {
          title: 'Búsqueda en Tiempo Real',
          description: 'Escribe aquí para buscar por nombre comercial, código galénico o registro Invima; los resultados se filtran automáticamente mientras escribes.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="productos-filtro-linea"]') as Element,
        popover: {
          title: 'Filtro por Línea Cosmética',
          description: 'Selecciona una línea en el menú desplegable para acotar el catálogo. Si hay un filtro activo o texto en la búsqueda, usa el botón "Limpiar" para restablecer la vista.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="productos-tabla-header"]') as Element,
        popover: {
          title: 'Columnas del Catálogo',
          description: 'Consulta la información galénica de cada producto: código galénico, nombre comercial, línea o marca, presentación, registro Invima, tamaño del lote estándar (en Kg), cantidad de materias primas asociadas y estado.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="productos-tabla-acciones"]') as Element,
        popover: {
          title: 'Acciones Disponibles',
          description: 'Cada producto cuenta con tres acciones rápidas en su fila:<br>• <strong>Ver fórmula (ojo):</strong> abre un modal con el desglose porcentual completo y dosificación en Kg de cada materia prima.<br>• <strong>Editar (lápiz):</strong> modifica las especificaciones y la formulación sin salir de esta pantalla.<br>• <strong>Eliminar (papelera):</strong> da de baja el producto del catálogo previa confirmación.'
        }
      }
    ];

    const activeSteps: DriveStep[] = allSteps.filter(step => {
      if (typeof step.element === 'function') {
        return !!(step.element as () => Element | null)();
      }
      if (typeof step.element === 'string') {
        return !!document.querySelector(step.element);
      }
      return true;
    });

    if (activeSteps.length === 0) {
      return;
    }

    const driverObj = driver({
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Finalizar',
      showProgress: true,
      allowClose: true,
      steps: activeSteps
    });

    driverObj.drive();
  }

  /**
   * Recorrido contextual para Fórmulas Magistrales y Productos (Formato).
   * Ruta: /trazabilidad/comercial/productos/formato
   */
  async iniciarGuiaProductosFormato(): Promise<void> {
    await this.esperarElemento('[data-tour="productos-form-specs"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="productos-form-specs"]') as Element,
        popover: {
          title: 'Especificaciones del Producto Galénico',
          description: 'Diligencia la información técnica requerida antes de guardar. Todos los campos de esta sección son obligatorios:<br><br>• <strong>Obligatorios (*):</strong> Nombre Comercial, Código Único Galénico, Línea / Marca, Presentación Comercial, Notificación Sanitaria Invima y Tamaño del Lote Estándar (Kg).<br>• <strong>Sugerencias iniciales:</strong> BioTrace pre-sugiere un código galénico (PRD-XXX), la línea y un formato Invima, pero puedes modificarlos según tu formulación.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-productos'
        }
      },
      {
        element: () => document.querySelector('[data-tour="productos-form-formula"]') as Element,
        popover: {
          title: 'Fórmula Galénica Estándar & Balance',
          description: 'Define la composición de la formulación:<br><br>• Haz clic en <strong>+ Agregar Materia Prima</strong> para añadir insumos, selecciona su lote sugerido en bodega e ingresa su porcentaje en la fórmula.<br>• <strong>Dosificación automática:</strong> BioTrace calcula automáticamente la cantidad requerida en Kg para cada insumo en base al tamaño del lote estándar.<br>• <strong>Control de balance:</strong> La barra inferior muestra la suma de porcentajes con un aviso visual en verde (<em>100% Completo</em>) o rojo (<em>Desbalance</em>) para advertir discrepancias sin bloquear el guardado.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-productos'
        }
      },
      {
        element: () => document.querySelector('[data-tour="producto-btn-cancelar"]') as Element,
        popover: {
          title: 'Cancelar Registro',
          description: 'Si no quieres continuar o no te corresponde hacer este registro, haz clic en Cancelar. Descarta lo escrito sin pedir confirmación y te devuelve al catálogo de productos.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="producto-btn-guardar"]') as Element,
        popover: {
          title: 'Guardar Producto & Fórmula',
          description: 'Haz clic aquí una vez completadas las especificaciones y la fórmula (se requiere al menos una materia prima). Al guardar, el producto queda registrado con estado Activo en el catálogo, listo para asociarse a órdenes de pedido y reactores, y el sistema te redirige a la lista de registros.'
        }
      }
    ];

    const activeSteps: DriveStep[] = allSteps.filter(step => {
      if (typeof step.element === 'function') {
        return !!(step.element as () => Element | null)();
      }
      if (typeof step.element === 'string') {
        return !!document.querySelector(step.element);
      }
      return true;
    });

    if (activeSteps.length === 0) {
      return;
    }

    const driverObj = driver({
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Finalizar',
      showProgress: true,
      allowClose: true,
      steps: activeSteps
    });

    driverObj.drive();
  }

  /**
   * Recorrido contextual para Órdenes de Pedido & Salida (Registros).
   * Ruta: /trazabilidad/comercial/pedidos/registros
   */
  async iniciarGuiaPedidosRegistros(): Promise<void> {
    await this.esperarElemento('[data-tour="pedidos-registros-header"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="pedidos-registros-header"]') as Element,
        popover: {
          title: 'Órdenes de Pedido & Salida',
          description: 'En esta pantalla puedes consultar las órdenes de pedido registradas, buscar o filtrar por estado de salida, autorizar su despacho, editar o eliminar órdenes y abrir el formulario para crear un nuevo pedido.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="pedidos-search"]') as Element,
        popover: {
          title: 'Búsqueda en Tiempo Real',
          description: 'Escribe aquí para buscar por número de pedido, nombre del cliente, producto solicitado o lote asignado; los resultados se filtran automáticamente mientras escribes.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="pedidos-filtro-estado"]') as Element,
        popover: {
          title: 'Filtro por Estado de Salida',
          description: 'Selecciona un estado en el menú desplegable (En Proceso, Listo para Despacho o Despachado) para acotar el listado. Cuando hay texto en la búsqueda o un estado activo, aparece el botón "Limpiar" para restablecer los filtros.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="pedidos-tabla-header"]') as Element,
        popover: {
          title: 'Columnas de Seguimiento',
          description: 'Consulta la información clave de cada pedido: número de pedido, cliente comercial, producto solicitado, unidades, lote asignado, fecha de pedido, fecha de entrega requerida y estado de salida.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="pedidos-tabla-acciones"]') as Element,
        popover: {
          title: 'Acciones por Pedido',
          description: 'En la fila de cada pedido verás las acciones disponibles (cuando la tabla tiene registros):<br>• <strong>✓ Dar Salida:</strong> solo aparece en pedidos aún no despachados; al pulsarlo genera de inmediato una guía y pasa el estado a <em>Despachado</em> sin pedir confirmación.<br>• <strong>Ver detalle (ojo):</strong> abre la ficha con el comprobante de salida y un botón para ir a su <strong>Trazabilidad 360°</strong>.<br>• <strong>Editar (lápiz):</strong> modifica los datos, estado o guía del pedido sin salir de esta pantalla.<br>• <strong>Eliminar (papelera):</strong> abre una confirmación irreversible antes de borrar la orden.'
        }
      }
    ];

    const activeSteps: DriveStep[] = allSteps.filter(step => {
      if (typeof step.element === 'function') {
        return !!(step.element as () => Element | null)();
      }
      if (typeof step.element === 'string') {
        return !!document.querySelector(step.element);
      }
      return true;
    });

    if (activeSteps.length === 0) {
      return;
    }

    const driverObj = driver({
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Finalizar',
      showProgress: true,
      allowClose: true,
      steps: activeSteps
    });

    driverObj.drive();
  }

  /**
   * Recorrido contextual para Creación de Órdenes de Pedido (Formato).
   * Ruta: /trazabilidad/comercial/pedidos/formato
   */
  async iniciarGuiaPedidosFormato(): Promise<void> {
    await this.esperarElemento('[data-tour="pedidos-form-datos"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="pedidos-form-datos"]') as Element,
        popover: {
          title: 'Información de la Orden & Cliente',
          description: '• <strong>Diligencia (*):</strong> selecciona el <strong>Cliente</strong>, el <strong>Producto</strong>, la <strong>Cantidad (Unidades)</strong> y verifica las fechas. <em>Opcional:</em> Observaciones.<br>• <strong>BioTrace sugiere (editable):</strong> <strong>Número de Pedido</strong>, <strong>Lote</strong> y <strong>Tamaño (Kg)</strong>. Si cambias el producto, revisa el Lote y los Kg.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-pedidos'
        }
      },
      {
        element: () => document.querySelector('[data-tour="pedido-btn-cancelar"]') as Element,
        popover: {
          title: 'Cancelar Registro',
          description: 'Si no quieres continuar o no te corresponde hacer este registro, haz clic en Cancelar. Descarta lo escrito sin pedir confirmación y te devuelve al listado de órdenes de pedido.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="pedido-btn-guardar"]') as Element,
        popover: {
          title: 'Crear Orden de Pedido',
          description: 'Haz clic aquí una vez completados los campos obligatorios. Al guardar, la orden se registra en estado <em>En Proceso</em> sin validar existencias en bodega ni calcular precios, y el sistema te redirige al listado de pedidos.'
        }
      }
    ];

    const activeSteps: DriveStep[] = allSteps.filter(step => {
      if (typeof step.element === 'function') {
        return !!(step.element as () => Element | null)();
      }
      if (typeof step.element === 'string') {
        return !!document.querySelector(step.element);
      }
      return true;
    });

    if (activeSteps.length === 0) {
      return;
    }

    const driverObj = driver({
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Finalizar',
      showProgress: true,
      allowClose: true,
      steps: activeSteps
    });

    driverObj.drive();
  }

  /**
   * Recorrido contextual para Ingreso de Materia Prima (Registros).
   * Ruta: /trazabilidad/estaciones/materia-prima/ingreso/registros
   */
  async iniciarGuiaIngresoRegistros(): Promise<void> {
    await this.esperarElemento('[data-tour="ingreso-registros-header"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="ingreso-registros-header"]') as Element,
        popover: {
          title: 'Registros de Ingreso de Materia Prima',
          description: 'En esta pantalla puedes consultar los lotes de materias primas recibidos, buscar, editar o eliminar registros y abrir el formulario para registrar una nueva entrada.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="ingreso-search"]') as Element,
        popover: {
          title: 'Búsqueda en Tiempo Real',
          description: 'Escribe aquí para buscar por lote interno, nombre del insumo, proveedor, lote del proveedor o certificado de análisis; los resultados se filtran automáticamente mientras escribes.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="ingreso-filtros"]') as Element,
        popover: {
          title: 'Filtros por Estado y Fecha',
          description: 'Acota la lista seleccionando el estado de calidad (Aprobado, Cuarentena o Rechazado) o una fecha de recepción. Si activas algún filtro o texto de búsqueda, aparece el botón "Limpiar" para restablecer la vista.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="ingreso-tabla-header"]') as Element,
        popover: {
          title: 'Columnas de Recepción',
          description: 'Consulta los datos de cada entrada: lote interno, insumo y su código, proveedor, lote del proveedor, cantidad recibida, fechas de recepción y vencimiento, y estado de calidad.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="ingreso-tabla-acciones"]') as Element,
        popover: {
          title: 'Acciones por Lote',
          description: 'En la fila de cada registro (cuando la tabla tiene datos) dispones de tres acciones:<br>• <strong>Ver detalle (ojo):</strong> abre la ficha técnica con proveedor, valor total, certificado de análisis y observaciones.<br>• <strong>Editar (lápiz):</strong> modifica los datos del lote y recalcula su costo total sin salir de esta pantalla.<br>• <strong>Eliminar (papelera):</strong> abre una confirmación irreversible antes de retirar el lote del historial y del inventario.'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Recorrido contextual para Ingreso de Materia Prima (Formato).
   * Ruta: /trazabilidad/estaciones/materia-prima/ingreso/formato
   */
  async iniciarGuiaIngresoFormato(): Promise<void> {
    await this.esperarElemento('[data-tour="ingreso-form-identificacion"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="ingreso-form-identificacion"]') as Element,
        popover: {
          title: 'Identificación y Homologación',
          description: '• <strong>Diligencia (*):</strong> elige el <strong>Código Interno</strong> (*) y el <strong>Proveedor Homologado</strong> (*); opcionalmente añade la Orden de Compra y el país.<br>• <strong>BioTrace completa:</strong> al elegir el código interno, asigna automáticamente la <strong>Materia Prima</strong> y su unidad de medida.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-ingreso'
        }
      },
      {
        element: () => document.querySelector('[data-tour="ingreso-form-lote-cantidad"]') as Element,
        popover: {
          title: 'Lote, Cantidad y Costo de Entrada',
          description: '• <strong>Diligencia (*):</strong> ingresa el <strong>Lote del Fabricante</strong>, revisa o edita el <strong>Lote Interno</strong>, indica <strong>Cantidad Recibida</strong> y fechas de <strong>Recepción</strong> y <strong>Vencimiento</strong> (*); opcionalmente añade el precio unitario.<br>• <strong>BioTrace calcula:</strong> sugiere un lote interno editable y calcula en tiempo real el <strong>Valor Total de Entrada</strong> multiplicando cantidad por precio unitario.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-ingreso'
        }
      },
      {
        element: () => document.querySelector('[data-tour="ingreso-form-calidad"]') as Element,
        popover: {
          title: 'Criterios de Calidad y Dictamen',
          description: '• <strong>Diligencia:</strong> registra aspecto, color, olor, pH o densidad y elige el estado inicial (<strong>Aprobado</strong>, <strong>En Cuarentena</strong> o <strong>Rechazado</strong>).<br>• <strong>Ten en cuenta:</strong> el espacio del certificado es solo informativo y no sube archivos; el lote queda registrado en bodega con el estado que elijas.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-ingreso'
        }
      },
      {
        element: () => document.querySelector('[data-tour="ingreso-form-despeje"]') as Element,
        popover: {
          title: 'Despeje de Área y Responsable',
          description: '• <strong>Diligencia:</strong> registra opcionalmente el analista receptor, la temperatura, la humedad relativa y las observaciones de empaque y precinto.<br>• <strong>BioTrace registra:</strong> almacena estas condiciones junto con la ficha técnica del lote para su seguimiento posterior.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-ingreso'
        }
      },
      {
        element: () => document.querySelector('[data-tour="ingreso-btn-limpiar"]') as Element,
        popover: {
          title: 'Limpiar o Volver a Registros',
          description: 'Si necesitas reiniciar o salir sin guardar:<br>• <strong>Limpiar Formulario:</strong> restablece únicamente el nombre del insumo, el lote del proveedor, el lote interno y la cantidad sin pedir confirmación.<br>• <strong>Ir a Ver Registros:</strong> descarta todo lo escrito sin pedir confirmación y te lleva al listado de ingresos.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="ingreso-btn-guardar"]') as Element,
        popover: {
          title: 'Guardar y Registrar Entrada GMP',
          description: 'Haz clic aquí al completar los campos obligatorios. El sistema registra la entrada en bodega e inventario y te redirige al listado de ingresos.'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Recorrido contextual para Consumo de Materia Prima (Registros).
   * Ruta: /trazabilidad/estaciones/materia-prima/consumo/registros
   */
  async iniciarGuiaConsumoRegistros(): Promise<void> {
    await this.esperarElemento('[data-tour="consumo-registros-header"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="consumo-registros-header"]') as Element,
        popover: {
          title: 'Registros de Consumo de Materia Prima',
          description: 'En esta pantalla puedes consultar el historial de pesadas y dosificaciones en reactor vinculadas a pedidos, revisar balances, editar o eliminar registros y abrir el formulario para registrar un nuevo consumo.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="consumo-search"]') as Element,
        popover: {
          title: 'Búsqueda en Tiempo Real',
          description: 'Escribe aquí para buscar por código de consumo, número de pedido, lote asignado, producto, cliente u operador; la tabla se filtra automáticamente mientras escribes.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="consumo-filtros"]') as Element,
        popover: {
          title: 'Filtros por Reactor y Fecha',
          description: 'Filtra los consumos por reactor o por fecha de pesada. Cuando escribes en la búsqueda o activas algún filtro, aparece el botón "Limpiar" para restablecer la vista.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="consumo-tabla-header"]') as Element,
        popover: {
          title: 'Columnas de Consumo',
          description: 'Consulta los datos principales de cada registro: código de consumo, pedido vinculado, lote asignado, producto y cliente, equipo utilizado, fecha, cantidad de insumos dosificados, operador y estado de balance.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="consumo-tabla-acciones"]') as Element,
        popover: {
          title: 'Acciones por Consumo',
          description: 'En cada fila con registros dispones de tres acciones:<br>• <strong>Ver balance (ojo):</strong> abre el desglose completo con pesos teóricos, reales y balanza por insumo.<br>• <strong>Editar (lápiz):</strong> modifica el registro y sus ingredientes sin salir de esta pantalla.<br>• <strong>Eliminar (papelera):</strong> abre una confirmación irreversible que elimina el consumo y restaura automáticamente el saldo descontado en el inventario local.'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Recorrido contextual para Consumo de Materia Prima (Formato).
   * Ruta: /trazabilidad/estaciones/materia-prima/consumo/formato
   */
  async iniciarGuiaConsumoFormato(): Promise<void> {
    await this.esperarElemento('[data-tour="consumo-form-pedido"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="consumo-form-pedido"]') as Element,
        popover: {
          title: 'Seleccionar Orden de Pedido',
          description: '• <strong>Diligencia (*):</strong> elige la <strong>Orden de Pedido Comercial</strong> a producir (si no seleccionas ninguna, puedes escribir manualmente el lote asignado).<br>• <strong>BioTrace completa:</strong> carga automáticamente el producto, el lote asignado y la fórmula del producto asignando lotes con saldo disponible en bodega.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-consumo'
        }
      },
      {
        element: () => document.querySelector('[data-tour="consumo-form-equipo"]') as Element,
        popover: {
          title: 'Equipo de Mezcla y Operador',
          description: '• <strong>Diligencia (*):</strong> selecciona el <strong>Reactor o Marmita</strong>, confirma la <strong>Fecha de Pesada</strong> e ingresa el <strong>Operador Responsable</strong>; opcionalmente añade observaciones.<br>• <strong>BioTrace registra:</strong> vincula el equipo, fecha y responsable con las pesadas de cada lote para su trazabilidad.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-consumo'
        }
      },
      {
        element: () => document.querySelector('[data-tour="consumo-form-dosificacion"]') as Element,
        popover: {
          title: 'Dosificación y Control de Stock',
          description: '• <strong>Diligencia (*):</strong> elige para cada insumo un <strong>Lote en Bodega</strong> e ingresa el <strong>Peso Real Consumido</strong> (puedes ajustar el teórico, la balanza o agregar y quitar insumos).<br>• <strong>BioTrace valida y calcula:</strong> deshabilita lotes agotados, alerta si queda ≤ 20% de stock, calcula totales y desviación de masa y bloquea el guardado si el peso supera el saldo disponible (no bloquea lotes en Cuarentena o Rechazado).',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-consumo'
        }
      },
      {
        element: () => document.querySelector('[data-tour="consumo-btn-cancelar"]') as Element,
        popover: {
          title: 'Cancelar Registro',
          description: 'Si no quieres continuar o no te corresponde hacer este registro, haz clic en Cancelar. Descarta lo escrito sin pedir confirmación y te devuelve al historial de consumos.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="consumo-btn-guardar"]') as Element,
        popover: {
          title: 'Guardar Consumo & Descontar Lotes',
          description: 'Se habilita cuando hay al menos un insumo sin errores de disponibilidad. Al guardar, registra las pesadas, descuenta el saldo de cada lote en bodega y te redirige a Inventario.'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Recorrido contextual para Inventario y Stock de Materias Primas.
   * Ruta: /trazabilidad/estaciones/materia-prima/inventario
   */
  async iniciarGuiaInventario(): Promise<void> {
    await this.esperarElemento('[data-tour="inventario-header-actions"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="inventario-header-actions"]') as Element,
        popover: {
          title: 'Acciones Rápidas de Inventario',
          description: '<strong>Exportar CSV</strong> descarga al instante todo el inventario; <strong>Nuevo Ingreso</strong> y <strong>Registrar Consumo</strong> abren esos formularios.',
          side: 'bottom',
          align: 'end',
          popoverClass: 'tour-popover-inventario'
        }
      },
      {
        element: () => document.querySelector('[data-tour="inventario-kpis"]') as Element,
        popover: {
          title: 'Resumen General de Inventario',
          description: 'Esta sección resume en tiempo real el estado general de la bodega: stock disponible, total ingresado, total consumido en reactores, lotes en nivel crítico (≤ 20%) y lotes agotados.',
          side: 'bottom',
          align: 'end',
          popoverClass: 'tour-popover-inventario-resumen'
        }
      },
      {
        element: () => document.querySelector('[data-tour="inventario-search"]') as Element,
        popover: {
          title: 'Búsqueda en Tiempo Real',
          description: 'Escribe aquí para filtrar la tabla al instante por lote interno, nombre de la materia prima, proveedor, lote del fabricante o código de insumo.',
          side: 'bottom',
          align: 'start',
          popoverClass: 'tour-popover-inventario'
        }
      },
      {
        element: () => document.querySelector('[data-tour="inventario-filtros"]') as Element,
        popover: {
          title: 'Filtros por Nivel de Stock',
          description: 'Usa estos botones para ver todos los lotes o enfocarte únicamente en los de stock óptimo (mayor a 20%), críticos (≤ 20%) o agotados sin existencias.',
          side: 'bottom',
          align: 'start',
          popoverClass: 'tour-popover-inventario'
        }
      },
      {
        element: () => document.querySelector('[data-tour="inventario-tabla-header"]') as Element,
        popover: {
          title: 'Columnas y Porcentaje Restante',
          description: 'Consulta por cada lote la cantidad ingresada, lo consumido en reactores, el saldo disponible actual, la barra visual de porcentaje restante y su estado de stock.'
        }
      },
      {
        element: () => document.querySelector('[data-tour="inventario-tabla-acciones"]') as Element,
        popover: {
          title: 'Acciones por Lote',
          description: 'En cada fila con registros cuentas con dos acciones:<br>• <strong>Ver Kardex (ojo):</strong> abre el historial detallado de consumos en planta del lote, con acceso directo para dosificarlo si aún tiene saldo.<br>• <strong>Ajustar lote (lápiz):</strong> permite corregir la cantidad inicial, el estado de calidad u otros datos del lote sin salir de esta pantalla.'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Recorrido contextual para Fabricación (Registros).
   * Ruta: /trazabilidad/estaciones/fabricacion/registros
   */
  async iniciarGuiaFabricacionRegistros(): Promise<void> {
    await this.esperarElemento('[data-tour="fabricacion-btn-nuevo"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="fabricacion-btn-nuevo"]') as Element,
        popover: {
          title: 'Nuevo Registro de Fabricación',
          description: 'Haz clic aquí para abrir el formulario de manufactura, completar el despeje de línea y registrar un nuevo lote procesado en planta.',
          side: 'bottom',
          align: 'end',
          popoverClass: 'tour-popover-fabricacion'
        }
      },
      {
        element: () => document.querySelector('[data-tour="fabricacion-filtros"]') as Element,
        popover: {
          title: 'Búsqueda y Filtros',
          description: 'Busca al instante por lote, pedido, producto u operador, o filtra por reactor y fecha de fabricación. Cuando escribes o activas algún filtro, aparece el botón "Limpiar" para restablecer la vista.',
          side: 'bottom',
          align: 'start',
          popoverClass: 'tour-popover-fabricacion'
        }
      },
      {
        element: () => document.querySelector('[data-tour="fabricacion-tabla-header"]') as Element,
        popover: {
          title: 'Tabla de Lotes Fabricados',
          description: 'Consulta aquí cada orden procesada: lote fabricado, pedido vinculado, producto y marca, reactor, tamaño del lote, resultado de despeje, cantidad de fases, operador y estado.',
          side: 'bottom',
          align: 'start',
          popoverClass: 'tour-popover-fabricacion'
        }
      },
      {
        element: () => document.querySelector('[data-tour="fabricacion-tabla-acciones"]') as Element,
        popover: {
          title: 'Acciones por Registro',
          description: 'En cada fila cuentas con tres opciones:<br>• <strong>Ver fases completas (ojo):</strong> abre la ficha con el despeje, las etapas de mezcla y las firmas técnicas.<br>• <strong>Editar registro (lápiz):</strong> modifica el lote y sus fases directamente aquí.<br>• <strong>Eliminar registro (papelera):</strong> pide confirmación irreversible antes de borrar la orden.',
          side: 'bottom',
          align: 'end',
          popoverClass: 'tour-popover-fabricacion'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Recorrido contextual para Fabricación (Formato).
   * Ruta: /trazabilidad/estaciones/fabricacion/formato
   */
  async iniciarGuiaFabricacionFormato(): Promise<void> {
    await this.esperarElemento('[data-tour="fabricacion-form-despeje"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="fabricacion-form-despeje"]') as Element,
        popover: {
          title: 'Verificación de Despeje de Línea (BPM / GMP)',
          description: '• <strong>Verifica:</strong> confirma con <em>Conforme (Sí)</em> o <em>No</em> las 7 condiciones sanitarias y operativas previas al encendido del reactor.<br>• <strong>BioTrace registra:</strong> evalúa si todas quedaron conformes y guarda la verificación junto con el lote.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-fabricacion'
        }
      },
      {
        element: () => document.querySelector('[data-tour="fabricacion-form-lote"]') as Element,
        popover: {
          title: 'Identificación del Lote & Orden de Producción',
          description: '• <strong>Diligencia (*):</strong> vincula opcionalmente una <strong>Orden de Pedido Comercial</strong> e ingresa o ajusta lote, producto, marca, <strong>Reactor / Marmita</strong>, tamaño y fecha.<br>• <strong>BioTrace completa:</strong> al elegir un pedido, carga automáticamente el número de lote, el nombre del producto y el tamaño del lote.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-fabricacion'
        }
      },
      {
        element: () => document.querySelector('[data-tour="fabricacion-form-fases"]') as Element,
        popover: {
          title: 'Fases y Procedimiento de Mezcla',
          description: '• <strong>Diligencia (*):</strong> describe el procedimiento obligatorio de cada etapa, registra agitación, tiempo, temperatura y responsable, y añade etapas con <strong>+ Agregar Paso</strong>.<br>• <strong>BioTrace organiza:</strong> numera cada fase en orden secuencial, incluso cuando eliminas pasos intermedios.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-fabricacion'
        }
      },
      {
        element: () => document.querySelector('[data-tour="fabricacion-form-aprobacion"]') as Element,
        popover: {
          title: 'Aprobación y Observaciones Técnicas',
          description: '• <strong>Diligencia (*):</strong> ingresa el <strong>Operador Responsable</strong> y el <strong>Supervisor de Planta</strong>, y añade observaciones técnicas si el proceso lo requiere.<br>• <strong>BioTrace registra:</strong> asocia ambas firmas de cierre y las notas al historial del lote fabricado.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-fabricacion'
        }
      },
      {
        element: () => document.querySelector('[data-tour="fabricacion-form-acciones"]') as Element,
        popover: {
          title: 'Cancelar o Guardar Registro',
          description: '• <strong>Cancelar:</strong> descarta lo escrito sin pedir confirmación y vuelve al listado de fabricación.<br>• <strong>Guardar Registro de Fabricación:</strong> registra el lote con sus fases y te redirige al listado de registros.',
          side: 'top',
          align: 'end',
          popoverClass: 'tour-popover-fabricacion-acciones'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Recorrido contextual para Control de Calidad (Registros & COA).
   * Ruta: /trazabilidad/estaciones/control-calidad/registros
   */
  async iniciarGuiaCalidadRegistros(): Promise<void> {
    await this.esperarElemento('[data-tour="calidad-btn-nuevo"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="calidad-btn-nuevo"]') as Element,
        popover: {
          title: 'Nuevo Análisis de Calidad',
          description: 'Haz clic aquí para abrir el formulario de laboratorio, registrar los ensayos físico-químicos y emitir un dictamen con su certificado COA.',
          side: 'bottom',
          align: 'end',
          popoverClass: 'tour-popover-calidad'
        }
      },
      {
        element: () => document.querySelector('[data-tour="calidad-filtros"]') as Element,
        popover: {
          title: 'Búsqueda y Filtros',
          description: 'Busca al instante por lote, certificado COA, pedido, producto o analista, o filtra por dictamen y fecha de análisis. Cuando escribes o activas algún filtro, aparece el botón "Limpiar" para restablecer la vista.',
          side: 'bottom',
          align: 'start',
          popoverClass: 'tour-popover-calidad'
        }
      },
      {
        element: () => document.querySelector('[data-tour="calidad-tabla-header"]') as Element,
        popover: {
          title: 'Tabla de Registros y Certificados COA',
          description: 'Consulta aquí cada análisis registrado: lote, certificado COA, pedido vinculado, producto y marca, fecha de análisis, ensayos, analista y dictamen oficial.',
          side: 'bottom',
          align: 'start',
          popoverClass: 'tour-popover-calidad'
        }
      },
      {
        element: () => document.querySelector('[data-tour="calidad-tabla-acciones"]') as Element,
        popover: {
          title: 'Acciones por Registro',
          description: 'En cada fila cuentas con tres opciones:<br>• <strong>Ver Certificado COA (documento):</strong> abre el certificado con metadatos, resultados de ensayos y dictamen.<br>• <strong>Editar registro (lápiz):</strong> modifica el lote, el dictamen y los parámetros directamente aquí.<br>• <strong>Eliminar registro (papelera):</strong> pide confirmación irreversible antes de borrar el análisis.',
          side: 'bottom',
          align: 'end',
          popoverClass: 'tour-popover-calidad'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Recorrido contextual para Control de Calidad (Formato).
   * Ruta: /trazabilidad/estaciones/control-calidad/formato
   */
  async iniciarGuiaCalidadFormato(): Promise<void> {
    await this.esperarElemento('[data-tour="calidad-form-lote"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="calidad-form-lote"]') as Element,
        popover: {
          title: 'Información del Lote & Muestra',
          description: '• <strong>Diligencia (*):</strong> vincula opcionalmente un lote en producción o completa lote, producto, marca, tipo de muestra, fecha y analista.<br>• <strong>BioTrace completa:</strong> si vinculas una fabricación autocompleta lote, producto y marca; si vinculas un pedido comercial completa lote y producto, sin cambiar la marca.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-calidad'
        }
      },
      {
        element: () => document.querySelector('[data-tour="calidad-form-ensayos"]') as Element,
        popover: {
          title: 'Ensayos y Parámetros Físico-Químicos',
          description: '• <strong>Diligencia (*):</strong> ingresa especificaciones y resultados de cada ensayo, añade filas con <strong>+ Agregar Parámetro</strong> y marca manualmente <em>Cumple</em> o <em>No cumple</em> en cada fila.<br>• <strong>BioTrace registra:</strong> guarda todos los ensayos y el cumplimiento manual que marques, sin comparar rangos automáticamente.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-calidad'
        }
      },
      {
        element: () => document.querySelector('[data-tour="calidad-form-dictamen"]') as Element,
        popover: {
          title: 'Dictamen Final de Liberación & Certificado COA',
          description: '• <strong>Diligencia (*):</strong> elige el <strong>Dictamen de Calidad</strong>, escribe manualmente el nombre en <strong>Firma / Dirección Técnica</strong> y añade observaciones opcionales.<br>• <strong>BioTrace genera:</strong> asocia la firma ingresada y el dictamen elegido al certificado COA del lote.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-calidad'
        }
      },
      {
        element: () => document.querySelector('[data-tour="calidad-form-acciones"]') as Element,
        popover: {
          title: 'Cancelar o Guardar Análisis',
          description: '• <strong>Cancelar:</strong> descarta lo escrito sin pedir confirmación y vuelve al historial de análisis.<br>• <strong>Guardar Análisis &amp; Liberar:</strong> guarda el análisis con el dictamen elegido (aprobado, en cuarentena o rechazado), genera el certificado COA y vuelve al historial.',
          side: 'top',
          align: 'end',
          popoverClass: 'tour-popover-calidad-acciones'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Recorrido contextual para Trazabilidad 360° Integral.
   * Ruta: /trazabilidad/estaciones/trazabilidad-360
   */
  async iniciarGuiaTrazabilidad360(): Promise<void> {
    await this.esperarElemento('[data-tour="trazabilidad-buscador"]', 2000);

    const allSteps: DriveStep[] = [
      {
        element: () => document.querySelector('[data-tour="trazabilidad-buscador"]') as Element,
        popover: {
          title: 'Buscador de Pedido o Lote',
          description: '• <strong>Ingresa:</strong> el número de pedido, el lote asignado o el nombre del producto y pulsa Enter o <strong>Rastrear 360°</strong>; cuando hay texto aparece la equis interna para limpiar la búsqueda.<br>• <strong>BioTrace rastrea:</strong> localiza el pedido coincidente y reconstruye su cadena completa sin buscar por cliente ni proveedor.',
          side: 'bottom',
          align: 'start',
          popoverClass: 'tour-popover-trazabilidad'
        }
      },
      {
        element: () => document.querySelector('[data-tour="trazabilidad-rapido"]') as Element,
        popover: {
          title: 'Rastreo Rápido',
          description: '• <strong>Selecciona:</strong> pulsa cualquiera de los accesos disponibles cuando haya órdenes registradas para consultar ese pedido con un solo clic.<br>• <strong>BioTrace muestra:</strong> hasta los cinco pedidos cargados en el sistema; si aún no hay pedidos, esta barra permanece sin botones.',
          side: 'bottom',
          align: 'start',
          popoverClass: 'tour-popover-trazabilidad'
        }
      },
      {
        element: () => document.querySelector('[data-tour="trazabilidad-resultados"]') as Element,
        popover: {
          title: 'Línea de Tiempo de 5 Estaciones',
          description: '• <strong>Consulta aquí:</strong> la cadena descendente desde <strong>Orden de Pedido &amp; Salida Comercial</strong> → <strong>Dosificación y Consumo en Reactor</strong> → <strong>Manufactura &amp; Control de Mezcla</strong> → <strong>Ensayos Físico-Químicos &amp; Certificado COA</strong> → <strong>Recepción en Bodega &amp; Homologación de Proveedores</strong>.<br>• <strong>BioTrace cruza:</strong> vincula automáticamente pedido, consumo, fabricación, análisis de calidad y materias primas recibidas.',
          side: 'left',
          align: 'start',
          popoverClass: 'tour-popover-trazabilidad-lateral'
        }
      },
      {
        element: () => document.querySelector('[data-tour="trazabilidad-btn-imprimir"]') as Element,
        popover: {
          title: 'Imprimir Ficha de Trazabilidad',
          description: '• <strong>Imprime o guarda en PDF:</strong> al consultar una cadena activa podrás usar <strong>Imprimir Ficha de Trazabilidad</strong> para sacar el reporte de custodia.<br>• <strong>BioTrace prepara:</strong> habilita este botón solo cuando hay resultados y formatea la impresión para mostrar únicamente la ficha.',
          side: 'bottom',
          align: 'end',
          popoverClass: 'tour-popover-trazabilidad'
        }
      }
    ];

    this.lanzarTour(allSteps);
  }

  /**
   * Helper compartido para filtrar pasos presentes en el DOM y ejecutar el recorrido de driver.js.
   */
  private lanzarTour(allSteps: DriveStep[]): void {
    const activeSteps: DriveStep[] = allSteps.filter(step => {
      if (typeof step.element === 'function') {
        return !!(step.element as () => Element | null)();
      }
      if (typeof step.element === 'string') {
        return !!document.querySelector(step.element);
      }
      return true;
    });

    if (activeSteps.length === 0) {
      return;
    }

    const driverObj = driver({
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Finalizar',
      showProgress: true,
      allowClose: true,
      steps: activeSteps
    });

    driverObj.drive();
  }

  /**
   * Muestra un aviso amigable cuando la pantalla activa aún no cuenta con recorrido específico.
   * No navega a ninguna otra ruta ni genera excepciones en consola.
   */
  private mostrarAvisoGuiaNoDisponible(): void {
    const guideBtn = document.querySelector('.guide-btn');
    const driverObj = driver({
      nextBtnText: 'Entendido',
      doneBtnText: 'Entendido',
      allowClose: true,
      steps: [
        {
          element: guideBtn ? '.guide-btn' : undefined,
          popover: {
            title: 'Guía Interactiva en Preparación',
            description: 'La guía interactiva para esta sección se encuentra en proceso de implementación. Muy pronto estará disponible para este módulo operativo.',
            doneBtnText: 'Entendido'
          }
        }
      ]
    });
    driverObj.drive();
  }

  /**
   * Helper para abrir acordeones del sidebar sin cerrarlos por error.
   * Si existe y NO tiene la clase lap-sidebar-master-header--open, ejecuta .click()
   * y espera mediante sondeo (máximo ~1 s) a que aparezca su .lap-sidebar-nested-container hermano.
   */
  private async asegurarAcordeonAbierto(selectorBoton: string): Promise<void> {
    const btn = document.querySelector<HTMLButtonElement>(selectorBoton);
    if (!btn) {
      return;
    }

    if (!btn.classList.contains('lap-sidebar-master-header--open')) {
      btn.click();

      const selectorHermano = `${selectorBoton} + .lap-sidebar-nested-container`;
      const inicio = Date.now();
      while (Date.now() - inicio < 1000) {
        if (document.querySelector(selectorHermano)) {
          break;
        }
        await new Promise(r => setTimeout(r, 50));
      }

      // Pequeño margen para que termine el renderizado y animación
      await new Promise(r => setTimeout(r, 100));
    }
  }

  private esperarElemento(selector: string, timeoutMs: number): Promise<Element | null> {
    return new Promise(resolve => {
      const el = document.querySelector(selector);
      if (el) {
        return resolve(el);
      }

      const start = Date.now();
      const interval = setInterval(() => {
        const found = document.querySelector(selector);
        if (found) {
          clearInterval(interval);
          resolve(found);
        } else if (Date.now() - start >= timeoutMs) {
          clearInterval(interval);
          resolve(null);
        }
      }, 50);
    });
  }
}
