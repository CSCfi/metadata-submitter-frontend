import { ExpandMore } from "@mui/icons-material"
import {
  Select,
  MenuItem,
  Button,
  Link,
  AppBar,
  Toolbar,
  SelectChangeEvent,
  FormControl,
} from "@mui/material"
import { styled } from "@mui/material/styles"
import { useTranslation } from "react-i18next"
import { Link as RouterLink } from "react-router"

import { ExtraObjectTypes } from "constants/wizardObject"
import { setProjectId } from "features/projectIdSlice"
import { setObjectType } from "features/wizardObjectTypeSlice"
import { resetSubmission } from "features/wizardSubmissionSlice"
import { useAppSelector, useAppDispatch, useLocale } from "hooks"
import { RootState } from "rootReducer"
import { localizePath } from "utils"

const StyledSecondaryNavBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  boxShadow: "none",
  borderBottom: `6px solid ${theme.palette.primary.light}`,
  position: "fixed",
  top: "6.4rem",
  left: 0,
  right: 0,
  zIndex: 1200,
}))
const ProjectDropdown = styled(FormControl)(({ theme }) => ({
  marginTop: "1rem",
  marginBottom: "2rem",
  "& .MuiOutlinedInput-root": {
    width: "40rem",
    height: "4rem",
    backgroundColor: theme.palette.common.white,
    border: `0.15rem solid ${theme.palette.secondary.main}`,
    borderRadius: "0.375rem",
    color: theme.palette.primary.main,
  },
  "& .MuiOutlinedInput-notchedOutline": { border: "none" },
  "& svg": { fontSize: "2rem" },
}))
const StyledMenuItem = styled(MenuItem)(({ theme }) => ({
  padding: "1rem",
  "&.Mui-selected, &.Mui-selected:hover": {
    color: theme.palette.primary.main,
    backgroundColor: theme.palette.primary.light,
  },
  "&:hover": {
    color: theme.palette.primary.main,
    border: `1px solid ${theme.palette.primary.main}`,
    borderRadius: "0.375rem",
  },
}))

/*
 * Render the secondary navigation bar consisting of project selection and create submission button
 */
const SecondaryNav: React.FC = () => {
  const dispatch = useAppDispatch()
  const locale = useLocale()
  const user = useAppSelector((state: RootState) => state.user)
  const projectId = useAppSelector((state: RootState) => state.projectId as string)
  const { t } = useTranslation()

  const handleProjectIdChange = (event: SelectChangeEvent<string>) => {
    dispatch(setProjectId(event.target.value))
  }

  const resetWizard = () => {
    dispatch(setObjectType(ExtraObjectTypes.submissionDetails))
    dispatch(resetSubmission())
  }

  const projectSelection = (
    <ProjectDropdown data-testid="project-id-selection">
      <Select
        value={projectId ? projectId : ""}
        onChange={handleProjectIdChange}
        sx={{ ".MuiSelect-icon": { color: "primary.main" } }}
        IconComponent={ExpandMore}
        slotProps={{ input: { "aria-label": t("ariaLabels.selectProject") } }}
      >
        {user.projects.map(project => (
          <StyledMenuItem key={project.projectId} value={project.projectId}>
            {t("project") + "_" + project.projectId}
          </StyledMenuItem>
        ))}
      </Select>
    </ProjectDropdown>
  )

  return (
    <StyledSecondaryNavBar>
      <Toolbar sx={{ pt: 2 }}>
        <div>{projectSelection}</div>
        <Link
          component={RouterLink}
          to={{ pathname: localizePath(locale, "submission"), search: "?step=1" }}
          sx={{ ml: "auto" }}
        >
          <Button
            color="primary"
            variant="contained"
            onClick={resetWizard}
            data-testid="link-create-submission"
          >
            {t("submission.create")}
          </Button>
        </Link>
      </Toolbar>
    </StyledSecondaryNavBar>
  )
}

export default SecondaryNav
