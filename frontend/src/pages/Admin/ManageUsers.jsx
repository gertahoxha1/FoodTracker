import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/layouts/DashboardLayout"
import axiosInstance from "../../utils/axiosInstance"
import { API_PATHS } from "../../utils/apiPaths"
import { LuFileSpreadsheet } from "react-icons/lu"
import UserCard from "../../components/cards/UserCard"
import toast from "react-hot-toast";

const ManageUsers = () => {

  const [allUsers, setAllUsers] = useState([])
  const getAllUsers = async() =>{
    try{
      const response = await axiosInstance.get(API_PATHS.USERS.GET_ALL_USERS)
      setAllUsers(response.data || [])
    }catch(error){
      console.error("Error fetching users:", error)
    }
  }

  const handleDeleteMember = async (member) => {
    if (!window.confirm(`Remove ${member.name}'s account? A superadmin can restore it later.`)) return
    try {
      await axiosInstance.delete(API_PATHS.USERS.DELETE_USER(member._id))
      setAllUsers((users) => users.filter((user) => user._id !== member._id))
      toast.success("Member account removed. A superadmin can restore it.")
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not remove member")
    }
  }

  //download task report
  const handleDownloadReport = async () => {
    try{
      const response = await axiosInstance.get(API_PATHS.REPORTS.EXPORT_USERS,{
        responseType:"blob",
      })
      
      //create a url for the blob
      const url = window.URL.createObjectURL( new Blob([response.data]))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", "user_details.xlsx")
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
    }catch(error){
      console.log("Error downloading expense details:", error)
      toast.error("Failed to download expense details. Please try again.")
    }
  }
  useEffect(() =>{
    getAllUsers()

    return() =>{}
  }, [])

  return (
    <DashboardLayout activeMenu="Team Members">
      <div className="mt-5 b-10">
        <div className="flex md:flex-row md:items-center justify-between">
          <h2 className="text-xl md:text-xl font-medium">Team Members</h2>

          <button className="flex md:flex download-btn" onClick={handleDownloadReport}>
            <LuFileSpreadsheet className="text-lg" />
            Download Report
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-500">Removing a member keeps their account and food data recoverable by a superadmin.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {allUsers?.map((user) => (
            <UserCard key={user._id} userInfo={user} onDelete={() => handleDeleteMember(user)} />
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ManageUsers
