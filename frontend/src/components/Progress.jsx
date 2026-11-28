import React from 'react'

const Progress = ({progress, status}) => {
    const getColor = () => {
        switch(status){
            case "In Progress":
                return 'text-amber-600 bg-amber-500 border border-amber-500/10'
            case "Completed" :
                return 'text-green-600 bg-green-600 border border-green-500/10'
            default:
                return 'text-green-600 bg-green-600 border border-green-500/10'
        }
    }

    return(
        <div className='w-full bg-gray-200 rounded-full h-1.5'>
            <div className={`${getColor()} h-1.5 rounded-full text-center text-xs font-medium`} style={{ width: `${progress}%`}}>
            </div>
        </div>
    )
}

export default Progress
