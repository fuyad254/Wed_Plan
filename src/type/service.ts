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
  // CHANGED: boolean flag stored in the database for the availability toggle.
  isAvailable?: boolean;
  // CHANGED: boolean flag loaded from the database for the admin on/off switch.
  isActive?: boolean;
  // CHANGED: optional note stored when an admin rejects a service.
  rejectionReason?: string;
  
}
