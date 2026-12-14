import { headers } from "next/headers"
import { auth } from "../lib/auth"
import { redirect } from "next/navigation"

export const requireRole = async(role: string)=>{
    const session= await auth.api.getSession({
        headers: await headers()
    })

    if(!session || session?.user.role !== role){
        redirect('/unauthorized')
    }

}