'use server'



export const authProtect = async (url: string, method: string, data?: unknown) => {
    const response = await fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            // 'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: data ? JSON.stringify(data) : null,
    });
    return response;
}