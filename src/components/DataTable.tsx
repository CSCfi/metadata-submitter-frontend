import React from "react"

import Box from "@mui/material/Box"
import Stack from "@mui/material/Stack"
import { styled } from "@mui/material/styles"
import { DataGrid, GridColDef, GridSortModel } from "@mui/x-data-grid"
import { useTranslation } from "react-i18next"

import WizardPagination from "components/SubmissionWizard/WizardComponents/WizardPagination"
import type { SubmissionRow, DataBucketRow, DataFileRow } from "types"

const Table = styled(DataGrid)(({ theme }) => ({
  "& .MuiDataGrid-columnSeparator, & .MuiDataGrid-cell:last-of-type": {
    display: "none",
  },
  "& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader": {
    backgroundColor: theme.palette.common.white,
    "&:hover": {
      color: theme.palette.primary.main,
      backgroundColor: theme.palette.primary.lightest,
      "& .MuiDataGrid-sortIcon": {
        color: theme.palette.primary.main,
      },
    },
    flex: "1 1 auto",
  },
  "& .MuiDataGrid-columnHeaderTitle": {
    fontWeight: 700,
  },
  "& .MuiDataGrid-columnHeaderTitleContainer": {
    padding: 0,
    justifyContent: "left",
    "& .MuiDataGrid-sortIcon": {
      color: theme.palette.text.primary,
      fontSize: "2rem",
    },
  },
  "& .MuiDataGrid-actionsCell": {
    color: theme.palette.primary.main,
    alignItems: "flex-start",
    [theme.breakpoints.down("sm")]: {
      display: "flex",
      flexDirection: "column",
      gridGap: 0,
      "& .MuiMenuItem-root.MuiMenuItem-gutters.MuiButtonBase-root": { minHeight: "0 !important" },
    },
  },
  "& .MuiDataGrid-actionsCell > *": {
    padding: 0,
    marginRight: theme.spacing(1),
    "&:last-child": {
      marginRight: 0,
    },
    "& .MuiButtonBase-root": {
      backgroundColor: "transparent",
    },
    "&:hover": { backgroundColor: theme.palette.action.hover },
  },
  "& .MuiMenuItem-root .MuiListItemIcon-root": {
    minWidth: "unset",
    marginRight: theme.spacing(0.5),
  },
  "& .MuiDataGrid-overlayWrapper": { height: "10rem" },
  "& .MuiDataGrid-row:hover": {
    cursor: "pointer",
    backgroundColor: theme.palette.primary.lightest,
  },
}))

type DataTableProps = {
  columns: GridColDef[]
  rows: Array<SubmissionRow | DataBucketRow | DataFileRow>
  page?: number
  totalItems?: number
  sortingModel: GridSortModel
  fetchPageOnChange?: (page: number) => void
}

/*
 * Render a customizable table of data such as Submission, Data bucket, REMS
 */
const DataTable: React.FC<DataTableProps> = props => {
  const { columns, rows, totalItems, sortingModel, fetchPageOnChange } = props
  const { t } = useTranslation()

  const [paginationModel, setPaginationModel] = React.useState({ pageSize: 5, page: 0 })
  const [sortModel, setSortModel] = React.useState<GridSortModel>(sortingModel)

  const handleChangePage = (_e: unknown, newPage: number) => {
    fetchPageOnChange ? fetchPageOnChange(newPage) : null
    setPaginationModel(prev => ({ ...prev, page: newPage }))
  }

  const DataGridPagination = () =>
    totalItems && paginationModel.page !== undefined && paginationModel.pageSize ? (
      <WizardPagination
        totalNumberOfItems={totalItems}
        page={paginationModel.page}
        itemsPerPage={paginationModel.pageSize}
        handleChangePage={handleChangePage}
        handleItemsPerPageChange={e =>
          setPaginationModel(prev => ({
            ...prev,
            pageSize: parseInt(e.target.value, 10),
            page: 0,
          }))
        }
      />
    ) : null

  const NoRowsOverlay = () => (
    <Stack sx={{ alignItems: "center", justifyContent: "center", height: "100%" }}>
      {t("dataTable.noResults")}
    </Stack>
  )

  return (
    <Box sx={{ display: "flex" }}>
      <Table
        rows={rows}
        columns={columns}
        disableRowSelectionOnClick
        disableColumnMenu
        disableColumnFilter
        disableColumnSelector
        hideFooterSelectedRowCount
        slots={{
          pagination: DataGridPagination,
          noRowsOverlay: NoRowsOverlay,
        }}
        paginationModel={paginationModel}
        onPaginationModelChange={newPaginationModel => setPaginationModel(newPaginationModel)}
        sortModel={sortModel}
        onSortModelChange={(newSortModel: GridSortModel) => setSortModel(newSortModel)}
      />
    </Box>
  )
}

export default DataTable
