import { useEffect } from "react"

import { Outlet, useParams } from "react-router"

import { SupportedLocales } from "constants/translation"
import { fetchUser } from "features/userSlice"
import { useAppDispatch, useAppSelector } from "hooks"
import Page404 from "views/ErrorPages/Page404"

const ProtectedRoute: React.FC = () => {
  const { locale } = useParams()
  const dispatch = useAppDispatch()
  const user = useAppSelector(state => state.user)

  const isValidLocale = SupportedLocales.includes(locale ?? "")

  useEffect(() => {
    if (!isValidLocale || user.name) return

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
  }, [dispatch, isValidLocale, user.name])

  if (!isValidLocale) return <Page404 />
  if (user.name) return <Outlet />
  return null
}

export default ProtectedRoute
