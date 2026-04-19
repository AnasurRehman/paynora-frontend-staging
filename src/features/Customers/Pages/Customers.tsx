import React, { useState } from "react";
import { useGetAllCustomersQuery } from "../service";
import { Eye, Funnel } from "lucide-react";
import { useParamNavigation } from "@/helper";
import { PageListing, FilterDrawer, Badge } from "@/components";
import { StyledDataCell } from "@/components/ui/common";

const INITIAL_FILTERS = {
  Name: "",
  Offset: 0,
  Limit: 10,
  SortBy: "CreatedOn",
  SortOrder: "ASC",
  Count: null,
};

const Customers: React.FC = () => {
  const navigate = useParamNavigation();
  const [filterDrawer, setFilterDrawer] = useState<boolean>(false);
  const [filters, setFilters] = useState<any>(INITIAL_FILTERS);
  const {
    data: GetCustomers,
    isLoading,
    isFetching,
  } = useGetAllCustomersQuery({ filters });

  const handleHeaderActionButtonClick = (e: string, v?: any) => {
    if (e.toLowerCase() === "view") {
      navigate(`customers/detail/${v?.CustomerID}`);
    } else if (e.toLowerCase() === "filter") {
      setFilterDrawer(true);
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
      !["Offset", "Limit", "SortBy", "SortOrder", "Count"].includes(key) &&
      value !== "" &&
      value !== null,
  );

  const filteredRecords = isFiltered ? GetCustomers?.Count : undefined;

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
        heading="Customers"
        subTitle="Manage all your customers"
        data={GetCustomers?.Data?.map((customer: any) => ({
          ...customer,
          Active: (
            <Badge
              variant={customer.Active ? "paid" : "inactive"}
              value={customer.Active ? "Active" : "Inactive"}
              // className=""
            />
          ),
        }))}
        headers={[
          {
            key: "CustomerID",
            label: "Customer ID",
            dataClassName: "pl-10 font-bold text-sm",
            // columnAlignClassName: "text-center",
          },
          {
            key: "CreatedOn",
            label: "Created On",
            sortable: true,
            tooltip: true,
            // render: (e: any) => {e?.OrderDate ? (
            //                 (() => {
            //                   const { day, month, year } = formatDateData(e.OrderDate);
            //                   return (
            //                     <div className="text-start text-textBlack">
            //                       <h1 className="font-semibold">
            //                         {month} {day}, {year}
            //                       </h1>
            //                     </div>
            //                   );
            //                 })()
            //               ) : (
            //                 <span>--</span>
            //               )},
          },
          {
            key: "Name",
            label: "Name",
            sortable: true,
            columnAlignClassName: "font-bold text-textBlack",
            navigate: (v: any) => navigate(`customers/detail/${v?.CustomerID}`),
          },

          {
            key: "CustomerType",
            label: "Details",
            sortable: false,
            render: (e) => (
              <div className="text-sm">
                <h1>
                  CNIC: <span>{e?.CNIC}</span>
                </h1>
                <h1>
                  Phone: <span>{e?.Phone}</span>
                </h1>
              </div>
            ),
          },
          {
            key: "TotalDebit",
            label: "Debit",
            sortable: true,
            columnAlignClassName: "font-semibold text-red-500",
          },
          {
            key: "TotalCredit",
            label: "Credit",
            sortable: true,
            columnAlignClassName: "font-semibold text-green-500",
          },
          {
            key: "Balance",
            label: "Balance",
            sortable: true,
            columnAlignClassName: "font-semibold",
          },
          {
            key: "LastSaleDate",
            label: "Last Paid",
            sortable: true,
            render: (e) => <StyledDataCell createdOn={e?.LastSaleDate} />,
          },
        ]}
        headerActionButtons={[
          {
            buttonText: "Filter",
            action: "filter",
            preIcon: <Funnel />,
            className: "px-2 py-2 bg-menuColor",
          },
        ]}
        actions={[
          {
            icon: <Eye />,
            action: "view",
            label: "Details",
            onClick: (e) => handleHeaderActionButtonClick("view", e),
          },
          // {
          //   icon: <ArchiveRestore />,
          //   action: "active",
          //   label: "Active",
          //   onClick: (e) => handleHeaderActionButtonClick("active", e),
          //   condition: (record: any) => record.Active.props.value !== "Active",
          // },
          // {
          //   icon: <ArchiveX />,
          //   action: "inactive",
          //   label: "Inactive",
          //   onClick: (e) => handleHeaderActionButtonClick("inactive", e),
          //   condition: (record: any) => record.Active.props.value === "Active",
          // },
          // {
          //   icon: <Trash />,
          //   action: "delete",
          //   label: "Delete",
          //   onClick: (e) => handleHeaderActionButtonClick("delete", e),
          // },
        ]}
        handleHeaderActionButtonClick={handleHeaderActionButtonClick}
        currentPage={currentPage}
        totalRecords={GetCustomers?.Count || 0}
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
            name: "Name",
            label: "Customer Name",
            value: filters.Name,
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
    </>
  );
};

export default Customers;
