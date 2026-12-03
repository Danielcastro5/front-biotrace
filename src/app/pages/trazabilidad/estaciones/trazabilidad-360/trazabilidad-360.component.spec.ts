import '@angular/compiler';
import { Injector, runInInjectionContext, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../../../core/services/auth.service';
import { TraceabilityDataService } from '../../../../core/services/traceability-data.service';
import { Trazabilidad360Component } from './trazabilidad-360.component';

function createComponent() {
  const dataService = new TraceabilityDataService();
  dataService.pedidos.set([
    {
      id: 'PED-1',
      numeroPedido: 'PED-2026-001',
      clienteId: 'CLI-1',
      clienteNombre: 'Dermocosmética San Ángel',
      productoId: 'PROD-1',
      productoNombre: 'Sérum Facial Ácido Hialurónico 2%',
      loteAsignado: 'LOT-SH-2026-001',
      cantidadUnidades: 500,
      tamanoLoteKg: 100,
      fechaPedido: '2026-05-01',
      fechaEntregaRequerida: '2026-05-20',
      estado: 'Despachado (Salida Autorizada)',
      numeroGuiaDespacho: 'GUIA-001'
    }
  ]);

  const route = { queryParams: of({}) };
  const auth = { currentUser: signal({ id: '1', email: 'qa@biotrace.com', name: 'Dra. Elena Ramírez', role: 'CALIDAD', station: 'QC' }) };

  const injector = Injector.create({
    providers: [
      { provide: TraceabilityDataService, useValue: dataService },
      { provide: ActivatedRoute, useValue: route },
      { provide: AuthService, useValue: auth }
    ]
  });

  return runInInjectionContext(injector, () => new Trazabilidad360Component());
}

describe('Trazabilidad360Component impresión', () => {
  const originalWindow = (globalThis as any).window;
  const originalDocument = (globalThis as any).document;

  afterEach(() => {
    vi.restoreAllMocks();
    (globalThis as any).window = originalWindow;
    (globalThis as any).document = originalDocument;
  });

  it('no imprime si no hay una cadena de trazabilidad activa', () => {
    const component = createComponent();
    const printSpy = vi.fn();
    (globalThis as any).window = { print: printSpy };

    component.imprimirReporte();

    expect(component.activeChain()).toBeNull();
    expect(printSpy).not.toHaveBeenCalled();
  });

  it('rastrea el pedido y configura el título del documento antes de imprimir', () => {
    const component = createComponent();
    const printSpy = vi.fn();
    (globalThis as any).window = { print: printSpy };
    (globalThis as any).document = { title: 'BioTrace' };

    component.seleccionarCaso('PED-2026-001');
    expect(component.activeChain()?.pedido.loteAsignado).toBe('LOT-SH-2026-001');
    expect(component.currentUserName()).toBe('Dra. Elena Ramírez');

    component.imprimirReporte();

    expect(printSpy).toHaveBeenCalledTimes(1);
    expect((globalThis as any).document.title).toBe('Trazabilidad-360-PED-2026-001-LOT-SH-2026-001');
  });
});
