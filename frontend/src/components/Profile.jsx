import React ,{useState} from "react"
import Navbar from "./shared/Navbar"
import { Avatar, AvatarImage } from "./ui/avatar"
import { Button } from './ui/button'
import { Badge } from "./ui/badge"
import {Label} from "./ui/label"
import AppliedJobTable from "./AppliedJobTable"
import UpdateProfileDialog from './UpdateProfileDialog'
import {useSelector} from "react-redux"

// Assuming Mail and Contact are defined components or you can replace them with icons or text
import { Mail, Contact, Pen } from "lucide-react"

const skills = ["Html", "Css", "Javascript", "Reactjs"]
const isResume=true;

const Profile = () => {
    const {user}=useSelector(store=>store.auth);
    const [open,setOpen]=useState(false);
    
    return (
        <div>
            <Navbar />
            <div className="max-w-7xl mx-auto bg-white border border-gray-200 rounded-2xl my-5 p-8">
                <div className="flex justify-between">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-24 w-24">
                            <AvatarImage src="https://github.com/shadcn.png"/>
                        </Avatar>
                        <div>
                            <h1 className="text-xl font-medium">{user?.fullname}</h1>
                            <p>{user?.profile?.bio}</p>
                        </div>
                    </div>
                    <Button onClick={() => setOpen(true)} className="text-right" variant="outline"><Pen /></Button>
                    
                </div>

                <div className="my-5">
                    <div className="flex items-center gap-3 my-2">
                        <Mail />
                        <span>{user?.email}</span>
                    </div>
                    <div className="flex items-center gap-3 my-2">
                        <Contact />
                        <span>{user?.phoneNumber}</span>
                    </div>
                </div>

                <div>
                    <h2 className="font-medium text-lg">Skills</h2>
                    {user?.profile?.skills.length !== 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {skills.map((item, index) => (
                                <Badge key={index}>{item}</Badge>
                            ))}
                        </div>
                    ) : (
                        <span>NA</span>
                    )}
                </div>
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label className="text-md font-bold">
Resume
                    </Label>
                    {
                        isResume? <a target ="blank"  href={user?.profile?.resume}  className="text-blue-500 w-full hover:underline cursor">{user?.profile?.resumeOriginalName}</a> :<span>NA</span>
                    }
</div>
                </div>
                < div className="max-w-4xl mx-auto bg-white rounded-2xl">
                    <h1>
                        Applied Jobs
                    </h1>
                    <AppliedJobTable/>
                
            </div>
            <UpdateProfileDialog open={open} setOpen={setOpen}/>
        </div>
    )
}

export default Profile
