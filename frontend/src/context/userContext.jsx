import React, { createContext, useState, useEffect} from "react"
import axiosInstance from "../utils/axiosInstance"
import { API_PATHS } from "../utils/apiPaths"

export const UserContext = createContext()

const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [ loading, setLoading ] = useState(true)

    useEffect(() => {
        if(user) return

        const accessToken = localStorage.getItem("token")
        if(!accessToken){
            setLoading(false)
            return
        }

        const fetchUser = async() =>{
            try{
                const response = await axiosInstance.get(API_PATHS.AUTH.GET_PROFILE)
                setUser(response.data)
            if (response.data?.role) localStorage.setItem("userRole", response.data.role)
            }catch(error){
                console.error("User not authenticated", error)
                clearUser()
            } finally{
                setLoading(false)
            }
        }

        fetchUser()
    }, [])

    const updateUser = (userData) => {
        setUser(userData)
        localStorage.setItem("token", userData.token)//save token
        if (userData.role) localStorage.setItem("userRole", userData.role)
        setLoading(false)
    }
    const clearUser = () => {
        setUser(null)
        localStorage.removeItem("token")
        localStorage.removeItem("userRole")
    }

    return (
        <UserContext.Provider value={{user, loading, updateUser, clearUser}}>
            {children}
            </UserContext.Provider>
    )
}

export default UserProvider
