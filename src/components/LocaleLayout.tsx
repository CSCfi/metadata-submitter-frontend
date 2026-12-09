import { useEffect } from "react"

import { Navigate, Outlet, useLocation, useParams } from "react-router"

import { isLocale } from "constants/translation"
import { setLocale } from "features/localeSlice"
import { useAppDispatch, useAppSelector } from "hooks"
import i18n from "i18n"
import { localizePath, splitLocale } from "utils"
import Page404 from "views/ErrorPages/Page404"

export const LocaleRedirect: React.FC = () => {
  const { pathname, search } = useLocation()
  const storedLocale = useAppSelector(state => state.locale)
  const { locale, path } = splitLocale(pathname)

  if (locale) return <Page404 /> // Path has supported locale, but no matching route was found
  return <Navigate replace to={{ pathname: localizePath(storedLocale, path), search }} />
}

// Layout for routes under /:locale
const LocaleLayout: React.FC = () => {
  const { locale } = useParams()
  const dispatch = useAppDispatch()
  const storedLocale = useAppSelector(state => state.locale)
  const isValidLocale = isLocale(locale)

  useEffect(() => {
    if (!isValidLocale) return
    if (i18n.language !== locale) i18n.changeLanguage(locale)
    if (storedLocale !== locale) dispatch(setLocale(locale))
  }, [locale, isValidLocale, storedLocale, dispatch])

  if (!isValidLocale) return <LocaleRedirect />
  return <Outlet />
}

export default LocaleLayout
