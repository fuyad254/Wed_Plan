// Shape of the data returned by GET /api/admin/overview.
export interface IAdminDashboardOverview {
  allRegisteredUser: number;
  vendorsCount: number;
  customersCount: number;
  allService: number;
  pendingServiceCount: number;
  allTransaction: number;
}
