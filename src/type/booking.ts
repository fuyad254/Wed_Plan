export interface IBooking {
    serviceId:string
      vendorId: string
      customerId?: string
      customerEmail?: string
      serviceName: string
      price: number
      eventLocation: string
      bookingDate : string
      message?: string
      status: string
      createdAt: string
}