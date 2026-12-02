import { useEffect, useState } from "react"

import { Container, ContainerProps } from "@mui/material"
import CssBaseline from "@mui/material/CssBaseline"
import { styled } from "@mui/material/styles"
import { Routes, Route, useLocation, Navigate, type Location } from "react-router"

import i18n from "./i18n"

import APIKeysModal from "components/APIKeysModal"
import Footer from "components/Footer"
import Nav from "components/Nav"
import ProtectedRoute from "components/ProtectedRoute"
import SecondaryNav from "components/SecondaryNav"
import StatusMessageHandler from "components/StatusMessageHandler"
import { Locale } from "constants/translation"
import { setLocale } from "features/localeSlice"
import { useAppSelector, useAppDispatch } from "hooks"
import Page401 from "views/ErrorPages/Page401"
import Page403 from "views/ErrorPages/Page403"
import Page404 from "views/ErrorPages/Page404"
import Page500 from "views/ErrorPages/Page500"
import Home from "views/Home"
import Login from "views/Login"
import SubmissionWizard from "views/Submission"

const NavigationMenu: React.FC<{ handleOpenKeyModal: () => void; location: Location }> = ({
  handleOpenKeyModal,
  location,
}) => {
  return (
    <>
      <Nav
        isFixed={!location.pathname.includes("/submission")}
        handleOpenKeyModal={handleOpenKeyModal}
      />
      {location.pathname.includes("/home") && <SecondaryNav />}
    </>
  )
}

const StyledContainer = styled(Container)(() => ({
  margin: 0,
  padding: 0,
  width: "100%",
  display: "flex",
  flexDirection: "column",
  height: "100%",
}))

const RouteContainer = (props: ContainerProps) => (
  <StyledContainer component="main" maxWidth={false} {...props} />
)

/**
 * Set up React router and app structure.
 */
const App: React.FC = () => {
  const dispatch = useAppDispatch()
  const locale = useAppSelector(state => state.locale)

  const location = useLocation()

  useEffect(() => {
    // Get locale from url and set application wide locale setting
    const getLocale = () => {
      let locale: string
      const locales = ["en", "fi"]
      const currentLocale = location.pathname.split("/")[1]
      if (locales.indexOf(currentLocale) > -1) {
        locale = currentLocale
      } else locale = Locale.defaultLocale

      i18n.changeLanguage(locale)

      dispatch(setLocale(locale))
    }
    getLocale()
  }, [dispatch])

  const setPath = (path: string) => {
    return `/:locale/${path}`
  }

  const submissionElement = (
    <RouteContainer>
      <SubmissionWizard />
    </RouteContainer>
  )

  const [isOpenKeyModal, setIsOpenKeyModal] = useState(false)

  return (
    <>
      <CssBaseline />
      <NavigationMenu handleOpenKeyModal={() => setIsOpenKeyModal(true)} location={location} />
      {isOpenKeyModal && (
        <APIKeysModal open={isOpenKeyModal} onClose={() => setIsOpenKeyModal(false)} />
      )}
      <Routes>
        <Route path="/home" element={<Navigate replace to={`/${locale}/home`} />} />
        <Route
          path="/submission/*"
          element={
            <Navigate
              replace
              to={{ pathname: `/${locale}/${location.pathname}`, search: location.search }}
            />
          }
        />
        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            path={setPath("home")}
            element={
              <RouteContainer
                disableGutters
                sx={{
                  bgcolor: "common.white",
                }}
              >
                <Home />
              </RouteContainer>
            }
          />
          <Route path={setPath("submission")}>
            <Route path=":submissionId" element={submissionElement} />
            <Route path="" element={submissionElement} />
          </Route>
        </Route>
        <Route
          path="/"
          element={
            <RouteContainer disableGutters>
              <Login />
            </RouteContainer>
          }
        />

        {/* Public routes */}
        <Route path="/error401" element={<Page401 />} />
        <Route path="/error403" element={<Page403 />} />
        <Route path="/error500" element={<Page500 />} />
        <Route path="*" element={<Page404 />} />
      </Routes>
      <StatusMessageHandler />
      <Footer />
    </>
  )
}

export default App
