import React, { useState } from "react";
import {
  useChangeCategoryStatusMutation,
  useDeleteCategoryMutation,
  useGetAllCategoryQuery,
} from "../service";
import { Funnel, Pencil, Plus, Trash, TriangleAlert } from "lucide-react";
import { useParamNavigation } from "@/helper";
import { useLocation } from "react-router-dom";
import AddCategory from "./AddCategory";
import {
  PageListing,
  FilterDrawer,
  Badge,
  NotificationModal,
} from "@/components";

const INITIAL_FILTERS = {
  CategoryName: "",
  ParentName: "",
  Offset: 0,
  Limit: 10,
  SortBy: "CategoryName",
  SortOrder: "ASC",
  TotalCount: null,
};

const Category: React.FC = () => {
  const navigate = useParamNavigation();
  const location = useLocation();
  const [filterDrawer, setFilterDrawer] = useState<boolean>(false);
  const [filters, setFilters] = useState<any>(INITIAL_FILTERS);
  const isAddCategory =
    location.pathname.includes("add-category") ||
    location.pathname.includes("edit-category");
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });
  const {
    data: GetCategory,
    isLoading,
    isFetching,
  } = useGetAllCategoryQuery({ filters }, { refetchOnMountOrArgChange: true });

  const [ChangingStatus] = useChangeCategoryStatusMutation();
  const [DeletingCategory] = useDeleteCategoryMutation();

  const handleHeaderActionButtonClick = async (e: string, v?: any) => {
    if (e.toLowerCase() === "add") {
      navigate("category/add-category");
    } else if (e.toLowerCase() === "filter") {
      setFilterDrawer(true);
    } else if (e.toLowerCase() === "edit") {
      navigate(`category/edit-category/${v?.CategoryID}`);
    } else if (e.toLowerCase() === "active") {
      ChangingStatus({ CategoryID: v?.CategoryID, status: true });
    } else if (e.toLowerCase() === "inactive") {
      ChangingStatus({ CategoryID: v?.CategoryID, status: false });
    } else if (e.toLowerCase() === "delete") {
      const result = await DeletingCategory(v?.CategoryID);
      setApiResult({
        Status: result?.data?.Status,
        Message: result?.data?.Message,
      });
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

  const filteredRecords = isFiltered ? GetCategory?.Count : undefined;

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
        heading="Category"
        subTitle="Manage all your brands"
        data={GetCategory?.Data?.map((brand: any) => ({
          ...brand,
          Active: (
            <Badge
              variant={brand.Active ? "paid" : "inactive"}
              value={brand.Active ? "Active" : "Inactive"}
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
            key: "CategoryName",
            label: "Name",
            sortable: true,
          },
          {
            key: "ParentCategoryName",
            label: "Parent",
            sortable: true,
          },
          {
            key: "TotalProducts",
            label: "Total Products",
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
            buttonText: "Add Category",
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
          {
            icon: <Trash />,
            action: "delete",
            label: "Delete",
            onClick: (e) => handleHeaderActionButtonClick("delete", e),
            condition: (record: any) => {
              return record.TotalProducts <= 0;
            },
          },
        ]}
        handleHeaderActionButtonClick={handleHeaderActionButtonClick}
        currentPage={currentPage}
        totalRecords={GetCategory?.Count || 0}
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
            name: "CategoryName",
            label: "Category Name",
            value: filters.CategoryName,
          },
          {
            name: "ParentName",
            label: "Parent Name",
            value: filters.ParentName,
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
      {isAddCategory && <AddCategory />}
      <NotificationModal
        open={apiResult.Status === false}
        icon={<TriangleAlert />}
        setOpen={() => setApiResult({ Status: null, Message: "" })}
        title="Error"
        closeButton=""
        subtitle={apiResult.Message}
        titleClassName="text-textBlack"
        subTitleClassName="font-normal"
        dialogClassName="border-red-500 text-red-500"
      />
    </>
  );
};

export default Category;
