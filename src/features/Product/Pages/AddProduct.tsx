import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useCreateProductsMutation,
  useGetProductsByIdQuery,
  useUpdateProductsMutation,
} from "../service";
import { EntityDrawer, NotificationModal } from "@/components";
import { Check, TriangleAlert } from "lucide-react";
import * as Yup from "yup";
import { useGetAllBrandQuery } from "@/features/Brand/service";
import { useGetAllCategoryQuery } from "@/features/Category/service";

const AddProduct: React.FC = () => {
  const location = useLocation().pathname.split("/");
  const ProductID = location.length > 4 ? location[location.length - 1] : null;
  const navigate = useNavigate();
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });
  const {
    data: GetProductData,
    isLoading,
    isFetching,
  } = useGetProductsByIdQuery(ProductID, { skip: !ProductID });

  const [createProduct, { isLoading: isCreating }] =
    useCreateProductsMutation();

  const [updateProduct, { isLoading: isUpdating }] =
    useUpdateProductsMutation();

  const {
    data: GetBrand,
    isLoading: brandLoading,
    isFetching: brandFetching,
  } = useGetAllBrandQuery({});

  const {
    data: GetCategory,
    isLoading: categoryLoading,
    isFetching: categoryFetching,
  } = useGetAllCategoryQuery({});

  const handleSubmit = async (data: any) => {
    let result: any;
    if (ProductID) {
      result = await updateProduct({ ProductID, ...data });
    } else {
      result = await createProduct(data);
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
      name: "Brand",
      label: "Brand",
      value: GetProductData?.Data?.BrandID,
      required: true,
      entity: "select",
      items: GetBrand?.Data?.map((item: any) => {
        return { label: item.BrandName, value: item.BrandID };
      }),
      customValidation: Yup.string().required("Brand is required"),
      onAddButtonClick: () => navigate("/portal/brand/add-brand"),
      onAddButtonText: "+ Add",
    },
    {
      name: "Category",
      label: "Category",
      value: GetProductData?.Data?.CategoryID,
      required: true,
      entity: "select",
      items: GetCategory?.Data?.map((item: any) => {
        return { label: item.CategoryName, value: item.CategoryID };
      }),
      customValidation: Yup.string().required("Category is required"),
      onAddButtonClick: () => navigate("/portal/category/add-category"),
      onAddButtonText: "+ Add",
    },
    {
      name: "Name",
      label: "Product Name",
      value: GetProductData?.Data?.ProductName,
      required: true,
      customValidation: Yup.string().required("Product Name is required"),
    },
    {
      name: "SKU",
      label: "Product Model",
      value: GetProductData?.Data?.SKU,
      placeholder: "Model",
      required: true,
      customValidation: Yup.string().required("Product Model is required"),
    },
    {
      name: "Description",
      label: "Product Description",
      value: GetProductData?.Data?.ProductDescription,
      required: false,
    },
  ];
  return (
    <>
      <EntityDrawer
        open={true}
        setOpen={() => navigate(-1)}
        fields={fields}
        handleSubmit={handleSubmit}
        isEditMode={!!ProductID}
        title={ProductID ? "Edit Product" : "Add Product"}
        entityName="Product"
        loading={
          isLoading ||
          isFetching ||
          brandLoading ||
          brandFetching ||
          categoryLoading ||
          categoryFetching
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

export default AddProduct;
