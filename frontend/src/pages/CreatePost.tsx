import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import {Clock} from 'lucide-react';
import {Locate} from 'lucide-react';
import { ChevronDown } from "lucide-react";
import { red } from '@mui/material/colors';
import { use } from 'framer-motion/client';


type NameFieldprops={
    name:string;
    setName:React.Dispatch<React.SetStateAction<string>>;
}
type DateFieldprops={
    date:Date;
    setDate:React.Dispatch<React.SetStateAction<Date>>;
} 

type TimeFieldprops={
    Time:string;
    setTime:React.Dispatch<React.SetStateAction<string>>;
}
type LocationFieldprops={
    Location:string;
    setLocation:React.Dispatch<React.SetStateAction<string>>;
}
type AccessFieldprops={
    Access:string;
    setAccess:React.Dispatch<React.SetStateAction<string>>;
}
type DescriptionFieldprops={
    Des:string;
    setDes:React.Dispatch<React.SetStateAction<string>>;
}
type EventFieldprops={
    Event:string;
    setEvent:React.Dispatch<React.SetStateAction<string>>;
}
function EventField({Event,setEvent}:EventFieldprops){
    return(
     <div className="flex flex-col gap-2 w-full max-w-sm">
      <p className="font-bold text-heading">CATEGORY</p>

      <div className="flex items-center gap-2">
        {/* Icon Box */}
      

        {/* Select Field */}
        <select
          value={Event}
          onChange={(e) => setEvent(e.target.value)}
          className="
            flex-1
            px-3 py-2.5
            bg-#f4f4f4
            border border-default-medium
            text-heading text-sm
            rounded-base
            shadow-xs
            focus:outline-none
            focus:ring-2 focus:ring-brand
            focus:border-brand
            
          "
        >
          <option value="">Select category</option>
          <option value="Music">Music</option>
          <option value="Sports">Sports</option>
          <option value="Tech">Tech</option>
          <option value="Dance">Dance</option>
          <option value="Entertainment">Entertainment</option>
        <div
          className="
            w-10 h-10
            flex items-center justify-center
            bg-brand
            rounded-base
          "
        >
          <ChevronDown size={18} className="text-white" />
        </div>
        </select>
      </div>
    </div>
    );
}
function NameField({name,setName}:NameFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            
            <p className='font-bold '>HEADING</p>
            <input type='text' className='CurvedField' value={name} onChange={(e)=>setName(e.target.value)} />
        </div>
    )
}
function DateField({date,setDate}:DateFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            
            <p className='font-bold'>DATE</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <Calendar color='white' size={18} className=''/>
            </div>
            <input type='date' className="BoxField" value={date.toISOString().split("T")[0]} onChange={(e)=>setDate(new Date(e.target.value))} />
            </div>
            

        </div>
    )
}
function TimeField({Time,setTime}:TimeFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            <p className='font-bold'>TIME</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <Clock color='white' size={18} className=''/>
            </div>
            <input className="BoxField" type='time' value={Time} onChange={(e)=>setTime(e.target.value)} />
            </div>
        </div>
    );
}
function LocationField({Location,setLocation}:LocationFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            <p className='font-bold'>LOCATION</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <Locate color='white' size={18} className=''/>
            </div>
            <input className="BoxField" type='text' value={Location} onChange={(e)=>setLocation(e.target.value)} />
            </div>
        </div>

    )
}
function AccessField({Access,setAccess}:AccessFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            <label >
                <input type="radio" name="category" value="Public" checked={Access==='Public'} onChange={(e)=>setAccess(e.target.value)} />
                PUBLIC
            </label>
             <label >
                <input type="radio" name="category" value="Private" checked={Access==='Private'} onChange={(e)=>setAccess(e.target.value)} />
                PRIVATE
            </label>

        </div>

    );
}
function DescriptionField({Des,setDes}:DescriptionFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            <p className='font-bold'>DESCRIPTION</p>
            <textarea  value={Des} onChange={(e)=>setDes(e.target.value)} />
        </div>
    )
}
function CreatePost() {
    const [name,setName]=useState<string>('');
    const[date,setDate]=useState<Date>(new Date());
    const[Time,setTime]=useState<string>('');
    const[Location,setLocation]=useState<string>('');
    const[Access,setAccess]=useState<string>('Public');
    const[Des,setDes]=useState<string>('');
    const[Event,setEvent]=useState<string>('');
    return(
        <div className=' flex flex-col gap-5 items-center justify-center'>
            
            <NameField name={name} setName={setName}></NameField>
            <DateField date={date} setDate={setDate}></DateField>
            <TimeField Time={Time} setTime={setTime}></TimeField>
            <LocationField Location={Location} setLocation={setLocation}></LocationField>
            <AccessField Access={Access} setAccess={setAccess}></AccessField>
            <DescriptionField Des={Des} setDes={setDes}></DescriptionField>
            <EventField Event={Event} setEvent={setEvent}></EventField>


        </div>
    )
}
export default CreatePost;