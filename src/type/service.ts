export interface IService {
  _id?: string;
  id?: string;
  vendorId: string;
  vendorName?: string;
  vendorEmail?: string;
  createdAt: string;
  updatedAt?: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  image: string;
  status: string;
  available?: boolean;
}
