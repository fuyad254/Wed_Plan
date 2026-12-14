'use server'

import { auth } from "@/app/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";


export const getSession= async()=>{
    const session= await auth.api.getSession({
        headers: await headers()
    })

    if(!session || !session.session?.token){
        redirect('/sign-in')
    }

    return session.session.token
}

export const authProtect = async (url: string, method: string, data?: unknown) => {
    const token= await getSession()

    const response = await fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: data ? JSON.stringify(data) : null,
    });
    if(response.status===401){
        redirect('/sign-in')
    }
    if(response.status===403){
        redirect('/unauthorized')
    }
    return response;
}