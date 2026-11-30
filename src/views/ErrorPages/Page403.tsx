import React from "react"

import Typography from "@mui/material/Typography"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

import { ErrorPageContainer, StyledButton } from "components/ErrorPageContainer"
import { getHomeLink } from "utils"

const Page403: React.FC = () => {
  const { t } = useTranslation()

  return (
    <ErrorPageContainer title={t("errorPages.page403.errorTitle")}>
      <Typography variant="body1" paragraph={true} data-testid="403text">
        {t("errorPages.page403.errorText")}
      </Typography>
      <StyledButton
        variant="contained"
        component={Link}
        to={getHomeLink()}
        color="primary"
        size="large"
        data-testid="back-to-homepage"
      >
        {t("errorPages.page403.buttonText")}
      </StyledButton>
    </ErrorPageContainer>
  )
}

export default Page403
