import { Branch, Company } from '../types';

export interface CrossBranchStockItem {
  id: string;
  branchId: string;
  branchName: string;
  branchCode: string;
  sku: string;
  name: string;
  unit: string;
  currentStock: number;
  minThreshold: number;
  suggestedReorderQty: number;
  unitCost: number;
  supplier: string;
  linkedDashboardInventoryId?: string;
}

export function buildCrossBranchStockCatalog(company: Company): CrossBranchStockItem[] {
  const branches: Branch[] =
    company.branches && company.branches.length > 0
      ? company.branches
      : [
          {
            id: 'default_hq',
            name: 'Head Office',
            location: company.location,
            state: company.location,
            code: 'HQ-01',
            isHeadOffice: true,
            phone: '',
            managerName: 'Branch Manager',
          },
        ];

  const templates: {
    sku: string;
    name: string;
    unit: string;
    unitCost: number;
    supplier: string;
    minThreshold: number;
    suggestedReorderQty: number;
    stockByBranchIdx: number[];
    linkedId?: string;
  }[] = [
    {
      sku: 'SKU-1042',
      name: 'Dangote Sugar 50kg (Sacks)',
      unit: 'units',
      unitCost: 68500,
      supplier: 'Dangote Sugar Refinery',
      minThreshold: 25,
      suggestedReorderQty: 50,
      stockByBranchIdx: [6, 14, 34, 8],
      linkedId: 'inv_1',
    },
    {
      sku: 'SKU-2088',
      name: 'Golden Penny Veg Oil 5L',
      unit: 'cartons',
      unitCost: 42000,
      supplier: 'FMN Agro Distribution',
      minThreshold: 30,
      suggestedReorderQty: 40,
      stockByBranchIdx: [11, 8, 22, 42],
      linkedId: 'inv_2',
    },
    {
      sku: 'SKU-3190',
      name: 'Peak Milk Powder 400g Tin',
      unit: 'units',
      unitCost: 3750,
      supplier: 'FrieslandCampina Depot',
      minThreshold: 40,
      suggestedReorderQty: 80,
      stockByBranchIdx: [148, 18, 52, 19],
      linkedId: 'inv_3',
    },
    {
      sku: 'SKU-4412',
      name: 'Indomie Instant Noodles Carton',
      unit: 'cartons',
      unitCost: 7000,
      supplier: 'Dufil Prima Foods',
      minThreshold: 35,
      suggestedReorderQty: 60,
      stockByBranchIdx: [94, 46, 12, 27],
      linkedId: 'inv_4',
    },
  ];

  const items: CrossBranchStockItem[] = [];

  branches.forEach((b, bIdx) => {
    templates.forEach((tpl) => {
      const currentStock =
        tpl.stockByBranchIdx[bIdx % tpl.stockByBranchIdx.length] ?? 12;
      items.push({
        id: `${company.id}::${b.id}::${tpl.sku}`,
        branchId: b.id,
        branchName: b.name,
        branchCode: b.code,
        sku: tpl.sku,
        name: tpl.name,
        unit: tpl.unit,
        currentStock,
        minThreshold: tpl.minThreshold,
        suggestedReorderQty: tpl.suggestedReorderQty,
        unitCost: tpl.unitCost,
        supplier: tpl.supplier,
        linkedDashboardInventoryId: bIdx === 0 ? tpl.linkedId : undefined,
      });
    });
  });

  return items;
}
