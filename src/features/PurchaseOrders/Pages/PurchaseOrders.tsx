import React, { useState } from "react";
import {
  useChangePurchaseOrdersStatusMutation,
  useDeletePurchaseOrdersMutation,
  useGetAllPurchaseOrdersQuery,
} from "../service";
import { ArchiveRestore, Funnel, Pencil, Plus, Trash } from "lucide-react";
import { formatDateData, useParamNavigation } from "@/helper";
import { useLocation } from "react-router-dom";
import { PageListing, FilterDrawer, Badge } from "@/components";
import AddPurchaseOrders from "./AddPurchaseOrder";
import ReceivePurchaseOrder from "./ReceivePurchaseOrder";

const INITIAL_FILTERS = {
  SupplierName: "",
  OrderDate: "",
  ExpectedDate: "",
  ReceivedDate: "",
  TotalAmount: "",
  Offset: 0,
  Limit: 10,
  SortBy: "OrderDate",
  SortOrder: "DESC",
  TotalCount: null,
};

const PurchaseOrders: React.FC = () => {
  const navigate = useParamNavigation();
  const location = useLocation();
  const [filterDrawer, setFilterDrawer] = useState<boolean>(false);
  const [filters, setFilters] = useState<any>(INITIAL_FILTERS);
  const isAddProduct =
    location.pathname.includes("add-purchase-order") ||
    location.pathname.includes("edit-purchase-order");
  const isReceived = location.pathname.includes("receive-purchase-order");

  const {
    data: GetPurchaseOrders,
    isLoading,
    isFetching,
  } = useGetAllPurchaseOrdersQuery({ filters });

  const [ChangingStatus] = useChangePurchaseOrdersStatusMutation();
  const [DeletingProduct] = useDeletePurchaseOrdersMutation();

  const handleHeaderActionButtonClick = (e: string, v?: any) => {
    if (e.toLowerCase() === "add") {
      navigate("purchase-orders/add-purchase-order");
    } else if (e.toLowerCase() === "filter") {
      setFilterDrawer(true);
    } else if (e.toLowerCase() === "edit") {
      navigate(`purchase-orders/edit-purchase-order/${v?.PurchaseOrderID}`);
    } else if (e.toLowerCase() === "active") {
      ChangingStatus({ PurchaseOrderID: v?.PurchaseOrderID, status: true });
    } else if (e.toLowerCase() === "inactive") {
      ChangingStatus({ PurchaseOrderID: v?.PurchaseOrderID, status: false });
    } else if (e.toLowerCase() === "delete") {
      DeletingProduct(v?.PurchaseOrderID);
    } else if (e.toLowerCase() === "received") {
      navigate(`purchase-orders/receive-purchase-order/${v?.PurchaseOrderID}`);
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

  const filteredRecords = isFiltered ? GetPurchaseOrders?.Count : undefined;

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
        heading="Purchase Orders"
        subTitle="Manage all your purchase orders"
        data={GetPurchaseOrders?.Data?.map((purchaseOrder: any) => ({
          ...purchaseOrder,
          Active: (
            <Badge
              variant={
                purchaseOrder.Status.toLowerCase() === "received"
                  ? "paid"
                  : purchaseOrder.Status.toLowerCase() === "pending"
                    ? "inactive"
                    : "refunded"
              }
              value={
                purchaseOrder.Status.toLowerCase() === "received"
                  ? "Received"
                  : purchaseOrder.Status.toLowerCase() === "pending"
                    ? "Pending"
                    : "Partially Received"
              }
            />
          ),
        }))}
        headers={[
          {
            key: "OrderDate",
            label: "Date",
            sortable: true,
            render: (e: any) =>
              e?.OrderDate ? (
                (() => {
                  const { day, month, year } = formatDateData(e.OrderDate);
                  return (
                    <div className="text-start text-textBlack">
                      <h1 className="font-semibold text-sm">
                        {day}/{month}/{year}
                      </h1>
                    </div>
                  );
                })()
              ) : (
                <span>--</span>
              ),
          },
          // {
          //   key: "ExpectedDate",
          //   label: "Expected Date",
          //   sortable: true,
          //   render: (e: any) =>
          //     e?.ExpectedDate ? (
          //       <StyledDataCell createdOn={e?.ExpectedDate} />
          //     ) : (
          //       <span>--</span>
          //     ),
          // },
          // {
          //   key: "ReceivedDate",
          //   label: "Received Date",
          //   sortable: true,
          //   render: (e: any) =>
          //     e?.ReceivedDate ? (
          //       <StyledDataCell createdOn={e?.ReceivedDate} />
          //     ) : (
          //       <span>--</span>
          //     ),
          // },
          {
            key: "SupplierName",
            label: "Supplier Name",
            sortable: true,
          },
          {
            key: "BrandName",
            label: "Brand Name",
            sortable: true,
          },
          {
            key: "ProductName",
            label: "Product Name",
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
            buttonText: "Add Order",
            action: "add",
            preIcon: <Plus />,
            className: "px-2 py-2",
          },
        ]}
        actions={[
          {
            icon: <Pencil />,
            action: "edit",
            label: "Edit",
            onClick: (e) => handleHeaderActionButtonClick("edit", e),
            condition: (record: any) => record?.Status === "Pending",
          },
          {
            icon: <ArchiveRestore />,
            action: "received",
            label: "Received",
            onClick: (e) => handleHeaderActionButtonClick("received", e),
            condition: (record: any) => record?.Status === "Pending",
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
        totalRecords={GetPurchaseOrders?.Count || 0}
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
            name: "SupplierName",
            label: "Supplier Name",
            value: filters.SupplierName,
          },
          {
            name: "OrderDate",
            label: "Order Date",
            entity: "date",
            value: filters.OrderDate,
          },
          {
            name: "ExpectedDate",
            label: "Expected Date",
            entity: "date",
            value: filters.ExpectedDate,
          },
          {
            name: "ReceivedDate",
            label: "Received Date",
            entity: "date",
            value: filters.ReceivedDate,
          },
          {
            name: "Status",
            entity: "select",
            label: "Status",
            value: filters.Status,
            items: [
              { label: "Pending", value: 1 },
              { label: "Received", value: 0 },
            ],
          },
        ]}
        onReset={() => setFilters(INITIAL_FILTERS)}
        onSubmit={(values) =>
          setFilters((prev: typeof INITIAL_FILTERS) => ({
            ...prev,
            ...values,
            Offset: 0,
            Status: values.Status ?? null,
            // Active: values.Active
            //   ? values.Active.toLowerCase() === "pending"
            //     ? true
            //     : false
            //   : null,
          }))
        }
        open={filterDrawer}
        setOpen={() => setFilterDrawer(false)}
      />
      {isAddProduct && <AddPurchaseOrders />}
      {isReceived && <ReceivePurchaseOrder />}
    </>
  );
};

export default PurchaseOrders;
