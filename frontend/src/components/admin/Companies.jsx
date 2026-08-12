/*import React, { useEffect, useState } from 'react'
import Navbar from '../shared/Navbar'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import CompaniesTable from './CompaniesTable'
import { useNavigate } from 'react-router-dom'
import useGetAllCompanies from '@/hooks/useGetAllCompanies'
import { useDispatch } from 'react-redux'
import { setSearchCompanyByText } from '@/redux/companySlice'

const Companies = () => {
    useGetAllCompanies();
    const [input, setInput] = useState("");
    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(()=>{
        dispatch(setSearchCompanyByText(input));
    },[input]);
    return (
        <div>
            <Navbar />
            <div className='max-w-6xl mx-auto my-10'>
                <div className='flex items-center justify-between my-5'>
                    <Input
                        className="w-fit"
                        placeholder="Filter by name"
                        onChange={(e) => setInput(e.target.value)}
                    />
                    <Button onClick={() => navigate("/admin/companies/create")}>New Company</Button>
                </div>
                <CompaniesTable/>
            </div>
        </div>
    )
}


   

export default Companies;*/

import React, { useEffect, useState } from 'react';
import Navbar from '../shared/Navbar';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import CompaniesTable from './CompaniesTable';
import { useNavigate } from 'react-router-dom';
import useGetAllCompanies from '@/hooks/useGetAllCompanies';  // This is correct assuming the alias is set
import { useDispatch } from 'react-redux';
import { setSearchCompanyByText } from '@/redux/companySlice';

const Companies = () => {
    const [input, setInput] = useState("");
    const navigate = useNavigate();
    const dispatch = useDispatch();
    
    // Get all companies data via the custom hook
    const { companies, loading, error } = useGetAllCompanies();

    useEffect(() => {
        dispatch(setSearchCompanyByText(input)); // Dispatching the search input to Redux
    }, [input, dispatch]);

    return (
        <div>
            <Navbar />
            <div className="max-w-6xl mx-auto my-10">
                <div className="flex items-center justify-between my-5">
                    <Input
                        className="w-full"  // Used w-full for better width control
                        placeholder="Filter by name"
                        onChange={(e) => setInput(e.target.value)} // Update input state
                    />
                    <Button onClick={() => navigate("/admin/companies/create")}>New Company</Button>
                </div>

                {/* Render loading or error states */}
                {loading && <p>Loading companies...</p>}
                {error && <p>Error loading companies: {error.message}</p>}

                {/* Pass companies data to the table component */}
                <CompaniesTable companies={companies} />
            </div>
        </div>
    );
};

export default Companies;
