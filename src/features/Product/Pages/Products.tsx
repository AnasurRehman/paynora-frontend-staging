import React, { useState } from "react";
import {
  useChangeProductsStatusMutation,
  useDeleteProductsMutation,
  useGetAllProductsQuery,
} from "../service";
import { Funnel, Pencil, Plus, Trash } from "lucide-react";
import { useParamNavigation } from "@/helper";
import { useLocation } from "react-router-dom";
import AddProduct from "./AddProduct";
import { PageListing, FilterDrawer, Badge } from "@/components";

const INITIAL_FILTERS = {
  ProductName: "",
  SKU: "",
  Active: null,
  Offset: 0,
  Limit: 10,
  SortBy: "ProductName",
  SortOrder: "ASC",
  TotalCount: null,
};

const Products: React.FC = () => {
  const navigate = useParamNavigation();
  const location = useLocation();
  const [filterDrawer, setFilterDrawer] = useState<boolean>(false);
  const [filters, setFilters] = useState<any>(INITIAL_FILTERS);
  const isAddProduct =
    location.pathname.includes("add-product") ||
    location.pathname.includes("edit-product");

  const {
    data: GetProducts,
    isLoading,
    isFetching,
  } = useGetAllProductsQuery({ filters });

  const [ChangingStatus] = useChangeProductsStatusMutation();
  const [DeletingProduct] = useDeleteProductsMutation();

  const handleHeaderActionButtonClick = (e: string, v?: any) => {
    if (e.toLowerCase() === "add") {
      navigate("products/add-product");
    } else if (e.toLowerCase() === "filter") {
      setFilterDrawer(true);
    } else if (e.toLowerCase() === "edit") {
      navigate(`products/edit-product/${v?.ProductID}`);
    } else if (e.toLowerCase() === "active") {
      ChangingStatus({ ProductID: v?.ProductID, status: true });
    } else if (e.toLowerCase() === "inactive") {
      ChangingStatus({ ProductID: v?.ProductID, status: false });
    } else if (e.toLowerCase() === "delete") {
      DeletingProduct(v?.ProductID);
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

  const filteredRecords = isFiltered ? GetProducts?.Count : undefined;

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
        heading="Products"
        subTitle="Manage all your products"
        data={GetProducts?.Data?.map((product: any) => ({
          ...product,
          Active: (
            <Badge
              variant={product.Active ? "paid" : "inactive"}
              value={product.Active ? "Active" : "Inactive"}
            />
          ),
        }))}
        headers={[
          {
            key: "CreatedOn",
            label: "Created On",
            sortable: true,
            tooltip: true,
            // render: (e) => {
            //   return <div className="font-semibold text-sm">{e.CreatedOn}</div>;
            // },
          },
          {
            key: "ProductName",
            label: "Name",
            sortable: true,
          },
          {
            key: "ProductDescription",
            label: "Description",
            sortable: true,
            tooltip: true,
            columnAlignClassName: "truncate w-36",
          },
          {
            key: "Details",
            label: "Details",
            // sortable: true,
            render: (e) => (
              <div className="flex flex-col text-sm">
                <span>Model: {e.SKU}</span>
                <span>Brand: {e.BrandName}</span>
                <span>Category: {e.CategoryName}</span>
                <span>Quantity: {e.AvailableQuantity}</span>
              </div>
            ),
          },
          // {
          //   key: "AvailableQuantity",
          //   label: "Quantity",
          //   sortable: true,
          // },
          {
            key: "SellingPrice",
            label: "Selling Price (Avg.)",
            sortable: true,
            render: (e) =>
              e?.SellingPrice ? <h1>{e?.SellingPrice} PKR</h1> : "--",
          },
          // {
          //   key: "ProductDescription",
          //   label: "Description",
          //   sortable: true,
          // },
          // {
          //   key: "Active",
          //   label: "Status",
          //   sortable: true,
          // },
          // {
          //   key: "LastModified",
          //   label: "Last Modified",
          //   sortable: true,
          // },
        ]}
        headerActionButtons={[
          {
            buttonText: "Filter",
            action: "filter",
            preIcon: <Funnel />,
            className: "px-2 py-2 bg-menuColor",
          },
          {
            buttonText: "Add Product",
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
          {
            icon: <Trash />,
            action: "delete",
            label: "Delete",
            onClick: (e) => handleHeaderActionButtonClick("delete", e),
          },
        ]}
        handleHeaderActionButtonClick={handleHeaderActionButtonClick}
        currentPage={currentPage}
        totalRecords={GetProducts?.Count || 0}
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
            name: "ProductName",
            label: "Product Name",
            value: filters.ProductName,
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
      {isAddProduct && <AddProduct />}
    </>
  );
};

export default Products;
