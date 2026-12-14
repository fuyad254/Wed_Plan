'use server'
import { IService } from "@/type/service";
import { authProtect } from "./authProtect/action";
import { updateDataType } from "@/app/dashboard/vendor/services/components/vendor-services";
import { IBooking } from "@/type/booking";

const url = process.env.BACKEND_URL || "http://localhost:5000";


export const allServices = async (query = "") => {
    const res = await fetch(`${url}/api/services?${query}`, {
        // cache: "force-cache",
    });
    return res.json();
}

// get letest service for homepage (public; no auth required)
export const getLetestService = async()=>{
    const response = await fetch(`${url}/api/services/letest`, {
        cache: "no-store",
    });
    if (!response.ok) return [];
    return response.json().catch(() => []);
}

export const getServiceDtailsByID = async(serviceId:string)=>{
    const response = await fetch(`${url}/api/services/${serviceId}`, {
        cache: "no-store",
    });
    if (!response.ok) return null;
    return response.json().catch(() => null);
}

//vendor get dashboard overview data
export const getVendorDashboardOverviewByID= async(vendorId: string | undefined)=>{
    const response = await authProtect(`${url}/api/vendor/overview/${vendorId}`, "GET");
    return response.json();
}

//customer get dashboard overview data
export const getCustomerDashboardOverviewByID= async(customerId: string | undefined)=>{
    const response = await authProtect(`${url}/api/customer/overview/${customerId}`, "GET");
    return response.json();
}

//admin get dashboard overview data
export const getAdminDashboardOverviewByID= async()=>{
    const response = await authProtect(`${url}/api/admin/overview`, "GET");
    return response.json();
}


export const getBookingOnCostomerDashboard= async(custometId:string | undefined)=>{
    const response = await authProtect(`${url}/api/customer/bookings/${custometId}`, "GET");
    return response.json();
}



export const getServices = async (vendorId: string | undefined) => {
    const response = await authProtect(`${url}/api/vendor/services/${vendorId}`, "GET");
    return response.json();
}


export const createService =async (data:IService)=> {
    const response = await authProtect(`${url}/add-service`, "POST", data);
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            typeof result?.error === "string"
                ? result.error
                : "Unable to save the service. Please try again.",
        );
    }

    return result;
}

//check add service count for vendor
export const countAddServiceForVendor= async (vendorId: string | undefined)=>{
    const response = await authProtect (`${url}/api/services/count/${vendorId}`, "GET")
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            typeof result?.error === "string"
                ? result.error
                : "Unable to check your plan limit. Please try again.",
        );
    }

    return result;
}



export const cencelBookingFormCustomerDashboard= async (bookingId: string | undefined)  => {
    const response = await authProtect(`${url}/api/customer/booking/${bookingId}`, "DELETE");

    // CHANGED: tolerate empty (204) responses and surface real HTTP errors.
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            typeof data?.error === "string"
                ? data.error
                : "Unable to cancel this booking. Please try again.",
        );
    }

    return data;
}


export const createBookingRequest = async (data:IBooking)=>{
    const response = await authProtect(`${url}/api/customar/booking`, "POST", data);
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            typeof result?.error === "string"
                ? result.error
                : "Unable to send your booking request. Please try again.",
        );
    }

    return result;
}

//payment veryfy and add to the database for vendor
export const paymentVerifyAndAddtoDatabase = async (sessionId:string)=>{
    const response = await authProtect(`${url}/api/payment/checkout-verify`, "POST", {sessionId});
    return response.json();
}

export const getAllSetviceOnAdminDashdoard = async () => {
    const response = await authProtect(`${url}/api/admin/services`, "GET");
    return response.json();
}

export const updateService = async (serviceId: string, data: updateDataType) => {
    const response = await authProtect(`${url}/api/vendor/services/${serviceId}`, "PATCH", data);
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            typeof result?.error === "string"
                ? result.error
                : "Unable to update the service. Please try again.",
        );
    }

    return result;
}

export const deleteService = async (serviceId: string) => {
    const response = await authProtect(`${url}/api/vendor/services/${serviceId}`, "DELETE");
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            typeof result?.error === "string"
                ? result.error
                : "Unable to delete the service. Please try again.",
        );
    }

    return result;
}

//admin get all transaction information on the dashboard
export const getTransactionInfoOnAdminDashboard= async () => {
    const response = await authProtect(`${url}/api/admin/transactions`, "GET");
    return response.json();
}


// CHANGED: admin action to approve / reject / change the status of a service.
export const updateServiceStatusAsAdmin = async (
    serviceId: string,
    status: "pending" | "approved" | "rejected",
    rejectionReason?: string,
) => {
    const payload = rejectionReason
        ? { status, rejectionReason }
        : { status };

    const response = await authProtect(
        `${url}/api/admin/services/${serviceId}`,
        "PATCH",
        payload,
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            typeof data?.error === "string"
                ? data.error
                : "Unable to update the service status. Please try again.",
        );
    }

    return data;
}

// CHANGED: admin action to turn an approved service on/off (boolean `isActive`).
export const updateServiceActiveStatusAsAdmin = async (
    serviceId: string,
    isActive: boolean,
) => {
    const response = await authProtect(
        `${url}/api/admin/services/${serviceId}`,
        "PATCH",
        { isActive },
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            typeof data?.error === "string"
                ? data.error
                : "Unable to update the service status. Please try again.",
        );
    }

    return data;
}

// CHANGED: admin action to delete an inappropriate service.
export const deleteServiceAsAdmin = async (serviceId: string) => {
    const response = await authProtect(
        `${url}/api/admin/services/${serviceId}`,
        "DELETE",
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            typeof data?.error === "string"
                ? data.error
                : "Unable to delete the service. Please try again.",
        );
    }

    return data;
}

// CHANGED: send the boolean `isAvailable` flag to the backend PATCH endpoint.
export const updateServiceAvailability = async (
    serviceId: string,
    isAvailable: boolean,
) => {
    const response = await authProtect(
        `${url}/api/vendor/services/${serviceId}`,
        "PATCH",
        { isAvailable },
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            typeof data?.error === "string"
                ? data.error
                : "Unable to update availability. Please try again.",
        );
    }

    return data;
}

// show all user on admin manage user page
export const getAllUsersOnAdminDashdoard = async () => {
    const response = await authProtect(`${url}/api/admin/users`, "GET");
    return response.json();
}


//show booking request request on vendor dashboard
export const getBookingRequestOnVandorDashboard= async (vendorId:string | undefined)=>{
    const response= await authProtect (`${url}/api/vendor/booking-request/${vendorId}`, "GET");
    return response.json();
}


// booking request accept or reject on vendor dashboard
export const updateBookingStatusAsVendor = async (bookingID: string, status: string ) => {
    const response = await authProtect(
        `${url}/api/vendor/booking-status/${bookingID}`,
        "PATCH",
        { status },
    );
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            typeof result?.error === "string"
                ? result.error
                : "Unable to update this booking request. Please try again.",
        );
    }

    return result;
}


// CHANGED: admin action to block a user.
export const blockUserAsAdmin = async (userId: string, isBlocked: boolean) => {
    const response = await authProtect(
        `${url}/api/admin/users/${userId}`,
        "PATCH",
        { isBlocked },
    );
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            typeof result?.error === "string"
                ? result.error
                : "Unable to update this user. Please try again.",
        );
    }

    return result;
}
