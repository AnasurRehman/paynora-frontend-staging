import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useCreateBrandMutation,
  useGetBrandByIdQuery,
  useUpdateBrandMutation,
} from "../service";
import { EntityDrawer, NotificationModal } from "@/components";
import { Check, TriangleAlert } from "lucide-react";
import * as Yup from "yup";

const AddBrand: React.FC = () => {
  const location = useLocation().pathname.split("/");
  const BrandID = location.length > 4 ? location[location.length - 1] : null;
  const navigate = useNavigate();
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });
  const {
    data: GetBrandData,
    isLoading,
    isFetching,
  } = useGetBrandByIdQuery(BrandID, { skip: !BrandID });

  const [createBrand, { isLoading: isCreating }] = useCreateBrandMutation();

  const [updateBrand, { isLoading: isUpdating }] = useUpdateBrandMutation();

  const handleSubmit = async (data: any) => {
    let result: any;
    if (BrandID) {
      result = await updateBrand({ BrandID, ...data });
    } else {
      result = await createBrand(data);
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
      name: "BrandName",
      label: "Brand Name",
      value: GetBrandData?.Data?.BrandName,
      required: true,
      customValidation: Yup.string().required("Brand Name is required"),
    },
  ];
  return (
    <>
      <EntityDrawer
        open={true}
        setOpen={() => navigate(-1)}
        fields={fields}
        handleSubmit={handleSubmit}
        isEditMode={!!BrandID}
        title={BrandID ? "Edit Brand" : "Add Brand"}
        entityName="Brand"
        loading={isLoading || isFetching}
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

export default AddBrand;
