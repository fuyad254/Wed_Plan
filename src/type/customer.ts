// Shape of the data returned by GET /api/customer/overview/:customerId.
export interface ICustomerDashboardOverview {
  bookingCount: number;
  pendingBookingCount: number;
  acceptedBookingCount: number;
  rejectedBookingCount: number;
}
