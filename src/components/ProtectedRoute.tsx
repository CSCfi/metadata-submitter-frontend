import { useEffect } from "react"

import { Outlet } from "react-router"

import { fetchUser } from "features/userSlice"
import { useAppDispatch, useAppSelector } from "hooks"

const ProtectedRoute: React.FC = () => {
  const dispatch = useAppDispatch()
  const user = useAppSelector(state => state.user)

  useEffect(() => {
    if (user.name) return

    let isMounted = true
    const checkUser = async () => {
      if (isMounted) {
        try {
          await dispatch(fetchUser())
        } catch (error) {
          console.error(error)
        }
      }
    }

    checkUser()
    return () => {
      isMounted = false
    }
  }, [dispatch, user.name])

  if (user.name) return <Outlet />
  return null
}

export default ProtectedRoute
