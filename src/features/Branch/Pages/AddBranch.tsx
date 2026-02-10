import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useCreateBranchMutation,
  useGetBranchByIdQuery,
  useUpdateBranchMutation,
} from "../service";
import { EntityDrawer, NotificationModal } from "@/components";
import { Check, TriangleAlert } from "lucide-react";
import * as Yup from "yup";

const AddBranch: React.FC = () => {
  const location = useLocation().pathname.split("/");
  const BranchID = location.length > 4 ? location[location.length - 1] : null;
  const navigate = useNavigate();
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });
  const {
    data: GetBranchData,
    isLoading,
    isFetching,
  } = useGetBranchByIdQuery(BranchID, { skip: !BranchID });

  const [createBranch, { isLoading: isCreating }] = useCreateBranchMutation();

  const [updateBranch, { isLoading: isUpdating }] = useUpdateBranchMutation();

  const handleSubmit = async (data: any) => {
    let result: any;
    if (BranchID) {
      result = await updateBranch({ BranchID, ...data });
    } else {
      result = await createBranch(data);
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
      name: "group-1",
      isGroup: true,
      className: "grid grid-cols-1 gap-4 px-4",
      components: [
        {
          name: "Name",
          label: "Branch Name",
          value: GetBranchData?.Data?.BranchName,
          required: true,
          customValidation: Yup.string().required("Branch Name is required"),
        },
        {
          name: "City",
          label: "City",
          value: GetBranchData?.Data?.City,
          required: true,
          customValidation: Yup.string().required("City is required"),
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
          value: GetBranchData?.Data?.State,
          required: true,
          customValidation: Yup.string().required("State is required"),
        },
        {
          name: "ZipCode",
          label: "Zip Code",
          value: GetBranchData?.Data?.ZipCode,
          required: true,
          customValidation: Yup.string().required("Zip code is required"),
        },
      ],
    },
    {
      name: "Address",
      label: "Address",
      value: GetBranchData?.Data?.Address,
      required: true,
      entity: "textarea",
      placeholder: "Enter branch address",
      customValidation: Yup.string()
        .required("Address is required")
        .min(5, "Address is very short")
        .max(100, "Address is too long"),
    },
  ];
  return (
    <>
      <EntityDrawer
        open={true}
        setOpen={() => navigate(-1)}
        fields={fields}
        handleSubmit={handleSubmit}
        isEditMode={!!BranchID}
        title={BranchID ? "Edit Branch" : "Add Branch"}
        entityName="Branch"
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

export default AddBranch;
