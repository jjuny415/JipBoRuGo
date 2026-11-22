export type TourMateType = "동네 선배" | "실거주자" | "동네 선배/실거주자";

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
