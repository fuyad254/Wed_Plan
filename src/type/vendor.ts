// Shape of the data returned by GET /api/vendor/overview/:vendorId.
export interface IVendorDashboardOverview {
  serviceCount: number;
  activeServiceCount: number;
  pendingServiceCount: number;
  acceptedServiceCount: number;
  subscriptionPlan: string;
}
