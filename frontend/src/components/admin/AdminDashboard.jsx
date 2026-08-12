import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../shared/Navbar';
import { Button } from '../ui/button';
import { ADMIN_API_END_POINT } from '@/utils/constant';
import { toast } from 'sonner';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ users: 0, jobs: 0, companies: 0, applications: 0 });
    const [section, setSection] = useState('users');
    const [items, setItems] = useState([]);

    const loadData = async (selected = section) => {
        try {
            const [dashboard, list] = await Promise.all([
                axios.get(`${ADMIN_API_END_POINT}/dashboard`, { withCredentials: true }),
                axios.get(`${ADMIN_API_END_POINT}/${selected}`, { withCredentials: true })
            ]);
            setStats(dashboard.data.stats);
            setItems(list.data[selected]);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Unable to load admin data.');
        }
    };

    useEffect(() => { loadData(section); }, [section]);

    const removeItem = async (id) => {
        if (!window.confirm(`Delete this ${section.slice(0, -1)}? This cannot be undone.`)) return;
        try {
            const res = await axios.delete(`${ADMIN_API_END_POINT}/${section}/${id}`, { withCredentials: true });
            toast.success(res.data.message);
            loadData(section);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Delete failed.');
        }
    };

    const label = item => section === 'users'
        ? `${item.fullname} — ${item.email} (${item.role})`
        : section === 'jobs'
            ? `${item.title} — ${item.company?.name || 'No company'}`
            : section === 'companies'
                ? `${item.name} — ${item.userId?.email || 'No owner'}`
                : `${item.applicant?.fullname || 'Unknown applicant'} — ${item.job?.title || 'Deleted job'} (${item.status})`;

    return <div>
        <Navbar />
        <main className="max-w-7xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold mb-6">Administrator Dashboard</h1>
            <div className="grid grid-cols-4 gap-4 mb-8">
                {Object.entries(stats).map(([name, value]) => <div key={name} className="border rounded-lg p-5 bg-white shadow-sm">
                    <p className="text-gray-500 capitalize">{name}</p><p className="text-3xl font-bold">{value}</p>
                </div>)}
            </div>
            <div className="flex gap-2 mb-5">
                {['users', 'jobs', 'companies', 'applications'].map(name => <Button key={name} variant={section === name ? 'default' : 'outline'} onClick={() => setSection(name)} className="capitalize">{name}</Button>)}
            </div>
            <div className="border rounded-lg bg-white divide-y">
                {items.length === 0 && <p className="p-5 text-gray-500">No {section} found.</p>}
                {items.map(item => <div key={item._id} className="flex items-center justify-between p-4">
                    <span>{label(item)}</span>
                    <Button variant="destructive" onClick={() => removeItem(item._id)}>Delete</Button>
                </div>)}
            </div>
        </main>
    </div>;
};

export default AdminDashboard;
