export const CategoryNames = [
  'Metals',
  'Plastics',
  'Paper',
  'Glass',
  'E-Waste',
  'Batteries',
  'Cable Scrap',
  'Rubber',
  'Wood',
  'Construction Waste',
  'Hazardous Waste',
] as const;

export type Category = (typeof CategoryNames)[number];
export type DemandLevel = 'High' | 'Medium' | 'Low';
export type HazardLevel = 'None' | 'Low' | 'Medium' | 'High';
export type PriceTrend = 'up' | 'down' | 'stable';

export interface Material {
  id: string;
  name: string;
  category: Category;
  subcategory: string;
  grade: string;
  description: string;
  estimatedPrice: number;
  unit: string;
  demand: DemandLevel;
  popularity: number;
  aiSupported: boolean;
  recyclablePercent: number;
  hazardLevel: HazardLevel;
  carbonSavings: number;
  monthlyCollection: number;
  priceTrend: PriceTrend;
  priceHistory: number[];
  tags: string[];
  isFavorite: boolean;
  addedDate: string;
  imageUrl: string;
}

const materialImageMap: Record<string, string> = {
  'Copper Wire (Bare)': 'https://images.unsplash.com/photo-1590487988256-9ed24133863e?auto=format&fit=crop&w=400&q=80',
  'Heavy Melting Steel (HMS 1)': 'https://images.unsplash.com/photo-1576224488831-c880175b2b4e?auto=format&fit=crop&w=400&q=80',
  'Aluminium Cans (UBC)': 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=400&q=80',
  'Brass Fittings': 'https://images.unsplash.com/photo-1605557626697-2e87166d88f9?auto=format&fit=crop&w=400&q=80',
  'Stainless Steel 304': 'https://images.unsplash.com/photo-1535813547-99c456a41d4a?auto=format&fit=crop&w=400&q=80',
  'Cast Iron Scrap': 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80',

  'PET Bottles (Clear)': 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=400&q=80',
  'HDPE Pipes': 'https://images.unsplash.com/photo-1526951914846-7a95961d7615?auto=format&fit=crop&w=400&q=80',
  'PVC Cables': 'https://images.unsplash.com/photo-1601597111158-2fceff270190?auto=format&fit=crop&w=400&q=80',
  'PP Woven Sacks': 'https://images.unsplash.com/photo-1605600611280-146e6889be48?auto=format&fit=crop&w=400&q=80',
  'LDPE Films': 'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=400&q=80',
  'ABS Plastic Scrap': 'https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?auto=format&fit=crop&w=400&q=80',

  'Corrugated Cardboard (OCC)': 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=400&q=80',
  'Old Newspaper (ONP)': 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=400&q=80',
  'Sorted Office Paper (SOP)': 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=400&q=80',
  'Kraft Paper Bags': 'https://images.unsplash.com/photo-1614354593675-d97ff78a1a98?auto=format&fit=crop&w=400&q=80',

  'Clear Glass Cullet': 'https://images.unsplash.com/photo-1613243555988-441166d4d6fd?auto=format&fit=crop&w=400&q=80',
  'Amber Glass Bottles': 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=400&q=80',
  'Green Glass Bottles': 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=400&q=80',
  'Mixed Broken Glass': 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=400&q=80',

  'Laptops (Complete)': 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=400&q=80',
  'Motherboards (High Yield)': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80',
  'Mobile Phones (No Battery)': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80',
  'CRT Monitors': 'https://images.unsplash.com/photo-1551645121-d1034da75057?auto=format&fit=crop&w=400&q=80',
  'Low Grade PCBs': 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=400&q=80',
  'Server Racks': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=80',
  'Printed Circuit Boards (Mid)': 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=400&q=80',
  'Hard Drives (HDD)': 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=400&q=80',
  'Solid State Drives (SSD)': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=400&q=80',
  'Power Supplies (PSU)': 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=400&q=80',
  'Telecom Equipment': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80',

  'Lead-Acid Batteries (Auto)': 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=400&q=80',
  'Lithium-Ion Batteries (NMC)': 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=400&q=80',
  'Dry Cell Batteries': 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=400&q=80',
  'Inverter Batteries (Tubular)': 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=400&q=80',
  'Lithium Polymer Cells': 'https://images.unsplash.com/photo-1548215501-a675037d8050?auto=format&fit=crop&w=400&q=80',

  'Copper Cable (Armoured)': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=80',
  'Aluminium Cable (ACSR)': 'https://images.unsplash.com/photo-1601597111158-2fceff270190?auto=format&fit=crop&w=400&q=80',
  'Data Cables (Cat 6)': 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=400&q=80',

  'Truck Tyres': 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&w=400&q=80',
  'Car Tyres': 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&w=400&q=80',
  'Industrial Rubber Conveyors': 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=400&q=80',
  'EPDM Rubber Scrap': 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=400&q=80',

  'Wooden Pallets': 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80',
  'Plywood Scrap': 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=400&q=80',
  'Sawdust & Shavings': 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=400&q=80',

  'Crushed Concrete': 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=400&q=80',
  'Red Bricks (Whole)': 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80',
  'Mixed C&D Debris': 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=400&q=80',

  'Used Engine Oil': 'https://images.unsplash.com/photo-1584267326895-d88985f71d3d?auto=format&fit=crop&w=400&q=80',
  'Industrial Solvents': 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?auto=format&fit=crop&w=400&q=80',
  'Paint Sludge': 'https://images.unsplash.com/photo-1584267326895-d88985f71d3d?auto=format&fit=crop&w=400&q=80',
  'Medical Waste (Sharps)': 'https://images.unsplash.com/photo-1584267326895-d88985f71d3d?auto=format&fit=crop&w=400&q=80',
  'Asbestos Insulation': 'https://images.unsplash.com/photo-1584267326895-d88985f71d3d?auto=format&fit=crop&w=400&q=80',
  'Fluorescent Tubes': 'https://images.unsplash.com/photo-1584267326895-d88985f71d3d?auto=format&fit=crop&w=400&q=80',

  'Aluminium Extrusions': 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80',
  'PET Preforms': 'https://images.unsplash.com/photo-1526951914846-7a95961d7615?auto=format&fit=crop&w=400&q=80',
  'Copper Radiators': 'https://images.unsplash.com/photo-1590487988256-9ed24133863e?auto=format&fit=crop&w=400&q=80',
  'Steel Drums (200L)': 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80',
  'Tinned Copper Wire': 'https://images.unsplash.com/photo-1590487988256-9ed24133863e?auto=format&fit=crop&w=400&q=80',
};

