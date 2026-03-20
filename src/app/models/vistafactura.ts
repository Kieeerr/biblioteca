export interface VistaFactura {
  ventaID: number;
  fecha: string;
  clienteID: number;
  nombreCliente: string;
  correoCliente: string;
  metodoPago: string;
  totalFactura: number;
  detalleID: number;
  libroID: number;
  tituloLibro: string;
  autorLibro: string;
  generoLibro: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}
