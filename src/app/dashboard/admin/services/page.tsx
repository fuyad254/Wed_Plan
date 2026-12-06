import { getAllSetviceOnAdminDashdoard } from '@/api/apiCall';
import React from 'react';

const AdminManageServicePage = async () => {

    const response= await getAllSetviceOnAdminDashdoard()
console.log(response);
    return (
        <div>
            manage service page
        </div>
    );
};

export default AdminManageServicePage;