const categoryFallbackImages: Record<Category, string> = {
  Metals: 'https://images.unsplash.com/photo-1533038590840-1cde6b66b706?auto=format&fit=crop&w=600&q=80',
  Plastics: 'https://images.unsplash.com/photo-1526951914846-7a95961d7615?auto=format&fit=crop&w=600&q=80',
  Paper: 'https://images.unsplash.com/photo-1603481588273-2f908a9a7a1b?auto=format&fit=crop&w=600&q=80',
  Glass: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=600&q=80',
  'E-Waste': 'https://images.unsplash.com/photo-1563770660941-20978e870e26?auto=format&fit=crop&w=600&q=80',
  Batteries: 'https://images.unsplash.com/photo-1548215501-a675037d8050?auto=format&fit=crop&w=600&q=80',
  'Cable Scrap': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
  Rubber: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=600&q=80',
  Wood: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=600&q=80',
  'Construction Waste': 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80',
  'Hazardous Waste': 'https://images.unsplash.com/photo-1584267326895-d88985f71d3d?auto=format&fit=crop&w=600&q=80',
};

const generatePriceHistory = (
  basePrice: number,
  trend: PriceTrend,
): number[] => {
  let currentPrice =
    basePrice *
    (trend === 'up'
      ? 0.8
      : trend === 'down'
        ? 1.2
        : 0.95);

  const history: number[] = [];

  for (let index = 0; index < 12; index += 1) {
    const volatility = basePrice * 0.05;
    const change = (Math.random() - 0.5) * volatility;

    if (trend === 'up') {
      currentPrice += Math.abs(change) + basePrice * 0.02;
    } else if (trend === 'down') {
      currentPrice -= Math.abs(change) + basePrice * 0.02;
    } else {
      currentPrice += change;
    }

    history.push(Math.max(1, Math.round(currentPrice)));
  }

  return history;
};

