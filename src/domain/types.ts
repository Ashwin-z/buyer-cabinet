/** Форма данных совпадает с учебным order.json. Деньги — целые копейки. */
export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: string;
}

export interface Order {
  number: string;
  totalCount: number;
  totalKopecks: number;
  payer: { name: string; inn: string; kpp: string; address: string; email: string; note: string };
  invoice: { number: string; filename: string; note: string };
  items: OrderItem[];
}

/** Позиция, у которой есть предложение: цена и сумма гарантированно известны. */
export interface PricedItem extends OrderItem {
  supplierName: string;
  unitPriceKopecks: number;
  lineTotalKopecks: number;
}
