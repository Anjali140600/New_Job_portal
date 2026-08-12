import { setAllJobs } from '@/redux/jobSlice';
import { JOB_API_END_POINT } from '@/utils/constant';
import axios from 'axios';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const useGetAllJobs = () => {
    const dispatch = useDispatch();
    const { searchedQuery } = useSelector(store => store.job);

    useEffect(() => {
        const fetchAllJobs = async () => {
            try {
                console.log(`Fetching jobs with keyword: "${searchedQuery}"`);
                const res = await axios.get(`${JOB_API_END_POINT}/get`, {
                    params: { keyword: searchedQuery }, // ✅ Use params instead of string interpolation
                    withCredentials: true,
                });

                if (res.data.success) {
                    dispatch(setAllJobs(res.data.jobs));
                } else {
                    console.warn("No jobs found.");
                    dispatch(setAllJobs([]));
                }
            } catch (error) {
                console.error("Error fetching jobs:", error?.response?.data || error.message);
            }
        };

        fetchAllJobs();
    }, [searchedQuery, dispatch]); // ✅ Added dependencies

    return null; // ✅ No need to return anything
};

export default useGetAllJobs;
