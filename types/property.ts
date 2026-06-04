export type TourMateType = "공인중개사" | "실거주자" | "공인중개사/실거주자";

export type PropertyStatus = "recruiting" | "closed";

export interface Property {
  id: string;
  name: string;
  households: string;
  completedYear: string;
  tourUnit: string;
  tourMate: TourMateType;
  imageUrl: string;
  status: PropertyStatus;
  district: string;
}
