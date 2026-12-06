'use server'
import { IService } from "@/type/service";
import { authProtect } from "./authProtect/action";
import { updateDataType } from "@/app/dashboard/vendor/services/components/vendor-services";

const url = process.env.BACKEND_URL || "http://localhost:5000";


export const getServices = async (vendorId: string | undefined) => {
    const response = await authProtect(`${url}/api/vendor/services/${vendorId}`, "GET");
    return response.json();
}

export const createService =async (data:IService)=> {
    const response = await authProtect(`${url}/add-service`, "POST", data);
    // const response = await submit.json();
    return response.json();
}

export const getAllSetviceOnAdminDashdoard = async () => {
    const response = await authProtect(`${url}/api/admin/services`, "GET");
    return response.json();
}

export const updateService = async (serviceId: string, data: updateDataType) => {
    const response = await authProtect(`${url}/api/vendor/services/${serviceId}`, "PATCH", data);
    return response.json();
}

export const deleteService = async (serviceId: string) => {
    const response = await authProtect(`${url}/api/vendor/services/${serviceId}`, "DELETE");
    return response.json();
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