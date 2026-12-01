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
