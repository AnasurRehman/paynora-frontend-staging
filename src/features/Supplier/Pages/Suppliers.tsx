import React, { useState } from "react";
import {
  useChangeSupplierStatusMutation,
  useDeleteSupplierMutation,
  useGetAllSuppliersQuery,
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
import AddSupplier from "./AddSupplier";
import { FilterDrawer, PageListing } from "@/components";

const INITIAL_FILTERS = {
  SupplierName: "",
  BankAccount: "",
  ContactName: "",
  Phone: "",
  Active: null,
  Offset: 0,
  Limit: 10,
  SortBy: "SupplierName",
  SortOrder: "ASC",
  TotalCount: null,
};

const Suppliers: React.FC = () => {
  const navigate = useParamNavigation();
  const location = useLocation();
  const [filterDrawer, setFilterDrawer] = useState<boolean>(false);
  const [filters, setFilters] = useState<any>(INITIAL_FILTERS);
  console.log("🚀 ~ Suppliers ~ filters:", filters);
  const isAddSupplier =
    location.pathname.includes("add-supplier") ||
    location.pathname.includes("edit-supplier");

  // const handleSort = (sortBy: string, sortOrder: "ASC" | "DESC") => {
  //   setFilters({ ...filters, SortBy: sortBy, SortOrder: sortOrder });
  // };

  const {
    data: GetSuppliers,
    isLoading,
    isFetching,
  } = useGetAllSuppliersQuery({ filters });

  const [ChangingStatus] = useChangeSupplierStatusMutation();
  const [DeletingSupplier] = useDeleteSupplierMutation();

  const handleHeaderActionButtonClick = (e: string, v?: any) => {
    if (e.toLowerCase() === "ledger") {
      navigate(`suppliers/detail/${v?.SupplierID}`);
    } else if (e.toLowerCase() === "add") {
      navigate("suppliers/add-supplier");
    } else if (e.toLowerCase() === "filter") {
      setFilterDrawer(true);
    } else if (e.toLowerCase() === "edit") {
      navigate(`suppliers/edit-supplier/${v?.SupplierID}`);
    } else if (e.toLowerCase() === "active") {
      ChangingStatus({ SupplierID: v?.SupplierID, status: true });
    } else if (e.toLowerCase() === "inactive") {
      ChangingStatus({ SupplierID: v?.SupplierID, status: false });
    } else if (e.toLowerCase() === "delete") {
      DeletingSupplier(v?.SupplierID);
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

  const filteredRecords = isFiltered ? GetSuppliers?.Count : undefined;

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
    // setPageSize(newLimit);
    // setCurrentPage(1);
  };

  const currentPage = Math.floor(filters.Offset / filters.Limit) + 1;

  return (
    <>
      <PageListing
        loading={isLoading || isFetching}
        heading="Suppliers"
        subTitle="Manage all your suppliers"
        data={GetSuppliers?.Data?.map((supplier: any) => ({
          ...supplier,
          Active: (
            <Badge
              variant={supplier.Active ? "paid" : "inactive"}
              value={supplier.Active ? "Active" : "Inactive"}
            />
          ),
        }))}
        headers={[
          {
            key: "SupplierName",
            label: "Name",
            sortable: true,
          },
          {
            key: "BankAccount",
            label: "Bank Account",
            // sortable: true,
          },
          {
            key: "ContactName",
            label: "Contact Name",
            sortable: true,
          },
          {
            key: "Phone",
            label: "Phone Number",
            sortable: true,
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
            buttonText: "Add Supplier",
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
        totalRecords={GetSuppliers?.Count || 0}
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
                name: "SupplierName",
                label: "Supplier Name",
                value: filters.SupplierName,
              },
              {
                name: "BankAccount",
                label: "Bank Account:",
                value: filters.BankAccount,
              },
            ],
          },
          {
            name: "group-2",
            isGroup: true,
            className: "grid grid-cols-1 gap-4",
            components: [
              {
                name: "ContactName",
                label: "Contact Name",
                value: filters.ContactName,
              },
              {
                name: "Phone",
                label: "Phone Number:",
                value: filters.Phone,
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
      {isAddSupplier && <AddSupplier />}
    </>
  );
};

export default Suppliers;
