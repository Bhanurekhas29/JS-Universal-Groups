import {
  Truck, Warehouse, Forklift, Package, Car, Bus, ChefHat, UtensilsCrossed, Coffee, Soup, UserCog, Wrench, Hammer, Plug, Zap, Flame, Fan,
  HardHat, Factory, Cog, BriefcaseMedical, Stethoscope, HeartPulse, Pill, Baby, BedDouble, Store, Building2, SprayCan, ShieldCheck, Laptop,
  GraduationCap, Wheat, Tractor, Shirt, Scissors, PaintRoller, Plane, Ship, Users, Briefcase, ShoppingCart, Pickaxe, Droplets, Anchor,
  ListChecks, FolderOpen, ClipboardCheck, PlaneTakeoff, FileCheck, Globe, Stamp, Handshake, HandHeart,
} from 'lucide-react';

// Icons the admin can pick for Job Categories cards. Keys must match backend/config/job_icons.php.
export const JOB_ICONS = {
  truck: { label: 'Truck', Icon: Truck }, warehouse: { label: 'Warehouse', Icon: Warehouse }, forklift: { label: 'Forklift', Icon: Forklift },
  package: { label: 'Package', Icon: Package }, car: { label: 'Car', Icon: Car }, bus: { label: 'Bus', Icon: Bus },
  chef: { label: 'Chef', Icon: ChefHat }, utensils: { label: 'Kitchen', Icon: UtensilsCrossed }, coffee: { label: 'Coffee', Icon: Coffee }, soup: { label: 'Food', Icon: Soup },
  technical: { label: 'Technical expert', Icon: UserCog }, wrench: { label: 'Tools', Icon: Wrench }, hammer: { label: 'Hammer', Icon: Hammer },
  plug: { label: 'Electrician', Icon: Plug }, zap: { label: 'Electrical', Icon: Zap }, flame: { label: 'Welding', Icon: Flame }, fan: { label: 'HVAC', Icon: Fan },
  hardhat: { label: 'Construction', Icon: HardHat }, factory: { label: 'Factory', Icon: Factory }, cog: { label: 'Machinery', Icon: Cog },
  nurse: { label: 'Nurse', Icon: BriefcaseMedical }, stethoscope: { label: 'Doctor', Icon: Stethoscope }, heart: { label: 'Care', Icon: HeartPulse },
  pill: { label: 'Pharmacy', Icon: Pill }, baby: { label: 'Childcare', Icon: Baby }, hotel: { label: 'Hotel', Icon: BedDouble }, store: { label: 'Retail', Icon: Store },
  building: { label: 'Building', Icon: Building2 }, cleaning: { label: 'Cleaning', Icon: SprayCan }, security: { label: 'Security', Icon: ShieldCheck },
  laptop: { label: 'Office / IT', Icon: Laptop }, graduation: { label: 'Education', Icon: GraduationCap }, farm: { label: 'Farming', Icon: Wheat },
  tractor: { label: 'Tractor', Icon: Tractor }, shirt: { label: 'Tailoring', Icon: Shirt }, scissors: { label: 'Salon', Icon: Scissors },
  paint: { label: 'Painting', Icon: PaintRoller }, plane: { label: 'Aviation', Icon: Plane }, ship: { label: 'Shipping', Icon: Ship },
  users: { label: 'Team', Icon: Users }, briefcase: { label: 'Business', Icon: Briefcase }, cart: { label: 'Sales', Icon: ShoppingCart },
  pickaxe: { label: 'Mining', Icon: Pickaxe }, droplets: { label: 'Plumbing', Icon: Droplets }, anchor: { label: 'Marine', Icon: Anchor },
  checklist: { label: 'Checklist', Icon: ListChecks }, folder: { label: 'Documents folder', Icon: FolderOpen }, clipboard: { label: 'Approval', Icon: ClipboardCheck },
  takeoff: { label: 'Take-off', Icon: PlaneTakeoff }, filecheck: { label: 'Verified file', Icon: FileCheck }, globe: { label: 'Globe', Icon: Globe },
  stamp: { label: 'Stamp', Icon: Stamp }, handshake: { label: 'Agreement', Icon: Handshake }, handheart: { label: 'Charity', Icon: HandHeart },
};
export const JOB_ICON_KEYS = Object.keys(JOB_ICONS);

export function JobIcon({ name, size = 28, ...rest }) {
  const Icon = (JOB_ICONS[name] || JOB_ICONS.briefcase).Icon;
  return <Icon size={size} aria-hidden="true" {...rest} />;
}
