'use server'
import { IService } from "@/type/service";
import { authProtect } from "./authProtect.ts/action";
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

export const updateService = async (serviceId: string, data: updateDataType) => {
    const response = await authProtect(`${url}/api/vendor/services/${serviceId}`, "PATCH", data);
    return response.json();
}