import { useState } from "react"

import { Container, ContainerProps } from "@mui/material"
import CssBaseline from "@mui/material/CssBaseline"
import { styled } from "@mui/material/styles"
import { Routes, Route, useLocation, Navigate, type Location } from "react-router"

import APIKeysModal from "components/APIKeysModal"
import Footer from "components/Footer"
import LocaleLayout, { LocaleRedirect } from "components/LocaleLayout"
import Nav from "components/Nav"
import ProtectedRoute from "components/ProtectedRoute"
import SecondaryNav from "components/SecondaryNav"
import StatusMessageHandler from "components/StatusMessageHandler"
import Page401 from "views/ErrorPages/Page401"
import Page403 from "views/ErrorPages/Page403"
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
  const location = useLocation()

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
        {/* Localized routes */}
        <Route path=":locale" element={<LocaleLayout />}>
          <Route index element={<Navigate replace to="home" />} />
          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="home"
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
            <Route path="submission/:submissionId?" element={submissionElement} />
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
        <Route path="*" element={<LocaleRedirect />} />
      </Routes>
      <StatusMessageHandler />
      <Footer />
    </>
  )
}

export default App