const baseMaterials = [
  {
    name: 'Copper Wire (Bare)',
    category: 'Metals',
    subcategory: 'Copper',
    grade: 'Grade A',
    basePrice: 720,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Heavy Melting Steel (HMS 1)',
    category: 'Metals',
    subcategory: 'Steel',
    grade: 'HMS 1',
    basePrice: 35,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Aluminium Cans (UBC)',
    category: 'Metals',
    subcategory: 'Aluminium',
    grade: 'Clean',
    basePrice: 110,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Brass Fittings',
    category: 'Metals',
    subcategory: 'Brass',
    grade: 'Mixed',
    basePrice: 420,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'Stainless Steel 304',
    category: 'Metals',
    subcategory: 'Steel',
    grade: 'SS304',
    basePrice: 125,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Cast Iron Scrap',
    category: 'Metals',
    subcategory: 'Iron',
    grade: 'Mixed',
    basePrice: 42,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'PET Bottles (Clear)',
    category: 'Plastics',
    subcategory: 'PET',
    grade: 'Grade A',
    basePrice: 38,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'HDPE Pipes',
    category: 'Plastics',
    subcategory: 'HDPE',
    grade: 'Industrial',
    basePrice: 45,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'PVC Cables',
    category: 'Plastics',
    subcategory: 'PVC',
    grade: 'Mixed',
    basePrice: 28,
    hazard: 'Low',
    ai: false,
  },
  {
    name: 'PP Woven Sacks',
    category: 'Plastics',
    subcategory: 'PP',
    grade: 'Clean',
    basePrice: 30,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'LDPE Films',
    category: 'Plastics',
    subcategory: 'LDPE',
    grade: 'Clean',
    basePrice: 35,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'ABS Plastic Scrap',
    category: 'Plastics',
    subcategory: 'ABS',
    grade: 'Mixed',
    basePrice: 55,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'Corrugated Cardboard (OCC)',
    category: 'Paper',
    subcategory: 'Cardboard',
    grade: 'Grade A',
    basePrice: 14,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Old Newspaper (ONP)',
    category: 'Paper',
    subcategory: 'Newspaper',
    grade: 'Clean',
    basePrice: 16,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Sorted Office Paper (SOP)',
    category: 'Paper',
    subcategory: 'Office Paper',
    grade: 'High Grade',
    basePrice: 22,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Kraft Paper Bags',
    category: 'Paper',
    subcategory: 'Kraft Paper',
    grade: 'Mixed',
    basePrice: 15,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'Clear Glass Cullet',
    category: 'Glass',
    subcategory: 'Clear Glass',
    grade: 'Clean',
    basePrice: 4,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Amber Glass Bottles',
    category: 'Glass',
    subcategory: 'Coloured Glass',
    grade: 'Mixed',
    basePrice: 3,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Green Glass Bottles',
    category: 'Glass',
    subcategory: 'Coloured Glass',
    grade: 'Mixed',
    basePrice: 3,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Mixed Broken Glass',
    category: 'Glass',
    subcategory: 'Mixed',
    grade: 'Low Grade',
    basePrice: 2,
    hazard: 'Low',
    ai: false,
  },
  {
    name: 'Laptops (Complete)',
    category: 'E-Waste',
    subcategory: 'Computers',
    grade: 'Working/Non-working',
    basePrice: 350,
    hazard: 'Low',
    ai: true,
  },
  {
    name: 'Motherboards (High Yield)',
    category: 'E-Waste',
    subcategory: 'PCBs',
    grade: 'Grade A',
    basePrice: 850,
    hazard: 'Medium',
    ai: true,
  },
  {
    name: 'Mobile Phones (No Battery)',
    category: 'E-Waste',
    subcategory: 'Phones',
    grade: 'Mixed',
    basePrice: 1200,
    hazard: 'Low',
    ai: true,
  },
  {
    name: 'CRT Monitors',
    category: 'E-Waste',
    subcategory: 'Displays',
    grade: 'Intact',
    basePrice: 15,
    hazard: 'High',
    ai: false,
  },
  {
    name: 'Low Grade PCBs',
    category: 'E-Waste',
    subcategory: 'PCBs',
    grade: 'Grade C',
    basePrice: 120,
    hazard: 'Medium',
    ai: false,
  },
  {
    name: 'Server Racks',
    category: 'E-Waste',
    subcategory: 'Enterprise',
    grade: 'Mixed',
    basePrice: 150,
    hazard: 'Low',
    ai: true,
  },
  {
    name: 'Lead-Acid Batteries (Auto)',
    category: 'Batteries',
    subcategory: 'Lead-Acid',
    grade: 'Intact',
    basePrice: 95,
    hazard: 'High',
    ai: true,
  },
  {
    name: 'Lithium-Ion Batteries (NMC)',
    category: 'Batteries',
    subcategory: 'Li-Ion',
    grade: 'Mixed',
    basePrice: 180,
    hazard: 'High',
    ai: false,
  },
  {
    name: 'Dry Cell Batteries',
    category: 'Batteries',
    subcategory: 'Alkaline',
    grade: 'Mixed',
    basePrice: 10,
    hazard: 'Medium',
    ai: false,
  },
  {
    name: 'Inverter Batteries (Tubular)',
    category: 'Batteries',
    subcategory: 'Lead-Acid',
    grade: 'Intact',
    basePrice: 105,
    hazard: 'High',
    ai: true,
  },
  {
    name: 'Copper Cable (Armoured)',
    category: 'Cable Scrap',
    subcategory: 'Copper',
    grade: 'Heavy',
    basePrice: 450,
    hazard: 'Low',
    ai: true,
  },
  {
    name: 'Aluminium Cable (ACSR)',
    category: 'Cable Scrap',
    subcategory: 'Aluminium',
    grade: 'Mixed',
    basePrice: 85,
    hazard: 'Low',
    ai: false,
  },
  {
    name: 'Data Cables (Cat 6)',
    category: 'Cable Scrap',
    subcategory: 'Copper/Plastic',
    grade: 'Mixed',
    basePrice: 120,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Truck Tyres',
    category: 'Rubber',
    subcategory: 'Tyres',
    grade: 'TBR',
    basePrice: 8,
    hazard: 'Low',
    ai: true,
  },
  {
    name: 'Car Tyres',
    category: 'Rubber',
    subcategory: 'Tyres',
    grade: 'PCR',
    basePrice: 6,
    hazard: 'Low',
    ai: true,
  },
  {
    name: 'Industrial Rubber Conveyors',
    category: 'Rubber',
    subcategory: 'Industrial',
    grade: 'Mixed',
    basePrice: 5,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'EPDM Rubber Scrap',
    category: 'Rubber',
    subcategory: 'Specialty',
    grade: 'Clean',
    basePrice: 12,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'Wooden Pallets',
    category: 'Wood',
    subcategory: 'Pallets',
    grade: 'Reusable',
    basePrice: 4,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Plywood Scrap',
    category: 'Wood',
    subcategory: 'Plywood',
    grade: 'Mixed',
    basePrice: 2,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'Sawdust & Shavings',
    category: 'Wood',
    subcategory: 'Byproduct',
    grade: 'Clean',
    basePrice: 1,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'Crushed Concrete',
    category: 'Construction Waste',
    subcategory: 'Concrete',
    grade: 'Aggregates',
    basePrice: 1.5,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'Red Bricks (Whole)',
    category: 'Construction Waste',
    subcategory: 'Bricks',
    grade: 'Reusable',
    basePrice: 2,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'Mixed C&D Debris',
    category: 'Construction Waste',
    subcategory: 'Mixed',
    grade: 'Unsorted',
    basePrice: 0.5,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Used Engine Oil',
    category: 'Hazardous Waste',
    subcategory: 'Oils',
    grade: 'Bulk',
    basePrice: 12,
    hazard: 'High',
    ai: false,
  },
  {
    name: 'Industrial Solvents',
    category: 'Hazardous Waste',
    subcategory: 'Chemicals',
    grade: 'Mixed',
    basePrice: 25,
    hazard: 'High',
    ai: false,
  },
  {
    name: 'Paint Sludge',
    category: 'Hazardous Waste',
    subcategory: 'Sludge',
    grade: 'Mixed',
    basePrice: 5,
    hazard: 'High',
    ai: false,
  },
  {
    name: 'Medical Waste (Sharps)',
    category: 'Hazardous Waste',
    subcategory: 'Biomedical',
    grade: 'Regulated',
    basePrice: 0,
    hazard: 'High',
    ai: false,
  },
  {
    name: 'Asbestos Insulation',
    category: 'Hazardous Waste',
    subcategory: 'Asbestos',
    grade: 'Regulated',
    basePrice: 0,
    hazard: 'High',
    ai: false,
  },
  {
    name: 'Fluorescent Tubes',
    category: 'Hazardous Waste',
    subcategory: 'Lamps',
    grade: 'Intact',
    basePrice: 0,
    hazard: 'High',
    ai: false,
  },
  {
    name: 'Aluminium Extrusions',
    category: 'Metals',
    subcategory: 'Aluminium',
    grade: 'Clean',
    basePrice: 145,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'PET Preforms',
    category: 'Plastics',
    subcategory: 'PET',
    grade: 'Clean',
    basePrice: 42,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Printed Circuit Boards (Mid)',
    category: 'E-Waste',
    subcategory: 'PCBs',
    grade: 'Grade B',
    basePrice: 450,
    hazard: 'Medium',
    ai: true,
  },
  {
    name: 'Copper Radiators',
    category: 'Metals',
    subcategory: 'Copper',
    grade: 'Mixed',
    basePrice: 380,
    hazard: 'None',
    ai: true,
  },
  {
    name: 'Steel Drums (200L)',
    category: 'Metals',
    subcategory: 'Steel',
    grade: 'Clean',
    basePrice: 40,
    hazard: 'None',
    ai: false,
  },
  {
    name: 'Lithium Polymer Cells',
    category: 'Batteries',
    subcategory: 'Li-Po',
    grade: 'Swollen/Dead',
    basePrice: 110,
    hazard: 'High',
    ai: false,
  },
  {
    name: 'Hard Drives (HDD)',
    category: 'E-Waste',
    subcategory: 'Storage',
    grade: 'Intact',
    basePrice: 85,
    hazard: 'Low',
    ai: true,
  },
  {
    name: 'Solid State Drives (SSD)',
    category: 'E-Waste',
    subcategory: 'Storage',
    grade: 'Intact',
    basePrice: 150,
    hazard: 'Low',
    ai: true,
  },
  {
    name: 'Power Supplies (PSU)',
    category: 'E-Waste',
    subcategory: 'Components',
    grade: 'Mixed',
    basePrice: 65,
    hazard: 'Low',
    ai: false,
  },
  {
    name: 'Telecom Equipment',
    category: 'E-Waste',
    subcategory: 'Enterprise',
    grade: 'Mixed',
    basePrice: 220,
    hazard: 'Low',
    ai: true,
  },
  {
    name: 'Tinned Copper Wire',
    category: 'Metals',
    subcategory: 'Copper',
    grade: 'Grade B',
    basePrice: 650,
    hazard: 'None',
    ai: true,
  },
] as const;

