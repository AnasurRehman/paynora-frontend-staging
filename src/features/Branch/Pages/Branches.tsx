import React, { useState } from "react";
import {
  useChangeBranchStatusMutation,
  useDeleteBranchMutation,
  useGetAllBranchesQuery,
} from "../service";
import Badge from "@/components/ui/badge";
import {
  ArchiveRestore,
  ArchiveX,
  Book,
  Funnel,
  Pencil,
  Plus,
  Trash,
} from "lucide-react";
import { useParamNavigation } from "@/helper";
import { useLocation } from "react-router-dom";
import AddBranch from "./AddBranch";
import { FilterDrawer, PageListing } from "@/components";

const INITIAL_FILTERS = {
  BranchName: "",
  City: "",
  State: "",
  ZipCode: "",
  Active: null,
  Offset: 0,
  Limit: 10,
  SortBy: "CreatedOn",
  SortOrder: "ASC",
  TotalCount: null,
};

const Branches: React.FC = () => {
  const navigate = useParamNavigation();
  const location = useLocation();
  const [filterDrawer, setFilterDrawer] = useState<boolean>(false);
  const [filters, setFilters] = useState<any>(INITIAL_FILTERS);
  const isAddBranch =
    location.pathname.includes("add-branch") ||
    location.pathname.includes("edit-branch");

  const {
    data: GetBranches,
    isLoading,
    isFetching,
  } = useGetAllBranchesQuery({ filters }, { refetchOnMountOrArgChange: true });

  const [ChangingStatus] = useChangeBranchStatusMutation();
  const [DeletingBranch] = useDeleteBranchMutation();

  const handleHeaderActionButtonClick = (e: string, v?: any) => {
    if (e.toLowerCase() === "ledger") {
      navigate(`branches/detail/${v?.BranchID}`);
    } else if (e.toLowerCase() === "add") {
      navigate("branches/add-branch");
    } else if (e.toLowerCase() === "filter") {
      setFilterDrawer(true);
    } else if (e.toLowerCase() === "edit") {
      navigate(`branches/edit-branch/${v?.BranchID}`);
    } else if (e.toLowerCase() === "active") {
      ChangingStatus({ BranchID: v?.BranchID, status: true });
    } else if (e.toLowerCase() === "inactive") {
      ChangingStatus({ BranchID: v?.BranchID, status: false });
    } else if (e.toLowerCase() === "delete") {
      DeletingBranch(v?.BranchID);
    }
  };

  const handleSort = (sortBy: string, sortOrder: "ASC" | "DESC") => {
    setFilters((prev: typeof INITIAL_FILTERS) => ({
      ...prev,
      SortBy: sortBy,
      SortOrder: sortOrder,
      Offset: 0,
    }));
  };

  const isFiltered = Object.entries(filters).some(
    ([key, value]) =>
      !["Offset", "Limit", "SortBy", "SortOrder", "TotalCount"].includes(key) &&
      value !== "" &&
      value !== null,
  );

  const filteredRecords = isFiltered ? GetBranches?.Count : undefined;

  const handlePageChange = (newPage: number) => {
    setFilters((prev: typeof INITIAL_FILTERS) => ({
      ...prev,
      Offset: (newPage - 1) * prev.Limit,
    }));
  };

  const handlePageSizeChange = (newLimit: number) => {
    setFilters((prev: typeof INITIAL_FILTERS) => ({
      ...prev,
      Limit: newLimit,
      Offset: 0,
    }));
  };

  const currentPage = Math.floor(filters.Offset / filters.Limit) + 1;

  return (
    <>
      <PageListing
        loading={isLoading || isFetching}
        heading="Branches"
        subTitle="Manage all your branches"
        data={GetBranches?.Data?.map((branch: any) => ({
          ...branch,
          Active: (
            <Badge
              variant={branch.Active ? "paid" : "inactive"}
              value={branch.Active ? "Active" : "Inactive"}
            />
          ),
        }))}
        headers={[
          {
            key: "CreatedOn",
            label: "Created On",
            sortable: true,
            tooltip: true,
          },
          {
            key: "BranchName",
            label: "Name",
            sortable: true,
            columnAlignClassName: "font-bold text-textBlack",
            navigate: (v: any) => navigate(`branches/detail/${v?.BranchID}`),
          },
          {
            key: "BranchBalance",
            label: "Amount",
            sortable: true,
          },
          {
            key: "Address",
            label: "Address",
          },

          {
            key: "City",
            label: "City",
            sortable: false,
            render: (e) => (
              <div>
                <h1>
                  City: <span>{e?.City ?? "--"}</span>
                </h1>
                <h1>
                  State: <span>{e?.State ?? "--"}</span>
                </h1>
                <h1>
                  Zip code: <span>{e?.ZipCode ?? "--"}</span>
                </h1>
              </div>
            ),
          },
          {
            key: "Active",
            label: "Status",
            sortable: true,
          },
        ]}
        headerActionButtons={[
          {
            buttonText: "Filter",
            action: "filter",
            preIcon: <Funnel />,
            className: "px-2 py-2 bg-menuColor",
          },
          {
            buttonText: "Add Branch",
            action: "add",
            preIcon: <Plus />,
            className: "px-2 py-2",
          },
        ]}
        actions={[
          {
            icon: <Book />,
            action: "ledger",
            label: "Ledger",
            onClick: (e) => handleHeaderActionButtonClick("ledger", e),
          },
          {
            icon: <Pencil />,
            action: "edit",
            label: "Edit",
            onClick: (e) => handleHeaderActionButtonClick("edit", e),
          },
          {
            icon: <ArchiveRestore />,
            action: "active",
            label: "Active",
            onClick: (e) => handleHeaderActionButtonClick("active", e),
            condition: (record: any) => record.Active.props.value !== "Active",
          },
          {
            icon: <ArchiveX />,
            action: "inactive",
            label: "Inactive",
            onClick: (e) => handleHeaderActionButtonClick("inactive", e),
            condition: (record: any) => record.Active.props.value === "Active",
          },
          {
            icon: <Trash />,
            action: "delete",
            label: "Delete",
            onClick: (e) => handleHeaderActionButtonClick("delete", e),
            condition: (e) => !e?.IsAssociated,
          },
        ]}
        handleHeaderActionButtonClick={handleHeaderActionButtonClick}
        currentPage={currentPage}
        totalRecords={GetBranches?.Count || 0}
        onPageChange={handlePageChange}
        onLimitChange={handlePageSizeChange}
        filteredRecords={filteredRecords}
        isPagingAllowed
        pagination={{
          limit: filters.Limit,
          page: currentPage - 1,
        }}
        onSort={handleSort}
        defaultSort={{ direction: filters.SortOrder, key: filters.SortBy }}
      />
      <FilterDrawer
        fields={[
          {
            name: "group-1",
            isGroup: true,
            className: "grid grid-cols-1 gap-4 px-4",
            components: [
              {
                name: "BranchName",
                label: "Branch Name",
                value: filters.BranchName,
              },
              {
                name: "City",
                label: "City",
                value: filters.City,
              },
            ],
          },
          {
            name: "group-2",
            isGroup: true,
            className: "grid grid-cols-1 gap-4",
            components: [
              {
                name: "State",
                label: "State",
                value: filters.State,
              },
              {
                name: "ZipCode",
                label: "Zip Code",
                value: filters.ZipCode,
              },
            ],
          },
          {
            name: "Active",
            entity: "select",
            label: "Status",
            value: filters.Active,
            items: [
              { label: "Active", value: 1 },
              { label: "Inactive", value: 0 },
            ],
          },
        ]}
        onReset={() => setFilters(INITIAL_FILTERS)}
        onSubmit={(values) =>
          setFilters((prev: typeof INITIAL_FILTERS) => ({
            ...prev,
            ...values,
            Offset: 0,
            Active: values.Active ?? null,
          }))
        }
        open={filterDrawer}
        setOpen={() => setFilterDrawer(false)}
      />
      {isAddBranch && <AddBranch />}
    </>
  );
};

export default Branches;
