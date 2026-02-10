import React, { useState } from "react";
import {
  useChangeAccountsStatusMutation,
  useDeleteAccountsMutation,
  useGetAllAccountsQuery,
} from "../service";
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
import AddAccount from "./AddAccount";
import { PageListing, FilterDrawer, Badge } from "@/components";

const INITIAL_FILTERS = {
  AccountName: "",
  SKU: "",
  Active: null,
  Offset: 0,
  Limit: 10,
  SortBy: "AccountName",
  SortOrder: "ASC",
  TotalCount: null,
};

const Accounts: React.FC = () => {
  const navigate = useParamNavigation();
  const location = useLocation();
  const [filterDrawer, setFilterDrawer] = useState<boolean>(false);
  const [filters, setFilters] = useState<any>(INITIAL_FILTERS);
  const isAddAccount =
    location.pathname.includes("add-account") ||
    location.pathname.includes("edit-account");

  const {
    data: GetAccounts,
    isLoading,
    isFetching,
  } = useGetAllAccountsQuery({ filters });

  const [ChangingStatus] = useChangeAccountsStatusMutation();
  const [DeletingAccount] = useDeleteAccountsMutation();

  const handleHeaderActionButtonClick = (e: string, v?: any) => {
    if (e.toLowerCase() === "add") {
      navigate("accounts/add-account");
    } else if (e.toLowerCase() === "filter") {
      setFilterDrawer(true);
    } else if (e.toLowerCase() === "edit") {
      navigate(`accounts/edit-account/${v?.ClientAccountID}`);
    } else if (e.toLowerCase() === "active") {
      ChangingStatus({ AccountID: v?.ClientAccountID, status: true });
    } else if (e.toLowerCase() === "inactive") {
      ChangingStatus({ AccountID: v?.ClientAccountID, status: false });
    } else if (e.toLowerCase() === "delete") {
      DeletingAccount(v?.ClientAccountID);
    } else if (e.toLowerCase() === "ledger") {
      navigate(`accounts/detail/${v?.ClientAccountID}`);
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

  const filteredRecords = isFiltered ? GetAccounts?.Count : undefined;

  const handlePageChange = (newPage: number) => {
    setFilters((prev: typeof INITIAL_FILTERS) => ({
      ...prev,
      Offset: (newPage - 1) * prev.Limit,
    }));
    // setCurrentPage(newPage);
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
        heading="Accounts"
        subTitle="Manage all your accounts"
        data={GetAccounts?.Data?.map((account: any) => ({
          ...account,
          Active: (
            <Badge
              variant={account.Active ? "paid" : "inactive"}
              value={account.Active ? "Active" : "Inactive"}
              // className=""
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
            key: "AccountName",
            label: "Name",
            sortable: true,
          },

          {
            key: "AccountType",
            label: "Type",
            sortable: true,
          },
          {
            key: "Balance",
            label: "Balance",
            sortable: true,
          },
          // {
          //   key: "LastModified",
          //   label: "Last M",
          //   sortable: true,
          //   render: (e) =>
          //     e?.SellingPrice ? <h1>{e?.SellingPrice} PKR</h1> : "--",
          // },
          // {
          //   key: "AccountDescription",
          //   label: "Description",
          //   sortable: true,
          // },
          {
            key: "Active",
            label: "Status",
            sortable: true,
          },
          {
            key: "LastModified",
            label: "Last Modified",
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
            buttonText: "Add Account",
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
          },
        ]}
        handleHeaderActionButtonClick={handleHeaderActionButtonClick}
        currentPage={currentPage}
        totalRecords={GetAccounts?.Count || 0}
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
            name: "AccountName",
            label: "Account Name",
            value: filters.AccountName,
          },
          {
            name: "Phone",
            label: "Phone Number",
            value: filters.Phone,
          },
          {
            name: "Active",
            entity: "select",
            label: "Status",
            value: filters.Active,
            items: [
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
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
      {isAddAccount && <AddAccount />}
    </>
  );
};

export default Accounts;
