import React, { useState } from 'react'
import { Button } from './ui/button'
import { Bookmark } from 'lucide-react'
import { Avatar, AvatarImage } from './ui/avatar'
import { Badge } from './ui/badge'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

const SAVED_JOBS_KEY = 'savedJobIds';

const Job = ({job}) => {
    const navigate = useNavigate();
    const [isSaved, setIsSaved] = useState(() => {
        try {
            const savedJobIds = JSON.parse(localStorage.getItem(SAVED_JOBS_KEY) || '[]');
            return savedJobIds.includes(job?._id);
        } catch {
            return false;
        }
    });

    const toggleSavedJob = () => {
        if (!job?._id) return;

        let savedJobIds = [];
        try {
            savedJobIds = JSON.parse(localStorage.getItem(SAVED_JOBS_KEY) || '[]');
        } catch {
            savedJobIds = [];
        }

        const willSave = !savedJobIds.includes(job._id);
        const updatedIds = willSave
            ? [...savedJobIds, job._id]
            : savedJobIds.filter(id => id !== job._id);

        localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(updatedIds));
        setIsSaved(willSave);
        toast.success(willSave ? 'Job saved for later.' : 'Job removed from saved jobs.');
    };

    const daysAgoFunction = (mongodbTime) => {
        const createdAt = new Date(mongodbTime);
        const currentTime = new Date();
        const timeDifference = currentTime - createdAt;
        return Math.floor(timeDifference/(1000*24*60*60));
    }
    
    return (
        <div className='p-5 rounded-md shadow-xl bg-white border border-gray-100'>
            <div className='flex items-center justify-between'>
                <p className='text-sm text-gray-500'>{daysAgoFunction(job?.createdAt) === 0 ? "Today" : `${daysAgoFunction(job?.createdAt)} days ago`}</p>
                <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    size="icon"
                    aria-label={isSaved ? 'Remove saved job' : 'Save job for later'}
                    onClick={toggleSavedJob}
                >
                    <Bookmark className={isSaved ? 'fill-[#7209b7] text-[#7209b7]' : ''} />
                </Button>
            </div>

            <div className='flex items-center gap-2 my-2'>
                <Button className="p-6" variant="outline" size="icon">
                    <Avatar>
                        <AvatarImage src="https://i.pinimg.com/236x/21/91/f1/2191f1c66726753c8d5240e8bc8c21c1.jpg" />
                    </Avatar>
                </Button>
                <div>
                    <h1 className='font-medium text-lg'>{job?.company?.name}</h1>
                    <p className='text-sm text-gray-500'>India</p>
                </div>
            </div>

            <div>
                <h1 className='font-bold text-lg my-2'>{job?.title}</h1>
                <p className='text-sm text-gray-600'>{job?.description}</p>
            </div>
            <div className='flex items-center gap-2 mt-4'>
                <Badge className={'text-blue-700 font-bold'} variant="ghost">{job?.position} Positions</Badge>
                <Badge className={'text-[#F83002] font-bold'} variant="ghost">{job?.jobType}</Badge>
                <Badge className={'text-[#7209b7] font-bold'} variant="ghost">{job?.salary}LPA</Badge>
            </div>
            <div className='flex items-center gap-4 mt-4'>
                <Button onClick={()=> navigate(`/description/${job?._id}`)} variant="outline">Details</Button>
                <Button
                    type="button"
                    onClick={toggleSavedJob}
                    className={isSaved ? 'bg-gray-700 hover:bg-gray-800' : 'bg-[#7209b7] hover:bg-[#5f32ad]'}
                >
                    {isSaved ? 'Saved' : 'Save For Later'}
                </Button>
            </div>
        </div>
    )
}

export default Job
