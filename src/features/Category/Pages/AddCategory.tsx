import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useCreateCategoryMutation,
  useGetAllCategoryQuery,
  useGetCategoryByIdQuery,
  useUpdateCategoryMutation,
} from "../service";
import { EntityDrawer, NotificationModal } from "@/components";
import { Check, TriangleAlert } from "lucide-react";
import * as Yup from "yup";

const AddCategory: React.FC = () => {
  const location = useLocation().pathname.split("/");
  const CategoryID = location.length > 4 ? location[location.length - 1] : null;
  const navigate = useNavigate();
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });
  const {
    data: GetCategoryData,
    isLoading,
    isFetching,
  } = useGetCategoryByIdQuery(CategoryID, { skip: !CategoryID });

  const [createCategory, { isLoading: isCreating }] =
    useCreateCategoryMutation();

  const [updateCategory, { isLoading: isUpdating }] =
    useUpdateCategoryMutation();

  const {
    data: GetCategory,
    isLoading: categoriesLoading,
    isFetching: categoriesFetching,
  } = useGetAllCategoryQuery({});

  const handleSubmit = async (data: any) => {
    let result: any;
    if (CategoryID) {
      result = await updateCategory({ CategoryID, ...data });
    } else {
      result = await createCategory(data);
    }

    if (result?.data) {
      setApiResult({
        Status: result?.data?.Status,
        Message: result?.data?.Message,
      });
    } else
      setApiResult({
        Status: false,
        Message: result?.error?.data?.message || "An error occurred",
      });
  };

  const handleExit = () => {
    setApiResult({ Status: null, Message: "" });
    navigate(-1);
  };

  const fields = [
    {
      name: "CategoryName",
      label: "Category Name",
      value: GetCategoryData?.Data?.CategoryName,
      required: true,
      customValidation: Yup.string().required("Category Name is required"),
    },
    {
      name: "ParentID",
      label: "Parent Category",
      value: GetCategoryData?.Data?.ParentCategoryID,
      entity: "select",
      items: CategoryID
        ? GetCategory?.Data?.filter(
            (item: any) => item.CategoryID !== Number(CategoryID),
          ).map((item: any) => ({
            label: item.CategoryName,
            value: item.CategoryID,
          }))
        : GetCategory?.Data?.map((item: any) => ({
            label: item.CategoryName,
            value: item.CategoryID,
          })),
    },
  ];
  return (
    <>
      <EntityDrawer
        open={true}
        setOpen={() => navigate(-1)}
        fields={fields}
        handleSubmit={handleSubmit}
        isEditMode={!!CategoryID}
        title={CategoryID ? "Edit Category" : "Add Category"}
        entityName="Category"
        loading={
          isLoading || isFetching || categoriesLoading || categoriesFetching
        }
        buttonLoading={isCreating || isUpdating}
      />
      <NotificationModal
        open={apiResult.Status === true}
        icon={<Check />}
        setOpen={handleExit}
        title="Success"
        subtitle={apiResult.Message}
        dialogClassName="border-green-500 text-green-500"
        subTitleClassName="font-normal"
        titleClassName="text-textBlack"
      />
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

export default AddCategory;
