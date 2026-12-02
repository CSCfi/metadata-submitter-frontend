import { fireEvent, screen } from "@testing-library/react"
import { MemoryRouter as Router } from "react-router"

import App from "App"
import { renderWithProviders } from "utils/test-utils"
import Page404 from "views/ErrorPages/Page404"

describe("Page404", () => {
  afterEach(() => sessionStorage.clear())

  test("renders Page404", () => {
    renderWithProviders(
      <Router initialEntries={["/example-route"]}>
        <Page404 />
      </Router>
    )
    expect(screen.getByText("404 – PAGE NOT FOUND")).toBeInTheDocument()
    expect(screen.getByTestId("404text")).toHaveTextContent("'/example-route'")
  })

  test("renders 'go back' and 'go home' buttons", () => {
    renderWithProviders(
      <Router initialEntries={["/example-route"]}>
        <Page404 />
      </Router>
    )
    expect(screen.getByText("Go to previous page")).toBeInTheDocument()
    expect(screen.getByText("Go to home page")).toBeInTheDocument()
  })

  test("links home button to main page '/' if the user is not logged in", () => {
    renderWithProviders(
      <Router initialEntries={["/example-route"]}>
        <Page404 />
      </Router>
    )
    expect(screen.getByText("Go to home page").closest("a")).toHaveAttribute("href", "/")
  })

  test("links home button to '/home' if the user is logged in", () => {
    sessionStorage.setItem(
      "user",
      JSON.stringify({ id: "001", name: "Test User", projects: [{ projectId: "PROJECT1" }] })
    )
    renderWithProviders(
      <Router initialEntries={["/example-route"]}>
        <Page404 />
      </Router>
    )
    expect(screen.getByText("Go to home page").closest("a")).toHaveAttribute("href", "/home")
  })

  test("navigates to previous page when clicking 'go back'", async () => {
    renderWithProviders(
      <Router initialEntries={["/", "/en/test-path"]} initialIndex={1}>
        <App />
      </Router>
    )
    expect(screen.getByText("404 – PAGE NOT FOUND")).toBeInTheDocument()
    fireEvent.click(screen.getByText("Go to previous page"))
    expect(await screen.findByTestId("login-button")).toBeInTheDocument()
  })
})