export const mockMaterials: Material[] = baseMaterials.map(
  (material, index) => {
    const popularity = Math.floor(Math.random() * 80) + 20;

    const demand: DemandLevel =
      popularity > 80
        ? 'High'
        : popularity > 50
          ? 'Medium'
          : 'Low';

    const priceTrend = ['up', 'down', 'stable'][
      Math.floor(Math.random() * 3)
    ] as PriceTrend;

    const tags: string[] = [];

    if (popularity > 80) {
      tags.push('trending');
    }

    if (material.basePrice > 100) {
      tags.push('high-value');
    }

    if (priceTrend === 'up') {
      tags.push('rising-prices');
    }

    if (material.ai) {
      tags.push('ai-detectable');
    }

    if (
      material.hazard === 'High' ||
      material.hazard === 'Medium'
    ) {
      tags.push('hazardous');
    }

    if (
      material.category === 'Construction Waste' ||
      material.category === 'Hazardous Waste'
    ) {
      tags.push('industrial');
    }

    if (
      material.category === 'Paper' ||
      material.category === 'Glass' ||
      material.category === 'Plastics'
    ) {
      tags.push('residential');
    }

    if (
      Math.random() > 0.7 &&
      !tags.includes('most-recycled')
    ) {
      tags.push('most-recycled');
    }

    const category = material.category as Category;

    const imageUrl =
      materialImageMap[material.name] ??
      categoryFallbackImages[category];

    return {
      id: `MAT-${1000 + index}`,
      name: material.name,
      category,
      subcategory: material.subcategory,
      grade: material.grade,
      description: `High-quality ${material.name.toLowerCase()} sourced from verified vendors. Ideal for large-scale recycling and secondary manufacturing processes.`,
      estimatedPrice: material.basePrice,
      unit: 'kg',
      demand,
      popularity,
      aiSupported: material.ai,
      recyclablePercent:
        Math.floor(Math.random() * 40) + 60,
      hazardLevel: material.hazard as HazardLevel,
      carbonSavings:
        Math.floor(Math.random() * 500) + 50,
      monthlyCollection:
        Math.floor(Math.random() * 2000) + 100,
      priceTrend,
      priceHistory: generatePriceHistory(
        material.basePrice,
        priceTrend,
      ),
      tags,
      isFavorite: Math.random() > 0.8,
      addedDate: new Date(
        Date.now() -
          Math.floor(Math.random() * 10000000000),
      ).toISOString(),
      imageUrl,
    };
  },
);